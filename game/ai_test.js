const BB=require('./engine.js');require('./effects.js');require('./upgrades_team.js');require('./upgrades_team2.js');require('./upgrades_staff.js');require('./abilities.js');require('./abilities_stars.js');require('./legendary.js');require('./extras.js');require('./ai.js');
const D=JSON.parse(require('fs').readFileSync(__dirname+'/data_core.json','utf8'));
const unk={};let bad=0;
for(const n of [2,3,4,5]){ for(let s=1;s<=12;s++){
  const teams=Object.keys(D.teams);
  const g=new BB.Game({coaches:Array.from({length:n},(_,i)=>({team:teams[(s+i*3)%12],ai:true})),seed:s,data:D,enchanted:s%2===0,rounds:process.env.R?+process.env.R:5,referee:s%3!==0});
  let st=0; while(g.prompt&&st++<30000){ if(!BB.AI.answer.length&&0)break; const t=g.prompt.type; const a=BB.AI.answer(g,g.prompt); if(a===undefined)unk[t]=(unk[t]||0)+1; g.answer(a); }
  if(!g.over){bad++;console.log('NO TERMINA',n,s,g.prompt&&g.prompt.type);} else if(s===1)console.log(n,'fans',g.coaches.map(c=>c.fans),'gan',g.winners);
}}
console.log('sin respuesta:',unk,'fallos',bad);
