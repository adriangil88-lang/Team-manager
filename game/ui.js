(function(){
'use strict';
const BB=window.BB, D=window.BBDATA, MAN=window.BBMAN, ATL=window.BBATL;
let HUMAN=0; let NETG=false, REPAI=[]; let G=null, sel=null, zoom=null, showLog=false, showUpg=false, cfg={n:3,lvl:(BB.AI&&BB.AI.L?BB.AI.L.level:'dificil'),team:'humanos',ench:false,ext:false,abr:false,ref:false};
const COL=['#e0b13a','#4a8fd1','#d1584a','#5fb36a','#b06fd1'];
const ICON={cheat:'💀 Trampa',pass:'🟡 Pase',sprint:'➤ Sprint',tackle:'💥 Placaje',foul:'👊 Falta',regen:'🦴 Regeneración'};
const FACE={down:'💥 Derribado',miss:'⚪ Fallo',self:'✖ Cae el placador'};
const $=s=>document.querySelector(s);
function h(tag,a,...ch){ const e=document.createElement(tag); if(a)for(const k in a){ const v=a[k]; if(k==='class')e.className=v; else if(k==='style')e.style.cssText=v; else if(k.startsWith('on'))e.addEventListener(k.slice(2),v); else if(v!==false&&v!=null)e.setAttribute(k,v); } for(const c of ch.flat()){ if(c==null||c===false)continue; e.append(c.nodeType?c:document.createTextNode(c)); } return e; }
function cardEl(def,w,extra){
  const k=def.img, m=MAN[k]; const s=w/160; const e=h('div',{class:'card'});
  e.style.width=w+'px'; e.style.height=(248*s)+'px';
  if(m){ const at=ATL[m[0]]; e.style.backgroundImage='url('+at.url+')'; e.style.backgroundSize=(at.w*s)+'px '+(at.h*s)+'px'; e.style.backgroundPosition=(-m[1]*160*s)+'px '+(-m[2]*248*s)+'px'; }
  if(extra)for(const k2 in extra)e.style[k2]=extra[k2];
  return e;
}
function zoomable(el,def){ el.addEventListener('click',ev=>{ev.stopPropagation(); zoom=def; render();}); return el; }
const mname=m=>m.kind==='tournament'?('Torneo: '+(m.card.name||'')):(m.card.def?m.card.def.name:m.card.name);
const cname=i=>G.coaches[i].name;
// ---------- reglas (consulta rápida) ----------
let showRules=false; const RUL={q:'',open:{resumen:1}};
const nrm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const ACC={a:'aáàäâ',e:'eéèëê',i:'iíìïî',o:'oóòöô',u:'uúùüû',n:'nñ',c:'cç'};
function wordRe(ws){ return new RegExp('('+ws.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[aeioun c]/g,m=>ACC[m]?'['+ACC[m]+']':m)).join('|')+')','gi'); }
function hl(txt,re){ if(!re)return [txt]; const out=[]; let last=0,m; re.lastIndex=0; while((m=re.exec(txt))){ if(m[0]==='')break; if(m.index>last)out.push(txt.slice(last,m.index)); out.push(h('mark',null,m[0])); last=m.index+m[0].length; } if(last<txt.length)out.push(txt.slice(last)); return out; }
function rulesEl(){
  const R=window.BBRULES||[]; const wrap=h('div',{class:'rules'}); const list=h('div',{class:'rl'});
  const inp=h('input',{type:'search',placeholder:'Buscar regla: placaje, empate, Defensa…',value:RUL.q,autocomplete:'off'});
  function line(l,re){ if(l.startsWith('## '))return h('h4',null,...hl(l.slice(3),re)); if(l.startsWith('> '))return h('div',{class:'rn'},...hl(l.slice(2),re)); if(l.startsWith('- '))return h('div',{class:'rb'},h('span',null,'•'),h('span',null,...hl(l.slice(2),re))); return h('p',null,...hl(l,re)); }
  function paint(jump){
    list.innerHTML=''; const ws=nrm(RUL.q).split(/\s+/).filter(w=>w.length>0); const re=ws.length?wordRe(ws):null; let n=0;
    for(const s of R){
      if(ws.length){ const lines=s.b.filter(l=>ws.some(w=>nrm(l).includes(w))); const inT=ws.some(w=>nrm(s.t+' '+s.k).includes(w)); if(!lines.length&&!inT)continue; n++;
        list.append(h('div',{class:'rs open'},h('div',{class:'rt'},...hl(s.t,re)),h('div',{class:'rbody'},(lines.length?lines:s.b.slice(0,2)).map(l=>line(l,re))))); }
      else { n++; const open=!!RUL.open[s.id]; const sec=h('div',{class:'rs'+(open?' open':''),id:'rs_'+s.id},h('button',{class:'rt',onclick:()=>{ RUL.open[s.id]=!RUL.open[s.id]; paint(); }},s.t,h('span',{class:'car'},open?'▾':'▸')),open?h('div',{class:'rbody'},s.b.map(l=>line(l,null))):null); list.append(sec); }
    }
    if(!n)list.append(h('p',{style:'color:var(--mute);padding:12px'},'Sin resultados para «'+RUL.q+'».'));
    if(jump){ const e=list.querySelector('#rs_'+jump); if(e)setTimeout(()=>e.scrollIntoView({block:'start'}),0); }
  }
  inp.addEventListener('input',()=>{ RUL.q=inp.value; paint(); });
  const chips=h('div',{class:'rchips'},R.map(s=>h('button',{class:'rc',onclick:()=>{ RUL.q=''; inp.value=''; RUL.open[s.id]=true; paint(s.id); }},s.t)));
  wrap.append(h('div',{class:'rh'},h('b',null,'📖 Reglas'),inp,h('button',{onclick:()=>{showRules=false;G?render():setup();}},'✕')),chips,list);
  paint(); return wrap;
}
// ---------- bucle ----------
const AUTO=new Set(['pumpkin','pumpkinToken','blackoutPick','standOne','cursedBallPick','yellowPick','throwTeammate','redCard','returnUpgrade','optionalCheat','foulInstead']);
function aiAns(p){
  let a; if(REPAI.length){ const r=REPAI.shift(); a=r&&r.u?undefined:(r?r.v:null); }
  else { a=BB.AI.answer(G,p); if(REC&&!NETG){ (REC.ai=REC.ai||[]).push(a===undefined?{u:1}:{v:a}); } }
  return a;
}
function pump(){
  let n=0;
  while(G.prompt&&!G.over&&n++<5000){ const p=G.prompt; const c=G.coaches[p.coach]; if(AUTO.has(p.type)||c.ai){ G.answer(aiAns(p)); continue; } break; }
  if(G.over&&!NETG){ try{ BB.AI.finish(G); }catch(e){} }
}
let REC=null;
function save(){ try{ if(NETG)return; if(REC&&G&&!G.over)localStorage.setItem('bb_save',JSON.stringify(REC)); else localStorage.removeItem('bb_save'); }catch(e){} }
function ans(v){ sel=null; const pr=G.prompt; if(NETG&&window.BBNet){ BBNet.send({t:'ans',n:REC.answers.length,a:v===undefined?null:v}); } else { try{ BB.AI.observe(G,pr,v); }catch(e){} } if(REC)REC.answers.push(v===undefined?null:v); G.answer(v); pump(); save(); render(); }
function resume(){ let r=null; try{ r=JSON.parse(localStorage.getItem('bb_save')||'null'); }catch(e){} if(!r)return; REC=r; NETG=false; HUMAN=0; BB.AI.L.mode=r.ai?'learn':'static'; const savedAI=(r.ai||[]).slice(); REPAI=savedAI.slice(); G=new BB.Game({coaches:r.coaches,seed:r.seed,data:D,enchanted:r.ench,rounds:r.rounds||5,referee:!!r.ref}); G._lv=r.coaches.map(()=>r.level||'dificil'); if(r.ai)REC.ai=[]; pump(); for(const a of r.answers){ if(!G.prompt||G.over)break; G.answer(a===null?undefined:a); pump(); } if(savedAI.length){ REC.ai=savedAI.concat(REC.ai||[]); } REPAI=[]; sel=null; zoom=null; render(); }
// ---------- setup ----------
function setup(){
  const app=$('#app'); app.innerHTML='';
  const teams=Object.keys(D.teams);
  const box=h('div',{class:'setup'},h('h1',null,'Blood Bowl: Team Manager'),h('p',{style:'color:var(--mute);margin:0'},'Versión digital · vs IA'),
    h('h2',null,'Jugadores'),h('div',{class:'grid',style:'grid-template-columns:repeat(4,1fr)'},[2,3,4,5].map(n=>h('button',{class:cfg.n===n?'on':'',onclick:()=>{cfg.n=n;setup();}},String(n)))),
    h('h2',null,'Nivel de la IA'),h('div',{class:'grid',style:'grid-template-columns:repeat(3,1fr)'},['facil','medio','dificil'].map(l=>h('button',{class:cfg.lvl===l?'on':'',onclick:()=>{cfg.lvl=l;BB.AI.L.setLevel(l);setup();}},BB.AI.L.LEVELS[l].name))),
    h('h2',null,'Tu equipo'),h('div',{class:'grid'},teams.map(t=>h('button',{class:cfg.team===t?'on':'',onclick:()=>{cfg.team=t;setup();}},D.teams[t].name))),
    h('h2',null,'Opciones'),h('button',{class:cfg.ench?'on':'',onclick:()=>{cfg.ench=!cfg.ench;setup();}},(cfg.ench?'☑ ':'☐ ')+'Balones encantados'),
    h('button',{class:cfg.ref?'on':'',style:'margin-top:6px',onclick:()=>{cfg.ref=!cfg.ref;setup();}},(cfg.ref?'☑ ':'☐ ')+'Árbitro corrupto'),
    h('button',{class:cfg.ext?'on':'',style:'margin-top:6px',onclick:()=>{cfg.ext=!cfg.ext;if(cfg.ext)cfg.abr=false;setup();}},(cfg.ext?'☑ ':'☐ ')+'Temporada extendida (6 semanas)'),
    h('button',{class:cfg.abr?'on':'',style:'margin-top:6px',onclick:()=>{cfg.abr=!cfg.abr;if(cfg.abr)cfg.ext=false;setup();}},(cfg.abr?'☑ ':'☐ ')+'Temporada abreviada (4 semanas)'),
    h('div',{style:'height:16px'}),h('button',{class:'pri',style:'width:100%',onclick:start},'Empezar partida vs IA'),h('button',{style:'width:100%;margin-top:8px',onclick:()=>{ONL.step='menu';ONL.team=cfg.team;onlineScreen();}},'🌐 Jugar online (jugador contra jugador)'),h('button',{style:'width:100%;margin-top:8px',onclick:()=>{showRules=true;setup();}},'📖 Reglas del juego'),h('button',{style:'width:100%;margin-top:8px',onclick:aiScreen},'🧠 IA adaptativa: entrenar / exportar'),hasSave()?h('button',{style:'width:100%;margin-top:8px',onclick:resume},'Continuar partida guardada'):null);
  app.append(box); if(showRules)app.append(rulesEl());
}

