/* Base LuiLab v1.0 — mismo archivo en todas las apps de LuiLab.
   Qué trae (aprobado por Christopher, 20-dic-2026):
   - Fecha F1: se escribe con 8 números (DDMMAAAA) y las barras aparecen solas; botón 📅 abre un calendario.
   - Hora R2: al tocar se abre un reloj (primero hora, luego minutos), siempre 24 h; también se puede escribir 2330 → 23:30.
   - PIN opcional (4 a 8 números, uno por app), se vuelve a bloquear tras 2 min fuera, espera creciente tras 5 fallos.
   - Hoja "i" con secciones fijas: qué hace, esta pantalla, respaldo, PIN, apariencia, mantenimiento, privacidad, versión.
   - Tema Claro / Oscuro / Automático (parte en Claro).
   - Avisos abajo (3 s), confirmación propia, números a la chilena (coma decimal, punto de miles).
   Uso en la app:
     <head>: <link rel="stylesheet" href="luilab-base.css">
             <script>window.LL_CONF={prefijo:"miapp_",app:"Mi app"}</script><script src="luilab-base.js"></script>
     Al final: LL.config({version, acerca, ayuda:fn, respaldar:fn, restaurar:fn, ultimoRespaldo:fn})
   Los campos <input type="date"> y <input type="time"> se convierten solos. Su .value sigue entregando
   AAAA-MM-DD y HH:MM, así el resto de la app no cambia. Para dejar uno como está: data-ll-no. */
