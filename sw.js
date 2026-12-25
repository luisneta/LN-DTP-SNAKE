const VERSAO='arcade-v24';
const BASE=['./','./index.html','./cobra.html','./labirinto.html','./saltos.html','./zeformiga.html','./jogo-base.js','./zf-chao.webp','./zf-cena.webp','./zf-bichos.webp','./poppins-700.ttf','./jogo-colheita.webp','./av-coelho.webp','./av-duende.webp','./av-f-agente-secreto.webp','./av-f-atleta.webp','./av-f-aviadora.webp','./av-f-dancarina.webp','./av-f-gamer.webp','./av-f-gulosa.webp','./av-f-imperadora.webp','./av-f-ladra-bolachas.webp','./av-f-pirata.webp','./av-f-rainha.webp','./av-f-rapper.webp','./av-f-superforte.webp','./av-formiga.webp','./av-joaninha.webp','./av-pintainho.webp','./av-rato.webp','./av-ze-gamer.webp','./av-ze-inventora.webp','./av-ze-piloto.webp','./av-ze-rebelde.webp','./jogo-cobra.webp','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
// Ao instalar, vai buscar tudo directamente ao servidor (nunca à memória do browser).
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==VERSAO).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  // version.json vai sempre ao servidor: é por ele que a app sabe que há versão nova
  if(u.origin===location.origin&&u.pathname.endsWith('/version.json'))return;
  // A página do jogo: primeiro a versão do servidor; só sem internet usa a cópia guardada.
  if(req.mode==='navigate'||(u.origin===location.origin&&/\/$|\.html$/.test(u.pathname))){
    e.respondWith(Promise.race([fetch(req,{cache:'no-store'}),new Promise((_,f)=>setTimeout(()=>f(new Error('lento')),5000))]).then(r=>{if(r.ok){const c=r.clone();caches.open(VERSAO).then(x=>x.put(/\/[a-z]+\.html$/.test(u.pathname)&&!/index\.html$/.test(u.pathname)?'.'+u.pathname.slice(u.pathname.lastIndexOf('/')):'./index.html',c))}return r})
      .catch(()=>caches.match(/\/[a-z]+\.html$/.test(u.pathname)&&!/index\.html$/.test(u.pathname)?'.'+u.pathname.slice(u.pathname.lastIndexOf('/')):'./index.html').then(r=>r||caches.match('./'))));
    return;
  }
  // Ícones, tipos de letra, etc.: cópia guardada primeiro.
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(resp=>{
    if(resp.ok||resp.type==='opaque'){if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){const c=resp.clone();caches.open(VERSAO).then(x=>x.put(req,c))}}
    return resp;
  })));
});
