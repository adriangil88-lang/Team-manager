/* Blood Bowl: Team Manager — motor de reglas (núcleo). Generadores: cada decisión de un jugador es un "prompt".
   Uso: g=new BB.Game({coaches:[{team:'orcos',ai:true},...],seed:1,data:DATA}); while(g.prompt) g.answer(decide(g.prompt));
   Reglas: rules.txt (libro oficial). */
(function(root){
'use strict';
function mulberry(a){const f=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};f.get=()=>a;f.set=v=>{a=v;};return f;}
const UNION={humanos:'OWA',enanos:'OWA',elfos_silvanos:'OWA',caos:'CWC',orcos:'CWC',skaven:'CWC',elfos_oscuros:'DSS',no_muertos:'DSS',vampiros:'DSS',nurgle:'PPG',enanos_del_caos:'PPG',goblins:'PPG'};
const TOURNEYS=[
 {name:'Liga Tribal Goblin',img:'Carta de la Revista Spike!|0',W:[['S',1],['U',1],['F',1],['T',1]],R:[['F',3]],L:[['PEN',1]]},
 {name:'Trofeo Dungeonbowl',img:'Carta de la Revista Spike!|1',W:[['K',1],['T',2],['F',3]],R:[['T',1],['F',2]],L:[['T',1]]},
 {name:'Copa del Caos',img:'Carta de la Revista Spike!|2',W:[['K',1],['U',3],['F',3]],R:[['U',2],['F',2]],L:[['U',1]]},
 {name:'Campeonato de la lejana Albión',img:'Carta de la Revista Spike!|3',W:[['F',3],['K',1],{or:[[['T',1]],[['S',1]],[['U',1]]]}],R:[['F',2],['K',1]],L:[['K',1]]},
 {name:'Trofeo Blood Bowl',img:'Carta de la Revista Spike!|4',W:[['F',6],['K',1]],R:[['F',4]],L:[['F',2]],final:true},
 {name:'Trofeo de la Revista Spike!',img:'Carta de la Revista Spike!|5',W:[['K',1],['S',3],['F',3]],R:[['S',2],['F',2]],L:[['S',1]]}];

class Game{
  constructor(o){
    this.opts=Object.assign({rounds:5,expansions:true},o);
    this.data=o.data; this.rnd=mulberry(o.seed||1);
    this.log=[]; this.round=0; this.over=false; this.nextId=1;
    this.coaches=o.coaches.map((c,i)=>({i,team:c.team,name:c.name||('Entrenador '+(i+1)),ai:!!c.ai,fans:0,deck:[],hand:[],discard:[],play:[],upg:{staff:[],team:[]},pile:[],improvements:0,passed:false,exhausted:new Set(),union:UNION[c.team]||(o.data.union&&o.data.union[c.team])}));
    this.N=this.coaches.length; this.first=0;
    this.gen=this.main(); this.prompt=null; this._adv(undefined);
  }
  // ---------- util ----------
  rand(){return this.rnd();}
  shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(this.rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  d(n){return Math.floor(this.rand()*n);}
  say(s){this.log.push(s);}
  mk(def,owner,kind){ if((kind==='team'||kind==='staff')&&def.key&&root.BB&&root.BB.FX&&!def.fx)def.fx=root.BB.FX[def.key]||null; return {id:this.nextId++,def,owner,kind,standing:true,tokens:[],m:null,zone:null,mods:[]};}
  upgrades(c){return [...c.upg.staff,...c.upg.team];}
  *fire(evt,ctx){
    if(this.abilityHook) yield* this.abilityHook(evt,ctx);
    for(const i of this.order()){ const c=this.coaches[i];
      for(const card of this.upgrades(c)){ const U=card.def.fx; const h=U&&U.on&&U.on[evt]; if(!h)continue;
        if(!h.free&&c.exhausted.has(card.id))continue; if(h.cond&&!h.cond(this,c,ctx,card))continue;
        let go=true; if(!h.auto){ go=yield {type:'respond',coach:i,card:card.id,name:card.def.name,evt,info:h.info?h.info(this,c,ctx):null}; }
        if(!go)continue; if(!h.free)c.exhausted.add(card.id); yield* h.run(this,c,ctx,card); }
    }
  }
  *pick(i,label,options,optional){ if(!options.length)return null; const a=yield {type:'pick',coach:i,label,options:options.map(o=>({id:o.id,label:o.label||o.def&&o.def.name||String(o.id)})),optional:!!optional}; return options.find(o=>o.id===a)||(optional?null:options[0]); }
  _adv(v){const r=this.gen.next(v); if(r.done){this.prompt=null;this.over=true;}else this.prompt=r.value;}
  answer(v){if(!this.prompt)return; this._adv(v);}
  ask(p){return p;} // marker
  // ---------- tackle dice ----------
  die(){const r=this.d(6);return r<3?'down':r<5?'miss':'self';}
  *diceFor(c,n){ let dice=[]; for(let k=0;k<4;k++){ dice=[]; for(let i=0;i<n;i++)dice.push(this.die()); const ctx={coach:c.i,dice,reroll:false}; yield* this.fire('otherRoll',ctx); if(!ctx.reroll)break; this.say('Los dados se repiten'); } return dice; }
  *dieFor(c){ return (yield* this.diceFor(c,1))[0]; }
  // ---------- setup ----------
  setup(){
    const D=this.data;
    for(const c of this.coaches){
      c.deck=this.shuffle(D.teams[c.team].cards.map(def=>this.mk(def,c.i,'player')));
      c.upgDeck=this.shuffle(D.teamUpgrades[c.team].map(def=>this.mk(def,c.i,'team')));
    }
    this.starDecks={};
    for(const u of Object.keys(D.stars)){ // un mazo por unión; Morg 'N' Thorg figura en las cuatro
      this.starDecks[u]=this.shuffle(D.stars[u].map(def=>this.mk(def,null,'star')));
    }
    this.staffDeck=this.shuffle(D.staff.filter(def=>this.opts.expansions||!def.exp).map(def=>this.mk(def,null,'staff')));
    this.momentDeck=this.shuffle(D.moments.map(def=>this.mk(def,null,'moment')));
    this.penaltyDeck=this.shuffle(D.penalties.map(def=>this.mk(def,null,'penalty')));
    this.penaltyDiscard=[];
    // Spike!
    const useLeg=this.opts.legTournaments!==false&&(D.legTournaments||[]).length&&this.coaches.some(c=>D.teams[c.team]&&D.teams[c.team].exp==='LEG');
    const TR=useLeg?D.legTournaments.map(t=>({name:t.name,img:t.img,W:t.Wi,R:t.Ri,L:t.Li,final:t.final,id:t.id})):TOURNEYS;
    const tour=this.shuffle(TR.filter(t=>!t.final).map(t=>Object.assign({kind:'tournament'},t)));
    const heads=this.shuffle(D.headlines.slice());
    this.abbr=this.opts.rounds===4; let nT=2,nH=2; if(this.opts.rounds===4){nT=1;nH=2;} if(this.opts.rounds===6){nT=2;nH=3;}
    if(this.N===2){this.spike=this.shuffle(tour.slice(0,3));}
    else this.spike=this.shuffle([...tour.slice(0,nT),...heads.slice(0,nH)]);
    this.spike.push(Object.assign({kind:'tournament'},TR.find(t=>t.final)));
    this.opts.rounds=this.spike.length;
    this.pool=[];this.cheatDiscard=[];this.penQueue=[];this.bloodSupply=6;this.diseaseSupply=6;
    this.contracts=this.opts.expansions?this.shuffle([2,2,2,2,2,2,3,3,3,3,4,4,4,5,5].map(v=>({k:'contract',v}))):[];
    this.stadiums=this.shuffle((D.stadiums||[]).slice()).slice(0,this.N===2?4:this.N);
  }
  tokenSet(){
    const T=[];const add=(n,t)=>{for(let i=0;i<n;i++)T.push(Object.assign({},t));};
    add(6,{k:'eject'});add(4,{k:'pow',p:0});add(9,{k:'pow',p:1});add(4,{k:'pow',p:2});add(2,{k:'pow',p:3});add(4,{k:'flag',f:1,p:0});add(1,{k:'flag',f:2,p:0});
    if(this.opts.expansions){add(4,{k:'pen'});add(2,{k:'pow',p:1});add(1,{k:'pow',p:2});add(1,{k:'pow',p:3});}
    return T;
  }
  // ---------- helpers de estado ----------
  coach(i){return this.coaches[i];}
  powerOf(p){let v=p.standing?p.def.up:p.def.down; for(const m of p.mods)v+=m; v+=(p.blood||0)-(p.disease||0); v+=this.legMod(p); return Math.max(0,v);}
  playersAt(m,coachIdx){const a=[...m.L,...m.R,...Object.values(m.T||{}).flat()];return coachIdx==null?a:a.filter(p=>p.owner===coachIdx);}
  coachesAt(m){return [...new Set(this.playersAt(m).map(p=>p.owner))];}
  hasAb(p,k){return p.standing&&!p.silenced&&(p.def.abilities.includes(k)||(p.grant&&p.grant.includes(k)));}
  tokenPower(p){let v=0;for(const t of p.tokens)if(t.k==='pow')v+=t.p;return v;}
  carrierOf(m){return m.ball;}
  dropBall(m,p){ for(const k of this.slotsOf(m)) if(m[k]===p) m[k]=null; }
  // Ritual prepartido: un enfrentamiento puede tener 2 balones (m.ball, m.ball2 con m.nb===2)
  slotsOf(m){ return m&&m.noBall?[]:(m&&m.nb===2?['ball','ball2']:['ball']); }
  holds(m,p){ return !!m&&!!p&&(m.ball===p||(m.nb===2&&m.ball2===p)); }
  slotOf(m,p){ return this.slotsOf(m).find(k=>m[k]===p)||null; }
  freeSlot(m){ return this.slotsOf(m).find(k=>m[k]===null)||null; }
  ownsBall(m,i){ return this.slotsOf(m).some(k=>m[k]&&m[k].owner===i); }
  *chooseSlot(c,m,filter){ const ss=this.slotsOf(m).filter(k=>!filter||filter(k)); if(ss.length<=1)return ss[0]||null; const a=yield* this.pick(c.i,'¿Qué balón?',ss.map(k=>({id:k,label:(k==='ball'?'Balón 1':'Balón 2')+(m[k]?' ('+m[k].def.name+')':' (centro)')}))); return a?a.id:ss[0]; }
  drawCard(c){ if(!c.deck.length){c.deck=this.shuffle(c.discard.splice(0));} return c.deck.shift()||null; }
  draw(c,n){for(let i=0;i<n;i++){const x=this.drawCard(c);if(!x)break;c.hand.push(x);}}
  gainFans(c,n){c.fans=Math.max(0,c.fans+n);}
  // ---------- principal ----------
  *main(){
    this.setup();
    this.coin=0; // índice del primer entrenador
    if(this.abbr) yield* this.startingImprovements();
    while(this.round<this.opts.rounds){
      this.round++;
      yield* this.maintenance();
      yield* this.matchups();
      yield* this.scoreboard();
      this.coin=(this.coin+1)%this.N;
    }
    yield* this.endGame();
  }
  order(){const o=[];for(let k=0;k<this.N;k++)o.push((this.coin+k)%this.N);return o;}
  *maintenance(){
    for(const c of this.coaches){c.exhausted.clear();c.passed=false;} if(this.legMaint)this.legMaint(); if(this.legMaintAsync) yield* this.legMaintAsync(); if(this.legSetupBlue)this.legSetupBlue();
    for(const c of this.coaches) while(c.hand.length<6){const x=this.drawCard(c);if(!x)break;c.hand.push(x);}
    for(const c of this.coaches){ if(this.afterReplenish) yield* this.afterReplenish(c); yield* this.fire('replenished',{c}); }
    // 3. fichas de trampa
    this.pool=this.shuffle(this.tokenSet());this.cheatDiscard=[];
    // 4. Spike!
    this.spikeCard=this.spike.shift(); this.say(`Ronda ${this.round}: ${this.spikeCard.name}`);
    this.week=[];this.moon="MORR";this.headline=null;
    if(this.spikeCard.kind!=='tournament'){this.headline=this.spikeCard; this.week=(this.spikeCard.week||[]).slice(); yield* this.headlineImmediate(this.spikeCard);}
    // 5. momentos
    let n=this.N+(this.extraMoments||0); this.extraMoments=0;
    if(this.spikeCard.kind==='tournament'&&this.N>2) n=Math.max(1,this.N-1);
    this.matchupsList=[];
    this.enchPool=this.opts.enchanted?this.shuffle(['star','star','star','fan','fan','fan','sprint','sprint','sprint','tackle','tackle','tackle']):[];
    for(let i=0;i<n;i++){const mc=this.momentDeck.shift(); if(!mc)break; this.matchupsList.push({kind:'highlight',card:mc,L:[],R:[],ball:null,idx:i,coachesIn:new Set(),stadium:this.stadiums[i]||null});}
    if(this.spikeCard.kind==='tournament'){ this.matchupsList.push({kind:'tournament',card:this.spikeCard,T:{},L:[],R:[],ball:null,idx:99}); }
    this.twoPlayerTrim=this.N===2&&this.spikeCard.kind==='tournament'; // 2 jugadores: 4 momentos, se quitan 2 al comprometer
    if(this.N===2){ /* 2 jugadores: se revelan 4 momentos y se retiran 2 al tener 2 con jugadores */
      while(this.matchupsList.filter(x=>x.kind==='highlight').length<4){const mc=this.momentDeck.shift();if(!mc)break;this.matchupsList.splice(this.matchupsList.filter(x=>x.kind==='highlight').length,0,{kind:'highlight',card:mc,L:[],R:[],ball:null,idx:0,coachesIn:new Set()});}
      this.matchupsList.forEach((m,i)=>{if(m.kind==='highlight'){m.idx=i;m.stadium=this.stadiums[i]||null;}});
      if(this.spikeCard.kind==='tournament'){}
    }
    for(const m of this.matchupsList){ if(this.enchPool.length) m.ench=this.enchPool.pop(); }
    if(this.week.includes('ritual')){ const kk=this.opts.enchanted?3:2; this.matchupsList.filter(x=>x.kind==='highlight').slice(0,kk).forEach(x=>{x.nb=2;x.ball2=null;}); this.say('Ritual prepartido: balón adicional'); }
    this.refM=null; if(this.opts.referee&&this.matchupsList.length){ const a=yield* this.pick(this.coin,'Árbitro corrupto: ¿en qué enfrentamiento empieza?',this.matchupsList.map(m=>({id:m.idx,label:m.kind==='tournament'?('Torneo: '+(m.card.name||'')):(m.card.def?m.card.def.name:m.card.name)}))); this.refM=this.matchupsList.find(z=>z.idx===(a&&a.id))||this.matchupsList[0]; this.say('El árbitro corrupto empieza en '+(this.refM.card.def?this.refM.card.def.name:this.refM.card.name)); }
  }
  *_dummy(){}
  *headlineImmediate(h){ // efectos inmediatos de titulares
    const e=h.imm; if(e==='draw2') for(const c of this.coaches) this.draw(c,2);
    else if(e==='star'){ for(const i of this.order()){const c=this.coaches[i];const s=this.starDecks[c.union].shift(); if(s){s.owner=i;c.hand.push(s);} } }
    else if(e==='moment') this.extraMoments=1;
  }
  // ---------- fase de enfrentamientos ----------
  legalCommits(c){
    const out=[]; const hl=this.matchupsList;
    for(const p of c.hand){
      if(p.def.name==="Morg 'N' Thorg"){}
      for(const m of hl){
        if(m.kind==='tournament'){ if(p.def.name==="Morg 'N' Thorg"&&this.playersAt(m).some(q=>q.def.name===p.def.name&&q.owner!==c.i))continue; out.push({pid:p.id,m:m.idx,zone:'T'}); continue; }
        if(p.def.name==="Morg 'N' Thorg"&&this.playersAt(m).some(q=>q.def.name===p.def.name&&q.owner!==c.i))continue;
        if(p.def.up<3&&this.playersAt(m).some(q=>q.standing&&this.hasAb(q,'imposing')))continue;
        if(this.hasAb(p,'imposing')&&this.playersAt(m).some(q=>q.def.up<3))continue;
        const cs=this.coachesAt(m);
        const mine=this.playersAt(m,c.i);
        if(!cs.includes(c.i)&&cs.length>=2)continue;
        for(const z of ['L','R']){
          const zp=m[z]; if(zp.some(q=>q.owner!==c.i))continue;
          if(mine.length&&!m[z].some(q=>q.owner===c.i))continue; // un entrenador no puede tener jugadores en ambas zonas
          if(zp.length>=this.zoneLimit(m,c))continue;
          out.push({pid:p.id,m:m.idx,zone:z});
        }
      }
    }
    return out;
  }
  zoneLimit(m,c){ return this.week.includes('max3')?3:99; }
  findM(idx){return this.matchupsList.find(m=>m.idx===idx);}
  *matchups(){
    const ord=this.order();
    for(const c of this.coaches)c.passed=false;
    let guard=0;
    this.coaches.forEach(c=>c.passed=false);
    while(this.coaches.some(c=>!c.passed)&&guard++<500){
      for(const i of ord){
        const c=this.coaches[i]; if(c.passed)continue;
        let commits,ans; for(let g2=0;g2<8;g2++){ commits=this.legalCommits(c); ans=yield {type:'turn',coach:i,commits,hand:c.hand.map(p=>p.id),squig:this.squigLoose?this.squigLoose(c):[]}; if(ans&&ans.squig!==undefined&&this.squigDiscard&&this.squigDiscard(c,ans.squig))continue; break; }
        if(!ans||ans.pass||!commits.some(x=>x.pid===ans.pid&&x.m===ans.m&&x.zone===ans.zone)){ // pasar
          c.passed=true; yield* this.passDiscard(c); continue; }
        const p=c.hand.find(x=>x.id===ans.pid); c.hand.splice(c.hand.indexOf(p),1);
        const m=this.findM(ans.m); yield* this.commit(c,p,m,ans.zone);
        yield* this.matchupAction(c);
        yield* this.fire('endOfTurn',{c});
        for(const mm of this.matchupsList)for(const q of this.playersAt(mm)){q.grant=[];q.silenced=false;}
      }
    }
    yield* this.endOfMatchupPhase();
  }
  *endOfMatchupPhase(){ if(this.matchupPhaseEnd) yield* this.matchupPhaseEnd(); }
  *passDiscard(c){
    const a=yield {type:'discardAny',coach:c.i,hand:c.hand.map(p=>p.id)}; // lista de ids a descartar
    if(Array.isArray(a)) for(const id of a){const p=c.hand.find(x=>x.id===id); if(p){c.hand.splice(c.hand.indexOf(p),1);c.discard.push(p);}}
  }
  *matchupAction(c){
    const acts=this.availableActions(c);
    if(!acts.length)return;
    const a=yield {type:'action',coach:c.i,actions:acts};
    if(a==null||a.skip)return;
    const act=acts.find(x=>x.id===a.id); if(!act)return;
    c.exhausted.add(act.card.id);
    const adc={c,act,a,cancel:false}; yield* this.fire('actionDeclared',adc); if(adc.cancel){ this.say('La acción se cancela'); return; }
    yield* act.run(this,c,a); yield* this.checkBall(); yield* this.fire('actionResolved',adc);
  }
  availableActions(c){ const out=[]; for(const card of this.upgrades(c)){ const U=card.def.fx; if(!U||!U.act||c.exhausted.has(card.id))continue; if(U.act.can&&!U.act.can(this,c,card))continue; out.push({id:card.id,card,name:card.def.name,run:function*(g,cc,a){yield* U.act.run(g,cc,card,a);}}); } return out; }
  *commit(c,p,m,zone){
    this.turn={coach:c.i,player:p,m}; p.m=m;p.zone=zone;p.standing=true; p.silenced=false; p._end=false;
    if(zone==='T'){(m.T[c.i]=m.T[c.i]||[]).push(p);} else m[zone].push(p);
    this.say(`${c.name} juega ${p.def.name} en ${m.card.name||m.card.def&&m.card.def.name}`);
    if(m.ball===null&&false){}
    if(this.N===2) this.trimTwoPlayer();
    this.catchDisease(p,m); this.stadiumCheck(p,m);
    if(this.refM===m){ if(this.pool.length){ const t=this.pool.pop(); t.faceUp=true; t.ref=true; p.tokens.push(t); this.say('El árbitro corrupto da una ficha boca arriba a '+p.def.name); } const L=this.matchupsList; this.refM=L[Math.min(L.length-1,L.indexOf(m)+p.def.up)]; if(this.refM!==m)this.say('El árbitro se mueve'); }
    yield* this.fire('committed',{p,m,c});
    yield* this.whenPlayed(c,p,m);
    yield* this.useSkills(c,p,m); yield* this.checkBall();
  }
  trimTwoPlayer(){
    const hs=this.matchupsList.filter(x=>x.kind==='highlight');
    const withP=hs.filter(h=>this.playersAt(h).length>0);
    if(withP.length>=2) this.matchupsList=this.matchupsList.filter(x=>x.kind!=='highlight'||withP.includes(x));
  }
  *whenPlayed(c,p,m){
    if(this.legPlayed) yield* this.legPlayed(c,p,m);
    if(this.starPlayed) yield* this.starPlayed(c,p,m);
    if(p.def.abilities.includes('throwTeammate')){
      const opts=this.playersAt(m,c.i).filter(q=>q!==p); const others=this.matchupsList.filter(x=>x!==m&&this.canMoveTo(c,x));
      if(opts.length&&others.length){
        const a=yield {type:'throwTeammate',coach:c.i,players:opts.map(q=>q.id),targets:others.map(x=>x.idx)};
        if(a&&a.pid){const q=opts.find(x=>x.id===a.pid);const t=this.findM(a.m);if(q&&t&&others.includes(t)) this.movePlayer(q,t);}
      }
    }
    if(p.def.abilities.includes('surge')){ // Goblin: revela la 1ª carta del mazo
      const x=this.drawCard(c); if(x){ if(x.def.up<=2){ x.standing=true; this.placeSameZone(c,x,m,p.zone); yield* this.whenPlayed(c,x,m); yield* this.useSkills(c,x,m); } else { c.discard.push(x); yield* this.assignCheat(c,p,m); } }
    }
  }
  catchDisease(p,m){ if(m.disease>0){ p.disease=(p.disease||0)+m.disease; m.disease=0; } }
  giveBlood(p){ if(this.bloodSupply>0&&this.inPlay(p)){this.bloodSupply--;p.blood=(p.blood||0)+1;} }
  placeSameZone(c,x,m,zone){x.m=m;x.zone=zone; if(zone==='T')(m.T[c.i]=m.T[c.i]||[]).push(x); else m[zone].push(x);}
  canMoveTo(c,m){ if(m.kind==='tournament')return true; const cs=this.coachesAt(m); const mine=this.playersAt(m,c.i);
    if(mine.length)return true; if(cs.length>=2)return false; return m.L.length===0||m.R.length===0; }
  stadiumCheck(p,m){ const r=m.stadium&&m.stadium.rule; if(!r)return; const c=this.coaches[p.owner];
    if(r.maxPlayers&&p.zone&&p.zone!=='T'&&m[p.zone].length>r.maxPlayers) this.queuePenalty(c);
    if(r.maxPrinted!=null&&p.def.up>r.maxPrinted) this.queuePenalty(c);
    if(r.minPrinted!=null&&p.def.up<r.minPrinted) this.queuePenalty(c); }
  removeFromZone(p){const m=p.m; if(!m)return; for(const z of ['L','R']){const i=m[z].indexOf(p);if(i>=0)m[z].splice(i,1);} if(m.T)for(const k in m.T){const i=m.T[k].indexOf(p);if(i>=0)m.T[k].splice(i,1);} }
  movePlayer(p,t){
    const c=this.coaches[p.owner]; const old=p.m; const slots=this.slotsOf(old).filter(k=>old[k]===p); this.removeFromZone(p);
    let zone; if(t.kind==='tournament')zone='T'; else{ const mine=this.playersAt(t,p.owner); zone=mine.length?(t.L.some(q=>q.owner===p.owner)?'L':'R'):(t.L.length===0?'L':'R'); }
    this.placeSameZone(c,p,t,zone); p.m=t; this.catchDisease(p,t); this.stadiumCheck(p,t);
    for(const k of slots){ old[k]=null; const fs=this.playersAt(old,p.owner); if(fs[0]) old[k]=fs[0]; if(fs.length>1)(this.ballChoices=this.ballChoices||[]).push({m:old,owner:p.owner,slot:k}); }
  }
  // ---------- habilidades ----------
  *useSkills(c,p,m){
    let sets=p.def.skills; let set=sets[0];
    if(sets.length>1){ const a=yield {type:'skillSet',coach:c.i,pid:p.id,sets}; set=sets[Math.max(0,Math.min(sets.length-1,a|0))]; }
    for(const icon of set){
      if(p._end)break;
      if(!p.standing||p.m!==m||!this.inPlay(p))break; // jugador derribado/expulsado pierde habilidades restantes
      yield* this.useIcon(c,p,m,icon);
    }
  }
  inPlay(p){return p.m&&(p.m.L.includes(p)||p.m.R.includes(p)||(p.m.T&&Object.values(p.m.T).some(a=>a.includes(p))));}
  *useIcon(c,p,m,icon){ const sc0={c,p,m,icon}; yield* this._useIcon(c,p,m,icon,sc0); yield* this.fire('iconUsed',sc0); yield* this.checkBall(); }
  *checkBall(){ if(this._cb)return; this._cb=true; try{ while(this.ballChoices&&this.ballChoices.length){ const bc=this.ballChoices.shift(); const fs=this.playersAt(bc.m,bc.owner); const sl=bc.slot||'ball'; if(fs.length>1&&fs.includes(bc.m[sl])){ const a=yield* this.pick(bc.owner,'Balón: elige portador',fs.map(q=>({id:q.id,label:q.def.name}))); const q=fs.find(z=>z.id===(a&&a.id)); if(q)bc.m[sl]=q; } } for(let k=0;k<6;k++){ let ch=false; for(const m of this.matchupsList){ for(const sl of this.slotsOf(m)){ const key=sl==='ball'?'_lb':'_lb2'; const prev=m[key]===undefined?null:m[key]; if(prev!==m[sl]){ m[key]=m[sl]; ch=true; yield* this.fire('ballChanged',{m,from:prev,to:m[sl],slot:sl}); } } } if(!ch)break; } } finally{this._cb=false;} }
  *_useIcon(c,p,m,icon,sc0){
    if(['tackle','pass','cheat','foul'].includes(icon)&&this.playersAt(m).some(q=>q.owner!==p.owner&&q.standing&&!q.silenced&&q.def.abilities.includes('terrifyingShout'))){ yield* this.notice(`Grito aterrador: ${p.def.name} no puede usar su habilidad`); return; }
    const sc={c,p,m,icon}; yield* this.fire('skillUse',sc); icon=sc.icon; sc0.icon=icon;
    if(icon==='tackle'&&this.week.includes('foulInstead')&&this.doFoul){ const a=yield {type:'foulInstead',coach:c.i,pid:p.id}; if(a) icon='foul'; }
    if(m.stadium&&m.stadium.rule.ban===icon&&icon!=='cheat') this.queuePenalty(c);
    if(icon==='cheat'&&m.stadium&&m.stadium.rule.ban==='cheat'){ const a=yield {type:'optionalCheat',coach:c.i,pid:p.id}; if(!a){return;} this.queuePenalty(c); }
    if(icon==='cheat'){ const n=this.week.includes('double')?2:1; for(let i=0;i<n;i++) yield* this.assignCheat(c,p,m); }
    else if(icon==='pass') yield* this.usePass(c,p,m);
    else if(icon==='sprint') yield* this.useSprint(c);
    else if(icon==='tackle') yield* this.useTackle(c,p,m);
    else if(icon==='foul') yield* this.useFoul(c,p,m);
  }
  *assignCheat(c,p,m){
    if(!this.pool.length) return; const t=this.pool.pop(); t.faceUp=false; p.tokens.push(t);
    yield* this.fire('cheatAssigned',{c,p,m,t});
  }
  *usePass(c,p,m){
    if(this.playersAt(m).some(q=>q.standing&&q.def.abilities.includes('immobilize')&&!q.silenced))return;
    let sl=yield* this.chooseSlot(c,m,k=>m[k]!==p); const cursed=this.week.includes('cursedBall'); if(!sl){ if(!cursed)return; sl=this.slotOf(m,p)||'ball'; }
    if(cursed){ const r=yield* this.dieFor(c); if(r==='miss')return; if(r==='self'){ const o=this.playersAt(m).filter(q=>q.owner!==c.i); if(o.length){ const a=yield {type:'cursedBallPick',coach:o[0].owner,options:o.filter(q=>q.owner===o[0].owner).map(q=>q.id)}; const q=o.find(z=>z.id===a)||o[0]; m[sl]=q; return; } } }
    if(m[sl]===p)return;
    if(m[sl]===null){ m[sl]=p; this.say(`${p.def.name} recoge el balón`); yield* this.interceptCheck(m,sl,p); return; }
    const holder=m[sl];
    if(holder.owner!==c.i){ m[sl]=null; this.say('El balón vuelve a mitad de campo'); return; }
    const a=yield {type:'passKeep',coach:c.i,pid:p.id}; if(a==='move'||a===true){ m[sl]=p; yield* this.interceptCheck(m,sl,p); }
  }
  *notice(text){ this.say(text); yield {type:'notice',coach:0,text}; }
  *interceptCheck(m,sl,p){
    const ints=this.playersAt(m).filter(q=>q.owner!==p.owner&&q.standing&&this.hasAb(q,'interception')); if(!ints.length||m[sl]!==p)return;
    const q=ints[0]; const r=this.die(); this.say(`${q.def.name} intenta interceptar: ${r==='down'?'¡éxito!':'fallo'}`);
    yield* this.notice(`${q.def.name} (Intercepción) tira un dado: ${r==='down'?'¡intercepta el balón!':'sin efecto'}`);
    if(r==='down') m[sl]=q;
  }
  *useSprint(c){
    const x=this.drawCard(c); if(x)c.hand.push(x);
    if(!c.hand.length)return;
    const a=yield {type:'discardOne',coach:c.i,hand:c.hand.map(q=>q.id),reason:'sprint'};
    const q=c.hand.find(z=>z.id===a)||c.hand[c.hand.length-1]; c.hand.splice(c.hand.indexOf(q),1); c.discard.push(q);
  }
  *useFoul(c,p,m){ /* Foul Play: se implementa en cartas_efectos */ if(this.doFoul) yield* this.doFoul(c,p,m); }
  *useTackle(c,p,m,topt){
    let targets=this.playersAt(m).filter(q=>q.owner!==c.i&&this.canBeTackled(q));
    if(this.hasAb(p,'honourable')) targets=targets.filter(q=>q.standing);
    if(this.hasAb(p,'rugby')) targets=targets.filter(q=>this.holds(m,q));
    if(this.hasAb(p,'hatred')&&targets.some(q=>!q.standing))targets=targets.filter(q=>!q.standing);
    targets=targets.filter(q=>!this.hasAb(q,'thickBones')||this.legPow(p)>=this.legPow(q));
    if(this.hasAb(p,'bonehead')){ const r=this.die(); yield* this.notice(`${p.def.name} (Cabeza hueca) tira un dado: ${r==='miss'?'se olvida de lo que hacía y su turno termina':'sigue'}`); if(r==='miss'){ p._end=true; return; } }
    if(this.hasAb(p,'poison')){ const o=yield* this.pick(c.i,`${p.def.name}: Veneno`,[{id:'tackle',label:'Placar'},{id:'poison',label:'Veneno: ficha -1 de Poder'}]); if(o&&o.id==='poison'){ const vs=this.playersAt(m); const v=yield* this.pick(c.i,'¿Sobre qué jugador?',vs.map(q=>({id:q.id,label:q.def.name+' ('+this.coaches[q.owner].name+')'}))); if(v){ const q=vs.find(z=>z.id===v.id); q.mods.push(-1); yield* this.notice(`${p.def.name} envenena a ${q.def.name}: -1 de Poder`); } return; } }
    if(this.hasAb(p,'stripBall')&&this.slotsOf(m).some(k=>m[k])){ const o=yield* this.pick(c.i,`${p.def.name}: Quitar balón`,[{id:'tackle',label:'Placar'},{id:'strip',label:'Poner el balón a mitad de campo'}]); if(o&&o.id==='strip'){ for(const k of this.slotsOf(m)) m[k]=null; yield* this.notice(`${p.def.name} deja el balón a mitad de campo`); return; } }
    if(!targets.length)return;
    const mand=this.hasAb(p,'savage')&&!this.playersAt(m,p.owner).some(q=>this.hasAb(q,'beastTrainer'));
    let a=null,t=null;
    for(let g=0;g<3;g++){ a=yield {type:'tackle',coach:c.i,pid:p.id,targets:targets.map(q=>q.id),mandatory:mand}; if(a&&!a.skip){ t=targets.find(q=>q.id===a.target); if(t)break; } if(!mand)return; }
    if(!t&&mand) t=targets[0]; if(!t)return;
    yield* this.tackleAttempt(c,p,t,m,topt);
  }
  canBeTackled(q){ return !(q.m&&this.holds(q.m,q)&&q.def.abilities.includes('standFirm')&&q.standing); }
  tackleDiff(att,tar,opt){
    let a=(att.standing||(opt&&opt.useUp))?att.def.up:att.def.down, b=tar.standing?tar.def.up:tar.def.down; if(opt&&opt.useDown)a=att.def.down;
    for(const mm of att.mods)a+=mm; for(const mm of tar.mods)b+=mm; a+=(att.blood||0)-(att.disease||0); b+=(tar.blood||0)-(tar.disease||0); if(this.hasAb(tar,'sneak')||this.hasAb(tar,'stunty'))b=a;
    if(this.hasAb(att,'frenzy'))a+=1; if(this.holds(att.m,att)&&this.hasAb(att,'nervesOfSteel'))a+=1;
    if(this.holds(tar.m,tar)&&this.hasAb(tar,'nervesOfSteel'))b+=1;
    if(this.hasAb(att,'loner')&&this.playersAt(att.m,att.owner).length===1)a+=1;
    if(this.week.includes('tackleBonus')&&tar.def.skills.some(s=>s.includes('tackle')))b+=1;
    a+=this.legMod(att); b+=this.legMod(tar); if(this.legTackleMod){ a+=this.legTackleMod(att,tar,true); b+=this.legTackleMod(tar,att,false); }
    return [a,b];
  }
  legMod(p){ let v=0; if(!p.m)return 0; if(this.hasAb(p,'widows')&&this.playersAt(p.m,p.owner).some(q=>!q.standing))v+=1; if(this.hasAb(p,'captain'))v+=this.playersAt(p.m,p.owner).filter(q=>q!==p&&q.def.skills.some(st=>st.includes('pass'))).length; if(p.pwr)v+=p.pwr; if(this.hasAb(p,'c728')&&this.holds(p.m,p))v+=2; if(this.hasAb(p,'c560')||this.hasAb(p,'c561')){ const m=p.m; if(this.slotsOf(m).some(k=>m[k]&&m[k]!==p&&m[k].owner===p.owner))v+=1; } return v; }
  legPow(p){ return (p.standing?p.def.up:p.def.down)+this.legMod(p); }
  *tackleAttempt(c,att,tar,m,opt){
    opt=opt||{}; const tc=this.coaches[tar.owner];
    const frighten=this.hasAb(att,'frightening')&&!tar.silenced; if(frighten)tar.silenced=true;
    try{ yield* this._tackleAttempt(c,att,tar,m,opt,tc); } finally{ if(frighten)tar.silenced=false; }
  }
  *_tackleAttempt(c,att,tar,m,opt,tc){
    const ctx={att,tar,m,c,tc,attBonus:0,tarBonus:0,forceGreater:false,oneDie:false,cancel:false,applyBoth:false,reroll:false,noDownedSkills:false,opt};
    yield* this.fire('tackleDeclared',ctx);
    if(ctx.cancel||!this.inPlay(att)||!this.inPlay(tar))return;
    let [a,b]=this.tackleDiff(att,tar,opt); a+=ctx.attBonus; b+=ctx.tarBonus; if(ctx.forceGreater)a=Math.max(a,b+1);
    const rain=this.week.includes('rain')||this.hasAb(att,'frenzyBoth');
    let nDice=rain?2:(a>b?2:a===b?1:2); let chooser=a>b?c.i:tc.i;
    if(!rain&&a<b&&this.hasAb(att,'dauntless'))nDice=1;
    if(ctx.oneDie){nDice=1;}
    if(this.hasAb(tar,'thickBones'))nDice=2;
    let res=null,rerolled=false;
    for(let guard=0;guard<10;guard++){
      const dice=[];for(let i=0;i<nDice;i++)dice.push(this.die());
      const dctx=Object.assign(ctx,{dice,chooser,nDice,reroll:false,rerollOne:null,applyBoth:rain&&nDice===2});
      if(!rerolled&&(this.hasAb(tar,'dodge')||(this.holds(m,tar)&&this.hasAb(tar,'dodgeCarrier')))){
        const r=yield {type:'dodge',coach:tc.i,dice,pid:tar.id}; if(r){rerolled=true;continue;}
      }
      yield* this.fire('diceRolled',dctx);
      if(dctx.reroll&&!rerolled){rerolled=true;continue;}
      if(dctx.rerollOne&&!rerolled){ rerolled=true; if(dice.length===1){continue;} const nm={down:'Objetivo derribado',miss:'Fallo',self:'Placador derribado'}; const o=yield* this.pick(dctx.rerollOne.coach,'¿Qué dado repites?',dice.map((d,i)=>({id:i,label:'Dado '+(i+1)+': '+(nm[d]||d)}))); const ix=o?o.id:0; dice[ix]=this.die(); }
      if(this.hasAb(tar,'thickBones')){ res=dice.length===2&&dice.every(d=>d==='down')?['down']:['miss']; break; }
      if(dctx.applyBoth&&nDice===2){res=dice.slice();break;}
      if(nDice===1) res=[dice[0]];
      else { const order={down:0,miss:1,self:2};
        const r=yield {type:'chooseDie',coach:chooser,dice,att:att.id,tar:tar.id};
        const idx=(r===0||r===1)?r:(chooser===c.i?(order[dice[0]]<=order[dice[1]]?0:1):(order[dice[0]]>=order[dice[1]]?0:1)); res=[dice[idx]]; }
      break;
    }
    if(this.hasAb(att,'ignoreX')) res=res.map(r=>r==='self'?'miss':r);
    ctx.res=res;
    yield* this.applyTackle(c,att,tar,m,res,ctx);
    yield* this.fire('tackleResolved',ctx);
  }
  *applyTackle(c,att,tar,m,res,ctx){
    for(const r of res){
      if(r==='down'){
        const hit={att,victim:tar,m,wasCarrier:this.holds(m,tar),wasStanding:tar.standing,ctx};
        if(!this.hasAb(att,'juggernaut')){
          const tc=this.coaches[tar.owner]; const guards=this.playersAt(m,tc.i).filter(q=>q!==tar&&this.hasAb(q,'guard')&&!this.week.includes('noGuard')&&!this.playersAt(m).some(z=>z.owner!==tc.i&&this.hasAb(z,'noGuardForOpp')));
          if(guards.length){const g=yield {type:'guard',coach:tc.i,guards:guards.map(q=>q.id),target:tar.id}; const gq=guards.find(q=>q.id===g); if(gq){hit.victim=gq;hit.wasCarrier=this.holds(m,gq);hit.wasStanding=gq.standing; yield* this.fire('guardUsed',hit);}}
        }
        if(this.hasAb(att,'stealBall')&&hit.wasCarrier&&this.holds(m,tar)){ const sb=yield {type:'stealBall',coach:att.owner,pid:att.id}; if(sb){ this.dropBall(m,tar); continue; } }
        yield* this.fire('tackleHitPending',hit);
        if(hit.skip)continue;
        const v=hit.victim; const fend=this.hasAb(v,'fend');
        yield* this.hit(att,v,m,true,ctx);
        yield* this.fire('tackleSuccess',hit);
        if(this.afterSuccessfulTackle) yield* this.afterSuccessfulTackle(att,v,m);
        if(fend){ const dw=this.playersAt(m,v.owner).filter(q=>!q.standing&&q!==v); if(dw.length){const g=yield {type:'fend',coach:v.owner,options:dw.map(q=>q.id)}; const q=dw.find(z=>z.id===g); if(q){q.standing=true;yield* this.fire('stoodUp',{p:q,m});}} }
        if(this.hasAb(att,'pilingOn')&&this.inPlay(att)){ const others=this.playersAt(m).filter(q=>q.owner!==att.owner&&q!==v&&this.canBeTackled(q)); if(others.length&&att.standing){const a=yield {type:'tackle',coach:att.owner,pid:att.id,targets:others.map(q=>q.id),piling:true}; const t=a&&others.find(q=>q.id===a.target); if(t) yield* this.tackleAttempt(this.coaches[att.owner],att,t,m);} }
      } else if(r==='self'){
        yield* this.hit(att,att,m,false,ctx);
        yield* this.fire('tacklerDown',{att,tar,m,ctx});
      }
    }
  }
  // derribar / herir: devuelve lo ocurrido
  *hit(src,p,m,byTackle,ctx){
    if(!this.inPlay(p))return;
    if(p.def.abilities.includes('immortal')&&!p.silenced){ this.say(`${p.def.name} es inmortal`); return; }
    if(p.standing){
      const wd={p,m,src,byTackle,cancel:false}; yield* this.fire('wouldDown',wd); if(wd.cancel)return;
      const wasC=this.holds(m,p); p.standing=false;
      if(this.holds(m,p)&&!this.hasSureHands(p)){ yield* this.dropFrom(p,m); }
      this.say(`${p.def.name} queda derribado`);
      yield* this.fire('downed',{p,m,src,byTackle,ctx,wasCarrier:wasC});
      if(byTackle&&(p.def.abilities.includes('frail')&&!p.silenced)&&this.inPlay(p)&&!p.standing){ yield* this.notice(p.def.name+' es FRÁGIL: al caer en un placaje queda lesionado'); yield* this.injure(p,m,src); }
      if(this.inPlay(p)&&this.downedSkills) yield* this.downedSkills(p,m,ctx);
      if(this.week.includes('violence')&&this.die()==='down'){ yield* this.injure(p,m); }
    } else { yield* this.injure(p,m,src); if(src&&src!==p&&src.def.abilities.includes('dirtyPlayer')){this.gainFans(this.coaches[src.owner],1);} yield* this.fire('woundedBy',{src,p,m,byTackle}); }
  }
  hasSureHands(p){ return p.def.abilities.includes('safeHands'); }
  *dropFrom(p,m){ for(const k of this.slotsOf(m).filter(x=>m[x]===p)) yield* this._dropSlot(p,m,k); yield* this.fire('ballDropped',{p,m}); }
  *_dropSlot(p,m,k){
    if(p.def.abilities.includes('dumpOffAnywhere')&&!p.silenced){ const f=this.matchupsList.flatMap(mm=>this.playersAt(mm,p.owner)).filter(q=>q!==p&&q.standing); if(f.length){ const a=yield {type:'dumpOff',coach:p.owner,options:f.map(q=>q.id)}; const q=f.find(z=>z.id===a); if(q){ m[k]=null; q.m[this.freeSlot(q.m)||'ball']=q; return; } } }
    // Pase precipitado
    if(p.def.abilities.includes('dumpOff')&&p.standing!==undefined){
      const f=this.playersAt(m,p.owner).filter(q=>q!==p&&q.standing);
      if(f.length){const a=yield {type:'dumpOff',coach:p.owner,options:f.map(q=>q.id)}; const q=f.find(z=>z.id===a); if(q){m[k]=q;return;}}
    }
    m[k]=null;
  }
  *injure(p,m,src){
    { const wi={p,m,src,cancel:false}; yield* this.fire('wouldInjure',wi); if(wi.cancel)return; }
    this.removeFromZone(p); const c=this.coaches[p.owner]; const wasC=this.holds(m,p);
    this.dropBall(m,p); this.bloodSupply+=(p.blood||0); this.diseaseSupply+=(p.disease||0); p.blood=0;p.disease=0; p.tokens=[]; p.standing=true; p.m=null; c.discard.push(p); this.say(`${p.def.name} herido`);
    yield* this.fire('injured',{p,m,src,wasCarrier:wasC});
  }
  // ---------- Marcador ----------
  *scoreboard(){
    const ms=[...this.matchupsList.filter(x=>x.kind==='highlight'),...this.matchupsList.filter(x=>x.kind==='tournament')];
    for(const c of this.coaches)c.pile=[];
    if(this.scoreboardStart) yield* this.scoreboardStart(ms);
    for(const i of this.order()){ for(const card of this.upgrades(this.coaches[i])){ const U=card.def.fx; if(U&&U.scoreStart) yield* U.scoreStart(this,this.coaches[i],ms,card); } }
    for(const m of ms){
      if(!this.playersAt(m).length){ continue; }
      yield* this.resolveMatchup(m);
    }
    yield* this.revealImprovements();
    yield* this.flushPenalties();
    yield* this.roundEnd();
  }
  *roundEnd(){}
  *resolveMatchup(m){
    // a) fichas
    const all=this.playersAt(m);
    for(const p of all)for(const t of p.tokens)t.faceUp=true;
    if(this.preEject) yield* this.preEject(m);
    for(const p of [...all]){ if(p.m!==m)continue; if(p.tokens.some(t=>t.k==='eject'&&!(t.ref&&this.hasAb(p,'c815')))){ for(const t of p.tokens)this.cheatDiscard.push(t); yield* this.injure(p,m); this.say(`${p.def.name} expulsado`); yield* this.fire('ejected',{p,m}); } }
    for(const p of this.playersAt(m)){ for(const t of p.tokens) if(t.k==='flag') this.gainFans(this.coaches[p.owner],t.f); }
    // penalties
    for(const p of this.playersAt(m)){ for(const t of p.tokens) if(t.k==='pen') this.queuePenalty(this.coaches[p.owner]); }
    // b) habilidades de marcador (registro)
    for(const i of this.order()){ for(const card of this.upgrades(this.coaches[i])){ const U=card.def.fx; if(U&&U.score) yield* U.score(this,this.coaches[i],m,card); } }
    yield* this.fire('scorePhase',{m});
    if(this.scoreAbilities) yield* this.scoreAbilities(m); yield* this.checkBall();
    // c) ganador
    const cs=this.coachesAt(m); if(!cs.length)return;
    const tot={}; for(const i of cs){ tot[i]=this.playersAt(m,i).reduce((s,p)=>s+this.powerOf(p)+this.tokenPower(p),0); for(const card of this.upgrades(this.coaches[i])){const U=card.def.fx; if(U&&U.power)tot[i]+=U.power(this,this.coaches[i],m,card)||0;} }
    for(const k of this.slotsOf(m)){ const b=m[k]; if(b){ tot[b.owner]=(tot[b.owner]||0)+2+(m.ench==='star'?1:0); if(m.ench==='fan') this.gainFans(this.coaches[b.owner],2); } }
    this.lastTotals=tot;
    for(const i of cs){ for(const card of this.upgrades(this.coaches[i])){ const U=card.def.fx; if(U&&U.afterTotals) yield* U.afterTotals(this,this.coaches[i],m,tot,card); } }
    let ranking=cs.slice().sort((x,y)=>tot[y]-tot[x]);
    let winner=null,second=null,draw=false;
    if(cs.length>1){
      if(tot[ranking[0]]===tot[ranking[1]]){
        const bo=[...new Set(this.slotsOf(m).map(k=>m[k]&&m[k].owner).filter(o=>o!=null&&tot[o]===tot[ranking[0]]&&ranking.slice(0,2).includes(o)))];
        let tw=null; // Favoritos de los hinchas: gana el empate sin importar el portador del balón
        for(const i of ranking.slice(0,2)){ if(tot[i]!==tot[ranking[0]]||(bo.length===1&&bo[0]===i))continue; for(const card of this.upgrades(this.coaches[i])){ const U=card.def.fx; if(U&&U.tieWin&&!this.coaches[i].exhausted.has(card.id)){ const go=yield {type:'respond',coach:i,card:card.id,name:card.def.name,evt:'tieWin'}; if(go){ this.coaches[i].exhausted.add(card.id); tw=i; break; } } } if(tw!=null)break; }
        if(tw!=null){ winner=tw; ranking=[winner,...ranking.filter(x=>x!==winner)]; }
        else if(bo.length===1){ winner=bo[0]; ranking=[winner,...ranking.filter(x=>x!==winner)]; }
        else if(m.kind==='tournament'){ const a=yield {type:'tieBreak',coach:this.coin,options:ranking.filter(x=>tot[x]===tot[ranking[0]])}; winner=(a!=null&&ranking.includes(a))?a:ranking[0]; ranking=[winner,...ranking.filter(x=>x!==winner)]; }
        else {draw=true;}
      } else winner=ranking[0];
    } else winner=ranking[0];
    yield* this.fire('scoreEnd',{m});
    if(this.starAfterWinner) yield* this.starAfterWinner(m,{winner,draw,ranking,tot,cs});
    for(const i of this.order()){ for(const card of this.upgrades(this.coaches[i])){ const U=card.def.fx; if(U&&U.afterWinner) yield* U.afterWinner(this,this.coaches[i],m,{winner,draw,ranking,tot,cs},card); } }
    // d) pagos
    if(m.kind==='highlight'){
      const cardd=m.flip?Object.assign({},m.card.def,{L:m.card.def.R,R:m.card.def.L}):m.card.def;
      for(const i of cs){ const zone=['L','R'].find(z=>m[z].some(p=>p.owner===i)); const alone=cs.length===1;
        if(alone){ yield* this.payout(i,cardd.L,m); yield* this.payout(i,cardd.R,m); if(m.stadium){yield* this.payout(i,m.stadium.L,m);yield* this.payout(i,m.stadium.R,m);} } else { const pi=(m.steal&&m.steal.from===i)?m.steal.to:i; yield* this.payout(pi,cardd[zone],m); if(m.stadium) yield* this.payout(pi,zone==='L'?m.stadium.L:m.stadium.R,m); } }
      if(winner!=null&&!draw){ yield* this.payout(winner,cardd.C,m); if(m.extraC&&m.extraC[winner])this.gainFans(this.coaches[winner],m.extraC[winner]); if(this.week.includes('rivalry'))this.gainFans(this.coaches[winner],2); if(this.week.includes('bets'))yield* this.payItem(this.coaches[winner],'K',1); }
    } else {
      const sp=m.card;
      if(cs.length===1){ yield* this.payout(cs[0],sp.W,m); yield* this.payout(cs[0],sp.L,m); }
      else for(let k=0;k<ranking.length;k++){ const i=ranking[k];
        if(k===0) yield* this.payout(i,sp.W,m);
        else if(k===1&&this.N>2) yield* this.payout(i,sp.R,m);
        else yield* this.payout(i,sp.L,m); }
    }
    yield* this.fire('scoreFinal',{m,winner,draw,tot});
    this.lastResult={m,winner,tot};
    // e) limpiar
    for(const p of this.playersAt(m)){ const c=this.coaches[p.owner]; this.bloodSupply+=(p.blood||0); this.diseaseSupply+=(p.disease||0); p.blood=0;p.disease=0;p.silenced=false;p.tokens=[]; p.standing=true; p.m=null; p.pwr=0; if(p._toTop){p._toTop=false;c.deck.unshift(p);} else c.discard.push(p); }
    this.diseaseSupply+=(m.disease||0); m.disease=0;
    m.L=[];m.R=[];m.T={};m.ball=null;m.ball2=null;m.nb=1;
  }
  *payout(i,items,m){
    const c=this.coaches[i];
    if(items&&items.or)items=[items];
    if(items&&items.length){ const pc={c,i,items,m,replace:false}; yield* this.fire('payoutSection',pc); if(pc.replace){this.gainFans(c,3);return;} }
    for(const it of items||[]){
      if(Array.isArray(it)){ yield* this.payItem(c,it[0],it[1]); }
      else if(it&&it.or){ const a=yield {type:'either',coach:i,options:it.or}; const ch=it.or[Math.max(0,Math.min(it.or.length-1,a|0))]; for(const x of ch) yield* this.payItem(c,x[0],x[1]); }
    }
  }
  *payItem(c,t,n){
    if(t==='F'){this.gainFans(c,n);return;}
    if(t==='K'){ for(let k=0;k<n;k++){ const tk=this.contracts&&this.contracts.pop(); if(tk) c.contracts=(c.contracts||[]).concat([tk]); else this.gainFans(c,1); } return; }
    if(t==='PEN'){ for(let k=0;k<n;k++) yield* this.drawPenalty(c); return; }
    if(t==='X'||t==='B'){ for(let k=0;k<n;k++){ const ps=this.matchupsList.flatMap(mm=>this.playersAt(mm,c.i)); if(!ps.length){ this.gainFans(c,1); continue; } const q=yield* this.pick(c.i,t==='X'?'Premio: ficha de trampa para…':'Premio: ficha de Sangre para…',ps.map(z=>({id:z.id,label:z.def.name}))); const pp=ps.find(z=>z.id===(q&&q.id))||ps[0]; if(t==='X') yield* this.assignCheat(c,pp,pp.m); else { this.giveBlood(pp); yield* this.notice(pp.def.name+' recibe una ficha de Sangre'); } } return; }
    c.flags=c.flags||{}; if(t==='T'&&c.flags.shortTeam>0&&n>=1){c.flags.shortTeam--;n--;this.discardPenaltyKey(c,'shortTeamUpg');} if(t==='U'&&c.flags.shortStaff>0&&n>=1){c.flags.shortStaff--;n--;this.discardPenaltyKey(c,'shortStaffUpg');} if(n<=0)return;
    if(t==='S'&&c.upg.team.some(x=>x.def.key==='hu_agente'||x.def.key==='lg_428'))n+=1;
    if(t==='U')n+=c.upg.staff.filter(x=>x.def.key==='st_crea').length; if(t==='T')n+=c.upg.staff.filter(x=>x.def.key==='st_vent').length;
    let src,kind; if(t==='S'){src=this.starDecks[c.union];kind='star';} else if(t==='T'){src=c.upgDeck;kind='team';} else {src=this.staffDeck;kind='staff';}
    const got=[]; for(let k=0;k<n;k++){ if(src.length) got.push(src.shift()); }
    if(!got.length)return;
    let pick=0; if(got.length>1){ pick=yield {type:'draft',coach:c.i,kind,options:got.map(x=>x.id),cards:got}; pick=Math.max(0,Math.min(got.length-1,(typeof pick==='number'?pick:got.findIndex(x=>x.id===pick))|0)); }
    const keep=got[pick]; const rest=got.filter((x,j)=>j!==pick); for(const r of rest)src.push(r);
    c.pile.push(keep); c.improvements++;
  }
  queuePenalty(c){ this.penQueue.push({c}); }
  *drawPenalty(c){ this.queuePenalty(c); }
  *flushPenalties(){ let g=0; while(this.penQueue.length&&g++<200){ const {c}=this.penQueue.shift(); if(!this.penaltyDeck.length){this.penaltyDeck=this.shuffle(this.penaltyDiscard.splice(0));} const p=this.penaltyDeck.shift(); if(!p)continue; this.say(`${c.name} recibe sanción: ${p.def.name}`); yield* this.receivePenalty(c,p); } }
  *receivePenalty(c,p){ const ctx={c,p,cancel:false}; yield* this.fire('penaltyDrawn',ctx); if(ctx.cancel){this.penaltyDiscard.push(p);this.say('Sanción descartada sin efecto');return;} if(this.resolvePenalty) yield* this.resolvePenalty(c,p); else this.penaltyDiscard.push(p); }
  *startingImprovements(){ // Temporada abreviada: mejoras iniciales (libro, Optional Rules)
    for(const i of this.order()){
      const c=this.coaches[i]; const src=this.starDecks[c.union]; const got=[]; for(let k=0;k<4;k++) if(src.length) got.push(src.shift());
      for(let r=0;r<2&&got.length;r++){
        let pick=0; if(got.length>1){ pick=yield {type:'draft',coach:i,kind:'star',options:got.map(x=>x.id),cards:got}; pick=Math.max(0,Math.min(got.length-1,(typeof pick==='number'?pick:got.findIndex(x=>x.id===pick))|0)); }
        c.pile.push(got.splice(pick,1)[0]); c.improvements++;
      }
      for(const r of got) src.push(r);
      yield* this.payItem(c,'T',1); yield* this.payItem(c,'U',3);
    }
    yield* this.revealImprovements();
  }
  *revealImprovements(){
    for(const i of this.order()){
      const c=this.coaches[i]; const pile=c.pile.splice(0);
      for(const x of pile.filter(z=>z.kind==='staff')) c.upg.staff.push(x);
      for(const x of pile.filter(z=>z.kind==='team')) c.upg.team.push(x);
      const stars=pile.filter(z=>z.kind==='star'); const grif=c.upg.team.some(x=>x.def.key==='hu_grifonade'); const isFree=z=>z.def.abilities.includes('freebooter')||grif;
      for(const s of stars.filter(isFree)){
        const pool=[...c.deck,...c.discard];
        const a=yield {type:'freebooter',coach:i,options:pool.map(q=>q.id),star:s.id};
        const rem=pool.find(q=>q.id===a); const all=pool.filter(q=>q!==rem);
        c.deck=this.shuffle([...all,s]); c.discard=[]; s.owner=i;
      }
      const others=stars.filter(z=>!isFree(z));
      for(const s of others){ s.owner=i; c.deck.unshift(s); }
    }
  }
  // ---------- fin ----------
  *endGame(){
    for(const i of this.order()){ for(const card of this.upgrades(this.coaches[i])){ const U=card.def.fx; if(U&&U.end) yield* U.end(this,this.coaches[i],card); } }
    if(this.endAbilities) yield* this.endAbilities();
    for(const c of this.coaches){ const s=(c.contracts||[]).reduce((a,t)=>a+t.v,0); if(s){ this.say(`${c.name} revela contratos: ${s}`); this.gainFans(c,s); } }
    const cs=this.coaches.slice(); const mx=Math.max(...cs.map(c=>c.fans));
    let tied=cs.filter(c=>c.fans===mx);
    if(tied.length>1){ const mi=Math.max(...tied.map(c=>c.improvements)); tied=tied.filter(c=>c.improvements===mi); }
    if(tied.length>1){ const rest=cs.filter(c=>!tied.includes(c)); if(rest.length){ const m2=Math.max(...rest.map(c=>c.fans)); tied=rest.filter(c=>c.fans===m2);} else tied=[]; }
    this.winners=tied.map(c=>c.i); this.over=true; this.say('Fin de la partida');
  }
}
root.BB={Game,UNION,TOURNEYS,mulberry};
if(typeof module!=='undefined')module.exports=root.BB;
})(typeof window!=='undefined'?window:globalThis);
