import json,re,sys
sys.path.insert(0,'scripts')
from leg_map import parse,KW
C=json.load(open('leg/cards.json'))
copies={x['id']:sum(x['decks'].values()) for x in C}
deckof={x['id']:list(x['decks'])[0] for x in C}
ICON={'tackle','pass','sprint','cheat','foul','regen'}
def icons(s):
    out=[]
    for part in [p for p in s.split(',') if p.strip()]:
        alt=[a.strip() for a in part.split('/') if a.strip() in ICON|{'PHARAOH'}]
        if alt: out.append(alt if len(alt)>1 else alt[0])
    return out
def sets(sk):
    out=[]
    for grp in sk.split('/'):
        g=[i.strip() for i in grp.split(',') if i.strip() in ICON]
        if g: out.append(g)
    return out or [[]]
def num(x):
    try: return float(x) if '.' in x else int(x)
    except: return 0
def downed(t):
    m=re.search(r'Downed icons?:\s*([a-z, ]+)',t)
    if not m: return []
    return [i.strip() for i in m.group(1).split(',') if i.strip() in ICON]
TEAMDECK={'Lizard':('lagartos','Hombres Lagarto'),'Slaanesh':('slaanesh','Slaanesh'),'ElvenVeteran(normal)':('elfheim','Elfheim Eagles'),'HighElves':('altos_elfos','Altos Elfos'),'Halflings':('halflings','Halflings'),'Necro':('necro','Necromántico'),'Khemri':('khemri','Khemri'),'Underworld':('underworld','Inframundo'),'Ethereal':('etereos','Etéreos'),'Slann':('slann','Slann'),'Squigg':('squigg','Squigg'),'Khorne':('khorne','Khorne'),'Bretonnian':('bretonia','Bretonia'),'Ogre':('ogros','Ogros'),'Renegade':('renegados','Renegados'),'Norse':('norse','Norse'),'Amazon':('amazonas','Amazonas'),'Tzeentch':('tzeentch','Tzeentch'),'Kislev':('kislev','Kislev'),'Imperial':('imperio','Imperial'),'BlackOrcs':('orcos_negros','Orcos Negros')}
rows={r['id']:r for r in parse()}
# duplicados implícitos: ids de cards.json sin fila heredan la anterior
for i in sorted(copies):
    if i not in rows and i-1 in rows and 551<=i<=834 and deckof[i]==deckof[i-1]: rows[i]=dict(rows[i-1],id=i)
D={'teams':{},'stars':{},'upgrades':{},'mutations':[],'tournaments':[]}
def card(r,team,star):
    t=r['text']; keys=[k for kw,k in KW if kw in t]
    rest=t
    for kw,k in KW: rest=rest.replace(kw,'')
    rest=re.sub(r'\([^)]*\)','',rest); rest=re.sub(r'Downed icons?:[^.]*\.?','',rest); rest=re.sub(r'flavor[^.]*\.?|Downed \d','',rest,flags=re.I); rest=rest.replace('Produces Warpstone','').strip(' .0123456789')
    if len(rest)>6 and r['id'] not in (551,): keys.append('c%d'%r['id'])
    ids=icons(r['skills'])
    pharaoh=any(s=='PHARAOH' for s in ids) 
    return {'name':r['name'],'up':num(r['up']),'down':num(r['down'].split()[0]) if r['down'] else 0,'skills':sets(r['skills']),
      'abilities':keys,'downed':downed(t),'text':t,'img':f"LEG|{r['id']}",'id':r['id'],'team':team,'star':star,'pharaoh':pharaoh,'w':(int(re.search(r'Produces (?:Warpstone |W)(\d)',t).group(1)) if re.search(r'Produces (?:Warpstone |W)(\d)',t) else 0),'dW':(int(re.search(r'Downed icons?:[^.\[]*\[W(\d)\]',t).group(1)) if re.search(r'Downed icons?:[^.\[]*\[W(\d)\]',t) else 0),'copies':copies[r['id']]}
for dk,(key,name) in TEAMDECK.items():
    cs=[]
    for i,r in rows.items():
        if r['deck']==dk:
            for _ in range(copies[i]): cs.append(card(r,key,False))
    D['teams'][key]={'name':name,'exp':'LEG','cards':cs}
for lg in ['FFS','CABAL','WOA','ALL','AFI','TDC','NAF']:
    cs=[]
    for i,r in rows.items():
        if r['deck']==lg:
            for _ in range(copies[i]): cs.append(card(r,None,True))
    D['stars'][lg]=cs
for l in open('legspec/upgrades.txt'):
    p=l.rstrip('\n').split('|')
    if len(p)>=4 and p[0].isdigit(): D['upgrades'].setdefault(p[1],[]).append({'id':int(p[0]),'name':p[2],'text':p[3],'img':f'LEG|{p[0]}'})
for l in open('legspec/mutations.txt'):
    p=l.rstrip('\n').split('|')
    if len(p)>=3 and p[0].isdigit(): D['mutations'].append({'id':int(p[0]),'name':p[1],'text':p[2],'img':f'LEG|{p[0]}'})

import re as _re
def _clean(s):
    s=_re.sub(r'\(([^)]*[a-z][^)]*)\)','',s)  # notas de transcripción
    return s.strip()
def _seq(s):
    out=[]
    for t in [x.strip() for x in s.split('+') if x.strip()]:
        t=t.strip('() ')
        m=_re.fullmatch(r'(\d*)\s*([FSTUKXB])',t)
        if not m: continue
        out.append([m.group(2),int(m.group(1) or 1)])
    return out
def parse_items(s):
    s=_clean(s)
    if not s or s.lower().startswith('none'): return []
    # separar términos de nivel superior por ' + ' respetando paréntesis
    terms=[];d=0;cur=''
    for ch in s:
        if ch=='(':d+=1
        if ch==')':d-=1
        if ch=='+' and d==0: terms.append(cur);cur=''
        else: cur+=ch
    terms.append(cur)
    items=[]
    for t in terms:
        t=t.strip()
        if not t: continue
        if '/' in t:
            opts=[_seq(o) for o in t.split('/')]
            items.append({'or':opts})
        else: items+=_seq(t)
    return items

for l in open('legspec/tournaments.txt'):
    p=l.rstrip('\n').split('|')
    if len(p)>=5 and p[0].isdigit(): D['tournaments'].append({'id':int(p[0]),'name':p[1],'W':p[2],'R':p[3],'L':p[4],'img':f'LEG|{p[0]}','Wi':parse_items(p[2]),'Ri':parse_items(p[3]),'Li':parse_items(p[4]),'final':p[1]=='The Blood Bowl'})

vet=[]
for i,r in rows.items():
    if r['deck']=='ElvenVeteran(VETERAN)':
        for _ in range(copies[i]): vet.append(card(r,'elfheim',False))
D['teams']['elfheim']['veterans']=vet
json.dump(D,open('game/data_leg.json','w'),ensure_ascii=False)
for k,v in D['teams'].items(): print(k,len(v['cards']))
for k,v in D['stars'].items(): print(k,len(v))
print({k:len(v) for k,v in D['upgrades'].items()},len(D['mutations']),len(D['tournaments']))
