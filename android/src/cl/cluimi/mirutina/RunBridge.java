package cl.cluimi.mirutina;

import android.content.Intent;
import android.os.Build;
import android.webkit.JavascriptInterface;

/** Funciones nativas para Correr ahora (window.AndroidRun). */
public class RunBridge {
  final Main m;
  RunBridge(Main m) { this.m = m; }

  @JavascriptInterface public void permisos() { m.runOnUiThread(() -> m.pedirPermisos()); }
  @JavascriptInterface public void start() {
    Intent i = new Intent(m, Run.class);
    if (Build.VERSION.SDK_INT >= 26) m.startForegroundService(i); else m.startService(i);
  }
  @JavascriptInterface public void stop() { m.stopService(new Intent(m, Run.class)); }
  @JavascriptInterface public void tono(double f, double dur, double vol, double ret, String parciales) { Run.tono(f, dur, vol, ret, parciales); }
  @JavascriptInterface public void hablar(String texto, double vol) { Run.hablar(m.getApplicationContext(), texto, vol); }
  @JavascriptInterface public void vibra(String csv) { Run.vibra(m.getApplicationContext(), csv); }
}
