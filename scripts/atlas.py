import json,os
from PIL import Image
c=json.load(open('catalog.json'))
os.makedirs('game/atlas',exist_ok=True)
W,H=160,248
groups={}
def gid(d):
    if d.startswith('Mazo de '): return 'team'
    if 'Estrella' in d: return 'star'
    if d.startswith('Mejoras de Equipo'): return 'tupg'
    return {'Momento estelar':'moment','Carta de la Revista Spike!':'spike','Mejora del cuádro técnico':'staff','Cartas de Estadio':'stadium','Cartas de Sanción':'penalty'}[d]
for e in c: groups.setdefault(gid(e['deck']),[]).append(e)
man={}
for g,v in groups.items():
    cols=10; rows=(len(v)+cols-1)//cols
    # stadium cards are landscape-in-portrait? keep same cell size
    at=Image.new('RGB',(cols*W,rows*H),'white')
    for i,e in enumerate(v):
        im=Image.open(e['file']).convert('RGB').resize((W,H))
        at.paste(im,((i%cols)*W,(i//cols)*H))
        man[f"{e['deck']}|{e['pos']}"]=[g,i%cols,i//cols]
    p=f'game/atlas/{g}.jpg'; at.save(p,quality=62,optimize=True)
    print(g,len(v),os.path.getsize(p)//1024,'KB')
json.dump({'cell':[W,H],'cards':man},open('game/atlas/manifest.json','w'),ensure_ascii=False)
