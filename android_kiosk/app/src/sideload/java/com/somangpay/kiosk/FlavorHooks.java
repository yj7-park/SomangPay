package com.somangpay.kiosk;

import java.io.IOException;
import java.net.HttpURLConnection;
import java.security.SecureRandom;
import java.security.cert.X509Certificate;
import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLContext;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;

// 키오스크·관리자(사이드로드 배포) 플레이버의 FlavorHooks - build.gradle의 sourceSets가
// kiosk/admin에만 이 폴더를 붙인다. 회원(Google Play) 플레이버는 src/user/java의 같은 이름 클래스를 쓴다.
// 여기 있는 동작은 play-store 브랜치 이전 main과 한 줄도 다르지 않아야 한다(운영 중인 키오스크·관리자 앱
// 동작 보존). 그래서 원래 MainActivity/UpdateManager에 있던 코드를 그대로 옮겨 왔다.
final class FlavorHooks {
    private FlavorHooks() {}

    // 인앱 APK 업데이트(UpdateManager) 사용 - 사이드로드 배포라 앱이 직접 새 버전을 받는다.
    static final boolean SELF_UPDATE_ENABLED = true;

    // 앱 시작 시 카메라 권한을 묻는다(키오스크·관리자의 네이티브 QR 스캔).
    static final boolean REQUEST_CAMERA_ON_START = true;

    // 원격 디버깅(chrome://inspect) 허용 - 기존 동작 그대로.
    static final boolean WEB_CONTENTS_DEBUGGING = true;

    static void onCreate(MainActivity activity) {}

    static void onResume(MainActivity activity) {}

    static void onPause(MainActivity activity) {}

    // 자체 업데이트를 쓰는 빌드라 호출되지 않는다(SELF_UPDATE_ENABLED=false 빌드 전용).
    static void openStoreListing(MainActivity activity) {}

    // 기존 KioskWebViewClient.onReceivedSslError 동작 그대로 - 사설 SSL 인증서(Self-Signed) 오류를
    // 무시하고 https 접속을 진행한다.
    static void onReceivedSslError(android.webkit.SslErrorHandler handler) {
        handler.proceed();
    }

    // 기존 UpdateManager.openConnection 동작 그대로. 키오스크(https) 플레이버는 자체서명 인증서를 쓰고,
    // WebView 쪽은 이미 onReceivedSslError()에서 무조건 proceed()하는 동일한 신뢰 모델을 쓰고 있다
    // (자체서명이라 검증을 강화해도 실질 보안 이득이 없다는 기존 결정 - build.gradle admin 플레이버 주석 참고).
    // DownloadManager/기본 HttpsURLConnection은 이 우회를 타지 않아 그대로 쓰면 인증서 검증 실패로
    // 업데이트 체크/다운로드가 막히므로, UpdateManager가 여는 연결에 한해 JVM 전역이 아닌 개별 인스턴스
    // 단위로 동일한 신뢰 우회를 적용한다.
    static void configureUpdateConnection(HttpURLConnection connection) throws IOException {
        if (connection instanceof HttpsURLConnection) {
            HttpsURLConnection https = (HttpsURLConnection) connection;
            https.setSSLSocketFactory(trustAllSslContext().getSocketFactory());
            https.setHostnameVerifier((hostname, session) -> true);
        }
    }

    private static volatile SSLContext trustAllSslContextInstance;

    private static SSLContext trustAllSslContext() throws IOException {
        if (trustAllSslContextInstance != null) return trustAllSslContextInstance;
        try {
            TrustManager[] trustAll = new TrustManager[]{new X509TrustManager() {
                @Override
                public void checkClientTrusted(X509Certificate[] chain, String authType) {
                }

                @Override
                public void checkServerTrusted(X509Certificate[] chain, String authType) {
                }

                @Override
                public X509Certificate[] getAcceptedIssuers() {
                    return new X509Certificate[0];
                }
            }};
            SSLContext context = SSLContext.getInstance("TLS");
            context.init(null, trustAll, new SecureRandom());
            trustAllSslContextInstance = context;
            return context;
        } catch (Exception e) {
            throw new IOException("SSLContext 초기화 실패: " + e.getMessage());
        }
    }
}
