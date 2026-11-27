import json
core=json.load(open('game/data_core.json')); L=json.load(open('game/data_leg.json'))
LEAGUE={'elfheim':'CABAL','norse':'CABAL','kislev':'CABAL','renegados':'WOA','ogros':'WOA','khorne':'WOA','amazonas':'ALL','lagartos':'ALL','slann':'ALL','altos_elfos':'AFI','bretonia':'AFI','halflings':'AFI','khemri':'TDC','underworld':'TDC','necro':'TDC','slaanesh':'FFS','tzeentch':'FFS','etereos':'FFS','orcos_negros':'NAF','squigg':'NAF','imperio':'NAF'}
UPK={'lizard':'lagartos','highelves':'altos_elfos','bretonnian':'bretonia','ogre':'ogros','renegade':'renegados','amazon':'amazonas','imperial':'imperio','blackorcs':'orcos_negros','ethereal':'etereos'}
for k,t in L['teams'].items():
    t=dict(t); t['league']=LEAGUE[k]; core['teams'][k]=t
core['stars'].update(L['stars'])
for k,v in L['upgrades'].items():
    kk=UPK.get(k,k)
    assert kk in L['teams'],kk
    core['teamUpgrades'][kk]=[dict(u,key='lg_%d'%u['id']) for u in v]
core['teamUpgrades']['elfheim']=[]
core['mutations']=[dict(m,key='mu_%d'%m['id']) for m in L['mutations']]
core['legTournaments']=L['tournaments']
core['union']=dict(LEAGUE)
json.dump(core,open('game/data_all.json','w'),ensure_ascii=False)
print(len(core['teams']),'equipos',len(core['stars']),'mazos estrella')
