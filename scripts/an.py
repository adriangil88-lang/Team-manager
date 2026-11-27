import json,sys,collections
d=json.load(open(sys.argv[1]))
print([k for k in d.keys()])
objs=d['ObjectStates']; print('top objects',len(objs))
def walk(o,depth=0,out=None):
    out.append((depth,o))
    for c in o.get('ContainedObjects',[]) or []: walk(c,depth+1,out)
    for c in (o.get('States') or {}).values(): walk(c,depth+1,out)
allo=[];[walk(o,0,allo) for o in objs]
print('total',len(allo))
print(collections.Counter(o.get('Name') for _,o in allo))
print('--- top-level')
for o in objs:
    n=len(o.get('ContainedObjects',[]) or [])
    print(o.get('Name'),'|',o.get('Nickname'),'|',n,'|',(o.get('Description') or '')[:60].replace('\n',' '),'|',o.get('LuaScript','')[:0])
