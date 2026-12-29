package cl.cluimi.mirutina;

import android.speech.tts.UtteranceProgressListener;

class RunFin extends UtteranceProgressListener {
  public void onStart(String u) { }
  public void onDone(String u) { Run.H.post(() -> Run.soltarFoco()); }
  public void onError(String u) { onDone(u); }
}
