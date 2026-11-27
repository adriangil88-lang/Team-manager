import json,sys
sys.path.insert(0,'scripts')
from teams_spec import T
from stars_spec import S,INDEP
from moments_spec import moments
from misc_spec import PEN,HEAD,STAD
from upgrades_spec import TEAM,DECK as UD
from staff_spec import STAFF
tm=json.load(open('teams_map.json')); sm=json.load(open('stars_map.json'))
TEAMNAME={"humanos":"Segadores de Reikland","enanos":"Aplastacráneos Enanos","elfos_silvanos":"Vengadores de Athelorn","orcos":"Orcos","no_muertos":"No Muertos","vampiros":"Vampiros","elfos_oscuros":"Elfos Oscuros","caos":"Caos","skaven":"Skaven","nurgle":"Nurgle","enanos_del_caos":"Enanos del Caos","goblins":"Goblins"}
DECKNAME={"humanos":"Humanos","enanos":"Enanos","elfos_silvanos":"Elfos Silvanos","orcos":"Orcos","no_muertos":"No Muertos","vampiros":"Vampiros","elfos_oscuros":"Elfos Oscuros","caos":"Caos","skaven":"Skaven","nurgle":"Nurgle","enanos_del_caos":"Enanos del Caos","goblins":"Goblins"}
EXP={"nurgle":"FP","enanos_del_caos":"FP","goblins":"FP","no_muertos":"SD","vampiros":"SD","elfos_oscuros":"SD"}
def card(role,spec,img,team=None,star=False):
    up,down,skills,ab,dw=spec[:5]
    return {'name':role,'up':up,'down':down,'skills':skills,'abilities':ab,'downed':dw,'img':img,'team':team,'star':star}
D={'teams':{},'stars':{},'moments':moments()}
for t,roles in T.items():
    cards=[]
    for role,spec in roles.items():
        for pos in tm[t][role]:
            cards.append(card(role,spec,f"Mazo de {DECKNAME[t]}|{pos}",t))
    assert len(cards)==12,t
    D['teams'][t]={'name':TEAMNAME[t],'exp':EXP.get(t,'base'),'cards':sorted(cards,key=lambda c:c['img'])}
for k,spec in S.items():
    deck={'OWA':'OWA Mazo de Jugadores Estrella','DSS':'DSS Mazo de Jugadores Estrella','CWC':'CWC Mazo Jugadores Estrella','PPG':'PPG Mazo de Jugadores Estrella'}[k]
    cards=[]
    for name,sp in spec.items():
        cards.append(card(name,sp,f"{deck}|{sm[k][name]}",sp[5],True))
    for role,poss in sm[k]['_indep'].items():
        for p in poss: cards.append(card(role+" independiente",INDEP[role],f"{deck}|{p}",None,True))
    assert len(cards)==25,(k,len(cards))
    D['stars'][k]=cards
D['penalties']=[{'name':n,'key':k,'img':f'Cartas de Sanción|{i}'} for i,(n,k) in enumerate(PEN)]
D['headlines']=[{'kind':'headline','name':n,'week':w,'imm':im,'img':f'Carta de la Revista Spike!|{6+i}'} for i,(n,w,im) in enumerate(HEAD)]
D['stadiums']=[{'name':n,'L':l,'R':r,'rule':ru,'img':f'Cartas de Estadio|{i}'} for i,(n,l,r,ru) in enumerate(STAD)]
for mo in D['moments']: mo['img']=f"Momento estelar|{mo['pos']}"
D['teamUpgrades']={t:[{'name':n,'key':k,'img':f'Mejoras de Equipo de {UD[t]}|{i}'} for i,(n,k) in enumerate(v)] for t,v in TEAM.items()}
D['staff']=[{'name':n,'key':k,'exp':e,'img':f'Mejora del cuádro técnico|{i}'} for i,(n,k,e) in enumerate(STAFF)]
json.dump(D,open('game/data_core.json','w'),ensure_ascii=False)
print('ok',len(json.dumps(D))//1024,'KB')

