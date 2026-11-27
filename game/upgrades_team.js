/* Mejoras de equipo (registro BB.FX). Equipos base primero. */
(function(root){
'use strict';
const BB=root.BB||require('./engine.js'); const FX=BB.FX=BB.FX||{};
const mine=(g,c)=>g.matchupsList.flatMap(m=>g.playersAt(m,c.i));
const myMs=(g,c)=>g.matchupsList.filter(m=>g.playersAt(m,c.i).length);
const turnPlayer=(g,c)=>{const p=g.turn&&g.turn.coach===c.i&&g.turn.player; return p&&g.inPlay(p)&&p.standing?p:null;};
BB.helpers={mine,myMs,turnPlayer,
 isLoser(g,m,info,i){ if(info.cs.length<2)return false; if(m.kind==='highlight')return !info.draw&&info.winner!==i; const k=info.ranking.indexOf(i); return g.N>2?k>=2:k===1; },
 isWinner(g,m,info,i){ if(info.cs.length<2)return true; if(m.kind==='highlight')return !info.draw&&info.winner===i; const k=info.ranking.indexOf(i); return g.N>2?k<=1:k===0; },
 *useSkill(g,c,icon){ const p=turnPlayer(g,c); if(p) yield* g.useIcon(c,p,p.m,icon); },
 *standUp(g,p){ p.standing=true; yield* g.fire('stoodUp',{p,m:p.m}); },
 *moveBallToTackler(g,c,h){ if(h.att&&g.inPlay(h.att)&&!g.holds(h.m,h.att)){ const k=g.slotOf(h.m,h.victim)||g.slotsOf(h.m).find(x=>h.m[x]!==h.att)||'ball'; h.m[k]=h.att; } }};
const H=BB.helpers;
const carrierDef={cond:(g,c,h)=>h.att.owner===c.i&&h.wasCarrier&&h.victim.owner!==c.i,run:function*(g,c,h){yield* H.moveBallToTackler(g,c,h);}};
Object.assign(FX,{
// ---- Humanos
hu_argucias:{end:function*(g,c){ for(const s of g.roster(c).filter(x=>x.def.star)) g.gainFans(c,s.def.team==='humanos'?2:1); }},
hu_promocion:{afterTotals:function*(g,c,m,tot){ if((tot[c.i]||0)>=4) g.gainFans(c,1); }},
hu_polivalente:{act:{can:(g,c)=>!!turnPlayer(g,c),run:function*(g,c){ const o=yield* g.pick(c.i,'Habilidad a usar',[{id:'cheat',label:'Trampa'},{id:'tackle',label:'Placaje'},{id:'pass',label:'Pase'},{id:'sprint',label:'Sprint'}]); if(o)yield* H.useSkill(g,c,o.id); }}},
hu_grifonade:{},
hu_favoritos:{tieWin:true},
hu_agente:{},
// ---- Enanos
en_entrenamiento:{on:{guardUsed:{free:true,auto:true,cond:(g,c,h)=>h.victim.owner===c.i,run:function*(g,c){ const x=g.drawCard(c); if(x)c.hand.push(x); if(c.hand.length){ const q=yield* g.pick(c.i,'Descarta 1 carta',c.hand.map(p=>({id:p.id,label:p.def.name}))); const card=c.hand.find(z=>z.id===q.id); c.hand.splice(c.hand.indexOf(card),1); c.discard.push(card); } }}}},
en_resistencia:{act:{can:(g,c)=>mine(g,c).some(p=>!p.standing),run:function*(g,c){ if((yield* g.dieFor(c))==='down'){ const dw=mine(g,c).filter(p=>!p.standing); const p=yield* g.pick(c.i,'Pon de pie a un jugador',dw.map(p=>({id:p.id,label:p.def.name}))); const q=dw.find(z=>z.id===p.id); if(q)yield* H.standUp(g,q);} }}},
en_ira:{power:(g,c,m)=>g.playersAt(m,c.i).some(p=>!p.standing)?1:0},
en_agravio:{act:{can:(g,c)=>g.matchupsList.some(m=>g.playersAt(m,c.i).some(p=>!p.standing)&&g.playersAt(m).some(q=>q.owner!==c.i)),run:function*(g,c){ const dw=mine(g,c).filter(p=>!p.standing&&g.playersAt(p.m).some(q=>q.owner!==c.i)); const a=yield* g.pick(c.i,'Jugador derribado que placa',dw.map(p=>({id:p.id,label:p.def.name}))); const p=dw.find(z=>z.id===a.id); const ts=g.playersAt(p.m).filter(q=>q.owner!==c.i&&g.canBeTackled(q)); const t=yield* g.pick(c.i,'Objetivo',ts.map(q=>({id:q.id,label:q.def.name}))); const tq=ts.find(z=>z.id===(t&&t.id)); if(tq)yield* g.tackleAttempt(c,p,tq,p.m,{useUp:true}); }}},
en_determinacion:{on:{tackleSuccess:carrierDef}},
en_lecciones:{score:function*(g,c,m){ if(!g.playersAt(m,c.i).length)return; const mineDown=g.playersAt(m,c.i).filter(p=>!p.standing).length; for(const o of g.coachesAt(m)){ if(o!==c.i&&g.playersAt(m,o).filter(p=>!p.standing).length>mineDown){g.gainFans(c,1);break;} } }},
// ---- Elfos silvanos
es_coreografo:{score:function*(g,c,m){ if(g.ownsBall(m,c.i))g.gainFans(c,1); }},
es_esquivar:{on:{diceRolled:{cond:(g,c,x)=>x.tar.owner===c.i&&x.att.owner!==c.i,run:function*(g,c,x){x.rerollOne={coach:x.tc.i};}}}},
es_clavos:{on:{tackleDeclared:{cond:(g,c,x)=>x.tar.owner===c.i&&x.att.owner!==c.i,run:function*(g,c,x){x.oneDie=true;}}}},
es_agilidad:{power:(g,c,m)=>g.ownsBall(m,c.i)?1:0},
es_asistente:{act:{can:(g,c)=>!!turnPlayer(g,c),run:function*(g,c){ yield* H.useSkill(g,c,'pass'); yield* H.useSkill(g,c,'pass'); }}},
es_preparador:{on:{tackleDeclared:{cond:(g,c,x)=>x.tar.owner===c.i&&g.holds(x.m,x.tar)&&x.att.owner!==c.i,run:function*(g,c,x){ const t=g.pool.pop(); if(t){ if(t.k==='pow')x.tarBonus+=t.p; g.cheatDiscard.push(t);} }}}},
// ---- Orcos
or_sustitucion:{act:{can:(g,c)=>mine(g,c).length>0&&(c.deck.length+c.discard.length)>0,run:function*(g,c){ const ps=mine(g,c); const a=yield* g.pick(c.i,'Jugador a herir',ps.map(p=>({id:p.id,label:p.def.name}))); const p=ps.find(z=>z.id===a.id); const m=p.m,zone=p.zone; yield* g.injure(p,m,null); const x=g.drawCard(c); if(x){x.standing=true;g.placeSameZone(c,x,m,zone);} }}},
or_zacadlez:{on:{woundedBy:{free:true,auto:true,cond:(g,c,x)=>x.src&&x.src.owner===c.i&&x.p.owner!==c.i,run:function*(g,c){g.gainFans(c,2);}}}},
or_golpear:{on:{tackleSuccess:{cond:(g,c,h)=>h.att.owner===c.i&&h.wasStanding&&h.victim.owner!==c.i&&g.inPlay(h.victim),run:function*(g,c,h){ if((yield* g.dieFor(c))==='down'&&g.inPlay(h.victim)) yield* g.hit(h.att,h.victim,h.m,false); }}}},
or_rebanadora:{on:{tacklerDown:{cond:(g,c,x)=>x.tar.owner===c.i&&x.att.owner!==c.i,run:function*(g,c){g.gainFans(c,3);}}}},
or_patrocinio:{on:{tackleSuccess:carrierDef}},
or_waaagh:{on:{tackleDeclared:{cond:(g,c,x)=>x.att.owner===c.i,run:function*(g,c,x,card){x.forceGreater=true;x.waaagh=card.id;}},
  tackleResolved:{free:true,auto:true,cond:(g,c,x)=>x.waaagh&&x.res&&x.res.includes('miss')&&g.upgrades(c).some(k=>k.id===x.waaagh),run:function*(g,c){g.gainFans(c,-1);}}}},
// ---- Skaven
sk_souvenir:{afterWinner:function*(g,c,m,info){ if(g.coachesAt(m).includes(c.i)&&BB.helpers.isLoser(g,m,info,c.i)) g.gainFans(c,2); }},
sk_mapa:{act:{can:(g,c)=>mine(g,c).length>0&&g.matchupsList.length>1,run:function*(g,c){ const ps=mine(g,c); const a=yield* g.pick(c.i,'Jugador a mover',ps.map(p=>({id:p.id,label:p.def.name}))); const p=ps.find(z=>z.id===a.id); const ts=g.matchupsList.filter(m=>m!==p.m&&g.canMoveTo(c,m)); const t=yield* g.pick(c.i,'Enfrentamiento destino',ts.map(m=>({id:m.idx,label:m.card.def?m.card.def.name:m.card.name}))); const tm=ts.find(z=>z.idx===(t&&t.id)); if(tm)g.movePlayer(p,tm); }}},
sk_tramposo:{act:{can:(g,c)=>g.matchupsList.some(m=>g.playersAt(m).some(p=>p.tokens.length)),run:function*(g,c){ const ps=g.matchupsList.flatMap(m=>g.playersAt(m)).filter(p=>p.tokens.length); const a=yield* g.pick(c.i,'Jugador con ficha a mirar',ps.map(p=>({id:p.id,label:p.def.name+' (J'+(p.owner+1)+')'}))); const p=ps.find(z=>z.id===a.id); const ti=g.d(p.tokens.length); const t=p.tokens[ti]; const desc=t.k==='eject'?'Expulsión':t.k==='flag'?('Bandera x'+t.f):t.k==='pen'?'Sanción':('Poder '+t.p); const k=yield* g.pick(c.i,'Ficha: '+desc,[{id:'keep',label:'Dejarla'},{id:'discard',label:'Descartarla'}]); if(k&&k.id==='discard'){ p.tokens.splice(ti,1); g.cheatDiscard.push(t); yield* g.assignCheat(c,p,p.m);} }}},
sk_tacticas:{on:{tackleDeclared:{cond:(g,c,x)=>x.att.owner===c.i,run:function*(g,c,x){x.attBonus+=g.playersAt(x.m,c.i).length;}}}},
sk_seguidores:{on:{replenished:{free:true,auto:true,cond:(g,c,x)=>x.c.i===c.i,run:function*(g,c){const z=g.drawCard(c);if(z)c.hand.push(z);}},
  endOfTurn:{free:true,auto:true,cond:(g,c,x)=>x.c.i===c.i&&c.hand.length===1,run:function*(g,c){ c.discard.push(c.hand.pop()); }}}},
sk_eshin:{on:{tackleDeclared:{cond:(g,c,x)=>x.att.owner===c.i&&g.inPlay(x.tar),run:function*(g,c,x){ x.cancel=true; const rs=g.playersAt(x.m).filter(q=>q.owner!==c.i); let tg=x.tar; if(rs.length>1){ const o=yield* g.pick(c.i,'Jugador rival objetivo',rs.map(q=>({id:q.id,label:q.def.name+(q.standing?'':' (derribado)')}))); tg=rs.find(z=>z.id===(o&&o.id))||x.tar; } const r=(yield* g.dieFor(c)); if(r==='down'&&g.inPlay(tg)) yield* g.injure(tg,x.m,x.att); else if(r!=='down') g.gainFans(c,-1); }}}},
// ---- Caos
ch_transformador:{act:{can:(g,c)=>g.momentDeck.length>0&&myMs(g,c).some(m=>m.kind==='highlight'),run:function*(g,c){ const ms=myMs(g,c).filter(m=>m.kind==='highlight'); const a=yield* g.pick(c.i,'Momento a sustituir',ms.map(m=>({id:m.idx,label:m.card.def.name}))); const m=ms.find(z=>z.idx===(a&&a.id)); if(!m)return; m.card=g.momentDeck.shift(); const f=yield* g.pick(c.i,'Orientación',[{id:'n',label:'Normal'},{id:'f',label:'Girada (intercambia zonas)'}]); m.flip=!!(f&&f.id==='f'); }}},
ch_risa:{on:{ejected:{cond:(g,c,x)=>x.p.owner!==c.i&&g.playersAt(x.m,c.i).length>0,run:function*(g,c){g.gainFans(c,2);}}}},
ch_vientos:{act:{can:(g,c)=>myMs(g,c).length>0,run:function*(g,c){ const ms=myMs(g,c); const ps=ms.flatMap(m=>g.playersAt(m)); const a=yield* g.pick(c.i,'Jugador que recibe la ficha',ps.map(p=>({id:p.id,label:p.def.name+' (J'+(p.owner+1)+')'}))); const p=ps.find(z=>z.id===a.id); yield* g.assignCheat(c,p,p.m); }}},
ch_mutacion:{act:{can:(g,c)=>mine(g,c).length>0,run:function*(g,c){ if((yield* g.dieFor(c))==='down'){ const ps=mine(g,c); const a=yield* g.pick(c.i,'Nuevo portador',ps.map(p=>({id:p.id,label:p.def.name}))); const p=ps.find(z=>z.id===a.id); if(p){ const k=yield* g.chooseSlot(c,p.m); if(k)p.m[k]=p; } } }}},
ch_entrenamiento:{on:{ejected:{auto:true,cond:(g,c,x)=>x.p.owner===c.i,run:function*(g,c,x){ const n=g.drawCard(c); if(n){n.standing=true;g.placeSameZone(c,n,x.m,x.p.zone);} }}}},
ch_tentaculos:{on:{tackleDeclared:{cond:(g,c,x)=>g.playersAt(x.m,c.i).length>0&&(x.att.owner!==c.i||x.tar.owner!==c.i),run:function*(g,c,x){ const opts=[]; if(x.att.owner!==c.i)opts.push({id:'a',label:'Atacante: '+x.att.def.name}); if(x.tar.owner!==c.i)opts.push({id:'t',label:'Objetivo: '+x.tar.def.name}); const o=yield* g.pick(c.i,'Reduce 1 el poder de',opts); if(o&&o.id==='a')x.attBonus-=1; else x.tarBonus-=1; }}}}
});
})(typeof window!=='undefined'?window:globalThis);
