package cl.cluimi.mirutina;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.Locale;

/** Servicio en primer plano: mantiene vivo el GPS, el reloj y los avisos con la pantalla apagada. Los avisos bajan la música (foco de audio). */
public class Run extends Service implements LocationListener {
  static final Handler H = new Handler(Looper.getMainLooper());
  static TextToSpeech tts; static boolean ttsListo;
  static AudioFocusRequest foco; static AudioManager am; static int pendientes = 0;
  LocationManager lm; PowerManager.WakeLock wl;
  final Runnable tick = (Runnable) new RunTick();

  @Override public IBinder onBind(Intent i) { return null; }

  @Override public int onStartCommand(Intent in, int fl, int id) {
    NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
    if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(new NotificationChannel("correr", "Correr ahora", NotificationManager.IMPORTANCE_LOW));
    Intent a = new Intent(this, Main.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
    PendingIntent pi = PendingIntent.getActivity(this, 0, a, PendingIntent.FLAG_IMMUTABLE);
    Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, "correr") : new Notification.Builder(this);
    Notification n = nb.setContentTitle("Mi rutina").setContentText("Corriendo: midiendo con GPS").setSmallIcon(android.R.drawable.ic_menu_mylocation).setContentIntent(pi).setOngoing(true).build();
    if (Build.VERSION.SDK_INT >= 29) startForeground(7, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION); else startForeground(7, n);
    if (wl == null) { PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE); wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "mirutina:correr"); wl.acquire(6 * 3600 * 1000L); }
    try {
      lm = (LocationManager) getSystemService(LOCATION_SERVICE);
      lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000, 0, this, Looper.getMainLooper());
    } catch (Exception e) { Main.cur_js("window.CR&&CR.nativeGpsError&&CR.nativeGpsError()"); }
    H.removeCallbacks(tick); H.post(tick);
    return START_NOT_STICKY;
  }

  @Override public void onLocationChanged(Location l) {
    Main.cur_js("window.CR&&CR.nativePos&&CR.nativePos(" + l.getLatitude() + "," + l.getLongitude() + "," + (l.hasAccuracy() ? l.getAccuracy() : 99) + "," + l.getTime() + ")");
  }
  @Override public void onProviderEnabled(String p) { }
  @Override public void onProviderDisabled(String p) { }
  @Override public void onStatusChanged(String p, int s, Bundle b) { }

  @Override public void onDestroy() {
    H.removeCallbacks(tick);
    try { if (lm != null) lm.removeUpdates(this); } catch (Exception e) { }
    if (wl != null && wl.isHeld()) wl.release();
    super.onDestroy();
  }

  /* ---------- audio ---------- */
  static AudioAttributes attrs() { return new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build(); }

  static void pedirFoco(Context c) {
    if (am == null) am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
    pendientes++;
    if (foco == null && Build.VERSION.SDK_INT >= 26) {
      foco = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(attrs()).build();
      am.requestAudioFocus(foco);
    }
  }
  static void soltarFoco() { if (--pendientes <= 0) { pendientes = 0; if (foco != null && am != null && Build.VERSION.SDK_INT >= 26) { am.abandonAudioFocusRequest(foco); foco = null; } } }

  static void hablar(final Context c, final String txt, final double vol) {
    H.post(() -> {
      if (tts == null) {
        tts = new TextToSpeech(c, st -> {
          ttsListo = st == TextToSpeech.SUCCESS;
          if (ttsListo) { Locale es = new Locale("es", "CL"); if (tts.isLanguageAvailable(es) < 0) es = new Locale("es"); tts.setLanguage(es); tts.setAudioAttributes(attrs()); tts.setOnUtteranceProgressListener(new RunFin()); }
          decir(c, txt, vol);
        });
      } else decir(c, txt, vol);
    });
  }
  static void decir(Context c, String txt, double vol) {
    if (!ttsListo) return;
    pedirFoco(c);
    Bundle b = new Bundle(); b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, (float) Math.max(0.1, Math.min(1, vol)));
    tts.speak(txt, TextToSpeech.QUEUE_ADD, b, "u" + System.nanoTime());
  }

  /** Genera el tono (con sus armónicos y caída suave) y lo toca como aviso de navegación. */
  static void tono(double f, double dur, double vol, double ret, String parc) {
    final int sr = 22050, n = (int) (sr * dur);
    String[] ps = parc.split(","); double[] m = new double[ps.length];
    for (int i = 0; i < ps.length; i++) { try { m[i] = Double.parseDouble(ps[i]); } catch (Exception e) { m[i] = 1; } }
    final short[] d = new short[n];
    for (int k = 0; k < n; k++) {
      double t = (double) k / sr, env = Math.min(1, t / 0.02) * Math.exp(-5.0 * t / dur), s = 0;
      for (int i = 0; i < m.length; i++) s += Math.sin(2 * Math.PI * f * m[i] * t) / (i + 1);
      d[k] = (short) (Math.max(-1, Math.min(1, s * env * vol)) * 30000);
    }
    final Context c = Main.cur != null ? Main.cur.getApplicationContext() : null;
    H.postDelayed(() -> {
      try {
        AudioTrack at = new AudioTrack.Builder().setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
          .setAudioFormat(new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(sr).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
          .setBufferSizeInBytes(d.length * 2).setTransferMode(AudioTrack.MODE_STATIC).build();
        at.write(d, 0, d.length);
        if (c != null) pedirFoco(c);
        at.play();
        H.postDelayed(() -> { try { at.release(); } catch (Exception e) { } soltarFoco(); }, (long) (d.length * 1000L / sr) + 300);
      } catch (Exception e) { }
    }, (long) (ret * 1000));
  }

  static void vibra(Context c, String csv) {
    try {
      String[] p = csv.split(","); long[] w = new long[p.length + 1]; w[0] = 0; for (int i = 0; i < p.length; i++) w[i + 1] = Long.parseLong(p[i].trim());
      Vibrator v = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
      if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(w, -1)); else v.vibrate(w, -1);
    } catch (Exception e) { }
  }
}
