/* Habilidades de derribado, regeneración, falta y capacidades nombradas de jugadores. */
(function(root){
'use strict';
const BB=root.BB||require('./engine.js'); const G=BB.Game.prototype;
// ---- derribado
G.downedSkills=function*(p,m,ctx){
  const dw=p.def.downed; if(!dw||!dw.length)return;
  if(ctx&&ctx.res&&ctx.res.length===2&&ctx.res.every(x=>x==='down')&&ctx.applyBoth)return; // lluvias / Atadura: se ignoran
  if(ctx&&ctx.noDownedSkills)return;
  if(p.def.dW&&this.warp&&this.warp(m)<p.def.dW)return;
  const c=this.coaches[p.owner];
  for(let icon of dw){
    if(!this.inPlay(p)||p.standing)break;
    if(Array.isArray(icon)){ const NM={sprint:'Sprint',tackle:'Placaje',pass:'Pase',cheat:'Trampa',foul:'Falta',regen:'Regeneración'}; const r=yield* this.pick(p.owner,'Habilidad de derribado de '+p.def.name,icon.map(i=>({id:i,label:NM[i]||i}))); icon=(r&&r.id)||icon[0]; }
    yield* this.useDownedIcon(c,p,m,icon);
  }
};
G.useDownedIcon=function*(c,p,m,icon){
  if(icon==='cheat'){ yield* this.useIcon(c,p,m,'cheat'); return; }
  const a=yield {type:'useDowned',coach:c.i,pid:p.id,icon};
  if(!a)return;
  if(icon==='regen'){ if(m.stadium&&m.stadium.rule.ban==='regen')this.queuePenalty(c); yield* this.regenerate(c,p,m); return; }
  yield* this.useIcon(c,p,m,icon);
};
G.regenerate=function*(c,p,m,opt){
  opt=opt||{}; const ctx={p,m,c,altar:false,reroll:false,fanOnFail:0,afterSuccessTackle:false};
  yield* this.fire('regenDeclared',ctx);
  for(let g=0;g<4;g++){
    const dice=[this.die(),this.die()]; ctx.dice=dice; ctx.reroll=false; ctx.forceReroll=false;
    const good=ctx.altar?'miss':'self';
    ctx.success=dice.includes(good);
    yield* this.fire('regenRolled',ctx);
    if(ctx.forceReroll&&g<3){ this.say('Los dados de regeneración se repiten'); continue; }
    if(ctx.reroll&&g===0&&!ctx.success)continue;
    break;
  }
  if(ctx.success){ p.standing=true; this.say(`${p.def.name} se regenera`); yield* this.fire('regenerated',ctx); }
  else { if(ctx.fanOnFail)this.gainFans(c,ctx.fanOnFail); yield* this.fire('regenFailed',ctx); }
  return ctx.success;
};
// ---- falta
G.doFoul=function*(c,p,m){
  const rivals=this.coachesAt(m).filter(i=>i!==c.i&&this.coaches[i].hand.length>0); if(!rivals.length)return;
  const a=yield {type:'foulTarget',coach:c.i,options:rivals};
  if(a==null||!rivals.includes(a))return; const r=this.coaches[a];
  const card=r.hand[this.d(r.hand.length)];
  const k=yield {type:'foulCard',coach:c.i,victim:a,card:card.id,name:card.def.name,up:card.def.up,down:card.def.down};
  if(k==='discard'){ r.hand.splice(r.hand.indexOf(card),1); r.discard.push(card); const n=this.drawCard(r); if(n)r.hand.push(n); this.say(`${c.name} descarta ${card.def.name} de ${r.name}`); }
};
// ---- capacidades nombradas
const own=(g,p)=>g.coaches[p.owner];
G.abilityHook=function*(evt,x){
  if(evt==='tackleSuccess'){
    const {att,victim,m}=x; const c=this.coaches[att.owner];
    if(this.inPlay(att)){
      if(this.hasAb(att,'blitzFan')&&this.inPlay(att)) yield* this.useIcon(c,att,m,'pass'); /* obtiene icono de Pase */
      if(this.hasAb(att,'tackleWinFan')&&this.inPlay(att)) yield* this.useIcon(c,att,m,'sprint'); /* obtiene icono de Sprint */
      if(this.hasAb(att,'tackleWinCheat')) yield* this.assignCheat(c,att,m);
      if(this.hasAb(att,'cheatOnTackleWin')) yield* this.assignCheat(c,att,m);
      if(this.hasAb(att,'bloodOnTackleWin')) this.giveBlood(att);
      if(this.hasAb(att,'bloodthirst')&&!x.wasStanding) this.giveBlood(att); // placa e hiere
      if(this.hasAb(att,'bomber')){ for(const q of this.playersAt(m).filter(q=>q.standing)){ if((yield* this.dieFor(this.coaches[att.owner]))==='self') yield* this.hit(att,q,m,false); } }
      if(this.hasAb(att,'ratOgreLook')&&this.inPlay(victim)&&victim.tokens.length){
        const ti=this.d(victim.tokens.length); const t=victim.tokens[ti]; const desc=t.k==='eject'?'Expulsión':t.k==='flag'?('Bandera x'+t.f):t.k==='pen'?'Sanción':('Poder '+t.p);
        const k=yield* this.pick(att.owner,'Ficha de la víctima: '+desc,[{id:'keep',label:'Dejarla'},{id:'discard',label:'Descartarla'}]);
        if(k&&k.id==='discard'){ victim.tokens.splice(ti,1); this.cheatDiscard.push(t); yield* this.assignCheat(c,victim,m); } }
      if(this.hasAb(att,'trample')&&this.inPlay(victim)&&att.standing){ const a=yield {type:'respond',coach:att.owner,card:att.id,name:att.def.name,evt:'trample'}; if(a) yield* this.tackleAttempt(c,att,victim,m,{useDown:true}); }
    }
    if(victim&&this.inPlay(victim)&&!victim.standing&&victim.def.abilities.includes('minotaurRetaliate')&&!victim.silenced){
      const a=yield {type:'respond',coach:victim.owner,card:victim.id,name:victim.def.name,evt:'minotaurRetaliate'};
      if(a&&this.inPlay(att)) yield* this.tackleAttempt(this.coaches[victim.owner],victim,att,m,{useUp:true}); }
    if(victim&&victim.def.abilities.includes('hardHead')&&this.inPlay(victim)&&!x.hardDone&&!victim.silenced&&(x.wasStanding)){
      x.hardDone=true; const d=yield* this.diceFor(this.coaches[att.owner],2); if(d[0]==='down'&&d[1]==='down'){ victim.standing=true; this.say('Cabeza dura'); if(this.inPlay(att)) yield* this.hit(victim,att,m,false); } }
  }
  else if(evt==='woundedBy'){
    const {src,p,m}=x;
    if(src&&this.inPlay(src)){ const c=this.coaches[src.owner];
      if(this.hasAb(src,'fan2OnWound')) this.gainFans(c,2);
      if(this.hasAb(src,'rotOfNurgle')){ const pool=[...c.deck,...c.discard].filter(q=>q.def.name==='Línea putrefacto'); if(pool.length){ const q=pool[0]; this.removeFromRoster(c,q); c.deck=this.shuffle([...c.deck,...c.discard]); c.discard=[]; q.standing=true; this.placeSameZone(c,q,m,src.zone); this.catchDisease(q,m); } }
      if(this.hasAb(src,'reviveOnWound')){ const dw=this.playersAt(m,src.owner).filter(q=>!q.standing); if(dw.length){ const q=yield* this.pick(src.owner,'Pon de pie',dw.map(z=>({id:z.id,label:z.def.name})),true); if(q){ const t=dw.find(z=>z.id===q.id); if(t)t.standing=true; } } }
    }
    for(const q of this.playersAt(m)){ if(this.hasAb(q,'fanOnWound')) this.gainFans(this.coaches[q.owner],1); }
  }
  else if(evt==='downed'){
    const {p,m}=x;
    if(p.def.abilities.includes('cheatWhenDowned')&&!p.silenced) yield* this.assignCheat(this.coaches[p.owner],p,m);
  }
  else if(evt==='committed'){
    const {p,m}=x;
    if(this.hasAb(p,'spreadDisease')&&this.diseaseSupply>0){ this.diseaseSupply--; m.disease=(m.disease||0)+1; }
    if(this.hasAb(p,'hypnoticGaze')){ const rs=this.playersAt(m).filter(q=>q.owner!==p.owner); if(rs.length){ const q=yield* this.pick(p.owner,'Pierde capacidades',rs.map(z=>({id:z.id,label:z.def.name+' (J'+(z.owner+1)+')'})),true); if(q){ const t=rs.find(z=>z.id===q.id); if(t)t.silenced=true; } } }
  }
  else if(evt==='ejected'||evt==='injured'){ /* ganchos futuros */ }
};
})(typeof window!=='undefined'?window:globalThis);
