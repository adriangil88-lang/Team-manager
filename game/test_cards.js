// Test dirigido: fuerza cada carta LEG (jugadores y mejoras) y juega la partida con la IA; detecta excepciones y registra si la carta llegó a hacer algo.
const fs=require('fs');const BB=require('./engine.js');for(const f of['effects','upgrades_team','upgrades_team2','upgrades_staff','abilities','abilities_stars','extras','legendary','ai'])try{require('./'+f+'.js');}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;}
const D=JSON.parse(fs.readFileSync(__dirname+'/data_all.json','utf8'));
const players=[];for(const [k,t] of Object.entries(D.teams)) if(t.exp==='LEG') for(const c of t.cards) players.push({team:k,def:c,kind:'player'});
for(const [u,L] of Object.entries(D.stars)) for(const c of L) if(c.img&&String(c.img).startsWith('LEG')) players.push({team:null,def:c,kind:'star'});
const ups=[];for(const [k,L] of Object.entries(D.teamUpgrades)) for(const u of L) if(String(u.key).startsWith('lg_')) ups.push({team:k,def:u});
const teamsLeg=Object.keys(D.teams).filter(k=>D.teams[k].exp==='LEG');
let total=0;const fails={};
const COV=new Set(),PCOV=new Set();
// instrumentación de cobertura de mejoras
for(const [k,U] of Object.entries(BB.FX)){ if(!k.startsWith('lg_'))continue; const mark=()=>COV.add(k);
  for(const f of ['afterWinner','scoreStart','score','end','power','afterTotals']) if(typeof U[f]==='function'){ const o=U[f]; U[f]=function(...a){ mark(); return o.apply(this,a); }; }
  if(U.act&&U.act.run){ const o=U.act.run; U.act.run=function(...a){ mark(); return o.apply(this,a); }; }
  if(U.on) for(const h of Object.values(U.on)){ const o=h.run; h.run=function(...a){ mark(); return o.apply(this,a); }; } }
const PL=BB.Game.prototype; const oldPlayed=PL.legPlayed; PL.legPlayed=function*(c,p,m){ PCOV.add(p.def.id); return yield* oldPlayed.call(this,c,p,m); };
function run(seed,team,inject){ const other=teamsLeg[(seed*7)%teamsLeg.length];
  const g=new BB.Game({coaches:[{team,ai:true},{team:other===team?teamsLeg[(seed*7+1)%teamsLeg.length]:other,ai:true},{team:teamsLeg[(seed*3+2)%teamsLeg.length],ai:true}],seed,data:D,rounds:5});
  let st=0,done=false; while(g.prompt&&st++<40000){ const p=g.prompt; if(!done&&p.type==='turn'&&p.coach===0){ done=true; const pid=inject(g); if(pid){ const cm=g.legalCommits(g.coaches[0]).filter(x=>x.pid===pid); if(cm.length){ g.answer(cm[seed%cm.length]); continue; } } }
    g.answer(BB.AI.answer(g,g.prompt)); }
  return g; }
let err=0;
for(const e of players){ total++; const team=e.team||teamsLeg[0]; let ok=true;
  for(let s=1;s<=3;s++){ try{ run(s*13+total,team,g=>{ const x=g.mk(e.def,0,e.kind==='star'?'star':'player'); g.coaches[0].hand.unshift(x); return x.id; }); }catch(ex){ ok=false; fails['P'+e.def.id+' '+e.def.name]=String(ex.stack||ex).split('\n').slice(0,3).join(' | ').slice(0,300); break; } } if(!ok)err++; }
console.log('jugadores probados',players.length,'con error',err,'| jugados al menos una vez (legPlayed):',PCOV.size);
let err2=0;
for(const e of ups){ for(let s=1;s<=6;s++){ try{ run(s*11+e.def.id%50,teamsLeg.includes(e.team)?e.team:teamsLeg[0],g=>{ const x=g.mk(e.def,0,'team'); g.coaches[0].upg.team.push(x); }); }catch(ex){ err2++; fails['U'+e.def.id+' '+e.def.name]=String(ex.stack||ex).split('\n').slice(0,3).join(' | ').slice(0,300); break; } } }
console.log('mejoras probadas',ups.length,'con error',err2,'| ejecutadas al menos una vez:',COV.size);
console.log('mejoras nunca ejecutadas:',ups.filter(u=>!COV.has(u.def.key)).map(u=>u.def.id).join(','));
for(const [k,v] of Object.entries(fails)) console.log(k,'=>',v);
const allIds=[...new Set(players.map(p=>p.def.id))];console.log('ids distintos',allIds.length,'no jugados:',allIds.filter(i=>!PCOV.has(i)).join(','));
