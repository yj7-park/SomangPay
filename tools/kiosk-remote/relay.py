#!/usr/bin/env python3
"""키오스크 원격 조작 중계 서버(2026-12-15).

관리자 앱(브라우저/관리자 APK WebView) <-WebSocket-> 이 중계 <-adb(Tailscale)-> 키오스크 태블릿(scrcpy-server).

- 운영 서버엔 Tailscale/adb가 없어서 dev 인스턴스(Tailscale userspace + SOCKS5 127.0.0.1:18081)에서 돈다.
- 인증: 운영(또는 dev) 백엔드가 `POST /api/admin/kiosks/{id}/remote-session`으로 발급한 접속권(ticket)만 받는다.
  ticket = base64url(JSON {k: 키오스크 id, h: Tailscale IP, exp, n: 1회용 nonce, u: 관리자 이름}) + "." + base64url(HMAC-SHA256).
  비밀키는 백엔드 .env의 KIOSK_REMOTE_SECRET과 같아야 한다(여기선 KIOSK_REMOTE_SECRETS, 쉼표로 여러 개 - 운영/dev 따로).
- 화면: scrcpy-server(v3.3.4, H.264)를 adb로 띄워 영상 패킷(12바이트 머리 + 데이터)을 그대로 바이너리 메시지로 넘기고,
  브라우저는 WebCodecs로 디코딩한다. 조작: 브라우저가 보낸 JSON(touch/key/back/text/scroll/reset)을 여기서 scrcpy 제어
  메시지로 바꿔 보낸다 - 허용한 종류만 통과(클립보드·앱 실행 등은 막음).
- 한 키오스크엔 세션 하나만(새로 붙으면 이전 세션을 끊음), 최대 30분.
"""
import asyncio
import base64
import hashlib
import hmac
import ipaddress
import json
import logging
import os
import secrets
import struct
import time

import websockets

LISTEN_HOST = os.environ.get("KIOSK_REMOTE_LISTEN_HOST", "127.0.0.1")
LISTEN_PORT = int(os.environ.get("KIOSK_REMOTE_LISTEN_PORT", "8765"))
SECRETS = [s.strip().encode() for s in os.environ.get("KIOSK_REMOTE_SECRETS", "").split(",") if s.strip()]
SOCKS_HOST = os.environ.get("KIOSK_REMOTE_SOCKS_HOST", "127.0.0.1")
SOCKS_PORT = int(os.environ.get("KIOSK_REMOTE_SOCKS_PORT", "18081"))
SERVER_JAR = os.path.expanduser(os.environ.get("KIOSK_REMOTE_SERVER_JAR", "~/kiosk-remote/scrcpy-server-v3.3.4"))
SERVER_VERSION = "3.3.4"
DEVICE_JAR = f"/data/local/tmp/somangpay-scrcpy-{SERVER_VERSION}.jar"
ALLOWED_ORIGINS = {o.strip() for o in os.environ.get(
    "KIOSK_REMOTE_ORIGINS",
    "https://somangpay.duckdns.org,https://pay.somangchurch.or.kr,https://dev-somangpay.duckdns.org",
).split(",") if o.strip()}
MAX_SESSION_SECONDS = 30 * 60
# 카메라 스트림(2026-12-19): 화면과 같은 WebSocket으로 1바이트 태그(0=화면,1=카메라)를 앞에 붙여 보낸다.
# KIOSK_REMOTE_CAMERA=front|back|off (기본 front). 카메라가 실패해도 화면 세션은 계속된다.
CAMERA_FACING = os.environ.get("KIOSK_REMOTE_CAMERA", "front").strip().lower()
TAILSCALE_NET = ipaddress.ip_network("100.64.0.0/10")

log = logging.getLogger("kiosk-remote")

# Tailscale IP -> 로컬 포워더 포트(127.0.0.1:port -> SOCKS5 -> ip:5555). adb 시리얼이 바뀌지 않게 재사용한다.
_forwarders: dict = {}
# 외부 고정 포워더(kiosk-adb-tailscale.service)가 이미 제공하는 IP=포트. 여기 있으면 동적 포트를 새로 만들지 않고 재사용해
# adb 기기 목록에 같은 태블릿이 중복으로 뜨지 않게 한다. 형식: "ip=port,ip=port" (KIOSK_REMOTE_FIXED_FORWARDERS로 변경 가능)
FIXED_FORWARDERS = {}
for _pair in os.environ.get(
    "KIOSK_REMOTE_FIXED_FORWARDERS", "100.114.117.46=15556,100.74.251.29=15557,100.93.250.4=15558"
).split(","):
    _pair = _pair.strip()
    if "=" in _pair:
        _ip, _port = _pair.split("=", 1)
        FIXED_FORWARDERS[_ip.strip()] = int(_port)
