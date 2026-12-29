package cl.cluimi.mirutina;

import android.content.Intent;
import android.net.Uri;
import android.webkit.*;

class Files {
  final Main m; Files(Main m) { this.m = m; }

    @JavascriptInterface public void pickFile() {
      m.runOnUiThread(() -> {
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        try { m.startActivityForResult(i, Main.REQ_FILE); } catch (Exception e) { }
      });
    }
    @JavascriptInterface public void exportFile(final String text, final String name) {
      m.runOnUiThread(() -> {
        m.pendingExport = text;
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name);
        m.startActivityForResult(i, Main.REQ_EXPORT);
      });
    }
  }

