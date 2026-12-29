package cl.cluimi.mirutina;

class RunTick implements Runnable {
  public void run() { Main.cur_js("window.CR&&CR.nativeTick&&CR.nativeTick()"); Run.H.postDelayed(this, 1000); }
}
