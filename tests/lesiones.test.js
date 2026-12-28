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
