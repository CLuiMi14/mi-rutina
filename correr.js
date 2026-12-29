/* Correr ahora (Mi rutina): corre con cronómetro, GPS, intervalos y avisos de voz/sonido.
   Parte 1 (L): cálculos puros, probados en tests/correr.test.js.
   Parte 2 (CR): pantalla. Usa las funciones de la app (S, save, todayPlan, kpFor, lastW, nm, parseT...).
   Límite de una PWA: con la pantalla bloqueada el navegador pausa el GPS y los sonidos. Por eso se mantiene la pantalla encendida. */
(function (root) {
  'use strict';
  var L = {};
  L.dist = function (a, b) { var R = 6371000, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r, x = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) * Math.sin(dn / 2); return 2 * R * Math.asin(Math.min(1, Math.sqrt(x))); };
  /* Un punto GPS nuevo: ¿se usa y cuántos metros suma? Se descartan puntos imprecisos (>30 m), saltos (>12 m/s) y temblor (<4 m, el anterior se mantiene). */
  L.paso = function (prev, p) {
    if (!p || !(p.acc <= 30)) return { m: 0, usa: false };
    if (!prev) return { m: 0, usa: true };
    var d = L.dist(prev, p), dt = (p.t - prev.t) / 1000;
    if (d < 4) return { m: 0, usa: false };
    if (dt > 0 && d / dt > 12) return { m: 0, usa: false };
    return { m: d, usa: true };
  };
  /* Intervalos: ms activos -> fase (correr/caminar), tiempo que resta de la fase y número de ciclo. */
  L.fase = function (ms, c, w) {
    var C = c * 60000, W = w * 60000; if (!(C > 0)) return null;
    if (!(W > 0)) return { f: 'correr', resta: 0, n: 1, cont: true };
    var cy = C + W, r = ms % cy, n = Math.floor(ms / cy) + 1;
    return r < C ? { f: 'correr', resta: C - r, n: n } : { f: 'caminar', resta: cy - r, n: n };
  };
  /* Marcas de km (cada 1 o 2) cruzadas al pasar de a a b metros. */
  L.cruces = function (a, b, cada) { if (!(cada > 0)) return []; var s = cada * 1000, o = []; for (var k = Math.floor(a / s) + 1; k * s <= b; k++) o.push(k * cada); return o; };
  L.fmt = function (s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') + m : m) + ':' + (x < 10 ? '0' : '') + x; };
  L.ritmo = function (seg, km) { return km > 0.01 && seg > 0 ? L.fmt(seg / km) : '–'; };
  L.kmh = function (m, seg) { return seg > 0 ? m / seg * 3.6 : 0; };
  L.kcal = function (km, peso) { return Math.round(0.9 * peso * km); };
  L.hablado = function (seg) {
    seg = Math.round(seg); var h = Math.floor(seg / 3600), m = Math.floor(seg % 3600 / 60), s = seg % 60, o = [];
    if (h) o.push(h + (h == 1 ? ' hora' : ' horas')); if (m) o.push(m + (m == 1 ? ' minuto' : ' minutos')); if (s || !o.length) o.push(s + (s == 1 ? ' segundo' : ' segundos'));
    return o.join(' ');
  };
  L.frase = function (km, seg, que) {
    var a = 'Kilómetro ' + String(km).replace('.', ','), b = 'Tiempo ' + L.hablado(seg);
    return que == 'km' ? a : que == 'tiempo' ? b : a + '. ' + b;
  };
  L.VOL = { bajo: 0.25, medio: 0.6, alto: 1 };
  root.CRL = L;
  if (typeof module !== 'undefined' && module.exports) module.exports = L;
  if (typeof document === 'undefined') return;

  /* ---------------- pantalla ---------------- */
  var KC = 'rutina_correr_cfg', KT = 'rutina_correr_tmp';
  var N = root.AndroidRun || null, ABR = {}, Z = null, R = null, el = null, ac = null, wl = null, tmr = null, snapT = 0;

  function cargar() { var d = { tipo: 'C', med: 'km', meta: 3, run: 4, walk: 1, cada: 1, que: 'ambos', son: 'pitido', vol: 'medio', vib: 1, cuenta: 1 }; try { var o = JSON.parse(localStorage.getItem(KC) || '{}'); for (var k in o) if (k in d) d[k] = o[k]; } catch (e) { } return d; }
  function guardarCfg() { try { localStorage.setItem(KC, JSON.stringify(Z)); } catch (e) { } }
  function tmpGet() { try { var o = JSON.parse(localStorage.getItem(KT) || 'null'); return o && o.s > 0 ? o : null; } catch (e) { return null; } }
  function tmpDel() { try { localStorage.removeItem(KT); } catch (e) { } }
  function $(id) { return document.getElementById(id); }
  function chip(k, v, txt, cur) { return '<button onclick="CR.set(\'' + k + '\',' + (typeof v == 'string' ? '\'' + v + '\'' : v) + ')" class="chip' + (cur === v ? ' on' : '') + '" style="flex:1;min-width:84px;">' + txt + '</button>'; }
  function acc(k, tit, res, cuerpo) { var a = ABR[k]; return '<div style="border:1px solid var(--border-strong);border-radius:10px;margin-top:10px;"><button onclick="CR.abre(\'' + k + '\')" aria-expanded="' + (a ? 'true' : 'false') + '" style="all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:8px;width:100%;min-height:48px;padding:6px 12px;"><span style="flex:1;"><span style="display:block;font-size:14px;font-weight:500;">' + tit + '</span><span style="display:block;font-size:12px;color:var(--text-secondary);">' + res + '</span></span><span style="font-size:18px;color:var(--ac);">' + (a ? '▴' : '▾') + '</span></button>' + (a ? '<div style="padding:0 12px 12px;">' + cuerpo + '</div>' : '') + '</div>'; }
  function sec(t) { return '<div style="font-size:13px;color:var(--text-secondary);margin:14px 0 6px;">' + t + '</div>'; }
  function inp(id, val, lab) { return '<div style="flex:1;"><label class="fl" for="' + id + '" style="margin-top:0;">' + lab + '</label><input id="' + id + '" type="text" inputmode="decimal" value="' + nm(val) + '" onchange="CR.num(\'' + id + '\')" style="width:100%;"></div>'; }
  function frame(inner) { if (!el) { el = document.createElement('div'); el.id = 'cr'; el.style.cssText = 'position:fixed;inset:0;z-index:900;background:var(--page);color:var(--text-primary);overflow:auto;padding:12px 14px calc(env(safe-area-inset-bottom,0px) + 18px);font-family:inherit;'; document.body.appendChild(el); } el.innerHTML = '<div style="max-width:560px;margin:0 auto;">' + inner + '</div>'; }

  function planDef() { var tp = null; try { tp = todayPlan(TD); } catch (e) { } return tp && tp.k ? tp : null; }

  function pSetup() {
    var tmp = tmpGet(), h = '<div style="display:flex;align-items:center;gap:8px;"><button onclick="CR.cerrar()" aria-label="Volver" style="width:46px;height:44px;font-size:18px;">‹</button><span style="font-size:20px;font-weight:500;">Correr ahora</span></div>';
    if (tmp) h += '<div style="border:1px solid var(--border-warning,#c98a00);background:var(--bg-warning,#fff4d6);border-radius:8px;padding:10px;margin-top:10px;font-size:13px;">Quedó una corrida sin guardar: ' + nm(Math.round(tmp.m / 10) / 100) + ' km en ' + L.fmt(tmp.s) + '.<div style="display:flex;gap:6px;margin-top:6px;"><button onclick="CR.recuperar()" class="on" style="flex:1;height:42px;">Revisar y guardar</button><button onclick="CR.descartarTmp()" style="flex:1;height:42px;">Descartar</button></div></div>';
    h += '<div style="font-size:12px;color:var(--text-secondary);margin-top:8px;">Información general, no reemplaza a un médico. Si sientes dolor o mareo, detente.</div>';
    h += sec('Tipo de carrera') + '<div style="display:flex;gap:6px;">' + chip('tipo', 'I', 'Intervalos', Z.tipo) + chip('tipo', 'C', 'Continua', Z.tipo) + chip('tipo', 'L', 'Larga', Z.tipo) + '</div>';
    if (Z.tipo == 'I') h += sec('Intervalos (minutos)') + '<div style="display:flex;gap:8px;">' + inp('zr', Z.run, 'Correr') + inp('zw', Z.walk, 'Caminar') + '</div>';
    h += sec('Cómo medir la carrera') + '<div style="display:flex;gap:6px;">' + chip('med', 'km', 'Por km', Z.med) + chip('med', 'min', 'Por tiempo', Z.med) + chip('med', 'no', 'Sin meta', Z.med) + '</div>';
    if (Z.med != 'no') h += '<div style="display:flex;gap:8px;margin-top:6px;">' + inp('zm', Z.meta, Z.med == 'km' ? 'Meta (km)' : 'Meta (minutos)') + '</div>';
    var rv = Z.cada ? 'Cada ' + Z.cada + ' km · ' + { km: 'kilómetro', tiempo: 'tiempo', ambos: 'km y tiempo' }[Z.que] : 'Sin aviso';
    h += acc('voz', 'Aviso de voz con tu avance', rv, '<div style="display:flex;gap:6px;">' + chip('cada', 0, 'Sin aviso', Z.cada) + chip('cada', 1, 'Cada 1 km', Z.cada) + chip('cada', 2, 'Cada 2 km', Z.cada) + '</div>' + (Z.cada ? '<div style="display:flex;gap:6px;margin-top:6px;">' + chip('que', 'km', 'Kilómetro', Z.que) + chip('que', 'tiempo', 'Tiempo', Z.que) + chip('que', 'ambos', 'Ambos', Z.que) + '</div>' : ''));
    h += acc('son', 'Sonido del cambio de intervalo', { pitido: 'Pitido', campana: 'Campana', voz: 'Voz' }[Z.son], '<div style="display:flex;gap:6px;">' + chip('son', 'pitido', 'Pitido', Z.son) + chip('son', 'campana', 'Campana', Z.son) + chip('son', 'voz', 'Voz', Z.son) + '</div>');
    h += acc('vol', 'Volumen de los avisos', { bajo: 'Bajo', medio: 'Medio', alto: 'Alto' }[Z.vol], '<div style="display:flex;gap:6px;">' + chip('vol', 'bajo', 'Bajo', Z.vol) + chip('vol', 'medio', 'Medio', Z.vol) + chip('vol', 'alto', 'Alto', Z.vol) + '</div><button onclick="CR.probar()" style="width:100%;height:42px;margin-top:6px;">Probar sonido y voz</button>');
    h += acc('ext', 'Extras', 'Vibración ' + (Z.vib ? 'sí' : 'no') + ' · Cuenta 3-2-1 ' + (Z.cuenta ? 'sí' : 'no'), '<div style="display:flex;gap:6px;">' + chip('vib', 1, 'Vibración: sí', Z.vib) + chip('vib', 0, 'Vibración: no', Z.vib) + '</div><div style="display:flex;gap:6px;margin-top:6px;">' + chip('cuenta', 1, 'Cuenta 3-2-1: sí', Z.cuenta) + chip('cuenta', 0, 'Cuenta 3-2-1: no', Z.cuenta) + '</div>');
    h += '<div style="font-size:12px;color:var(--text-muted);margin-top:12px;line-height:1.45;">' + (N ? 'Puedes bloquear la pantalla: la app sigue midiendo y avisando. Tu música baja un momento cuando suena un aviso.' : 'La pantalla queda encendida sola. Si la bloqueas o cambias de app, el navegador puede pausar el GPS y los sonidos (se arregla con la versión APK). El volumen es solo de los avisos: tu música no baja sola, súbelos si vas con audífonos y música.') + '</div>';
    h += '<button onclick="CR.empezar()" class="on" style="width:100%;height:56px;margin-top:14px;font-size:18px;font-weight:500;">' + I('run') + ' Empezar</button><div id="zerr" style="font-size:12px;color:var(--text-danger);margin-top:6px;"></div>';
    frame(h);
  }

  /* ---------- audio ---------- */
  function audio() { try { if (!ac) { var A = root.AudioContext || root.webkitAudioContext; if (A) ac = new A(); } if (ac && ac.state == 'suspended') ac.resume(); } catch (e) { } return ac; }
  function tono(f, dur, tipo, g, ret, parc) {
    var v = (L.VOL[Z.vol] || 0.6) * (g || 0.6); if (N) { try { N.tono(f, dur, v, ret || 0, (parc || [1]).join(',')); } catch (e) { } return; }
    var c = audio(); if (!c) return; var t = c.currentTime + (ret || 0);
    (parc || [1]).forEach(function (m, i) { var o = c.createOscillator(), gn = c.createGain(); o.type = tipo; o.frequency.value = f * m; gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(Math.max(0.0002, v / (i + 1)), t + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(gn); gn.connect(c.destination); o.start(t); o.stop(t + dur + 0.05); });
  }
  function hablar(txt) { if (N) { try { N.hablar(txt, L.VOL[Z.vol] || 0.6); } catch (e) { } return; } try { var s = root.speechSynthesis; if (!s) return; var u = new SpeechSynthesisUtterance(txt); u.lang = 'es-CL'; u.volume = L.VOL[Z.vol] || 0.6; u.rate = 1; s.speak(u); } catch (e) { } }
  function vibra(p) { if (N) { if (Z.vib) try { N.vibra(p.join(',')); } catch (e) { } return; } if (Z.vib && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } }
  /* correr = señal doble aguda; caminar = señal única grave */
  function aviso(f) {
    var run = f == 'correr';
    if (Z.son == 'voz') hablar(run ? 'Corre' : 'Camina');
    else if (Z.son == 'campana') { var fq = run ? 784 : 523; tono(fq, 1.4, 'sine', 0.7, 0, [1, 2.76, 5.4]); if (run) tono(fq, 1.4, 'sine', 0.7, 0.5, [1, 2.76, 5.4]); }
    else { tono(run ? 1100 : 600, 0.18, 'sine', 0.8, 0); if (run) tono(1100, 0.18, 'sine', 0.8, 0.3); }
    vibra(run ? [200, 100, 200] : [400]);
  }
  function probar() { audio(); if (Z.son == 'voz') hablar('Corre. Kilómetro 1. Tiempo 6 minutos'); else { aviso('correr'); setTimeout(function () { aviso('caminar'); }, 1800); setTimeout(function () { if (Z.cada) hablar(L.frase(1, 372, Z.que)); }, 3200); } }

  /* ---------- corrida ---------- */
  function pantallaOn() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { wl = l; if (R) R.wl = 1; }, function () { if (R) R.wl = 0; }); } catch (e) { } }
  function pantallaOff() { try { if (wl) wl.release(); } catch (e) { } wl = null; }
  function vis() { if (!R || R.fin) return; if (document.hidden) { R.ocultoDesde = Date.now(); } else { if (R.ocultoDesde) { R.oculto += Date.now() - R.ocultoDesde; R.ocultoDesde = 0; } pantallaOn(); } }

  function empezar() {
    var e = $('zerr'); if (Z.tipo == 'I' && !(Z.run > 0)) { if (e) e.textContent = 'Indica los minutos de correr.'; return; }
    if (Z.med != 'no' && !(Z.meta > 0)) { if (e) e.textContent = 'Indica la meta o elige «Sin meta».'; return; }
    guardarCfg(); audio(); pantallaOn();
    R = { d: hoy(), acum: 0, t0: null, m: 0, prev: null, win: [], gps: 'busca', acc: null, fase: null, cruz: 0, metaOk: 0, oculto: 0, ocultoDesde: 0, pausa: 0, fin: 0, lock: 0, wl: 1 };
    if (N) { try { N.start(); } catch (x) { R.gps = 'no'; } } else if (navigator.geolocation) { try { R.wid = navigator.geolocation.watchPosition(onPos, onPosErr, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 }); } catch (x) { R.gps = 'no'; } } else R.gps = 'no';
    if (!N) document.addEventListener('visibilitychange', vis);
    if (Z.cuenta) cuenta(3); else arrancar();
  }
  function cuenta(n) {
    frame('<div style="height:90vh;display:flex;flex-direction:column;align-items:center;justify-content:center;"><div style="font-size:120px;font-weight:700;color:var(--ac);">' + n + '</div><div style="color:var(--text-secondary);">Prepárate…</div></div>');
    tono(n > 0 ? 700 : 1100, 0.15, 'sine', 0.7, 0); if (n > 1) setTimeout(function () { cuenta(n - 1); }, 1000); else setTimeout(arrancar, 1000);
  }
  function arrancar() { if (!R) return; R.t0 = Date.now(); pRun(); if (Z.tipo == 'I') { R.fase = 'correr'; aviso('correr'); } else { tono(1100, 0.3, 'sine', 0.7, 0); vibra([200]); } clearInterval(tmr); tmr = setInterval(tick, 250); }
  function ms() { return R.acum + (R.t0 ? Date.now() - R.t0 : 0); }
  function onPosErr(er) { if (!R) return; if (er && er.code == 1) { R.gps = 'no'; R.gpsMsg = 'Sin permiso de ubicación'; } else R.gps = 'busca'; }
  function onPos(pos) {
    if (!R || R.fin) return; var c = pos.coords, p = { lat: c.latitude, lon: c.longitude, acc: c.accuracy, t: pos.timestamp || Date.now() };
    R.acc = p.acc; R.gps = p.acc <= 30 ? 'ok' : 'debil'; if (R.pausa || !R.t0) { return; }
    var r = L.paso(R.prev, p); if (!r.usa) return; R.prev = p;
    if (r.m > 0) {
      var a = R.m; R.m += r.m; R.win.push({ t: Date.now(), m: R.m }); while (R.win.length > 2 && Date.now() - R.win[0].t > 25000) R.win.shift();
      if (Z.cada) L.cruces(a, R.m, Z.cada).forEach(function (k) { hablar(L.frase(k, ms() / 1000, Z.que)); vibra([150]); });
    }
  }
  function metaListo() {
    if (R.metaOk || Z.med == 'no') return; var ok = Z.med == 'km' ? R.m >= Z.meta * 1000 : ms() >= Z.meta * 60000;
    if (ok) { R.metaOk = 1; hablar('Meta cumplida'); vibra([300, 100, 300, 100, 300]); tono(1000, 0.2, 'sine', 0.8, 0); tono(1300, 0.3, 'sine', 0.8, 0.3); }
  }
  function tick() {
    if (!R || R.fin || !R.t0) return; var t = ms();
    if (Z.tipo == 'I') { var f = L.fase(t, Z.run, Z.walk); if (f && f.f != R.fase) { R.fase = f.f; aviso(f.f); } }
    metaListo(); pinta(t);
    if (Date.now() - snapT > 5000) { snapT = Date.now(); try { localStorage.setItem(KT, JSON.stringify({ d: R.d, t: Z.tipo, m: R.m, s: Math.round(t / 1000) })); } catch (e) { } }
  }
  function kmhAct() { var w = R.win; if (w.length < 2) return null; var a = w[0], b = w[w.length - 1], dt = (b.t - a.t) / 1000; return dt >= 5 ? L.kmh(b.m - a.m, dt) : null; }
  function pinta(t) {
    var s = t / 1000, km = R.m / 1000, set = function (id, v) { var e = $(id); if (e) e.textContent = v; };
    set('rt', L.fmt(s)); set('rd', nm(km.toFixed(2))); set('rp', L.ritmo(s, km)); var v = kmhAct(); set('rv', v == null ? '–' : nm(v.toFixed(1))); set('rk', L.kcal(km, lastW()));
    if (Z.tipo == 'I') { var f = L.fase(t, Z.run, Z.walk), b = $('rf'); if (f && b) { b.textContent = f.cont ? 'CORRE' : (f.f == 'correr' ? 'CORRE' : 'CAMINA'); b.style.background = f.f == 'correr' ? '#1D9E75' : '#D9822B'; set('rfs', f.cont ? '' : L.fmt(f.resta / 1000)); set('rfn', 'Ciclo ' + f.n); } }
    var m = $('rm'), pb = $('rmb'); if (m && Z.med != 'no') { var fr = Z.med == 'km' ? R.m / (Z.meta * 1000) : t / (Z.meta * 60000); m.textContent = R.metaOk ? '¡Meta cumplida! Puedes seguir o terminar.' : (Z.med == 'km' ? 'Faltan ' + nm(Math.max(0, Z.meta - km).toFixed(2)) + ' km' : 'Faltan ' + L.fmt(Math.max(0, Z.meta * 60 - s))); if (pb) pb.style.width = Math.min(100, Math.round(fr * 100)) + '%'; }
    var g = $('rg'); if (g) g.textContent = R.gps == 'ok' ? 'GPS bueno (±' + Math.round(R.acc) + ' m)' : R.gps == 'debil' ? 'GPS débil (±' + Math.round(R.acc) + ' m): espera cielo abierto' : R.gps == 'no' ? (R.gpsMsg || 'Sin GPS') + ': solo cronómetro, pondrás los km al final' : 'Buscando señal GPS…';
    var o = $('ro'); if (o) { var tot = R.oculto + (R.ocultoDesde ? Date.now() - R.ocultoDesde : 0); o.style.display = tot > 3000 ? 'block' : 'none'; o.textContent = 'La app estuvo oculta ' + Math.round(tot / 1000) + ' s: en ese rato el GPS y los avisos pueden haberse detenido. Revisa los km al final.'; }
  }
  function box(id, lab, ini) { return '<div style="border:1px solid var(--border-strong);border-radius:10px;padding:8px;text-align:center;"><div style="font-size:12px;color:var(--text-secondary);">' + lab + '</div><div id="' + id + '" style="font-size:30px;font-weight:500;">' + ini + '</div></div>'; }
  function pRun() {
    var h = '<div style="font-size:13px;color:var(--text-secondary);text-align:center;">' + { I: 'Intervalos', C: 'Continua', L: 'Larga' }[Z.tipo] + '</div>';
    if (Z.tipo == 'I') h += '<div id="rf" style="margin-top:6px;border-radius:12px;color:#fff;text-align:center;padding:10px;background:#1D9E75;font-size:30px;font-weight:700;">CORRE</div><div style="display:flex;justify-content:space-between;font-size:13px;color:var(--text-secondary);margin-top:4px;"><span id="rfn">Ciclo 1</span><span>queda <b id="rfs" style="font-size:18px;color:var(--text-primary);"></b></span></div>';
    h += '<div style="text-align:center;margin:8px 0;"><div style="font-size:12px;color:var(--text-secondary);">Tiempo total</div><div id="rt" style="font-size:64px;font-weight:700;line-height:1.05;">0:00</div></div>';
    if (Z.med != 'no') h += '<div style="height:8px;border-radius:4px;background:var(--bg-neutral);overflow:hidden;"><div id="rmb" style="height:100%;width:0;background:#1D9E75;"></div></div><div id="rm" style="font-size:13px;text-align:center;margin:4px 0 8px;"></div>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' + box('rd', 'Distancia (km)', '0,00') + box('rp', 'Ritmo medio (min/km)', '–') + box('rv', 'Velocidad (km/h)', '–') + box('rk', 'Calorías aprox.', '0') + '</div>';
    h += '<div id="rg" style="font-size:12px;color:var(--text-secondary);margin-top:8px;text-align:center;"></div><div id="ro" style="display:none;font-size:12px;color:var(--text-warning);background:var(--bg-warning);border-radius:6px;padding:6px;margin-top:6px;"></div>';
    h += '<div style="display:flex;gap:8px;margin-top:12px;"><button id="rpz" onclick="CR.pausa()" class="on" style="flex:2;height:60px;font-size:18px;font-weight:500;">Pausa</button><button id="rfin" onclick="CR.terminar()" style="flex:1;height:60px;">Terminar</button></div><button onclick="CR.bloquear()" style="width:100%;height:44px;margin-top:8px;">Bloquear toque</button><div style="font-size:11px;color:var(--text-muted);text-align:center;margin-top:8px;">Calorías con tu último peso, estimación baja. Con intervalos el ritmo medio incluye las caminatas.</div>';
    frame(h); pinta(ms());
  }
  function pausa() {
    if (!R) return; var b = $('rpz'); if (!R.pausa) { R.acum = ms(); R.t0 = null; R.pausa = 1; R.prev = null; R.win = []; if (b) { b.textContent = 'Seguir'; } } else { R.t0 = Date.now(); R.pausa = 0; if (b) b.textContent = 'Pausa'; }
  }
  var confT = 0;
  function terminar() {
    var b = $('rfin'); if (!confT) { confT = 1; if (b) { b.textContent = '¿Seguro? Toca otra vez'; b.style.borderColor = 'var(--text-danger)'; } setTimeout(function () { confT = 0; var x = $('rfin'); if (x) { x.textContent = 'Terminar'; x.style.borderColor = ''; } }, 3500); return; }
    confT = 0; var t = Math.round(ms() / 1000); R.fin = 1; limpiar(); try { localStorage.setItem(KT, JSON.stringify({ d: R.d, t: Z.tipo, m: R.m, s: t })); } catch (e) { }
    pResumen({ d: R.d, t: Z.tipo, m: R.m, s: t });
  }
  function limpiar() { clearInterval(tmr); if (N) { try { N.stop(); } catch (e) { } } try { if (R && R.wid != null) navigator.geolocation.clearWatch(R.wid); } catch (e) { } document.removeEventListener('visibilitychange', vis); pantallaOff(); try { root.speechSynthesis && root.speechSynthesis.cancel(); } catch (e) { } }
  function bloquear() {
    var d = document.createElement('div'); d.id = 'crl'; d.style.cssText = 'position:fixed;inset:0;z-index:950;background:rgba(0,0,0,.86);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center;touch-action:none;user-select:none;';
    d.innerHTML = '<div id="crlt" style="font-size:56px;font-weight:700;">0:00</div><div style="margin:8px 0 24px;font-size:14px;">Toque bloqueado</div><button id="crlb" style="width:240px;height:64px;border-radius:32px;font-size:16px;">Mantén 2 s para desbloquear</button>'; document.body.appendChild(d);
    var tt = null, up = setInterval(function () { var e = $('crlt'); if (e && R) e.textContent = L.fmt(ms() / 1000); }, 500), b = $('crlb');
    function ini(ev) { ev.preventDefault(); tt = setTimeout(function () { clearInterval(up); d.remove(); }, 2000); b.style.background = '#1D9E75'; } function fin() { clearTimeout(tt); b.style.background = ''; }
    b.addEventListener('pointerdown', ini); b.addEventListener('pointerup', fin); b.addEventListener('pointerleave', fin); b.addEventListener('pointercancel', fin);
  }

  /* ---------- resumen y guardado ---------- */
  function pResumen(o) {
    var km = Math.round(o.m / 10) / 100, tp = o.t, h = '<div style="font-size:22px;font-weight:500;">Corrida terminada</div>';
    h += '<div style="font-size:13px;color:var(--text-secondary);margin:4px 0 8px;">' + (km > 0 ? nm(km.toFixed(2)) + ' km · ' + L.fmt(o.s) + ' · ' + L.ritmo(o.s, km) + ' /km · ≈ ' + L.kcal(km, lastW()) + ' kcal' : 'Sin distancia medida: escribe los km.') + '</div>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><div><label class="fl" for="xt" style="margin-top:0;">Sesión</label><select id="xt" style="width:100%;">' + ['I', 'C', 'L', 'X'].map(function (k) { return '<option value="' + k + '"' + (k == tp ? ' selected' : '') + '>' + TIPOS[k] + '</option>'; }).join('') + '</select></div><div><label class="fl" for="xk" style="margin-top:0;">Km</label><input id="xk" type="text" inputmode="decimal" value="' + (km > 0 ? nm(km) : '') + '" style="width:100%;"></div><div><label class="fl" for="xs">Tiempo (min:seg)</label><input id="xs" type="text" inputmode="numeric" value="' + L.fmt(o.s) + '" style="width:100%;"></div><div><label class="fl" for="xe">Esfuerzo 1-10</label><select id="xe" style="width:100%;">' + opts(1, 10, null, '–') + '</select></div><div><label class="fl" for="xa">Dolor tobillo</label><select id="xa" style="width:100%;">' + opts(0, 10, 0) + '</select></div><div><label class="fl" for="xr">Dolor rodilla</label><select id="xr" style="width:100%;">' + opts(0, 10, 0) + '</select></div></div>';
    h += '<div id="xx" style="font-size:12px;color:var(--text-danger);margin-top:6px;"></div><button onclick="CR.guardar(\'' + o.d + '\')" class="on" style="width:100%;height:52px;margin-top:8px;font-size:16px;font-weight:500;">Guardar en mi plan de trote</button><button id="xd" onclick="CR.descartar()" style="width:100%;height:44px;margin-top:8px;">Descartar corrida</button>';
    frame(h);
  }
  function guardar(d) {
    var v = function (id) { return $(id).value; }, k = v('xt'), km = num(v('xk')), s = parseT(v('xs')), e = +v('xe'), dt = +v('xa'), dr = +v('xr'), x = $('xx');
    if (isNaN(km) || km <= 0 || km > 60) { x.textContent = 'Ingresa los km (ej. 3,2)'; return; } if (!s || s < 60 || s > 36000) { x.textContent = 'Revisa el tiempo (ej. 25:30)'; return; } if (!e) { x.textContent = 'Elige el esfuerzo de 1 a 10'; return; }
    km = Math.round(km * 100) / 100; TM = {};
    var r = { id: Date.now(), d: d, t: k, km: km, s: s, esf: e, dt: dt, dr: dr, g: S.gday[d] || '', kc: Math.round(0.9 * lastW() * km) };
    r.kp = kpFor(d, k); S.runs.push(r); S.runs.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : a.id - b.id; }); TM = {};
    tmpDel(); save(); cerrar(); U.msg = 'Corrida guardada: ' + nm(km) + ' km en ' + fmtS(s) + ' (' + pace(r) + ').'; U.dir = ''; draw();
  }
  var dscT = 0;
  function descartar() { var b = $('xd'); if (!dscT) { dscT = 1; if (b) { b.textContent = '¿Seguro? Se pierde. Toca otra vez'; b.style.borderColor = 'var(--text-danger)'; } setTimeout(function () { dscT = 0; var q = $('xd'); if (q) { q.textContent = 'Descartar corrida'; q.style.borderColor = ''; } }, 3500); return; } dscT = 0; tmpDel(); cerrar(); }
  function cerrar() { limpiar(); R = null; if (el) { el.remove(); el = null; } var l = $('crl'); if (l) l.remove(); }

  function nativePos(lat, lon, acc, t) { onPos({ coords: { latitude: lat, longitude: lon, accuracy: acc }, timestamp: t }); }
  root.CR = {
    nativePos: nativePos, nativeTick: function () { tick(); },
    nativeGpsError: function () { if (R) { R.gps = 'no'; R.gpsMsg = 'GPS apagado o sin permiso de ubicación'; } },
    abrir: function () {
      Z = cargar(); var p = planDef(); if (p) { Z.tipo = p.k; if (p.k == 'I') { Z.med = 'no'; } else { Z.med = 'km'; Z.meta = p.km; } } else if (Z.tipo == 'I' && Z.med == 'no') { Z.med = 'min'; Z.meta = 30; }
      if (N) try { N.permisos(); } catch (e) { }
      pSetup();
    },
    set: function (k, v) { Z[k] = v; if (k == 'tipo') { if (v == 'I') { Z.med = 'no'; } else if (Z.med == 'no') { Z.med = 'km'; Z.meta = 3; } } if (k == 'med' && v != 'no') { Z.meta = v == 'km' ? (Z.meta > 0 && Z.meta <= 60 ? Z.meta : 3) : 30; if (v == 'min' && Z.meta < 10) Z.meta = 30; if (v == 'km' && Z.meta > 42) Z.meta = 5; } guardarCfg(); pSetup(); },
    num: function (id) { var e = $(id), n = num(e.value); if (isNaN(n) || n <= 0) { e.value = nm({ zr: Z.run, zw: Z.walk, zm: Z.meta }[id]); return; } if (id == 'zr') Z.run = n; else if (id == 'zw') Z.walk = n; else Z.meta = n; guardarCfg(); },
    abre: function (k) { ABR[k] = !ABR[k]; pSetup(); },
    probar: probar, empezar: empezar, pausa: pausa, terminar: terminar, bloquear: bloquear, guardar: guardar, descartar: descartar, cerrar: cerrar,
    recuperar: function () { var t = tmpGet(); if (t) pResumen(t); },
    descartarTmp: function () { tmpDel(); pSetup(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
