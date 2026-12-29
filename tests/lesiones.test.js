// Pruebas de lesiones.js (reglas): node tests/lesiones.test.js
const assert = require('assert'); const L = require('../lesiones.js'); let n = 0; const t = (m, f) => { f(); n++; console.log('ok -', m); };
const sh = p => [{ z: 'S', l: 'D', p, f: '2026-12-07', h: [] }];
t('hombro 4/10: press militar bloqueado, press de pecho baja carga, curl libre', () => {
  assert.strictEqual(L.nivel('Press militar sentado', sh(4)).n, 'red');
  assert.strictEqual(L.nivel('Press de pecho con mancuernas', sh(4)).n, 'yellow');
  assert.strictEqual(L.nivel('Curl de bíceps alterno', sh(4)).n, 'green');
});
t('dolor 0 no restringe nada; dolor 2-3 solo baja carga lo riesgoso', () => {
  assert.strictEqual(L.nivel('Press militar sentado', sh(0)).n, 'green');
  assert.strictEqual(L.nivel('Press militar sentado', sh(3)).n, 'yellow');
});
t('dolor 7+: también bloquea riesgo medio y avisa al médico', () => {
  assert.strictEqual(L.nivel('Press de pecho con mancuernas', sh(7)).n, 'red');
  assert.ok(L.alerta(sh(7)[0], '2026-12-28', (a, b) => 21).length > 0);
});
t('kinesiología: sin fuerza con dolor 7+, y solo L-M-V con dolor leve', () => {
  assert.ok(L.kine(sh(7), 2).every(k => k.k !== 'F'));
  assert.strictEqual(L.kine(sh(2), 2).length, 0); assert.ok(L.kine(sh(2), 1).length > 0);
});
t('todos los ejercicios de la tabla tienen reglas válidas', () => { Object.values(L.R).forEach(r => Object.entries(r.z).forEach(([z, c]) => { assert.ok(L.Z[z]); assert.ok(c === 'r' || c === 'y'); })); });
console.log(n + ' pruebas ok');
t('porcentaje de baja = dolor efectivo × 10 (tope 60, mínimo 10)', () => { assert.strictEqual(L.pct(3), 30); assert.strictEqual(L.pct(2), 20); assert.strictEqual(L.pct(8), 60); });
t('ajuste aprendido: sube lo que subió el dolor (tope 3), igual no cambia, mejora doble baja 1', () => {
  assert.strictEqual(L.ajuste([['2026-12-28', 3, 4]]), 1); assert.strictEqual(L.ajuste([['a', 3, 3]]), 0);
  assert.strictEqual(L.ajuste([['a', 2, 6]]), 3);
  assert.strictEqual(L.ajuste([['a', 3, 4], ['b', 4, 3], ['c', 4, 3]]), 0);
});
t('regla A bloquea con el ajuste y regla B solo sube el %', () => {
  const les = [{ z: 'S', l: 'D', p: 3, f: '2026-12-07', h: [] }], adj = { 'Elevaciones laterales': 1 };
  assert.strictEqual(L.nivel('Elevaciones laterales', les, adj, 'a').n, 'red');
  const b = L.nivel('Elevaciones laterales', les, adj, 'b'); assert.strictEqual(b.n, 'yellow'); assert.strictEqual(b.pct, 40);
});
t('ejercicios por tiempo reducen los segundos', () => { assert.strictEqual(L.reducido('45 seg', 30), 32); assert.strictEqual(L.reducido('12', 30), null); });
console.log('pruebas de ajuste ok');
const fs = require('fs'), path = require('path'), M = path.join(__dirname, '..', 'modelos');
t('kinesiología: 10 ejercicios por zona, al menos 5 con banda o palo, con instrucción y lámina', () => {
  L.ZK.forEach(z => { const k = L.top(z, 3); assert.strictEqual(k.length, 10, z); assert.strictEqual(new Set(k.map(x => x.id)).size, 10);
    assert.ok(k.filter(x => x.e).length >= 5, z);
    k.forEach(x => { assert.ok(x.ins && x.s && x.r && x.t && x.r.length <= 14 && x.n.length <= 40 || x.id.length === 2, x.id); ['rocky', 'ronda'].forEach(m => assert.ok(fs.existsSync(path.join(M, m + '_' + x.img + '.svg')), x.img)); }); });
});
t('kinesiología: con dolor 7 se ocultan los de fuerza; dos lesiones de la misma zona se muestran una vez', () => {
  L.ZK.forEach(z => assert.ok(L.top(z, 7).every(k => k.k !== 'F')));
  const r = L.zonas([{ z: 'S', l: 'D', p: 3 }, { z: 'S', l: 'I', p: 5 }, { z: 'K', l: 'D', p: 1 }]); assert.deepStrictEqual(r.map(o => [o.z, o.p]), [['S', 5], ['K', 1]]);
});
console.log(n + ' pruebas ok');
