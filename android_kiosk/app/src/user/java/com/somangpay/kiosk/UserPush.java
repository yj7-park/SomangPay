package com.somangpay.kiosk;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.util.Log;
import android.webkit.WebView;
import com.google.firebase.messaging.FirebaseMessaging;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;
import org.json.JSONTokener;

// 회원 앱(Play) 푸시 - FCM 토큰을 로그인한 회원 계정에 연결한다(2026-12-18, play-store 브랜치).
//
// WebView는 Web Push(서비스워커 PushManager)를 받지 못해서, PWA 회원이 받는 알림(충전 반영 등)을 Play 앱은
// FCM으로 받는다. 웹 코드(user.js)는 건드리지 않는다: 로그인 상태는 웹이 localStorage("user_token")에 두는
// 회원 토큰으로 알 수 있으니, 앱이 화면에 떠 있는 동안 몇 초마다 그 값을 읽어
//   - 토큰이 생기거나 바뀌면(로그인) 서버 POST /api/push/fcm-token 으로 이 기기 FCM 토큰을 등록하고
//   - 토큰이 사라지면(로그아웃) DELETE /api/push/fcm-token 으로 지운다(로그아웃한 폰에 알림이 가지 않게).
// 서버에 이 API가 아직 없으면(404) 조용히 넘어가고 몇 시간 뒤 다시 시도한다 - 앱만 먼저 출시해도 문제없다.
// 회원 토큰 자체는 저장하지 않는다(같은 계정인지 비교할 해시만 둔다).
final class UserPush {
    private UserPush() {}

    private static final String TAG = "SomangUserPush";
    static final String CHANNEL_ID = "somangpay_user_push";

    private static final String PREFS = "somang_user_push";
    private static final String KEY_REGISTERED_FCM = "registered_fcm_token";
    private static final String KEY_REGISTERED_USER_HASH = "registered_user_hash";
    private static final String KEY_REGISTERED_AT = "registered_at";
    private static final String KEY_LAST_ATTEMPT_AT = "last_attempt_at";
    private static final String KEY_NOTIF_PERMISSION_ASKED = "notif_permission_asked";

    private static final long WATCH_INTERVAL_MS = 10_000L;
    private static final long REFRESH_AFTER_MS = 24L * 60 * 60 * 1000; // 하루에 한 번은 다시 등록(서버에서 지워졌을 때 대비)
    private static final long RETRY_AFTER_MS = 6L * 60 * 60 * 1000;    // 서버에 API가 없거나 실패하면 6시간 뒤 재시도
    private static final int REQ_POST_NOTIFICATIONS = 206;

    private static final ExecutorService NET = Executors.newSingleThreadExecutor();
    private static Runnable watchTask;
    private static Handler watchHandler;
    private static volatile boolean busy = false;

