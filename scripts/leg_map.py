# Mapea texto de players.txt a claves de capacidad existentes; lo no mapeado se lista como TODO.
import re,json,sys,collections
KW=[('GUARD','guard'),('DODGE','dodge'),('DUMP-OFF','dumpOff'),('SURE HANDS','safeHands'),('FRENZY','frenzy'),('JUGGERNAUT','juggernaut'),
('LONER','loner'),('HATRED','hatred'),('TRAMPLE','trample'),('PILING ON','pilingOn'),('THROW TEAM-MATE','throwTeammate'),('NERVES OF STEEL','nervesOfSteel'),
('STAND FIRM','standFirm'),('DAUNTLESS','dauntless'),('IMMOBILIZE','immobilize'),('DIRTY PLAYER','dirtyPlayer'),('FREEBOOTER','freebooter'),
('MORG \'N THORG','morgNThorg'),('FRANTIC','frenzyBoth'),('SAVAGE','savage'),('FRIGHTENING','frightening'),('POISON','poison'),('IMPOSING','imposing'),
('INTERCEPTION','interception'),('HONOURABLE MAN','honourable'),('STUNTY','stunty'),('ROT.','rot'),('ROT (','rot'),('SPREE','spree'),('DIVE','dive'),
('OVERRUN','overrun'),('BONEHEAD','bonehead'),('THICK BONES','thickBones'),('TERRIFYING SHOUT','terrifyingShout'),('PREHENSILE ARM','prehensileArm'),
('PREHENSILE TAIL','prehensileTail'),('RUGBY PLAYER','rugby'),('CAPTAIN','captain'),('STRIP BALL','stripBall'),('LONG LEGS','longLegs'),('THWACK','thwack'),
('SPRAWLING ARM','sprawlingArm'),('IMMORTAL','immortal'),('TRAINED','trained'),('BEAST TRAINER','beastTrainer'),('WIDOWS AND ORPHANS','widows'),
('HURL SNOTLING','hurlSnotling'),('JUGGERNAUT','juggernaut'),('THICK SKULL','thickSkull'),('FRAIL','frail'),('FEND','fend')]
def parse(path='legspec/players.txt'):
    rows=[]
    for l in open(path):
        p=l.rstrip('\n').split('|')
        if len(p)<7 or not p[0].isdigit(): continue
        rows.append(dict(id=int(p[0]),deck=p[1],name=p[2],up=p[3],down=p[4],skills=p[5],text=p[6]))
    return rows
if __name__=='__main__':
    rows=parse(); un=collections.Counter(); mapped=0
    for r in rows:
        t=r['text']
        keys=[k for kw,k in KW if kw in t]
        rest=t
        for kw,k in KW: rest=rest.replace(kw,'')
        rest=re.sub(r'\([^)]*\)','',rest).strip(' .')
        r['keys']=keys; r['rest']=rest
        if rest and len(rest)>6: un[r['id']]=rest
    print(len(rows),'cartas;',len(un),'con texto sin mapear')
    for i,t in un.items(): print(i,[r['name'] for r in rows if r['id']==i][0],'::',t[:110])
