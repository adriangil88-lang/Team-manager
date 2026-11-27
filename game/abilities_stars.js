/* Capacidades de Jugadores Estrella restantes. */
(function(root){
'use strict';
const BB=root.BB||require('./engine.js'); const G=BB.Game.prototype;
const tdesc=t=>t.k==='eject'?'Expulsión':t.k==='flag'?('Bandera x'+t.f):t.k==='pen'?'Sanción':('Poder '+t.p);
const pl=a=>a.map(p=>({id:p.id,label:p.def.name+' (J'+(p.owner+1)+')'}));
const byId=(a,o)=>o&&a.find(z=>z.id===o.id);
const withAb=(g,m,k)=>g.playersAt(m).filter(p=>g.hasAb(p,k));
// mirar una ficha de un jugador: dejar o descartar y robar otra
G.peekSwap=function*(coachIdx,victim,m){
  if(!victim.tokens.length)return; const ti=this.d(victim.tokens.length); const t=victim.tokens[ti];
  const k=yield* this.pick(coachIdx,'Ficha: '+tdesc(t),[{id:'keep',label:'Dejarla'},{id:'discard',label:'Descartarla y robar otra'}]);
  if(k&&k.id==='discard'){ victim.tokens.splice(ti,1); this.cheatDiscard.push(t); yield* this.assignCheat(this.coaches[coachIdx],victim,m); }
};
const SH={
ballChanged:function*(x){
  const {m,from,to}=x;
  if(to&&this.hasAb(to,'spikeLookOnCarrier')){ const rs=this.playersAt(m).filter(q=>q.owner!==to.owner&&q.tokens.length); if(rs.length){ const a=yield* this.pick(to.owner,'Mirar ficha de',pl(rs),true); const v=byId(rs,a); if(v) yield* this.peekSwap(to.owner,v,m); } }
  if(to&&this.hasAb(to,'fanOnBecomeCarrier')) this.gainFans(this.coaches[to.owner],1);
  if(to&&this.hasAb(to,'reviveOnCarrier')){ const dw=this.playersAt(m,to.owner).filter(q=>!q.standing); if(dw.length){ const a=yield* this.pick(to.owner,'Pon de pie',pl(dw),true); const q=byId(dw,a); if(q){q.standing=true;yield* this.fire('stoodUp',{p:q,m});} } }
  for(const b of [from,to]){ if(b&&b.m===m&&this.hasAb(b,'cheatOnBallChange')) yield* this.assignCheat(this.coaches[b.owner],b,m); }
  if(to&&this.hasAb(to,'relocateOnCarrier')&&to.m===m){ const c=this.coaches[to.owner]; const ts=this.matchupsList.filter(t=>t!==m&&this.playersAt(t,c.i).length); if(ts.length){ const a=yield* this.pick(c.i,'Mover a '+to.def.name+' y el balón a',ts.map(t=>({id:t.idx,label:t.card.def?t.card.def.name:t.card.name})),true); const t=ts.find(z=>z.idx===(a&&a.id)); if(t){ const k0=this.slotOf(m,to)||'ball'; m[k0]=null; this.movePlayer(to,t); t[this.freeSlot(t)||'ball']=to; } } }
  if(to&&to.m===m&&this.hasAb(to,'dumpOffAnywhere')){ const c=this.coaches[to.owner]; const f=this.matchupsList.flatMap(mm=>this.playersAt(mm,c.i)).filter(q=>q!==to&&q.standing&&q.m!==m); if(f.length){ const a=yield* this.pick(c.i,'Mover el balón a',pl(f),true); const q=byId(f,a); if(q){ const k0=this.slotOf(m,to)||'ball'; m[k0]=null; q.m[this.freeSlot(q.m)||'ball']=q; } } }
},
iconUsed:function*(x){
  if(x.icon!=='pass')return; const {m,p}=x;
  for(const b of withAb(this,m,'reviveOnOppPass')){ if(b.owner===p.owner)continue; const dw=this.playersAt(m,b.owner).filter(q=>!q.standing&&q!==b); if(dw.length){ const a=yield* this.pick(b.owner,'Pon de pie',pl(dw),true); const q=byId(dw,a); if(q){q.standing=true;yield* this.fire('stoodUp',{p:q,m});} } }
},
cheatAssigned:function*(x){
  const {p,m,t}=x;
  for(const h of withAb(this,m,'peekOppCheat')){ if(h.owner===p.owner)continue; yield* this.pick(h.owner,'Ficha asignada a '+p.def.name+': '+tdesc(t),[{id:'ok',label:'Ver'}]); }
},
woundedBy:function*(x){
  const {src,p,m,byTackle}=x; if(!byTackle||!src||!this.inPlay(src))return;
  for(const h of withAb(this,m,'cheatToWoundingTackler')) if(src!==p) yield* this.assignCheat(this.coaches[src.owner],src,m);
},
tackleSuccess:function*(x){
  const {att,victim,m}=x;
  for(const h of withAb(this,m,'cheatBothOnTackleWin')){ if(this.inPlay(att))yield* this.assignCheat(this.coaches[att.owner],att,m); if(victim&&this.inPlay(victim))yield* this.assignCheat(this.coaches[victim.owner],victim,m); }
  if(this.hasAb(att,'knockdownSmall')&&this.inPlay(att)){ const ts=this.playersAt(m).filter(q=>q.standing&&q.def.up<=2&&q!==att); if(ts.length){ const a=yield* this.pick(att.owner,'Derribar a',pl(ts),true); const q=byId(ts,a); if(q) yield* this.hit(att,q,m,false); } }
  if(victim&&this.inPlay(victim)&&!victim.standing&&victim.def.abilities.includes('replaceWhenTackled')&&!victim.silenced){
    const c=this.coaches[victim.owner]; const zone=victim.zone; yield* this.injure(victim,m,att);
    const n=this.drawCard(c); if(n){ n.standing=true; this.placeSameZone(c,n,m,zone); this.catchDisease(n,m); yield* this.whenPlayed(c,n,m); yield* this.useSkills(c,n,m); } }
},
tackleResolved:function*(x){
  const {tar,att,m,res}=x; if(!tar||!res)return;
  if(this.inPlay(tar)&&tar.def.abilities.includes('escapeOnFailedTackle')&&!tar.silenced&&!res.includes('down')){
    const c=this.coaches[tar.owner]; const ts=this.matchupsList.filter(t=>t!==m&&this.playersAt(t,c.i).length);
    if(ts.length){ const a=yield* this.pick(c.i,'Mover a '+tar.def.name+' a',ts.map(t=>({id:t.idx,label:t.card.def?t.card.def.name:t.card.name})),true); const t=ts.find(z=>z.idx===(a&&a.id)); if(t)this.movePlayer(tar,t); } }
},
downed:function*(x){ yield* varag.call(this,x); },
injured:function*(x){ yield* varag.call(this,x); }
};
function* varag(x){
  if(!x.wasCarrier||!x.m)return; const m=x.m;
  for(const b of withAb(this,m,'fanOnCarrierDown')){ if(b.owner!==x.p.owner) this.gainFans(this.coaches[b.owner],1); }
}
const oldHook=G.abilityHook;
G.abilityHook=function*(evt,x){ yield* oldHook.call(this,evt,x); const h=SH[evt]; if(h) yield* h.call(this,x); };
// ---- Al ser jugada
G.starPlayed=function*(c,p,m){
  if(p.def.abilities.includes('gatherCheats')&&!p.silenced){
    for(let k=0;k<20;k++){ const src=this.playersAt(m).filter(q=>q!==p&&q.tokens.length); if(!src.length)break; const a=yield* this.pick(c.i,'Mover una ficha de Trampas desde',pl(src),true); const q=byId(src,a); if(!q)break; const t=q.tokens.pop(); p.tokens.push(t); }
  }
  if(p.def.abilities.includes('rashnakSacrifice')&&!p.silenced){
    const own=this.matchupsList.flatMap(mm=>this.playersAt(mm,c.i)).filter(q=>q!==p&&q.standing);
    if(own.length){ const a=yield* this.pick(c.i,'Sacrificar (derribar) a',pl(own),true); const q=byId(own,a); if(q){ yield* this.hit(null,q,q.m,false); this.giveBlood(p); } }
  }
};
// ---- Fase de Marcador
G.preEject=function*(m){
  for(const b of withAb(this,m,'moveExpulsions')){ const ej=b.tokens.filter(t=>t.k==='eject'); if(!ej.length)continue; const o=this.playersAt(m,b.owner).filter(q=>q!==b); if(!o.length)continue; const a=yield* this.pick(b.owner,'Mover expulsiones a',pl(o),true); const q=byId(o,a); if(q){ b.tokens=b.tokens.filter(t=>t.k!=='eject'); q.tokens.push(...ej); } }
};
G.scoreAbilities=function*(m){
  for(const p of [...this.playersAt(m)]){
    if(!this.inPlay(p)||p.silenced||!p.standing&&false)continue; const c=this.coaches[p.owner]; const ab=p.def.abilities;
    if(ab.includes('moveRevealedCheat')&&this.holds(m,p)){ const src=this.playersAt(m).filter(q=>q!==p&&q.tokens.length); if(src.length){ const a=yield* this.pick(c.i,'Mover ficha revelada desde',pl(src),true); const q=byId(src,a); if(q){ const ts=q.tokens; const b=yield* this.pick(c.i,'Ficha',ts.map((t,i)=>({id:i,label:tdesc(t)})),true); if(b!=null){ const t=ts.splice(b.id,1)[0]; p.tokens.push(t); } } } }
    if(ab.includes('carrierFan2')&&this.holds(m,p)) this.gainFans(c,2);
    if((ab.includes('scoreCenterBallCarrier')||ab.includes('takeCenterBall'))&&this.freeSlot(m)) m[this.freeSlot(m)]=p;
    if(ab.includes('discardOtherCheat')){ const src=this.playersAt(m).filter(q=>q!==p&&q.tokens.length); if(src.length){ const a=yield* this.pick(c.i,'Descartar ficha de',pl(src),true); const q=byId(src,a); if(q){ const b=yield* this.pick(c.i,'Ficha',q.tokens.map((t,i)=>({id:i,label:tdesc(t)})),true); if(b!=null){ const t=q.tokens.splice(b.id,1)[0]; this.cheatDiscard.push(t); } } } }
  }
};
G.starAfterWinner=function*(m,info){
  if(info.draw&&m.kind==='highlight')return;
  for(const p of this.playersAt(m)){ if(!this.hasAb(p,'bigWinFan2'))continue; const i=p.owner; if(info.winner!==i)continue; const others=info.ranking.filter(o=>o!==i); if(!others.length)continue; if((info.tot[i]||0)-Math.max(...others.map(o=>info.tot[o]||0))>=5){ this.gainFans(this.coaches[i],2); break; } }
};
})(typeof window!=='undefined'?window:globalThis);
