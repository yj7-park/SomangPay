package com.somangpay.kiosk.reader;

import android.hardware.usb.UsbDeviceConnection;
import android.hardware.usb.UsbEndpoint;
import android.hardware.usb.UsbInterface;
import android.os.SystemClock;
import android.util.Log;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;

// USB CCID(PC/SC) 리더에서 카드 UID / 회원 폰 HCE 결제 토큰을 읽는다 - ACR122U(VID 0x072F / PID 0x2200,
// 2026-12-21 주문, 실기기 미확보 상태에서 CCID 스펙 + ACR122U API 문서 기준으로 작성). 실기기가 오면
// `adb logcat -s CcidUidReader CardReaderManager`로 아래 Log.d를 보며 검증한다.
//
// 한 번 태그 = 한 번 읽기:
//   1) 평소엔 POLL_INTERVAL_MS마다 PC_to_RDR_GetSlotStatus(0x65) → RDR_to_PC_SlotStatus(0x81)의
//      bmICCStatus(bStatus 하위 2비트: 0 활성, 1 있음/비활성, 2 없음)로 카드 유무만 본다.
//   2) 카드가 새로 나타나면 IccPowerOn(0x62) → ATR, ATR이 저장형 카드(MIFARE/NTAG, PC/SC RID
//      A0 00 00 03 06 포함)가 아니면 SELECT AID(F05350415901) → 응답이 "SP1."로 시작하면 HCE 토큰,
//      아니면 GET UID(FF CA 00 00 00) → "04:EB:AA:13:D4:2A:81" 형식.
//   3) 같은 카드/폰이 리더 위에 있는 동안은 다시 읽지 않는다. HCE 토큰은 30초마다 바뀌어서 예전처럼
//      "값이 바뀌면 다시 보냄"으로 중복을 막으면 폰을 올려 둔 채 칸이 넘어갈 때 두 번 결제된다.
//      없음이 ABSENT_DEBOUNCE_POLLS번 이어져야(폰 필드가 잠깐 끊기는 것 방지) 다음 태그를 받는다.
//   4) 읽기가 실패하면 올려 둔 동안 MAX_READ_ATTEMPTS번까지만 다시 시도하고 그다음엔 뗄 때까지 쉰다.
//
// 폴백: 리더가 슬롯 상태로 카드 유무를 안 알려 주고 늘 "없음"만 주는 경우(펌웨어에 따라 가능성)를
// 대비해, 슬롯 상태가 한 번도 "있음"을 준 적이 없으면 FALLBACK_PROBE_INTERVAL_MS마다 IccPowerOn을 직접
// 보내 본다. 그게 ATR을 돌려주면 "슬롯 상태 믿을 수 없음"으로 고정하고(로그 "presence path=POWER_ON_PROBE"),
// 그 뒤로는 매 폴링 IccPowerOn으로 새 카드를, GET UID로 올려 둔 카드가 아직 있는지를 본다.
// 슬롯 상태가 한 번이라도 "있음"을 주면 "presence path=SLOT_STATUS"로 고정하고 탐침을 멈춘다.
public class CcidUidReader implements Runnable {

    public interface Callback {
        void onUidRead(String hexUid);
        void onSessionFailed();
    }

    private static final String TAG = "CcidUidReader";

    // CCID 메시지 타입
    private static final byte PC_TO_RDR_ICC_POWER_ON = 0x62;
    private static final byte PC_TO_RDR_GET_SLOT_STATUS = 0x65;
    private static final byte PC_TO_RDR_ESCAPE = 0x6B;
    private static final byte PC_TO_RDR_XFR_BLOCK = 0x6F;
    private static final byte PC_TO_RDR_ABORT = 0x72;
    private static final byte RDR_TO_PC_DATA_BLOCK = (byte) 0x80;
    private static final byte RDR_TO_PC_SLOT_STATUS = (byte) 0x81;
    private static final byte RDR_TO_PC_ESCAPE = (byte) 0x83;

    private static final int HEADER_LEN = 10;
    // bStatus: 하위 2비트 bmICCStatus, 상위 2비트 bmCommandStatus(0 성공, 1 실패, 2 시간 연장 요청)
    private static final int ICC_ACTIVE = 0;
    private static final int ICC_PRESENT_INACTIVE = 1;
    private static final int ICC_ABSENT = 2;
    private static final int CMD_FAILED = 1;
    private static final int CMD_TIME_EXTENSION = 2;

