/* IA con autoaprendizaje y adaptativa.
   - Política de "turno" (qué jugador comprometer y dónde, o pasar): softmax lineal sobre rasgos, entrenada con
     gradiente de política (REINFORCE con línea base) a partir del resultado de cada partida y, además, de cada ronda
     (aprendizaje en la propia partida).
   - Decisiones opcionales (responder, esquivar, placar o no, guardia, sí/no de cartas...): bandido contextual por
     tipo de decisión + fase de la partida + si va ganando/perdiendo.
   - Adaptación al rival humano: perfil del rival (frecuencia de torneos, agresividad) como rasgos extra y pesos
     delta por tipo de rival que aprenden más rápido que los globales.
   - Persistencia en localStorage (clave bb_ai), exportable/importable y entrenable por autojuego (L.train).
   En PvP (modo 'static') no se usa nada de esto: el motor debe ser idéntico en ambos clientes. */
(function(root){
'use strict';
const BB=root.BB||require('./engine.js'); const AI=BB.AI; const baseAnswer=AI.answer;
function mulb(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const FE=['v','ballRival','ballFree','mine','rivals','tourn','payout','lateV','oppT','oppA','pass'];
const INIT={v:1,ballRival:1.5,ballFree:.5,mine:-1.2,rivals:.3,tourn:1.5,payout:1,lateV:0,oppT:0,oppA:0,pass:-3};
const val=d=>d?(d.up*2+d.down):0;
const iconVal=t=>({F:1,S:3,T:2,U:2,K:1.5,PEN:-3,X:1,B:1}[t]||0);
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
const LEVELS={
  facil:{name:'Fácil',  sharp:0.08,T:1.0,eps:0.5,greedy:0,  mask:['oppT','oppA','lateV'],dev:0.4},
  medio:{name:'Medio',  sharp:0.3, T:0.9,eps:0.28,greedy:0.15,mask:['oppA'],dev:1},
  dificil:{name:'Difícil',sharp:1.0,T:0.6,eps:0.04,greedy:0.5,mask:[],dev:8}
};
const LV=Object.keys(LEVELS);
const L={ mode:'learn', level:'dificil', explore:false, noLearn:false, rng:mulb(12345), data:null, datas:{}, LEVELS };
AI.L=L;
function fresh(){ return {v:1,games:0,wins:0,base:0,theta:Object.assign({},INIT),opp:{},oppProf:{},bandit:{}}; }
const key=lv=>'bb_ai_'+lv;
function fix(d){ if(!d||d.v!==1||!d.theta)return fresh(); for(const k of FE) if(d.theta[k]===undefined)d.theta[k]=INIT[k]; d.opp=d.opp||{}; d.oppProf=d.oppProf||{}; d.bandit=d.bandit||{}; return d; }
L.setLevel=function(lv){ if(!LEVELS[lv])lv='dificil'; L.level=lv; L.data=L.datas[lv]; try{ root.localStorage.setItem('bb_ai_level',lv); }catch(e){} return lv; };
L.reset=function(lv){ for(const l of (lv?[lv]:LV)){ L.datas[l]=fresh(); } L.data=L.datas[L.level]; };
L.load=function(){
  const init=BB.LEARN_INIT||{};
  for(const lv of LV){ let d=null; try{ d=JSON.parse(root.localStorage.getItem(key(lv))||'null'); }catch(e){}
    if(!d&&lv==='dificil'){ try{ d=JSON.parse(root.localStorage.getItem('bb_ai')||'null'); }catch(e){} }   // migración de la versión anterior
    if(!d&&init[lv])d=JSON.parse(JSON.stringify(init[lv])); if(!d&&lv==='dificil'&&init.v===1)d=JSON.parse(JSON.stringify(init));
    L.datas[lv]=fix(d); }
  let lv='dificil'; try{ lv=root.localStorage.getItem('bb_ai_level')||'dificil'; }catch(e){} L.level=LEVELS[lv]?lv:'dificil'; L.data=L.datas[L.level];
};
L.save=function(){ try{ for(const lv of LV)root.localStorage.setItem(key(lv),JSON.stringify(L.datas[lv])); }catch(e){} };
L.exportJSON=()=>JSON.stringify({v:2,levels:L.datas});
L.importJSON=function(t){ const d=JSON.parse(t); if(d&&d.v===2&&d.levels){ for(const lv of LV)if(d.levels[lv])L.datas[lv]=fix(d.levels[lv]); } else if(d&&d.v===1&&d.theta){ L.datas[L.level]=fix(d); } else throw new Error('formato no válido'); L.data=L.datas[L.level]; L.save(); };
L.seed=function(n){ L.rng=mulb(n>>>0); };
L.load();
// nivel de cada asiento de IA en una partida (por defecto, el nivel elegido)
const lvOf=(g,i)=>{ g._lv=g._lv||g.coaches.map(()=>L.level); return g._lv[i]||L.level; };
const DAT=(g,i)=>L.datas[lvOf(g,i)]; const PAR=(g,i)=>LEVELS[lvOf(g,i)];

// ---------- perfil del rival ----------
function oppKey(g,i){ return g.coaches.some((c,j)=>j!==i&&!c.ai)?'humano':'ia'; }
function prof(g,i){ const k=oppKey(g,i); const D=DAT(g,i); return D.oppProf[k]||(D.oppProf[k]={n:0,tourn:0.3,aggr:1}); }
// observar decisiones del humano (lo llama la UI): actualiza su perfil con media móvil
AI.observe=function(g,p,a){
  try{ if(p.type!=='turn'||!a||a.pass||!g.coaches[p.coach]||g.coaches[p.coach].ai)return;
    const m=g.findM(a.m); if(!m)return; const rivals=g.playersAt(m).filter(q=>q.owner!==p.coach).length;
    for(const lv of LV){ const P=L.datas[lv].oppProf.humano||(L.datas[lv].oppProf.humano={n:0,tourn:0.3,aggr:1}); const k=Math.min(0.1,1/(P.n+3)); P.n++;
      P.tourn+=k*((m.kind==='tournament'?1:0)-P.tourn); P.aggr+=k*(rivals-P.aggr); }
  }catch(e){}
};

// ---------- política de turno ----------
function phi(g,c,x,pf,mask){
  const card=c.hand.find(h=>h.id===x.pid); const m=g.findM(x.m); if(!card||!m)return null;
  const f={}; for(const k of FE)f[k]=0;
  f.v=val(card.def); const mine=g.playersAt(m,c.i).length; const rivals=g.playersAt(m).length-mine;
  for(const k of g.slotsOf(m)){ if(m[k]&&m[k].owner!==c.i)f.ballRival+=1; if(m[k]===null)f.ballFree+=1; }
  f.mine=mine; f.rivals=rivals; f.tourn=m.kind==='tournament'?1:0;
  if(m.kind==='highlight'){ const d=m.card.def; const z=x.zone==='R'?d.R:d.L; const zl=Array.isArray(z)?z:(z&&z.or?[z.or[0]]:[]);
    for(const it of zl){ if(Array.isArray(it)&&typeof it[0]==='string')f.payout+=iconVal(it[0])*it[1]; else if(Array.isArray(it))for(const q of it)f.payout+=iconVal(q[0])*q[1]; } }
  f.lateV=f.v*(g.round/(g.opts.rounds||5)); f.oppT=f.tourn*pf.tourn; f.oppA=rivals*pf.aggr; for(const k of mask)f[k]=0; return f;
}
function dot(th,f){ let s=0; for(const k of FE)s+=(th[k]||0)*(f[k]||0); return s; }
function effTheta(D,key){ const o=D.opp[key]; const t={}; for(const k of FE)t[k]=D.theta[k]+(o?(o[k]||0):0); return t; }
function logOf(g){ if(!g._lg){ g._lg={round:g.round,fans0:g.coaches.map(c=>c.fans),turn:[],bandit:[],allTurn:[],allBandit:[],done:false}; } return g._lg; }
const logTurn=(lg,e)=>{ lg.turn.push(e); lg.allTurn.push(e); }; const logBandit=(lg,e)=>{ lg.bandit.push(e); lg.allBandit.push(e); };
function turn(g,p){
  const c=g.coaches[p.coach]; const cm=p.commits; if(!cm.length)return {pass:true};
  const lg=logOf(g); const key=oppKey(g,c.i); const D=DAT(g,c.i), P=PAR(g,c.i); const th=effTheta(D,key); const pf=prof(g,c.i); const SH=P.sharp;
  const opts=[]; for(const x of cm){ const f=phi(g,c,x,pf,P.mask); if(f)opts.push({x,f,z:SH*dot(th,f)}); }
  if(!opts.length)return {pass:true};
  if(c.hand.length>1){ const f={}; for(const k of FE)f[k]=0; f.pass=1; opts.push({x:null,f,z:SH*dot(th,f)}); }
  const T=L.explore?1.0:P.T; const mx=Math.max(...opts.map(o=>o.z)); let tot=0; for(const o of opts){ o.w=Math.exp((o.z-mx)/T); tot+=o.w; } for(const o of opts)o.pi=o.w/tot;
  let r=L.rng()*tot, ch=opts[opts.length-1]; if(L.explore||L.rng()>=P.greedy){ for(const o of opts){ r-=o.w; if(r<=0){ch=o;break;} } } else { ch=opts.reduce((a,b)=>b.z>a.z?b:a); }
  logTurn(lg,{coach:c.i,key,T,sh:SH,opts:opts.map(o=>({f:o.f,pi:o.pi})),ch:opts.indexOf(ch)});
  return ch.x?ch.x:{pass:true};
}

// ---------- decisiones opcionales (bandido) ----------
const norm=s=>String(s||'').replace(/\([^)]*\)/g,'').replace(/\d+/g,'#').replace(/[¿?¡!:]/g,'').trim().slice(0,44);
function ctxKey(g,i){ const r=g.round/(g.opts.rounds||5); const f=g.coaches.map(c=>c.fans); const mean=f.reduce((a,b)=>a+b,0)/f.length; const d=f[i]-mean; return 'r'+(r<0.45?0:r<0.8?1:2)+'l'+(d<-3?-1:d>3?1:0); }
function bandit(g,p,key,a0,a1){
  const c=g.coaches[p.coach]; const B=DAT(g,c.i).bandit; const k=key+'|'+ctxKey(g,c.i); const s=B[k]||(B[k]={n:[0,0],s:[0,0]});
  const N=s.n[0]+s.n[1]; const q=a=>s.s[a]/(s.n[a]+2)+(L.explore?0.35:0.05)*Math.sqrt(Math.log(N+2)/(s.n[a]+1))+(a===0?0.01:0);
  let act=q(1)>q(0)?1:0; if(L.rng()<(L.explore?0.2:PAR(g,c.i).eps))act=L.rng()<0.5?0:1;
  logBandit(logOf(g),{coach:c.i,k,act}); return act?a1:a0;
}
function learned(g,p){
  const t=p.type; const a0=baseAnswer(g,p);
  switch(t){
    case 'dodge': case 'useDowned': case 'optionalCheat': case 'foulInstead': return bandit(g,p,t,a0,!a0);
    case 'respond': if(p.evt==='payoutSection')return a0; return bandit(g,p,'respond:'+(p.evt||''),a0,!a0);
    case 'guard': return bandit(g,p,'guard',a0,a0?null:(p.guards&&p.guards[0]));
    case 'tackle': { const alt=(a0&&a0.skip)?(p.targets.length?{target:p.targets[0]}:a0):{skip:true}; if(p.mandatory)return a0; return bandit(g,p,'tackle',a0,alt); }
    case 'pick': { const ids=(p.options||[]).map(o=>o.id); if(ids.length===2&&ids.includes('y')&&ids.includes('n'))return bandit(g,p,'yn:'+norm(p.label),a0,a0==='y'?'n':'y');
      if(p.optional&&ids.length){ return bandit(g,p,'opt:'+norm(p.label),a0,a0===null?ids[0]:null); } return a0; }
    default: return a0;
  }
}
function answerLearn(g,p){
  if(!g.coaches[p.coach]||!g.coaches[p.coach].ai||(g._baseSeats&&g._baseSeats.includes(p.coach)))return baseAnswer(g,p);
  const lg=logOf(g); if(lg.round!==g.round)flushRound(g,lg);
  if(p.type==='turn')return turn(g,p);
  return learned(g,p);
}
// En solitario la IA usa su propio generador de azar: no toca el de la partida, así reanudar una partida guardada reproduce exactamente el mismo estado.
// En PvP (modo 'static') usa el azar compartido, idéntico en los dos clientes.
AI.answer=function(g,p){
  if(L.mode==='static')return baseAnswer(g,p);
  const sv=g.rnd; g.rnd=L.rng; try{ return answerLearn(g,p); } finally{ g.rnd=sv; }
};
AI.baseAnswer=baseAnswer;
// sugerencia para el jugador humano: no debe consumir el azar compartido de la partida (si no, en PvP los clientes se desincronizarían)
AI.suggest=function(g,p){ const st=g.rnd.get(); try{ return AI.answer(g,p); } finally{ g.rnd.set(st); } };

// ---------- aprendizaje ----------
function margin(fans,i,scale){ const o=fans.filter((_,j)=>j!==i); const m=o.reduce((a,b)=>a+b,0)/Math.max(1,o.length); return clip((fans[i]-m)/scale,-1,1); }
function update(D,entries,R,wt,aG,aO){
  const dv=LEVELS[LV.find(l=>L.datas[l]===D)||'dificil'].dev;
  const b=D.base; const adv=(R-b)*wt;
  for(const e of entries.turn){ const o=D.opp[e.key]||(D.opp[e.key]={}); const n=e.opts.length; const Fm={}; for(const k of FE)Fm[k]=0;
    for(const op of e.opts)for(const k of FE)Fm[k]+=op.pi*op.f[k]; const ch=e.opts[e.ch];
    for(const k of FE){ const gr=(ch.f[k]-Fm[k])*(e.sh||1)/e.T*adv; if(!gr)continue; D.theta[k]=clip(D.theta[k]+aG*gr,Math.max(-8,INIT[k]-dv),Math.min(8,INIT[k]+dv)); o[k]=clip((o[k]||0)+aO*gr,-3,3); } }
  for(const e of entries.bandit){ const s=D.bandit[e.k]; if(!s)continue; s.n[e.act]++; s.s[e.act]+=clip(R,-1,1)*wt; }
}
function flushRound(g,lg){
  // recompensa de la ronda que termina: variación de aficionados respecto a los rivales
  const f1=g.coaches.map(c=>c.fans); const d=f1.map((x,i)=>x-lg.fans0[i]);
  for(const c of g.coaches){ if(!c.ai)continue; const mine={turn:lg.turn.filter(e=>e.coach===c.i),bandit:lg.bandit.filter(e=>e.coach===c.i)};
    if(!L.noLearn&&(mine.turn.length||mine.bandit.length)){ const R=margin(d,c.i,6); update(DAT(g,c.i),mine,R,0.25,0.004,0.01); } }
  lg.turn=[]; lg.bandit=[]; lg.round=g.round; lg.fans0=f1;
}
AI.finish=function(g,opts){
  if(L.mode!=='learn'||!g._lg||g._lg.done||!g.over)return; const lg=g._lg; lg.done=true; if(L.noLearn)return;
  const fans=g.coaches.map(c=>c.fans); const win=new Set(g.winners||[]);
  // el resultado final se atribuye a todas las decisiones de la partida
  const all={turn:lg.allTurn,bandit:lg.allBandit};
  for(const c of g.coaches){ if(!c.ai)continue; const mine={turn:all.turn.filter(e=>e.coach===c.i),bandit:all.bandit.filter(e=>e.coach===c.i)};
    const D=DAT(g,c.i); const R=margin(fans,c.i,12)+(win.has(c.i)?0.5:0); update(D,mine,R,1,0.02,0.05); D.base+=0.02*(R-D.base); if(win.has(c.i))D.wins++; for(const k of FE)D.theta[k]*=0.9995; D.games++; }
  if(!opts||opts.save!==false)L.save();
};
// ---------- autojuego (entrenamiento) ----------
L.trainGame=function(Game,D,o){
  o=o||{}; const n=o.n||2+Math.floor(L.rng()*4); const teams=Object.keys(D.teams); const pick=[];
  while(pick.length<n){ const t=teams[Math.floor(L.rng()*teams.length)]; if(!pick.includes(t))pick.push(t); }
  const g=new Game({coaches:pick.map(t=>({team:t,ai:true})),seed:(L.rng()*1e9)|0,data:D,enchanted:L.rng()<0.3,rounds:o.rounds||5,referee:L.rng()<0.5}); g._lv=pick.map((_,i)=>(o.levels&&o.levels[i])||o.level||L.level);
  const oldE=L.explore; L.explore=o.explore!==false; let st=0;
  while(g.prompt&&st++<40000){ g.answer(AI.answer(g,g.prompt)); }
  L.explore=oldE; if(g.over)AI.finish(g,{save:false}); return g;
};
L.train=function(Game,D,games,o){ for(let i=0;i<games;i++)L.trainGame(Game,D,o); L.save(); return L.data.games; };
L.summary=function(){ const o={}; for(const lv of LV){ const d=L.datas[lv]; o[lv]={partidas:d.games,victorias:d.wins,decisiones_bandido:Object.keys(d.bandit).length,theta:d.theta,perfil_rival:d.oppProf}; } return o; };
if(typeof module!=='undefined')module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
