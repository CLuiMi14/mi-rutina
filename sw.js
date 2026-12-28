const C="mi-rutina-v37";
const F=["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "maskable-512.png", "favicon-48.png","medidas.js","guardar.js","mantenimiento.js","actualizacion.js","luilab-firma.js","mant-config.js","grafico.js","correr.js","lesiones.js","luilab-base.js","luilab-base.css","fonts/roboto-latin.woff2", "Alternating_Renegade_Row.png", "Arnold_Dumbbell_Press.png", "Barbell_Hip_Thrust.png", "Barbell_Side_Split_Squat.png", "Bent-Arm_Dumbbell_Pullover.png", "Bodyweight_Walking_Lunge.png", "Cable_Crunch.png", "Dead_Bug.png", "Dip_Machine.png", "Dumbbell_Alternate_Bicep_Curl.png", "Dumbbell_Bench_Press.png", "Dumbbell_Flyes.png", "Dumbbell_One-Arm_Shoulder_Press.png", "Dumbbell_Rear_Lunge.png", "Dumbbell_Shoulder_Press.png", "Dumbbell_Shrug.png", "Dumbbell_Step_Ups.png", "External_Rotation_with_Cable.png", "Face_Pull.png", "Farmers_Walk.png", "Goblet_Squat.png", "Hammer_Curls.png", "Incline_Dumbbell_Press.png", "Kettlebell_One-Legged_Deadlift.png", "Leg_Extensions.png", "Leg_Press.png", "Lying_Leg_Curls.png", "Machine_Bench_Press.png", "One-Arm_Dumbbell_Row.png", "Pallof_Press.png", "Plank.png", "Preacher_Curl.png", "Pushups.png", "Reverse_Crunch.png", "Reverse_Machine_Flyes.png", "Romanian_Deadlift.png", "Seated_Cable_Rows.png", "Seated_Calf_Raise.png", "Seated_Dumbbell_Palms-Up_Wrist_Curl.png", "Seated_Leg_Curl.png", "Side_Bridge.png", "Side_Lateral_Raise.png", "Split_Squat_with_Dumbbells.png", "Standing_Cable_Wood_Chop.png", "Standing_Calf_Raises.png", "Standing_Dumbbell_Triceps_Extension.png", "Thigh_Abductor.png", "Thigh_Adductor.png", "Triceps_Pushdown_-_Rope_Attachment.png", "V-Bar_Pulldown.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(F.map(u=>c.add(new Request(u,{cache:"reload"}))))).then(()=>self.skipWaiting()))});
// Solo borra cachés antiguas de Mi rutina: AyuNova y Calorías (mismo sitio cluimi14.github.io) tienen las suyas.
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("mi-rutina-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const _alBuscar = e=>{const r=e.request;if(r.method!=="GET")return;
 const pn=new URL(r.url).pathname,isPage=pn.endsWith("/")||pn.endsWith("/index.html");
 if(isPage){e.respondWith((async()=>{const net=fetch(r.url,{cache:"no-cache"}).then(n=>{if(n.ok){const cp=n.clone();caches.open(C).then(c=>c.put("index.html",cp))}return n});
  const hit=await caches.match("index.html");if(!hit)return net;
  return Promise.race([net.catch(()=>hit),new Promise(res=>setTimeout(()=>res(hit),3000))])})());return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(n=>{if(n.ok){const cp=n.clone();caches.open(C).then(c=>c.put(r,cp))}return n})))};
self.addEventListener('fetch', e => { if (e.request.mode === 'navigate') e.waitUntil(ensure().catch(() => {})); _alBuscar(e); });
let tok=0;
self.addEventListener("message",e=>{const m=e.data||{};
 if(m.type==="cancel"){tok++;return}
 if(m.type==="timer"){const my=++tok,wait=Math.max(0,m.at-Date.now());
  e.waitUntil(new Promise(res=>setTimeout(async()=>{
   if(my===tok){const cs=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(!cs.some(c=>c.visibilityState==="visible")){try{await self.registration.showNotification(m.title,{body:m.body,tag:"descanso",renotify:true,vibrate:[300,150,300],icon:"icon-192.png",badge:"icon-192.png"})}catch(x){}}}
   res()},wait)))}});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs){if("focus" in c)return c.focus()}return self.clients.openWindow("./#rut")}))});

// Autorreparación: si el navegador borró archivos guardados, se bajan de nuevo al abrir la app con internet.
async function ensure(){const c=await caches.open(C);const falta=[];for(const u of F)if(!(await c.match(u)))falta.push(u);await Promise.allSettled(falta.map(u=>c.add(new Request(u,{cache:'reload'}))))}
// Aviso de actualización: permite activar de inmediato una versión nueva que esté esperando.
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