    private static final byte[] GET_UID_APDU = {(byte) 0xFF, (byte) 0xCA, 0x00, 0x00, 0x00};
    // HCE 회원 앱 SELECT AID(F05350415901) -> "SP1.<키 id>.<step>.<코드>" + 9000 (HceTokenService)
    private static final byte[] SELECT_HCE_APDU = {0x00, (byte) 0xA4, 0x04, 0x00, 0x06,
            (byte) 0xF0, 0x53, 0x50, 0x41, 0x59, 0x01, 0x00};
    // ACR122U pseudo-APDU: 카드 감지 시 부저 끄기(P2=00). 키오스크 웹 화면이 이미 소리를 낸다.
    private static final byte[] BUZZER_OFF_APDU = {(byte) 0xFF, 0x00, 0x52, 0x00, 0x00};
    // PC/SC Part 3 저장형 카드(MIFARE Classic/Ultralight/NTAG 등) ATR의 RID - 이게 있으면 SELECT를 건너뛴다.
    private static final byte[] PCSC_STORAGE_RID = {(byte) 0xA0, 0x00, 0x00, 0x03, 0x06};

    private static final int POLL_INTERVAL_MS = 200;
    private static final int ABSENT_DEBOUNCE_POLLS = 3;          // 약 0.6초 연속 없음이어야 다음 태그
    private static final int MAX_READ_ATTEMPTS = 3;              // 올려 둔 동안 읽기 재시도 한도
    private static final int MAX_CONSECUTIVE_IO_FAILURES = 5;    // USB 전송이 연달아 실패하면 세션 종료
    private static final long FALLBACK_PROBE_INTERVAL_MS = 1_000L;
    private static final int STATUS_TIMEOUT_MS = 500;
    private static final int CARD_TIMEOUT_MS = 2_000;            // PowerOn / APDU(폰 HCE 응답 포함)
    private static final int MAX_STALE_OR_EXTENSION_READS = 16;
    private static final int MAX_REALIGN_PUMPS = 4;               // 응답 밀림 복구용 GetSlotStatus 최대 개수(명령 하나당)
    private static final int REALIGN_READ_TIMEOUT_MS = 150;

    private enum PresencePath { UNKNOWN, SLOT_STATUS, POWER_ON_PROBE }

    private final UsbDeviceConnection connection;
    private final UsbInterface usbInterface;
    private final UsbEndpoint endpointIn;
    private final UsbEndpoint endpointOut;
    private final Callback callback;
    private final int inPacketSize;

    private volatile boolean running = true;
    private byte sequence = 0;

    private PresencePath presencePath = PresencePath.UNKNOWN;
    private long lastProbeAtMs = 0L;
    private boolean buzzerOffPending = false;

    // 지금 리더 위에 있는 카드에 대한 상태
    private boolean cardPresent = false;
    private boolean cardHandled = false;   // 이번 태그에서 읽기를 끝냈는지(성공이든 재시도 소진이든)
    private int readAttempts = 0;
    private int absentStreak = 0;
    private int ioFailures = 0;

    public CcidUidReader(UsbDeviceConnection connection, UsbInterface usbInterface,
                          UsbEndpoint endpointIn, UsbEndpoint endpointOut, Callback callback) {
        this.connection = connection;
        this.usbInterface = usbInterface;
        this.endpointIn = endpointIn;
        this.endpointOut = endpointOut;
        this.callback = callback;
        this.inPacketSize = Math.max(endpointIn.getMaxPacketSize(), 8);
    }

    public void stop() {
        running = false;
    }

