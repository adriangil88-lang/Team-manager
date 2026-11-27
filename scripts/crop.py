import json,sys,os,re
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
S=sys.argv[1]; cat=json.load(open(S+'/catalog.json'))
os.makedirs(S+'/cards',exist_ok=True); os.makedirs(S+'/sheets',exist_ok=True)
imgs={}
def slug(s): return re.sub(r'[^a-z0-9]+','_',s.lower()).strip('_')
decks={}
for c in cat:
    im=imgs.setdefault(c['local'],Image.open(c['local']).convert('RGB'))
    W,H=im.size; cw,ch=W/c['nw'],H/c['nh']
    r,col=divmod(c['idx'],c['nw'])
    box=(int(col*cw),int(r*ch),int((col+1)*cw),int((r+1)*ch))
    card=im.crop(box)
    card=card.resize((300,int(300*card.size[1]/card.size[0])))
    c['file']=f"cards/{slug(c['deck'])}_{c['pos']:02d}.jpg"
    card.save(S+'/'+c['file'],quality=85)
    decks.setdefault(c['deck'],[]).append(c)
json.dump(cat,open(S+'/catalog.json','w'),ensure_ascii=False)
# contact sheets: 4 cards per image max for legibility
for dn,cs in decks.items():
    for i in range(0,len(cs),4):
        grp=cs[i:i+4]
        ims=[Image.open(S+'/'+g['file']) for g in grp]
        w=sum(x.size[0] for x in ims); h=max(x.size[1] for x in ims)
        sh=Image.new('RGB',(w,h)); x0=0
        for x in ims: sh.paste(x,(x0,0)); x0+=x.size[0]
        sh.save(f"{S}/sheets/{slug(dn)}_{i//4:02d}.jpg",quality=85)
print(len(cat),len(os.listdir(S+'/sheets')))