// ---------- IA adaptativa: panel ----------
let AIP={txt:'',msg:'',busy:false};
function aiScreen(){
  const app=$('#app'); app.innerHTML=''; const L=BB.AI.L, d=L.datas[AIP.lv||(AIP.lv=L.level)]; const rate=d.games?Math.round(100*d.wins/Math.max(1,d.games)):0;
  const box=h('div',{class:'setup'},h('h1',null,'IA adaptativa'),h('div',{class:'grid',style:'grid-template-columns:repeat(3,1fr)'},['facil','medio','dificil'].map(l=>h('button',{class:AIP.lv===l?'on':'',onclick:()=>{AIP.lv=l;aiScreen();}},L.LEVELS[l].name+' · '+L.datas[l].games))),
    h('p',{style:'color:var(--mute)'},'Cada nivel (Fácil, Medio, Difícil) aprende por separado: entrena contra sí misma y sigue aprendiendo de cada partida que juegas en ese nivel, ajustando su estilo a tu forma de jugar. Lo aprendido se guarda en este dispositivo.'),
    h('p',null,'Partidas aprendidas: ',h('b',null,d.games),' · decisiones distintas aprendidas: ',h('b',null,Object.keys(d.bandit).length),' · perfil del rival: ',h('b',null,d.oppProf.humano?('torneos '+Math.round(d.oppProf.humano.tourn*100)+'%, agresividad '+d.oppProf.humano.aggr.toFixed(1)):'sin datos')),
    h('button',{class:'pri',style:'width:100%',disabled:AIP.busy,onclick:()=>trainAI(100)},AIP.busy?'Entrenando…':'Entrenar 100 partidas de autojuego'),
    h('button',{style:'width:100%;margin-top:8px',disabled:AIP.busy,onclick:()=>trainAI(500)},'Entrenar 500 partidas (más lento)'),
    AIP.msg?h('p',{style:'color:var(--mute)'},AIP.msg):null,
    h('h2',null,'Copia de seguridad'),
    h('textarea',{id:'aitxt',rows:5,style:'width:100%;font-size:12px',placeholder:'Pega aquí una IA exportada para importarla'},AIP.txt),
    h('div',{class:'btns'},h('button',{onclick:()=>{ AIP.txt=L.exportJSON(); aiScreen(); }},'Exportar'),h('button',{onclick:()=>{ try{ L.importJSON($('#aitxt').value); AIP.msg='IA importada.'; AIP.txt=''; }catch(e){ AIP.msg='No se pudo importar: '+e.message; } aiScreen(); }},'Importar'),h('button',{onclick:()=>{ L.reset(AIP.lv); L.save(); AIP.msg='IA '+L.LEVELS[AIP.lv].name+' reiniciada a cero.'; AIP.txt=''; aiScreen(); }},'Reiniciar')),
    h('div',{style:'height:12px'}),h('button',{style:'width:100%',onclick:()=>{G=null;render();}},'← Volver'));
  app.append(box);
}
function trainAI(total){
  if(AIP.busy)return; AIP.busy=true; AIP.msg='0 / '+total; aiScreen(); let done=0; const L=BB.AI.L; const m0=L.mode; L.mode='learn';
  const step=()=>{ const t0=Date.now(); while(done<total&&Date.now()-t0<60){ try{ L.trainGame(BB.Game,D,{level:AIP.lv}); }catch(e){ AIP.msg='Error en el entrenamiento: '+e.message; done=total; } done++; }
    L.save(); if(done<total){ AIP.msg=done+' / '+total; aiScreen(); setTimeout(step,0); } else { AIP.busy=false; L.mode=m0; AIP.msg='Entrenamiento terminado ('+total+' partidas). Total aprendido en nivel '+L.LEVELS[AIP.lv].name+': '+L.datas[AIP.lv].games+' partidas.'; aiScreen(); } };
  setTimeout(step,20);
}
// ---------- Jugar online (WebRTC, sin servidor) ----------
let ONL={step:'menu',team:'humanos',n:2,mine:'',their:'',status:'',err:'',guestTeam:null};
function leaveNet(){ try{ BBNet.close(); }catch(e){} NETG=false; HUMAN=0; G=null; REC=null; ONL.step='menu'; ONL.mine=''; ONL.their=''; ONL.err=''; ONL.status=''; render(); }
function netStart(r,seat){
  NETG=true; HUMAN=seat; REPAI=[]; BB.AI.L.mode='static'; sel=null; zoom=null; REC={coaches:r.coaches,seed:r.seed,ench:r.ench,rounds:r.rounds,ref:r.ref,answers:[],net:true};
  G=new BB.Game({coaches:r.coaches,seed:r.seed,data:D,enchanted:r.ench,rounds:r.rounds,referee:r.ref}); pump(); render();
}
function netMsg(m){
  if(m.t==='hello'&&BBNet.role==='host'){ ONL.guestTeam=m.team; ONL.status='Tu rival ha elegido '+(D.teams[m.team]?D.teams[m.team].name:m.team); hostStart(); return; }
  if(m.t==='start'&&BBNet.role==='guest'){ netStart(m.r,1); return; }
  if(m.t==='ans'&&G&&NETG){ if(m.n===REC.answers.length&&G.prompt&&G.prompt.coach!==HUMAN){ REC.answers.push(m.a); G.answer(m.a===null?undefined:m.a); pump(); render(); } }
}
function hostStart(){
  const teams=Object.keys(D.teams); const others=teams.filter(t=>t!==ONL.team&&t!==ONL.guestTeam); const seed=(Math.random()*1e9)|0;
  for(let i=others.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  const coaches=[{team:ONL.team,name:'Anfitrión',ai:false},{team:ONL.guestTeam,name:'Invitado',ai:false}]; for(let i=2;i<ONL.n;i++)coaches.push({team:others[i-2],name:'IA '+(i-1),ai:true});
  const r={coaches,seed,ench:cfg.ench,rounds:cfg.ext?6:cfg.abr?4:5,ref:cfg.ref}; BBNet.send({t:'start',r}); netStart(r,0);
}
function copyBtn(getTxt){ return h('button',{onclick:async()=>{ const t=getTxt(); try{ await navigator.clipboard.writeText(t); ONL.status='Código copiado.'; }catch(e){ ONL.status='Selecciona el texto y cópialo a mano.'; } if(navigator.share){ try{ await navigator.share({text:t}); }catch(e){} } onlineScreen(); }},'Copiar / compartir'); }
function onlineScreen(){
  const app=$('#app'); app.innerHTML=''; const teams=Object.keys(D.teams); const N=window.BBNet;
  BBNet.onmsg=netMsg; BBNet.onstate=s=>{ ONL.status='Estado: '+s; if(s==='conectado'&&BBNet.role==='guest'){ BBNet.send({t:'hello',team:ONL.team}); ONL.status='Conectado. Esperando a que el anfitrión empiece…'; } if(!G||!NETG)onlineScreen(); else render(); };
  const box=h('div',{class:'setup'},h('h1',null,'Jugar online'),
    h('p',{style:'color:var(--mute)'},'Conexión directa entre los dos móviles (sin servidor). Uno crea la partida y envía un código; el otro lo pega y devuelve otro código. Después se juega en tiempo real. Si estáis en redes muy restrictivas (p. ej. algunas operadoras móviles) puede no conectar: probad con wifi.'));
  if(!N||!N.supported()){ box.append(h('p',{style:'color:#d1584a'},'Este navegador no admite WebRTC.'),h('button',{onclick:()=>{G=null;render();}},'← Volver')); app.append(box); return; }
  if(ONL.step==='menu'){
    box.append(h('h2',null,'Tu equipo'),h('div',{class:'grid'},teams.map(t=>h('button',{class:ONL.team===t?'on':'',onclick:()=>{ONL.team=t;onlineScreen();}},D.teams[t].name))),
      h('h2',null,'Jugadores en la partida (los demás serán IA)'),h('div',{class:'grid',style:'grid-template-columns:repeat(4,1fr)'},[2,3,4,5].map(n=>h('button',{class:ONL.n===n?'on':'',onclick:()=>{ONL.n=n;onlineScreen();}},String(n)))),
      h('div',{style:'height:12px'}),h('button',{class:'pri',style:'width:100%',onclick:async()=>{ ONL.step='host'; ONL.mine=''; ONL.err=''; onlineScreen(); try{ ONL.mine=await BBNet.host(); }catch(e){ ONL.err=e.message; } onlineScreen(); }},'Crear partida'),
      h('button',{style:'width:100%;margin-top:8px',onclick:()=>{ONL.step='guest';ONL.their='';ONL.mine='';ONL.err='';onlineScreen();}},'Unirme a una partida'),
      h('button',{style:'width:100%;margin-top:8px',onclick:()=>{G=null;render();}},'← Volver'));
  } else if(ONL.step==='host'){
    box.append(h('h2',null,'1. Envía este código a tu rival'),ONL.mine?h('textarea',{readonly:true,rows:5,style:'width:100%;font-size:11px'},ONL.mine):h('p',null,'Generando código…'),ONL.mine?copyBtn(()=>ONL.mine):null,
      h('h2',null,'2. Pega aquí el código que te devuelva'),h('textarea',{id:'their',rows:5,style:'width:100%;font-size:11px'},ONL.their),
      h('button',{class:'pri',style:'width:100%;margin-top:8px',onclick:async()=>{ ONL.their=$('#their').value; try{ await BBNet.accept(ONL.their); ONL.err=''; ONL.status='Conectando…'; }catch(e){ ONL.err='Código no válido: '+e.message; } onlineScreen(); }},'Conectar'),
      h('p',{style:'color:var(--mute)'},ONL.status),ONL.err?h('p',{style:'color:#d1584a'},ONL.err):null,h('button',{style:'width:100%',onclick:leaveNet},'Cancelar'));
  } else if(ONL.step==='guest'){
    box.append(h('h2',null,'1. Elige tu equipo'),h('div',{class:'grid'},teams.map(t=>h('button',{class:ONL.team===t?'on':'',onclick:()=>{ONL.their=($('#their')||{}).value||ONL.their;ONL.team=t;onlineScreen();}},D.teams[t].name))),
      h('h2',null,'2. Pega el código del anfitrión'),h('textarea',{id:'their',rows:5,style:'width:100%;font-size:11px'},ONL.their),
      h('button',{class:'pri',style:'width:100%;margin-top:8px',onclick:async()=>{ ONL.their=$('#their').value; ONL.err=''; ONL.mine=''; onlineScreen(); try{ ONL.mine=await BBNet.join(ONL.their); }catch(e){ ONL.err='Código no válido: '+e.message; } onlineScreen(); }},'Generar mi código'),
      ONL.mine?h('div',null,h('h2',null,'3. Devuelve este código al anfitrión'),h('textarea',{readonly:true,rows:5,style:'width:100%;font-size:11px'},ONL.mine),copyBtn(()=>ONL.mine)):null,
      h('p',{style:'color:var(--mute)'},ONL.status),ONL.err?h('p',{style:'color:#d1584a'},ONL.err):null,h('button',{style:'width:100%',onclick:leaveNet},'Cancelar'));
  }
  app.append(box);
}
function hasSave(){ try{return !!localStorage.getItem('bb_save');}catch(e){return false;} }
function start(){
  const teams=Object.keys(D.teams); const seed=(Math.random()*1e9)|0; const others=teams.filter(t=>t!==cfg.team);
  for(let i=others.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  const coaches=[{team:cfg.team,name:'Tú',ai:false}]; for(let i=1;i<cfg.n;i++)coaches.push({team:others[i-1],name:'IA '+i,ai:true});
  NETG=false; HUMAN=0; REPAI=[]; BB.AI.L.mode='learn'; BB.AI.L.seed(seed^Date.now());
  REC={coaches,seed,ench:cfg.ench,rounds:cfg.ext?6:cfg.abr?4:5,ref:cfg.ref,answers:[],level:cfg.lvl}; G=new BB.Game({coaches,seed,data:D,enchanted:cfg.ench,rounds:REC.rounds,referee:cfg.ref}); G._lv=coaches.map(()=>cfg.lvl); sel=null; zoom=null; pump(); save(); render();
}
// ---------- tablero ----------
function playerEl(p,w){
  const hgt=248*w/160; const wrap=h('div',{class:'pc'+(p.standing?'':' down')}); wrap.style.setProperty('--cc',COL[p.owner]);
  const c=cardEl(p.def,w); c.style.setProperty('--cc',COL[p.owner]); c.style.borderColor=COL[p.owner]; wrap.append(c);
  if(!p.standing){ wrap.style.width=hgt+'px'; wrap.style.height=w+'px'; wrap.style.position='relative'; c.style.position='absolute'; c.style.left=((hgt-w)/2)+'px'; c.style.top=((w-hgt)/2)+'px'; c.style.transform='rotate(90deg)'; c.style.filter='grayscale(.8) brightness(.65)'; }
  const bd=[]; if(p.tokens&&p.tokens.length)bd.push('🎲'+p.tokens.length); if(p.blood)bd.push('🩸'+p.blood); if(p.disease)bd.push('☣'+p.disease); if(p.silenced)bd.push('🤐');
  if(bd.length)wrap.append(h('span',{class:'bd'},bd.join(' ')));
  if(p.m&&G.holds(p.m,p))wrap.append(h('span',{class:'ball'},'🏈'));
  wrap.addEventListener('click',ev=>{ev.stopPropagation();zoom=p.def;render();});
  return wrap;
}
function matchupEl(m){
  const side=h('div',{class:'side'});
  if(m.kind==='highlight'){ const cc=cardEl(m.card.def,74); if(m.flip)cc.style.transform='rotate(180deg)'; side.append(zoomable(cc,m.card.def)); }
  else side.append(zoomable(cardEl(m.card,74),m.card));
  if(m.stadium){ const st=h('div',{class:'stad'}); st.style.width='74px'; st.style.height='48px'; const sc=cardEl(m.stadium,46); sc.style.position='absolute'; st.append(sc); side.append(zoomable(st,m.stadium)); }
  const zs=h('div',{class:'zones'});
  const mk=(zone,label)=>{ const arr=zone==='T'?Object.values(m.T||{}).flat():m[zone]; return h('div',{class:'zone'},h('span',{class:'zl'},label),arr.map(p=>playerEl(p,52))); };
  if(m.kind==='tournament')zs.append(mk('T','Torneo')); else { zs.append(mk('L','Izq.')); zs.append(mk('R','Der.')); }
  const info=[]; for(const k of G.slotsOf(m)) info.push(m[k]?'🏈 '+cname(m[k].owner):'🏈 centro'); if(m.disease)info.push('☣×'+m.disease); if(m.ench)info.push('✨'+m.ench); if(G.refM===m)info.push('⚖ árbitro');
  return h('section',{class:'mu'},h('h4',null,h('span',null,mname(m)),h('span',{class:'pill'},info.join(' · '))),h('div',{class:'row'},side,zs));
}
function render(){
  const app=$('#app'); if(!G){setup();return;}
  const ex=app.querySelector('#board'); const st=ex?ex.scrollTop:0; app.innerHTML='';
  const c0=G.coaches[HUMAN];
  const top=h('div',{class:'top'},h('div',{class:'rd'},'R'+Math.max(1,G.round)+'/'+G.opts.rounds),
    h('div',{class:'chips'},G.coaches.map(c=>h('span',{class:'chip'+(c.i===HUMAN?' me':'')+(G.prompt&&G.prompt.coach===c.i?' act':'')},h('span',{style:'color:'+COL[c.i]},'● '),c.name+' ',h('b',null,c.fans),(G.coin===c.i?' 🪙':''),c.passed?' ⏸':''))),
    h('button',{style:'min-height:32px;padding:2px 8px',onclick:()=>{showRules=true;render();}},'📖'),h('button',{style:'min-height:32px;padding:2px 8px',onclick:()=>{showLog=!showLog;render();}},'📜'));
  app.append(top);
  if(G.spikeCard)app.append(h('div',{class:'week',onclick:()=>{zoom=G.spikeCard;render();}},'📰 '+(G.spikeCard.name||'')+(G.week&&G.week.length?' · '+G.week.join(', '):'')));
  if(!showLog&&G.log.length)app.append(h('div',{class:'log',onclick:()=>{showLog=true;render();}},G.log.slice(-2).map(l=>h('div',null,l))));
  if(showLog)app.append(h('div',{class:'log',style:'max-height:30%;overflow-y:auto'},G.log.slice(-25).reverse().map(l=>h('div',null,l))));
  const board=h('div',{id:'board'},(G.matchupsList||[]).map(matchupEl)); app.append(board); board.scrollTop=st;
  // mano
  const hand=h('div',{id:'hand'},h('div',{class:'hh'},h('span',null,'Mano ('+c0.hand.length+') · mazo '+c0.deck.length+' · desc. '+c0.discard.length),h('button',{style:'min-height:30px;padding:2px 8px',onclick:()=>{showUpg=true;render();}},'Mejoras ('+(c0.upg.staff.length+c0.upg.team.length)+')')),
    h('div',{class:'hs'},c0.hand.map(p=>{const e=cardEl(p.def,58);e.style.setProperty('--cc',COL[HUMAN]);return zoomable(e,p.def);})));
  app.append(hand);
  if(NETG&&window.BBNet&&!BBNet.open&&!G.over)app.append(h('div',{class:'sheet'},h('h3',null,'Conexión perdida'),h('p',null,'Se ha cortado la conexión con tu rival. Esta partida en red no se puede reanudar.'),h('div',{class:'btns'},h('button',{class:'pri',onclick:leaveNet},'Volver al menú'))));
  else if(G.over)app.append(endSheet()); else if(G.prompt&&G.prompt.coach===HUMAN)app.append(promptSheet(G.prompt));
  else if(NETG&&G.prompt)app.append(h('div',{class:'sheet'},h('h3',null,'Esperando a '+G.coaches[G.prompt.coach].name+'…'),h('p',{style:'color:var(--mute)'},'Tu rival está decidiendo.')));
  if(zoom){ app.append(h('div',{class:'overlay',onclick:()=>{zoom=null;render();}},zoomEl(zoom),h('button',null,'Cerrar'))); }
  if(showUpg)app.append(upgOverlay());
  if(showRules)app.append(rulesEl());
}
function zoomEl(def){
  const w=Math.min(340,window.innerWidth-40); const e=cardEl(def,w); const zi=window.BBZ&&window.BBZ[def.img];
  if(zi!=null){ const u='zs/'+String(zi>>2).padStart(3,'0')+'.jpg'; const im=new Image(); im.onload=()=>{ const d=h('div'); d.style.cssText='position:absolute;inset:0;border-radius:5px;background:url('+u+') '+((zi&1)?'100%':'0')+' '+((zi&2)?'100%':'0')+'/200% 200%;opacity:0;transition:opacity .15s'; e.append(d); requestAnimationFrame(()=>{d.style.opacity=1;}); }; im.src=u; }
  return e; }
function upgOverlay(){
  const c=G.coaches[HUMAN]; const cards=[...c.upg.staff,...c.upg.team];
  return h('div',{class:'overlay',style:'justify-content:flex-start;padding:20px 10px;overflow-y:auto',onclick:()=>{showUpg=false;render();}},h('h3',{style:'color:var(--acc)'},'Tus mejoras'),
    h('div',{style:'display:flex;flex-wrap:wrap;gap:8px;justify-content:center'},cards.length?cards.map(k=>{const e=cardEl(k.def,100); if(c.exhausted.has(k.id))e.style.opacity=.4; return e;}):h('p',null,'Aún no tienes mejoras.')),h('button',null,'Cerrar'));
}
function endSheet(){
  const w=G.winners||[]; return h('div',{class:'sheet'},h('h3',null,'Fin de la partida'),h('p',null,w.length?('Ganador: '+w.map(cname).join(', ')):'Sin ganador'),
    h('div',{class:'btns'},G.coaches.map(c=>h('div',null,'● ',c.name+' — ',h('b',null,c.fans+' aficionados'),' ('+D.teams[c.team].name+')')),h('button',{class:'pri',onclick:()=>{G=null;REC=null;save();render();}},'Nueva partida')));
}
// ---------- prompts ----------
const C=window.BB.AI.findCard;
function handCard(id){return C(G,id);}
function cardChoices(ids,cb,w){ return h('div',{class:'cards'},ids.map(id=>{const c=handCard(id); if(!c)return null; return h('button',{class:'cardbtn',onclick:()=>cb(id)},cardEl(c.def,w||70),c.def.name);})); }
function yn(q,sub,yes,no,cb){ return sheet(q,sub,h('div',{class:'btns row'},h('button',{class:'pri',style:'flex:1',onclick:()=>cb(true)},yes||'Sí'),h('button',{style:'flex:1',onclick:()=>cb(false)},no||'No'))); }
function sheet(title,sub,...ch){ return h('div',{class:'sheet'},h('h3',null,title),sub?h('p',null,sub):null,...ch); }
const EVT={trample:'Pisotear: ¿volver a placar?',minotaurRetaliate:'¿Placar de vuelta?',score:'Fase de Marcador: ¿usar esta mejora?',tieWin:'Empate: ¿usar la mejora para ganar?',enchantedBall:'Usar la habilidad del balón encantado',payoutSection:'Sustituir esta recompensa por 3 aficionados'};
function promptSheet(p){
  const t=p.type;
  if(t==='turn'){
    const hand=G.coaches[HUMAN].hand; const ok=new Set(p.commits.map(x=>x.pid));
    const cards=h('div',{class:'cards'},hand.filter(x=>ok.has(x.id)).map(x=>h('button',{class:'cardbtn'+(sel===x.id?' sel':''),onclick:()=>{sel=sel===x.id?null:x.id;render();}},cardEl(x.def,56),x.def.name+' '+x.def.up+'/'+x.def.down)));
    const dests=sel?p.commits.filter(x=>x.pid===sel).map(x=>{const m=G.findM(x.m); return h('button',{onclick:()=>ans(x)},'→ '+mname(m)+' · '+(x.zone==='T'?'torneo':x.zone==='L'?'zona izq.':'zona der.'));}):[h('p',null,'Elige una carta de tu mano.')];
    return sheet('Tu turno','Juega un jugador en un enfrentamiento o pasa.',cards,h('div',{class:'btns'},dests,h('button',{onclick:()=>ans({pass:true})},'Pasar (y descartar)'),(p.squig||[]).map(id=>h('button',{onclick:()=>ans({squig:id})},'Descartar parte suelta del Giant Squig y robar'))));
  }
  if(t==='action'){ return sheet('Acción de mejora','Puedes agotar una mejora.',h('div',{class:'btns'},p.actions.map(a=>h('button',{onclick:()=>ans({id:a.id})},a.name)),h('button',{onclick:()=>ans({skip:true})},'Sin acción'))); }
  if(t==='tackle'){ const att=C(G,p.pid); return sheet('Placaje'+(p.piling?' (Arrollar)':'')+(p.mandatory?' (obligatorio)':''),(att?att.def.name:'')+' placa a…',cardChoices(p.targets,id=>ans({target:id}),70),p.mandatory?null:h('div',{class:'btns'},h('button',{onclick:()=>ans({skip:true})},'No placar'))); }
  if(t==='notice'){ return sheet('Aviso',p.text,h('div',{class:'btns'},h('button',{class:'pri',onclick:()=>ans(true)},'OK'))); }
  if(t==='chooseDie'){ return sheet('Elige un dado','Resultado del placaje',h('div',{class:'btns'},p.dice.map((d,i)=>h('button',{onclick:()=>ans(i)},FACE[d])))); }
  if(t==='dodge'){ return yn('¿Repetir la tirada?','Dados: '+p.dice.map(d=>FACE[d]).join(' · '),'Repetir','Mantener',v=>ans(v)); }
  if(t==='guard'){ const tg=C(G,p.target); return sheet('Defensa','¿Quién recibe el placaje contra '+(tg?tg.def.name:'')+'?',cardChoices(p.guards,id=>ans(id),70),h('div',{class:'btns'},h('button',{onclick:()=>ans(null)},'Nadie'))); }
  if(t==='fend'){ return sheet('Rechazar','Pon de pie a un compañero derribado',cardChoices(p.options,id=>ans(id),70),h('div',{class:'btns'},h('button',{onclick:()=>ans(null)},'Ninguno'))); }
  if(t==='respond'){ return yn(p.name,EVT[p.evt]||(p.info||('Evento: '+p.evt)),'Usar','No usar',v=>ans(v)); }
  if(t==='pick'){ return sheet(p.label,null,h('div',{class:'btns'},p.options.map(o=>h('button',{onclick:()=>ans(o.id)},o.label)),p.optional?h('button',{onclick:()=>ans(null)},'Ninguno'):null)); }
  if(t==='draft'){ return sheet('Elige 1 carta','El resto va al fondo del mazo',h('div',{class:'cards'},p.cards.map((c,i)=>h('button',{class:'cardbtn',onclick:()=>ans(i)},cardEl(c.def,96),c.def.name)))); }
  if(t==='either'){ const nm={F:'aficionado',S:'estrella',T:'mejora de equipo',U:'mejora de personal',K:'contrato',PEN:'sanción'}; return sheet('Elige una recompensa',null,h('div',{class:'btns'},p.options.map((o,i)=>h('button',{onclick:()=>ans(i)},o.map(x=>x[1]+' '+(nm[x[0]]||x[0])).join(' + '))))); }
  if(t==='useDowned'){ const pl=C(G,p.pid); return yn('Habilidad de derribado',(pl?pl.def.name+': ':'')+(ICON[p.icon]||p.icon),'Usar','No',v=>ans(v)); }
  if(t==='skillSet'){ return sheet('Elige un conjunto de habilidades',null,h('div',{class:'btns'},p.sets.map((s,i)=>h('button',{onclick:()=>ans(i)},s.map(x=>ICON[x]||x).join('  →  '))))); }
  if(t==='foulTarget'){ return sheet('Falta','¿A qué entrenador?',h('div',{class:'btns'},p.options.map(i=>h('button',{onclick:()=>ans(i)},cname(i))))); }
  if(t==='foulCard'){ return sheet('Falta: carta de '+cname(p.victim),p.name+' ('+p.up+'/'+p.down+')',h('div',{class:'btns'},h('button',{onclick:()=>ans('keep')},'Devolver a su mano'),h('button',{class:'pri',onclick:()=>ans('discard')},'Descartar'))); }
  if(t==='stealBall'){ return yn('Robar balón','¿Quitar el balón en vez de derribar?','Robar','Placar normal',v=>ans(v)); }
  if(t==='passKeep'){ return yn('Pase','¿Pasar el balón a este jugador?','Sí','No',v=>ans(v?'move':false)); }
  if(t==='dumpOff'){ return sheet('Pase precipitado','¿A quién das el balón?',cardChoices(p.options,id=>ans(id),70),h('div',{class:'btns'},h('button',{onclick:()=>ans(null)},'A nadie'))); }
  if(t==='freebooter'){ return sheet('Independiente','Elige la carta que sale de tu mazo',cardChoices(p.options,id=>ans(id),64)); }
  if(t==='tieBreak'){ return sheet('Desempate','Decide quién gana el torneo',h('div',{class:'btns'},p.options.map(i=>h('button',{onclick:()=>ans(i)},cname(i))))); }
  if(t==='discardOne'){ return sheet('Descarta 1 carta',null,cardChoices(p.hand,id=>ans(id),70)); }
  if(t==='discardAny'){ const ch=window._disc=window._disc||new Set(); const cards=h('div',{class:'cards'},G.coaches[HUMAN].hand.map(x=>h('button',{class:'cardbtn'+(ch.has(x.id)?' sel':''),onclick:()=>{ch.has(x.id)?ch.delete(x.id):ch.add(x.id);render();}},cardEl(x.def,70),x.def.name)));
    return sheet('Pasas: descarta cartas','Elige las que quieras descartar (opcional).',cards,h('div',{class:'btns'},h('button',{class:'pri',onclick:()=>{const a=[...ch];window._disc=null;ans(a);}},'Confirmar ('+ch.size+')'))); }
  return sheet('Decisión',t,h('div',{class:'btns'},h('button',{class:'pri',onclick:()=>ans(BB.AI.suggest(G,p))},'Decidir automáticamente')));
}
window.addEventListener('load',()=>{ document.documentElement.style.height='100%'; render(); });
window.BBUI={render,start:()=>start(),ans:v=>ans(v),get HUMAN(){return HUMAN;},get REC(){return REC;},get NETG(){return NETG;},get G(){return G;},setCfg:o=>Object.assign(cfg,o)};
})();
