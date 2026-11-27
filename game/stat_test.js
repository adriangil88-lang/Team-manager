const BB=require('./engine.js');require('./effects.js');require('./upgrades_team.js');require('./upgrades_team2.js');require('./upgrades_staff.js');require('./abilities.js');require('./abilities_stars.js');require('./legendary.js');require('./extras.js');
const D=JSON.parse(require('fs').readFileSync('./data_core.json','utf8'));
D.staff=JSON.parse(require('fs').readFileSync(__dirname+'/data_core.json','utf8')).staff;
const used={};const upg={};
for(let seed=1;seed<=60;seed++){
  const teams=['humanos','no_muertos','vampiros','goblins','nurgle','enanos_del_caos','elfos_oscuros','skaven'];const r=BB.mulberry(seed);
  const n=2+seed%4;
  const g=new BB.Game({coaches:Array.from({length:n},(_,i)=>({team:teams[(seed+i)%8]})),seed,data:D});let k=0;
  while(g.prompt&&k++<30000){const p=g.prompt;let a;
    if(p.type==='turn')a=(p.commits.length&&r()>0.1)?p.commits[Math.floor(r()*p.commits.length)]:{pass:true};
    else if(p.type==='tackle')a=r()>0.3?{target:p.targets[Math.floor(r()*p.targets.length)]}:{skip:true};
    else if(p.type==='discardAny')a=[];else if(p.type==='discardOne')a=p.hand[0];
    else if(p.type==='respond'){a=r()>0.4;if(a)used[p.name]=(used[p.name]||0)+1;}
    else if(p.type==='useDowned')a=true;else if(p.type==='foulTarget')a=p.options[0];else if(p.type==='foulCard')a=r()>0.5?'discard':'keep';
    else if(p.type==='pick')a=p.options.length?p.options[Math.floor(r()*p.options.length)].id:null;
    else if(p.type==='action'){a=(p.actions.length&&r()>0.2)?{id:p.actions[Math.floor(r()*p.actions.length)].id}:{skip:true};if(a.id){const x=p.actions.find(z=>z.id===a.id);used[x.name]=(used[x.name]||0)+1;}}
    g.answer(a);}
  if(!g.over){console.log('NO TERMINA',seed,g.prompt&&g.prompt.type);process.exit(1);}
}
console.log(used);