    @Override
    public void run() {
        Log.d(TAG, "CCID thread started (iface " + usbInterface.getId()
                + ", IN mps " + endpointIn.getMaxPacketSize() + ", OUT mps " + endpointOut.getMaxPacketSize() + ")");
        drainIn();
        resync("session start");
        disableBuzzer();

        while (running) {
            try {
                pollOnce();
            } catch (UsbIoException e) {
                ioFailures++;
                // 카드를 읽던 중 끊긴 거면 이번 태그의 재시도 횟수에도 넣는다(안 그러면 같은 카드를 끝없이 다시 읽음).
                if (cardPresent && !cardHandled) noteReadFailure("I/O error while reading");
                Log.w(TAG, "USB I/O failure " + ioFailures + "/" + MAX_CONSECUTIVE_IO_FAILURES + ": " + e.getMessage());
                if (ioFailures >= MAX_CONSECUTIVE_IO_FAILURES) {
                    Log.e(TAG, "Too many USB failures, ending CCID session");
                    tryUsbReset();
                    running = false;
                    callback.onSessionFailed();
                    return;
                }
            } catch (Exception e) {
                Log.e(TAG, "CCID unexpected error, ending session", e);
                running = false;
                callback.onSessionFailed();
                return;
            }

            try {
                Thread.sleep(POLL_INTERVAL_MS);
            } catch (InterruptedException ignored) {
                running = false;
            }
        }
        Log.d(TAG, "CCID thread stopped");
    }

    // ---- 폴링 한 번 -------------------------------------------------------------------------

    private void pollOnce() throws UsbIoException {
        if (presencePath == PresencePath.POWER_ON_PROBE) {
            pollWithPowerOnProbe();
            return;
        }

        int icc = getSlotIccStatus();
        ioFailures = 0;
        boolean present = icc == ICC_ACTIVE || icc == ICC_PRESENT_INACTIVE;

        if (present && presencePath == PresencePath.UNKNOWN) {
            presencePath = PresencePath.SLOT_STATUS;
            Log.d(TAG, "presence path=SLOT_STATUS (reader reports card presence via GetSlotStatus, icc=" + icc + ")");
        }

        if (present) {
            onPresent();
            return;
        }

        onAbsent();

        // 슬롯 상태가 아직 한 번도 "있음"을 준 적이 없으면, 리더가 유무를 안 알려 주는 경우를 대비해 가끔 직접 켜 본다.
        if (presencePath == PresencePath.UNKNOWN) {
            long now = SystemClock.elapsedRealtime();
            if (now - lastProbeAtMs >= FALLBACK_PROBE_INTERVAL_MS) {
                lastProbeAtMs = now;
                byte[] atr = powerOn(true);
                if (atr != null && getSlotIccStatus() != ICC_ABSENT) {
                    // 탐침과 동시에 카드를 막 올린 경우 - 슬롯 상태도 이제 "있음"이면 리더는 정상이다.
                    presencePath = PresencePath.SLOT_STATUS;
                    Log.d(TAG, "presence path=SLOT_STATUS (confirmed after probe)");
                    onPresentWithAtr(atr);
                } else if (atr != null) {
                    presencePath = PresencePath.POWER_ON_PROBE;
                    Log.w(TAG, "presence path=POWER_ON_PROBE (GetSlotStatus said absent but IccPowerOn returned ATR "
                            + hex(atr) + ")");
                    markPresent("probe");
                    readCard(atr);
                }
            }
        }
    }

    // 슬롯 상태를 믿을 수 없는 리더용: 새 카드는 IccPowerOn으로, 올려 둔 카드가 남아 있는지는 GET UID로 본다.
    private void pollWithPowerOnProbe() throws UsbIoException {
        if (cardPresent && cardHandled) {
            byte[] uid = transmitApdu(GET_UID_APDU, false);
            ioFailures = 0;
            if (uid != null) {
                absentStreak = 0;
            } else {
                onAbsent();
            }
            return;
        }
        byte[] atr = powerOn(true);
        ioFailures = 0;
        if (atr == null) {
            onAbsent();
            return;
        }
        markPresent("probe");
        if (!cardHandled) readCard(atr);
    }

    private void onPresent() throws UsbIoException {
        markPresent("slot status");
        if (cardHandled) return;
        byte[] atr = powerOn(false);
        if (atr == null) {
            noteReadFailure("IccPowerOn failed");
            return;
        }
        readCard(atr);
    }

    // 이미 켜서 ATR을 받은 카드(탐침 직후)를 슬롯 상태 경로로 넘긴다.
    private void onPresentWithAtr(byte[] atr) throws UsbIoException {
        markPresent("probe+slot status");
        if (!cardHandled) readCard(atr);
    }

    private void markPresent(String how) {
        absentStreak = 0;
        if (!cardPresent) {
            Log.d(TAG, "card appeared (" + how + ")");
            cardPresent = true;
            cardHandled = false;
            readAttempts = 0;
        }
    }

