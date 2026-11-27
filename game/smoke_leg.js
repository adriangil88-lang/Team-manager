const fs=require('fs');let src=fs.readFileSync(__dirname+'/test_leg.js','utf8');
const i=src.indexOf('function rnd');const j=src.indexOf('return g;\n}')+11;
const BB=require('./engine.js');for(const f of['effects','upgrades_team','upgrades_team2','upgrades_staff','abilities','abilities_stars','legendary'])require('./'+f+'.js');
const D=JSON.parse(fs.readFileSync(__dirname+'/data_all.json','utf8'));
eval(src.slice(i,j));
const seen={};let err=0;const N=+process.argv[2]||150;
for(let s=1;s<=N;s++){ try{ const g=play(s,2+s%4); for(const l of (g.log||[])){ for(const k of ['Veterano','ingiere','Mutación','Comida','Luna','Faraón','Warpstone','Estandarte','Chomp','seduc','Pink Horror','Cabeza dura','Putrefacción']) if(String(l).includes(k))seen[k]=(seen[k]||0)+1; } }catch(e){ err++; if(err<4)console.log('ERR seed',s,e.stack.split('\n').slice(0,4).join('|')); } }
console.log('errores',err,'de',N,seen);
