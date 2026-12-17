package com.somangpay.kiosk;

import android.content.Intent;
import android.net.Uri;
import android.webkit.WebView;
import android.widget.FrameLayout;
import java.net.HttpURLConnection;

// 회원 앱(Google Play 배포) 플레이버의 FlavorHooks - 키오스크·관리자는 src/sideload/java의 같은 이름 클래스를 쓴다.
// Play 심사·정책에 맞춰 회원 앱에서만 달라지는 동작을 여기 모았다(2026-12-18, play-store 브랜치).
final class FlavorHooks {
    private FlavorHooks() {}

    // Play 앱은 Play 업데이트 말고 다른 방법으로 자신을 업데이트하면 안 된다(Play 정책). 업데이트 위젯은
    // Play 스토어 페이지를 연다(MainActivity.checkForUpdate → openStoreListing).
    static final boolean SELF_UPDATE_ENABLED = false;

    // 회원 앱은 QR을 보여 주기만 하고 찍지 않는다(CAMERA 권한도 user/AndroidManifest.xml에서 뺐다).
    static final boolean REQUEST_CAMERA_ON_START = false;

    // 출시 빌드에서는 원격 디버깅을 끈다(debug 빌드는 MainActivity가 BuildConfig.DEBUG로 켠다).
    static final boolean WEB_CONTENTS_DEBUGGING = false;

    static void onCreate(MainActivity activity) {
        applyEdgeToEdgeInsets(activity);
        WebView webView = activity.getWebViewForHooks();
        // 회원 화면은 원격 https 페이지만 연다 - file:// 접근은 필요 없다.
        if (webView != null) webView.getSettings().setAllowFileAccess(false);
        UserPush.createNotificationChannel(activity);
    }

    static void onResume(MainActivity activity) {
        UserPush.startWatching(activity);
    }

    static void onPause(MainActivity activity) {
        UserPush.stopWatching();
    }

    // 업데이트는 Play 스토어가 맡는다. 스토어 앱이 없으면 웹 페이지로 연다.
    static void openStoreListing(MainActivity activity) {
        String pkg = activity.getPackageName();
        try {
            activity.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + pkg)));
        } catch (Exception e) {
            try {
                activity.startActivity(new Intent(Intent.ACTION_VIEW,
                        Uri.parse("https://play.google.com/store/apps/details?id=" + pkg)));
            } catch (Exception ignored) {
            }
        }
        WebView webView = activity.getWebViewForHooks();
        if (webView != null) {
            webView.evaluateJavascript(
                    "window.onUpdateError && window.onUpdateError('업데이트는 Play 스토어에서 받을 수 있어요.');", null);
        }
    }

    // 인증서 오류는 접속을 취소한다(WebView 기본 동작). 무조건 proceed()는 Play가 보안 취약점으로 막는다.
    // 운영·dev 서버 모두 Let's Encrypt 정식 인증서라 정상 접속에는 영향이 없다.
    static void onReceivedSslError(android.webkit.SslErrorHandler handler) {
        handler.cancel();
    }

    // 회원 빌드는 자체 업데이트를 하지 않지만, 혹시 연결을 열더라도 기본 인증서 검증을 그대로 쓴다.
    static void configureUpdateConnection(HttpURLConnection connection) {
    }

    // Android 16(API 36)부터 edge-to-edge가 강제되고 values-v35/themes.xml의 opt-out이 무시된다(회원 앱
    // targetSdk 36). 그대로 두면 WebView가 상태바·내비게이션 바·키보드 밑까지 그려져 웹 헤더와 하단 버튼이
    // 가려지므로, 시스템 바·노치·키보드 인셋만큼 루트에 여백을 준다. API 35 이하는 기존 레이아웃 그대로다.
    private static void applyEdgeToEdgeInsets(MainActivity activity) {
        if (android.os.Build.VERSION.SDK_INT < 36) return;
        FrameLayout root = activity.getRootLayoutForHooks();
        if (root == null) return;
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            android.graphics.Insets bars = insets.getInsets(
                    android.view.WindowInsets.Type.systemBars()
                            | android.view.WindowInsets.Type.displayCutout()
                            | android.view.WindowInsets.Type.ime());
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return android.view.WindowInsets.CONSUMED;
        });
    }
}