    private void onAbsent() {
        if (!cardPresent) return;
        absentStreak++;
        if (absentStreak >= ABSENT_DEBOUNCE_POLLS) {
            Log.d(TAG, "card removed (absent x" + absentStreak + "), ready for next tap");
            cardPresent = false;
            cardHandled = false;
            readAttempts = 0;
            absentStreak = 0;
        }
    }

    // 카드가 켜진(ATR을 받은) 상태에서 결제 식별자를 읽어 콜백으로 한 번 보낸다.
    private void readCard(byte[] atr) throws UsbIoException {
        if (buzzerOffPending) {
            // Escape가 막힌 리더면 카드가 있을 때 XfrBlock으로 한 번 더 시도한다(실패해도 무시).
            buzzerOffPending = false;
            byte[] r = transmitApdu(BUZZER_OFF_APDU, true);
            Log.d(TAG, "buzzer off via XfrBlock: " + (r != null ? "ok" : "failed (ignored)"));
        }

        boolean storage = isStorageCardAtr(atr);
        Log.d(TAG, "reading card: ATR " + hex(atr) + (storage ? " (storage card, skip SELECT)" : " (ISO-DEP, try SELECT)"));

        if (!storage) {
            byte[] sel = transmitApdu(SELECT_HCE_APDU, true);
            if (sel != null && sel.length > 4) {
                String payload = new String(sel, StandardCharsets.US_ASCII).trim();
                if (payload.startsWith("SP1.")) {
                    Log.d(TAG, "HCE token read: " + payload);
                    deliver(payload);
                    return;
                }
                Log.d(TAG, "SELECT ok but not SP1 payload (" + sel.length + " bytes)");
            }
        }

        byte[] uid = transmitApdu(GET_UID_APDU, true);
        if (uid != null && uid.length > 0) {
            String hexUid = hex(uid).replace(' ', ':');
            Log.d(TAG, "card UID read: " + hexUid + " (" + uid.length + " bytes)");
            deliver(hexUid);
            return;
        }
        noteReadFailure("GET UID failed");
    }

    private void deliver(String value) {
        cardHandled = true;
        callback.onUidRead(value);
    }

    private void noteReadFailure(String why) {
        readAttempts++;
        if (readAttempts >= MAX_READ_ATTEMPTS) {
            cardHandled = true;
            Log.w(TAG, why + " - giving up for this tap after " + readAttempts + " attempts (remove and tap again)");
        } else {
            Log.d(TAG, why + " - retry " + readAttempts + "/" + MAX_READ_ATTEMPTS);
        }
    }

    // ---- 리더 명령 --------------------------------------------------------------------------

    private void disableBuzzer() {
        try {
            byte[] resp = transceive(PC_TO_RDR_ESCAPE, BUZZER_OFF_APDU, (byte) 0, RDR_TO_PC_ESCAPE, STATUS_TIMEOUT_MS, true);
            if (resp != null) {
                Log.d(TAG, "buzzer off via Escape: ok, resp " + hex(resp));
            } else {
                buzzerOffPending = true;
                Log.d(TAG, "buzzer off via Escape: failed, will retry via XfrBlock on first card");
            }
        } catch (UsbIoException e) {
            buzzerOffPending = true;
            Log.w(TAG, "buzzer off via Escape: I/O error (ignored): " + e.getMessage());
        }
    }

    // bmICCStatus(0/1/2)를 돌려준다. 응답이 없거나 이상하면 UsbIoException.
    private int getSlotIccStatus() throws UsbIoException {
        Response r = exchange(PC_TO_RDR_GET_SLOT_STATUS, new byte[0], (byte) 0, STATUS_TIMEOUT_MS);
        if (r.type != RDR_TO_PC_SLOT_STATUS) {
            throw new UsbIoException("GetSlotStatus: unexpected response type " + String.format("0x%02X", r.type));
        }
        return r.iccStatus();
    }

    // 카드 전원을 켜고 ATR을 돌려준다. 카드가 없으면(명령 실패, 보통 bError 0xFE ICC_MUTE) null.
    private byte[] powerOn(boolean quiet) throws UsbIoException {
        Response r = exchange(PC_TO_RDR_ICC_POWER_ON, new byte[0], (byte) 0 /* bPowerSelect: auto */, CARD_TIMEOUT_MS);
        if (r.type != RDR_TO_PC_DATA_BLOCK || r.commandStatus() == CMD_FAILED) {
            if (!quiet) {
                Log.d(TAG, "IccPowerOn failed: type " + String.format("0x%02X", r.type)
                        + " status " + String.format("0x%02X", r.status) + " error " + String.format("0x%02X", r.error));
            }
            return null;
        }
        return r.data;
    }

