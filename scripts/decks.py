import json,sys
d=json.load(open(sys.argv[1]))
for o in d['ObjectStates']:
    if o.get('Name') in ('Deck','DeckCustom'):
        ids=[c['CardID'] for c in o['ContainedObjects']]
        sheets=sorted(set(i//100 for i in ids))
        print(o['Nickname'],'|',len(ids),'| sheets',sheets,'| idx',[i%100 for i in ids][:30])
