// Pruebas de correr.js (cálculos): node tests/correr.test.js
const assert = require('assert'); const L = require('../correr.js'); let n = 0; const t = (m, f) => { f(); n++; console.log('ok -', m); };
t('distancia: 0,001° de latitud ≈ 111 m', () => { const d = L.dist({ lat: -33, lon: -70 }, { lat: -32.999, lon: -70 }); assert.ok(Math.abs(d - 111.2) < 1); });
t('filtro GPS: impreciso, temblor y salto se descartan', () => {
  const a = { lat: -33, lon: -70, acc: 10, t: 0 };
  assert.deepStrictEqual(L.paso(null, a), { m: 0, usa: true });
  assert.strictEqual(L.paso(a, { lat: -33, lon: -70, acc: 50, t: 5000 }).usa, false);
  assert.strictEqual(L.paso(a, { lat: -32.99998, lon: -70, acc: 8, t: 5000 }).usa, false);
  assert.strictEqual(L.paso(a, { lat: -32.99, lon: -70, acc: 8, t: 5000 }).usa, false);
  const ok = L.paso(a, { lat: -32.9995, lon: -70, acc: 8, t: 20000 }); assert.strictEqual(ok.usa, true); assert.ok(ok.m > 50 && ok.m < 60);
});
t('intervalos 4/1: fases y ciclo', () => {
  assert.deepStrictEqual(L.fase(0, 4, 1), { f: 'correr', resta: 240000, n: 1 });
  assert.deepStrictEqual(L.fase(239999, 4, 1), { f: 'correr', resta: 1, n: 1 });
  assert.deepStrictEqual(L.fase(240000, 4, 1), { f: 'caminar', resta: 60000, n: 1 });
  assert.deepStrictEqual(L.fase(300000, 4, 1), { f: 'correr', resta: 240000, n: 2 });
  assert.strictEqual(L.fase(1000, 4, 0).cont, true); assert.strictEqual(L.fase(1000, 0, 1), null);
});
t('cruces de km cada 1 y cada 2', () => {
  assert.deepStrictEqual(L.cruces(900, 1010, 1), [1]); assert.deepStrictEqual(L.cruces(1000, 1500, 1), []);
  assert.deepStrictEqual(L.cruces(1900, 4100, 2), [2, 4]); assert.deepStrictEqual(L.cruces(0, 5000, 0), []);
});
t('formatos y frases', () => {
  assert.strictEqual(L.fmt(65), '1:05'); assert.strictEqual(L.fmt(3725), '1:02:05'); assert.strictEqual(L.ritmo(1800, 5), '6:00'); assert.strictEqual(L.ritmo(10, 0), '–');
  assert.strictEqual(L.frase(2, 750, 'ambos'), 'Kilómetro 2. Tiempo 12 minutos 30 segundos'); assert.strictEqual(L.frase(1, 3600, 'tiempo'), 'Tiempo 1 hora'); assert.strictEqual(L.frase(3, 5, 'km'), 'Kilómetro 3');
  assert.strictEqual(L.kcal(5, 100), 450); assert.ok(Math.abs(L.kmh(1000, 360) - 10) < 1e-9);
});
console.log(n + ' pruebas OK');