    // XfrBlock으로 APDU를 보내고 SW 9000이면 SW를 뗀 데이터, 아니면 null.
    private byte[] transmitApdu(byte[] apdu, boolean logFailure) throws UsbIoException {
        byte[] data = transceive(PC_TO_RDR_XFR_BLOCK, apdu, (byte) 0, RDR_TO_PC_DATA_BLOCK, CARD_TIMEOUT_MS, logFailure);
        if (data == null) return null;
        if (data.length < 2) {
            if (logFailure) Log.d(TAG, "APDU " + hex(apdu, 2) + ": short response " + hex(data));
            return null;
        }
        int sw1 = data[data.length - 2] & 0xFF;
        int sw2 = data[data.length - 1] & 0xFF;
        if (sw1 != 0x90 || sw2 != 0x00) {
            if (logFailure) Log.d(TAG, "APDU " + hex(apdu, 2) + ": SW " + String.format("%02X%02X", sw1, sw2));
            return null;
        }
        return Arrays.copyOfRange(data, 0, data.length - 2);
    }

    // 명령을 보내고 기대한 응답 타입 + 명령 성공이면 응답 데이터, 아니면 null.
    private byte[] transceive(byte type, byte[] payload, byte p7, byte expectType, int timeoutMs, boolean logFailure)
            throws UsbIoException {
        Response r = exchange(type, payload, p7, timeoutMs);
        if (r.type != expectType || r.commandStatus() == CMD_FAILED) {
            if (logFailure) {
                Log.d(TAG, String.format("cmd 0x%02X failed: resp type 0x%02X status 0x%02X error 0x%02X",
                        type, r.type, r.status, r.error));
            }
            return null;
        }
        return r.data;
    }

    // ---- CCID 전송 계층 ---------------------------------------------------------------------

    private static final class Response {
        byte type;
        byte status;
        byte error;
        byte[] data;

        int iccStatus() { return status & 0x03; }
        int commandStatus() { return (status >> 6) & 0x03; }
    }

    private static final class UsbIoException extends Exception {
        UsbIoException(String msg) { super(msg); }
    }

    // 요청 하나를 보내고 같은 bSeq의 최종 응답을 받는다. 이전에 타임아웃난 명령의 늦은 응답(다른 bSeq)은 버리고,
    // 시간 연장 요청(bmCommandStatus=2)이면 최종 응답이 올 때까지 다시 읽는다.
    private Response exchange(byte type, byte[] payload, byte p7, int timeoutMs) throws UsbIoException {
        return exchange(type, payload, p7, timeoutMs, true);
    }

