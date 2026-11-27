import json,os,subprocess,sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
Image.MAX_IMAGE_PIXELS=None
cat=json.load(open('x_leg/leg_catalog.json'))
os.makedirs('leg/full',exist_ok=True)
uniq={};order=[]
for d in cat:
    for c in d['cards']:
        k=(c['face'],c['pos'])
        if k not in uniq: uniq[k]={'face':c['face'],'pos':c['pos'],'w':c['w'],'h':c['h'],'decks':{}};order.append(k)
        uniq[k]['decks'][d['name']]=uniq[k]['decks'].get(d['name'],0)+1
items=[uniq[k] for k in order]
imgs={}
def job(a):
    i,it=a
    im=imgs.get(it['face']) or imgs.setdefault(it['face'],Image.open(it['face']).convert('RGB'))
    W,H=im.size;cw,ch=W/it['w'],H/it['h'];r,col=divmod(it['pos'],it['w'])
    card=im.crop((int(col*cw),int(r*ch),int((col+1)*cw),int((r+1)*ch)))
    p=f'leg/full/{i:03d}.png';card.save(p)
    g=card.convert('L')
    g.save(f'leg/full/{i:03d}_g.png')
    t=subprocess.run(['tesseract',f'leg/full/{i:03d}_g.png','-','-l','eng','--psm','6'],capture_output=True,text=True).stdout
    return i,t
for i,it in enumerate(items): it['id']=i
with ThreadPoolExecutor(8) as ex: res=list(ex.map(job,enumerate(items)))
for i,t in res: items[i]['ocr']=t
json.dump(items,open('leg/cards.json','w'),indent=0,ensure_ascii=False)
print(len(items))
