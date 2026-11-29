// Service worker (alcance: raíz). Instalación ATÓMICA del código; las imágenes docs/zs van a una caché de datos persistente
// (no se borra al actualizar; solo se podan los archivos que ya no figuran en offline-files.json). offline.js descarga y verifica.
const V='off-bloodbowlteammanager-v2',DATA='off-bloodbowlteammanager-data',B=new URL('./',self.location).href;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const heavy=f=>f.indexOf('docs/zs/')===0;
async function getOk(u){let last;for(let i=0;i<4;i++){try{const r=await fetch(u,{cache:'reload'});if(r.ok)return r;last=new Error(u+' '+r.status)}catch(e){last=e}await sleep(400*(i+1))}throw last}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V);
 const lr=await getOk(B+'offline-files.json');const L=await lr.clone().json();await c.put(B+'offline-files.json',lr);
 const q=[B+'docs/'].concat(L.filter(f=>!heavy(f)).map(f=>B+f));const w=async()=>{while(q.length){const u=q.shift();await c.put(u,await getOk(u))}};
 await Promise.all([w(),w(),w()]);await self.skipWaiting()})()));
async function prune(){try{const r=await(await caches.open(V)).match(B+'offline-files.json');if(!r)return;const ok=new Set((await r.json()).map(f=>B+f));const d=await caches.open(DATA);for(const q of await d.keys())if(!ok.has(q.url))await d.delete(q)}catch(_){}}
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V&&k!==DATA)await caches.delete(k);await prune();await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(B))return;e.respondWith((async()=>{
 const hit=await caches.match(r,{ignoreSearch:true});if(hit)return hit;
 try{const res=await fetch(r);if(res.status===200){const cp=res.clone();caches.open(r.url.indexOf('/docs/zs/')>0?DATA:V).then(c=>c.put(r,cp)).catch(()=>{})}return res}
 catch(_){if(r.mode==='navigate'){const h=(await caches.match(B+'docs/index.html'))||(await caches.match(B+'docs/'));if(h)return h}return new Response('',{status:504,statusText:'Sin conexion'})}})())});