    private Response exchange(byte type, byte[] payload, byte p7, int timeoutMs, boolean allowResync) throws UsbIoException {
        byte seq = sequence++;
        byte[] cmd = new byte[HEADER_LEN + payload.length];
        cmd[0] = type;
        putLength(cmd, payload.length);
        cmd[5] = 0x00;   // bSlot
        cmd[6] = seq;    // bSeq
        cmd[7] = p7;     // XfrBlock: bBWI / IccPowerOn: bPowerSelect / 그 외 RFU
        cmd[8] = 0x00;
        cmd[9] = 0x00;
        System.arraycopy(payload, 0, cmd, HEADER_LEN, payload.length);

        int sent = connection.bulkTransfer(endpointOut, cmd, cmd.length, timeoutMs);
        if (sent != cmd.length) {
            throw new UsbIoException(String.format("bulk OUT cmd 0x%02X returned %d/%d", type, sent, cmd.length));
        }

        // 응답 밀림 복구(2026-12-24 실기기): 세션을 전송 도중에 닫은 뒤(화면 끄기 등) ACR122U 응답이 명령 2개씩 늦게
        // 나오는 상태가 됐다 - 매 명령마다 앞 명령의 응답만 오고 내 응답은 다음 명령을 보내야 나와서, 늦은 응답을 버리고
        // 기다리면 영원히 타임아웃(USB를 뽑았다 꽂아야 풀림). 늦은 응답을 받았는데 내 응답이 바로 안 오면 가벼운
        // GetSlotStatus를 하나 더 보내 밀린 응답을 밀어낸다. 그 GetSlotStatus의 응답은 다음 명령 때 늦은 응답으로 버려진다.
        boolean sawStale = false;
        boolean resynced = !allowResync;
        int pumps = 0;
        for (int i = 0; i < MAX_STALE_OR_EXTENSION_READS; i++) {
            byte[] msg;
            try {
                msg = readMessage(sawStale ? REALIGN_READ_TIMEOUT_MS : timeoutMs);
            } catch (UsbIoException e) {
                if (sawStale && !resynced) {
                    // 표준 복구: CCID ABORT로 리더의 밀린 응답을 비우고, 이 명령은 실패로 돌려 다음 폴링에서 다시 한다.
                    resynced = true;
                    resync("stale responses");
                    throw new UsbIoException(String.format("cmd 0x%02X lost behind stale responses (resynced)", type));
                }
                if (sawStale && pumps < MAX_REALIGN_PUMPS) {
                    pumps++;
                    sendPump();
                    continue;
                }
                throw e;
            }
            Response r = new Response();
            r.type = msg[0];
            r.status = msg[7];
            r.error = msg[8];
            r.data = Arrays.copyOfRange(msg, HEADER_LEN, msg.length);
            if (msg[6] != seq) {
                Log.d(TAG, String.format("discard stale response type 0x%02X bSeq %d (want %d)",
                        msg[0], msg[6] & 0xFF, seq & 0xFF));
                sawStale = true;
                continue;
            }
            if (r.commandStatus() == CMD_TIME_EXTENSION) {
                Log.d(TAG, String.format("time extension requested for cmd 0x%02X (BWI x%d)", type, r.error & 0xFF));
                continue;
            }
            if (pumps > 0) Log.d(TAG, String.format("realigned cmd 0x%02X after %d pump(s)", type, pumps));
            return r;
        }
        throw new UsbIoException(String.format("no final response for cmd 0x%02X bSeq %d", type, seq & 0xFF));
    }

    // CCID 표준 동기화 복구(CCID 1.1 §5.3.1): ABORT 클래스 요청 + 같은 bSeq의 PC_to_RDR_Abort를 보내면 리더가 진행 중이던
    // 명령과 밀린 응답을 버리고 Abort에 대한 SlotStatus를 돌려준다. 세션 시작 때(앞 세션이 전송 도중 닫혔을 수 있음)와
    // 늦은 응답이 쌓였을 때 부른다. 결과는 로그로만 남긴다.
    private void resync(String why) {
        byte s = sequence++;
        int ctrl = connection.controlTransfer(0x21, 0x01, ((s & 0xFF) << 8), usbInterface.getId(), null, 0, 500);
        byte[] cmd = new byte[HEADER_LEN];
        cmd[0] = PC_TO_RDR_ABORT;
        cmd[6] = s;
        int sent = connection.bulkTransfer(endpointOut, cmd, cmd.length, STATUS_TIMEOUT_MS);
        int skipped = 0;
        boolean found = false;
        if (sent == cmd.length) {
            for (int i = 0; i < 10; i++) {
                byte[] msg;
                try {
                    msg = readMessage(REALIGN_READ_TIMEOUT_MS);
                } catch (UsbIoException e) {
                    break;
                }
                if (msg[0] == RDR_TO_PC_SLOT_STATUS && msg[6] == s) { found = true; break; }
                skipped++;
            }
        }
        drainIn();
        Log.d(TAG, "resync (" + why + "): ABORT ctrl=" + ctrl + " bulk=" + sent + " abortReply=" + found + " skipped=" + skipped);
    }

    // 마지막 수단: USB 포트 리셋(숨은 API, 뽑았다 꽂기와 비슷). 재열거되면 권한을 다시 받아야 할 수 있다.
    private void tryUsbReset() {
        try {
            Object ok = connection.getClass().getMethod("resetDevice").invoke(connection);
            Log.w(TAG, "USB resetDevice() -> " + ok);
        } catch (Throwable t) {
            Log.w(TAG, "USB resetDevice() unavailable: " + t);
        }
    }

