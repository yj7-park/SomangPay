package com.somangpay.kiosk;

import android.content.SharedPreferences;
import android.nfc.cardemulation.HostApduService;
import android.os.Bundle;
import android.util.Log;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

// HCE 결제 토큰 (2026-12-20): 유저앱이 카드처럼 응답한다.
// 프로토콜: 키오스크가 SELECT AID(F05350415901)를 보내면 동적 QR과 같은
// "SP1.<키 id>.<step>.<코드 10자>" 페이로드를 ASCII로 돌려준다(+9000).
// 키는 로그인한 웹앱이 AndroidInterface.storeHceKey()로 SharedPreferences에 넣어 둔다.
// 백엔드는 기존 dynamic_qr.resolve()로 검증하므로 계정 ID 자체는 오가지 않는다.
public class HceTokenService extends HostApduService {
    private static final String TAG = "HceTokenService";
    public static final String PREFS = "hce_token";
    // F0(proprietary) + "SPAY" + 01
    static final byte[] AID = {(byte) 0xF0, 0x53, 0x50, 0x41, 0x59, 0x01};
    private static final byte[] SW_OK = {(byte) 0x90, 0x00};
    private static final byte[] SW_NOT_FOUND = {(byte) 0x6A, (byte) 0x82};
    private static final byte[] SW_NOT_ALLOWED = {(byte) 0x69, (byte) 0x85};

    @Override
    public byte[] processCommandApdu(byte[] apdu, Bundle extras) {
        if (!isSelectAid(apdu)) return SW_NOT_FOUND;
        String payload = currentPayload();
        if (payload == null) return SW_NOT_ALLOWED;
        byte[] body = payload.getBytes(StandardCharsets.US_ASCII);
        byte[] out = Arrays.copyOf(body, body.length + 2);
        out[body.length] = SW_OK[0];
        out[body.length + 1] = SW_OK[1];
        return out;
    }

    @Override
    public void onDeactivated(int reason) {
    }

    static boolean isSelectAid(byte[] apdu) {
        // 00 A4 04 00 Lc <AID> [Le]
        if (apdu == null || apdu.length < 5 + AID.length) return false;
        if (apdu[0] != 0x00 || apdu[1] != (byte) 0xA4 || apdu[2] != 0x04 || apdu[3] != 0x00) return false;
        if ((apdu[4] & 0xFF) != AID.length) return false;
        for (int i = 0; i < AID.length; i++) {
            if (apdu[5 + i] != AID[i]) return false;
        }
        return true;
    }

    private String currentPayload() {
        SharedPreferences p = getSharedPreferences(PREFS, MODE_PRIVATE);
        long keyId = p.getLong("key_id", 0);
        String secretHex = p.getString("secret", null);
        long offsetMs = p.getLong("clock_offset_ms", 0);
        if (keyId <= 0 || secretHex == null || secretHex.isEmpty()) return null;
        long step = (System.currentTimeMillis() + offsetMs) / 30000L;
        try {
            byte[] secret = hexToBytes(secretHex);
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            byte[] sig = mac.doFinal((keyId + "." + step).getBytes(StandardCharsets.US_ASCII));
            String code = base32(sig).substring(0, 10);
            return "SP1." + keyId + "." + step + "." + code;
        } catch (Exception e) {
            Log.w(TAG, "payload failed: " + e.getMessage());
            return null;
        }
    }

    static String base32(byte[] bytes) {
        final String alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
        StringBuilder out = new StringBuilder();
        int bits = 0, value = 0;
        for (byte b : bytes) {
            value = (value << 8) | (b & 0xFF);
            bits += 8;
            while (bits >= 5) {
                out.append(alphabet.charAt((value >>> (bits - 5)) & 31));
                bits -= 5;
            }
        }
        if (bits > 0) out.append(alphabet.charAt((value << (5 - bits)) & 31));
        return out.toString();
    }

    private static byte[] hexToBytes(String hex) {
        byte[] out = new byte[hex.length() / 2];
        for (int i = 0; i < out.length; i++) {
            out[i] = (byte) Integer.parseInt(hex.substring(i * 2, i * 2 + 2), 16);
        }
        return out;
    }
}
