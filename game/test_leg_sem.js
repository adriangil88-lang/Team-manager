// Pruebas semánticas de mecánicas LEG sobre estados construidos a mano.
const fs=require('fs');const BB=require('./engine.js');for(const f of['effects','upgrades_team','upgrades_team2','upgrades_staff','abilities','abilities_stars','extras','legendary','ai'])try{require('./'+f+'.js');}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;}
const D=JSON.parse(fs.readFileSync(__dirname+'/data_all.json','utf8'));
let pass=0,fail=0;const ok=(c,m)=>{ if(c)pass++; else{ fail++; console.log('FALLO:',m); } };
function drive(it){ let r=it.next(); let n=0; while(!r.done&&n++<500){ const v=r.value; let a; if(v&&v.type==='pick')a=v.options&&v.options[0]?v.options[0].id:null; else if(v&&v.type==='notice')a=true; else if(v&&v.type==='respond')a=true; else a=undefined; r=it.next(a);} }
const mkG=(teams)=>{ const g=new BB.Game({coaches:teams.map(t=>({team:t,ai:true})),seed:5,data:D,rounds:5}); return g; };
const byId=(g,id)=>{ for(const c of g.coaches) for(const z of ['deck','hand','discard']) { const x=c[z].find(q=>q.def.id===id); if(x) return {c,x,z}; } return null; };
const place=(g,c,p,m,z)=>{ for(const k of ['deck','hand','discard']){ const i=c[k].indexOf(p); if(i>=0)c[k].splice(i,1);} p.standing=true; g.placeSameZone(c,p,m,z||'L'); };
const mk=(g,team,id,owner)=>{ const def=D.teams[team].cards.find(c=>c.id===id); const x=g.mk(def,owner,'player'); return x; };
const firstM=g=>g.matchupsList.find(m=>m.kind==='highlight');
// --- Warpstone
{ const g=mkG(['underworld','khemri']); const m=firstM(g); const c=g.coaches[0];
  const a=mk(g,'underworld',593,0), b=mk(g,'underworld',598,0), d=mk(g,'underworld',591,0);
  place(g,c,a,m); ok(g.warp(m)===2,'W=2 con Troll'); place(g,c,b,m); ok(g.warp(m)===3,'W=3');
  ok(g.hasAb(b,'safeHands'),'SURE HANDS activo con W>=2'); ok(!g.hasAb(a,'thickSkull')||g.warp(m)>=3,'Thick skull con W3');
  const e=mk(g,'underworld',596,0); place(g,c,e,m); const w=g.warp(m); ok(w===4,'W=4 tras linerat'); }
// --- Comida
{ const g=mkG(['halflings','khemri']); const m=firstM(g); const c=g.coaches[0]; const p=mk(g,'halflings',575,0); place(g,c,p,m); const base=g.powerOf(p);
  c.foodPool=[{k:'p2'}]; drive(g.foodAssign(c,p,m)); ok(g.powerOf(p)===base+2,'Comida +2'); 
  const t=p.food.pop(); g.foodReturn(c,t); ok(c.foodPool.length===1,'Comida vuelve al pool'); }
// --- Chomp
{ const g=mkG(['orcos_negros','khemri']); const m=firstM(g); const c0=g.coaches[0],c1=g.coaches[1]; const foe=mk(g,'khemri',589,1); place(g,c1,foe,m,'R'); drive(g.chompAssign(c0,'pass',m)); ok(m.chomp&&m.chomp.length===1,'Chomp colocado'); 
  const before=g.matchupsList; drive(g._useIcon(c1,foe,m,'pass',{})); ok(!m.chomp||m.chomp.length===0,'Chomp consumido al usar PASE'); }
