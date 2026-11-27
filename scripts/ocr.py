import json,sys,os,subprocess
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
Image.MAX_IMAGE_PIXELS=None
S=sys.argv[1]; cat=json.load(open(S+'/catalog.json'))
os.makedirs(S+'/full',exist_ok=True)
imgs={}
def job(i):
    c=cat[i]
    im=imgs.get(c['local']) or imgs.setdefault(c['local'],Image.open(c['local']).convert('L'))
    W,H=im.size; cw,ch=W/c['nw'],H/c['nh']
    r,col=divmod(c['idx'],c['nw'])
    card=im.crop((int(col*cw),int(r*ch),int((col+1)*cw),int((r+1)*ch)))
    p=f"{S}/full/{i:03d}.png"; card.save(p)
    out=subprocess.run(['tesseract',p,'-','-l','spa','--psm','11'],capture_output=True,text=True).stdout
    return i,out
with ThreadPoolExecutor(8) as ex:
    res=list(ex.map(job,range(len(cat))))
for i,t in res: cat[i]['ocr']=t
json.dump(cat,open(S+'/catalog.json','w'),ensure_ascii=False)
print('done')
