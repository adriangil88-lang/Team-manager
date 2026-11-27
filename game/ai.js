/* IA: BB.AI.answer(game, prompt) -> respuesta para cualquier tipo de prompt del engine. */
(function(root){
'use strict';
const BB=root.BB||require('./engine.js');
const ORD={down:0,miss:1,self:2};
function findCard(g,id){
  for(const c of g.coaches){ for(const k of ['hand','deck','discard']){ const x=c[k].find(z=>z.id===id); if(x)return x; } }
  for(const m of g.matchupsList||[]){ const x=g.playersAt(m).find(z=>z.id===id); if(x)return x; }
  return null;
}
const val=d=>d?(d.up*2+d.down):0;
const iconVal=t=>({F:1,S:3,T:2,U:2,K:1.5,PEN:-3}[t]||0);
function turn(g,p){
  const c=g.coaches[p.coach]; const cm=p.commits; if(!cm.length)return {pass:true};
  let best=null,bs=-1e9;
  for(const x of cm){ const card=c.hand.find(h=>h.id===x.pid); if(!card)continue; const m=g.findM(x.m); if(!m)continue;
    let s=val(card.def)*1.0; const mine=g.playersAt(m,c.i).length, rivals=g.playersAt(m).length-mine;
    for(const k of g.slotsOf(m)){ s+=m[k]&&m[k].owner!==c.i?1.5:0; s+=m[k]===null?0.5:0; } s-=mine*1.2; s+=rivals*0.3;
    if(m.kind==='tournament')s+=1.5; if(m.kind==='highlight'){ const d=m.card.def; const z=x.zone==='R'?d.R:d.L; const zl=Array.isArray(z)?z:(z&&z.or?[z.or[0]]:[]); for(const it of zl){ if(Array.isArray(it)&&typeof it[0]==='string')s+=iconVal(it[0])*it[1]; else if(Array.isArray(it))for(const q of it)s+=iconVal(q[0])*q[1]; } }
    s+=(g.rand()-0.5)*0.8; if(s>bs){bs=s;best=x;} }
  if(!best)return {pass:true};
  if(c.hand.length>1&&bs<-3&&g.rand()<0.5)return {pass:true};
  return best;
}
function tackle(g,p){
  const att=findCard(g,p.pid); let best=null,bs=-1e9;
  for(const id of p.targets){ const t=findCard(g,id); if(!t)continue; const [a,b]=g.tackleDiff(att,t); let s=(a-b)*1.5+(g.holds(t.m,t)?3:0)+(t.standing?1:-1)+(t.def.star?1:0); if(s>bs){bs=s;best=t;} }
  if(!best)return {skip:true}; const [a,b]=g.tackleDiff(att,best); if(a<b&&g.rand()<0.5&&!g.holds(best.m,best))return {skip:true};
  return {target:best.id};
}
const A={
turn,
tackle,
action(g,p){ return p.actions.length?{id:p.actions[0].id}:{skip:true}; },
chooseDie(g,p){ return -1; },
dodge(g,p){ return p.dice.includes('down'); },
guard(g,p){ const t=findCard(g,p.target); if(t&&t.m&&(g.holds(t.m,t)||t.standing&&t.def.star))return p.guards[0]; return g.rand()<0.4?p.guards[0]:null; },
fend(g,p){ return p.options[0]; },
pick(g,p){
  const L=p.label||''; const ids=p.options.map(o=>o.id);
  if(ids.includes('keep')&&ids.includes('discard')) return L.startsWith('Ficha: ')&&/Poder [123]|Bandera/.test(L)?'keep':(L.includes('Expulsión')||L.includes('Sanción')?'keep':'keep');
  if(/^Sacrificar/.test(L)||/^Descarta ficha|^Descartar ficha/.test(L)) return p.optional?null:ids[0];
  if(/^Descarta 1 carta|Descarta/.test(L)&&!/ficha/i.test(L)) return ids[ids.length-1];
  if(p.optional&&/^Mover a /.test(L)) return null;
  return ids[0];
},
respond(g,p){ if(p.evt==='payoutSection')return false; return true; },
draft(g,p){ if(p.kind!=='star')return 0; let bi=0,bs=-1; p.cards.forEach((c,i)=>{const s=val(c.def)+(c.def.abilities.includes('freebooter')?0.5:0); if(s>bs){bs=s;bi=i;}}); return bi; },
either(g,p){ let bi=0,bs=-1e9; p.options.forEach((o,i)=>{ const s=o.reduce((a,x)=>a+iconVal(x[0])*x[1],0); if(s>bs){bs=s;bi=i;} }); return bi; },
freebooter(g,p){ let b=p.options[0],bs=1e9; for(const id of p.options){ const c=findCard(g,id); const s=c?val(c.def):0; if(s<bs){bs=s;b=id;} } return b; },
useDowned(g,p){ return true; },
foulTarget(g,p){ return p.options[0]; },
foulCard(g,p){ return p.up+p.down>=3?'discard':'keep'; },
stealBall(g,p){ return true; },
discardAny(g,p){ return []; },
discardOne(g,p){ let b=p.hand[0],bs=1e9; for(const id of p.hand){ const c=findCard(g,id); const s=c?val(c.def)+(c.def.star?3:0):0; if(s<bs){bs=s;b=id;} } return b; },
passKeep(g,p){ const pl=findCard(g,p.pid); const m=pl.m; const h=g.slotsOf(m).map(k=>m[k]).find(x=>x&&x!==pl&&x.owner===pl.owner)||m.ball; return !!(h&&pl.def.up>h.def.up); },
skillSet(g,p){ const W={tackle:3,pass:2,cheat:2,foul:1.5,sprint:1}; let bi=0,bs=-1; p.sets.forEach((s,i)=>{const v=s.reduce((a,x)=>a+(W[x]||1),0); if(v>bs){bs=v;bi=i;}}); return bi; },
tieBreak(g,p){ return p.options.includes(p.coach)?p.coach:p.options[0]; },
dumpOff(g,p){ let b=p.options[0],bs=-1; for(const id of p.options){ const c=findCard(g,id); const s=c?val(c.def):0; if(s>bs){bs=s;b=id;} } return b; },
throwTeammate(g,p){ if(g.rand()<0.5||!p.targets.length)return null; return {pid:p.players[0],m:p.targets[0]}; },
pumpkin(g,p){ return p.options[0]; },
pumpkinToken(g,p){ return 0; },
redCard(g,p){ let b=p.options[0],bs=1e9; for(const id of p.options){ const c=findCard(g,id); const s=c?val(c.def):0; if(s<bs){bs=s;b=id;} } return b; },
returnUpgrade(g,p){ return p.options[p.options.length-1]; },
optionalCheat(g,p){ return false; },
foulInstead(g,p){ return false; },
cursedBallPick(g,p){ return p.options[0]; },
blackoutPick(g,p){ return p.options[0]; },
yellowPick(g,p){ return p.options[0]; },
standOne(g,p){ return p.options[0]; }
};
A.notice=()=>true;
function answer(g,p){ const f=A[p.type]; if(!f){ return undefined; } return f(g,p); }
root.BB.AI={answer,findCard};
if(typeof module!=='undefined')module.exports=root.BB.AI;
})(typeof window!=='undefined'?window:globalThis);