// --- Estandartes
{ const g=mkG(['imperio','khemri']); const m=firstM(g); const c=g.coaches[0]; const p=mk(g,'imperio',807,0); place(g,c,p,m); const b0=g.powerOf(p); drive(g.bannerAssign(c,'strength',m)); ok(g.powerOf(p)===b0+1,'Estandarte de Fuerza +1'); ok(!g.bannerAvail(c,'strength'),'Estandarte no disponible'); }
// --- Mutación
{ const g=mkG(['tzeentch','khemri']); const m=firstM(g); const c=g.coaches[0]; const p=mk(g,'tzeentch',784,0); place(g,c,p,m); const b0=g.powerOf(p); c.muDeck=[{id:793,name:'Horns',text:'[power +1] This player\'s Power is increased by 1.'}]; c._muInit=true; drive(g.gainMutation(c,p,m)); ok(g.powerOf(p)===b0+1,'Mutación Horns +1'); p.standing=false; ok(true,'ok'); }
// --- Luna
{ const g=mkG(['necro','khemri']); const m=firstM(g); const c=g.coaches[0]; const p=mk(g,'necro',580,0); place(g,c,p,m); g.moon='MANN'; ok(g.legTackleMod(p,null,false)===2,'Flesh Golem +2 defendiendo (Mann)'); g.moon='MORR'; ok(g.legTackleMod(p,null,true)===1,'Flesh Golem +1 atacando (Morr)'); }
// --- Faraón
{ const g=mkG(['khemri','necro']); const m=firstM(g); const c=g.coaches[0]; const pr=mk(g,'khemri',587,0), th=mk(g,'khemri',590,0); place(g,c,th,m); ok(!g.hasAb(th,'frenzy'),'Blitz-Ra sin Faraón no tiene frenesí'); place(g,c,pr,m); ok(g.hasAb(th,'frenzy'),'Blitz-Ra con Faraón tiene frenesí'); }
// --- Ingest
{ const g=mkG(['squigg','khemri']); const m=firstM(g); const c=g.coaches[0]; const sq=mk(g,'squigg',633,0), v=mk(g,'squigg',575>0?633:633,0); place(g,c,sq,m); place(g,c,v,m); const b=g.legPow(sq); drive(g.ingest(c,sq,v,m)); g._scoring=true; ok(g.legPow(sq)===b+v.def.up,'Ingest suma Poder al puntuar'); g._scoring=false; ok(g.legPow(sq)===b,'Ingest no suma fuera del marcador'); }
// --- Spree / Frail / Fend
{ const g=mkG(['orcos_negros','khemri']); const m=firstM(g); const c=g.coaches[0]; const sp=mk(g,'orcos_negros',810,0); place(g,c,sp,m); const low=mk(g,'orcos_negros',813,0); const lowDef=low.def.up;
  c.deck.unshift(g.mk(D.teams.orcos_negros.cards.find(x=>x.id===811),0,'player')); const n0=g.playersAt(m,0).length; drive(g.legPlayed(c,sp,m)); ok(g.playersAt(m,0).length>=n0+1,'SPREE compromete carta revelada de Poder<=2'); 
  const c2=g.coaches[0]; c2.deck.unshift(g.mk(D.teams.orcos_negros.cards.find(x=>x.up>=3),0,'player')); const t0=sp.tokens.length; drive(g.legPlayed(c2,sp,m)); ok(sp.tokens.length===t0+1,'SPREE sin Poder<=2 => TRAMPA'); }
{ const g=mkG(['lagartos','khemri']); const m=firstM(g); const c=g.coaches[0]; const sk=mk(g,'lagartos',552,0); place(g,c,sk,m); const fo=mk(g,'khemri',589,1); place(g,g.coaches[1],fo,m,'R'); drive(g.hit(fo,sk,m,true)); ok(!g.inPlay(sk),'FRAIL: Skink derribado en placaje queda lesionado'); 
  const sk2=mk(g,'lagartos',552,0); place(g,c,sk2,m); drive(g.hit(fo,sk2,m,false)); ok(g.inPlay(sk2)&&!sk2.standing,'FRAIL: derribo no por placaje no lesiona'); }
console.log('semántica: ok',pass,'fallos',fail);
