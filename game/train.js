// Entrenamiento por autojuego (Node): node train.js <nivel|all> [partidas] [salida.json]
const fs=require('fs');const BB=require('./engine.js');for(const f of['effects','upgrades_team','upgrades_team2','upgrades_staff','abilities','abilities_stars','legendary','upgrades_leg','extras','ai','learn'])try{require('./'+f+'.js')}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e}
const D=JSON.parse(fs.readFileSync(__dirname+'/data_all.json','utf8')); const L=BB.AI.L; const LV=Object.keys(L.LEVELS);
const lvArg=process.argv[2]||'all', N=process.argv[3]===undefined?1000:+process.argv[3], out=process.argv[4]||__dirname+'/learn_init.json';
L.save=()=>{};
let init={}; try{ const j=JSON.parse(fs.readFileSync(out,'utf8')); init=j.v===1?{dificil:j}:j; }catch(e){}
for(const lv of LV)if(init[lv])L.datas[lv]=JSON.parse(JSON.stringify(init[lv])); L.data=L.datas[L.level];
const teams=Object.keys(D.teams);
// a y b: nivel ('base' = heurística base) de los asientos 0 y 1; devuelve % de victorias de a
function duel(a,b,games,seed0){ L.mode='learn'; const ex=L.explore,nl=L.noLearn; L.explore=false; L.noLearn=true; let w=0,tot=0,dif=0;
  for(let k=0;k<games;k++){ const sw=k%2; const la=sw?b:a, lb=sw?a:b; // asiento 0 juega la, asiento 1 lb
    const t0=teams[(k*7+seed0)%teams.length], t1=teams[(k*11+3+seed0)%teams.length];
    const g=new BB.Game({coaches:[{team:t0,ai:true},{team:t1,ai:true}],seed:seed0*1000+k,data:D,rounds:5}); g._lg=null;
    g._lv=[la==='base'?'dificil':la,lb==='base'?'dificil':lb]; g._baseSeats=[la==='base'?0:-1,lb==='base'?1:-1].filter(x=>x>=0);
    let st=0; while(g.prompt&&st++<40000)g.answer(BB.AI.answer(g,g.prompt)); if(!g.over)continue; tot++;
    const sa=sw?1:0; if((g.winners||[]).includes(sa))w++; dif+=g.coaches[sa].fans-g.coaches[1-sa].fans; }
  L.explore=ex; L.noLearn=nl; return {win:+(w/tot).toFixed(3),dif:+(dif/tot).toFixed(2),n:tot}; }
function trainLevel(lv,n){ const t=Date.now(); L.level=lv; L.data=L.datas[lv]; let best=null,bw=-1; const B=250;
  for(let i=0;i<n;i+=B){ L.train(BB.Game,D,Math.min(B,n-i),{level:lv}); if((i/B)%2==1||i+B>=n){ const r=duel(lv,'base',300,2); console.log(`${lv} tras ${i+B}:`,JSON.stringify(r),((Date.now()-t)/1000|0)+'s'); if(r.win>=bw){ bw=r.win; best=JSON.stringify(L.datas[lv]); } } }
  if(best)L.datas[lv]=JSON.parse(best); L.data=L.datas[lv]; }
if(N>0){ for(const lv of (lvArg==='all'?LV:[lvArg])){ if(!L.LEVELS[lv]){ console.log('nivel desconocido',lv); process.exit(1); } trainLevel(lv,N); } }
fs.writeFileSync(out,JSON.stringify(L.datas));
console.log('guardado',out);
if(process.env.EVAL!=='0'){ const G=+process.env.G||300; console.log('vs base:',...LV.map(lv=>lv+' '+JSON.stringify(duel(lv,'base',G,11))));
  console.log('fácil vs medio :',JSON.stringify(duel('medio','facil',G,12)));
  console.log('medio vs difícil:',JSON.stringify(duel('dificil','medio',G,13)));
  console.log('fácil vs difícil:',JSON.stringify(duel('dificil','facil',G,14))); }
