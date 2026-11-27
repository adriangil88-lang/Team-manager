/* Extras: balones encantados (opción opts.enchanted). */
(function(root){
'use strict';
const BB=root.BB||require('./engine.js'); const G=BB.Game.prototype;
const old=G.abilityHook;
G.abilityHook=function*(evt,x){ yield* old.call(this,evt,x);
  if(evt==='ballChanged'&&x.to&&x.m.ench&&(x.m.ench==='sprint'||x.m.ench==='tackle')&&x.to.m===x.m&&x.to.standing){
    const p=x.to; const c=this.coaches[p.owner];
    const a=yield {type:'respond',coach:c.i,card:p.id,name:'Balón encantado ('+x.m.ench+')',evt:'enchantedBall'};
    if(a) yield* this.useIcon(c,p,x.m,x.m.ench); }
};
})(typeof window!=='undefined'?window:globalThis);
/* Árbitro corrupto (opción opts.referee): al inicio de Marcador, el/los equipos del enfrentamiento del árbitro sin ficha boca arriba reciben 1 sanción; luego se retiran las fichas del árbitro. */
(function(root){
const BB=root.BB; const G=BB.Game.prototype; const old=G.scoreboardStart;
G.scoreboardStart=function*(ms){
  const m=this.refM;
  if(this.opts.referee&&m&&this.matchupsList.includes(m)){
    for(const ci of this.coachesAt(m)){ const ps=this.playersAt(m,ci); if(!ps.some(p=>p.tokens.some(t=>t.faceUp))){ this.say(this.coaches[ci].name+' no tiene ficha boca arriba: sanción del árbitro'); this.queuePenalty(this.coaches[ci]); } }
    for(const p of this.playersAt(m)){ const keep=[]; for(const t of p.tokens){ if(t.ref){ t.faceUp=false; this.cheatDiscard.push(t); } else keep.push(t); } p.tokens=keep; }
  }
  this.refM=null;
  if(old) yield* old.call(this,ms);
};
})(typeof window!=='undefined'?window:globalThis);
