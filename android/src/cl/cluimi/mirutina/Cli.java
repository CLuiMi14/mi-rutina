package cl.cluimi.mirutina;

import android.content.Intent;
import android.net.Uri;
import android.webkit.*;

class Cli extends WebViewClient {
  final Main m; Cli(Main m) { this.m = m; }

    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return m.asset(r.getUrl()); }
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      if (Main.HOST.equals(r.getUrl().getHost())) return false;
      try { m.startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { }
      return true;
    }
  }

