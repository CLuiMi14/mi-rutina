/* Elongaciones: lista rutinaria y grupos (movilidad 40/50+ y deportes). Orientativo, no diagnostica. */
(function(root){
/* id: [nombre, lámina, series, tiempo, zona de lesión asociada, cómo hacerlo] */
var E={
pan:["Pantorrilla","kine_estiramiento_de_pantorrilla",2,"30 seg/lado","A","Manos en la pared, pierna de atrás estirada con el talón apoyado. Inclínate hasta sentir tensión en la pantorrilla."],
isq:["Isquiotibiales","kine_estiramiento_de_isquiotibiales",2,"30 seg/lado","","Tumbado, sube la pierna y sujétala con las manos o una toalla. Estira suave, sin despegar la espalda del piso."],
cua:["Cuádriceps de pie","elo_cuadriceps_de_pie",2,"30 seg/lado","K","Apóyate en la pared. Toma el tobillo por detrás y lleva el talón al glúteo, con las rodillas juntas y la espalda recta."],
fle:["Flexores de cadera","kine_estiramiento_de_flexores_de_cadera",2,"30 seg/lado","H","Rodilla de atrás apoyada en algo blando. Lleva la cadera adelante con la espalda recta hasta sentir tensión."],
hom:["Hombro cruzado","kine_estiramiento_posterior_cruzado",2,"30 seg/lado","S","Cruza un brazo estirado por delante del pecho. Con la otra mano toma el codo y tíralo suave hacia ti."],
cue:["Cuello","kine_estiramiento_de_trapecio_superior",2,"30 seg/lado","N","Inclina la cabeza hacia un lado y apoya suave la mano en ella. No tires: el peso de la mano basta."],
gat:["Gato-camello","elo_gato_camello",2,"10 veces","","En cuatro apoyos, redondea la espalda y luego húndela mirando adelante. Lento, siguiendo la respiración."],
lib:["Libro abierto","kine_movilidad_toracica_libro_abierto",2,"8/lado","","De lado con las rodillas dobladas. Abre el brazo de arriba hacia atrás, síguelo con la mirada y vuelve."],
pec:["Pecho en marco de puerta","elo_pecho_en_marco",2,"30 seg","S","Antebrazos en el marco, codos a la altura de los hombros. Da un paso y lleva el pecho adelante, sin arquear la cintura."],
inc:["Inclinación lateral","elo_inclinacion_lateral",2,"30 seg/lado","","Una mano en la cadera y el otro brazo arriba. Inclínate hacia el lado de la mano apoyada, sin girar el cuerpo."],
glu:["Glúteo en 4","elo_gluteo_en_4",2,"30 seg/lado","H","Boca arriba, cruza un tobillo sobre la otra rodilla. Toma el muslo de abajo y acércalo al pecho."],
rod:["Rodilla al pecho","elo_rodilla_al_pecho",2,"30 seg/lado","","Boca arriba, abraza una rodilla y acércala al pecho. La otra pierna queda estirada.","No la hagas si tienes osteoporosis."],
dur:["Estiramiento del durmiente","elo_durmiente",2,"30 seg/lado","S","Acuéstate sobre un hombro, con ese codo adelante en 90°. Con la otra mano empuja suave el antebrazo hacia los pies."],
ant:["Antebrazo","kine_estiramiento_de_flexores_y_extensores",2,"30 seg/lado","E","Estira un brazo. Serie 1: dedos arriba, tíralos hacia ti con la otra mano. Serie 2: dedos abajo, tíralos hacia ti."],
tri:["Tríceps","elo_triceps_sobre_la_cabeza",2,"30 seg/lado","S","Lleva una mano detrás de la cabeza con el codo arriba. Con la otra mano empuja el codo suavemente."],
nin:["Postura del niño","elo_postura_del_nino",2,"30 seg","K","Siéntate sobre los talones, baja el pecho y estira los brazos adelante. Relaja la espalda."],
adu:["Aductores (mariposa)","elo_aductores_mariposa",3,"20 seg","H","Sentado, junta las plantas de los pies. Baja las rodillas suave, sin rebotar, con la espalda recta."]};
/* id: [nombre, lista, fuentes] */
var G={
rut:["Rutinarias",["pan","isq","cua","fle","hom","cue"],"Mayo Clinic, ACSM y Harvard Health"],
mov:["Movilidad 40/50+",["gat","lib","pec","inc","glu","rod"],"selección propia; indicaciones de Mayo Clinic, NHS y ACSM"],
ten:["Tenis",["dur","hom","ant","tri","fle","pan"],"Complete Conditioning for Tennis (Human Kinetics) y Medibank"],
vol:["Vóleibol",["dur","pec","fle","cua","pan","nin"],"USA Volleyball"],
fut:["Fútbol",["pan","cua","isq","adu","fle"],"programa PEP, UC Davis Health"],
bas:["Básquetbol",["isq","cua","pan","glu","hom","tri"],"ATI Physical Therapy"],
pad:["Pádel",["pan","adu","cua","isq","ant","lib"],"selección propia según sus lesiones frecuentes (Quirónsalud)"]};
var BT=["mov","ten","vol","fut","bas","pad"];
/* cronómetro: segundos por paso (0 = se cuenta por repeticiones) y pasos = series × lados */
function seg(id){var m=/^(\d+) seg/.exec(E[id][3]);return m?+m[1]:0}
function lados(id){return /lado/.test(E[id][3])?2:1}
function pasos(id){return E[id][2]*lados(id)}
function paso(id,n){var l=lados(id);return "serie "+Math.ceil(n/l)+" de "+E[id][2]+(l==2?", "+(n%2?"primer":"segundo")+" lado":"")}
if(typeof module!=="undefined"&&module.exports)module.exports={E:E,G:G,BT:BT,seg:seg,pasos:pasos,paso:paso};
if(!root.document)return;
function hecho(id){return ((S.eo||{})[TD]||[]).indexOf(id)>=0}
function lista(g){return G[g][1]}
function hoyN(g){return lista(g).filter(hecho).length}
function lesion(z){return z?(S.les||[]).filter(function(l){return !l.x&&l.z==z&&l.p>=2}).sort(function(a,b){return b.p-a.p})[0]:null}
function aviso(e){var l=lesion(e[4]);if(!l)return "";var z={S:"Hombro",E:"Codo",W:"Muñeca",N:"Cuello",H:"Cadera",K:"Rodilla",A:"Tobillo"}[l.z];return l.p>=7?z+" con dolor "+l.p+"/10: hoy sáltala.":z+" con dolor "+l.p+"/10: suave y sin dolor."}
function fila(id,g){var e=E[id],ck=hecho(id),a=aviso(e),tx='<span style="display:block;text-align:center;line-height:1.1;"><span style="display:block;font-size:15px;font-weight:600;">'+esc(e[3])+'</span><span style="display:block;font-size:13px;font-weight:400;color:var(--text-secondary);">'+e[2]+' ser.</span></span>';
return '<div class="rw" style="grid-template-columns:22px minmax(0,1fr) auto;'+(ck?'background:var(--bg-success);':'')+'"><input type="checkbox" '+(ck?'checked ':'')+'onchange="ELO.tk(\''+id+'\')" aria-label="Hecho: '+esc(e[0])+'" style="width:22px;height:22px;margin:0;accent-color:var(--ac);"><div style="min-width:0;"><button class="nmb" onclick="ELO.ver(\''+id+'\',\''+g+'\')" style="text-align:left;'+(ck?'text-decoration:line-through;':'')+'">'+esc(e[0])+'</button>'+(a?'<div style="font-size:12px;color:var(--text-warning);background:var(--bg-warning);border-radius:6px;padding:2px 6px;">'+esc(a)+'</div>':'')+'</div>'+(seg(id)?'<button onclick="ELO.cron(\''+id+'\')" aria-label="Iniciar cronómetro: '+esc(e[0])+'" style="height:auto;min-height:44px;padding:4px 8px;display:flex;align-items:center;gap:6px;"><span style="color:var(--ac);display:flex;font-size:18px;">'+I("clock-play")+'</span>'+tx+'</button>':'<div style="padding:4px 8px;">'+tx+'</div>')+'</div>'}
function tabla(g){return '<div style="border-top:1px solid var(--border-strong);">'+lista(g).map(function(id){return fila(id,g)}).join("")+'</div>'}
function pie(g){return '<div style="font-size:12px;color:var(--text-muted);margin-top:10px;">'+(g=="mov"?'Puedes sostener hasta 60 segundos. ':'')+'Mejor después de entrenar o jugar, con el cuerpo tibio. Tensión sí, dolor no; sin rebotes. Orientativo, no reemplaza a un kinesiólogo. Fuentes: '+esc(G[g][2])+'.</div>'}
function cab(t,g){return '<div style="display:flex;align-items:baseline;gap:8px;margin:4px 0;"><span style="font-size:18px;font-weight:500;flex:1;">'+t+'</span><span style="font-size:12px;color:var(--text-secondary);">'+hoyN(g)+'/'+lista(g).length+' hoy</span></div>'}
function vElo(){var h=hdr("Elongaciones")+cab("Rutinarias","rut")+tabla("rut");
h+='<div style="font-size:18px;font-weight:500;margin:16px 0 6px;">Según lo que necesites</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">'+BT.map(function(g){return '<button onclick="ELO.grupo(\''+g+'\')" style="min-height:60px;height:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:12px;padding:8px;"><span style="font-size:15px;font-weight:500;">'+G[g][0]+'</span><span style="font-size:12px;color:var(--text-muted);">'+hoyN(g)+'/'+lista(g).length+' hoy</span></button>'}).join("")+'</div>';
return h+pie("rut")}
function vEgr(){var g=G[U.eg]?U.eg:"mov";return hdr(G[g][0],"elo")+cab("Elongaciones",g)+tabla(g)+pie(g)}
function vEdet(){var e=E[U.ed1],de=U.edf=="rut"?"elo":"egr",u=lam(e[1]),a=aviso(e),h=hdr("Elongación",de);
h+='<div style="font-size:16px;font-weight:500;">'+esc(e[0])+'</div><div style="color:var(--text-secondary);margin-bottom:8px;">'+e[2]+' × '+esc(e[3])+'</div>';
h+='<div style="display:flex;gap:6px;margin-bottom:6px;"><button onclick="U.an=1;U.dir=\'\';draw()" class="'+(U.an?'on':'')+'" style="flex:1;height:40px;">Animado</button><button onclick="U.an=0;U.dir=\'\';draw()" class="'+(U.an?'':'on')+'" style="flex:1;height:40px;">Inicio y final</button></div>';
if(U.an)h+='<div class="sp anim" role="img" aria-label="'+esc(e[0])+': inicio y final" style="background-image:'+u+';"></div>';
else h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;"><div class="sp half" role="img" aria-label="Inicio" style="background-image:'+u+';background-position:0 0;"></div><div class="sp half" role="img" aria-label="Final" style="background-image:'+u+';background-position:100% 0;"></div></div><div style="display:grid;grid-template-columns:1fr 1fr;text-align:center;font-size:12px;color:var(--text-secondary);margin-top:2px;"><span>Inicio</span><span>Final</span></div>';
h+=modBox()+'<div style="margin-top:8px;font-size:14px;"><b style="font-weight:500;">Cómo hacerlo:</b> '+esc(e[5])+'</div>';
if(seg(U.ed1))h+='<button onclick="ELO.cron(U.ed1)" class="on" style="width:100%;height:46px;margin-top:10px;font-weight:500;">'+I("clock-play")+' Iniciar '+seg(U.ed1)+' segundos</button>';
[e[6],a].forEach(function(t){if(t)h+='<div style="font-size:13px;color:var(--text-warning);background:var(--bg-warning);border-radius:6px;padding:4px 6px;margin-top:8px;">'+esc(t)+'</div>'});
return h+'<button onclick="go(\''+de+'\')" style="width:100%;height:46px;margin-top:12px;">'+I("arrow-left")+' Volver</button><div style="font-size:12px;color:var(--text-muted);margin-top:6px;">Ilustraciones propias de Mi rutina</div>'}
root.vElo=vElo;root.vEgr=vEgr;root.vEdet=vEdet;
root.ELO={sub:function(){return hoyN("rut")+"/"+lista("rut").length+" hoy"},nom:function(){return G[U.eg]?G[U.eg][0]:"Elongaciones"},
hecho:hecho,paso:paso,cron:function(id){startT(-1,{n:"e:"+id,el:id,dn:E[id][0],s:pasos(id),t:seg(id)})},
tk:function(id){S.eo=S.eo||{};var a=(S.eo[TD]||[]).slice(),i=a.indexOf(id);if(i<0)a.push(id);else a.splice(i,1);S.eo[TD]=a;save();U.dir="";draw()},
grupo:function(g){U.eg=g;go("egr")},ver:function(id,g){U.ed1=id;U.edf=g;go("edet")}};
})(typeof window!=="undefined"?window:globalThis);
