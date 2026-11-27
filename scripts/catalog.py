import json,sys,os,re,glob
from PIL import Image
S=sys.argv[2]; d=json.load(open(sys.argv[1]))
files={}
for f in glob.glob(S+'/x_*/*'):
    files[os.path.basename(f).rsplit('.',1)[0]]=f
def local(url):
    key=re.sub(r'[^A-Za-z0-9]','',url)
    # files are key (with ext glued) e.g. httpiimgurcom8bf9czIjpg
    return files.get(key)
cat=[]
os.makedirs(S+'/cards',exist_ok=True)
cache={}
for o in d['ObjectStates']:
    if o.get('Name') not in ('Deck','DeckCustom'): continue
    cd=o['CustomDeck']
    name=o['Nickname'] or 'deck'
    for pos,c in enumerate(o['ContainedObjects']):
        cid=c['CardID']; sh=str(cid//100); idx=cid%100
        v=c['CustomDeck'][sh] if c.get('CustomDeck') and sh in c['CustomDeck'] else cd[sh]
        lp=local(v['FaceURL']); 
        cat.append(dict(deck=name,pos=pos,cid=cid,idx=idx,face=v['FaceURL'],local=lp,nw=v['NumWidth'],nh=v['NumHeight'],back=v['BackURL']))
missing=set(c['face'] for c in cat if not c['local'])
print('cards',len(cat),'missing faces',missing)
json.dump(cat,open(S+'/catalog.json','w'),ensure_ascii=False,indent=0)
