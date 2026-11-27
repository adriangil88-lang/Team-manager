/* Efectos de cartas (sanciones, titulares, estadios...). Se instala sobre BB.Game. */
(function(root){
'use strict';
const BB=root.BB||require('./engine.js'); const G=BB.Game.prototype;
const PERSIST={yellowCard:'yellow',karma:'karma',caught:'caught',shortTeamUpg:'shortTeam',shortStaffUpg:'shortStaff'};
G.discardPenaltyKey=function(c,key){ c.penalties=c.penalties||[]; const i=c.penalties.findIndex(p=>p.def.key===key); if(i>=0){this.penaltyDiscard.push(c.penalties[i]);c.penalties.splice(i,1);} };
G.roster=function(c){ return [...c.deck,...c.discard,...c.hand]; };
G.removeFromRoster=function(c,x){ for(const k of ['deck','discard','hand']){const i=c[k].indexOf(x); if(i>=0)c[k].splice(i,1);} };
G.resolvePenalty=function*(c,p){
  const key=p.def.key; c.flags=c.flags||{}; c.penalties=c.penalties||[];
  const done=()=>{this.penaltyDiscard.push(p);};
  const keepPersist=()=>{c.flags[PERSIST[key]]=(c.flags[PERSIST[key]]||0)+1; c.penalties.push(p);};
  switch(key){
    case 'luck': return done();
    case 'fans1': this.gainFans(c,-1); return done();
    case 'fans2': this.gainFans(c,-2); return done();
    case 'fans3': this.gainFans(c,-3); return done();
    case 'redCard': {
      const stars=this.roster(c).filter(x=>x.def.star);
      if(stars.length){ const a=yield {type:'redCard',coach:c.i,options:stars.map(x=>x.id)}; const s=stars.find(x=>x.id===a)||stars[0]; this.removeFromRoster(c,s);
        c.deck=this.shuffle([...c.deck,...c.discard]); c.discard=[]; }
      return done(); }
    case 'lostPlaybook': case 'fired': {
      const first=key==='lostPlaybook'?'team':'staff', second=key==='lostPlaybook'?'staff':'team';
      let list=c.upg[first]; let kind=first; if(!list.length){list=c.upg[second];kind=second;}
      if(list.length){ const a=yield {type:'returnUpgrade',coach:c.i,kind,options:list.map(x=>x.id)}; const u=list.find(x=>x.id===a)||list[0]; list.splice(list.indexOf(u),1);
        (kind==='team'?c.upgDeck:this.staffDeck).push(u); }
      return done(); }
    case 'videoCheck': { const r=yield* this.dieFor(c); if(r==='down')this.gainFans(c,-1); else if(r==='self'){ done(); this.queuePenalty(c); this.queuePenalty(c); return; } return done(); }
    case 'yellowCard': case 'shortTeamUpg': case 'shortStaffUpg': case 'karma': case 'caught': return keepPersist();
    case 'pumpkin': c.flags.pumpkin=(c.flags.pumpkin||0)+1; c.penalties.push(p); return;
    default: return done();
  }
};
G.afterReplenish=function*(c){
  c.flags=c.flags||{};
  while((c.flags.yellow||0)>0){
    c.flags.yellow--; this.discardPenaltyKey(c,'yellowCard');
    const pl=c.hand.filter(x=>x.def.up!==undefined); if(!pl.length)continue;
    const mx=Math.max(...pl.map(x=>x.def.up)); const cand=pl.filter(x=>x.def.up===mx);
    let pick=cand[0]; if(cand.length>1){ const a=yield {type:'yellowPick',coach:c.i,options:cand.map(x=>x.id)}; pick=cand.find(x=>x.id===a)||cand[0]; }
    c.hand.splice(c.hand.indexOf(pick),1); c.discard.push(pick); const x=this.drawCard(c); if(x)c.hand.push(x);
  }
};
G.afterSuccessfulTackle=function*(att,victim,m){
  const c=this.coaches[att.owner]; c.flags=c.flags||{};
  if((c.flags.karma||0)>0&&this.inPlay(att)){
    if((yield* this.dieFor(c))==='down'){ yield* this.hit(att,att,m,false); this.say('Karma del Caos'); c.flags.karma--; this.discardPenaltyKey(c,'karma'); }
  }
};
G.scoreboardStart=function*(ms){
  for(const i of this.order()){ const c=this.coaches[i]; c.flags=c.flags||{};
    if(c.flags.pumpkin>0){
      for(const m of ms){ const mine=this.playersAt(m,i).filter(p=>p.tokens.length); if(!mine.length)continue;
        const a=yield {type:'pumpkin',coach:i,options:mine.map(p=>p.id)}; const p=mine.find(x=>x.id===a)||mine[0];
        if(p.tokens.length){ const b=yield {type:'pumpkinToken',coach:i,pid:p.id,count:p.tokens.length}; const ti=Math.max(0,Math.min(p.tokens.length-1,b|0)); const t=p.tokens[ti]; if(t.k!=='eject'){ p.tokens.splice(ti,1); this.cheatDiscard.push(t);} } }
      c.flags.pumpkin=0; this.discardPenaltyKey(c,'pumpkin'); }
    if(c.flags.caught>0){ c.flags.caught=0; this.discardPenaltyKey(c,'caught'); }
  }
};
G.matchupPhaseEnd=function*(){
  const ms=this.matchupsList;
  if(this.week.includes('blackout')){ for(const i of this.order()){ for(const m of ms){ const mine=this.playersAt(m,i); if(!mine.length)continue; const a=yield {type:'blackoutPick',coach:i,options:mine.map(p=>p.id)}; const p=mine.find(x=>x.id===a)||mine[0]; yield* this.assignCheat(this.coaches[i],p,m); } } }
  if(this.week.includes('luckyStand')){ for(const i of this.order()){ const all=ms.flatMap(m=>this.playersAt(m,i)).filter(p=>!p.standing); if(!all.length)continue; const a=yield {type:'standOne',coach:i,options:all.map(p=>p.id),optional:true}; const p=all.find(x=>x.id===a); if(p)p.standing=true; } }
  if(this.week.includes('scavengers')){ for(const m of ms) for(const p of this.playersAt(m).filter(p=>!p.standing)) yield* this.injure(p,m); }
};
})(typeof window!=='undefined'?window:globalThis);