(function (root) {
  'use strict';

  /* ================= Funciones puras (se prueban con node) ================= */
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function diasMes(m, a) { return new Date(Date.UTC(a, m, 0)).getUTCDate(); }

  /* "01122026" → "01/12/2026". agregando=true pone la barra apenas se completa el día o el mes. */
  function mascaraFecha(txt, agregando) {
    var d = String(txt == null ? '' : txt).replace(/\D/g, '').slice(0, 8), r = d.slice(0, 2);
    if (d.length > 2 || (agregando && d.length === 2)) r += '/';
    if (d.length > 2) r += d.slice(2, 4);
    if (d.length > 4 || (agregando && d.length === 4)) r += '/';
    if (d.length > 4) r += d.slice(4);
    return r;
  }
  /* "01/12/2026" → {ok:true, iso:"2026-12-01"} o {ok:false, error, msg} */
  function fechaDeTexto(txt, min, max) {
    var d = String(txt == null ? '' : txt).replace(/\D/g, '');
    if (!d.length) return { ok: false, error: 'vacia', msg: '' };
    if (d.length < 8) return { ok: false, error: 'incompleta', msg: 'Escribe la fecha completa: DD/MM/AAAA (8 números).' };
    var dd = +d.slice(0, 2), mm = +d.slice(2, 4), aa = +d.slice(4, 8);
    if (mm < 1 || mm > 12) return { ok: false, error: 'noexiste', msg: 'El mes debe ir de 01 a 12.' };
    if (dd < 1 || dd > diasMes(mm, aa)) return { ok: false, error: 'noexiste', msg: 'Esa fecha no existe (' + MESES[mm - 1] + ' tiene ' + diasMes(mm, aa) + ' días).' };
    var iso = aa + '-' + p2(mm) + '-' + p2(dd);
    if (aa < 1900 || aa > 2100) return { ok: false, error: 'rango', msg: 'El año debe estar entre 1900 y 2100.' };
    if (min && iso < min) return { ok: false, error: 'rango', msg: 'La fecha no puede ser antes del ' + isoATexto(min) + '.' };
    if (max && iso > max) return { ok: false, error: 'rango', msg: 'La fecha no puede ser después del ' + isoATexto(max) + '.' };
    return { ok: true, iso: iso };
  }
  function isoATexto(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }

  /* "2330" → "23:30" (los dos puntos aparecen solos). */
  function mascaraHora(txt, agregando) {
    var d = String(txt == null ? '' : txt).replace(/\D/g, '').slice(0, 4), r = d.slice(0, 2);
    if (d.length > 2 || (agregando && d.length === 2)) r += ':';
    if (d.length > 2) r += d.slice(2);
    return r;
  }
  function horaDeTexto(txt) {
    var d = String(txt == null ? '' : txt).replace(/\D/g, '');
    if (!d.length) return { ok: false, error: 'vacia', msg: '' };
    if (d.length < 4) return { ok: false, error: 'incompleta', msg: 'Escribe la hora completa: HH:MM (4 números, 24 h).' };
    var h = +d.slice(0, 2), m = +d.slice(2, 4);
    if (h > 23 || m > 59) return { ok: false, error: 'noexiste', msg: 'La hora va de 00:00 a 23:59.' };
    return { ok: true, hora: p2(h) + ':' + p2(m) };
  }

  /* Números a la chilena: acepta "1.240,5", "12,50", "12.5" y "1.240". */
  function num(v) {
    if (typeof v === 'number') return v;
    var s = String(v == null ? '' : v).trim().replace(/\s/g, '');
    if (!s) return NaN;
    if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    return /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
  }
  /* 1240.5 → "1.240,5" (hasta `dec` decimales, sin ceros sobrantes salvo que fijo=true). */
  function fmt(n, dec, fijo) {
    n = +n; if (!isFinite(n)) return '';
    dec = dec == null ? 2 : dec;
    var s = Math.abs(n).toFixed(dec), partes = s.split('.'), ent = partes[0], fr = partes[1] || '';
    if (!fijo) fr = fr.replace(/0+$/, '');
    ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    var neg = n < 0 && (+s !== 0);
    return (neg ? '-' : '') + ent + (fr ? ',' + fr : '');
  }

  /* Espera tras fallos de PIN: 5 fallos = 30 s, luego se duplica (tope 1 hora). */
  function esperaPin(fallos) { return fallos < 5 ? 0 : Math.min(3600, 30 * Math.pow(2, fallos - 5)); }
  function pinValido(p) { return /^\d{4,8}$/.test(String(p || '')); }

  /* Reloj R2: ángulo/radio → hora o minuto. Anillo de afuera 12,1..11; de adentro 00,13..23. */
  function horaDeAngulo(grados, interior) {
    var i = Math.round(((grados % 360) + 360) % 360 / 30) % 12;
    return interior ? (i === 0 ? 0 : i + 12) : (i === 0 ? 12 : i);
  }
  function minutoDeAngulo(grados) { return Math.round(((grados % 360) + 360) % 360 / 6) % 60; }

  var puras = { mascaraFecha: mascaraFecha, fechaDeTexto: fechaDeTexto, isoATexto: isoATexto, mascaraHora: mascaraHora, horaDeTexto: horaDeTexto,
    num: num, fmt: fmt, esperaPin: esperaPin, pinValido: pinValido, horaDeAngulo: horaDeAngulo, minutoDeAngulo: minutoDeAngulo, diasMes: diasMes };
  if (typeof module !== 'undefined' && module.exports && !root.document) { module.exports = puras; return; }

  /* ================= Navegador ================= */
  var doc = root.document, html = doc.documentElement;
  var CONF = root.LL_CONF || {};
  var P = CONF.prefijo || 'luilab_';
  var LS = (function () { try { return root.localStorage; } catch (e) { return null; } })();
  function lget(k) { try { return LS ? LS.getItem(P + k) : null; } catch (e) { return null; } }
  function lset(k, v) { try { if (LS) { if (v == null) LS.removeItem(P + k); else LS.setItem(P + k, v); } } catch (e) {} }
  function hoyIso() { var d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function el(tag, attrs, hijos) {
    var e = doc.createElement(tag), k;
    for (k in (attrs || {})) {
      if (k === 'texto') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    (hijos || []).forEach(function (h) { if (h) e.appendChild(typeof h === 'string' ? doc.createTextNode(h) : h); });
    return e;
  }
  function vibrar() { try { if (root.navigator.vibrate) root.navigator.vibrate(12); } catch (e) {} }

  /* ---------- Tema (se aplica antes de dibujar, sin parpadeo) ---------- */
  function tema(v) {
    if (v) lset('tema', v);
    var t = lget('tema') || 'claro';
    html.setAttribute('data-tema', t);
    return t;
  }
  tema();

  /* ---------- PIN: si hay PIN, se oculta todo desde ya ---------- */
  function pinGuardado() { try { var o = JSON.parse(lget('pin') || 'null'); return o && o.h && o.s ? o : null; } catch (e) { return null; } }
  if (pinGuardado()) html.classList.add('ll-bloq');

  /* ---------- Capas (hoja, diálogo, aviso) ---------- */
  var capaAbierta = [];
  function capa(contenido, clase, alCerrar) {
    var fondo = el('div', { 'class': 'll-capa ' + (clase || '') }), caja = el('div', { 'class': 'll-caja', role: 'dialog', 'aria-modal': 'true' });
    caja.appendChild(contenido); fondo.appendChild(caja);
    var cerrada = false;
    function cerrar() { if (cerrada) return; cerrada = true; fondo.remove(); capaAbierta = capaAbierta.filter(function (c) { return c !== cerrar; }); if (alCerrar) alCerrar(); }
    fondo.addEventListener('click', function (e) { if (e.target === fondo) cerrar(); });
    doc.body.appendChild(fondo); capaAbierta.push(cerrar);
    var f = caja.querySelector('[data-foco]') || caja.querySelector('button'); if (f) try { f.focus({ preventScroll: true }); } catch (e) {}
    return cerrar;
  }
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && capaAbierta.length) capaAbierta[capaAbierta.length - 1](); });

  /* Aviso corto abajo: tipo 'ok' | 'aviso' | 'error'. Con deshacer dura 5 s. */
  var avisoActual = null;
  function aviso(texto, tipo, opc) {
    opc = opc || {};
    if (avisoActual) avisoActual.remove();
    var ic = tipo === 'error' ? '✕' : tipo === 'aviso' ? '⚠' : '✓';
    var a = el('div', { 'class': 'll-toast ll-' + (tipo || 'ok'), role: tipo === 'error' ? 'alert' : 'status' }, [el('span', { texto: ic + ' ' + texto })]);
    if (opc.deshacer) a.appendChild(el('button', { type: 'button', texto: 'Deshacer', onclick: function () { a.remove(); opc.deshacer(); } }));
    doc.body.appendChild(a); avisoActual = a;
    setTimeout(function () { if (a.parentNode) a.remove(); if (avisoActual === a) avisoActual = null; }, opc.deshacer ? 5000 : (opc.ms || 3000));
  }

  /* Confirmación propia (en vez de la ventana gris del navegador). Devuelve una promesa true/false. */
  function confirmar(o) {
    o = o || {};
    return new Promise(function (res) {
      var listo = false, cerrar;
      function fin(v) { if (listo) return; listo = true; if (cerrar) cerrar(); res(v); }
      var c = el('div', {}, [
        el('h3', { texto: o.titulo || '¿Confirmas?' }),
        o.texto ? el('p', { texto: o.texto }) : null,
        el('div', { 'class': 'll-fila-bot' }, [
          el('button', { type: 'button', 'class': 'll-bot ll-sec', texto: o.no || 'Cancelar', onclick: function () { fin(false); } }),
          el('button', { type: 'button', 'class': 'll-bot ' + (o.peligro ? 'll-rojo' : 'll-pri'), texto: o.si || 'Confirmar', 'data-foco': '', onclick: function () { fin(true); } })
        ])
      ]);
      cerrar = capa(c, 'll-dialogo', function () { fin(false); });
    });
  }

  /* ---------- Campos de fecha y hora ---------- */
  var DESC = Object.getOwnPropertyDescriptor(root.HTMLInputElement.prototype, 'value');
  function crudo(e) { return DESC.get.call(e); }
  function ponerCrudo(e, v) { DESC.set.call(e, v); }
  function disparar(e) {
    var v = e.value;
    if (v === e._llUlt) return;
    e._llUlt = v; e._llPropio = true;
    try { e.dispatchEvent(new Event('change', { bubbles: true })); } finally { e._llPropio = false; }
  }
  /* El "change" propio del navegador se frena: la app solo recibe el nuestro, con la fecha u hora ya completa y válida. */
  root.addEventListener('change', function (e) { var t = e.target; if (t && t._ll && !t._llPropio) e.stopPropagation(); }, true);

  function enIcono(e, ev) { var r = e.getBoundingClientRect(); return ev.clientX >= r.right - 40; }

  function mejorarFecha(e) {
    var iso = crudo(e), mn = e.getAttribute('min') || '', mx = e.getAttribute('max') || '';
    e._ll = 'fecha';
    e.type = 'text'; e.setAttribute('inputmode', 'numeric'); e.setAttribute('autocomplete', 'off');
    e.setAttribute('placeholder', 'DD/MM/AAAA'); e.setAttribute('maxlength', '10'); e.classList.add('ll-fecha');
    if (!e.getAttribute('aria-label')) e.setAttribute('aria-label', 'Fecha DD/MM/AAAA');
    ponerCrudo(e, isoATexto(iso));
    Object.defineProperty(e, 'value', {
      configurable: true,
      get: function () { var r = fechaDeTexto(crudo(e), mn, mx); return r.ok ? r.iso : ''; },
      set: function (v) { ponerCrudo(e, /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? isoATexto(v) : ''); e._llUlt = e.value; }
    });
    e._llUlt = e.value;
    e.addEventListener('input', function (ev) {
      var t = crudo(e), ag = !(ev.inputType && ev.inputType.indexOf('delete') === 0), m = mascaraFecha(t, ag);
      if (m !== t) ponerCrudo(e, m);
      e.classList.remove('ll-mal');
      var r = fechaDeTexto(m, mn, mx);
      if (r.ok) disparar(e);
      else if (r.error === 'noexiste' || r.error === 'rango') { e.classList.add('ll-mal'); aviso(r.msg, 'error'); }
    });
    e.addEventListener('blur', function () {
      var r = fechaDeTexto(crudo(e), mn, mx);
      if (!r.ok && r.error !== 'vacia') { e.classList.add('ll-mal'); if (r.error === 'incompleta') aviso(r.msg, 'error'); }
    });
    e.addEventListener('click', function (ev) { if (enIcono(e, ev)) { ev.preventDefault(); e.blur(); calendario(e, mn, mx); } });
  }

  function mejorarHora(e) {
    var h = crudo(e);
    e._ll = 'hora';
    e.type = 'text'; e.setAttribute('inputmode', 'numeric'); e.setAttribute('autocomplete', 'off');
    e.setAttribute('placeholder', 'HH:MM'); e.setAttribute('maxlength', '5'); e.classList.add('ll-hora');
    if (!e.getAttribute('aria-label')) e.setAttribute('aria-label', 'Hora HH:MM, 24 horas');
    e.readOnly = true;
    ponerCrudo(e, /^\d{2}:\d{2}/.test(h) ? h.slice(0, 5) : '');
    Object.defineProperty(e, 'value', {
      configurable: true,
      get: function () { var r = horaDeTexto(crudo(e)); return r.ok ? r.hora : ''; },
      set: function (v) { ponerCrudo(e, /^\d{2}:\d{2}/.test(String(v)) ? String(v).slice(0, 5) : ''); e._llUlt = e.value; }
    });
    e._llUlt = e.value;
    e.addEventListener('click', function () { if (e.readOnly) reloj(e); });
    e.addEventListener('keydown', function (ev) { if (e.readOnly && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); reloj(e); } });
    e.addEventListener('input', function (ev) {
      var t = crudo(e), ag = !(ev.inputType && ev.inputType.indexOf('delete') === 0), m = mascaraHora(t, ag);
      if (m !== t) ponerCrudo(e, m);
      e.classList.remove('ll-mal');
      var r = horaDeTexto(m);
      if (r.ok) disparar(e); else if (r.error === 'noexiste') { e.classList.add('ll-mal'); aviso(r.msg, 'error'); }
    });
    e.addEventListener('blur', function () {
      var r = horaDeTexto(crudo(e));
      if (!r.ok && r.error === 'incompleta') { e.classList.add('ll-mal'); aviso(r.msg, 'error'); }
      e.readOnly = true;
    });
  }

  function mejorar(raiz) {
    var l = (raiz || doc).querySelectorAll('input[type=date]:not([data-ll-no]),input[type=time]:not([data-ll-no])');
    for (var i = 0; i < l.length; i++) { if (l[i]._ll) continue; if (l[i].type === 'date') mejorarFecha(l[i]); else mejorarHora(l[i]); }
  }

  /* ---------- Calendario (botón 📅) ---------- */
  function calendario(input, mn, mx) {
    var sel = input.value || '', base = sel || hoyIso(), a = +base.slice(0, 4), m = +base.slice(5, 7), cerrar;
    var cuerpo = el('div', { 'class': 'll-cal' });
    function elegir(iso) {
      ponerCrudo(input, isoATexto(iso)); input.classList.remove('ll-mal'); disparar(input); if (cerrar) cerrar(); vibrar();
    }
    function dibujar() {
      cuerpo.textContent = '';
      var anio = el('select', { 'aria-label': 'Año', onchange: function () { a = +anio.value; dibujar(); } }), y;
      var y0 = Math.min(1920, a), y1 = Math.max(+hoyIso().slice(0, 4) + 10, a);
      for (y = y1; y >= y0; y--) anio.appendChild(el('option', { value: y, texto: y }));
      anio.value = a;
      var mes = el('select', { 'aria-label': 'Mes', onchange: function () { m = +mes.value; dibujar(); } });
      MESES.forEach(function (n, i) { mes.appendChild(el('option', { value: i + 1, texto: n })); }); mes.value = m;
      cuerpo.appendChild(el('div', { 'class': 'll-cal-cab' }, [
        el('button', { type: 'button', 'class': 'll-bot-ic', 'aria-label': 'Mes anterior', texto: '‹', onclick: function () { m--; if (m < 1) { m = 12; a--; } dibujar(); } }),
        mes, anio,
        el('button', { type: 'button', 'class': 'll-bot-ic', 'aria-label': 'Mes siguiente', texto: '›', onclick: function () { m++; if (m > 12) { m = 1; a++; } dibujar(); } })
      ]));
      var g = el('div', { 'class': 'll-cal-grilla' });
      ['L', 'M', 'M', 'J', 'V', 'S', 'D'].forEach(function (d) { g.appendChild(el('span', { 'class': 'll-cal-dia', texto: d })); });
      var primero = (new Date(Date.UTC(a, m - 1, 1)).getUTCDay() + 6) % 7, n = diasMes(m, a), hoy = hoyIso(), i;
      for (i = 0; i < primero; i++) g.appendChild(el('span'));
      for (i = 1; i <= n; i++) {
        var iso = a + '-' + p2(m) + '-' + p2(i), fuera = (mn && iso < mn) || (mx && iso > mx);
        var b = el('button', { type: 'button', texto: String(i), 'aria-label': i + ' de ' + MESES[m - 1] + ' de ' + a, 'class': (iso === sel ? 'll-sel ' : '') + (iso === hoy ? 'll-hoy' : '') });
        if (fuera) b.disabled = true; else b.addEventListener('click', (function (x) { return function () { elegir(x); }; })(iso));
        g.appendChild(b);
      }
      cuerpo.appendChild(g);
      cuerpo.appendChild(el('div', { 'class': 'll-fila-bot' }, [
        el('button', { type: 'button', 'class': 'll-bot ll-sec', texto: 'Hoy', onclick: function () { elegir(hoyIso()); } }),
        el('button', { type: 'button', 'class': 'll-bot ll-sec', texto: 'Cancelar', onclick: function () { cerrar(); } })
      ]));
    }
    dibujar();
    cerrar = capa(cuerpo, 'll-dialogo');
  }

  /* ---------- Reloj R2 ---------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs) { var e = doc.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function reloj(input) {
    var v = input.value || '', ahora = new Date();
    var H = v ? +v.slice(0, 2) : ahora.getHours(), M = v ? +v.slice(3, 5) : (Math.round(ahora.getMinutes() / 5) * 5) % 60;
    var modo = 'h', cerrar, C = 130, R1 = 104, R2 = 68;
    var bH = el('button', { type: 'button', 'class': 'll-rel-n', 'aria-label': 'Elegir hora' }), bM = el('button', { type: 'button', 'class': 'll-rel-n', 'aria-label': 'Elegir minutos' });
    bH.addEventListener('click', function () { modo = 'h'; dibujar(); });
    bM.addEventListener('click', function () { modo = 'm'; dibujar(); });
    var cab = el('div', { 'class': 'll-rel-cab' }, [bH, el('span', { texto: ':' }), bM]);
    var paso = el('div', { 'class': 'll-rel-paso' });
    var s = svg('svg', { viewBox: '0 0 260 260', 'class': 'll-rel-dial', role: 'img' });
    function pos(frac, r) { var ang = frac * 2 * Math.PI - Math.PI / 2; return [C + r * Math.cos(ang), C + r * Math.sin(ang)]; }
    function texto(x, y, t, cls) { var e = svg('text', { x: x, y: y + 5, 'text-anchor': 'middle', 'class': cls }); e.textContent = t; return e; }
    function dibujar() {
      bH.textContent = p2(H); bM.textContent = p2(M);
      bH.classList.toggle('ll-act', modo === 'h'); bM.classList.toggle('ll-act', modo === 'm');
      paso.textContent = modo === 'h' ? '1 · Elige la hora (afuera 1–12, adentro 13–00)' : '2 · Elige los minutos';
      while (s.firstChild) s.removeChild(s.firstChild);
      s.appendChild(svg('circle', { cx: C, cy: C, r: 126, 'class': 'll-rel-fondo' }));
      var selFrac, selR, i;
      if (modo === 'h') {
        selFrac = (H % 12) / 12; selR = (H === 0 || H > 12) ? R2 : R1;
      } else { selFrac = M / 60; selR = R1; }
      var p = pos(selFrac, selR);
      s.appendChild(svg('line', { x1: C, y1: C, x2: p[0], y2: p[1], 'class': 'll-rel-aguja' }));
      s.appendChild(svg('circle', { cx: C, cy: C, r: 4, 'class': 'll-rel-centro' }));
      s.appendChild(svg('circle', { cx: p[0], cy: p[1], r: 19, 'class': 'll-rel-sel' }));
      if (modo === 'h') {
        for (i = 0; i < 12; i++) {
          var ho = i === 0 ? 12 : i, hi = i === 0 ? 0 : i + 12, a = pos(i / 12, R1), b = pos(i / 12, R2);
          s.appendChild(texto(a[0], a[1], String(ho), 'll-rel-t' + (ho === H ? ' ll-on' : '')));
          s.appendChild(texto(b[0], b[1], p2(hi), 'll-rel-t2' + (hi === H ? ' ll-on' : '')));
        }
      } else {
        for (i = 0; i < 60; i++) {
          if (i % 5) { var q = pos(i / 60, 120); s.appendChild(svg('circle', { cx: q[0], cy: q[1], r: 1.3, 'class': 'll-rel-pto' })); continue; }
          var c = pos(i / 60, R1); s.appendChild(texto(c[0], c[1], p2(i), 'll-rel-t' + (i === M ? ' ll-on' : '')));
        }
        if (M % 5) { var mm = pos(M / 60, R1); s.appendChild(texto(mm[0], mm[1], p2(M), 'll-rel-t ll-on')); }
      }
    }
    function leer(ev) {
      var r = s.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 260 - C, y = (ev.clientY - r.top) / r.height * 260 - C;
      var grados = Math.atan2(y, x) * 180 / Math.PI + 90, dist = Math.sqrt(x * x + y * y);
      if (modo === 'h') H = horaDeAngulo(grados, dist < (R1 + R2) / 2); else M = minutoDeAngulo(grados);
      dibujar();
    }
    var arrastrando = false;
    s.addEventListener('pointerdown', function (ev) { arrastrando = true; try { s.setPointerCapture(ev.pointerId); } catch (e) {} leer(ev); ev.preventDefault(); });
    s.addEventListener('pointermove', function (ev) { if (arrastrando) leer(ev); });
    s.addEventListener('pointerup', function (ev) { if (!arrastrando) return; arrastrando = false; leer(ev); vibrar(); if (modo === 'h') { modo = 'm'; setTimeout(dibujar, 120); } });
    var cuerpo = el('div', { 'class': 'll-rel' }, [cab, paso, s,
      el('div', { 'class': 'll-fila-bot' }, [
        el('button', { type: 'button', 'class': 'll-bot ll-sec ll-chico', texto: '⌨ Escribir', 'aria-label': 'Escribir la hora con el teclado', onclick: function () {
          cerrar(); input.readOnly = false; ponerCrudo(input, ''); setTimeout(function () { input.focus(); }, 30);
        } }),
        el('button', { type: 'button', 'class': 'll-bot ll-sec', texto: 'Cancelar', onclick: function () { cerrar(); } }),
        el('button', { type: 'button', 'class': 'll-bot ll-pri', texto: 'Aceptar', 'data-foco': '', onclick: function () {
          ponerCrudo(input, p2(H) + ':' + p2(M)); input.classList.remove('ll-mal'); disparar(input); cerrar();
        } })
      ])]);
    dibujar();
    cerrar = capa(cuerpo, 'll-dialogo');
  }

  /* ---------- PIN ---------- */
  var ITER = 210000;
  function b64(u) { var s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return root.btoa(s); }
  function ub64(s) { var b = root.atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function derivar(pin, sal, it) {
    var c = root.crypto.subtle;
    return c.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits'])
      .then(function (k) { return c.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: it }, k, 256); })
      .then(function (b) { return b64(new Uint8Array(b)); });
  }
  function pinCrear(pin) {
    var sal = root.crypto.getRandomValues(new Uint8Array(16));
    return derivar(pin, sal, ITER).then(function (h) { lset('pin', JSON.stringify({ v: 1, s: b64(sal), h: h, it: ITER })); lset('pin_int', null); });
  }
  function pinRevisar(pin) {
    var o = pinGuardado(); if (!o) return Promise.resolve(true);
    return derivar(pin, ub64(o.s), o.it || ITER).then(function (h) { return h === o.h; });
  }
  function intentos() { try { return JSON.parse(lget('pin_int') || 'null') || { n: 0, hasta: 0 }; } catch (e) { return { n: 0, hasta: 0 }; } }

  var bloqueado = false, salioEn = 0;
  function pantallaPin() {
    if (doc.querySelector('.ll-pin')) return;
    bloqueado = true; html.classList.add('ll-bloq');
    var valor = '', ver = false;
    var puntos = el('div', { 'class': 'll-pin-pts', 'aria-live': 'polite' }), msg = el('p', { 'class': 'll-pin-msg', role: 'status' });
    function pintar() {
      puntos.textContent = valor ? (ver ? valor : valor.replace(/./g, '●')) : '····';
      puntos.classList.toggle('ll-vacio', !valor);
    }
    function esperar() {
      var t = intentos(), falta = Math.ceil((t.hasta - Date.now()) / 1000);
      if (falta > 0) { msg.textContent = 'Demasiados intentos. Espera ' + falta + ' s.'; setTimeout(esperar, 1000); return true; }
      return false;
    }
    function probar() {
      if (esperar()) return;
      if (!pinValido(valor)) { msg.textContent = 'El PIN tiene de 4 a 8 números.'; return; }
      msg.textContent = 'Revisando…';
      pinRevisar(valor).then(function (ok) {
        if (ok) { lset('pin_int', null); capaPin.remove(); html.classList.remove('ll-bloq'); bloqueado = false; return; }
        var t = intentos(); t.n++; var w = esperaPin(t.n); t.hasta = w ? Date.now() + w * 1000 : 0; lset('pin_int', JSON.stringify(t));
        valor = ''; pintar(); vibrar();
        if (!esperar()) msg.textContent = 'PIN incorrecto.' + (t.n >= 3 && t.n < 5 ? ' Te quedan ' + (5 - t.n) + ' intentos antes de esperar.' : '');
      });
    }
    var teclado = el('div', { 'class': 'll-pin-tec' });
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].forEach(function (k) {
      teclado.appendChild(el('button', { type: 'button', texto: k, 'aria-label': k === '⌫' ? 'Borrar' : k === '✓' ? 'Entrar' : k, 'class': k === '✓' ? 'll-ok' : '', onclick: function () {
        if (k === '⌫') valor = valor.slice(0, -1);
        else if (k === '✓') { probar(); return; }
        else if (valor.length < 8) valor += k;
        msg.textContent = ''; pintar();
      } }));
    });
    var capaPin = el('div', { 'class': 'll-pin', role: 'dialog', 'aria-label': 'Desbloquear ' + (CONF.app || 'app') }, [
      el('div', { 'class': 'll-pin-arriba' }, [el('button', { type: 'button', 'class': 'll-i', 'aria-label': 'Información', texto: 'i', onclick: function () {
        confirmar({ titulo: 'PIN de ' + (CONF.app || 'esta app'), texto: 'El PIN solo bloquea la pantalla de esta app en este equipo. Si lo olvidaste, usa "Olvidé mi PIN": se borran los datos de esta app y puedes restaurar un respaldo.', si: 'Entendido', no: 'Cerrar' });
      } })]),
      el('div', { 'class': 'll-pin-tit', texto: '🔐 ' + (CONF.app || '') }),
      el('p', { 'class': 'll-pin-sub', texto: 'Ingresa tu PIN' }),
      el('div', { 'class': 'll-pin-vis' }, [puntos, el('button', { type: 'button', 'class': 'll-bot-ic', 'aria-label': 'Mostrar u ocultar PIN', texto: '👁', onclick: function () { ver = !ver; pintar(); } })]),
      msg, teclado,
      el('button', { type: 'button', 'class': 'll-enlace', texto: 'Olvidé mi PIN', onclick: olvide })
    ]);
    doc.body.appendChild(capaPin); pintar(); esperar();
    doc.addEventListener('keydown', function tec(ev) {
      if (!capaPin.parentNode) { doc.removeEventListener('keydown', tec); return; }
      if (/^\d$/.test(ev.key) && valor.length < 8) { valor += ev.key; msg.textContent = ''; pintar(); }
      else if (ev.key === 'Backspace') { valor = valor.slice(0, -1); pintar(); }
      else if (ev.key === 'Enter') probar();
    });
  }
  function olvide() {
    confirmar({ titulo: '¿Olvidaste tu PIN?', texto: 'Se borrarán TODOS los datos de ' + (CONF.app || 'esta app') + ' en este equipo (las otras apps no se tocan). Después podrás restaurar un respaldo.', si: 'Borrar datos de esta app', peligro: true })
      .then(function (si) {
        if (!si) return;
        var cfg = root.CL_MANT, M = root.CLMant;
        var listo = function () { lset('pin', null); lset('pin_int', null); root.location.reload(); };
        if (M && cfg) M.borrar(cfg, { ls: root.localStorage, indexedDB: root.indexedDB, congelar: function () {} }, false).then(listo, listo);
        else listo();
      });
  }
  doc.addEventListener('visibilitychange', function () {
    if (!pinGuardado()) return;
    if (doc.visibilityState === 'hidden') salioEn = Date.now();
    else if (salioEn && Date.now() - salioEn >= 120000 && !bloqueado) pantallaPin();
  });

  /* Sección PIN dentro de la hoja i */
  function seccionPin() {
    var caja = el('div');
    function campo(id, etiqueta) { return el('label', { 'class': 'll-campo' }, [el('span', { texto: etiqueta }), el('input', { id: id, type: 'password', inputmode: 'numeric', maxlength: '8', autocomplete: 'off', 'data-ll-no': '' })]); }
    function val(id) { var e = doc.getElementById(id); return e ? DESC.get.call(e) : ''; }
    function pintar(modo, msg) {
      caja.textContent = '';
      var hay = !!pinGuardado();
      caja.appendChild(el('p', { 'class': 'll-suave', texto: hay ? 'PIN activado. La app se bloquea al abrirla y tras 2 minutos fuera.' : 'Sin PIN. Puedes poner uno de 4 a 8 números (opcional).' }));
      if (!modo) {
        caja.appendChild(el('div', { 'class': 'll-fila-bot' }, hay ? [
          el('button', { type: 'button', 'class': 'll-bot ll-sec', texto: 'Cambiar PIN', onclick: function () { pintar('cambiar'); } }),
          el('button', { type: 'button', 'class': 'll-bot ll-sec', texto: 'Quitar PIN', onclick: function () { pintar('quitar'); } })
        ] : [el('button', { type: 'button', 'class': 'll-bot ll-pri', texto: 'Activar PIN', onclick: function () { pintar('crear'); } })]));
      } else {
        if (modo !== 'crear') caja.appendChild(campo('ll-p0', 'PIN actual'));
        if (modo !== 'quitar') { caja.appendChild(campo('ll-p1', 'PIN nuevo (4 a 8 números)')); caja.appendChild(campo('ll-p2', 'Repite el PIN nuevo')); }
        caja.appendChild(el('p', { 'class': 'll-suave', texto: 'Si lo olvidas, solo podrás entrar borrando los datos de esta app y restaurando un respaldo.' }));
        caja.appendChild(el('div', { 'class': 'll-fila-bot' }, [
          el('button', { type: 'button', 'class': 'll-bot ll-sec', texto: 'Cancelar', onclick: function () { pintar(); } }),
          el('button', { type: 'button', 'class': 'll-bot ' + (modo === 'quitar' ? 'll-rojo' : 'll-pri'), texto: modo === 'quitar' ? 'Quitar PIN' : 'Guardar PIN', onclick: function () {
            var p0 = val('ll-p0'), p1 = val('ll-p1'), p2v = val('ll-p2');
            if (modo !== 'quitar' && !pinValido(p1)) return pintarError('El PIN debe tener de 4 a 8 números.');
            if (modo !== 'quitar' && p1 !== p2v) return pintarError('Los PIN nuevos no coinciden.');
            (modo === 'crear' ? Promise.resolve(true) : pinRevisar(p0)).then(function (ok) {
              if (!ok) return pintarError('El PIN actual no es correcto.');
              if (modo === 'quitar') { lset('pin', null); lset('pin_int', null); pintar(); aviso('PIN quitado', 'ok'); return; }
              pinCrear(p1).then(function () { pintar(); aviso(modo === 'crear' ? 'PIN activado' : 'PIN cambiado', 'ok'); }, function () { pintarError('Este navegador no permite guardar el PIN.'); });
            });
          } })
        ]));
        if (msg) caja.appendChild(el('p', { 'class': 'll-error-txt', role: 'alert', texto: msg }));
        var f = caja.querySelector('input'); if (f) setTimeout(function () { f.focus(); }, 30);
      }
      function pintarError(t) { var e = caja.querySelector('.ll-error-txt'); if (e) e.remove(); caja.appendChild(el('p', { 'class': 'll-error-txt', role: 'alert', texto: t })); }
    }
    pintar();
    return caja;
  }

  /* ---------- Hoja "i" ---------- */
  function seccion(titulo, contenido) { return el('section', { 'class': 'll-sec-i' }, [el('h3', { texto: titulo }), contenido]); }
  function info() {
    var c = CONF, cerrar;
    var cuerpo = el('div', { 'class': 'll-info' });
    cuerpo.appendChild(el('div', { 'class': 'll-info-cab' }, [
      el('h2', { texto: (c.app || 'App') }),
      el('button', { type: 'button', 'class': 'll-bot-ic', 'aria-label': 'Cerrar', texto: '✕', 'data-foco': '', onclick: function () { cerrar(); } })
    ]));
    if (c.acerca) cuerpo.appendChild(seccion('Qué hace', el('p', { texto: c.acerca })));
    var ay = typeof c.ayuda === 'function' ? c.ayuda() : c.ayuda;
    if (ay) cuerpo.appendChild(seccion('Cómo usar esta pantalla', el('div', { html: ay }))); /* html escrito por la propia app, no por el usuario */
    if (c.respaldar || c.restaurar) {
      var u = c.ultimoRespaldo ? c.ultimoRespaldo() : null, dias = u ? Math.round((Date.parse(hoyIso() + 'T12:00:00Z') - Date.parse(u + 'T12:00:00Z')) / 864e5) : null;
      var txt = dias === null ? 'Aún no respaldas tus datos.' : dias <= 0 ? 'Último respaldo: hoy.' : 'Último respaldo: hace ' + dias + (dias === 1 ? ' día.' : ' días.');
      var est = dias === null || dias >= 14 ? 'll-error-txt' : dias >= 7 ? 'll-aviso-txt' : 'll-suave';
      cuerpo.appendChild(seccion('Respaldo', el('div', {}, [el('p', { 'class': est, texto: txt }), el('p', { 'class': 'll-suave', texto: 'Te avisamos a los 7 días (amarillo) y a los 14 (rojo). Antes de restaurar se guarda una copia de lo que tienes.' }),
        el('div', { 'class': 'll-fila-bot' }, [
          c.respaldar ? el('button', { type: 'button', 'class': 'll-bot ll-pri', texto: '⬇ Guardar respaldo', onclick: function () { cerrar(); c.respaldar(); } }) : null,
          c.restaurar ? el('button', { type: 'button', 'class': 'll-bot ll-sec', texto: '⬆ Restaurar', onclick: function () { cerrar(); c.restaurar(); } }) : null
        ])])));
    }
    cuerpo.appendChild(seccion('PIN', seccionPin()));
    var t = tema(), seg = el('div', { 'class': 'll-seg', role: 'radiogroup', 'aria-label': 'Apariencia' });
    [['claro', 'Claro'], ['oscuro', 'Oscuro'], ['auto', 'Automático']].forEach(function (o) {
      seg.appendChild(el('button', { type: 'button', role: 'radio', 'aria-checked': String(t === o[0]), 'class': t === o[0] ? 'll-on' : '', texto: o[1], onclick: function () {
        tema(o[0]); Array.prototype.forEach.call(seg.children, function (b) { var on = b === this; b.classList.toggle('ll-on', on); b.setAttribute('aria-checked', String(on)); }, this);
        if (c.alCambiarTema) c.alCambiarTema(o[0]);
      } }));
    });
    cuerpo.appendChild(seccion('Apariencia', el('div', {}, [seg, el('p', { 'class': 'll-suave', texto: 'Automático sigue al modo claro u oscuro del equipo.' })])));
    if (root.CLMant && root.CL_MANT) { var h = el('div'); cuerpo.appendChild(seccion('Mantenimiento', h)); root.CLMant.montar(h, root.CL_MANT); }
    cuerpo.appendChild(seccion('Privacidad', el('p', { texto: c.privacidad || 'Tus datos se guardan solo en este equipo. La app no los envía a ningún servidor. Los respaldos quedan donde tú los guardes.' })));
    cuerpo.appendChild(el('p', { 'class': 'll-firma', texto: (c.app || '') + (c.version ? ' · versión ' + c.version : '') + ' · LuiLab · base ' + VERSION }));
    cerrar = capa(cuerpo, 'll-hoja');
  }

  /* ---------- Arranque ---------- */
  var VERSION = '1.0';
  function iniciar() {
    mejorar(doc);
    try { new root.MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { mejorar(doc); return; } }).observe(doc.body, { childList: true, subtree: true }); } catch (e) {}
    if (pinGuardado()) pantallaPin();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', iniciar); else iniciar();

  var LL = { VERSION: VERSION, config: function (o) { for (var k in o) CONF[k] = o[k]; return CONF; }, info: info, aviso: aviso, confirmar: confirmar, tema: tema,
    mejorar: mejorar, calendario: calendario, reloj: reloj, bloquear: pantallaPin, hoy: hoyIso };
  for (var k in puras) LL[k] = puras[k];
  root.LL = LL;
})(typeof window !== 'undefined' ? window : globalThis);
