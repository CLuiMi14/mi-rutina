/* Lesiones: bloquea o baja la carga de ejercicios según las lesiones declaradas y suma ejercicios kinesiológicos a la rutina.
   Orientativo: no diagnostica ni reemplaza a un médico o kinesiólogo. Bases: guía clínica JOSPT 2025 (tendinopatía del manguito rotador)
   y modelo de monitoreo del dolor de Silbernagel 2007 (hasta 5/10 al ejercitar, que baje al día siguiente). */
(function(root){
var Z={S:"Hombro",E:"Codo",W:"Muñeca",N:"Cuello",H:"Cadera",K:"Rodilla",A:"Tobillo"},ZK=["S","E","W","N","H","K","A"];
/* r = riesgo alto, y = riesgo medio, por zona. Formato: nombre|zona:nivel,...|reemplazo */
var T="Press de pecho con mancuernas|S:y,E:y,W:y|Press de pecho en máquina;Jalón al pecho en polea|S:y,E:y,N:y|Jalón con agarre neutro, sin pasar la nuca;Press militar sentado|S:r,N:y|Rotación externa en polea;Remo sentado en polea baja|S:y,E:y,W:y|Remo con apoyo de pecho;Elevaciones laterales|S:r|Face pull liviano;Curl de bíceps alterno|E:y,W:y|Curl martillo liviano;Tríceps en polea con cuerda|E:r,W:y|Tríceps con banda, rango corto;Plancha frontal|S:r,W:r,E:y|Dead bug;Prensa de piernas inclinada|K:y,H:y|Prensa con rango corto;Sentadilla copa a banco|K:r,H:y,A:y|Sentadilla a caja alta;Peso muerto rumano|H:y,K:y,N:y,W:y|Puente de glúteo con carga;Curl femoral sentado|K:y|Puente de glúteo;Hip thrust con mancuerna|H:y|Puente de glúteo sin carga;Elevación de talones sentado|A:y|;Remo con mancuerna a una mano|S:y,W:y|Remo con apoyo de pecho;Press inclinado 30°|S:r,W:y|Press de pecho en máquina;Face pull en polea alta|S:y,N:y|Rotación externa en polea;Aperturas posteriores en máquina|S:y|Aperturas con rango corto;Curl martillo|E:y,W:y|;Tríceps sobre la cabeza|E:r,S:r|Tríceps en polea con cuerda;Plancha lateral|S:r,W:r,E:y|Dead bug;Dead bug||;Aperturas en banco plano|S:r|Press de pecho en máquina;Press de pecho en máquina|S:y,E:y,W:y|;Fondos asistidos|S:r,E:r,W:y|Tríceps en polea con cuerda;Press Arnold|S:r,N:y|Rotación externa en polea;Flexiones de brazos|S:r,W:r,E:y|Press de pecho en máquina;Crunch en polea|N:y|Elevación de cadera tumbado;Zancada caminando|K:r,H:y,A:y|Step-up con mancuernas bajo;Step-up con mancuernas|K:y,H:y,A:y|Prensa de piernas, rango corto;Extensión de cuádriceps|K:r|Isométrico de cuádriceps;Abducción de cadera|H:y|;Elevación de talones de pie|A:r,K:y|Elevación de talones sentado;Pullover con mancuerna|S:r|Jalón con agarre neutro;Encogimientos de hombros|N:y,S:y|Retracción escapular sin carga;Curl predicador|E:r,S:y|Curl martillo liviano;Rotación externa en polea|S:y|;Press Pallof en polea|S:y|Pallof isométrico con codos pegados;Elevación de cadera tumbado||;Zancada hacia atrás con mancuernas|K:y,H:y,A:y|Step-up con mancuernas bajo;Curl femoral tumbado en máquina|K:y|Puente de glúteo;Flexiones con plus|S:r,W:r,E:y|Press de pecho en máquina;Sentadilla búlgara|K:r,H:y,A:r|Sentadilla a caja alta;Press de hombro unilateral|S:r,N:y|Rotación externa en polea;Zancada lateral|H:r,K:y,A:y|Abducción de cadera;Peso muerto a una pierna|A:r,H:y,K:y|Puente de glúteo;Farmer walk|S:y,W:y,N:y|Caminata con carga liviana;Remo renegado|S:r,W:r,E:y,K:y|Remo con apoyo de pecho;Woodchop en polea|S:y,H:y|Press Pallof en polea;Curl de muñeca|W:r,E:y|Apretar pelota blanda;Aductor en máquina|H:r|Isométrico de aductores";
var R={};T.split(";").forEach(function(l){var p=l.split("|"),m={};(p[1]||"").split(",").forEach(function(q){if(q){var a=q.split(":");m[a[0]]=a[1]}});R[p[0]]={z:m,rep:p[2]||""}});
/* Ejercicios kinesiológicos: id, nombre, series, repeticiones, descanso (s), tipo (M movilidad, E estiramiento, F fuerza) */
var K={S:"Péndulo de hombro|2|30 seg|20|M;Rotación externa isométrica con codo pegado|3|20 seg|30|F;Movilidad torácica «libro abierto»|2|8/lado|20|M;Retracción escapular|3|12|30|F;Estiramiento posterior cruzado|2|30 seg|20|E;Rotación externa en polea liviana|2|15|30|F",
E:"Extensión de muñeca excéntrica, mancuerna liviana|3|15|30|F;Estiramiento de extensores del antebrazo|3|30 seg|20|E;Isométrico de agarre con pelota|4|30 seg|30|F;Pronación y supinación con peso liviano|2|15|20|M",
W:"Círculos de muñeca|2|10|20|M;Estiramiento de flexores y extensores|2|30 seg|20|E;Apretar pelota blanda|3|10|30|F;Desviación radial y cubital liviana|2|15|30|F",
N:"Inclinación lateral suave|2|20 seg/lado|20|E;Retracción de mentón|3|10|30|F;Estiramiento de trapecio superior|2|30 seg|20|E;Isométrico cervical con la mano|3|10 seg|30|F",
H:"Rotación de cadera tumbado|2|10/lado|20|M;Puente de glúteo|3|12|30|F;Almeja con banda|3|15/lado|30|F;Estiramiento de flexores de cadera|2|30 seg|20|E",
K:"Isométrico de cuádriceps|4|30 seg|30|F;Elevación de pierna recta|3|12|30|F;Puente de glúteo|3|12|30|F;Estiramiento de isquiotibiales|2|30 seg|20|E;Sentadilla a caja alta sin dolor|3|10|45|F",
A:"Círculos de tobillo|2|15|20|M;Alfabeto con el pie|2|1 vuelta|20|M;Equilibrio a una pierna|3|30 seg|30|F;Elevación de talones sentado|3|15|30|F;Estiramiento de pantorrilla|2|30 seg|20|E"};
var INS={"Péndulo de hombro":"Apoya una mano en la mesa e inclínate. Deja el brazo colgar relajado y muévelo en pequeños balanceos, sin forzar.",
"Rotación externa isométrica con codo pegado":"Mira la imagen desde arriba. De pie junto a una pared, codo pegado al costado con una toalla enrollada y doblado a 90°, antebrazo hacia adelante. Apoya el dorso de la mano en la pared y empuja hacia afuera sin que el brazo se mueva. Mantén 20 segundos, sin pasar de 5/10.",
"Movilidad torácica «libro abierto»":"De lado con rodillas dobladas. Abre el brazo de arriba hacia atrás siguiendo la mano con la mirada, y vuelve.",
"Retracción escapular":"De pie, lleva los codos hacia atrás juntando las paletas, sin subir los hombros. Mantén 2 segundos.",
"Estiramiento posterior cruzado":"De pie. Cruza un brazo estirado por delante del pecho hacia el lado contrario. Con la otra mano, sujeta ese brazo por el codo y tíralo suave hacia tu pecho. Debes sentir tensión atrás del hombro. Mantén 30 segundos y cambia de brazo. Con el hombro lesionado, hazlo solo si no duele.",
"Rotación externa en polea liviana":"Codo pegado a 90°, polea baja con poco peso. Gira el antebrazo hacia afuera lento y vuelve en 3 segundos.",
"Extensión de muñeca excéntrica, mancuerna liviana":"Antebrazo apoyado en el muslo, palma abajo. Sube la muñeca con la otra mano y bájala solo, en 4 segundos.",
"Estiramiento de extensores del antebrazo":"Brazo estirado, palma abajo. Con la otra mano lleva los dedos hacia abajo hasta sentir tensión suave.",
"Isométrico de agarre con pelota":"Aprieta una pelota blanda al 50% de tu fuerza y mantén. Respira normal y suelta lento.",
"Pronación y supinación con peso liviano":"Codo pegado al costado, doblado a 90°, antebrazo hacia adelante. Empieza con la palma hacia arriba (como sosteniendo una sopa) y gira el antebrazo hasta dejar la palma hacia abajo. Vuelve lento. Usa un peso muy liviano o ninguno.",
"Círculos de muñeca":"Antebrazo apoyado, mano libre. Dibuja círculos amplios y suaves, 10 en cada sentido.",
"Estiramiento de flexores y extensores":"Estira un brazo hacia adelante. 1) Con la palma mirando hacia adelante y los dedos hacia arriba (como una señal de alto), tira los dedos hacia tu cuerpo con la otra mano. 2) Luego deja los dedos hacia abajo, con la palma mirándote a ti, y tira los dedos hacia tu cuerpo. 30 segundos cada uno, sin dolor.",
"Apretar pelota blanda":"Aprieta la pelota con la mano y suelta lento. Sin dolor en la muñeca.",
"Desviación radial y cubital liviana":"Antebrazo apoyado, mancuerna liviana en posición de martillo. Sube y baja la mano hacia el pulgar y hacia el meñique.",
"Inclinación lateral suave":"De pie, inclina la oreja hacia el hombro sin subirlo. Mantén 20 segundos y cambia de lado.",
"Retracción de mentón":"Mirando al frente, lleva el mentón hacia atrás como haciendo doble mentón. Mantén 3 segundos.",
"Estiramiento de trapecio superior":"Inclina la cabeza y apoya suave la mano en ella. No tires: el peso de la mano basta.",
"Isométrico cervical con la mano":"Empuja la frente contra la mano sin que la cabeza se mueva. Mantén 10 segundos, suave.",
"Rotación de cadera tumbado":"Tumbado, rodilla flexionada. Gira la cadera hacia adentro y hacia afuera moviendo el pie, sin dolor.",
"Puente de glúteo":"Tumbado, pies apoyados. Sube la cadera apretando glúteos hasta formar una línea. Baja lento.",
"Almeja con banda":"De lado, rodillas dobladas con banda. Abre la rodilla de arriba sin girar la pelvis y baja lento.",
"Estiramiento de flexores de cadera":"Rodilla de atrás apoyada. Lleva la cadera hacia adelante con la espalda recta hasta sentir tensión.",
"Isométrico de cuádriceps":"Sentado con la pierna estirada y una toalla bajo la rodilla. Aprieta el muslo y mantén 30 segundos.",
"Elevación de pierna recta":"Tumbado, una rodilla doblada. Con el cuádriceps tenso, sube la otra pierna estirada hasta la altura del muslo.",
"Estiramiento de isquiotibiales":"Tumbado, sube la pierna y sujétala con las manos o una toalla. Estira suave sin doblar la espalda.",
"Sentadilla a caja alta sin dolor":"Siéntate hacia atrás en una caja alta y levántate. Rodillas alineadas con los pies, solo hasta donde no duela.",
"Círculos de tobillo":"Sentado con la pierna estirada. Dibuja círculos grandes con el pie, 15 en cada sentido.",
"Alfabeto con el pie":"Con la pierna estirada, dibuja las letras del abecedario en el aire moviendo solo el tobillo.",
"Equilibrio a una pierna":"Apoya un pie y levanta el otro. Mantén 30 segundos con la vista al frente; usa una pared si lo necesitas.",
"Elevación de talones sentado":"Sentado, pies firmes. Sube los talones lento, aguanta 1 segundo y baja en 3 segundos.",
"Estiramiento de pantorrilla":"Manos en la pared, pierna de atrás estirada con el talón apoyado. Inclínate hasta sentir tensión en la pantorrilla."};
/* Lista completa «Kinesiología»: ejercicios nuevos con banda (B) o palo (P). id|nombre|series|repeticiones|descanso|tipo|elemento|instrucción.
   Fuentes: programas AAOS de hombro, codo, cadera, rodilla y tobillo; hojas NHS de muñeca (Queen Victoria, UHCW, Chelsea & Westminster)
   y de cuello (Cheshire & Merseyside, King's College Hospital); banda para cuello del Centro danés de Ambiente Laboral. */
var KN=[
"S7|Rotación externa con banda|3|10|30|F|B|Banda fija a la altura del codo, al lado contrario. Codo pegado con una toalla y doblado a 90°. Lleva la mano hacia afuera y vuelve lento.",
"S8|Rotación interna con banda|3|10|30|F|B|Banda fija a la altura del codo, del lado que trabajas. Codo pegado y doblado a 90°. Lleva la mano hacia tu abdomen y vuelve lento.",
"S9|Remo de pie con banda|3|10|30|F|B|Banda fija al frente. Tira llevando los codos hacia atrás y junta las paletas, sin subir los hombros. Vuelve lento.",
"S10|Rotación externa con palo|4|30 seg|30|E|P|Toma el palo con ambas manos, codos pegados y a 90°. Con la mano sana empuja el palo para llevar la otra hacia afuera. Mantén 30 segundos, sin dolor.",
"S11|Rotación interna con palo|4|30 seg|30|E|P|Toma el palo por detrás de la espalda con ambas manos. Con la mano sana tira hacia el lado, suave, sin inclinarte. Mantén 30 segundos.",
"E5|Flexión de muñeca con banda|3|10|30|F|B|Sentado, antebrazo apoyado y palma arriba. Pisa la banda. Sube la mano, aguanta 3 segundos y baja lento, sin mover el antebrazo.",
"E6|Extensión de muñeca con banda|3|10|30|F|B|Sentado, antebrazo apoyado y palma abajo. Pisa la banda. Sube la mano, aguanta 3 segundos y baja lento, sin mover el antebrazo.",
"E7|Palma hacia arriba con banda|3|10|30|F|B|Codo pegado a 90°, palma abajo y banda enrollada en la mano. La otra mano sujeta la banda. Gira hasta dejar la palma arriba y vuelve lento.",
"E8|Palma hacia abajo con banda|3|10|30|F|B|Banda fija al costado, por ejemplo en una manilla firme. Codo pegado a 90°, palma arriba. Gira hasta dejar la palma abajo y vuelve lento.",
"E9|Giro de antebrazo con palo|3|10|30|F|P|Codo pegado a 90°. Toma el palo por un extremo. Gira lento de palma abajo a palma arriba. Para que cueste menos, toma el palo más al centro.",
"E10|Abrir los dedos con elástico|3|10|20|F|B|Pon un elástico alrededor de los cinco dedos. Ábrelos contra el elástico y ciérralos lento. La muñeca queda recta.",
"W5|Desviación lateral con banda|3|10|30|F|B|Sentado, antebrazo apoyado y pulgar arriba. Pisa la banda. Sube la mano hacia el pulgar y baja lento, sin mover el antebrazo.",
"N5|Remo con banda y mentón adentro|3|10|30|F|B|Banda fija al frente. Mete el mentón como haciendo doble mentón. Tira con los codos hacia atrás, aguanta 3 segundos y vuelve lento.",
"N6|Y con banda y mentón adentro|3|5|45|F|B|Banda fija al frente. Con el mentón adentro, sube los brazos estirados formando una Y. Aguanta 2 segundos y baja lento, sin encoger los hombros.",
"N7|W con banda y mentón adentro|3|5|45|F|B|Banda fija al frente. Con el mentón adentro, abre los brazos con los codos doblados formando una W. Aguanta 2 segundos y vuelve lento.",
"N8|Separar banda al frente|3|10|30|F|B|Brazos estirados al frente con la banda entre las manos. Sepárala juntando las paletas y vuelve lento. Hombros abajo.",
"N9|Elevación de brazos con banda|3|10|30|F|B|Pisa el centro de la banda y toma un extremo en cada mano. Sube los brazos hacia los lados solo hasta la altura del hombro y baja lento.",
"N10|Isométrico lateral del cuello|3|10 seg/lado|20|F||Apoya la palma sobre la oreja. Empuja la cabeza contra la mano sin que se mueva. Mantén 10 segundos, suave, y cambia de lado.",
"H5|Abducción de pie con banda|3|10/lado|30|F|B|Banda en los tobillos. Abre una pierna hacia el lado sin inclinar el tronco y vuelve lento. Apóyate en una silla si lo necesitas.",
"H6|Extensión de cadera con banda|3|10/lado|30|F|B|Banda en los tobillos. Lleva una pierna estirada hacia atrás apretando el glúteo, sin arquear la espalda. Vuelve lento.",
"H7|Aducción con banda|3|10/lado|30|F|B|Banda fija al costado, a la altura del tobillo. Lleva la pierna hacia adentro, por delante de la otra, y vuelve lento.",
"H8|Caminata lateral con banda|3|10/lado|45|F|B|Banda en los tobillos y rodillas algo dobladas. Da pasos cortos hacia el lado sin juntar los pies ni perder tensión.",
"H9|Puente de glúteo con banda|3|10|30|F|B|Tumbado, banda sobre las rodillas. Sube la cadera empujando las rodillas hacia afuera. Aguanta 2 segundos y baja lento.",
"H10|Bisagra de cadera con palo|3|10|30|M|P|Palo pegado a la espalda: toca cabeza, espalda y cola. Lleva la cadera hacia atrás sin que el palo se despegue y vuelve.",
"K6|Extensión final de rodilla con banda|3|10/lado|30|F|B|Banda fija al frente, por detrás de la rodilla. Parte con la rodilla algo doblada y estírala apretando el muslo. Aguanta 3 segundos.",
"K7|Prensa con banda|3|10/lado|30|F|B|Tumbado, banda en la planta del pie y un extremo en cada mano. Estira la pierna empujando la banda y vuelve lento.",
"K8|Curl femoral con banda|3|10/lado|30|F|B|De pie, banda fija al frente y al tobillo. Dobla la rodilla llevando el talón hacia atrás, sin mover el muslo. Vuelve lento.",
"K9|Sentadilla apoyada en palo|3|10|45|F|P|Toma el palo con ambas manos, firme en el piso. Baja llevando la cadera atrás, solo hasta donde no duela. El palo ayuda al equilibrio.",
"A6|Pie hacia arriba con banda|3|10|30|F|B|Sentado, pierna estirada y banda fija al frente, sobre el empeine. Trae la punta del pie hacia ti y vuelve lento.",
"A7|Pie hacia abajo con banda|3|10|30|F|B|Sentado, banda en la planta del pie y extremos en las manos. Empuja la punta hacia adelante y vuelve lento.",
"A8|Pie hacia afuera con banda|3|10|30|F|B|Sentado, banda alrededor de ambos pies. Lleva la punta hacia afuera sin girar la rodilla y vuelve lento.",
"A9|Pie hacia adentro con banda|3|10|30|F|B|Sentado, banda fija al costado y al pie. Lleva la punta hacia adentro sin girar la rodilla y vuelve lento.",
"A10|Equilibrio apoyado en palo|3|30 seg/lado|30|F|P|Apoya el palo en el piso con la mano contraria. Levanta un pie y mantén 30 segundos. Usa el palo lo menos posible."];
/* Los 10 por zona, en orden: primero con banda o palo */
var TOP={S:"S7,S8,S9,S10,S11,S1,S2,S4,S3,S5",E:"E5,E6,E7,E8,E9,E10,E1,E2,E3,E4",W:"E5,E6,E7,E8,W5,E9,E10,W2,W3,W4",N:"N5,N6,N7,N8,N9,N10,N2,N4,N1,N3",H:"H5,H6,H7,H8,H9,H10,H3,H1,H2,H4",K:"K6,K7,K8,H8,K9,K1,K2,K3,K5,K4",A:"A6,A7,A8,A9,A10,A3,A4,A1,A2,A5"};
function sl(n){return n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")}
var KX={};ZK.forEach(function(z){KX[z]=K[z].split(";").map(function(l,i){var p=l.split("|");return {id:z+(i+1),img:"kine_"+sl(p[0]),ins:INS[p[0]]||"",n:p[0],s:+p[1],r:p[2],t:+p[3],k:p[4],z:z}})});
var KA={};ZK.forEach(function(z){KX[z].forEach(function(k){k.e=/con banda/.test(k.n)?"B":"";KA[k.id]=k})});
KN.forEach(function(l){var p=l.split("|");KA[p[0]]={id:p[0],img:"kine_"+sl(p[1]),ins:p[7],n:p[1],s:+p[2],r:p[3],t:+p[4],k:p[5],e:p[6],z:p[0].charAt(0)}});
/* zonas lesionadas (una vez cada una, con el dolor más alto) y sus 10 ejercicios; con dolor 7 o más se ocultan los de fuerza */
function top(z,p){return TOP[z].split(",").map(function(i){return KA[i]}).filter(function(k){return !(p>=7&&k.k=="F")})}
function zonas(les){var m={};(les||[]).forEach(function(l){var o=m[l.z]=m[l.z]||{z:l.z,p:0,l:[]};o.p=Math.max(o.p,l.p);o.l.push(l)});return ZK.filter(function(z){return m[z]}).map(function(z){return m[z]})}
function nivel1(c,p){if(c==="r")return p>=4?"red":p>=2?"yellow":"green";if(c==="y")return p>=7?"red":p>=4?"yellow":"green";return "green"}
var RK={green:0,yellow:1,red:2};
/* nivel de un ejercicio con las lesiones activas */
function pct(pe){return Math.max(10,Math.min(60,Math.round(pe)*10))}
/* nivel de un ejercicio. adj: ajuste aprendido por ejercicio (0-3). modo "a": el ajuste también cambia el bloqueo; "b": solo sube el % de baja */
function nivel(n,les,adj,modo){var o={n:"green",why:[],det:[],rep:"",pct:0,pe:0},r=R[n];if(!r)return o;var a=(adj&&adj[n])||0;
(les||[]).forEach(function(l){var c=r.z[l.z];if(!c)return;var pe=Math.min(10,l.p+a),v=nivel1(c,modo=="b"?l.p:pe);if(v==="green")return;o.why.push(Z[l.z]+" "+lado(l)+" "+l.p+"/10"+(a?" +"+a:""));o.det.push({t:Z[l.z]+" "+lado(l),p:l.p,a:a});if(RK[v]>RK[o.n])o.n=v;if(pe>o.pe)o.pe=pe});
if(o.n!=="green"){o.rep=r.rep;o.pct=pct(o.pe)}return o}
/* ajuste aprendido: si terminas con más dolor, sube esa diferencia (tope 3); igual, no cambia; con menos dos veces seguidas, baja 1 */
function ajusta(a,ini,fin,prev){var d=fin-ini;if(d>0)return Math.min(3,a+d);if(d<0){var p=prev&&prev[prev.length-1];if(p&&p[2]<p[1])return Math.max(0,a-1)}return a}
function ajuste(h){var a=0,pr=[];(h||[]).forEach(function(x){a=ajusta(a,x[1],x[2],pr);pr.push(x)});return a}
function reducido(r,p){var m=/^(\d+)\s*seg/.exec(String(r||""));return m?Math.max(5,Math.round(+m[1]*(100-p)/100)):null}
function lado(l){return l.l=="D"?"derecho":l.l=="I"?"izquierdo":"ambos lados"}
function kine(les,dow){var out=[];(les||[]).forEach(function(l){if(l.p<4&&[1,3,5].indexOf(dow)<0)return;KX[l.z].filter(function(k){return !(l.p>=7&&k.k=="F")}).slice(0,l.p>=4?4:5).forEach(function(k){if(!out.some(function(o){return o.id==k.id}))out.push(k)})});return out}
function mezcla(a,b){var m={};b.concat(a).forEach(function(l){m[l.id]=l});return Object.keys(m).map(function(k){return m[k]})}
function alerta(l,hoy,dias){var w=[];if(l.p>=7)w.push("Dolor 7 o más en "+Z[l.z].toLowerCase()+": detén esa zona y consulta a tu médico.");
var h=l.h||[];if(h.length>=3&&h[h.length-1][1]>h[h.length-2][1]&&h[h.length-2][1]>h[h.length-3][1])w.push("El dolor de "+Z[l.z].toLowerCase()+" subió tres registros seguidos: baja la carga y consulta si sigue.");
if(dias(l.f,hoy)>=84&&l.p>=3)w.push(Z[l.z]+": más de 12 semanas con molestia. La guía clínica recomienda evaluación con un especialista.");return w}
/* ---------- pregunta a los 7 días y prueba con carga reducida ----------
   Los 7 días son un plazo práctico, no un criterio clínico. pr[n] = fecha en que empezó la prueba del ejercicio. */
var ESPERA=7,PRPCT=40;
function dif(a,b){return Math.round((Date.parse(b)-Date.parse(a))/864e5)}
function mas(f,n){return new Date(Date.parse(f)+n*864e5).toISOString().slice(0,10)}
/* estado de la prueba según los dolores anotados desde que empezó: "on" sin registros, "ok" ninguno terminó peor, "mal" alguno terminó peor */
function prueba(n,pr,dh){var d=pr&&pr[n];if(!d)return "";var h=((dh&&dh[n])||[]).filter(function(x){return x[0]>=d});if(!h.length)return "on";return h.some(function(x){return x[2]>x[1]})?"mal":"ok"}
/* nivel final: si el dolor de hoy por sí solo no bloquea, la prueba deja el ejercicio con carga reducida en vez de bloqueado (o libre de golpe) */
function nivelP(n,les,adj,modo,pr,dh){var v=nivel(n,les,adj,modo),e=prueba(n,pr,dh);if(e!=="on"&&e!=="ok")return v;
var c=((R[n]||{}).z)||{},L=(les||[]).filter(function(l){return c[l.z]});if(!L.length||nivel(n,les,{},modo).n=="red")return v;
if(v.n!=="red"&&e=="ok")return v;
if(v.n=="green"){v.rep=R[n].rep;v.det=L.map(function(l){return {t:Z[l.z]+" "+lado(l),p:l.p,a:0}})}
v.n="yellow";v.pct=Math.max(PRPCT,v.pct);v.pr=1;return v}
/* desde cuándo la lesión l bloquea el ejercicio n ("" si no lo bloquea) */
function desde(n,l,adj,modo,dh){var c=((R[n]||{}).z||{})[l.z];if(!c)return "";var a=modo=="b"?0:(adj&&adj[n])||0,rojo=function(p,x){return nivel1(c,Math.min(10,p+x))=="red"};
if(!rojo(l.p,a))return "";var x=rojo(l.p,0)?0:a,h=l.h||[],d=h.length?h[h.length-1][0]:l.f;
for(var i=h.length-1;i>=0&&rojo(h[i][1],x);i--)d=h[i][0];
((dh&&dh[n])||[]).forEach(function(y){if(y[2]>y[1]&&y[0]>d&&(x||y[0]>l.f))d=y[0]});return d}
/* ejercicios bloqueados por la lesión hace 7 días o más; vacío si aún no toca preguntar (l.q = no preguntar antes de) */
function toca(l,les,ns,adj,modo,pr,dh,hoy){if(l.x||(l.q&&hoy<l.q))return [];return ns.filter(function(n){if(nivelP(n,les,adj,modo,pr,dh).n!=="red")return false;var d=desde(n,l,adj,modo,dh);return !!d&&dif(d,hoy)>=ESPERA})}
/* de esos ejercicios, los que se pueden probar si el dolor de hoy de la zona es v */
function puede(l,les,ns,v,modo){var L=les.map(function(o){if(o.id!==l.id)return o;var c={};for(var k in o)c[k]=o[k];c.p=v;return c});return ns.filter(function(n){return nivel(n,L,{},modo).n!=="red"})}
var api={mas:mas,dif:dif,prueba:prueba,nivelP:nivelP,desde:desde,toca:toca,puede:puede,Z:Z,ZK:ZK,R:R,KX:KX,KA:KA,TOP:TOP,top:top,zonas:zonas,pct:pct,ajusta:ajusta,ajuste:ajuste,reducido:reducido,nivel:nivel,nivel1:nivel1,kine:kine,mezcla:mezcla,alerta:alerta,lado:lado};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof window==="undefined")return;
/* ---------- parte visual (solo navegador) ---------- */
var AV="Orientativo: no diagnostica ni reemplaza a tu médico o kinesiólogo. Si el dolor te despierta de noche, notas pérdida de fuerza o hormigueo, consulta.";
function icons(){if(window.ICO&&!ICO.heart){ICO.heart='<path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572" />';ICO.stretch='<path d="M16 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" /><path d="M5 20l5 -.5l1 -2" /><path d="M18 20v-5h-5.5l2.5 -6.5l-5.5 1l1.5 2" />';ICO.elong='<circle cx="8.6" cy="7" r="2.2" fill="currentColor" /><path d="M9.8 10l2.2 7.7" /><path d="M12.2 14.5c2.2 -4 2.6 -8 -.5 -13.5" /><path d="M10.4 12.6L7 16.6h4.6" /><path d="M12 17.7l-3.8 4.6" /><path d="M12 17.7l3.6 4.7" />';ICO.lock='<path d="M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6z" /><path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" /><path d="M8 11v-4a4 4 0 1 1 8 0v4" />'}}
function act(){return (window.S&&S.les||[]).filter(function(l){return !l.x})}
var COL={red:"var(--text-danger)",yellow:"var(--text-warning)"};
function niv(n){return nivelP(n,act(),S.aj||{},S.rg||"a",S.pr||{},S.dh||{})}
function tocaL(l){return toca(l,act(),Object.keys(R).filter(function(n){return CAT[n]}),S.aj||{},S.rg||"a",S.pr||{},S.dh||{},TD)}
function ejs(a){return a.length+(a.length==1?" ejercicio":" ejercicios")}
/* texto y botón de la pregunta según el dolor elegido */
function pgTx(l,ns,v){var k=puede(l,act(),ns,v,S.rg||"a").length,no=ns.length-k,t="";
if(k)t="Puedes probar "+(no?k+" de "+ns.length:k==1?"este ejercicio":"estos "+k+" ejercicios")+" con carga reducida (al menos −"+PRPCT+"%). Empieza por uno solo.";
if(no)t+=(t?" ":"")+(k?(no==1?"El otro sigue bloqueado":"Los otros "+no+" siguen bloqueados"):"Con dolor "+v+" "+(no==1?"sigue bloqueado":"siguen bloqueados"))+"; te pregunto de nuevo en 7 días.";
if(v>=7)t+=" Con dolor 7 o más, consulta a tu médico.";
return {t:t,b:k?"Probar con carga reducida":"Guardar y seguir bloqueado"}}
function pregunta(){var h="";act().forEach(function(l){var ns=tocaL(l);if(!ns.length)return;var v=U.pg&&U.pg[l.id]!==undefined?U.pg[l.id]:l.p,x=pgTx(l,ns,v);
h+='<div style="border:1px solid var(--border-warning);border-radius:10px;background:var(--bg-warning);padding:10px;margin:8px 0;"><div style="font-weight:500;color:var(--text-warning);">'+({W:"¿Cómo sigue tu muñeca",H:"¿Cómo sigue tu cadera",K:"¿Cómo sigue tu rodilla"}[l.z]||"¿Cómo sigue tu "+Z[l.z].toLowerCase())+(l.z=="N"||l.l=="A"?"":" "+("WHK".indexOf(l.z)>=0?(l.l=="D"?"derecha":"izquierda"):lado(l)))+'?</div><div style="font-size:13px;margin-top:2px;">'+(ns.length==1?"Lleva 7 días o más bloqueado: ":"Llevan 7 días o más bloqueados: ")+esc(ns.slice(0,2).map(DN).join(", "))+(ns.length>2?" y "+(ns.length-2)+" más":"")+'.</div>'+
'<label style="font-size:13px;display:block;margin-top:6px;" for="pgr'+l.id+'">Dolor hoy: <b id="pgv'+l.id+'">'+v+'</b>/10</label><input id="pgr'+l.id+'" type="range" min="0" max="10" value="'+v+'" oninput="LES.pgMov('+l.id+',this.value)" style="width:100%;height:32px;accent-color:var(--ac);"><div id="pgt'+l.id+'" style="font-size:13px;min-height:52px;">'+esc(x.t)+'</div><div style="display:flex;gap:6px;margin-top:6px;"><button id="pgb'+l.id+'" class="on" onclick="LES.pgOk('+l.id+')" style="flex:2;height:44px;font-size:14px;">'+x.b+'</button><button onclick="LES.pgLuego('+l.id+')" style="flex:1;height:44px;font-size:14px;">Mañana</button></div></div>'});return h}
/* en la fila bloqueada: cuándo volverá a preguntar */
function cuando(n){var m="";act().forEach(function(l){var d=desde(n,l,S.aj||{},S.rg||"a",S.dh||{});if(!d)return;d=mas(d,ESPERA);if(l.q&&l.q>d)d=l.q;if(d>m)m=d});return m?(m<=TD?"Responde arriba cómo sigue el dolor.":"El "+lbl(m)+" te pregunto cómo sigue."):""}
function dpain(n){var m=0,r=R[n];act().forEach(function(l){if(r&&r.z[l.z]&&l.p>m)m=l.p});return m}
function q(n){return n.replace(/'/g,"\\'")}
function panel(n){var h=(S.dh||{})[n]||[],la=h[h.length-1],hecho=la&&la[0]==TD,d=U.dpv||{i:0,t:0},op=function(k){var o="";for(var i=0;i<=10;i++)o+='<option'+(i==d[k]?' selected':'')+'>'+i+'</option>';return o};
return '<div style="font-size:12px;margin-top:3px;padding:4px 6px;border:1px solid var(--border-warning);border-radius:8px;display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;background:var(--surface-2);">Empecé con <select onchange="LES.dpick(\'i\',this.value)" style="height:30px;">'+op("i")+'</select> terminé con <select onchange="LES.dpick(\'t\',this.value)" style="height:30px;">'+op("t")+'</select><button class="on" onclick="LES.dsave(\''+q(n)+'\')" style="height:30px;min-height:30px;padding:0 10px;font-size:13px;">Guardar</button>'+(hecho?'<button onclick="LES.dborra(\''+q(n)+'\')" style="height:30px;min-height:30px;padding:0 10px;font-size:13px;">Borrar registro</button>':'')+'</div>'}
function info(n,v){var e=CAT[n]||{},t=reducido(e.r,v.pct);
return '<div style="font-size:13px;margin-top:3px;padding:5px 8px;border:1px solid var(--border-warning);border-radius:8px;background:var(--surface-2);line-height:1.3;"><b style="font-weight:500;">Por qué:</b> '+v.det.map(function(d){return esc(d.t.toLowerCase())+' lesionado, dolor '+d.p+'/10'+(d.a?' (+'+d.a+' por tus registros)':'')}).join("; ")+(v.pr?'. Estás probándolo tras 7 días bloqueado; si terminas con más dolor, puede volver a bloquearse':'')+'.<br><b style="font-weight:500;">Qué hacer:</b> baja '+v.pct+'% '+(t!==null?'el tiempo ('+t+' seg)':'la carga')+'. Haz la parte del movimiento que no duele.'+(v.rep?'<br><b style="font-weight:500;">Reemplazo:</b> '+esc(v.rep)+'.':'')+'<br><b style="font-weight:500;">Después:</b> toca «Dolor» y anota cuánto te dolió al terminar este ejercicio.</div>'}
function chip(n){var v=niv(n);if(v.n!=="yellow")return "";var h=(S.dh||{})[n]||[],la=h[h.length-1],hecho=la&&la[0]==TD,e=CAT[n]||{},t=reducido(e.r,v.pct);
var tx=t!==null?"Tiempo −"+v.pct+"%: "+t+" seg":"Carga −"+v.pct+"% · rango corto";if(v.pr)tx=tx.replace(/^(Carga|Tiempo)/,"Prueba");
var h1='<div style="grid-column:2 / 4;grid-row:2;min-width:0;"><div style="font-size:13px;margin-top:0;border-radius:8px;background:var(--bg-warning);color:var(--text-warning);border:1px solid var(--border-warning);display:flex;align-items:center;gap:4px;padding:0 0 0 6px;"><button onclick="LES.dinfo(\''+q(n)+'\')" aria-label="Ver detalle" style="flex:1;text-align:left;justify-content:flex-start;line-height:1.25;padding:2px 0;min-height:34px;height:auto;border:0;background:transparent;color:inherit;font-size:13px;">'+tx+' ⓘ</button><button onclick="LES.dopen(\''+q(n)+'\')" style="height:34px;min-height:34px;padding:0 10px;font-size:13px;font-weight:500;border-radius:0 7px 7px 0;border:0;border-left:1px solid var(--border-warning);background:transparent;color:inherit;">'+(hecho?"✓ "+la[1]+"→"+la[2]:"Dolor")+'</button></div>';
if(U.di===n)h1+=info(n,v);
if(U.dp===n)h1+=panel(n);
return h1+'</div>'}
function lockEd(n){var h=(S.dh||{})[n]||[],la=h[h.length-1];if(!la)return "";var hoy=la[0]==TD;
return '<div style="font-size:12px;margin-top:2px;">Último dolor registrado: '+la[1]+'→'+la[2]+(hoy?' (hoy)':'')+' <button onclick="LES.dopen(\''+q(n)+'\')" style="height:28px;min-height:28px;padding:0 8px;font-size:12px;">Editar dolor</button></div>'+(U.dp===n?panel(n):'')}
function lockRow(n){var v=niv(n);return '<div class="rw" style="grid-template-columns:22px minmax(0,1fr);background:var(--bg-danger);"><span style="color:var(--text-danger);display:flex;">'+I("lock")+'</span><div><div style="font-weight:500;text-decoration:line-through;color:var(--text-secondary);">'+esc(DN(n))+'</div><div style="font-size:12px;color:var(--text-danger);">Bloqueado: '+esc(v.why.join(", "))+'</div>'+(v.rep?'<div style="font-size:12px;color:var(--text-secondary);">Reemplazo: '+esc(v.rep)+'</div>':'')+(cuando(n)?'<div style="font-size:12px;color:var(--text-secondary);">'+cuando(n)+'</div>':'')+lockEd(n)+'</div></div>'}
function kRow(k){k=kv(k);var ck=((S.kn||{})[TD]||[]).indexOf(k.id)>=0;return '<div class="rw" style="grid-template-columns:22px minmax(0,1fr) auto;'+(ck?'background:var(--bg-success);':'')+'"><input type="checkbox" '+(ck?'checked ':'')+'onchange="LES.tk(\''+k.id+'\')" aria-label="Hecho: '+esc(k.n)+'" style="width:22px;height:22px;margin:0;accent-color:var(--ac);"><div style="min-width:0;"><button class="nmb" onclick="LES.ver(\''+k.id+'\',\'rut\')" style="text-align:left;'+(ck?'text-decoration:line-through;':'')+'">'+esc(k.n)+'</button><div style="font-size:12px;color:var(--text-secondary);">'+Z[k.z]+' · '+({M:"movilidad",E:"estiramiento",F:"fuerza"})[k.k]+' · descanso '+k.t+' s</div></div><div style="text-align:center;line-height:1.1;"><div style="font-size:16px;font-weight:600;">'+esc(k.r)+'</div><div style="font-size:14px;color:var(--text-secondary);">'+k.s+' ser.</div></div></div>'}
function bloque(){var L=act();if(!L.length)return "";var ks=kine(L,dow(TD)),dn=((S.kn||{})[TD]||[]).filter(function(i){return ks.some(function(k){return k.id==i})}).length,h=pregunta()+'<div style="margin:8px 0 10px;"><div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;"><span style="font-size:18px;font-weight:500;flex:1;display:flex;align-items:center;gap:6px;"><span style="color:var(--ac);display:flex;">'+I("heart")+'</span>Kinesiología</span>'+(ks.length?'<span style="font-size:12px;color:var(--text-secondary);">'+dn+'/'+ks.length+'</span>':'')+'<button onclick="go(\'kin\')" style="height:28px;min-height:28px;padding:0 8px;font-size:13px;">Ver los 10</button><button onclick="go(\'les\')" style="height:28px;min-height:28px;padding:0 8px;font-size:13px;">Lesiones</button></div>';
L.forEach(function(l){alerta(l,TD,days).forEach(function(a){h+='<div style="font-size:12px;color:var(--text-danger);background:var(--bg-danger);border-radius:6px;padding:4px 6px;margin-bottom:4px;">'+esc(a)+'</div>'})});
if(ks.length)h+='<div style="border-top:1px solid var(--border-strong);">'+ks.map(kRow).join("")+'</div>';else h+='<div style="font-size:13px;color:var(--text-muted);padding:4px 2px;">Hoy no toca kinesiología (lunes, miércoles y viernes con dolor leve).</div>';
return h+'<div style="font-size:12px;color:var(--text-muted);margin-top:4px;">'+esc(AV)+'</div></div>'}
function lockedIn(list,g){return list.filter(function(n){return ef(n).g==g})}
function tk(id){var a=(S.kn[TD]||[]).slice(),i=a.indexOf(id);if(i<0)a.push(id);else a.splice(i,1);S.kn[TD]=a;save();U.dir="";draw()}
function sub(){var L=act();return L.length?L.map(function(l){return Z[l.z]+" "+l.p+"/10"}).join(" · "):"Sin lesiones"}
function avTrote(){var L=act().filter(function(l){return "KAH".indexOf(l.z)>=0&&l.p>=2});if(!L.length)return "";return '<div style="font-size:13px;color:var(--text-warning);background:var(--bg-warning);border:1px solid var(--border-warning);border-radius:8px;padding:8px;margin-bottom:8px;"><b>Lesión en '+L.map(function(l){return Z[l.z].toLowerCase()+" "+l.p+"/10"}).join(", ")+'.</b> '+(L.some(function(l){return l.p>=4})?'Evita trotar; prefiere bicicleta o caminata en pendiente.':'Trota con precaución: terreno plano y menos km.')+'</div>'}
function kfind(id){return KA[id]||null}
/* pantalla Kinesiología: misma fila que Rutina; lo editado se guarda con la clave «k:id» en las mismas tablas */
function kk(id){return "k:"+id}
function nom(n){var k=KA[String(n).slice(2)];return k?k.n:""}
function kv(k){var o=(S.ov||{})[kk(k.id)]||{},c={};for(var x in k)c[x]=k[x];c.n=(S.al||{})[kk(k.id)]||k.n;if(o.s)c.s=+o.s;if(o.r)c.r=String(o.r);if(o.t)c.t=+o.t;return c}
function hecho(id){return ((S.kn||{})[TD]||[]).indexOf(id)>=0}
function fila(k0){var k=kv(k0),n=kk(k.id),a="'"+k.id+"'",ck=hecho(k.id),ac=U.T&&U.T.n==n,sr=U.srDay===TD?U.sr[n]:0,w=S.w[n],hv=w!==undefined&&w!=="",kt=hv?(num(w)===0?'0':esc(w)):'—',m=/^([0-9][0-9.,\-–]*)\s*(.*)$/.exec(k.r),r1=m?m[1]:k.r,r2=m?m[2]:"";
var h='<div class="rw" style="'+(ck?'background:var(--bg-success);':ac?'background:var(--bg-neutral);':'')+'"><input type="checkbox" '+(ck?'checked ':'')+'onchange="LES.tk('+a+')" aria-label="Hecho: '+esc(k.n)+'" style="width:22px;height:22px;margin:0;accent-color:var(--ac);">';
h+='<div style="min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:1px;"><button class="nmb" onclick="LES.ver('+a+',\'kin\')" style="text-align:left;'+(ck?'text-decoration:line-through;':'')+'">'+esc(k.n)+'</button><span style="font-size:12px;color:var(--text-secondary);">'+({M:"Movilidad",E:"Estiramiento",F:"Fuerza"})[k.k]+(k.e?' · <b style="font-weight:500;color:var(--ac);">'+(k.e=="P"?"Palo":k.id=="E10"?"Elástico":"Banda")+'</b>':'')+'</span></div>';
h+='<div style="display:flex;flex-direction:column;align-items:center;line-height:1.05;align-self:flex-start;margin-top:4px;"><span style="font-size:'+(r1.length>5?'14':r1.length>3?'15':'16')+'px;font-weight:600;white-space:nowrap;">'+esc(r1)+'</span>'+(r2?'<span style="font-size:14px;color:var(--text-secondary);white-space:nowrap;">'+esc(r2)+'</span>':'')+'<span style="font-size:14px;color:var(--text-secondary);margin-top:2px;">'+k.s+' ser.</span></div>';
h+='<div style="align-self:flex-start;margin-top:-3px;display:flex;flex-direction:column;align-items:center;"><div aria-label="Kilos" style="min-width:56px;height:34px;padding:0 3px;box-sizing:border-box;border:1px solid var(--border-strong);border-radius:10px;background:var(--surface-2);display:flex;align-items:center;justify-content:center;font-size:'+(!hv?'16':kt.length>5?'13':kt.length>3?'14':'18')+'px;font-weight:600;color:'+(hv?'var(--text-primary)':'var(--text-muted)')+';">'+kt+'</div><button class="dsc" onclick="LES.kT('+a+')" aria-label="Iniciar descanso de '+k.t+' segundos" style="font-size:12px;height:22px;margin-top:1px;">'+I("clock-play")+(sr?'<span style="font-size:12px;color:var(--text-muted);">'+sr+'/'+k.s+'</span>':'')+'</button></div>';
h+='<div style="display:flex;gap:4px;align-self:flex-start;"><button onclick="LES.kpl('+a+')" aria-label="Detalle de la banda o instrucción" class="'+(S.nn[n]?'on':'')+'" style="width:38px;height:38px;min-height:38px;padding:0;font-size:20px;line-height:1;">'+(U.open[n]?'−':'+')+'</button><button onclick="LES.kee('+a+')" aria-label="Editar '+esc(k.n)+'" class="'+(U.ee===n?'on':'')+'" style="width:38px;height:38px;min-height:38px;padding:0;display:flex;align-items:center;justify-content:center;">'+I("pencil")+'</button></div></div>';
if(U.ee===n)h+=ked(k,n,a);
if(U.open[n])h+='<div style="padding:4px 2px 4px 28px;border-bottom:1px solid var(--border-strong);"><input type="text" maxlength="80" aria-label="Detalle" placeholder="Detalle de la banda u otra nota (máx. 80)" value="'+esc(S.nn[n]||"")+'" oninput="LES.knt('+a+',this.value)" style="width:100%;box-sizing:border-box;"></div>';
return h}
function ked(k,n,a){var c=function(id,t,v,x){return '<div><label class="fl" for="'+id+'">'+t+'</label><input id="'+id+'" type="text" '+x+' value="'+esc(v)+'" style="width:100%;"></div>'};
return '<div style="padding:8px;margin:2px 0 4px;border:1px solid var(--ac);border-radius:10px;"><label class="fl" for="en" style="margin-top:0;">Nombre</label><input id="en" type="text" maxlength="40" value="'+esc(k.n)+'" style="width:100%;"><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;">'+c("ek","Peso (kg)",S.w[n]||"",'inputmode="decimal"')+c("es","Series",k.s,'inputmode="numeric"')+c("er2","Reps",k.r,'maxlength="14"')+c("et","Descanso (s)",k.t,'inputmode="numeric"')+'</div><div style="font-size:12px;color:var(--text-muted);margin-top:4px;">Peso vacío = sin peso. La banda se anota en el botón +.</div>'+(U.eer?'<div style="font-size:12px;color:var(--text-danger);margin-top:6px;">'+esc(U.eer)+'</div>':'')+
'<div class="stk" style="display:flex;gap:6px;"><button onclick="LES.kes('+a+')" class="on" style="flex:2;height:44px;font-weight:500;">Guardar</button><button onclick="eeCancel()" style="flex:1;height:44px;">Cancelar</button></div><button onclick="LES.ker('+a+')" style="width:100%;height:42px;">Valores originales</button></div>'}
function vKin(){var h=hdr("Kinesiología"),L=act(),zs=zonas(L),b='<button onclick="go(\'les\')" style="width:100%;height:44px;margin-top:10px;">'+I("heart")+' '+(L.length?"Editar lesiones":"Ingresar una lesión")+'</button>';
if(!zs.length)return h+'<div style="font-size:14px;color:var(--text-secondary);">No tienes lesiones activas. Ingresa una y aquí verás 10 ejercicios para esa zona, varios con banda elástica o palo.</div>'+b;
zs.forEach(function(o){var ks=top(o.z,o.p),d=ks.filter(function(k){return hecho(k.id)}).length;
h+='<div style="display:flex;align-items:baseline;gap:8px;margin:12px 0 4px;"><span style="font-size:18px;font-weight:500;flex:1;">'+Z[o.z]+' <span style="font-size:13px;font-weight:400;color:var(--text-secondary);">'+o.l.map(function(l){return lado(l)+" "+l.p+"/10"}).join(" · ")+'</span></span><span style="font-size:12px;color:var(--text-secondary);">'+d+'/'+ks.length+' hoy</span></div>';
o.l.forEach(function(l){alerta(l,TD,days).forEach(function(t){h+='<div style="font-size:12px;color:var(--text-danger);background:var(--bg-danger);border-radius:6px;padding:4px 6px;margin-bottom:4px;">'+esc(t)+'</div>'})});
if(o.p>=7)h+='<div style="font-size:12px;color:var(--text-warning);background:var(--bg-warning);border-radius:6px;padding:4px 6px;margin-bottom:4px;">Con dolor 7 o más se ocultan los ejercicios de fuerza.</div>';
h+=ks.length?'<div style="border-top:1px solid var(--border-strong);">'+ks.map(fila).join("")+'</div>':'<div style="font-size:13px;color:var(--text-muted);">Hoy no hay ejercicios recomendados para esta zona.</div>'});
return h+b+'<div style="font-size:12px;color:var(--text-muted);margin-top:8px;">No hagas los 10 en un día: elige 4 o 5 y detente si el dolor pasa de 5/10. Revisa que la banda no esté rota y esté bien fija. '+esc(AV)+' Fuentes: AAOS, hospitales NHS y Centro danés de Ambiente Laboral.</div>'}
function vKd(){var k=kfind(U.kd),de=U.kf=="kin"?"kin":"rut",h=hdr("Ejercicio",de);if(k)k=kv(k);if(!k)return h+'<div>No se encontró el ejercicio.</div>';var u=lam(k.img);
h+='<div style="font-size:16px;font-weight:500;">'+esc(k.n)+'</div><div style="color:var(--text-secondary);margin-bottom:8px;">'+k.s+' × '+esc(k.r)+' · descanso '+k.t+' s · '+Z[k.z]+'</div>';
h+='<div style="display:flex;gap:6px;margin-bottom:6px;"><button onclick="U.an=1;U.dir=\'\';draw()" class="'+(U.an?'on':'')+'" style="flex:1;height:40px;">Animado</button><button onclick="U.an=0;U.dir=\'\';draw()" class="'+(U.an?'':'on')+'" style="flex:1;height:40px;">Inicio y final</button></div>';
if(U.an)h+='<div class="sp anim" role="img" aria-label="'+esc(k.n)+': inicio y final" style="background-image:'+u+';"></div>';
else h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;"><div class="sp half" role="img" aria-label="Inicio" style="background-image:'+u+';background-position:0 0;"></div><div class="sp half" role="img" aria-label="Final" style="background-image:'+u+';background-position:100% 0;"></div></div><div style="display:grid;grid-template-columns:1fr 1fr;text-align:center;font-size:12px;color:var(--text-secondary);margin-top:2px;"><span>Inicio</span><span>Final</span></div>';
h+=modBox();
h+='<div style="margin-top:8px;font-size:14px;"><b style="font-weight:500;">Cómo hacerlo:</b> '+esc(k.ins)+'</div>'+(S.nn[kk(k.id)]?'<div style="margin-top:8px;font-size:13px;"><b style="font-weight:500;">Tu detalle:</b> '+esc(S.nn[kk(k.id)])+'</div>':'')+'<div style="font-size:12px;color:var(--text-warning);background:var(--bg-warning);border-radius:6px;padding:4px 6px;margin-top:8px;">Detente si el dolor pasa de 5/10 o si no baja al día siguiente.</div>';
return h+'<button onclick="go(\''+de+'\')" style="width:100%;height:46px;margin-top:12px;">'+I("arrow-left")+(de=="kin"?' Volver a Kinesiología':' Volver a mi rutina')+'</button><div style="font-size:12px;color:var(--text-muted);margin-top:6px;">Ilustraciones propias de Mi rutina</div>'}
/* pantalla Lesiones */
function lf(){if(!U.lf)U.lf={z:"S",l:"D",p:3};return U.lf}
function regla(){var aj=S.aj||{},ks=Object.keys(aj),m=S.rg||"a";
var h='<div style="border:1px solid var(--border-strong);border-radius:10px;padding:10px;margin-top:10px;"><div style="font-weight:500;margin-bottom:4px;">Cómo se calcula la baja de carga</div><div style="font-size:13px;color:var(--text-secondary);">Dolor efectivo = tu dolor de hoy + el ajuste de ese ejercicio. La baja es el dolor efectivo × 10: 2 → 20%, 3 → 30%, 4 → 40%, 5 → 50%, 6 → 60% (tope). En ejercicios por tiempo baja los segundos.</div><div style="font-size:13px;color:var(--text-secondary);margin-top:4px;">Al terminar un ejercicio con baja de carga, toca «Dolor» y anota cómo empezaste y cómo terminaste. Si terminas con más dolor, el ajuste sube esa diferencia (tope +3). Igual: no cambia. Con menos dos veces seguidas: baja 1.</div>';
h+='<div style="font-weight:500;margin:8px 0 4px;">Si el ajuste llega al nivel de bloqueo</div><div style="display:flex;gap:6px;"><button class="chip'+(m=="a"?" on":"")+'" onclick="LES.modo(\'a\')" style="flex:1;height:auto;min-height:44px;padding:4px 6px;font-size:13px;">A: se bloquea el ejercicio</button><button class="chip'+(m=="b"?" on":"")+'" onclick="LES.modo(\'b\')" style="flex:1;height:auto;min-height:44px;padding:4px 6px;font-size:13px;">B: solo sube el % (máx. 60%)</button></div>';
h+='<div style="font-weight:500;margin:8px 0 4px;">Ajustes aprendidos</div>';
if(!ks.length)h+='<div style="font-size:13px;color:var(--text-muted);">Aún ninguno.</div>';
ks.forEach(function(n){var q=(S.dh||{})[n]||[],u=q[q.length-1];h+='<div style="display:flex;align-items:center;gap:6px;border-top:1px solid var(--border);padding:4px 0;"><div style="flex:1;font-size:13px;"><b style="font-weight:500;">'+esc(DN(n))+'</b>: +'+aj[n]+(u?' · último '+u[1]+'→'+u[2]:'')+'</div><button onclick="LES.quita(\''+n.replace(/'/g,"\\'")+'\')" style="height:32px;min-height:32px;padding:0 8px;font-size:12px;">Quitar</button></div>'});
return h+'</div>'}
function vLes(){var h=hdr("Lesiones"),f=lf(),L=act();
h+='<div style="font-size:13px;color:var(--text-secondary);margin-bottom:8px;">Declara lo que te duele. Los ejercicios riesgosos se bloquean, los de riesgo medio bajan la carga, y la kinesiología aparece arriba de tu rutina.</div>'+pregunta();
L.forEach(function(l){h+='<div style="border:1px solid var(--border-strong);border-radius:10px;padding:10px;margin-bottom:8px;"><div style="display:flex;align-items:center;gap:8px;"><b style="flex:1;">'+Z[l.z]+' '+lado(l)+'</b><span style="font-size:12px;border-radius:8px;padding:1px 8px;background:'+(l.p>=7?'var(--bg-danger);color:var(--text-danger)':l.p>=4?'var(--bg-warning);color:var(--text-warning)':'var(--bg-success);color:var(--text-success)')+';">'+l.p+'/10</span></div><div style="font-size:12px;color:var(--text-secondary);">Desde '+lbly(l.f)+(l.n?' · '+esc(l.n):'')+'</div>'+
'<label class="fl" style="font-size:13px;display:block;margin-top:6px;">Dolor hoy: <b id="ld'+l.id+'">'+l.p+'</b>/10</label><input type="range" min="0" max="10" value="'+l.p+'" oninput="document.getElementById(\'ld'+l.id+'\').textContent=this.value" onchange="LES.dolor('+l.id+',this.value)" style="width:100%;height:32px;accent-color:var(--ac);">'+
((l.h||[]).length?'<div style="font-size:12px;color:var(--text-muted);">Últimos: '+l.h.slice(-6).map(function(x){return lbl(x[0])+' '+x[1]}).join(" · ")+'</div>':'')+
alerta(l,TD,days).map(function(a){return '<div style="font-size:12px;color:var(--text-danger);background:var(--bg-danger);border-radius:6px;padding:4px 6px;margin-top:4px;">'+esc(a)+'</div>'}).join("")+
'<button onclick="LES.rec('+l.id+')" style="margin-top:6px;height:36px;min-height:36px;">Marcar recuperada</button></div>'});
if(!L.length)h+='<div style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Sin lesiones activas: todos los ejercicios están disponibles.</div>';
h+='<div style="border:1px solid var(--ac);border-radius:10px;padding:10px;"><div style="font-weight:500;margin-bottom:6px;">Agregar lesión</div><div style="display:flex;flex-wrap:wrap;gap:6px;">'+ZK.map(function(z){return '<button class="chip'+(f.z==z?' on':'')+'" onclick="LES.set(\'z\',\''+z+'\')" style="height:36px;min-height:36px;padding:0 10px;">'+Z[z]+'</button>'}).join("")+'</div><div style="display:flex;gap:6px;margin-top:8px;">'+[["D","Derecho"],["I","Izquierdo"],["A","Ambos"]].map(function(x){return '<button class="chip'+(f.l==x[0]?' on':'')+'" onclick="LES.set(\'l\',\''+x[0]+'\')" style="flex:1;height:36px;min-height:36px;">'+x[1]+'</button>'}).join("")+'</div>'+
'<label class="fl" style="font-size:13px;display:block;margin-top:8px;">Molestia hoy: <b id="lfp">'+f.p+'</b>/10 <span style="color:var(--text-muted);">(0 nada, 10 máximo)</span></label><input type="range" min="0" max="10" value="'+f.p+'" oninput="document.getElementById(\'lfp\').textContent=this.value;LES.set(\'p\',this.value,1)" style="width:100%;height:32px;accent-color:var(--ac);">'+
'<input id="lfn" type="text" maxlength="60" placeholder="Nota (opcional): cuándo duele" value="'+esc(f.n||"")+'" oninput="LES.set(\'n\',this.value,1)" style="width:100%;margin-top:6px;box-sizing:border-box;"><button onclick="LES.add()" class="on" style="width:100%;height:44px;margin-top:8px;">Guardar lesión</button></div>';
h+=regla();h+='<div style="font-size:12px;color:var(--text-muted);margin-top:10px;">'+esc(AV)+' Reglas basadas en la guía clínica JOSPT 2025 y el modelo de dolor de Silbernagel (hasta 5/10 mientras baje al día siguiente).</div>';
if(U.msg)h+='<div style="font-size:12px;color:var(--text-success);margin-top:8px;">'+U.msg+'</div>';return h}
/* al recuperar o volver a declarar una zona, sus pruebas terminan */
function finPr(z){Object.keys(S.pr||{}).forEach(function(n){if(R[n]&&R[n].z[z])delete S.pr[n]})}
var api2={niv:niv,icons:icons,chip:chip,
dopen:function(n){if(U.dp===n){U.dp=null}else{var h=(S.dh||{})[n]||[],la=h[h.length-1],d=dpain(n);U.dp=n;U.dpv=la&&la[0]==TD?{i:la[1],t:la[2]}:{i:d,t:d}}U.dir="";draw()},
dinfo:function(n){U.di=U.di===n?null:n;U.dir="";draw()},
dborra:function(n){S.dh[n]=(S.dh[n]||[]).filter(function(x){return x[0]!=TD});var a=ajuste(S.dh[n]);if(a)S.aj[n]=a;else delete S.aj[n];if(!S.dh[n].length)delete S.dh[n];U.dp=null;save();U.dir="";draw()},
dpick:function(k,v){U.dpv[k]=+v},
dsave:function(n){var v=U.dpv||{i:0,t:0};S.dh=S.dh||{};S.aj=S.aj||{};var h=(S.dh[n]||[]).filter(function(x){return x[0]!=TD});h.push([TD,v.i,v.t]);S.dh[n]=h.slice(-20);var a=ajuste(S.dh[n]);if(a)S.aj[n]=a;else delete S.aj[n];U.dp=null;if(niv(n).n=="red"&&window.ef){var g=ef(n).g;U.og=U.og||{};U.og[g]=1}save();U.dir="";draw()},
pgMov:function(id,v){var l=act().filter(function(o){return o.id==id})[0],g=function(k){return document.getElementById(k+id)},x;if(!l)return;U.pg=U.pg||{};U.pg[id]=+v;x=pgTx(l,tocaL(l),+v);g("pgv").textContent=v;g("pgt").textContent=x.t;g("pgb").textContent=x.b},
pgOk:function(id){var l=act().filter(function(o){return o.id==id})[0];if(!l)return;var v=U.pg&&U.pg[id]!==undefined?U.pg[id]:l.p,k=puede(l,act(),tocaL(l),v,S.rg||"a");S.pr=S.pr||{};k.forEach(function(n){S.pr[n]=TD});l.q=mas(TD,ESPERA);if(U.pg)delete U.pg[id];api2.dolor(id,v)},
pgLuego:function(id){S.les.forEach(function(l){if(l.id==id)l.q=mas(TD,1)});save();U.dir="";draw()},
quita:function(n){delete S.aj[n];if(S.pr)delete S.pr[n];delete S.dh[n];save();U.dir="";draw()},
modo:function(m){S.rg=m;save();U.dir="";draw()},
regla:regla,lockRow:lockRow,bloque:bloque,lockedIn:lockedIn,tk:tk,sub:sub,nom:nom,hecho:hecho,
subK:function(){var z=zonas(act());return z.length?z.map(function(o){return Z[o.z]}).join(" · "):"10 por lesión"},
ver:function(id,de){U.kd=id;U.kf=de;go("kdet")},
kpl:function(id){var n=kk(id);U.open[n]=!U.open[n];U.dir="";draw()},
knt:function(id,v){S.nn[kk(id)]=v;save()},
kee:function(id){var n=kk(id);U.ee=U.ee===n?null:n;U.eer="";U.dir="";draw()},
ker:function(id){var n=kk(id);delete S.ov[n];delete S.al[n];save();U.ee=null;U.eer="";U.dir="";draw()},
kes:function(id){var n=kk(id),g=function(i){return document.getElementById(i).value.trim()},nn=g("en"),p=g("ek"),s=parseInt(g("es"),10),r=g("er2"),t=parseInt(g("et"),10),er=function(m){U.eer=m;U.dir="";draw()};
if(!nn||nn.length>40)return er("Escribe un nombre de hasta 40 letras.");
if(!(s>=1&&s<=10))return er("Las series deben ser un número entre 1 y 10.");
if(!r||r.length>14)return er("Escribe las repeticiones (máx. 14 caracteres), por ejemplo 10-12.");
if(!(t>=10&&t<=600))return er("El descanso debe estar entre 10 y 600 segundos.");
if(p&&isNaN(num(p)))return er("El peso debe ser un número, por ejemplo 2,5. La banda va en el botón +.");
S.ov[n]={s:s,r:r,t:t};if(nn!==KA[id].n)S.al[n]=nn;else delete S.al[n];
if(p==="")delete S.w[n];else{S.w[n]=p;S.kh[n]=(S.kh[n]||[]).filter(function(x){return x[0]!=TD}).concat([[TD,num(p)]])}
save();U.ee=null;U.eer="";U.dir="";draw()},
kT:function(id){var k=kv(KA[id]);startT(-1,{n:kk(id),s:k.s,t:k.t,k:id})},
ayudaK:"<b>Kinesiología.</b> Muestra 10 ejercicios por cada zona que tengas en <b>Lesiones</b>, primero los de banda elástica o palo. Toca el nombre para ver la ilustración. El cuadro lo marca hecho, el reloj inicia el descanso, <b>+</b> guarda el detalle de la banda y el lápiz edita. No suma calorías. "+AV,avisoTrote:avTrote,act:act,
set:function(k,v,q){var f=lf();f[k]=k=="p"?+v:v;if(!q){U.dir="";draw()}},
add:function(){var f=lf();finPr(f.z);S.les=(S.les||[]).filter(function(l){return !(l.z==f.z&&l.l==f.l&&!l.x)});S.les.push({id:Date.now(),z:f.z,l:f.l,p:f.p,f:TD,n:(f.n||"").slice(0,60),h:[[TD,f.p]]});U.lf=null;U.msg="Lesión guardada. Mira tu rutina.";save();U.dir="";draw()},
dolor:function(id,v){S.les.forEach(function(l){if(l.id==id){l.p=+v;l.h=(l.h||[]).filter(function(x){return x[0]!=TD});l.h.push([TD,+v]);l.h=l.h.slice(-30)}});Object.keys(S.pr||{}).forEach(function(n){if(nivel(n,act(),{},S.rg||"a").n=="red")delete S.pr[n]});save();U.dir="";draw()},
rec:function(id){S.les.forEach(function(l){if(l.id==id){l.x=TD;finPr(l.z)}});U.msg="Lesión marcada como recuperada.";save();U.dir="";draw()},
ayuda:"<b>Lesiones.</b> Elige la zona, el lado y cuánto duele (0 a 10). En <b>Rutina</b>, arriba aparece tu kinesiología con series y repeticiones. Actualiza el dolor cada día.<br><br><b>Límites de dolor.</b><br>Riesgo alto para la zona (ej.: press militar con hombro):<br>• 0 a 1: libre<br>• 2 a 3: con carga reducida<br>• 4 o más: bloqueado<br>Riesgo medio (ej.: press de pecho con hombro):<br>• 0 a 3: libre<br>• 4 a 6: con carga reducida<br>• 7 o más: bloqueado<br>Cuenta tu dolor de hoy más el ajuste aprendido de cada ejercicio. Los bloqueados quedan en Opcionales.<br><br><b>Tras 7 días bloqueado</b>, la app pregunta cómo sigue la zona. Si el dolor de hoy está bajo el límite, puedes probar con carga reducida (al menos −40%). Al terminar, toca «Dolor»: si subió, puede volver a bloquearse. Los 7 días son un plazo práctico, no médico.<br><br>"+AV};
for(var k in api)api2[k]=api[k];
root.LES=api2;root.vLes=vLes;root.vKd=vKd;root.vKin=vKin;
})(typeof window!=="undefined"?window:globalThis);
