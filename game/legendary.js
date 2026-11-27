/* Expansión Legendaria: capacidades, fichas y mecánicas nuevas. */
(function(root){
'use strict';
const BB=root.BB||require('./engine.js'); const G=BB.Game.prototype;
const nm=p=>p.def.name;
const REVEAL=function*(g,c,p,m,nombre){ const x=g.drawCard(c); if(!x){ yield* g.notice(nombre+': no quedan cartas en el mazo'); return; }
  if(x.def.up<=2){ yield* g.notice(`${nombre}: se revela ${x.def.name} (Poder ${x.def.up}) y se compromete en este enfrentamiento`); x.standing=true; g.placeSameZone(c,x,m,p.zone); yield* g.whenPlayed(c,x,m); yield* g.useSkills(c,x,m); }
  else { c.discard.push(x); yield* g.notice(`${nombre}: se revela ${x.def.name} (Poder ${x.def.up}); se descarta y ${p.def.name} gana TRAMPA`); yield* g.assignCheat(c,p,m); } };
// ---------- al jugarse / comprometer ----------
const PLAYED={
  spree:function*(g,c,p,m){ yield* REVEAL(g,c,p,m,'Juerga'); },
  overrun:function*(g,c,p,m){ if(g.hasAb(p,'overrun')) yield* REVEAL(g,c,p,m,'Arrollar (Overrun)'); },
  dive:function*(g,c,p,m){ let r=g.die(); yield* g.notice(`${nm(p)} (Zambullida) tira un dado: ${r==='down'?'gana SPRINT':'sin efecto'}`); if(r!=='down'){ const dv={p,m,c,ok:false}; yield* g.fire('diveFailed',dv); if(dv.ok)r='down'; } if(r==='down') yield* g.useIcon(c,p,m,'sprint'); },
  trained:function*(g,c,p,m){ if(g.playersAt(m,c.i).some(q=>q!==p&&g.hasAb(q,'beastTrainerName'))||g.playersAt(m,c.i).some(q=>q.def.name==='Bear Trainer')){ yield* g.notice(`${nm(p)} (Adiestrado) gana PASE`); yield* g.useIcon(c,p,m,'pass'); } },
};
G.legPlayed=function*(c,p,m){
  for(const k of p.def.abilities){ const f=PLAYED[k]; if(f&&!p.silenced) yield* f(this,c,p,m); const f2=CARD_PLAYED[k]; if(f2&&!p.silenced) yield* f2(this,c,p,m); }
};
const CARD_PLAYED={};
// ---------- respuestas (por evento) ----------
const ON={
  tackleHitPending:function*(g,x){ const a=x.att; if(g.hasAb(a,'thwack')&&x.ctx) x.ctx.noDownedSkills=true; },
  tackleSuccess:function*(g,x){
    const a=x.att,m=x.m,c=g.coaches[a.owner];
    if(g.hasAb(a,'prehensileArm')&&g.inPlay(a)){ yield* g.notice(`${nm(a)} (Brazo prensil) gana PASE PASE`); yield* g.useIcon(c,a,m,'pass'); if(g.inPlay(a)) yield* g.useIcon(c,a,m,'pass'); }
    if(g.hasAb(a,'prehensileTail')&&g.inPlay(a)&&x.wasCarrier){ const k=g.freeSlot(m); if(k){ const o=yield* g.pick(c.i,`${nm(a)}: Cola prensil`,[{id:'y',label:'Poner el balón en este jugador'},{id:'n',label:'No'}]); if(o&&o.id==='y'){ m[k]=a; yield* g.notice(`${nm(a)} recoge el balón con la cola`); } } }
  },
  ballChanged:function*(g,x){ const to=x.to,m=x.m; if(!to||to.m!==m)return; const c=g.coaches[to.owner];
    if(g.hasAb(to,'longLegs')){ yield* g.notice(`${nm(to)} (Piernas largas) gana SPRINT`); yield* g.useIcon(c,to,m,'sprint'); } },
};
const oldHook=G.abilityHook;
G.abilityHook=function*(evt,x){
  if(oldHook) yield* oldHook.call(this,evt,x);
  const f=ON[evt]; if(f) yield* f(this,x);
  const cf=CARD_ON[evt]; if(cf) for(const h of cf) yield* h(this,x);
};
const CARD_ON={};
G.legOn=function(evt,fn){ (CARD_ON[evt]=CARD_ON[evt]||[]).push(fn); };

// ================= LOTE B: capacidades individuales sin mecánicas nuevas =================
const has=(g,p,id)=>g.hasAb(p,'c'+id);
const P=(g,list)=>list.map(q=>({id:q.id,label:q.def.name+' ('+g.coaches[q.owner].name+')'}));
const byId=(l,a)=>a?l.find(q=>q.id===a.id):null;
G.discardPlayer=function(p){ const m=p.m; this.removeFromZone(p); if(m)this.dropBall(m,p); for(const t of p.tokens)this.cheatDiscard.push(t); p.tokens=[]; p.m=null; p.standing=true; this.coaches[p.owner].discard.push(p); };
G.downPlayer=function*(src,q,m,opt){ if(q.standing&&this.inPlay(q)) yield* this.hit(src,q,m,false,opt||{}); };
G.tryYes=function*(c,label,sub){ const o=yield* this.pick(c.i,label,[{id:'y',label:sub||'Sí'},{id:'n',label:'No'}]); return !!(o&&o.id==='y'); };
const frienPick=function*(g,c,label,list,opt){ if(!list.length)return null; return byId(list,yield* g.pick(c.i,label,P(g,list),opt)); };
Object.assign(CARD_PLAYED,{
 c557:function*(g,c,p,m){ const f=g.playersAt(m,c.i).filter(q=>q!==p&&q.standing); const q=yield* frienPick(g,c,'Caos: derriba a un aliado para ganar PLACAJE',f,true); if(q){ yield* g.notice(`${nm(p)} derriba a ${nm(q)} y gana PLACAJE`); yield* g.downPlayer(p,q,m); if(g.inPlay(p)) yield* g.useIcon(c,p,m,'tackle'); } },
 c570:function*(g,c,p,m){ const l=g.playersAt(m).filter(q=>q!==p&&q.tokens.length); if(!l.length)return; const q=yield* frienPick(g,c,'Mirar una ficha de trampa de…',l,true); if(q) yield* g.peekSwap(c.i,q,m); },
 c587:function*(g,c,p,m){ const d=g.playersAt(m,c.i).filter(q=>!q.standing); if(d.length&&(yield* g.tryYes(c,'Príncipe: ¿poner de pie a todos tus jugadores del enfrentamiento?'))){ for(const q of d){ q.standing=true; yield* g.fire('stoodUp',{p:q,m}); } yield* g.notice(`${nm(p)} pone de pie a sus compañeros`); } },
 c624:function*(g,c,p,m){ const f=g.matchupsList.filter(x=>x!==m).flatMap(x=>g.playersAt(x,c.i)).filter(q=>q!==p&&g.canMoveTo(c,m)); if(!f.length)return; const o=yield* g.pick(c.i,`${nm(p)}: Banshee`,[{id:'skills',label:'Usar sus habilidades'},{id:'move',label:'No usarlas y mover un aliado aquí'}]); if(o&&o.id==='move'){ const q=yield* frienPick(g,c,'¿A quién mueves aquí?',f); if(q){ g.movePlayer(q,m); p._end=true; yield* g.notice(`${nm(q)} se mueve junto a ${nm(p)}`); } } },
 c689:function*(g,c,p,m){ const s=g.playersAt(m).filter(q=>q.standing&&q.def.name==='Snotling'); const q=yield* frienPick(g,c,'Lanzador: ¿derribar a un Snotling para placar con +1?',s,true); if(q){ yield* g.downPlayer(p,q,m); p.pwr=(p.pwr||0)+1; yield* g.useIcon(c,p,m,'tackle'); p.pwr-=1; } },
 c693:function*(g,c,p,m){ if(!g.playersAt(m,c.i).some(q=>q!==p&&q.def.name.includes('Ogre')))return; const r=g.die(); yield* g.notice(`Lanzar Snotling: ${r==='down'?'puede usar PASE':r==='self'?'el Snotling queda herido':'sin efecto'}`); if(r==='down') yield* g.useIcon(c,p,m,'pass'); else if(r==='self') yield* g.injure(p,m); },
 c637:function*(g,c,p,m){ if(g.playersAt(m,c.i).some(q=>q!==p&&q.def.up>=4)){ yield* g.notice(`${nm(p)} gana PASE`); yield* g.useIcon(c,p,m,'pass'); } },
 c640:function*(g,c,p,m){ const o=g.playersAt(m).filter(q=>q.owner!==c.i&&q.def.up<=2); const q=yield* frienPick(g,c,'Ulrik: mover a un rival (≤2 de Poder)',o,true); if(!q)return; const ts=g.matchupsList.filter(x=>x!==m&&g.canMoveTo(g.coaches[q.owner],x)); if(!ts.length)return; const a=yield* g.pick(c.i,'¿A qué enfrentamiento?',ts.map(x=>({id:x.idx,label:x.card.name||(x.card.def&&x.card.def.name)||'Torneo'}))); const t=a&&g.findM(a.id); if(t){ g.movePlayer(q,t); yield* g.notice(`${nm(q)} es movido por ${nm(p)}`); } },
 c670:function*(g,c,p,m){ const f=g.playersAt(m,c.i).filter(q=>q!==p&&q.standing); const q=yield* frienPick(g,c,'Muerte Carmesí: ¿quién placa ya?',f,true); if(q) yield* g.useIcon(c,q,m,'tackle'); },
 c677:function*(g,c,p,m){ const o=g.playersAt(m).filter(q=>q.owner!==c.i&&q.standing&&g.legPow(q)<=g.legPow(p)); const q=yield* frienPick(g,c,'Dirty Dan: derriba a…',o); if(q){ yield* g.notice(`${nm(p)} derriba a ${nm(q)}`); yield* g.downPlayer(p,q,m); } },
 c708:function*(g,c,p,m){ const o=g.playersAt(m).filter(q=>q.owner!==c.i&&q.standing); const q=yield* frienPick(g,c,'Myrina: ¿derribar a un rival?',o,true); if(q){ yield* g.downPlayer(p,q,m); } },
 c709:function*(g,c,p,m){ const cs=g.coachesAt(m).filter(i=>i!==c.i); const cards=cs.flatMap(i=>g.coaches[i].upg.team.filter(k=>!g.coaches[i].exhausted.has(k.id)).map(k=>({id:k.id,label:k.def.name+' ('+g.coaches[i].name+')',i}))); if(!cards.length)return; const a=yield* g.pick(c.i,'Karla: agota una mejora de equipo rival',cards,true); if(a){ const k=cards.find(z=>z.id===a.id); g.coaches[k.i].exhausted.add(k.id); yield* g.notice(`Se agota ${a.label}`); } },
 c711:function*(g,c,p,m){ if(m.kind==='tournament')return; if(yield* g.tryYes(c,'Zara: ¿girar el enfrentamiento 180º?')){ const L=m.L; m.L=m.R; m.R=L; for(const q of m.L)q.zone='L'; for(const q of m.R)q.zone='R'; yield* g.notice('El enfrentamiento gira 180º: las zonas se intercambian'); } },
 c721:function*(g,c,p,m){ if(g.playersAt(m).length===1&&m.nb!==2){ m.nb=2; m.ball2=p; yield* g.notice(`${nm(p)}: se pone un balón nuevo sobre él`); } },
 c744:function*(g,c,p,m){ for(const q of g.playersAt(m,c.i).filter(z=>!z.standing)){ const r=g.die(); if(r==='self'){ q.standing=true; yield* g.fire('stoodUp',{p:q,m}); yield* g.notice(`${nm(q)} se levanta`); } } },
 c745:function*(g,c,p,m){ yield* CARD_PLAYED.c744(g,c,p,m); },
 c748:function*(g,c,p,m){ g.gainFans(c,1); yield* g.notice(`${nm(p)}: +1 aficionado`); },
 c818:function*(g,c,p,m){ const f=g.playersAt(m,c.i).filter(q=>q!==p); const q=yield* frienPick(g,c,'Fuggit: ¿herir a un aliado para +2 de Poder y TRAMPA?',f,true); if(q){ yield* g.injure(q,m,p); p.pwr=(p.pwr||0)+2; yield* g.assignCheat(c,p,m); } },
 c814:function*(g,c,p,m){ },
});
const CO=(evt,fn)=>G.legOn(evt,fn);
CO('tackleSuccess',function*(g,x){ const a=x.att,v=x.victim,m=x.m,c=g.coaches[a.owner];
  if(has(g,a,750)&&g.inPlay(a)) yield* g.assignCheat(c,a,m);
  if(has(g,a,827)&&g.inPlay(a)) yield* g.assignCheat(c,a,m);
  if(has(g,a,773)&&g.inPlay(v)){ yield* g.notice(`${nm(a)} hiere a ${nm(v)}`); yield* g.injure(v,m,a); }
  if(has(g,a,767)&&x.wasCarrier&&g.inPlay(a)){ const k=g.freeSlot(m); if(k){ m[k]=a; yield* g.notice(`${nm(a)} se queda con el balón`); } }
  if(has(g,a,672)&&g.inPlay(a)){ const f=g.playersAt(m,c.i).filter(q=>q!==a&&q.standing&&q.def.up<a.def.up); const q=yield* frienPick(g,c,'Wormhole: ¿quién placa ya?',f,true); if(q) yield* g.useIcon(c,q,m,'tackle'); }
  if(has(g,a,558)&&g.inPlay(a)) yield* g.useIcon(c,a,m,'foul');
});
CO('tackleHitPending',function*(g,x){ const v=x.victim; if(has(g,v,600)){ const c=g.coaches[v.owner]; const f=g.playersAt(x.m,c.i).filter(q=>q!==v); const q=yield* frienPick(g,c,'Duque: ¿quién recibe el placaje?',f,true); if(q){ x.victim=q; x.wasCarrier=g.holds(x.m,q); x.wasStanding=q.standing; } } });
CO('tackleDeclared',function*(g,x){ const a=x.att,t=x.tar; if(has(g,a,681)&&g.legPow(a)>g.legPow(t)){ g.gainFans(g.coaches[a.owner],-2); yield* g.notice(`${nm(a)} pierde 2 aficionados`); } });
CO('diceRolled',function*(g,x){ const a=x.att; if(has(g,a,554)&&!x.rerollOne&&x.dice.length){ if(yield* g.tryYes(g.coaches[a.owner],'Saurus Blitzer: ¿repetir 1 dado de placaje?','Repetir 1 dado')) x.rerollOne={coach:a.owner}; } });
CO('tackleResolved',function*(g,x){ const a=x.att,t=x.tar,m=x.m,res=x.res||[],c=g.coaches[a.owner];
  if((has(g,a,723)||has(g,a,727))&&x.dice&&x.dice.length===2&&x.dice.every(d=>d==='down')&&g.inPlay(t)){ yield* g.notice(`${nm(a)}: dos placajes, ¡${nm(t)} queda herido!`); yield* g.injure(t,m,a); }
  if(has(g,a,814)&&!res.includes('down')){ yield* g.notice(`Blurb falla: ${nm(a)} y ${nm(t)} quedan heridos`); if(g.inPlay(t))yield* g.injure(t,m,a); if(g.inPlay(a))yield* g.injure(a,m,a); }
  if(has(g,a,604)&&!res.includes('down')&&g.inPlay(a)&&a.standing&&(yield* g.tryYes(c,'Cain: ¿derribarte para placar con tu Poder de pie?'))){ yield* g.downPlayer(a,a,m,{noDownedSkills:true}); yield* g.useTackle(c,a,m,{useUp:true}); }
});
CO('downed',function*(g,x){ const p=x.p,m=x.m;
  if(has(g,p,641)){ for(const q of g.playersAt(m).filter(z=>z.standing&&z!==p)){ if(g.die()==='self'){ yield* g.notice(`${nm(p)} arrastra a ${nm(q)}`); yield* g.downPlayer(p,q,m); } } }
  if((has(g,p,742)||has(g,p,680))&&x.byTackle&&!p._once){ p._once=true; p.standing=true; p.mods.push(-1); yield* g.notice(`${nm(p)} se levanta al instante (ficha -1 de Poder)`); }
  if(has(g,p,743)&&x.byTackle&&x.src&&x.src!==p&&g.inPlay(x.src)&&x.src.standing){ yield* g.notice(`${nm(x.src)} también cae`); yield* g.downPlayer(p,x.src,m,{noDownedSkills:true}); }
  if(has(g,p,774)){ const c=g.coaches[p.owner]; const n=g.drawCard(c); if(n){ n.standing=true; g.placeSameZone(c,n,m,p.zone); if(x.wasCarrier){ for(const k of g.slotsOf(m)) if(m[k]===null||m[k]===p) { m[k]=n; break; } } yield* g.notice(`${nm(p)}: ${nm(n)} entra en su lugar`); } }
  for(const e of g.playersAt(m,p.owner).filter(q=>q!==p&&q.standing&&has(g,q,622))){ const c=g.coaches[e.owner]; if(yield* g.tryYes(c,`${nm(e)}: ¿descartarte para levantar a ${nm(p)}?`)){ g.discardPlayer(e); p.standing=true; yield* g.fire('stoodUp',{p,m}); yield* g.notice(`${nm(p)} se levanta`); break; } }
  if(p.standing===false){} 
});
CO('injured',function*(g,x){ const m=x.m; if(!m)return; for(const q of g.playersAt(m,x.p.owner)){ if(q!==x.p&&has(g,q,726)){ q.mods.push(1); yield* g.notice(`${nm(q)} gana 1 de Poder`); } } });
CO('ballChanged',function*(g,x){ const to=x.to,m=x.m; if(!to||to.m!==m)return; const c=g.coaches[to.owner];
  if(has(g,to,553)&&(yield* g.tryYes(c,'Saurus Sprinter: ¿usar SPRINT?'))) yield* g.useIcon(c,to,m,'sprint');
  if(has(g,to,706)){ yield* g.notice(`${nm(to)} gana SPRINT`); yield* g.useIcon(c,to,m,'sprint'); }
  if(has(g,to,643)){ const o=g.playersAt(m).filter(q=>q.owner!==to.owner&&q.standing); const q=yield* frienPick(g,c,'Wolfhowl: derriba a un rival',o); if(q){ yield* g.downPlayer(to,q,m); const r=g.die(); const k=g.slotOf(m,to)||'ball'; if(r==='down'){ m[k]=q; yield* g.notice(`${nm(q)} se queda con el balón`);} else { m[k]=null; yield* g.notice('El balón vuelve a mitad de campo'); } } }
});
CO('ballDropped',function*(g,x){ const p=x.p,m=x.m,c=g.coaches[p.owner];
  if(has(g,p,632)&&g.inPlay(p)){ yield* g.notice(`${nm(p)} gana TRAMPA`); yield* g.assignCheat(c,p,m); }
});
CO('committed',function*(g,x){ const m=x.m,p=x.p; for(const q of g.playersAt(m).filter(z=>z!==p&&z.standing&&has(g,z,603))){ const c=g.coaches[q.owner]; if(yield* g.tryYes(c,`${nm(q)}: ¿derribarte y derribar a ${nm(p)}?`)){ yield* g.downPlayer(q,p,m); yield* g.downPlayer(q,q,m); } } });
CO('scorePhase',function*(g,x){ const m=x.m;
  for(const p of g.playersAt(m)){ const c=g.coaches[p.owner];
    if(has(g,p,737)&&g.holds(m,p)){ g.gainFans(c,1); yield* g.notice(`${nm(p)}: +1 aficionado`); }
    if(has(g,p,753)){ const ts=g.playersAt(m).flatMap(q=>q.tokens.map(t=>({id:q.id+':'+q.tokens.indexOf(t),label:`${nm(q)}: ${t.k==='eject'?'expulsión':t.k==='flag'?'bandera':t.k==='pen'?'sanción':'poder '+t.p}`,q,t}))); if(ts.length){ const a=yield* g.pick(c.i,'Heinrich: descarta una ficha revelada',ts,true); const z=ts.find(o=>a&&o.id===a.id); if(z){ z.q.tokens.splice(z.q.tokens.indexOf(z.t),1); g.cheatDiscard.push(z.t); } } }
  } });


// ================= Food, Luna, utilidades =================
G.peekSwap=function*(i,q,m){ const t=q.tokens.find(x=>!x.faceUp); if(!t)return; const lab=t.k==='eject'?'Expulsión':t.k==='flag'?'Bandera de '+(t.f||1)+' afic.':t.k==='pen'?'Sanción':'Poder '+(t.p>0?'+'+t.p:t.p||0);
  const o=yield* this.pick(i,`Ficha de trampa de ${nm(q)}: ${lab}`,[{id:'keep',label:'Dejarla'},{id:'disc',label:'Descartarla (nueva ficha)'}]);
  if(o&&o.id==='disc'){ q.tokens.splice(q.tokens.indexOf(t),1); this.cheatDiscard.push(t); yield* this.assignCheat(this.coaches[i],q,m); yield* this.notice(`${nm(q)} recibe una ficha de trampa nueva`); } };
// ---- Food (Halflings)
const FOOD=['gain','gain','gain','none','none','p1','p1','p1','p1','p1','p1','p2','p2','m2','m2'];
G.foodReturn=function(c,t){ c.foodPool.push(t); c.foodPool=this.shuffle(c.foodPool); };
G.foodAssign=function*(c,p,m){ if(!c.foodPool)c.foodPool=this.shuffle(FOOD.map(k=>({k}))); if(!c.foodPool.length){ yield* this.notice('No quedan fichas de Comida: se ignora la capacidad'); return; }
  const t=c.foodPool.pop(); p.food=(p.food||[]); p.food.push(t);
  const txt={gain:'+1 aficionado inmediato',none:'sin efecto',p1:'+1 de Poder',p2:'+2 de Poder',m2:'-2 de Poder (mín. 0)'}[t.k];
  if(t.k==='gain'){ this.gainFans(c,1); }
  yield* this.notice(`${nm(p)} recibe Comida: ${txt}`); yield* this.fire('foodGained',{p,c,m}); };
const foodPow=p=>(p.food||[]).reduce((a,t)=>a+(t.k==='p1'?1:t.k==='p2'?2:t.k==='m2'?-2:0),0);
const oldLM=G.legMod; G.legMod=function(p){ let v=oldLM.call(this,p); if(p.food)v+=foodPow(p); return v; };
const oldInj=G.injure; G.injure=function*(p,...r){ if(p.food&&p.food.length){ const c=this.coaches[p.owner]; for(const t of p.food)this.foodReturn(c,t); p.food=[]; } return yield* oldInj.call(this,p,...r); };
CO('scoreFinal',function*(g,x){ for(const p of g.playersAt(x.m)){ if(p.food&&p.food.length){ const c=g.coaches[p.owner]; for(const t of p.food)g.foodReturn(c,t); p.food=[]; } } });
Object.assign(CARD_PLAYED,{
 c577:function*(g,c,p,m){ for(const q of [p,...g.playersAt(m,c.i).filter(z=>z!==p)]) yield* g.foodAssign(c,q,m); },
 c579:function*(g,c,p,m){ yield* g.foodAssign(c,p,m); const f=g.playersAt(m,c.i).filter(q=>q!==p); const q=yield* frienPick(g,c,'Comida para otro aliado',f); if(q) yield* g.foodAssign(c,q,m); },
 c747:function*(g,c,p,m){ const f=g.playersAt(m,c.i).filter(q=>q!==p); if(!f.length)return; if(!(yield* g.tryYes(c,'Cindy: ¿dar Comida a 2 compañeros?')))return; const a=yield* frienPick(g,c,'Primer compañero',f); if(a){ yield* g.foodAssign(c,a,m); const r=f.filter(z=>z!==a); const b=yield* frienPick(g,c,'Segundo compañero',r); if(b) yield* g.foodAssign(c,b,m); } },
});
CO('tackleSuccess',function*(g,x){ if(has(g,x.att,578)&&g.inPlay(x.att)) yield* g.foodAssign(g.coaches[x.att.owner],x.att,x.m); });
// ---- Luna (Necro)
const moonOf=g=>{ return g.moonGone?'NONE':(g.moon||'MORR'); };
G.moonState=function(){ return moonOf(this); };
G.legTackleMod=function(p,o,att){ let v=0; const mo=moonOf(this); if(has(this,p,580)){ if(mo==='MANN'&&!att)v+=2; if(mo==='MORR'&&att)v+=1; } return v; };
const grantNow=function*(g,c,p,m,keys,icons){ p.grant=(p.grant||[]); for(const k of keys)if(!p.grant.includes(k))p.grant.push(k); for(const i of icons){ if(!p.standing||!g.inPlay(p))break; yield* g.useIcon(c,p,m,i); } };
Object.assign(CARD_PLAYED,{
 c583:function*(g,c,p,m){ if(moonOf(g)==='MANN'){ yield* g.notice('Luna Mannslieb: Necro Ghoul gana SPRINT'); yield* grantNow(g,c,p,m,[],['sprint']); } },
 c584:function*(g,c,p,m){ if(moonOf(g)==='MANN'){ yield* g.notice('Luna Mannslieb: Werewolf gana PASE y SPRINT'); yield* grantNow(g,c,p,m,[],['pass','sprint']); } else { yield* g.notice('Luna Morrslieb: Werewolf gana PLACAJE y FRENESÍ'); yield* grantNow(g,c,p,m,['frenzy'],['tackle']); } },
 c585:function*(g,c,p,m){ if(moonOf(g)==='MORR'){ yield* g.notice('Luna Morrslieb: Revenant gana TRAMPA y FRENESÍ'); yield* grantNow(g,c,p,m,['frenzy'],['cheat']); } },
});
G.on&&0;
CO('iconUsed',function*(g,x){ if(x.icon==='MORRCHG'||x.icon==='MANNCHG'){ const n=x.icon==='MORRCHG'?'MORR':'MANN'; if(x.p.standing){ const mc={to:n,cancel:false}; yield* g.fire('moonChange',mc); if(mc.cancel){ yield* g.notice('La Luna no cambia'); return; } g.moon=n; yield* g.notice(`La Luna cambia a ${n==='MORR'?'Morrslieb':'Mannslieb'}`); } } });


// ================= Faraón / Inmortal (Khemri) y Warpstone (Underworld) =================
G.pharaohAt=function(p,m){ return this.playersAt(m,p.owner).some(q=>q!==p&&q.def.pharaoh&&!q.silenced&&q.standing); };
G.warp=function(m){ return this.playersAt(m).reduce((a,q)=>a+(q.def.w||0),0); };
const WGATE={593:{thickSkull:3},597:{overrun:2},598:{safeHands:2}};
const oldHas=G.hasAb; G.hasAb=function(p,k){ if(!oldHas.call(this,p,k))return false; const gt=WGATE[p.def.id]; if(gt&&gt[k]&&p.m&&this.warp(p.m)<gt[k])return false; if(((p.def.id===590&&k==='frenzy')||(p.def.id===586&&k==='dirtyPlayer'))&&!(p.m&&this.pharaohAt(p,p.m)))return false; return true; };
const oldTM=G.legTackleMod; G.legTackleMod=function(p,o,att){ let v=oldTM?oldTM.call(this,p,o,att):0; if(att&&p.def.id===590&&p.m&&this.pharaohAt(p,p.m))v+=1; if(p.def.id===593&&p.m&&this.warp(p.m)>=5)v+=1; return v; };
// Piel dura (Thick Skull)
CO('tackleHitPending',function*(g,x){ const v=x.victim; if(g.hasAb(v,'thickSkull')){ const r=[g.die(),g.die()]; const ok=r.every(d=>d==='down'); yield* g.notice(`${nm(v)} (Cabeza dura) tira 2 dados: ${ok?'¡2 placajes! El atacante cae en su lugar':'sin efecto'}`); if(ok){ x.victim=x.att; x.wasCarrier=g.holds(x.m,x.att); x.wasStanding=x.att.standing; } } });
Object.assign(CARD_PLAYED,{
 c589:function*(g,c,p,m){ if(g.pharaohAt(p,m)){ yield* g.notice('Faraón: Thro-Ra gana SPRINT'); yield* g.useIcon(c,p,m,'sprint'); } },
 c586:function*(){},
 c591:function*(g,c,p,m){ const w=g.warp(m); if(w>=2){ yield* g.notice(`Warpstone ${w}: gana PASE`); yield* g.useIcon(c,p,m,'pass'); } if(w>=4&&g.inPlay(p)&&p.standing){ yield* g.notice('Warpstone ≥4: gana FALTA'); yield* g.useIcon(c,p,m,'foul'); } },
 c596:function*(g,c,p,m){ if(g.warp(m)>=3){ yield* g.notice('Warpstone ≥3: gana PLACAJE'); yield* g.useIcon(c,p,m,'tackle'); } },
});
CARD_PLAYED.c592=CARD_PLAYED.c591;
CO('injured',function*(g,x){ const s=x.src; if(!s||s===x.p||!x.m||!g.inPlay(s)||!s.standing)return; if(has(g,s,594)||has(g,s,595)){ if(g.warp(x.m)>=2){ yield* g.notice(`${nm(s)} hiere a un rival: gana PLACAJE`); yield* g.useIcon(g.coaches[s.owner],s,x.m,'tackle'); } } });

CO('regenFailed',function*(g,x){ const p=x.p; if(g.hasAb({...p,standing:true,silenced:p.silenced,def:p.def,grant:p.grant,m:p.m},'rot')&&g.inPlay(p)){ const r=g.die(); yield* g.notice(`${nm(p)} (Putrefacción): ${r==='self'?'¡queda herido!':'sin efecto'}`); if(r==='self') yield* g.injure(p,x.m); } });
CO('downed',function*(g,x){ const p=x.p; if(p.def.id===588&&!p.silenced){ if(x.byTackle&&g.inPlay(p)){ const r=g.die(); yield* g.notice(`${nm(p)}: ${r==='self'?'¡queda herido!':'se salva'}`); if(r==='self') yield* g.injure(p,x.m,x.src); } } });

// ================= Banners (Imperial), Chomp! (Black Orcs), Seduce (Slaanesh) =================
const BANN={glory:'Estandarte de Gloria',strength:'Estandarte de Fuerza',prestige:'Estandarte de Prestigio'};
G.bannerAvail=function(c,k){ c.banners=c.banners||{glory:null,strength:null,prestige:null}; return !c.banners[k]; };
G.bannerAssign=function*(c,k,m,opt){ if(!this.bannerAvail(c,k))return false; if(opt&&opt.may&&!(yield* this.tryYes(c,`¿Colocar ${BANN[k]} en este enfrentamiento?`)))return false; c.banners[k]=m; (m.bn=m.bn||{})[c.i]=(m.bn[c.i]||[]).concat(k); yield* this.notice(`${BANN[k]} colocado en el enfrentamiento`); return true; };
const hasBn=(p,k)=>!!(p.m&&p.m.bn&&(p.m.bn[p.owner]||[]).includes(k));
const lm2=G.legMod; G.legMod=function(p){ let v=lm2.call(this,p); if(hasBn(p,'strength'))v+=1; if(this.hasAb(p,'c559')){ v+=(p.m?this.playersAt(p.m):[]).filter(q=>!q.standing).length; } return v; };
const ha2=G.hasAb; G.hasAb=function(p,k){ if(k==='standFirm'&&p.standing&&!p.silenced&&hasBn(p,'prestige'))return true; return ha2.call(this,p,k); };
const cb2=G.canBeTackled; G.canBeTackled=function(q){ if(hasBn(q,'prestige')&&q.standing&&q.m&&this.holds(q.m,q))return false; return cb2.call(this,q); };
CO('tackleSuccess',function*(g,x){ if(has(g,x.att,804)&&g.inPlay(x.att)) yield* g.bannerAssign(g.coaches[x.att.owner],'strength',x.m,{may:true}); });
CO('ballChanged',function*(g,x){ const to=x.to; if(to&&to.m===x.m&&has(g,to,808)) yield* g.bannerAssign(g.coaches[to.owner],'prestige',x.m,{may:true}); });
CO('scorePhase',function*(g,x){ const m=x.m; if(m.bn) for(const i in m.bn){ if(m.bn[i].includes('glory')){ g.gainFans(g.coaches[i|0],1); yield* g.notice(`${BANN.glory}: +1 aficionado`); } } });
// Chomp!
const CHOMP={811:'pass',812:'sprint',813:'tackle'};
const CN={pass:'PASE',sprint:'SPRINT',tackle:'PLACAJE'};
G.chompAssign=function*(c,icon,m){ c.chomp=c.chomp||{pass:null,sprint:null,tackle:null}; if(c.chomp[icon])return; c.chomp[icon]=m; (m.chomp=m.chomp||[]).push({icon,owner:c.i}); yield* this.notice(`Ficha Chomp! (${CN[icon]}) colocada en el enfrentamiento`); };
for(const id of [811,812,813]) CARD_PLAYED['c'+id]=function*(g,c,p,m){ yield* g.chompAssign(c,CHOMP[id],m); };
const ui2=G._useIcon; G._useIcon=function*(c,p,m,icon,sc0){ if(m&&m.chomp){ const t=m.chomp.find(z=>z.icon===icon&&z.owner!==p.owner); if(t){ m.chomp.splice(m.chomp.indexOf(t),1); yield* this.fire('chompTriggered',{m,owner:t.owner,icon}); yield* this.notice(`¡Chomp!: ${nm(p)} no puede usar ${CN[icon]||icon}`); return; } } return yield* ui2.call(this,c,p,m,icon,sc0); };
CO('scoreFinal',function*(g,x){ delete x.m.chomp; });
G.legMaint=function(){ for(const c of this.coaches){ c.banners=null; c.chomp=null; c.foodPool=null; c._muInit=false; c.muDeck=null; } };
// Seduce
Object.assign(CARD_PLAYED,{ c559:function*(g,c,p,m){ const o=g.playersAt(m).filter(q=>q!==p); const q=yield* frienPick(g,c,'Demonette: coloca una ficha Seduce en…',o); if(q){ q.seduce=true; yield* g.notice(`${nm(q)} queda seducido`); } } });
CO('downed',function*(g,x){ const p=x.p,m=x.m; if(p.def.id!==559||p.silenced)return; for(const q of g.playersAt(m).filter(z=>z!==p&&z.seduce&&z.standing)){ yield* g.notice(`${nm(q)} seducido cae`); yield* g.downPlayer(p,q,m); } });
CO('scoreFinal',function*(g,x){ for(const q of g.playersAt(x.m))q.seduce=false; });


// ================= Mutaciones / Horrores (Tzeentch) =================
const MUT_AB={788:'imposing',792:'frenzy',794:'thickSkull',797:'interception'};
const hm=G.hasAb; G.hasAb=function(p,k){ if(p.mut&&p.mut.length&&p.standing&&!p.silenced){ for(const mu of p.mut) if(MUT_AB[mu.id]===k)return true; } return hm.call(this,p,k); };
const lm3=G.legMod; G.legMod=function(p){ let v=lm3.call(this,p); if(p.mut&&p.standing){ for(const mu of p.mut){ if(mu.id===793)v+=1; if(mu.id===796)v-=3; } } return v; };
G.legSetupBlue=function(){ for(const c of this.coaches){ if(c._blue)continue; c._blue=[]; for(const z of ['deck','hand','discard']){ const keep=[]; for(const q of c[z]){ if(q.def&&q.def.id===787)c._blue.push(q); else keep.push(q); } c[z]=keep; } } };
G.gainMutation=function*(c,p,m){ if(!this.data.mutations||!this.data.mutations.length)return; if(!c.muDeck||!c.muDeck.length&&!c._muInit){ c._muInit=true; c.muDeck=this.shuffle(this.data.mutations.slice()); } yield* this.fire('mutationPeek',{c,p}); const mu=c.muDeck.pop(); if(!mu){ yield* this.notice('No quedan cartas de Mutación'); return; }
  (p.mut=p.mut||[]).push(mu); yield* this.notice(`${nm(p)} gana la Mutación «${mu.name}»: ${mu.text.replace(/\[[^\]]*\]\s*/,'')}`);
  const IC={791:'pass',792:'tackle',795:'sprint',798:'foul'}; if(IC[mu.id]&&this.inPlay(p)&&p.standing) yield* this.useIcon(c,p,m,IC[mu.id]);
  if(mu.id===789){ const rs=this.playersAt(m).filter(q=>q.owner!==p.owner); const q=yield* frienPick(this,c,'Mirada hipnótica: un rival pierde sus capacidades',rs); if(q){ q.silenced=true; yield* this.notice(`${nm(q)} pierde sus capacidades`); } }
  if(p.mut.some(z=>z.id===790)&&this.inPlay(p)){ const sk=[...new Set(p.def.skills.flat())].filter(i=>['tackle','pass','sprint','cheat','foul'].includes(i)); if(sk.length){ const o=yield* this.pick(c.i,'Cola: usa una de tus habilidades',sk.map(i=>({id:i,label:i})),true); if(o) yield* this.useIcon(c,p,m,o.id); } }
  if(mu.id===791)p.noBall=true; };
CO('scoreFinal',function*(g,x){ for(const q of g.playersAt(x.m)){ q.mut=[]; q.noBall=false; } });
CO('scoreEnd',function*(g,x){ g._scoring=false; });
CO('scoreFinal',function*(g,x){ for(const q of g.playersAt(x.m).filter(z=>z.def.id===787)){ const c=g.coaches[q.owner]; g.dropBall(x.m,q); g.removeFromZone(q); q.m=null; c._blue.push(q); yield* g.notice('Blue Horror se retira del juego'); } });
CO('ballChanged',function*(g,x){ const to=x.to; if(to&&to.noBall&&to.m===x.m){ for(const k of g.slotsOf(x.m)) if(x.m[k]===to) x.m[k]=(x.from&&x.from!==to&&g.inPlay(x.from))?x.from:null; yield* g.notice(`${nm(to)} (Manos resbaladizas) no puede ser portador`); } });
const us2=G.useSprint; G.useSprint=function*(c){ const n=c.discard.length; yield* us2.call(this,c); this._lsd=c.discard.length>n?c.discard[c.discard.length-1]:null; };
CO('iconUsed',function*(g,x){ if(x.icon==='sprint'&&x.p.def.id===783&&g._lsd&&g._lsd.def.up>=3&&g.inPlay(x.p)){ g._lsd=null; yield* g.gainMutation(g.coaches[x.p.owner],x.p,x.m); } });
CO('injured',function*(g,x){ const s=x.src; if(s&&s!==x.p&&s.def.id===784&&g.hasAb(s,'c784')&&g.legPow(x.p)<=2&&g.inPlay(s)) yield* g.gainMutation(g.coaches[s.owner],s,x.m);
  if(x.p.def.id===787){ const c=g.coaches[x.p.owner],i=c.discard.indexOf(x.p); if(i>=0){ c.discard.splice(i,1); c._blue.push(x.p); yield* g.notice('Blue Horror herido: se retira del juego'); } } });
CO('tackleSuccess',function*(g,x){ const a=x.att; if(a.def.id===786&&g.inPlay(a)&&g.inPlay(x.victim)&&g.legPow(x.victim)>=g.legPow(a)) yield* g.gainMutation(g.coaches[a.owner],a,x.m); });
CARD_PLAYED.c787=function*(g,c,p,m){ yield* g.gainMutation(c,p,m); };
CO('downed',function*(g,x){ const p=x.p; if(p.def.id!==785||p.silenced)return; const m=x.m,c=g.coaches[p.owner],z=p.zone; g.discardPlayer(p); yield* g.notice('Pink Horror se divide en 2 Blue Horrors'); for(let i=0;i<2;i++){ const b=c._blue.pop(); if(!b){ yield* g.notice('No quedan Blue Horrors'); break; } b.standing=true; g.placeSameZone(c,b,m,z); yield* g.legPlayed(c,b,m); } });


// ================= Giant Squig / Ingest (Evil Gitz) =================
CO('scorePhase',function*(g,x){ g._scoring=true; });
const lm4=G.legMod; G.legMod=function(p){ let v=lm4.call(this,p); if(this._scoring&&p.ingested&&p.ingested.length)v+=p.ingested.reduce((a,q)=>a+q.def.up,0); return v; };
const lc2=G.legalCommits; G.legalCommits=function(c){ let out=lc2.call(this,c); const has1=c.hand.some(q=>q.def.id===629),has2=c.hand.some(q=>q.def.id===630); out=out.filter(o=>{ const q=c.hand.find(z=>z.id===o.pid); if(!q)return true; if(q.def.id===629)return false; if(q.def.id===630)return has1; return true; }); return out; };
// Al comprometer la parte 1/2, la 2/2 se asigna al mismo enfrentamiento y se roba una carta
CARD_PLAYED.c630=function*(g,c,p,m){ const i=c.hand.findIndex(q=>q.def.id===629); if(i<0)return; const part=c.hand.splice(i,1)[0]; part.standing=true; g.placeSameZone(c,part,m,p.zone); const x=g.drawCard(c); if(x)c.hand.push(x); yield* g.notice('Giant Squig: se asigna la parte 2/2 y robas una carta'); };
// descartar una parte sola al inicio del turno: se ofrece en el 'turn' como pase con descarte (ver passDiscard)
G.ingest=function*(c,p,q,m){ if(!q||!this.inPlay(q))return; this.dropBall(m,q); this.removeFromZone(q); q.m=null; (p.ingested=p.ingested||[]).push(q); (c._ingestedAll=c._ingestedAll||[]).push(q); yield* this.notice(`${nm(p)} ingiere a ${nm(q)}`); };
CARD_PLAYED.c633=function*(g,c,p,m){ const f=g.playersAt(m,c.i).filter(q=>q!==p); const q=yield* frienPick(g,c,'Hungry Squig: ¿ingerir a un aliado? (+2 al próximo placaje)',f,true); if(q){ yield* g.ingest(c,p,q,m); p._ingestBonus=2; } };
const lt3=G.legTackleMod; G.legTackleMod=function(p,o,att){ let v=lt3?lt3.call(this,p,o,att):0; if(att&&p._ingestBonus)v+=p._ingestBonus; return v; };
CO('tackleResolved',function*(g,x){ if(x.att._ingestBonus)x.att._ingestBonus=0; });
CO('injured',function*(g,x){ const s=x.src; if(s&&s.def.id===634&&s!==x.p&&g.hasAb(s,'c634')&&!x.p.def.star&&x.p.kind!=='star'&&g.inPlay(s)){ const c=g.coaches[s.owner],o=g.coaches[x.p.owner]; const i=o.discard.indexOf(x.p); if(i>=0&&(yield* g.tryYes(c,`Cave Squig: ¿ingerir a ${nm(x.p)}?`))){ o.discard.splice(i,1); (s.ingested=s.ingested||[]).push(x.p); (g._ingestedAll=g._ingestedAll||[]).push(x.p); yield* g.notice(`${nm(s)} ingiere a ${nm(x.p)}`); } } });
const lmt=G.legMaint; G.legMaint=function(){ lmt.call(this); for(const q of (this._ingestedAll||[])){ this.coaches[q.owner].discard.push(q); } this._ingestedAll=[]; for(const c of this.coaches)for(const p of c.discard)p.ingested=[]; };


// ================= Veteranos (Elfheim Eagles) =================
G.vetFind=function(c,name){ for(const z of ['deck','discard','hand']){ const i=c[z].findIndex(q=>q.def.name===name&&!q.def.vet&&q.def.id>=560&&q.def.id<566); if(i>=0)return {z,i}; } return null; };
G.vetUpgrade=function*(c,n){ const T=this.data.teams[c.team]; if(!T||!T.veterans||!T.veterans.length)return; if(!c.vetPool)c.vetPool=this.shuffle(T.veterans.slice());
  const drawn=[]; for(let k=0;k<n&&c.vetPool.length;k++) drawn.push(c.vetPool.pop()); const ok=drawn.filter(d=>this.vetFind(c,d.name)); if(!ok.length){ for(const d of drawn)c.vetPool.push(d); return; }
  let pick=ok[0]; if(ok.length>1){ const o=yield* this.pick(c.i,'Veterano: elige una carta',ok.map((d,i)=>({id:i,label:d.name+' (Veterano)'}))); pick=ok[(o&&o.id)|0]||ok[0]; }
  for(const d of drawn) if(d!==pick)c.vetPool.unshift(d);
  const f=this.vetFind(c,pick.name); const old=c[f.z][f.i]; const nw=this.mk(Object.assign({},pick,{vet:true}),c.i,'player'); c[f.z][f.i]=nw; c.deck=this.shuffle(c.deck);
  yield* this.notice(`¡${pick.name} se convierte en Veterano! Sustituye a su versión normal`); };
const pi2=G.payItem; G.payItem=function*(c,t,n){ yield* pi2.call(this,c,t,n); if(t==='T'&&n>=1&&c.team==='elfheim'&&this.vetUpgrade) yield* this.vetUpgrade(c,n); };
G.legMaintVet=1;


// ================= Cartas restantes (lote C) =================
const EXTRA={636:['ignoreX'],814:['savage']};
const hx=G.hasAb; G.hasAb=function(p,k){ const e=EXTRA[p.def.id]; if(e&&e.includes(k)&&p.standing&&!p.silenced)return true; return hx.call(this,p,k); };
// 555 Minotauro: al caer gana PLACAJE; si placa con éxito estando caído gana F
CO('downed',function*(g,x){ const p=x.p; if(p.def.id===555&&!p.silenced&&g.inPlay(p)&&!p.standing){ yield* g.notice(`${nm(p)} gana PLACAJE al caer`); yield* g.useTackle(g.coaches[p.owner],p,x.m); } });
CO('tackleSuccess',function*(g,x){ const a=x.att; if(a.def.id===555&&!a.standing&&!a.silenced){ g.gainFans(g.coaches[a.owner],1); yield* g.notice(`${nm(a)}: +1 aficionado`); }
  if(a.def.id===568&&g.inPlay(a)&&a.standing){ yield* g.notice(`${nm(a)} gana PASE`); yield* g.useIcon(g.coaches[a.owner],a,x.m,'pass'); }
  if(a.def.id===669&&!a.standing&&!a.silenced&&g.inPlay(a)){ yield* g.notice(`${nm(a)} puede REGENERAR`); yield* g.regenerate(g.coaches[a.owner],a,x.m); } });
CO('ballChanged',function*(g,x){ const to=x.to; if(!to||to.m!==x.m)return; const c=g.coaches[to.owner];
  if(to.def.id===568){ g.gainFans(c,1); yield* g.notice(`${nm(to)}: +1 aficionado`); }
  if(to.def.id===607&&!to.silenced&&to.standing){ const os=g.matchupsList.filter(z=>z!==x.m).flatMap(z=>g.playersAt(z,to.owner)).filter(q=>q.standing&&g.freeSlot(q.m)); const q=yield* frienPick(g,c,'Gretchen: ¿mover el balón a un aliado de pie en otro enfrentamiento?',os,true); if(q){ const old=g.slotOf(x.m,to); if(old)x.m[old]=null; const k=g.freeSlot(q.m); q.m[k]=q; yield* g.notice(`${nm(q)} recibe el balón`); } } });
// 561 Elven Union Champion (Veterano): si placa con éxito a un rival de Poder 3 o más, ganas F
CO('tackleHitPending',function*(g,x){ x.spBefore=(x.victim&&x.victim.m)?g.legPow(x.victim):0; });
CO('tackleSuccess',function*(g,x){ const a=x.att; if(a.def.id===561&&!a.silenced&&a.standing&&x.victim&&x.victim.owner!==a.owner&&(x.spBefore||0)>=3){ g.gainFans(g.coaches[a.owner],1); yield* g.notice(`${nm(a)} (Veterano): placa a un rival de Poder ${x.spBefore}: +1 aficionado`); } });
// 573 Veterano de los Altos Elfos
CO('diceRolled',function*(g,x){ const a=x.att; if(a.def.id!==573||x.reroll||a.silenced||!a.standing)return; const d=x.dice; const fails=x.chooser===a.owner?!d.includes('down'):d.some(r=>r!=='down'); if(fails&&(yield* g.tryYes(g.coaches[a.owner],'High Elf Blitzer (Veterano): ¿repetir todos los dados de placaje?','Repetir'))) x.reroll=true; });
// 740 Pierrot: forzar a repetir cualquier número de dados una vez
CO('diceRolled',function*(g,x){ const t=x.tar; if(t.def.id!==740||t.silenced||!t.standing||x._p740)return; x._p740=true; const tc=g.coaches[t.owner]; const nmz={down:'Objetivo derribado',miss:'Fallo',self:'Placador derribado'}; let any=false; for(let i=0;i<x.dice.length;i++){ if(yield* g.tryYes(tc,`Pierrot: ¿forzar repetir el dado ${i+1} (${nmz[x.dice[i]]})?`,'Repetir')){ x.dice[i]=g.die(); any=true; } } if(any)yield* g.notice('Los dados elegidos se repiten'); });
// 741 Soaren: al soltar el balón puede pasarlo a un aliado
CO('ballDropped',function*(g,x){ const p=x.p,m=x.m; if(p.def.id!==741||p.silenced)return; const f=g.playersAt(m,p.owner).filter(q=>q!==p&&q.standing); const k=g.freeSlot(m); if(!f.length||!k)return; const q=yield* frienPick(g,g.coaches[p.owner],'Soaren: ¿pasar el balón a un aliado?',f,true); if(q){ m[k]=q; yield* g.notice(`${nm(q)} recoge el balón`); } });
// 602 Dorjak: al caer por placaje, descartar una mejora de equipo para robar otra
CO('downed',function*(g,x){ const p=x.p; if(p.def.id!==602||!x.byTackle||p.silenced)return; const c=g.coaches[p.owner]; if(!c.upg.team.length)return; const o=yield* g.pick(c.i,'Dorjak: ¿descartar una mejora de equipo para robar otra?',[{id:-1,label:'No'},...c.upg.team.map(u=>({id:u.id,label:u.def.name}))]); const u=o&&c.upg.team.find(z=>z.id===o.id); if(u){ c.upg.team.splice(c.upg.team.indexOf(u),1); (c.upgDeck=c.upgDeck||[]).push(u); yield* g.notice(`Se descarta ${u.def.name}`); yield* g.payItem(c,'T',1); } });
// 608 Ivan / 645 Lyrpadre: REGEN para aliados
const dsk=G.downedSkills; G.downedSkills=function*(p,m,ctx){ if(p._skipDowned){ p._skipDowned=false; return; } const mates=this.playersAt(m,p.owner).filter(q=>q!==p&&q.standing&&!q.silenced); const iv=mates.some(q=>q.def.id===608), ly=mates.some(q=>q.def.id===645);
  if((iv||ly)&&!(p.def.downed||[]).includes('regen')){ const od=p.def; p.def=Object.assign({},od,{downed:ly?['regen',...(od.downed||[])]:[...(od.downed||[]),'regen']}); try{ yield* dsk.call(this,p,m,ctx); } finally{ p.def=od; } return; } return yield* dsk.call(this,p,m,ctx); };
// 651 Galrond: regenerar con éxito -> FALTA
CO('regenerated',function*(g,x){ const p=x.p; if(p.def.id===651&&!p.silenced&&g.inPlay(p)) yield* g.useIcon(g.coaches[p.owner],p,x.m,'foul'); });
// 710 Lucky Luc: antes de revelar fichas, ficha -1 y moverse a otro enfrentamiento
const pe0=G.preEject; G.preEject=function*(m){ if(pe0)yield* pe0.call(this,m); for(const p of this.playersAt(m)){ if(p.def.id!==710||p.silenced||!this.inPlay(p))continue; const c=this.coaches[p.owner]; const ts=this.matchupsList.filter(z=>z!==m&&z.kind!=='tournament'&&this.canMoveTo(c,z)); if(!ts.length)continue; if(!(yield* this.tryYes(c,'Lucky Luc: ¿ganar una ficha -1 de Poder y moverte a otro enfrentamiento?')))continue; const a=yield* this.pick(c.i,'¿A qué enfrentamiento?',ts.map(z=>({id:z.idx,label:z.card.name||(z.card.def&&z.card.def.name)||'Enfrentamiento'}))); const t=a&&this.findM(a.id); if(!t)continue; p.mods.push(-1); this.dropBall(m,p); this.movePlayer(p,t); yield* this.notice(`${nm(p)} se mueve (balón suelto en el centro)`); } };
// 713 Kemath: comprometerla del lado rival
const lc3=G.legalCommits; G.legalCommits=function(c){ const out=lc3.call(this,c); for(const p of c.hand){ if(p.def.id!==713)continue; for(const m of this.matchupsList){ if(m.kind==='tournament')continue; if(!this.playersAt(m,c.i).length)continue; for(const z of ['L','R']){ const zp=m[z]; if(zp.length&&zp.every(q=>q.owner!==c.i)&&zp.length<this.zoneLimit(m,c)) out.push({pid:p.id,m:m.idx,zone:z}); } } } return out; };
const cm3=G.commit; G.commit=function*(c,p,m,zone){ if(p.def.id===713&&m.kind!=='tournament'&&m[zone].length&&m[zone].every(q=>q.owner!==c.i)){ p.origOwner=p.owner; p.owner=m[zone][0].owner; yield* this.notice('Kemath se compromete del lado rival'); } return yield* cm3.call(this,c,p,m,zone); };
CO('scoreFinal',function*(g,x){ for(const q of g.playersAt(x.m)) if(q.origOwner!==undefined){ q.owner=q.origOwner; q.origOwner=undefined; } });

CO('injured',function*(g,x){ const q=x.p; if(q.origOwner!==undefined){ const w=g.coaches[q.owner],i=w.discard.indexOf(q); q.owner=q.origOwner; q.origOwner=undefined; if(i>=0){ w.discard.splice(i,1); g.coaches[q.owner].discard.push(q); } } });
if(typeof module!=='undefined'&&typeof require==='function'){ try{ require('./upgrades_leg.js'); }catch(e){ if(e.code!=='MODULE_NOT_FOUND')throw e; } }
G.rotateMatchup=function*(m){ if(m.kind==='tournament')return; const L0=m.L; m.L=m.R; m.R=L0; for(const q of m.L)q.zone='L'; for(const q of m.R)q.zone='R'; yield* this.notice('El enfrentamiento gira 180º: las zonas se intercambian'); };
G.squigLoose=function(c){ const has1=c.hand.some(q=>q.def.id===629),has2=c.hand.some(q=>q.def.id===630); return c.hand.filter(q=>(q.def.id===629&&!has2)||(q.def.id===630&&!has1)).map(q=>q.id); };
G.squigDiscard=function(c,pid){ if(!this.squigLoose(c).includes(pid))return false; const q=c.hand.find(z=>z.id===pid); c.hand.splice(c.hand.indexOf(q),1); c.discard.push(q); this.draw(c,1); this.say(`${c.name} descarta una parte suelta del Giant Squig y roba una carta`); return true; };
root.BB.LEG={PLAYED:CARD_PLAYED,ON};
})(typeof window!=='undefined'?window:globalThis);
