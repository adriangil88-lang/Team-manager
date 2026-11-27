import json,sys
from PIL import Image,ImageDraw
cat=json.load(open('catalog.json'))
cs=[(i,c) for i,c in enumerate(cat) if c['deck']=='Momento estelar']
print(len(cs))
def tile(c):
    im=Image.open(c['file']).convert('RGB'); w,h=im.size
    top=im.crop((0,0,w,int(h*0.12))); bot=im.crop((0,int(h*0.66),w,h))
    t=Image.new('RGB',(w,top.size[1]+bot.size[1]),'white'); t.paste(top,(0,0)); t.paste(bot,(0,top.size[1])); return t
for k in range(0,len(cs),8):
    grp=cs[k:k+8]; ts=[tile(c) for _,c in grp]
    w,h=ts[0].size; sh=Image.new('RGB',(w*4,h*2),'white')
    d=ImageDraw.Draw(sh)
    for j,t in enumerate(ts):
        x,y=(j%4)*w,(j//4)*h; sh.paste(t,(x,y)); d.text((x+3,y+h-12),f'#{grp[j][1]["pos"]}',fill='red')
    sh.save(f'prev/mom_{k//8}.jpg',quality=88)
print(sh.size)
