package com.somangpay.kiosk;

import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

// 회원 앱(Play) FCM 수신 서비스. 앱이 백그라운드일 때 서버가 보낸 알림(notification)은 시스템이 알아서
// 띄우고(AndroidManifest의 기본 채널 사용), 앱이 화면에 떠 있을 때는 이 onMessageReceived로 들어오므로
// 같은 모양으로 직접 띄운다. 탭하면 앱(MainActivity, /user 화면)이 열린다.
public class UserPushService extends FirebaseMessagingService {

    @Override
    public void onNewToken(String token) {
        UserPush.onNewToken(this, token);
    }

    @Override
    public void onMessageReceived(RemoteMessage message) {
        String title = null;
        String body = null;
        if (message.getNotification() != null) {
            title = message.getNotification().getTitle();
            body = message.getNotification().getBody();
        }
        Map<String, String> data = message.getData();
        if (title == null) title = data.get("title");
        if (body == null) body = data.get("body");
        if (title == null && body == null) return;

        UserPush.createNotificationChannel(this);
        Intent intent = new Intent(this, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) piFlags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(this, 0, intent, piFlags);

        NotificationCompat.Builder b = new NotificationCompat.Builder(this, UserPush.CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_notify)
                .setContentTitle(title != null ? title : getString(R.string.app_name))
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setContentIntent(pi);
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.notify((int) (System.currentTimeMillis() & 0x7fffffff), b.build());
    }
}
