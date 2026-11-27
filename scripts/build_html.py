import json,base64,os,re
G='game/'
atl=json.load(open(G+'atlas/manifest.json'))
from PIL import Image
ATL={}
for n in ['team','star','tupg','moment','spike','staff','stadium','penalty','leg']:
    p=G+f'atlas/{n}.jpg'; w,h=Image.open(p).size
    ATL[n]={'url':'data:image/jpeg;base64,'+base64.b64encode(open(p,'rb').read()).decode(),'w':w,'h':h}
D=open(G+'data_all.json',encoding='utf8').read()
js=''.join(open(G+f,encoding='utf8').read()+'\n' for f in ['engine.js','effects.js','upgrades_team.js','upgrades_team2.js','upgrades_staff.js','abilities.js','abilities_stars.js','legendary.js','upgrades_leg.js','extras.js','ai.js'])
js+='BB.LEARN_INIT='+open(G+'learn_init.json',encoding='utf8').read()+';\n'
js+=''.join(open(G+f,encoding='utf8').read()+'\n' for f in ['learn.js','net.js','rules.js'])
html=f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#14110d"><title>Blood Bowl Team Manager</title><style>:root{{--sat:env(safe-area-inset-top,0px);--sab:env(safe-area-inset-bottom,0px)}}{open(G+'ui.css',encoding='utf8').read()}</style></head><body><div id="app"></div>
<script>window.BBDATA={D};window.BBMAN={json.dumps(atl['cards'])};window.BBATL={json.dumps(ATL)};window.BBZ={open(G+'zmap.json',encoding='utf8').read()};</script>
<script>{js}</script><script>{open(G+'ui.js',encoding='utf8').read()}</script></body></html>'''
os.makedirs('dist',exist_ok=True); open('dist/blood_bowl.html','w',encoding='utf8').write(html); print(len(html)//1024,'KB')

frag=html
import re
css=open(G+'ui.css',encoding='utf8').read()
body_start=html.index('<div id="app">')
frag='<title>Blood Bowl Team Manager</title>\n<style>:root{--sat:0px;--sab:0px}'+css+'</style>\n'+html[body_start:html.rindex('</body>')]
open('dist/blood_bowl_artifact.html','w',encoding='utf8').write(frag); print('artifact',len(frag)//1024,'KB')
