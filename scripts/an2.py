import json,sys,collections,re
d=json.load(open(sys.argv[1]))
print('LUA len',len(d['LuaScript'] or ''), 'XmlUI', len(d['XmlUI'] or ''))
print('Rules:',str(d['Rules'])[:300])
for k,v in d['TabStates'].items(): print(k,v['title'],len(v['body']))
for k,v in d['TabStates'].items():
    if v['body'] and k!='0': print('TAB',k,v['body'][:500])
objs=d['ObjectStates']
def walk(o,out):
    out.append(o)
    for c in o.get('ContainedObjects',[]) or []: walk(c,out)
allo=[]; [walk(o,allo) for o in objs]
# nicknames/descriptions of cards
cards=[o for o in allo if o.get('Name')=='Card']
print('cards with nickname',sum(1 for c in cards if c.get('Nickname')),'with desc',sum(1 for c in cards if c.get('Description')))
for c in cards[:8]: print(repr(c.get('Nickname')),repr(c.get('Description')),c.get('CardID'))
# custom decks
cd={}
for o in allo:
    for k,v in (o.get('CustomDeck') or {}).items(): cd[k]=v
print('customdeck sheets',len(cd))
for k,v in sorted(cd.items(),key=lambda x:int(x[0])):
    print(k,v['NumWidth'],v['NumHeight'],v.get('UniqueBack'),v['FaceURL'][-60:], '| back', v['BackURL'][-40:])
