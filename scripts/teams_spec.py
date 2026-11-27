# role: (up, down, skills[list of alt-sets or single list], abilities[], downed[])
# skills icons: tackle, cheat, pass, sprint, foul ; downed: icons incl regen
# alt sets (Sudden Death '/'): skills = [[...],[...]]
T={
"humanos":{
 "Blitzer":(3,1,[["tackle"]],["blitzFan"],[]),
 "Ogro":(4,2,[["tackle","cheat"]],["juggernaut"],[]),
 "Línea":(1,0,[[]],["guard"],[]),
 "Receptor":(3,1,[["sprint"]],["safeHands","scoreFanIfCarrier"],[]),
 "Lanzador":(2,1,[["pass"]],["dumpOff"],[])},
"enanos":{
 "Barbaslargas":(1,0,[[]],["guard"],[]),
 "Matatrolls":(3,2,[["cheat","tackle"]],["dauntless"],[]),
 "Blitzer enano":(3,2,[["tackle"]],["stealBall"],[]),
 "Defensa enano":(3,2,[["tackle"]],["guard"],[]),
 "Corredor enano":(2,1,[["pass"]],["standFirm"],[])},
"elfos_silvanos":{
 "Línea":(1,0,[[]],["guard"],[]),
 "Bailarín guerrero":(3,1,[["tackle"]],["tackleWinFan"],[]),
 "Receptor":(2,1,[["pass","sprint","sprint"]],[],[]),
 "Lanzador":(2,1,[["pass","pass"]],[],[]),
 "Hombre árbol":(4,2,[["tackle"]],["fend"],[])},
"orcos":{
 "Lanzador":(2,1,[["pass"]],["safeHands"],[]),
 "Línea":(1,0,[[]],["guard"],[]),
 "Blitzer":(3,1,[["tackle","cheat"]],[],[]),
 "Defensa orco negro":(3,1,[["tackle"]],["frenzy"],[]),
 "El troll":(4,2,[["tackle","cheat"]],["pilingOn"],[])},
"no_muertos":{
 "Tumulario":(3,1,[["tackle"]],["stealBall"],["regen","cheat","cheat"]),
 "Necrófago":(3,0,[["pass","sprint"]],["dodgeCarrier"],["cheat"]),
 "Esqueleto":(1,0,[[]],["guard"],["regen"]),
 "Zombi":(2,1,[["tackle"]],[],["regen"]),
 "Momia":(4,2,[["tackle","tackle"]],["dirtyPlayer"],["regen","tackle"])},
"vampiros":{
 "Línea siervo":(1,0,[[]],["guard"],[]),
 "Bloqueador siervo":(2,1,[["cheat"]],["guard"],[]),
 "Lanzador siervo":(2,1,[["pass"]],["safeHands"],[]),
 "Vampiro":(3,1,[["tackle","pass"]],["bloodthirst","alwaysHungry"],["regen"])},
"elfos_oscuros":{
 "Línea":(1,0,[[]],["guard"],[]),
 "Bruja":(3,1,[["tackle","cheat"],["tackle"]],["frenzy"],["cheat"]),
 "Corredor":(2,1,[["pass"],["sprint"]],["dumpOff"],["sprint"]),
 "Blitzer":(3,1,[["cheat","tackle"]],[],["pass"]),
 "Asesino":(2,1,[["tackle"],["sprint"]],["dauntless"],["pass"])},
"caos":{
 "Hombre bestia":(3,1,[["cheat","tackle"]],["tackleWinCheat"],[]),
 "Línea del Caos":(1,0,[[]],["guard"],[]),
 "Lanzador hombre bestia":(2,1,[["pass"]],["dodge"],[]),
 "Minotauro":(4,2,[["tackle","cheat","sprint"]],["minotaurRetaliate"],[]),
 "Guerrero del Caos":(3,1,[["tackle","cheat"]],["dirtyPlayer"],[])},
"skaven":{
 "Lanzador skaven":(2,0,[["cheat","pass"]],[],[]),
 "Rata ogro":(4,2,[["cheat","tackle"]],["ratOgreLook"],[]),
 "Corredor de alcantarillas":(2,0,[["pass","pass","sprint"]],["dodge"],[]),
 "Línea skaven":(1,0,[[]],["guard"],[]),
 "Blitzer skaven":(3,1,[["cheat","tackle","sprint"]],[],[])},
"nurgle":{
 "Pestigor":(2,1,[["pass"]],["spreadDisease"],["regen"]),
 "Aferrador putrefacto":(2,1,[["tackle","cheat"]],["rotOfNurgle"],[]),
 "Línea putrefacto":(1,0,[[]],["guard"],[]),
 "Bestia de Nurgle":(4,2,[["tackle"]],["immobilize"],[]),
 "Guerrero de Nurgle":(3,1,[["tackle"]],["spreadDisease"],["regen"])},
"enanos_del_caos":{
 "Línea hobgoblin":(1,0,[[]],["guard"],[]),
 "Lanzador hobgoblin":(2,1,[["pass"]],["dumpOff"],["foul"]),
 "Corredor hobgoblin":(2,1,[["sprint","cheat"]],["dodge","fend"],["foul"]),
 "Defensa enano del Caos":(3,2,[["tackle"]],["hardHead"],["cheat"]),
 "Centauro enano del Caos":(3,1,[["tackle","cheat"]],["trample"],["sprint"]),
 "Minotauro poderoso":(4,2,[["tackle"]],["loner"],["cheat"])},
"goblins":{
 "Fanático":(1,0,[["tackle","cheat","foul"]],["frenzyBoth"],[]),
 "Troll":(4,2,[["tackle"]],["throwTeammate"],[]),
 "Chiflado":(2,0,[["tackle","cheat","foul"]],["dauntless"],[]),
 "Saltarín":(1,0,[["sprint","cheat","foul"]],["guard"],["regen"]),
 "Bombardero":(2,1,[["tackle","cheat","foul"]],["bomber"],[]),
 "Goblin":(1,0,[[]],["surge"],[]),
 "Corredor goblin":(1,0,[["pass"]],["sneak"],[])}
}