    static void createNotificationChannel(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID, "소망페이 알림", NotificationManager.IMPORTANCE_DEFAULT);
        channel.setDescription("충전 반영, 결제 등 내 계정 알림");
        nm.createNotificationChannel(channel);
    }

    static void startWatching(MainActivity activity) {
        if (!BuildConfig.FCM_CONFIGURED) return;
        stopWatching();
        final Handler handler = activity.getMainHandlerForHooks();
        final WebView webView = activity.getWebViewForHooks();
        if (handler == null || webView == null) return;
        watchHandler = handler;
        watchTask = new Runnable() {
            @Override
            public void run() {
                checkLoginState(activity, webView);
                if (watchTask == this) handler.postDelayed(this, WATCH_INTERVAL_MS);
            }
        };
        handler.postDelayed(watchTask, 2_000L);
    }

    static void stopWatching() {
        if (watchHandler != null && watchTask != null) watchHandler.removeCallbacks(watchTask);
        watchTask = null;
        watchHandler = null;
    }

    private static void checkLoginState(MainActivity activity, WebView webView) {
        webView.evaluateJavascript(
                "(function(){try{return localStorage.getItem('user_token');}catch(e){return null;}})()",
                value -> onUserToken(activity, parseJsString(value)));
    }

    private static String parseJsString(String jsValue) {
        if (jsValue == null) return null;
        try {
            Object o = new JSONTokener(jsValue).nextValue();
            return (o instanceof String && !((String) o).isEmpty()) ? (String) o : null;
        } catch (Exception e) {
            return null;
        }
    }

    private static void onUserToken(MainActivity activity, String userToken) {
        if (busy) return;
        final Context app = activity.getApplicationContext();
        final SharedPreferences prefs = prefs(app);
        final String registeredFcm = prefs.getString(KEY_REGISTERED_FCM, null);

        if (userToken == null) {
            // 로그아웃 상태 - 이 기기에 등록된 토큰이 있으면 서버에서 지운다.
            if (registeredFcm != null) {
                busy = true;
                NET.execute(() -> {
                    try {
                        unregisterOnServer(registeredFcm);
                    } finally {
                        prefs.edit().remove(KEY_REGISTERED_FCM).remove(KEY_REGISTERED_USER_HASH)
                                .remove(KEY_REGISTERED_AT).apply();
                        busy = false;
                    }
                });
            }
            return;
        }

        final String userHash = sha256(userToken);
        final long now = System.currentTimeMillis();
        boolean sameUser = userHash.equals(prefs.getString(KEY_REGISTERED_USER_HASH, null));
        boolean fresh = now - prefs.getLong(KEY_REGISTERED_AT, 0L) < REFRESH_AFTER_MS;
        if (registeredFcm != null && sameUser && fresh) return;
        // 같은 회원으로 최근에 시도했다가 실패(서버 미배포 등)했으면 잠시 쉰다.
        if (sameUser && now - prefs.getLong(KEY_LAST_ATTEMPT_AT, 0L) < RETRY_AFTER_MS && registeredFcm == null) return;

        askNotificationPermissionOnce(activity, prefs);

        busy = true;
        FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
            if (!task.isSuccessful() || task.getResult() == null) {
                Log.w(TAG, "FCM 토큰을 받지 못함", task.getException());
                busy = false;
                return;
            }
            final String fcmToken = task.getResult();
            NET.execute(() -> {
                try {
                    // 다른 회원이 이 폰에서 로그인한 경우 - 이전 회원 쪽 등록을 먼저 지운다.
                    if (registeredFcm != null && !sameUser) unregisterOnServer(registeredFcm);
                    SharedPreferences.Editor ed = prefs.edit()
                            .putString(KEY_REGISTERED_USER_HASH, userHash)
                            .putLong(KEY_LAST_ATTEMPT_AT, System.currentTimeMillis());
                    if (registerOnServer(userToken, fcmToken)) {
                        ed.putString(KEY_REGISTERED_FCM, fcmToken)
                                .putLong(KEY_REGISTERED_AT, System.currentTimeMillis());
                    } else {
                        ed.remove(KEY_REGISTERED_FCM).remove(KEY_REGISTERED_AT);
                    }
                    ed.apply();
                } finally {
                    busy = false;
                }
            });
        });
    }

    // 새 토큰이 발급되면(앱 재설치·데이터 삭제·토큰 갱신) 다음 확인 때 다시 등록되게 표시만 지운다.
    // 옛 토큰은 서버가 발송 실패(UNREGISTERED) 때 스스로 정리한다.
    static void onNewToken(Context context, String token) {
        prefs(context.getApplicationContext()).edit()
                .remove(KEY_REGISTERED_FCM).remove(KEY_REGISTERED_AT).remove(KEY_LAST_ATTEMPT_AT).apply();
    }

    private static void askNotificationPermissionOnce(MainActivity activity, SharedPreferences prefs) {
        if (Build.VERSION.SDK_INT < 33) return;
        if (activity.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return;
        if (prefs.getBoolean(KEY_NOTIF_PERMISSION_ASKED, false)) return;
        prefs.edit().putBoolean(KEY_NOTIF_PERMISSION_ASKED, true).apply();
        activity.requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, REQ_POST_NOTIFICATIONS);
    }

    private static boolean registerOnServer(String userToken, String fcmToken) {
        try {
            JSONObject body = new JSONObject();
            body.put("token", fcmToken);
            body.put("platform", "android");
            int code = send("POST", body.toString(), userToken);
            if (code >= 200 && code < 300) return true;
            Log.w(TAG, "FCM 토큰 등록 응답 " + code + (code == 404 ? " (서버에 아직 API 없음)" : ""));
        } catch (Exception e) {
            Log.w(TAG, "FCM 토큰 등록 실패: " + e.getMessage());
        }
        return false;
    }

    private static void unregisterOnServer(String fcmToken) {
        try {
            JSONObject body = new JSONObject();
            body.put("token", fcmToken);
            send("DELETE", body.toString(), null);
        } catch (Exception e) {
            Log.w(TAG, "FCM 토큰 해제 실패: " + e.getMessage());
        }
    }

    private static int send(String method, String json, String bearer) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(apiOrigin() + "/api/push/fcm-token").openConnection();
        try {
            conn.setRequestMethod(method);
            conn.setConnectTimeout(10_000);
            conn.setReadTimeout(10_000);
            conn.setDoOutput(true);
            conn.setRequestProperty("Content-Type", "application/json");
            if (bearer != null) conn.setRequestProperty("Authorization", "Bearer " + bearer);
            try (OutputStream os = conn.getOutputStream()) {
                os.write(json.getBytes(StandardCharsets.UTF_8));
            }
            return conn.getResponseCode();
        } finally {
            conn.disconnect();
        }
    }

    // AppConfig.TARGET_URL(https://somangpay.duckdns.org/user 등)의 scheme://host[:port]
    private static String apiOrigin() {
        Uri u = Uri.parse(AppConfig.TARGET_URL);
        String origin = u.getScheme() + "://" + u.getHost();
        if (u.getPort() != -1) origin += ":" + u.getPort();
        return origin;
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static String sha256(String s) {
        try {
            byte[] d = MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : d) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            return Integer.toHexString(s.hashCode());
        }
    }
}