_sessions: dict = {}  # Tailscale IP -> Session
_used_nonces: dict = {}


def _b64d(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def verify_ticket(ticket: str):
    try:
        body, sig = ticket.split(".", 1)
        raw = _b64d(body)
        given = _b64d(sig)
    except Exception:
        return None
    if not any(hmac.compare_digest(hmac.new(sec, raw, hashlib.sha256).digest(), given) for sec in SECRETS):
        return None
    try:
        p = json.loads(raw)
        host = str(p["h"])
        exp = float(p["exp"])
        nonce = str(p["n"])
    except Exception:
        return None
    now = time.time()
    if exp < now:
        return None
    for n, e in list(_used_nonces.items()):
        if e < now:
            _used_nonces.pop(n, None)
    if nonce in _used_nonces:
        return None
    try:
        if ipaddress.ip_address(host) not in TAILSCALE_NET:
            return None
    except ValueError:
        return None
    _used_nonces[nonce] = exp + 5
    return p


# ---------------- SOCKS5 포워더 ----------------
async def _socks_connect(host: str, port: int):
    r, w = await asyncio.wait_for(asyncio.open_connection(SOCKS_HOST, SOCKS_PORT), 5)
    w.write(b"\x05\x01\x00")
    await w.drain()
    if await r.readexactly(2) != b"\x05\x00":
        raise ConnectionError("socks auth")
    w.write(b"\x05\x01\x00\x01" + ipaddress.ip_address(host).packed + struct.pack("!H", port))
    await w.drain()
    hdr = await r.readexactly(4)
    if hdr[1] != 0:
        raise ConnectionError(f"socks connect failed {hdr[1]}")
    atyp = hdr[3]
    if atyp == 1:
        await r.readexactly(4 + 2)
    elif atyp == 4:
        await r.readexactly(16 + 2)
    else:
        n = (await r.readexactly(1))[0]
        await r.readexactly(n + 2)
    return r, w


async def _pipe(r, w):
    try:
        while True:
            data = await r.read(65536)
            if not data:
                break
            w.write(data)
            await w.drain()
    except Exception:
        pass
    finally:
        try:
            w.close()
        except Exception:
            pass


async def ensure_forwarder(host: str) -> int:
    if host in FIXED_FORWARDERS:
        return FIXED_FORWARDERS[host]
    if host in _forwarders:
        return _forwarders[host]

    async def handle(cr, cw):
        try:
            ur, uw = await _socks_connect(host, 5555)
        except Exception as e:
            log.warning("forward %s failed: %s", host, e)
            cw.close()
            return
        await asyncio.gather(_pipe(cr, uw), _pipe(ur, cw))

    server = await asyncio.start_server(handle, "127.0.0.1", 0)
    port = server.sockets[0].getsockname()[1]
    _forwarders[host] = port
    log.info("forwarder %s -> 127.0.0.1:%d", host, port)
    return port


async def run(*args, timeout=15.0):
    p = await asyncio.create_subprocess_exec(*args, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.STDOUT)
    try:
        out, _ = await asyncio.wait_for(p.communicate(), timeout)
    except asyncio.TimeoutError:
        p.kill()
        raise
    return p.returncode, out.decode(errors="replace").strip()


async def ensure_adb(host: str) -> str:
    port = await ensure_forwarder(host)
    serial = f"127.0.0.1:{port}"
    for attempt in range(3):
        _, state = await run("adb", "-s", serial, "get-state", timeout=5)
        if state == "device":
            return serial
        await run("adb", "connect", serial, timeout=10)
        await asyncio.sleep(1 + attempt)
    raise RuntimeError("태블릿에 adb로 연결하지 못했어요(Tailscale·무선 디버깅 확인).")


def _free_port() -> int:
    import socket
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    return port


# ---------------- scrcpy 제어 메시지 ----------------
def _u16_fixed(v: float) -> int:
    v = max(0.0, min(1.0, v))
    return 0xFFFF if v >= 1.0 else int(v * 0x10000)


def _i16_fixed(v: float) -> int:
    v = max(-1.0, min(1.0, v))
    return 0x7FFF if v >= 1.0 else int(v * 0x8000)


def build_control(msg: dict):
    """허용한 조작만 scrcpy 제어 메시지(bytes 목록)로 바꾼다. 모르는 건 None."""
    t = msg.get("t")
    if t == "touch":
        action = int(msg["a"])
        if action not in (0, 1, 2):
            return None
        pid = int(msg.get("id", -2))
        x, y, w, h = int(msg["x"]), int(msg["y"]), int(msg["w"]), int(msg["h"])
        if not (0 < w <= 0xFFFF and 0 < h <= 0xFFFF):
            return None
        pressure = 0 if action == 1 else 0xFFFF
        return [struct.pack(">BBqiiHHHii", 2, action, pid, x, y, w, h, pressure, 0, 0)]
    if t == "key":
        code = int(msg["code"])
        if code not in (3, 4, 187, 224, 26, 66, 67, 61, 19, 20, 21, 22):  # HOME BACK APP_SWITCH WAKEUP POWER ENTER DEL TAB 방향키
            return None
        return [struct.pack(">BBiii", 0, a, code, 0, 0) for a in (0, 1)]
    if t == "back":
        return [struct.pack(">BB", 4, 0), struct.pack(">BB", 4, 1)]
    if t == "text":
        data = str(msg.get("s", ""))[:300].encode("utf-8")
        if not data:
            return None
        return [struct.pack(">BI", 1, len(data)) + data]
    if t == "scroll":
        x, y, w, h = int(msg["x"]), int(msg["y"]), int(msg["w"]), int(msg["h"])
        hs = _i16_fixed(float(msg.get("dx", 0)) / 16)
        vs = _i16_fixed(float(msg.get("dy", 0)) / 16)
        return [struct.pack(">BiiHHhhi", 3, x, y, w, h, hs, vs, 0)]
    if t == "reset":
        return [struct.pack(">B", 17)]
    if t == "panel":
        return [struct.pack(">B", 5)]
    return None


# ---------------- 세션 ----------------
class Session:
    def __init__(self, ws, host: str, ticket: dict):
        self.ws = ws
        self.host = host
        self.ticket = ticket
        self.proc = None
        self.serial = None
        self.local_port = None
        self.video = None
        self.control_w = None
        self.cam_proc = None
        self.cam_video = None
        self.cam_port = None
        self.cam_task = None
        self.cam_log_tail = []
        self.want_camera = False
        self.closed = asyncio.Event()

    async def status(self, text: str):
        try:
            await self.ws.send(json.dumps({"type": "status", "text": text}, ensure_ascii=False))
        except Exception:
            pass

    async def start(self):
        await self.status("태블릿에 연결하는 중…")
        self.serial = await ensure_adb(self.host)
        code, out = await run("adb", "-s", self.serial, "push", SERVER_JAR, DEVICE_JAR, timeout=30)
        if code != 0:
            raise RuntimeError(f"scrcpy 서버 전송 실패: {out[-200:]}")
        scid = secrets.randbits(31)
        name = f"scrcpy_{scid:08x}"
        self.local_port = _free_port()
        code, out = await run("adb", "-s", self.serial, "forward", f"tcp:{self.local_port}", f"localabstract:{name}")
        if code != 0:
            raise RuntimeError(f"adb forward 실패: {out[-200:]}")
        await self.status("화면을 여는 중…")
        self.proc = await asyncio.create_subprocess_exec(
            "adb", "-s", self.serial, "shell",
            f"CLASSPATH={DEVICE_JAR}", "app_process", "/", "com.genymobile.scrcpy.Server", SERVER_VERSION,
            f"scid={scid:08x}", "log_level=warn", "tunnel_forward=true", "audio=false", "control=true",
            "max_size=1280", "video_bit_rate=2500000", "max_fps=30", "video_codec=h264",
            "clipboard_autosync=false", "cleanup=true", "power_on=false",
            stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.STDOUT,
        )
        asyncio.create_task(self._log_proc())

        # 첫 소켓(영상)은 서버가 뜰 때까지 dummy byte가 안 온다 - 될 때까지 다시 붙는다.
        deadline = time.time() + 10
        while True:
            try:
                r, w = await asyncio.open_connection("127.0.0.1", self.local_port)
                b = await asyncio.wait_for(r.read(1), 2)
                if b:
                    self.video = (r, w)
                    break
                w.close()
            except Exception:
                pass
            if time.time() > deadline or (self.proc.returncode is not None):
                raise RuntimeError("태블릿에서 화면 전송 서버가 시작되지 않았어요.")
            await asyncio.sleep(0.2)
        cr, cw = await asyncio.open_connection("127.0.0.1", self.local_port)
        self.control_w = cw
        asyncio.create_task(self._drain_device_messages(cr))

        vr = self.video[0]
        meta = await asyncio.wait_for(vr.readexactly(64), 10)
        device_name = meta.split(b"\0", 1)[0].decode(errors="replace")
        codec, width, height = struct.unpack(">III", await asyncio.wait_for(vr.readexactly(12), 10))
        await self.ws.send(json.dumps({"type": "meta", "device": device_name, "codec": codec,
                                       "width": width, "height": height}))
        log.info("session %s (%s) kiosk=%s by %s %dx%d", self.host, device_name, self.ticket.get("k"),
                 self.ticket.get("u"), width, height)

    async def _log_proc(self):
        try:
            while True:
                line = await self.proc.stdout.readline()
                if not line:
                    break
                log.info("[scrcpy %s] %s", self.host, line.decode(errors="replace").rstrip())
        except Exception:
            pass

    async def _drain_device_messages(self, r):
        try:
            while await r.read(4096):
                pass
        except Exception:
            pass

    async def pump_video(self, tag=b"\x00", reader=None):
        r = reader or self.video[0]
        while True:
            hdr = await r.readexactly(12)
            size = struct.unpack(">I", hdr[8:12])[0]
            data = await r.readexactly(size)
            await self.ws.send((tag + hdr + data) if self.want_camera else (hdr + data))

    async def start_camera(self, notify_error=True):
        # 두 번째 scrcpy-server를 카메라 소스로 띄운다. 실패하면 camera_error만 보내고 화면은 유지.
        if CAMERA_FACING not in ("front", "back"):
            return
        try:
            # 화면 서버(cleanup=true)가 jar를 지웠을 수 있어 카메라용으로 다시 전송한다.
            code, out = await run("adb", "-s", self.serial, "push", SERVER_JAR, DEVICE_JAR, timeout=30)
            if code != 0:
                raise RuntimeError(f"카메라 scrcpy 서버 전송 실패: {out[-200:]}")
            scid = secrets.randbits(31)
            name = f"scrcpy_{scid:08x}"
            self.cam_port = _free_port()
            code, out = await run("adb", "-s", self.serial, "forward", f"tcp:{self.cam_port}", f"localabstract:{name}")
            if code != 0:
                raise RuntimeError(f"카메라 adb forward 실패: {out[-200:]}")
            self.cam_proc = await asyncio.create_subprocess_exec(
                "adb", "-s", self.serial, "shell",
                f"CLASSPATH={DEVICE_JAR}", "app_process", "/", "com.genymobile.scrcpy.Server", SERVER_VERSION,
                f"scid={scid:08x}", "log_level=info", "tunnel_forward=true", "audio=false", "control=false",
                "video_source=camera", f"camera_facing={CAMERA_FACING}", "max_size=1280",
                "video_bit_rate=1200000", "max_fps=24", "video_codec=h264",
                "cleanup=true",
                stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.STDOUT,
            )
            asyncio.create_task(self._log_cam_proc())
            deadline = time.time() + 12
            while True:
                try:
                    r, w = await asyncio.open_connection("127.0.0.1", self.cam_port)
                    b = await asyncio.wait_for(r.read(1), 2)
                    if b:
                        self.cam_video = (r, w)
                        break
                    w.close()
                except Exception:
                    pass
                if time.time() > deadline or (self.cam_proc.returncode is not None):
                    raise RuntimeError("카메라 전송 서버가 시작되지 않았어요.")
                await asyncio.sleep(0.2)
            cr = self.cam_video[0]
            await asyncio.wait_for(cr.readexactly(64), 10)
            codec, width, height = struct.unpack(">III", await asyncio.wait_for(cr.readexactly(12), 10))
            await self.ws.send(json.dumps({"type": "camera_meta", "codec": codec,
                                           "width": width, "height": height, "facing": CAMERA_FACING}))
            log.info("camera %s %s %dx%d", self.host, CAMERA_FACING, width, height)
        except Exception as e:
            await asyncio.sleep(0.6)  # 서버 스택트레이스가 로그에 도착할 시간
            tail = " ".join(self.cam_log_tail)
            if "CAMERA_IN_USE" in tail or "Higher-priority client" in tail:
                e = RuntimeError("키오스크 앱이 카메라를 사용 중이에요(QR 스캐너).")
            log.warning("camera %s error: %s | %s", self.host, e, tail[-300:])
            if notify_error:
                try:
                    await self.ws.send(json.dumps({"type": "camera_error", "text": str(e)}, ensure_ascii=False))
                except Exception:
                    pass

    async def _log_cam_proc(self):
        try:
            while True:
                line = await self.cam_proc.stdout.readline()
                if not line:
                    break
                text = line.decode(errors="replace").rstrip()
                self.cam_log_tail = (self.cam_log_tail + [text])[-40:]
                log.info("[scrcpy-cam %s] %s", self.host, text)
        except Exception:
            pass

    async def pump_camera(self):
        if not self.cam_video:
            return
        try:
            await self.pump_video(b"\x01", self.cam_video[0])
        except Exception:
            pass  # 카메라가 끊겨도 화면 세션은 유지

    async def pump_input(self):
        async for raw in self.ws:
            if isinstance(raw, bytes):
                continue
            try:
                msg = json.loads(raw)
                packets = build_control(msg)
            except Exception:
                packets = None
            if not packets:
                continue
            for p in packets:
                self.control_w.write(p)
            await self.control_w.drain()

    async def close(self):
        if self.closed.is_set():
            return
        self.closed.set()
        for s in (self.video[1] if self.video else None, self.control_w,
                  self.cam_video[1] if self.cam_video else None):
            try:
                if s:
                    s.close()
            except Exception:
                pass
        for proc in (self.proc, self.cam_proc):
            if proc and proc.returncode is None:
                try:
                    proc.kill()
                except Exception:
                    pass
        if self.serial:
            for port in (self.local_port, self.cam_port):
                if port:
                    try:
                        await run("adb", "-s", self.serial, "forward", "--remove", f"tcp:{port}", timeout=5)
                    except Exception:
                        pass
        try:
            await self.ws.close()
        except Exception:
            pass
        log.info("session closed %s", self.host)


async def handler(ws):
    origin = ws.request.headers.get("Origin")
    if ALLOWED_ORIGINS and origin not in ALLOWED_ORIGINS:
        await ws.close(4003, "origin")
        return
    try:
        first = await asyncio.wait_for(ws.recv(), 10)
        first_msg = json.loads(first)
        ticket = verify_ticket(first_msg.get("ticket", ""))
        want_camera = bool(first_msg.get("camera"))
    except Exception:
        ticket = None
    if not ticket:
        await ws.send(json.dumps({"type": "error", "text": "접속권이 올바르지 않거나 만료됐어요. 다시 열어 주세요."}, ensure_ascii=False))
        await ws.close(4001, "ticket")
        return
    host = ticket["h"]
    old = _sessions.get(host)
    if old:
        await old.status("다른 관리자가 원격 조작을 시작해서 끊었어요.")
        await old.close()
    sess = Session(ws, host, ticket)
    sess.want_camera = want_camera
    _sessions[host] = sess
    try:
        await sess.start()
        # 카메라는 새 클라이언트가 접속권과 함께 camera:true를 보낼 때만 켠다(옛 클라이언트 프로토콜 호환).
        if sess.want_camera:
            await sess.start_camera(notify_error=False)
            if not sess.cam_video:
                await asyncio.sleep(1.5)
                sess.cam_log_tail = []
                await sess.start_camera()
            sess.cam_task = asyncio.create_task(sess.pump_camera())
        tasks = [asyncio.create_task(sess.pump_video()), asyncio.create_task(sess.pump_input())]
        done, pending = await asyncio.wait(tasks[:2], timeout=MAX_SESSION_SECONDS, return_when=asyncio.FIRST_COMPLETED)
        pending = set(tasks) - done
        if sess.cam_task:
            pending.add(sess.cam_task)
        if not done:
            await sess.status("30분이 지나 원격 조작을 끝냈어요.")
        for t in pending:
            t.cancel()
    except Exception as e:
        log.warning("session %s error: %s", host, e)
        try:
            await ws.send(json.dumps({"type": "error", "text": str(e) or "연결이 끊겼어요."}, ensure_ascii=False))
        except Exception:
            pass
    finally:
        await sess.close()
        if _sessions.get(host) is sess:
            _sessions.pop(host, None)


async def main():
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    if not SECRETS:
        raise SystemExit("KIOSK_REMOTE_SECRETS가 비어 있어요.")
    if not os.path.exists(SERVER_JAR):
        raise SystemExit(f"scrcpy 서버 파일이 없어요: {SERVER_JAR} (fetch-server.sh 실행)")
    async with websockets.serve(handler, LISTEN_HOST, LISTEN_PORT, max_size=1 << 16, ping_interval=20):
        log.info("listening on %s:%d", LISTEN_HOST, LISTEN_PORT)
        await asyncio.Future()


if __name__ == "__main__":
    asyncio.run(main())