    // 응답 밀림을 밀어내는 GetSlotStatus(응답은 기다리지 않는다).
    private void sendPump() throws UsbIoException {
        byte[] cmd = new byte[HEADER_LEN];
        cmd[0] = PC_TO_RDR_GET_SLOT_STATUS;
        cmd[6] = sequence++;
        int sent = connection.bulkTransfer(endpointOut, cmd, cmd.length, STATUS_TIMEOUT_MS);
        if (sent != cmd.length) throw new UsbIoException("bulk OUT pump returned " + sent);
    }

    // CCID 메시지 하나를 다 받을 때까지 읽는다(헤더의 dwLength로 총 길이를 알고, 64바이트 패킷 여러 개로 오면 이어 붙임).
    private byte[] readMessage(int timeoutMs) throws UsbIoException {
        byte[] buf = new byte[Math.max(inPacketSize * 4, 512)];
        int got = 0;
        int total = -1;
        int zeroReads = 0;
        while (total < 0 || got < total) {
            int want = total < 0 ? inPacketSize * 4 : roundUpToPacket(total - got);
            if (got + want > buf.length) buf = Arrays.copyOf(buf, got + want);
            byte[] chunk = new byte[want];
            int n = connection.bulkTransfer(endpointIn, chunk, want, timeoutMs);
            if (n < 0) {
                throw new UsbIoException("bulk IN timeout/error (got " + got + "/" + (total < 0 ? "?" : total) + ")");
            }
            if (n == 0) {
                // 앞 메시지가 패킷 크기의 배수로 끝나 따라온 0바이트 패킷(ZLP) - 건너뛴다.
                if (++zeroReads > 3) throw new UsbIoException("bulk IN: repeated zero-length packets");
                continue;
            }
            System.arraycopy(chunk, 0, buf, got, n);
            got += n;
            if (total < 0 && got >= HEADER_LEN) {
                long len = readLength(buf);
                if (len < 0 || len > 65_536) throw new UsbIoException("bulk IN: bad dwLength " + len);
                total = HEADER_LEN + (int) len;
            }
            // 헤더(10바이트)가 아직 다 안 왔으면(패킷이 아주 작은 리더) 계속 읽는다.
        }
        if (got > total) {
            Log.d(TAG, "bulk IN: " + (got - total) + " extra bytes after message ignored");
        }
        return Arrays.copyOf(buf, total);
    }

    // 세션 시작 때 IN 파이프에 남아 있던(이전 세션이 못 받은) 응답을 비운다.
    private void drainIn() {
        byte[] buf = new byte[Math.max(inPacketSize * 4, 512)];
        int drained = 0;
        for (int i = 0; i < 8; i++) {
            int n = connection.bulkTransfer(endpointIn, buf, buf.length, 50);
            if (n <= 0) break;
            drained += n;
        }
        if (drained > 0) Log.d(TAG, "drained " + drained + " stale bytes from IN pipe");
    }

    private int roundUpToPacket(int n) {
        return ((n + inPacketSize - 1) / inPacketSize) * inPacketSize;
    }

    private static void putLength(byte[] b, int len) {
        b[1] = (byte) (len & 0xFF);
        b[2] = (byte) ((len >> 8) & 0xFF);
        b[3] = (byte) ((len >> 16) & 0xFF);
        b[4] = (byte) ((len >> 24) & 0xFF);
    }

    private static long readLength(byte[] b) {
        return (b[1] & 0xFFL) | ((b[2] & 0xFFL) << 8) | ((b[3] & 0xFFL) << 16) | ((b[4] & 0xFFL) << 24);
    }

    // ---- 도우미 -----------------------------------------------------------------------------

    static boolean isStorageCardAtr(byte[] atr) {
        if (atr == null) return false;
        outer:
        for (int i = 0; i + PCSC_STORAGE_RID.length <= atr.length; i++) {
            for (int j = 0; j < PCSC_STORAGE_RID.length; j++) {
                if (atr[i + j] != PCSC_STORAGE_RID[j]) continue outer;
            }
            return true;
        }
        return false;
    }

    private static String hex(byte[] bytes) {
        return hex(bytes, bytes == null ? 0 : bytes.length);
    }

    // 대문자 헥스, 바이트 사이 공백(UID는 호출부에서 ':'로 바꾼다).
    private static String hex(byte[] bytes, int max) {
        if (bytes == null) return "null";
        StringBuilder sb = new StringBuilder();
        int n = Math.min(max, bytes.length);
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(' ');
            sb.append(String.format("%02X", bytes[i]));
        }
        return sb.toString();
    }
}
