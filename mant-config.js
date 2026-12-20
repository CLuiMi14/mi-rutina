/* Configuración de mantenimiento de esta app: solo lo que coincide aquí se puede borrar. */
(function (r) {
  var C = {
    "label": "Mi rutina",
    "cache": "mi-rutina-",
    "prefixes": [
      "rutina_"
    ],
    "keys": [
      "cl_gasto_v1"
    ],
    "idb": [
      "mi-rutina"
    ],
    "shared": true
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
  else { r.CL_MANT = C; if (r.CLMant) r.CLMant.auto(C); }
})(typeof window !== 'undefined' ? window : globalThis);
