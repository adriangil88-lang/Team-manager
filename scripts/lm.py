import sys
from PIL import Image
out=sys.argv[1];ids=[int(x) for x in sys.argv[2:]]
w=int(__import__('os').environ.get('W','420'));cols=3
ims=[Image.open(f'leg/full/{i:03d}.png').convert('RGB') for i in ids]
ims=[im.resize((w,int(im.height*w/im.width))) for im in ims]
h=max(i.height for i in ims);rows=(len(ims)+cols-1)//cols
M=Image.new('RGB',(w*cols,h*rows),'white')
for k,im in enumerate(ims): M.paste(im,((k%cols)*w,(k//cols)*h))
M.save(out)
