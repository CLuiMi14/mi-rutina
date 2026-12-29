// Láminas de Rocky y Ronda: node tests/modelos.test.js
const assert = require('assert'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(R, 'sw.js'), 'utf8');
const F = JSON.parse(/const F=(\[[\s\S]*?\]);/.exec(sw)[1]), d = fs.readdirSync(path.join(R, 'modelos'));
let n = 0; const t = (m, f) => { f(); n++; console.log('ok -', m); };
t('cada lámina existe con ambos modelos', () => {
  const b = m => d.filter(x => x.startsWith(m + '_')).map(x => x.slice(m.length + 1)).sort();
  assert.strictEqual(b('rocky').length, 124); assert.deepStrictEqual(b('rocky'), b('ronda')); assert.strictEqual(d.length, 248);
});
t('todo lo que la app guarda sin internet existe, y las 248 láminas están incluidas', () => {
  F.filter(f => f !== './').forEach(f => assert.ok(fs.existsSync(path.join(R, f)), f));
  d.forEach(f => assert.ok(F.includes('modelos/' + f), f));
});
t('no quedan referencias a las imágenes antiguas', () => { assert.ok(!/e\.id\+"\.png/.test(html)); assert.ok(!/kine_[a-z_]+\.png/.test(sw)); });
t('cada ejercicio de la rutina tiene su «Cómo hacerlo», y ninguno sobra', () => {
  const como = JSON.parse(/var COMO=(\{[\s\S]*?\});/.exec(html)[1]);
  const cat = [...html.matchAll(/[;"]([^;"|]+)\|\d+\|[^;"|]+\|\d+\|[01]\|[A-Z][\w-]+(?=[;"])/g)].map(m => m[1]);
  assert.strictEqual(new Set(cat).size, 51); assert.deepStrictEqual(Object.keys(como).sort(), [...new Set(cat)].sort());
});
console.log(n + ' pruebas ok');
