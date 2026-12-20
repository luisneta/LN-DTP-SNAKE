// Zé Formiga Arcade — peças comuns aos jogos novos (Labirinto, Saltos).
// Jogador, sessão e fila de pontuações são os mesmos da entrada e da Cobra (mesma origem).
const ZF=(()=>{
 const SB_URL='https://dfegdhybvopcwolzpthj.supabase.co',SB_KEY='sb_publishable_Kbyt_2ytEzcGNCCoyMmjwg_5IEREcxm';
 const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
 const player=()=>LS.get('snake-capa',{}).player||'';
 const tokOf=n=>n&&(LS.get('snake-net',{}).tokens||{})[n.toLowerCase()]?.token;
 const me=()=>{const n=player();return (LS.get('arcade-players',[])).find(p=>p.name===n)||(n?{name:n}:null)};
 async function rpc(fn,args){
  const r=await fetch(SB_URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(args||{})});
  if(!r.ok)throw new Error('HTTP '+r.status);return r.json();
 }
 // melhor pontuação guardada (do servidor, via entrada) e local
 function best(mode){
  const n=player();let b=0;
  for(const r of LS.get('arcade-records',[]))if(r.name===n&&r.mode===mode)b=Math.max(b,r.score);
  const loc=LS.get('zf-best',{});return Math.max(b,loc[n+'|'+mode]||0);
 }
 function top(mode){let t=null;for(const r of LS.get('arcade-records',[]))if(r.mode===mode&&(!t||r.score>t.score))t=r;return t}
 async function flush(){
  const net=LS.get('snake-net',{});const q=net.queue||[];if(!q.length)return;
  const done=new Set();
  for(const x of q){const t=tokOf(x.n);if(!t)continue;
   try{const r=await rpc('snake_submit',{p_token:t,p_id:x.id,p_score:x.s,p_mode:x.m,p_level:x.lv,p_walls:!!x.w,p_played_at:new Date(x.d).toISOString()});
    if(r.ok||r.err==='DADOS_INVALIDOS')done.add(x.id)}catch(e){break}}
  const n2=LS.get('snake-net',{});n2.queue=(n2.queue||[]).filter(x=>!done.has(x.id));LS.set('snake-net',n2);
 }
 // guarda a pontuação: tenta enviar logo; sem rede fica na fila partilhada com a Cobra
 async function submit(mode,score,level){
  const n=player();if(!n||score<=0)return {ok:false};
  const loc=LS.get('zf-best',{}),k=n+'|'+mode;if(score>(loc[k]||0)){loc[k]=score;LS.set('zf-best',loc)}
  const rec={id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),n,s:Math.min(score,1000000),lv:Math.max(1,Math.min(9,level||1)),w:false,m:mode,d:Date.now()};
  const net=LS.get('snake-net',{});net.queue=(net.queue||[]).concat([rec]).slice(-300);LS.set('snake-net',net);
  try{await flush()}catch(e){}
  return {ok:true};
 }
 const avatarSrc=()=>{const p=me();return p&&p.avatar?`av-${p.avatar}.webp`:'av-ze-gamer.webp'};
 function loadImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
 function home(){location.href='./?jogos=1'}
 // sem jogador escolhido, volta à entrada
 function guard(){if(!player()||!tokOf(player())){location.replace('./');return false}return true}
 // tema: cor de fundo como na entrada
 function ground(){const ui=LS.get('arcade-ui',{});return ui}
 let actx=null,sound=LS.get('snake-capa',{}).sound!==false;
 function beep(f,d,type){if(!sound)return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.type=type||'square';o.frequency.value=f;g.gain.setValueAtTime(.06,actx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+d);o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+d)}catch(e){}}
 return {player,me,best,top,submit,flush,avatarSrc,loadImg,home,guard,beep,LS};
})();
