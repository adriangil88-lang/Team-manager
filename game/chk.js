const BB=require('./engine.js');require('./effects.js');require('./upgrades_team.js');require('./upgrades_team2.js');require('./upgrades_staff.js');require('./abilities.js');require('./abilities_stars.js');require('./legendary.js');require('./extras.js');
const D=JSON.parse(require('fs').readFileSync('./data_core.json','utf8'));D.staff=JSON.parse(require('fs').readFileSync(__dirname+'/data_core.json','utf8')).staff;
const cnt={};
for(let seed=1;seed<=40;seed++){const teams=['no_muertos','goblins','nurgle','vampiros','enanos_del_caos'];const r=BB.mulberry(seed);
 const g=new BB.Game({coaches:[{team:teams[seed%5]},{team:teams[(seed+1)%5]},{team:teams[(seed+2)%5]}],seed,data:D});let k=0;
 while(g.prompt&&k++<30000){const p=g.prompt;let a;
  if(p.type==='turn')a=(p.commits.length&&r()>0.1)?p.commits[Math.floor(r()*p.commits.length)]:{pass:true};
  else if(p.type==='tackle')a=r()>0.3?{target:p.targets[Math.floor(r()*p.targets.length)]}:{skip:true};
  else if(p.type==='discardAny')a=[];else if(p.type==='discardOne')a=p.hand[0];else if(p.type==='useDowned')a=true;else if(p.type==='foulTarget')a=p.options[0];else if(p.type==='foulCard')a='discard';else if(p.type==='respond')a=true;
  else if(p.type==='pick')a=p.options.length?p.options[0].id:null;else if(p.type==='stealBall')a=true;
  g.answer(a);}
 for(const l of g.log){for(const key of ['se regenera','descarta','Cabeza dura','Karma','queda derribado','herido','expulsado']) if(l.includes(key))cnt[key]=(cnt[key]||0)+1;}
 if(!g.over){console.log('NO TERMINA',seed);process.exit(1);}
}
console.log(cnt);
