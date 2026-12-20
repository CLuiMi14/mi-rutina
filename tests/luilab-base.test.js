/* Pruebas de luilab-base.js (funciones puras): node tests/luilab-base.test.js */
const assert = require('assert'); const L = require('../luilab-base.js'); let n = 0; const t = (m, f) => { f(); n++; console.log('ok -', m); };
t('máscara de fecha: barras solas al escribir y al borrar', () => {
  assert.strictEqual(L.mascaraFecha('01', true), '01/'); assert.strictEqual(L.mascaraFecha('01', false), '01');
  assert.strictEqual(L.mascaraFecha('0112', true), '01/12/'); assert.strictEqual(L.mascaraFecha('01122026', true), '01/12/2026');
  assert.strictEqual(L.mascaraFecha('01/12/20269', true), '01/12/2026'); assert.strictEqual(L.mascaraFecha('01/1', false), '01/1');
});
t('fecha: exige 8 dígitos y que exista', () => {
  assert.deepStrictEqual(L.fechaDeTexto('01/12/2026'), { ok: true, iso: '2026-12-01' });
  assert.strictEqual(L.fechaDeTexto('1/12/26').error, 'incompleta');
  assert.strictEqual(L.fechaDeTexto('31/02/2026').error, 'noexiste'); assert.ok(/febrero tiene 28/.test(L.fechaDeTexto('31/02/2026').msg));
  assert.ok(L.fechaDeTexto('29/02/2028').ok); assert.strictEqual(L.fechaDeTexto('29/02/2027').error, 'noexiste');
  assert.strictEqual(L.fechaDeTexto('01/13/2026').error, 'noexiste'); assert.strictEqual(L.fechaDeTexto('01/01/1850').error, 'rango');
  assert.strictEqual(L.fechaDeTexto('01/01/2026', '2026-02-01').error, 'rango'); assert.strictEqual(L.fechaDeTexto('').error, 'vacia');
  assert.strictEqual(L.isoATexto('2026-12-01'), '01/12/2026'); assert.strictEqual(L.isoATexto('x'), '');
});
t('hora 24 h: dos puntos solos y validación', () => {
  assert.strictEqual(L.mascaraHora('23', true), '23:'); assert.strictEqual(L.mascaraHora('2330', true), '23:30'); assert.strictEqual(L.mascaraHora('23', false), '23');
  assert.deepStrictEqual(L.horaDeTexto('23:30'), { ok: true, hora: '23:30' }); assert.strictEqual(L.horaDeTexto('25:00').error, 'noexiste');
  assert.strictEqual(L.horaDeTexto('23:60').error, 'noexiste'); assert.strictEqual(L.horaDeTexto('7:3').error, 'incompleta'); assert.ok(L.horaDeTexto('00:00').ok);
});
t('reloj: anillos de afuera (1-12) y de adentro (13-00)', () => {
  assert.strictEqual(L.horaDeAngulo(0, false), 12); assert.strictEqual(L.horaDeAngulo(0, true), 0);
  assert.strictEqual(L.horaDeAngulo(330, true), 23); assert.strictEqual(L.horaDeAngulo(330, false), 11);
  assert.strictEqual(L.horaDeAngulo(90, true), 15); assert.strictEqual(L.horaDeAngulo(-30, false), 11);
  assert.strictEqual(L.minutoDeAngulo(180), 30); assert.strictEqual(L.minutoDeAngulo(222), 37); assert.strictEqual(L.minutoDeAngulo(359), 0);
});
t('números a la chilena (hasta 2 decimales)', () => {
  assert.strictEqual(L.num('1.240,5'), 1240.5); assert.strictEqual(L.num('12,50'), 12.5); assert.strictEqual(L.num('12.5'), 12.5); assert.strictEqual(L.num('1.240'), 1240);
  assert.ok(isNaN(L.num('abc'))); assert.ok(isNaN(L.num('')));
  assert.strictEqual(L.fmt(1240.5), '1.240,5'); assert.strictEqual(L.fmt(12.5, 2, true), '12,50'); assert.strictEqual(L.fmt(1234567), '1.234.567'); assert.strictEqual(L.fmt(-3.456, 2), '-3,46'); assert.strictEqual(L.fmt(103.6, 1), '103,6');
});
t('PIN: 4 a 8 números y espera creciente', () => {
  assert.ok(L.pinValido('1234') && L.pinValido('12345678')); assert.ok(!L.pinValido('123') && !L.pinValido('123456789') && !L.pinValido('12a4'));
  assert.strictEqual(L.esperaPin(4), 0); assert.strictEqual(L.esperaPin(5), 30); assert.strictEqual(L.esperaPin(6), 60); assert.strictEqual(L.esperaPin(20), 3600);
});
console.log(n + ' pruebas OK');
