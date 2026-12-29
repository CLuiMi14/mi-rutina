/* Solo dentro del APK: puentes para respaldo (guardar/abrir archivos), botón atrás y compartir. */
(function () {
  'use strict';
  window.__atras = function () {
    if (!document.getElementById('cr')) return false;
    if (!document.getElementById('rpz') && window.CR) { try { CR.cerrar(); } catch (e) { } }
    return true;
  };
  window.__exportado = function () { };
  if (window.AndroidFile) {
    var click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      var a = this;
      if (a.download && /^blob:/.test(a.href)) {
        fetch(a.href).then(function (r) { return r.text(); }).then(function (t) { AndroidFile.exportFile(t, a.download); });
        return;
      }
      return click.apply(this, arguments);
    };
  }
  /* Elegir archivo (restaurar respaldo): el selector nativo entrega el texto y se simula la selección en el <input type=file>. */
  var objetivo = null;
  if (window.AndroidFile && AndroidFile.pickFile) {
    var iclick = HTMLInputElement.prototype.click;
    HTMLInputElement.prototype.click = function () {
      if (this.type === 'file') { objetivo = this; AndroidFile.pickFile(); return; }
      return iclick.apply(this, arguments);
    };
    window.__archivo = function (nombre, texto) {
      if (!objetivo || texto == null) return;
      var f = new File([texto], /\.(json|txt)$/i.test(nombre) ? nombre : 'respaldo.json', { type: 'application/json' }), dt = new DataTransfer();
      dt.items.add(f); objetivo.files = dt.files; objetivo.dispatchEvent(new Event('change', { bubbles: true }));
    };
  }
  try { navigator.canShare = function () { return false; }; } catch (e) { }
})();
