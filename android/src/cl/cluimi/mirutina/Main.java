package cl.cluimi.mirutina;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** Mi rutina: la PWA completa dentro de un WebView, servida desde los archivos de la app (sin internet). */
public class Main extends Activity {
  static final String HOST = "mirutina.local";
  static final int REQ_EXPORT = 11, REQ_FILE = 12, REQ_PERM = 13;
  static Main cur;
  WebView wv;
  String pendingExport;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    cur = this;
    wv = new WebView(this);
    setContentView(wv);
    WebSettings s = wv.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setMediaPlaybackRequiresUserGesture(false);
    wv.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
    wv.addJavascriptInterface(new Files(this), "AndroidFile");
    wv.addJavascriptInterface(new RunBridge(this), "AndroidRun");
    wv.setWebViewClient(new Cli(this));
    wv.loadUrl("https://" + HOST + "/index.html");
  }

  /** Sirve los archivos de assets/ como si fueran un sitio https (así funcionan localStorage, IndexedDB y fuentes). sw.js se responde 404: no hace falta. */
  WebResourceResponse asset(Uri u) {
    if (!HOST.equals(u.getHost())) return null;
    String p = u.getPath() == null ? "/" : u.getPath();
    if (p.equals("/") || p.isEmpty()) p = "/index.html";
    p = p.substring(1);
    if (p.equals("sw.js") || p.contains("..")) return new WebResourceResponse("text/plain", "utf-8", 404, "No", null, new ByteArrayInputStream(new byte[0]));
    try {
      InputStream is = getAssets().open(p);
      String t = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".png") ? "image/png"
        : p.endsWith(".svg") ? "image/svg+xml" : p.endsWith(".woff2") ? "font/woff2" : p.endsWith(".webmanifest") || p.endsWith(".json") ? "application/json" : "application/octet-stream";
      return new WebResourceResponse(t, t.startsWith("text/") || t.contains("json") ? "utf-8" : null, is);
    } catch (Exception e) {
      return new WebResourceResponse("text/plain", "utf-8", 404, "No", null, new ByteArrayInputStream(new byte[0]));
    }
  }

  static void cur_js(String code) { if (cur != null) cur.js(code); }

  void js(final String code) { runOnUiThread(() -> { if (wv != null) wv.evaluateJavascript(code, null); }); }

  @Override protected void onActivityResult(int req, int res, Intent data) {
    super.onActivityResult(req, res, data);
    Uri u = data == null ? null : data.getData();
    if (req == REQ_EXPORT) {
      boolean ok = false;
      if (res == RESULT_OK && u != null && pendingExport != null) {
        try (OutputStream os = getContentResolver().openOutputStream(u, "wt")) { os.write(pendingExport.getBytes(StandardCharsets.UTF_8)); ok = true; } catch (Exception e) { ok = false; }
      }
      pendingExport = null;
      js("window.__exportado&&window.__exportado(" + ok + ")");
    } else if (req == REQ_FILE && res == RESULT_OK && u != null) {
      try (InputStream is = getContentResolver().openInputStream(u); ByteArrayOutputStream bo = new ByteArrayOutputStream()) {
        byte[] buf = new byte[8192]; int n; long tot = 0;
        while ((n = is.read(buf)) > 0) { bo.write(buf, 0, n); tot += n; if (tot > 20000000) throw new java.io.IOException("grande"); }
        String nm = u.getLastPathSegment() == null ? "respaldo.json" : u.getLastPathSegment();
        js("window.__archivo&&window.__archivo(" + JSONObject.quote(nm) + "," + JSONObject.quote(bo.toString("UTF-8")) + ")");
      } catch (Exception e) { js("window.__archivo&&window.__archivo(null,null)"); }
    }
  }

  void pedirPermisos() {
    java.util.ArrayList<String> f = new java.util.ArrayList<String>();
    if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) f.add(Manifest.permission.ACCESS_FINE_LOCATION);
    if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) f.add(Manifest.permission.POST_NOTIFICATIONS);
    if (!f.isEmpty()) requestPermissions(f.toArray(new String[0]), REQ_PERM);
  }

  @Override protected void onResume() { super.onResume(); wv.resumeTimers(); }
  @Override protected void onStop() { super.onStop(); wv.resumeTimers(); }
  @Override protected void onDestroy() { super.onDestroy(); if (cur == this) cur = null; if (wv != null) { wv.destroy(); wv = null; } }

  @Override public void onBackPressed() {
    wv.evaluateJavascript("(window.__atras&&window.__atras())?'1':'0'", v -> {
      if ("\"1\"".equals(v)) return;
      if (wv.canGoBack()) wv.goBack(); else finish();
    });
  }
}
