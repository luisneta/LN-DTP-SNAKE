const VERSAO='snake-v12';
const BASE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==VERSAO).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(resp=>{
    const u=new URL(e.request.url);
    if(resp.ok||resp.type==='opaque'){if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){const copia=resp.clone();caches.open(VERSAO).then(c=>c.put(e.request,copia))}}
    return resp;
  }).catch(()=>caches.match('./index.html'))));
});
