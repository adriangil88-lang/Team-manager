import json
from PIL import Image
D=json.load(open('game/data_leg.json'))
ids=set()
for t in D['teams'].values():
    for c in t['cards']+t.get('veterans',[]): ids.add(c['id'])
for s in D['stars'].values():
    for c in s: ids.add(c['id'])
for u in D['upgrades'].values():
    for c in u: ids.add(c['id'])
for c in D['mutations']+D['tournaments']: ids.add(c['id'])
ids=sorted(ids)
z=json.load(open('game/zmap.json')); z={k:v for k,v in z.items() if not k.startswith('LEG|')}
n=max(z.values())+1
W,H=160,248; cols=10; rows=(len(ids)+cols-1)//cols
at=Image.new('RGB',(cols*W,rows*H),'white'); man=json.load(open('game/atlas/manifest.json'))
man['cards']={k:v for k,v in man['cards'].items() if not k.startswith('LEG|')}
for i,x in enumerate(ids):
    im=Image.open(f'leg/full/{x}.png').convert('RGB')
    im.resize((446,695)).save(f'dist/z/{n:03d}.jpg',quality=80); z[f'LEG|{x}']=n; n+=1
    at.paste(im.resize((W,H)),((i%cols)*W,(i//cols)*H)); man['cards'][f'LEG|{x}']=['leg',i%cols,i//cols]
at.save('game/atlas/leg.jpg',quality=62,optimize=True)
json.dump(man,open('game/atlas/manifest.json','w'),ensure_ascii=False); json.dump(z,open('game/zmap.json','w'))
print(len(ids),'imgs; z up to',n-1)
