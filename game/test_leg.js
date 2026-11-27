const BB=require('./engine.js');require('./effects.js');require('./upgrades_team.js');require('./upgrades_team2.js');require('./upgrades_staff.js');require('./abilities.js');require('./abilities_stars.js');require('./legendary.js');require('./extras.js');
const D=JSON.parse(require('fs').readFileSync('./data_all.json','utf8'));
D.staff=JSON.parse(require('fs').readFileSync(__dirname+'/data_all.json','utf8')).staff;

function rnd(n,r){return Math.floor(r()*n);}
function play(seed,n){
  const teams=process.env.TEAMS?process.env.TEAMS.split(','):Object.keys(D.teams).filter(k=>D.teams[k].exp==='LEG');const r=BB.mulberry(seed+999);
  const g=new BB.Game({coaches:Array.from({length:n},(_,i)=>({team:teams[(seed+i*3)%teams.length],ai:true})),seed,data:D,enchanted:process.env.ENCH==='1'});
  let steps=0;
  while(g.prompt&&steps++<20000){
    const p=g.prompt;let a;
    switch(p.type){
      case 'turn': a=(p.commits.length&&r()>0.1)?p.commits[rnd(p.commits.length,r)]:{pass:true}; break;
      case 'tackle': a=r()>0.3?{target:p.targets[rnd(p.targets.length,r)]}:{skip:true}; break;
      case 'discardAny': a=[];break;
      case 'discardOne': a=p.hand[0];break;
      case 'chooseDie': a=0;break;
      case 'useDowned': a=true;break;
      case 'foulTarget': a=p.options[0];break;
      case 'foulCard': a=r()>0.5?'discard':'keep';break;
      case 'stealBall': a=true;break;
      case 'respond': a=r()>0.5;break;
      case 'pick': a=p.options.length?p.options[rnd(p.options.length,r)].id:null;break;
      case 'action': a=(p.actions.length&&r()>0.3)?{id:p.actions[rnd(p.actions.length,r)].id}:{skip:true};break;
      default: a=undefined;
    }
    g.answer(a);
  }
  return g;
}
for(const n of [2,3,4,5]){ for(let s=1;s<=5;s++){ const g=play(s,n); if(!g.over){console.log('NO TERMINA',n,s,g.prompt&&g.prompt.type);process.exit(1);} 
 if(s===1)console.log(n,'jug: ronda',g.round,'fans',g.coaches.map(c=>c.fans),'ganador',g.winners);} }
console.log('OK');
