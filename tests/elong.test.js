// Elongaciones: node tests/elong.test.js
const assert=require('assert'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),{E,G,BT,seg,pasos,paso}=require('../elong.js');
let n=0;const t=(m,f)=>{f();n++;console.log('ok -',m)};
t('17 elongaciones, 1 lista rutinaria y 6 botones de 5 o 6',()=>{assert.strictEqual(Object.keys(E).length,17);assert.strictEqual(BT.length,6);['rut',...BT].forEach(g=>assert.ok([5,6].includes(G[g][1].length),g))});
t('toda lista apunta a elongaciones existentes, sin repetir, y ninguna sobra',()=>{const u=new Set();Object.values(G).forEach(g=>{assert.strictEqual(new Set(g[1]).size,g[1].length);g[1].forEach(i=>{assert.ok(E[i],i);u.add(i)})});assert.strictEqual(u.size,17)});
t('cada una tiene lámina de Rocky y Ronda',()=>Object.values(E).forEach(e=>['rocky','ronda'].forEach(m=>assert.ok(fs.existsSync(path.join(R,'modelos',m+'_'+e[1]+'.svg')),e[1]))));
t('«Tipo actividad» ya no existe en la app',()=>{const h=fs.readFileSync(path.join(R,'index.html'),'utf8');assert.ok(!/vAct|setAct|Tipo actividad/.test(h))});
t('cronómetro: segundos, pasos y lados',()=>{assert.deepStrictEqual([seg('pan'),pasos('pan'),seg('adu'),pasos('adu'),seg('gat')],[30,4,20,3,0]);assert.strictEqual(paso('pan',2),'serie 1 de 2, segundo lado');assert.strictEqual(paso('pan',3),'serie 2 de 2, primer lado');assert.strictEqual(paso('adu',3),'serie 3 de 3')});
console.log(n+' pruebas ok');
