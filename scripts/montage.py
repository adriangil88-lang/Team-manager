import json,sys
from PIL import Image
m=json.load(open('game/zmap.json'))
keys=sys.argv[2:]; out=sys.argv[1]
cols=min(3,len(keys)); rows=(len(keys)+cols-1)//cols
W=Image.new('RGB',(cols*446,rows*695))
for k,key in enumerate(keys):
    W.paste(Image.open(f"dist/z/{m[key]:03d}.jpg"),((k%cols)*446,(k//cols)*695))
W.save(out)
