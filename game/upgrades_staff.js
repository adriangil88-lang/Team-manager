/* Mejoras del cuadro técnico (56 cartas, 36 únicas). */
(function(root){
'use strict';
const BB=root.BB||require('./engine.js'); const FX=BB.FX=BB.FX||{}; const H=BB.helpers;
const {mine,myMs,turnPlayer}=H;
const pl=a=>a.map(p=>({id:p.id,label:p.def.name+(p.owner!=null?' (J'+(p.owner+1)+')':'')}));
const byId=(a,o)=>o&&a.find(z=>z.id===o.id);
const mlabel=m=>({id:m.idx,label:m.card.def?m.card.def.name:m.card.name});
const discardCard=(g,c,card)=>{ const i=c.upg.staff.indexOf(card); if(i>=0){c.upg.staff.splice(i,1);g.staffDeck.push(card);} };
const isStar=p=>p.def.star&&!p.def.abilities.includes('freebooter');
const isIndep=p=>p.def.abilities.includes('freebooter');
const end1=function*(g,c){g.gainFans(c,1);};
const skillTrainer=(icon)=>({end:end1,act:{can:(g,c)=>!!turnPlayer(g,c),run:function*(g,c){yield* H.useSkill(g,c,icon);}}});
const winsBy=(g,m,info,i)=>H.isWinner(g,m,info,i);
Object.assign(FX,{
st_sobG:{act:{can:(g,c)=>c.fans>=0,run:function*(g,c){ g.gainFans(c,-2); const ps=[]; for(let k=0;k<2;k++){ if(!g.penaltyDeck.length)g.penaltyDeck=g.shuffle(g.penaltyDiscard.splice(0)); const p=g.penaltyDeck.shift(); if(p)ps.push(p);} if(!ps.length)return;
  const a=yield* g.pick(c.i,'Sanción a entregar (la otra se descarta)',ps.map(p=>({id:p.id,label:p.def.name}))); const keep=byId(ps,a)||ps[0];
  const t=yield* g.pick(c.i,'Entrenador que la recibe',g.coaches.map(x=>({id:x.i,label:x.name||('J'+(x.i+1))}))); const tc=g.coaches[t?t.id:0];
  for(const p of ps)if(p!==keep)g.penaltyDiscard.push(p);
  yield* g.receivePenalty(tc,keep); }}},
st_hech:{act:{can:(g,c)=>g.matchupsList.some(m=>g.playersAt(m,c.i).some(p=>p.standing)&&g.playersAt(m).some(q=>q.owner!==c.i&&q.standing)),run:function*(g,c,card){
  const ms=g.matchupsList.filter(m=>g.playersAt(m,c.i).some(p=>p.standing)); const ts=ms.flatMap(m=>g.playersAt(m)).filter(q=>q.owner!==c.i&&q.standing);
  const a=yield* g.pick(c.i,'Jugador rival a hechizar',pl(ts)); const t=byId(ts,a); if(!t)return; const r=(yield* g.dieFor(c));
  if(r==='down'){ yield* g.hit(null,t,t.m,false); }
  else if(r==='miss'){ const o=mine(g,c).filter(p=>p.standing); if(o.length){ const b=yield* g.pick(c.i,'Jugador propio que cae',pl(o)); const q=byId(o,b)||o[0]; yield* g.hit(null,q,q.m,false);} }
  else discardCard(g,c,card); }}},
st_etram:skillTrainer('cheat'),
st_salon:{end:function*(g,c){g.gainFans(c,2*c.upg.team.length);}},
st_sobP:{on:{penaltyDrawn:{cond:(g,c,x)=>x.c.i===c.i,info:()=>'Descartar esta carta y la Sanción sin efecto',run:function*(g,c,x,card){x.cancel=true;discardCard(g,c,card);}}}},
st_ereg:{end:end1,on:{downed:{cond:(g,c,x)=>x.p.owner===c.i&&g.inPlay(x.p)&&!x.p.standing,run:function*(g,c,x){yield* g.regenerate(c,x.p,x.m);}}}},
st_apot:{act:{can:(g,c)=>mine(g,c).some(p=>!p.standing),run:function*(g,c){ const dw=mine(g,c).filter(p=>!p.standing); const a=yield* g.pick(c.i,'Jugador derribado',pl(dw)); const p=byId(dw,a)||dw[0]; const r=(yield* g.dieFor(c)); if(r==='down')yield* H.standUp(g,p); else if(r==='self')yield* g.injure(p,p.m,null); }}},
st_cant:{on:{payoutSection:{cond:(g,c,x)=>x.c.i===c.i,info:()=>'Sustituir esta sección por 3 aficionados',run:function*(g,c,x){x.replace=true;}}}},
st_vend:{end:end1,on:{downed:{cond:(g,c,x)=>x.p.owner===c.i&&g.inPlay(x.p)&&!x.p.standing,run:function*(g,c,x){yield* g.useIcon(c,x.p,x.m,'foul');}}}},
st_mejor:{afterWinner:function*(g,c,m,info){ if(g.coachesAt(m).includes(c.i)&&g.playersAt(m,c.i).some(isStar)&&winsBy(g,m,info,c.i)&&!(info.draw&&m.kind==='highlight'))g.gainFans(c,2); }},
st_anim:{score:function*(g,c,m,card){ if(card.scoredRound===g.round||!g.playersAt(m,c.i).length)return; if(g.coachesAt(m).some(o=>o!==c.i&&g.coaches[o].fans>c.fans)){card.scoredRound=g.round;g.gainFans(c,2);} }},
st_alar:{on:{stoodUp:{free:true,auto:true,cond:(g,c,x)=>x.p.m&&g.playersAt(x.p.m,c.i).length>0,run:function*(g,c){g.gainFans(c,1);}}}},
st_sobM:{on:{cheatAssigned:{cond:(g,c,x)=>x.p.owner===c.i&&x.p.tokens.includes(x.t),run:function*(g,c,x){ const t=x.t; const desc=t.k==='eject'?'Expulsión':t.k==='flag'?('Bandera x'+t.f):t.k==='pen'?'Sanción':('Poder '+t.p);
  const k=yield* g.pick(c.i,'Ficha: '+desc,[{id:'keep',label:'Quedársela'},{id:'discard',label:'Descartarla y robar otra'}]); if(k&&k.id==='discard'){ x.p.tokens.splice(x.p.tokens.indexOf(t),1); g.cheatDiscard.push(t); if(g.pool.length){const n=g.pool.pop();n.faceUp=false;x.p.tokens.push(n);} } }}}},
st_recl:{end:function*(g,c){ if(g.roster(c).filter(isStar).length>=4)g.gainFans(c,5); }},
st_ecar:skillTrainer('sprint'),
st_coord:{end:end1,act:{can:(g,c)=>{const p=turnPlayer(g,c);return !!p&&!!g.freeSlot(p.m);},run:function*(g,c){const p=turnPlayer(g,c); if(p&&g.freeSlot(p.m)){ const k=yield* g.chooseSlot(c,p.m,x=>p.m[x]===null); if(k)p.m[k]=p; }}}},
st_epas:skillTrainer('pass'),
st_crea:{end:end1},
st_esto:{score:function*(g,c,m){ if(!g.playersAt(m,c.i).some(p=>p.standing))return; g.gainFans(c,g.playersAt(m).filter(q=>q.owner!==c.i&&!q.standing).length); }},
st_hinV:{on:{ejected:{free:true,auto:true,run:function*(g,c){g.gainFans(c,1);}}}},
st_esuc:skillTrainer('foul'),
st_vict:{afterWinner:function*(g,c,m,info){ const cs=g.coachesAt(m); if(cs.length<2||!winsBy(g,m,info,c.i)||(info.draw&&m.kind==='highlight'))return; const mn=g.playersAt(m,c.i).length; if(cs.filter(o=>o!==c.i).every(o=>g.playersAt(m,o).length>mn))g.gainFans(c,2); }},
st_pote:{afterWinner:function*(g,c,m,info){ const cs=g.coachesAt(m); if(cs.length<2||!winsBy(g,m,info,c.i)||(info.draw&&m.kind==='highlight'))return; const k=info.ranking.indexOf(c.i); const rest=info.ranking.slice(k+1); if(!rest.length)return; const nx=Math.max(...rest.map(o=>info.tot[o]||0)); if((info.tot[c.i]||0)-nx>=3)g.gainFans(c,2); }},
st_hinS:{on:{woundedBy:{free:true,auto:true,cond:(g,c,x)=>x.src&&x.src.owner===c.i&&x.p.owner!==c.i,run:function*(g,c){g.gainFans(c,1);}}}},
st_tien:{end:function*(g,c){g.gainFans(c,4);}},
st_rrhh:{end:function*(g,c){g.gainFans(c,c.upg.staff.length);}},
st_epla:skillTrainer('tackle'),
st_teje:{scoreStart:function*(g,c,ms,card){ if(c.exhausted.has(card.id))return; const cand=ms.filter(m=>m.kind==='highlight'&&g.playersAt(m).some(p=>p.tokens.length)); if(!cand.length)return;
  const cnt=m=>g.playersAt(m).reduce((s,p)=>s+p.tokens.length,0); const a=yield* g.pick(c.i,'Momento cuyas fichas contar',cand.map(m=>({id:m.idx,label:(m.card.def?m.card.def.name:m.card.name)+' ('+cnt(m)+')'})),true); const m=cand.find(z=>z.idx===(a&&a.id)); if(!m)return; c.exhausted.add(card.id); g.gainFans(c,cnt(m)); }},
st_racha:{afterWinner:function*(g,c,m,info){ if(g.coachesAt(m).includes(c.i)&&g.ownsBall(m,c.i)&&winsBy(g,m,info,c.i)&&!(info.draw&&m.kind==='highlight'))g.gainFans(c,1); }},
st_cimg:{afterWinner:function*(g,c,m,info){ if(m.kind==='highlight'&&!info.draw&&info.winner===c.i)g.gainFans(c,1); }},
st_ojea:{end:function*(g,c){g.gainFans(c,2*g.roster(c).filter(isIndep).length);}},
st_enga:{afterWinner:function*(g,c,m,info){ if(g.coachesAt(m).includes(c.i)&&H.isLoser(g,m,info,c.i)&&g.playersAt(m,c.i).some(p=>!p.standing))g.gainFans(c,1); }},
st_temp:{act:{can:(g,c)=>myMs(g,c).some(m=>g.playersAt(m,c.i).some(p=>p.standing)),run:function*(g,c){ const ms=myMs(g,c).filter(m=>g.playersAt(m,c.i).some(p=>p.standing)); const a=yield* g.pick(c.i,'Enfrentamiento',ms.map(mlabel)); const m=ms.find(z=>z.idx===(a&&a.id))||ms[0];
  const ps=g.playersAt(m).filter(p=>p.standing); for(const p of ps){ if((yield* g.dieFor(c))==='down'&&g.inPlay(p)&&p.standing)yield* g.hit(null,p,m,false); } }}},
st_vent:{end:end1},
st_impu:{end:function*(g,c){ const os=g.coaches.filter(o=>o.i!==c.i); if(!os.length)return; const a=yield* g.pick(c.i,'Entrenador cuyos contratos cuentan',os.map(o=>({id:o.i,label:(o.name||('J'+(o.i+1)))+' ('+(o.contracts||[]).length+')'}))); const o=g.coaches[a?a.id:os[0].i]; g.gainFans(c,(o.contracts||[]).length); }},
st_pill:{end:function*(g,c){g.gainFans(c,2*g.roster(c).filter(isStar).length);}}
});
})(typeof window!=='undefined'?window:globalThis);
