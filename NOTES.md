# Blood Bowl Team Manager (ES, Edge) — digitalización — NOTAS DE TRABAJO

Dir: /tmp/claude-0/-home-claude/89581cb9-5726-51a9-ad2d-de8b52296bcd/scratchpad
Scripts: scripts/ (x7z.py extrae .7z con libarchive via ctypes; catalog.py; crop.py; ocr.py)
Datos: catalog.json (471 cartas: deck,pos,cid,idx,local,nw,nh,file,ocr), cards/ (300px), sheets/ (4 cartas por imagen), full/ (png grises resolución completa por índice de catálogo)
Extraídos: x_imgur (hojas 10x7 de cartas), x_steam, x_ench (fichas encantadas/contrato)

## Material
- JSON TTS: 471 cartas (sin texto, solo imagen), 12 equipos x 12 jugadores (Humanos, Enanos, Elfos Silvanos, No Muertos, Vampiros, Elfos Oscuros, Caos, Orcos, Skaven, Nurgle, Enanos del Caos, Goblins), 4 mazos Jugadores Estrella (OWA, DSS, CWC, PPG; 25 c/u), 47 Momentos estelares (highlights), 22 Revista Spike!, 56 Mejoras del cuadro técnico, 10 Estadio, 20 Sanción, 12 mazos Mejoras de equipo (6 c/u; en JSON Caos y Nurgle aparte), tokens: trampa (30 básicas + 38 con faltas), contrato (15), balón encantado (12), sangre/enfermedad, dados d10, árbitro.
- Los .obj (5) son mallas de fichas/modelos (no revisados aún).
- Layout carta jugador (crop 300x465): estrella poder en pie arriba-izq, poder derribado abajo-izq, iconos de habilidad en franja y~205-265 x~130-300 (táctil: explosión; trampa: calavera; pase; sprint), texto habilidad en pergamino x50-300,y250-400. Texto en español, OCR spa (psm 11) legible pero ruidoso.
- Mazos aparecen en orden invertido de idx en la hoja; usar catalog.json.

## Reglas (resumen de reglamento FFG/Edge; fuente: fgbradleys.com BloodBowlTeamManagerRules.pdf + FAQ)
5 rondas (2 jug: 4 rondas, 4 momentos con 2 + torneo). Gana más aficionados (marcador 00-99, mín 00).
Setup: mazo Momentos barajado; cada entrenador: 12 jugadores + 5 mejoras de equipo de su equipo; Jugadores Estrella OWA/CWC barajados; Mejoras de cuadro técnico barajadas (FAQ: devolver algunas a la caja salvo variante No Salary Cap); Revista Spike!: carta Blood Bowl abajo + 2 torneos al azar + 2 titulares al azar de los restantes; ficha moneda al más joven.
Ronda: Mantenimiento (reactivar cartas; robar hasta 6; el primero devuelve trampas al pozo; revela Spike! (torneo/titular); roll highlights: 1 momento por entrenador en fila; balón en cada momento y torneo a mitad de campo) → Enfrentamientos (por turnos en sentido horario; cada turno: comprometer 1 jugador de mano o pasar; resolver "al jugarse", luego habilidades izq→der (trampa obligatoria, pase/sprint/placaje opcionales); luego opcionalmente 1 acción de enfrentamiento agotando mejora; pasar es definitivo en la fase y permite descartar cartas; fin cuando todos pasan) → Marcador.
Momento: dos zonas de equipo (izq/der) + premio central; máx 2 entrenadores, no 2 zonas propias. Torneo: sin límite, una zona por entrenador, premios por puesto (ganador, subcampeón, "¡PIERDES!").
Habilidades: Trampa: 1 ficha trampa boca abajo por icono. Pase: balón a mitad de campo → lo coge; rival lo tiene → vuelve a mitad; compañero → puedes mantener o mover a este jugador. Sprint: robar 1 por icono y descartar 1. Placaje: por icono contra rival en el mismo enfrentamiento; comparar poder estelar: mayor → 2 dados elige; igual → 1 dado; menor → 2 dados y elige el rival. Resultados: Objetivo derribado (de pie→derribado, derribado→herido) / Fallo / Placador derribado.
Estados: de pie (poder de pie), derribado (girar 90°, poder derribado, pierde habilidades; suelta balón), herido (al descarte, descarta fichas; vuelve al barajar descarte).
Marcador: por enfrentamiento (de más cercano al mazo de momentos hacia fuera, torneos al final): voltear fichas trampa; expulsiones primero (jugador fuera, balón cae); bandera = +1 aficionado; fichas poder estelar se aplican luego; habilidades de fase marcador; suma poder (de pie+derribado+fichas +2 equipo con balón); mayor gana; empate con balón a mitad de campo: momento = sin premio central; torneo: decide el primero; premios (aficionados, jugador estrella: roba N del mazo OWA/CWC, elige 1, resto al fondo; mejoras igual); pila de mejoras se revela: cuadro técnico, equipo, estrella freebooter (sustituye carta del mazo/descarte y baraja), otras estrellas encima del mazo; la moneda pasa a la izquierda.
Fin: tras las rondas, habilidades de fin de partida; más aficionados gana; desempate por más mejoras; luego suspensión (pierden aficionados); si sigue, nadie gana.
FAQ clave: ver respuesta WebFetch (Rigorous Training errata, Guard no a sí mismo, Piling On no re-target, etc.).
Preferencia usuario: reglas exactas del libro; ambigüedad → filosofía de diseño; NO publicar artefacto hasta que lo diga; iPhone 14 Pro como objetivo; seguir sin esperar y reprogramarme.

## Estado / siguiente
1. [hecho] extracción, catálogo, OCR bruto.
2. [pendiente] estructurar datos de cartas (stats por jugador: poder pie/derribado, iconos habilidades, habilidades nombradas); revisar visualmente sheets/ para iconos y números.
3. [pendiente] momentos (47): zonas izq/der con iconos (bandera=fan, estrella, etc.) y premios; Spike! (22), Mejoras cuadro (56), mejoras equipo, estrellas (100), sanción (20), estadio (10).
4. [pendiente] fichas trampa: valores (expulsión, bandera, poder estelar) — ver imágenes de tokens.
5. [pendiente] motor + IA + UI móvil (HTML autocontenido con atlas webp de cartas). No publicar.

## Datos de cartas verificados visualmente (formato: nombre pie/derribado | iconos | habilidad)
Iconos: explosión=Placaje, calavera=Trampa(cheating), flecha amarilla=Sprint(inferido), balón/círculo amarillo=Pase(inferido; confirmar con Spike!/estrellas). "Fase de Marcador: Obtienes <icono>" = bandera/aficionado (confirmar).
HUMANOS (12): Blitzer x3 3/1 [placaje] Respuesta: obtiene 1 aficionado(?) si placa con éxito; Ogro x1 4/2 [placaje,trampa] Juggernaut; Línea x4 1/0 Defensa; Receptor x2 3/1 [sprint] Manos seguras + Fase Marcador: obtiene aficionado(?) si es portador; Lanzador x2 2/1 [pase] Pase precipitado (Dump-Off).
ORCOS (parcial, hoja 0): Lanzador 2/1 [pase] Manos seguras; Línea 1/0 Defensa; Blitzer 3/1 [placaje,trampa] (sin texto); Defensa orco negro 3/1 [placaje] Furia (Frenzy +1 poder al placar). Faltan hojas 01,02 de orcos.
Método: ver sheets/<deck>_NN.jpg (4 cartas c/u, orden pos); cada equipo = 3 hojas.
Progreso lectura: Humanos OK; Orcos 1/3. Resto pendiente (10 equipos, 4 mazos estrella, momentos, spike, cuadro técnico, mejoras equipo, sanción, estadio, fichas).
ORCOS (12, completo): Lanzador x2 2/1 [pase] Manos seguras; Línea x4 1/0 Defensa; Blitzer x3 3/1 [placaje,trampa] sin texto; Defensa orco negro x2 3/1 [placaje] Furia(Frenzy); El troll x1 4/2 [placaje,trampa] Aplastar (cada vez que saques el resultado de 2 símbolos placaje(?) en un intento de placaje, puede intentar otro placaje contra otro rival distinto = Piling On).
ENANOS (12, completo): Barbaslargas x4 1/0 Defensa; Matatrolls x2 3/2 [trampa,placaje] Agallas (Dauntless: si objetivo con más poder, lanza 1 solo dado); Blitzer enano x2 3/2 [placaje] Robar balón (en lugar de aplicar resultado, balón a mitad de campo); Defensa enano x2 3/2 [placaje] Defensa; Corredor enano x2 2/1 [pase] Mantenerse firme (portador no puede ser placado).
Progreso lectura: Humanos, Orcos, Enanos OK.
ELFOS SILVANOS (12, completo): Línea x4 1/0 Defensa; Bailarín guerrero x3 3/1 [placaje] Respuesta: obtiene <icono pequeño, parece ESTRELLA-de-poder/aficionado? confirmar> si placa con éxito; Receptor x2 2/1 [pase,sprint,sprint] sin texto; Lanzador x2 2/1 [pase,pase] sin texto; Hombre árbol x1 4/2 [placaje] Zafarse (Fend: si rival placa con éxito a este, puedes poner de pie a otro derribado tuyo en el enfrentamiento).
NOTA: Humanos Blitzer/Receptor "obtienes <icono>" también por confirmar (probable ficha/bandera). Mirar cartas de Momentos/Spike para leyenda de iconos.
Progreso lectura: Humanos, Orcos, Enanos, Elfos Silvanos OK. Siguiente: no muertos, vampiros, elfos oscuros, caos, skaven, nurgle, enanos del caos, goblins (3 hojas c/u).

## REGLAS DE EXPANSIONES (fuente rulespal: Foul Play + Sudden Death) — el mod incluye ambas (+ Estadios, Sanciones, Contratos, Balones encantados, Nurgle/Enfermedad, Sangre, Árbitro corrupto)
- Icono "obtienes <icono>" en textos = AFICIONADO (fan). Icono explosión = placaje, calavera = trampa, círculo amarillo = pase, flecha = sprint.
- HABILIDADES DE DERRIBADO: iconos en el borde izquierdo de la carta, encima del poder derribado (abajo-izq). Se resuelven INMEDIATAMENTE al derribarse el jugador (interrumpen turno activo; luego se reanudan habilidades de pie restantes de la carta jugada). Si dos entrenadores derribados a la vez, primero el activo. Orden: izquierda→derecha con la carta girada = de ABAJO a ARRIBA del borde izquierdo (primero el icono más cercano a la estrella). Trampa obligatoria; pase, sprint, placaje, regeneración, (foul) opcionales. Placaje derribado usa poder derribado. Derribado sigue perdiendo habilidades impresas (texto).
- REGENERACIÓN (icono huesos cruzados, solo habilidad de derribado): lanza 2 dados, elige 1; resultado "huesos cruzados" = jugador vuelve a ponerse de pie; otros nada. Si se pone de pie, habilidades de derribado posteriores no se usan y las de pie se ignoran (esa carta).
- FOUL (Foul Play, "hacer falta"): elige un rival con jugador en el enfrentamiento; carta al azar de su mano, la miras en secreto; devuélvela o descártala (si la descartas el rival roba 1 de su mazo). Sin rivales en el enfrentamiento: no se puede.
- Sudden Death: habilidades "o" (barra /): al comprometer eliges un conjunto; los demás no existen mientras esté en juego; si incluye trampa, debes asignarla.
- Fichas trampa Foul Play: 4 con icono Sanción, valores 1 (x2), 2 (x1), 3 (x1) (+ base: silbato=expulsión, bandera=aficionado, valores de poder). Sanciones: por cada icono Sanción robar carta de Sanción boca abajo; al final de "Revelar pila de mejoras" se voltean y resuelven en orden; permanecen boca arriba hasta que se indique descartarlas. Si te hacen perder un tipo de premio que no tienes, se ignora. Torneo "Goblin Tribal Leeg": su "¡PIERDES!" da sanción.
- Enfermedad (PPG/Nurgle): "Propagar enfermedad" pone fichas a mitad de campo; jugadores comprometidos/movidos a ese enfrentamiento reciben todas; cada ficha -1 poder de pie y derribado (mín 0); vuelven al suministro al "Limpiar campo". Suministro limitado (6).
- Árbitro corrupto (opcional): en "Preparar saque" el primero lo pone en mitad de campo de cualquier enfrentamiento; cada jugador comprometido allí recibe 1 ficha trampa boca arriba (sin efecto salvo al revelar); luego el árbitro se mueve tantas casillas como poder de pie impreso del jugador comprometido, hacia el mazo Spike!, saltando al enfrentamiento más lejano si se pasa. Al inicio de Marcador: el equipo allí sin ningún jugador con ficha boca arriba recibe 1 sanción; luego se quitan esas fichas. (2 jug: lo coloca tras quitar los 2 momentos sobrantes.)
- Estadios (10): 1 por entrenador (3-5 jug) o 4 (2 jug); línea entre mazo Spike! y mazo Momentos; cada Momento se coloca sobre un estadio (1 por estadio; premios de zona del estadio se suman al premio de zona). Efectos toda la partida: habilidad prohibida (sanción cada vez que se usa; si es trampa, trampa opcional ahí), límite de jugadores (casco: sanción por cada jugador que supere ese nº en una zona), rango de poder estelar impreso (sanción si fuera de mín/máx).
- Contratos (SD): 15 fichas (2:x6,3:x4,4:x3,5:x2); al cobrar icono "Contrato Cabalvisión" roba 1 al azar por icono, boca abajo; al fin de partida tras habilidades de fin de partida revela y suma aficionados; no son mejoras; si el suministro vacío, premio de reemplazo (ver carta). 
- Balones encantados (SD, opcional): 12 fichas, sustituyen fichas de balón; un balón boca arriba al azar en cada Momento/Torneo; suma poder al equipo del portador, aficionados al portador en Marcador; habilidad: al convertirse en portador puede usar el icono inmediatamente (trampa obligatoria).
- Sangre (Black Fangs): +1 poder de pie y derribado por ficha; se retiran al limpiar el campo; máx 6.
- Fichas de equipo: solo identifican Jugadores Estrella ajenos a la raza del equipo.
- Facciones/uniones: OWA, CWC (base), DSS (Sudden Death: Elfos Oscuros, No Muertos, Vampiros), PPG (Foul Play: Nurgle, Skaven?? NO — ver nota), mazos: PPG = Nurgle, Enanos del Caos(?), Goblins (según JSON: Nurgle, Enanos del Caos, Goblins). Base: Humanos, Enanos, Elfos Silvanos (OWA), Caos, Orcos, Skaven (CWC).
- 2 jugadores: 4 momentos en fila, quitar 2, +torneo, 4 rondas (base); SD: baraja todos los torneos y 5 rondas.

## Datos de cartas
NO MUERTOS (12, completo): Tumulario x2 3/1 [placaje] Robar balón; derribado: regen,trampa,trampa. Necrófago x3 3/0 [pase,sprint] Esquivar (Dodge) mientras es portador; derribado: pase. Esqueleto x4 1/0 Defensa; derribado: regen. Zombi x2 2/1 [placaje] sin texto; derribado: regen. Momia x1 4/2 [placaje,placaje] Jugar sucio (si hiere a un rival, +1 aficionado); derribado: regen,placaje. (Orden derribado inferido: bottom→top.)
VAMPIROS (12, completo): Línea siervo x4 1/0 Defensa; Bloqueador siervo x2 2/1 [trampa] Defensa; Lanzador siervo x2 2/1 [pase] Manos seguras; Vampiro x4 3/1 [placaje,pase] Sed de sangre (cada vez que placa e hiere a otro, asígnale 1 ficha de Sangre) + Siempre hambriento (al elegir objetivo de placaje puede elegir a 1 jugador aliado de este enfrentamiento en vez de rival); derribado: regen.
Progreso lectura: Humanos, Orcos, Enanos, Elfos Silvanos, No Muertos, Vampiros OK. Siguiente: mazo_de_elfos_oscuros_00..02, caos, skaven, nurgle, enanos del caos, goblins; luego estrellas (cwc/dss/owa/ppg), momentos, spike, cuadro técnico, mejoras equipo, sanción, estadio, fichas.
NOTA: revisar si Necrófago downed icon es pase (círculo) — verificado en imagen: círculo amarillo bajo la estrella.
ELFOS OSCUROS (12, completo; iconos "/" = o): Línea x4 1/0 Defensa; Bruja x2 3/1 [placaje,trampa]/[placaje] Furia(+1 poder al placar); downed: trampa; Corredor x2 2/1 [pase]/[sprint] Pase precipitado; downed: sprint; Blitzer x2 3/1 [trampa,placaje] sin texto; downed: pase; Asesino x2 2/1 [placaje]/[sprint] Agallas; downed: pase.
CAOS (12, completo): Hombre bestia x3 3/1 [trampa,placaje] Respuesta: obtiene <ficha trampa(icono calavera pequeño)> si placa con éxito; Línea del Caos x4 1/0 Defensa; Lanzador hombre bestia x2 2/1 [pase] Esquivar (Dodge, siempre: durante un intento de placaje contra él puede obligar al rival a relanzar todos los dados una vez); Minotauro x1 4/2 [placaje,trampa,sprint] Respuesta: si pasa a derribado tras un intento de placaje, puede intentar placar al que lo placó (usa su poder de pie); Guerrero del Caos x2 3/1 [placaje,trampa] Jugar sucio (+1 aficionado si hiere).
Progreso lectura: + Elfos Oscuros, Caos. Siguiente: skaven, nurgle, enanos del caos, goblins; luego estrellas...

## >>> REGLAMENTO OFICIAL RECIBIDO (PDF del usuario, inglés, 20 pp.) => rules.txt en este directorio es la AUTORIDAD (sustituye resúmenes web). Correcciones/precisiones clave:
- EMPATE en Marcador: gana el equipo con el portador del balón. Empate en momento con balón a mitad de campo: empate (sin pago central ni ganador/perdedor). Empate en torneo con balón a mitad: el primer entrenador decide qué equipo tiene mayor poder.
- Torneo: ganador = mayor poder; subcampeón = segundo; resto con ≥1 jugador = "LOSE!". En torneos, ganador y subcampeón cuentan como ganadores; los "LOSE!" como perdedores. Solo ante sí mismo = ganador. Hay que comprometer ≥1 jugador para ser ganador/perdedor. 2 jug: sin subcampeón; solo en torneo cobra ganador + perdedor (no subcampeón).
- Si solo un equipo tiene jugadores en un momento: cobra TODOS los premios de la carta (zonas + central).
- Momento: 2 zonas (izq/der); un entrenador solo en una zona de un mismo momento; máx 2 entrenadores por momento; zona vacía puede ser ocupada por otro.
- Poder estelar total: de pie (poder de pie), derribados (poder derribado), fichas trampa de poder, +2 balón para el equipo del portador. El balón no afecta al poder salvo habilidad.
- Fichas trampa: orden al revelar: 1) Expulsión (silbato): jugador al descarte, descarta sus otras fichas sin resolver, suelta balón; 2) Frenesí de aficionados (bandera): +1 aficionado por bandera; 3) Poder estelar acumulable.
- Fichas trampa descartadas vuelven al pozo solo en el siguiente Mantenimiento. Pozo base: 30 fichas (cantidades/valores en imagen: pendiente de leer de las fichas).
- Mantenimiento: 1 refrescar; 2 robar hasta 6 (si mazo vacío, barajar descarte); 3 restock pozo; 4 revelar Spike! (titular: leer; efectos inmediatos vs "Esta semana"); 5 "roll the highlights": tantos momentos como entrenadores; 6 preparar saque: balón en cada momento y torneo.
- Turno: comprometer 1 jugador (o pasar, definitivo, puede descartar cartas) → "Al jugarse" → habilidades izq→der; luego 1 acción de enfrentamiento opcional (agotar mejora; girar 90°). Cada habilidad se resuelve completa antes de la siguiente. Moved ≠ committed (no usa habilidades).
- Marcador: por momento desde el más cercano al mazo de momentos; torneos al final: a) revelar fichas; b) habilidades fase marcador por orden de turno (moneda); c) ganador; d) pagos; e) limpiar campo (jugadores al descarte; momento a la caja). Luego pila de mejoras (orden: cuadro técnico, equipo, estrellas freebooter, otras estrellas encima del mazo). Pasar moneda a la izquierda.
- Pagos: aficionados inmediatos; cartas a pila de mejoras boca abajo. Estrella: robar 1 por icono del mazo de su unión (OWA/CWC), mirar todas, drafta 1, resto al fondo en cualquier orden. Mejoras equipo/cuadro: igual (robar N, quedarse 1, resto al fondo).
- Fin: tras 5 rondas, habilidades "Fin de partida"; más aficionados gana; desempate por nº de mejoras (estrellas+equipo+cuadro técnico ganadas en toda la temporada); si persiste, los empatados son suspendidos (pierden todos sus aficionados) y gana el restante con más; si todos empatados: nadie gana. Aficionados mín 00.
- Habilidades nombradas (exacto): Dauntless/Agallas; Dirty Player/Jugar sucio (si hiere a rival, gana fan); Dodge/Esquivar (en un intento de placaje contra él, puede obligar a relanzar TODOS los dados); Dump-Off/Pase precipitado (si fuese a ser portador o soltara el balón, puede mover el balón a amigo del enfrentamiento); Fend/Zafarse (si un rival placa con éxito a este, pone de pie a otro derribado tuyo del enfrentamiento); Freebooter (al revelar desde pila: puede quitar 1 jugador del mazo o descarte y devolver a la caja; añade freebooter y baraja nuevo mazo; todos los freebooters antes que otras estrellas; solo en el turno en que se drafta); Frenzy/Furia (+1 poder durante su intento de placaje); Guard/Defensa (cuando rival placa con éxito a uno de tus jugadores, puedes aplicar el resultado de dados a este; tras tirar, antes de aplicar); Juggernaut (rivales no pueden usar Guard cuando él placa); Nerves of Steel (+1 poder siendo portador); Piling On/Aplastar (cada vez que sacas [símbolo] en su intento de placaje puede intentar otro placaje contra otro rival distinto); Stand Firm/Mantenerse firme (portador no puede ser placado); Strip Ball/Robar balón (en lugar de usar [resultado Target Down], puede poner balón a mitad de campo); Sure Hands/Manos seguras (portador derribado no suelta balón); Throw Team-Mate (al jugarse, puedes mover uno de tus jugadores a otro enfrentamiento; si era portador, balón a cualquiera de tus jugadores aquí).
  *Nota Defensa(Guard): el texto español dice "puedes aplicarle el resultado de los dados a este jugador en su lugar".
- Morg 'N Thorg: carta OWA y CWC; no dos copias en el mismo enfrentamiento.
- Variantes: Temporada abreviada (4 semanas): 1 torneo + 2 titulares; cada entrenador roba 4 estrellas y se queda 2, 1 mejora de equipo, 3 de cuadro y se queda 1; revela pila. Extendida (6): 2 torneos + 3 titulares. Limitación de calendario: nº momentos = nº entrenadores en total (con torneo, uno menos).
- 2 jugadores: devolver titulares a la caja; Spike! = 3 torneos barajados + Blood Bowl abajo => 4 rondas; revelar 4 momentos; cuando 2 tienen ≥1 jugador comprometido, devolver los otros 2.
- Primer entrenador: el más joven con la moneda.
- Pendiente de imagen: iconos de dados de placaje (caras), cantidades de fichas trampa.
SKAVEN (12, completo; sin habilidades de derribado): Lanzador skaven x2 2/0 [trampa,pase] sin texto; Rata ogro x1 4/2 [trampa,placaje] Respuesta: si placa con éxito a un rival, puedes mirar 1 ficha de Trampa sobre la carta de ESE jugador (rival), dejarla o descartarla; si la descartas, robas una nueva del pozo y se la asignas a este jugador (el rival); Corredor de alcantarillas x3 2/0 [pase,pase,sprint] Esquivar; Línea skaven x4 1/0 Defensa; Blitzer skaven x2 3/1 [trampa,placaje,sprint] sin texto.
 (Rata ogro: "puedes mirar 1 ficha que esté sobre la carta de este jugador"= el placado; REVISAR texto: dice "sobre la carta de este jugador" ambiguo; implementar como: la ficha sobre el jugador placado.)
NURGLE (12, completo; PPG): Pestigor x2 2/1 [pase] Propagar enfermedad (al ser jugado, coloca 1 ficha de Enfermedad en el centro del campo = a mitad de campo del enfrentamiento); derribado: regen; Aferrador putrefacto x2 2/1 [placaje,trampa] Podredumbre de Nurgle (cuando lesiona con éxito a otro jugador, busca 1 Línea putrefacto en tu mazo de Equipo y pila de descartes y asígnalo a este enfrentamiento; luego baraja mazo+descarte) — sin derribado; Línea putrefacto x4 1/0 Defensa; Bestia de Nurgle x1 4/2 [placaje] Inmovilizar (jugadores en este enfrentamiento no pueden usar la habilidad PASE); Guerrero de Nurgle x3 3/1 [placaje] Propagar enfermedad; derribado: regen.
 NOTA: "Propagar enfermedad" se pone "en el centro del campo" = a mitad de campo del enfrentamiento donde se juega; todos los jugadores comprometidos/movidos allí reciben los tokens. (Foul Play)
Progreso: 12 equipos leídos 10/12 -> faltan Enanos del Caos y Goblins (hojas mazo_de_enanos_del_caos_00-02, mazo_de_goblins_00-02).
ICONO NUEVO: puño/guantelete amarillo = FALTA (Foul, Foul Play): ver regla Foul arriba. (Bombardero/Fanático/Chiflado/Saltarín de Goblins y Lanzador/Corredor hobgoblin en habilidades de derribado).
ENANOS DEL CAOS (12, completo): Línea hobgoblin x4 1/0 Defensa; Lanzador hobgoblin x2 2/1 [pase] Pase precipitado; derribado: falta; Corredor hobgoblin x1 2/1 [sprint,trampa] Esquivar (relanzar todos los dados) + Zafarse; derribado: falta; Defensa enano del Caos x2 3/2 [placaje] Cabeza dura (cuando rival placa con éxito a este jugador, lanza 2 dados; si obtienes dos [resultado "tackle icon" x2 = dos Target Down?] este no queda derribado y en vez de eso el rival queda derribado) derribado: pase; Centauro enano del Caos x2 3/1 [placaje,trampa] Pisotear (tras placar con éxito a un rival, puede intentar placar de nuevo inmediatamente al mismo; ambos usan poder DERRIBADO); derribado: sprint; Minotauro poderoso x1 4/2 [placaje] Solitario (+1 poder mientras sea el único de tus jugadores en este enfrentamiento); derribado: pase.
 (Cabeza dura: símbolo de "dos [icono dado]" = pendiente identificar cara de dado; probable "Tackler Down" x2? Revisar cuando se lean los dados.)
GOBLINS (12, completo): Fanático x1 1/0 [placaje,trampa,falta] Frenesí (al intentar placar, sea cual sea la diferencia de poder, lanza 2 dados y aplica AMBOS resultados; si ambos fueran a lesionar a un jugador de pie, ignora cualquier capacidad que ocurra cuando el jugador quede derribado); Troll x2 4/2 [placaje] Lanzar compañero de equipo (al jugarse, mover a uno de tus jugadores a otro enfrentamiento; si era portador, el balón a cualquiera de tus jugadores del enfrentamiento original); Chiflado x1 2/0 [placaje,trampa,falta] Agallas; Saltarín x1 1/0 [sprint,trampa,falta] Defensa; derribado: regen; Bombardero x1 2/1 [placaje,trampa,falta] Respuesta: tras placar con éxito a un rival, lanza 1 dado por cada jugador de pie en este enfrentamiento; por cada resultado [X=cara 'Tackler Down'?(icono X)] ese jugador queda derribado; Goblin x3 1/0 sin icono, Oleada (al jugarse, revela 1ª carta de tu mazo de Equipo; si su poder de pie ≤2, asígnala a este enfrentamiento y resuelve sus habilidades inmediatamente; si no, descarta la revelada y este jugador obtiene 1 ficha trampa); Corredor goblin x3 1/0 [pase] Escabullirse (durante un placaje contra este jugador, su poder = poder del placador).
Progreso: 12/12 equipos leídos. Siguiente: mazos estrella (cwc, dss, owa, ppg: 7 hojas cada uno), momentos (12), spike (6), cuadro técnico (14), mejoras de equipo (12 mazos x2 hojas), sanción (5), estadio (3), fichas/dados.

## JUGADORES ESTRELLA OWA (25, completo; sheets owa_mazo_de_jugadores_estrella_00-06). Formato: nombre (afiliación) pie/derribado [habilidades izq→der] texto. "Independiente"=FREEBOOTER (texto: tras elegir este jugador, devuelve 1 jugador de tu plantilla a la caja; luego baraja tu plantilla para crear nuevo mazo de Equipo). Habilidades de derribado: ninguna en OWA.
Libres/independientes (carta gris, logo cráneo): Línea independiente x2 3/2 [] Defensa + Independiente; Corredor independiente x2 3/1 [pase,sprint] Esquivar + Independiente; Lanzador independiente x2 2/1 [pase,pase] Manos seguras + Independiente; Blitzer independiente x2 3/1 [placaje,trampa] Furia + Independiente.
Neutrales (NO freebooter): Slab 3/1 [placaje] Defensa + Zafarse (Fend se resuelve automáticamente al usar Guard — FAQ); Morg 'N' Thorg 5/2 [trampa,placaje,pase] sin texto (carta en OWA y CWC; no dos copias en el mismo enfrentamiento).
Con equipo: Melenaespinada (Elfos Silv.) 3/1 [pase,placaje,trampa] Respuesta: si pasa a ser el portador, puedes mirar 1 ficha de Trampas sobre cualquier jugador rival de este enfrentamiento; dejarla o descartarla; si la descartas, roba una nueva del pozo y asígnasela a ese jugador.
Marcus Siebermann (Humanos) 3/1 [pase,pase,sprint] Fase de Marcador: si es portador, puedes mover 1 ficha de Trampas revelada desde cualquier jugador de este enfrentamiento a este jugador.
Griff Oberwald (Humanos) 4/1 [pase,pase,sprint] Nervios de acero.
Barik Tirolargo (Enanos) 3/2 [pase] Manos seguras + Respuesta: después de que un jugador rival use el icono PASE en este enfrentamiento, pon de pie uno de tus otros jugadores derribados presentes.
Raizprofunda Brazofuerte (Elfos Silv.) 5/3 [placaje] Defensa.
Skuff Barbablanca (Enanos) 3/2 [placaje,pase] Mantenerse firme.
Apisonadora (Enanos) 5/0 [placaje,placaje,placaje,trampa] Respuesta: asigna 1 ficha de Trampas a este jugador después de que plaque con éxito a un rival.
Eldril Sidewinder (Elfos Silv.) 3/1 [pase,pase] Nervios de acero + Manos seguras.
Grim Mandíbula de Hierro (Enanos) 4/2 [placaje,trampa] Robar balón.
Cornelius Krieg (Humanos) 3/1 [placaje,trampa] Defensa + Respuesta: si este jugador pasa a estar derribado, asígnale 1 ficha de Trampas.
Aurora Hojaplateada (Elfos Silv.) 4/1 [placaje,trampa,sprint] sin texto.
Puntiagudo McPunta (Enanos) 3/2 [trampa,sprint] Al ser jugada: mueve a este jugador cualquier número de fichas de Trampas desde cualquier número de jugadores rivales y/o de tu mismo equipo que estén en este enfrentamiento.
Jordell Brisafresca (Elfos Silv.) 3/1 [pase,pase,sprint,sprint] Fase de Marcador: obtienes 2 aficionados si es el portador.
Long Bomb Silver (Humanos) 3/1 [trampa,pase] Pase precipitado (Dump-Off).
Zug el Poderoso (Humanos) 5/1 [placaje] Juggernaut.
(25 = 8 independientes + 2 neutrales + 15 con equipo.)
Pendiente: dss_ (25), cwc_ (25), ppg_ (25) hojas 00-06.

## JUGADORES ESTRELLA DSS (25, completo; Sudden Death). Notación: "A/B" = conjuntos o (elige uno al comprometer). "dw:" = habilidades de derribado en orden de resolución (abajo→arriba del borde izq.). Independientes (freebooter, "Indep."): Lanzador x2 2/1 [pase,pase] Manos seguras; Línea x2 3/2 [] Defensa; Blitzer x2 3/1 [placaje,trampa] Furia; Corredor x2 3/1 [pase,sprint] Esquivar (iguales que OWA).
Morg 'N' Thorg (versión DSS) 5/2 [trampa,placaje] sin texto; dw: sprint. (neutral)
Cártilago (gris, sin Independiente => neutral) 3/1 [placaje]/[sprint] Fase de Marcador: si ganas por 5 o más de poder estelar en un enfrentamiento en el que está este jugador, obtienes 2 aficionados; dw: sprint/placaje (alternativa; leer mal posible).
Wilhelm Chaney (Vampiros) 3/1 [sprint]/[placaje]/[pase] Respuesta: cada vez que un jugador hiera a otro con un placaje con éxito en este enfrentamiento, asigna 1 ficha de Trampas al jugador que hizo el placaje; dw: trampa.
Lucius Blackheart (E.Oscuros) 3/1 [pase,trampa]/[pase] Respuesta: obtienes 1 aficionado cada vez que este jugador se convierte en el portador; dw: trampa.
Mumma Hotep (No Muertos) 5/1 [trampa,placaje] Respuesta: cada vez que se asigne una ficha de Trampas a un jugador rival en este enfrentamiento, puedes mirar la ficha; dw: trampa,placaje,regen.
Horcon Arrancacorazones (E.Oscuros) 3/2 [trampa,placaje]/[trampa,pase] Mientras esté asignado a un enfrentamiento, todos los rivales ahí pierden la capacidad Defensa; dw: sprint.
Jabber (No Muertos) 4/1 [pase,sprint] Pase precipitado; dw: sprint.
Yusef Stirgoi (Vampiros) 3/2 [trampa,pase,pase] Mantenerse firme; dw: regen.
Hack Enslash (No Muertos) 4/1 [trampa,placaje] Respuesta: cada vez que un jugador plaque con éxito a un rival en este enfrentamiento, asigna 1 ficha de Trampas tanto al que placó como al que recibió; dw: trampa,regen.
Jibber (No Muertos) 4/1 [trampa,pase] Esquivar; dw: trampa.
Sepulcro (No Muertos) 4/2 [pase,placaje] Respuesta: cada vez que un jugador sea herido en este enfrentamiento, obtienes 1 aficionado; dw: regen.
Hubris Rakarth (E.Oscuros) 3/1 [pase,pase,trampa] Nervios de acero.
Luthor von Drakenborg (Vampiros) 5/2 [pase,placaje] Mirada hipnótica (al jugarse: elige 1 jugador rival; pierde todas sus capacidades impresas hasta el final del turno) + Respuesta: cada vez que este jugador se convierta en portador, puedes poner de pie a 1 jugador de tu equipo derribado en este enfrentamiento; dw: regen.
Bigg Nife (E.Oscuros) 3/1 [placaje,sprint] Zafarse + Defensa; dw: trampa,trampa.
Emil von Carstein (Vampiros) 3/2 [pase,sprint] Pase precipitado + Fase de Marcador: si el balón está en el centro del campo tras "Revelar fichas de Trampas", este jugador se convierte en portador; dw: regen,pase.
Jack "Tintineos" (Vampiros) 2/1 [placaje,placaje,placaje] Respuesta: cada vez que este jugador hiere a un jugador, puedes poner de pie a 1 jugador derribado en este enfrentamiento + Siempre hambriento.
Reina Nefaria (E.Oscuros) 5/2 [placaje,placaje] Juggernaut + Odio (al intentar un placaje debe elegir como objetivo a un rival derribado del enfrentamiento si es posible); dw: placaje.
Pendiente: cwc_ (25), ppg_ (25). (DSS completo = 8 indep + Morg + Cártilago + 15.)

## JUGADORES ESTRELLA CWC (25, completo; sheets cwc_mazo_jugadores_estrella_00-06). Independientes (freebooter): Blitzer x2 3/1 [placaje,trampa] Furia; Lanzador x2 2/1 [pase,pase] Manos seguras; Corredor x2 3/1 [pase,sprint] Esquivar; Línea x2 3/2 [] Defensa.
Morg 'N' Thorg (CWC) 5/2 [trampa,placaje,sprint] sin texto (neutral). Una Oreja (neutral, goblin) 2/1 [trampa,pase] Respuesta: si este jugador es placado con éxito, pasa a estar herido; a continuación roba 1 carta de tu mazo de Equipo y asigna el jugador al mismo enfrentamiento donde estaba este; resuelve inmediatamente las habilidades del nuevo jugador.
Bork (Orcos) 3/1 [pase,pase,sprint] Respuesta: asigna 1 ficha de Trampas a este jugador cada vez que la ficha de Balón sea colocada sobre su carta o retirada de ella.
Muerde-Muerde (Skaven) 3/1 [trampa,trampa,pase] Fase de Marcador: antes de resolver las fichas de expulsión, puedes mover todas las fichas de expulsión asignadas a este jugador a uno de tus otros jugadores de este enfrentamiento.
Aplastacaras (Orcos) 4/1 [trampa,pase] sin texto.
Aplastacráneos (Skaven) 4/1 [trampa,placaje,trampa] sin texto.
Cuerno Ensangrentado (Caos) 3/1 [placaje,pase,pase] Fase de Marcador: si el balón está en el centro del campo, este jugador se convierte en el portador.
Niknik Raboamarillo (Skaven) 3/1 [trampa,pase,pase] Manos seguras.
Varag Masticamuertos (Orcos) 4/1 [placaje,pase] Respuesta: obtienes 1 aficionado después de que un portador de balón rival de este enfrentamiento pase a estar derribado o herido.
Lanzasnots (Orcos) 4/1 [pase] Lanzar compañero de equipo (al jugarla puedes mover uno de tus jugadores de este enfrentamiento a otro; si era portador, balón a cualquiera de tus jugadores del original).
Grashnak Pezuña Negra (Caos) 5/1 [sprint,sprint,placaje] sin texto.
Faucesdeplaga (Caos) 3/1 [pase,pase,sprint] Pase precipitado.
Machacamandíbulas (Orcos) 3/1 [placaje,placaje] Respuesta: obtienes 2 aficionados después de que este jugador hiera con éxito a un rival.
Oculta-Escabulle (Skaven) 2/1 [trampa,pase,sprint,placaje] sin texto.
Morkai el Cambiante (Caos) 1/4 [placaje,pase] Defensa. (OJO: poder de pie 1, derribado 4.)
Rompehuesos (Skaven) 5/1 [trampa,placaje] Robar balón.
Borak el Saqueador (Caos) 4/1 [trampa,trampa,trampa] Fase de Marcador: si este jugador no es expulsado, puedes descartar 1 ficha de Trampas revelada asignada a cualquier otro jugador de este enfrentamiento.
CWC sin habilidades de derribado. Pendiente: ppg_ (25).

## JUGADORES ESTRELLA PPG (25, completo; Foul Play). Icono puño = FALTA. Icono "splat negro" en "obtiene <splat>" = ficha de SANGRE (inferido por Cuernodrido "sed de sangre"); el mismo glifo en "Robar balón: en lugar de usar <splat>" = resultado Target Down del dado. (confirmar con dados). "dw?" = habilidad de derribado leída con incertidumbre (moneda lisa=pase, moneda con calavera=trampa).
Independientes (freebooter): Corredor x2 3/1 [pase,sprint] Esquivar; Blitzer x2 3/1 [placaje,trampa] Furia; Lanzador x2 2/1 [pase,pase] Manos seguras; Línea x2 3/2 [] Defensa. (+Morg abajo = neutral) Total 8 indep.
Morg 'N' Thorg (PPG) 5/2 [trampa,placaje,falta] sin texto (neutral).
Rashnak el Traicionero (Goblins) 4/2 [placaje,trampa,falta] Al ser jugada: puedes elegir un jugador de tu equipo en cualquier enfrentamiento para que quede derribado; si lo haces, este jugador obtiene <splat=ficha de Sangre?>; dw?: trampa.
Phobos Vulcan (E.del Caos) 3/2 [placaje,trampa] Cabeza dura; dw?: falta,(pase/trampa).
Doktor Dolorr (Nurgle) 4/2 [pase,placaje] Manos seguras; dw?: pase.
Fungus el Chiflado (Goblins) 2/1 [placaje,trampa,falta] Frenesí; sin dw.
Nobbla Verruga Negra (Goblins) 2/1 [trampa,placaje,falta] Agallas; dw?: pase.
Lashrick Puntabarbilla (E.del Caos) 4/2 [pase,sprint] Pase precipitado; dw: falta.
Destripador (Goblins) 5/3 [placaje] Lanzar compañero de equipo; dw?: trampa.
Hthark el Imparable (E.del Caos) 4/1 [placaje,trampa,sprint,pase] sin texto; dw: falta.
Vulgaroso (Goblins) 2/1 [trampa,pase] Respuesta: cuando este jugador se convierte en el portador del balón, puedes moverlos a él y al balón a cualquier otro enfrentamiento donde tengas al menos 1 jugador presente; sigue siendo el portador; dw: falta,sprint.
Serappa Cabezadolorida (Goblins) 2/1 [sprint,sprint,trampa] Respuesta: si un intento de placaje contra este jugador no tiene éxito, puedes mover a este jugador a cualquier otro enfrentamiento en el que tengas al menos 1 jugador presente; dw: regen,sprint.
Burbujapús (Nurgle) 3/1 [trampa,sprint] Propagar enfermedad; dw: regen,regen(?).
Zaharg Ojorabioso (E.del Caos) 3/1 [pase,pase] Respuesta: si este jugador fuese a convertirse en portador o a soltar el balón, puedes mover el balón a un jugador de tu equipo que esté en CUALQUIER enfrentamiento.
Bommer el Babeante (Goblins) 2/1 [placaje,falta] Respuesta: si este jugador placa con éxito a un rival, puedes elegir a un jugador de pie de este enfrentamiento con poder de pie 2 o menos para que quede derribado; dw: falta.
Max Destripabazos (Goblins) 5/2 [placaje,trampa,falta] Solitario (+1 poder si es el único jugador tuyo en el enfrentamiento); dw?: pase.
Resp'ra Fiebre (Nurgle) 4/1 [placaje,sprint] Propagar enfermedad + Furia; dw: regen.
Cuernodrido (Nurgle) 3/2 [placaje] Respuesta: si este jugador placa con éxito a un rival, obtiene <splat=Sangre?>.
=> TODAS las estrellas leídas (OWA, DSS, CWC, PPG = 100).
Pendiente: Momentos (47: sheet momento_estelar), Spike (22), Cuadro técnico (56), Estadio (10), Sanción (20), mejoras de equipo (6 x 12 equipos), fichas trampa/dados.

## ICONOS/COMPONENTES CONFIRMADOS (rulebook p.15 y p.20)
- Iconos de premio: bandera roja = AFICIONADO (F); estrella plateada = JUGADOR ESTRELLA (S); círculo dorado con casco blanco = MEJORA DE EQUIPO (T); icono bronce con pinchos = MEJORA DEL CUADRO TÉCNICO (U); bola de cristal = CONTRATO Cabalvisión (K, Sudden Death); barra dorada "/" = o (el ganador elige uno).
- Dados de placaje (6 caras): Objetivo derribado (splat blanco) x3, Fallo (cara vacía) x2, Placador derribado (X) x1 [fuente foro FFG: "3 target down, 1 tackler down, 2 miss"]. Símbolo splat en textos "en lugar de usar <splat>" = Objetivo derribado; "dos <splat>" (Aplastar/Cabeza dura) = dos resultados Objetivo derribado.
  Aplastar (Piling On): "cada vez que saques [2 splat?]" => reglamento inglés: "Each time you roll [Target Down] during this player's tackle attempt, may attempt another tackle against a different opposing player". (Leer: cada resultado Objetivo derribado.) Cabeza dura: "lanza 2 dados; si obtienes [dos resultados Placador derribado? icono X X]..." — pendiente de verificar el glifo (en carta "Cabeza dura" aparece 2 iconos cuadrados: probablemente X X = Placador derribado x2).
- Pozo de fichas trampa BASE (30): Expulsión(silbato) x6; Poder estelar 0 x4; Poder 1 x9; Poder 2 x4; Poder 3 x2; Bandera(1 fan) x4; Doble bandera (2 fans) x1. Foul Play añade 8: Sanción x4, poder 1 x2, poder 2 x1, poder 3 x1.
- Fichas de contrato: 15 (valores 2x6, 3x4, 4x3, 5x2).
## MOMENTOS ESTELARES (47): primera lectura (composites prev/mom_0..5.jpg, orden pos 0..46). Zona izq / centro / zona der. Notación F,S,T,U,K arriba. Lectura provisional — RELEER con zoom mayor antes de implementar (hacer composites de solo el área de premios, 4 cartas por imagen).
 0 Defensa al ojo: L S; C 2F+U; R 2F | 1 Espectáculo repleto de estrellas: L S; C 2S; R 2S | 2 Súper finta: L S; C 4F; R 2S | 3 Sin seguridad: L 3F; C S; R K | 4 Desrodillado: L 3F; C F; R 3F | 5 Ofensiva total: L T; C (2U)/(3F); R 2U | 6 Tirón de la espinilla: L F; C F+3S; R F | 7 Gran pifia: L F; C 2S+F; R F
 8 Agallas desde la tumba: L F; C K+F; R T(+?) | 9 Empalamiento lateral: L K; C S+2F; R ? | 10 Doble derribo: L 2-3F; C (F..)/(2U); R S | 11 Dureza innecesaria: L S; C S+3F; R S | 12 Separación de huesos: L 2S; C K; R 2F | 13 Enseñar los colmillos: L 2F; C K/(2U); R F | 14 Cuerda en la banda: L U/T; C K/(2S); R F | 15 Falta personal: C 4F (L,R ?)
 16 La línea de tropiezo: L T; C 4F; R T | 17 Tiempo muerto extendido: C F + 2K | 18 Salto heroico: L U; C (2S)/(3F); R 2S | 19 Gritón de la banda: L 2S; C 4F; R U | 20 Conducta antideportiva: L T; C 3U; R 2S | 21 Equipo de un solo hombre: L U; C 3S; R T | 22 La sabandija artera: L 2F+..; C (F+..)/(T..); R 2S | 23 Con la cabeza en el partido: L 2F; C 2U+T; R 2F
 24 Pose para los hinchas: L T; C 3F; R 2U | 25 Recepción a una mano: L F; C 2F; R 2F | 26 La ratonera: L S; C U+3F; R F | 27 Por el medio: L 3U; C (S+S)/(U+U); R 2F | 28 Bocata de nudillos: L T; C 2T; R 2U | 29 Paliza intencionada: L 2U; C 3S; R 2U | 30 La jaula rodante: L S; C 4F; R U | 31 Lanzamiento lapidario: L 2S; C K; R 2T
 32 Rutas traidoras: L 2F; C T/(2F); R 3S | 33 Sinfonía machacacráneos: L 2S; C 2F; R 2U | 34 Una finta podrida: L 2F; C K/(2S); R F | 35 ¡A correr por las alcantarillas!: L 2S; C 2T+F; R U | 36 Hacerse el muerto: L 2U; C K; R 2S | 37 Contraataque ilegal: L F+S; C K+F; R S | 38 Distracción: L U; C 4F; R 2U | 39 Masacre en la línea de anotación: L U; C U+S+T; R F+F
 40 Mala anticipación: L 2F; C 2F+T; R S | 41 Donde más duele: L 2F; C 3F; R F | 42 Procedimiento ilegal: L F; C 2F+S; R 2S | 43 El mamporrazo: L T; C 3F; R U | 44 Interceptación de pase: L 2F; C K; R F | 45 Puñalada trapera especial: L S; C 3F; R 2F | 46 Pies ligeros: L T; C 2U+F; R 2F
 (El resto de cartas del mazo "Momento estelar" en el JSON = 47; el reglamento dice 32 base + 15 SD = 47 ✓.)
Pendiente además: Revista Spike! (22), Cuadro técnico (56), Estadio (10), Sanción (20), mejoras de equipo (12 mazos x 6).

## REVISTA SPIKE! (22 = 6 torneos + 16 titulares) — leído (sheets carta_de_la_revista_spike_00-05; pos 0-5 torneos, 6-21 titulares). Marca "F" abajo-dcha = Foul Play. Pagos en orden: GANADOR (copa) / SUBCAMPEÓN (sello rojo) / ¡PIERDES!
Torneos: Liga Tribal Goblin (F): G: S,U,F,T ; Sub: 3F ; Pierdes: SANCIÓN(icono bate). | Trofeo Dungeonbowl: G: K,2T,3F ; Sub: T,2F ; Pierdes: T. | Copa del Caos: G: K,3U,3F ; Sub: 2U,2F ; Pierdes: U. | Campeonato de la lejana Albión: G: 3F,K + (T / S / U) ; Sub: 2F,K ; Pierdes: K. | Trofeo Blood Bowl (el final): G: 4F+2F+K (=6F,K) ; Sub: 4F ; Pierdes: 2F. | Trofeo de la Revista Spike!: G: K,3S,3F ; Sub: 2S,2F ; Pierdes: S.
 Reglamento: carta "The Blood Bowl" = Trofeo Blood Bowl va al fondo; se roban 2 torneos al azar del resto y 2 titulares (variantes: abreviada 1+2; extendida 2+3...; el texto dice "tres" titulares en extendida). Con expansiones el pool de torneos = {Liga Tribal Goblin (si Foul Play), Dungeonbowl, Copa del Caos, Albión, Spike!}; pool de titulares = 16 (los marcados F solo con Foul Play; los de contrato/ balón encantado/ sudden death solo si esa expansión). Decisión de diseño documentada.
Titulares (efecto): 
 6 Disputa de contratos arbitrales: Esta semana: por cada icono TRAMPA, asigna 2 fichas de Trampas al jugador en lugar de 1.
 7 ¡Balón maldito!: Esta semana: cada vez que un jugador use PASE, lanza 1 dado: splat=el balón se mueve de forma normal; fallo=no se mueve; X=el balón se mueve a un jugador rival que elija el entrenador rival.
 8 ¡Violencia en máximos históricos!: Esta semana: después de que un jugador de pie pase a estar derribado, lanza 1 dado; si es splat (Objetivo derribado) el jugador pasa a herido inmediatamente.
 9 Apagón de la red (F): Esta semana: al final de la fase de Enfrentamiento, en orden de turno, cada entrenador debe asignar 1 ficha de Trampas a 1 de sus jugadores en cada enfrentamiento.
 10 ¡Aumento del tope salarial! (inmediato): por orden de turno, cada entrenador roba la carta superior de su mazo de Jugadores estrella y la coloca directamente en su mano; ignora Independiente.
 11 ¡Las lluvias inundan el campo!: Esta semana: lanza 2 dados en cada intento de placaje sin importar la diferencia de poder y aplica AMBOS resultados; si ambos provocan que un jugador de pie pase a derribado, ignora cualquier capacidad que ocurra al pasar a derribado.
 12 Ritual prepartido (inmediato, SD): 1 balón adicional en los 2 primeros momentos revelados (3 si balones encantados). Cada vez que una capacidad/habilidad afecte a un balón en un enfrentamiento con 2 balones, el entrenador elige a cuál; si ambos equipos empatan y cada uno controla 1 balón, empate.
 13 Más ventas, más partidos (inmediato): añade 1 carta de Momento estelar adicional a la Selección de momentos (revela 1 más).
 14 Carroñeros de segunda clase: Esta semana: al final de la fase de Enfrentamiento, todos los personajes derribados en cada enfrentamiento quedan heridos.
 15 Empieza la semana de la rivalidad: Esta semana: además de la recompensa central, el ganador de cada momento obtiene 2 aficionados.
 16 Mogollón de suerte y botín (F): Esta semana: al final de la fase de Enfrentamiento, en orden de turno, cada entrenador puede poner de pie 1 de sus jugadores derribados en cualquier enfrentamiento.
 17 Entrenamiento de resistencia (inmediato): cada entrenador roba 2 cartas adicionales de su mazo de Equipo.
 18 Preparación de súper estrellas: Esta semana: cada vez que un jugador con al menos 1 icono PLACAJE sea objetivo de un intento de placaje, su poder aumenta en 1 durante el intento.
 19 Semana de grandes apuestas (SD): Esta semana: además de la recompensa central, el ganador de cada momento obtiene 1 contrato.
 20 ¡El tiempo trastoca el partido!: Esta semana: cada zona de equipo no puede contener más de 3 jugadores.
 21 Árbitros sustitutos (F): Esta semana: cada vez que un jugador fuese a usar PLACAJE, en vez de eso puede usar FALTA.
Pendiente: Cuadro técnico (56: sheets mejora_del_cu_dro_t_cnico_00-13), mejoras de equipo (12 mazos x 6), sanción (20), estadio (10), y releer momentos con más zoom.

## MEJORAS DEL CUADRO TÉCNICO (Staff Upgrade, 56 cartas; sheets mejora_del_cu_dro_t_cnico_00-13; posición = 4*hoja + col). Marca abajo-dcha: F=Foul Play, calavera=Sudden Death (sin marca = base). Tipos: Acción de enfrentamiento (agotar), Respuesta, Fase de Marcador, Fin de la partida. "1 fan" = icono bandera. Notación <dado>: splat=Objetivo derribado, fallo=en blanco, X=Placador derribado. Iconos de habilidad en texto: trampa(calavera), pase, sprint(flecha), placaje(explosión), falta(puño), regeneración(huesos).
 pos0 Soborno enorme (F): Acción: agota y pierde 2 fans; roba 2 cartas de Sanción, da 1 a cualquier entrenador y descarta la otra.
 pos1 Hechicero contratado: Acción: agota; elige un jugador rival de pie de cualquier enfrentamiento donde haya ≥1 jugador tuyo de pie; 1 dado: splat=derriba al objetivo; fallo=derriba uno de tus jugadores; X=descarta esta carta. (FAQ: no es intento de placaje; Guard no interviene.)
 pos2 Entrenador de trampas: Fin: 1 fan. Acción: agota para que el jugador que asignaste este turno use la habilidad TRAMPA.
 pos3 Salón de la fama: Fin: 2 fans por cada mejora de EQUIPO que poseas.
 pos4 Soborno pequeño (F): Respuesta: descarta esta carta después de que recibas una carta de Sanción; a continuación descarta inmediatamente la Sanción sin efecto.
 pos5 Entrenador de regeneración (SD): Fin: 1 fan. Respuesta: después de que 1 de tus jugadores sea derribado, agota para que ese jugador use la habilidad de derribado REGENERACIÓN.
 pos6 Apotecario del equipo: Acción: agota; elige uno de tus jugadores derribados; 1 dado: splat=pasa a de pie; fallo=sin efecto; X=pasa a herido.
 pos7 Jugador de la cantera (SD): Fase de Marcador: agota para sustituir UNA sección de recompensas entera que ganes por 3 fans. No sustituye la recompensa impresa de otro entrenador.
 pos8 Vendetta (F): Fin: 1 fan. Respuesta: después de que 1 de tus jugadores sea derribado, agota para que ese jugador use la habilidad de derribado FALTA.
 pos9 ¡Los mejores jugadores de la liga!: Marcador: 2 fans cada vez que ganas un enfrentamiento en el que al menos un Jugador estrella de tu equipo no tenga Independiente.
 pos10 Animadoras (SD): Marcador: elige un enfrentamiento con ≥1 jugador tuyo; si un jugador rival allí está controlado por un entrenador con más aficionados que tú, obtienes 2 fans.
 pos11 Alarde (F): Respuesta: 1 fan cada vez que un jugador derribado sea girado a de pie en un enfrentamiento en el que tengas ≥1 jugador presente.
 pos12 Soborno medio (F): Respuesta: agota cuando asignes 1 ficha de Trampas a 1 de tus jugadores; puedes mirar la ficha y quedártela o descartarla; si la descartas, roba una nueva del pozo y colócala sobre este jugador.
 pos13 Reclutamiento del club de fans: Fin: 4 fans si tienes ≥4 Jugadores estrella en tu plantilla sin Independiente.
 pos14 Entrenador de carrera: Fin: 1 fan. Acción: agota para que el jugador asignado este turno use SPRINT.
 pos15 Coordinador ofensivo: Fin: 1 fan. Acción: si el balón está en el centro del campo, agota para que el jugador asignado este turno se convierta en portador.
 pos16 Entrenador de pase: Fin: 1 fan. Acción: agota para que el jugador asignado use PASE.
 pos17 Creador de figuras (F): Fin: 1 fan. Respuesta: cada vez que obtengas mejoras del cuadro técnico, puedes robar 1 carta adicional antes de decidir cuál quedarte.
 pos18 ¡Repartiendo estopa!: Marcador: 1 fan por cada oponente derribado en todos los enfrentamientos en los que al menos uno de tus jugadores esté de pie.
 pos19 Hinchas violentos y pendencieros (SD): Respuesta: 1 fan cada vez que una ficha de Trampas (expulsión) expulse a un jugador de cualquier enfrentamiento.
 pos20 Entrenador de juego sucio (F): Fin: 1 fan. Acción: agota para que el jugador asignado use FALTA.
 pos21 Entrenador de pase (copia). pos22 Victoria inesperada (SD): Marcador: cada vez que ganes un enfrentamiento en el que los demás entrenadores presentes tengan más jugadores que tú, 2 fans.
 pos23 Potencia de fuego ofensiva: Marcador: 2 fans cada vez que ganes un enfrentamiento por 3 o más de poder (FAQ: 1º y 2º de un torneo cuentan como ganadores).
 pos24 Coordinador ofensivo (copia). pos25 Entrenador de trampas (copia). pos26 Hinchas sedientos de sangre: Respuesta: 1 fan cada vez que hieres a un jugador rival en un enfrentamiento. pos27 Hechicero contratado (copia).
 pos28 Entrenador de carrera (copia). pos29 Tienda del club: Fin: 4 fans. pos30 Soborno medio (copia). pos31 Recursos humanos: Fin: 1 fan por cada mejora del cuadro técnico que poseas, incluida esta.
 Pendiente leer pos32..55 (sheets 08-13) — puede haber más copias/diferentes. (Hay 56 = 37 únicas aprox.)
 (cuadro técnico, continuación) pos32 Entrenador de placajes: Fin: 1 fan. Acción: agota para que el jugador asignado este turno use PLACAJE. | pos33 Victoria inesperada (copia) | pos34 Tejemanejes (SD): Marcador: al comienzo de la fase de Marcador elige 1 momento y cuenta las fichas de Trampas de todos los jugadores allí; agota para obtener 1 fan por ficha contada | pos35 Racha de tantos en el último minuto: Marcador: 1 fan cada vez que ganes un enfrentamiento en el que uno de tus jugadores sea portador | pos36 Contrato de imagen: Marcador: 1 fan cada vez que ganas un momento estelar | pos37 Apotecario del equipo (copia) | pos38 Ojeador: Fin: 2 fans por cada jugador de tu plantilla con Independiente | pos39 Entrenador de placajes (copia) | pos40 Soborno pequeño (copia, F) | pos41 Tácticas de engaño (SD): Marcador: 1 fan cada vez que pierdas un enfrentamiento en el que tengas ≥1 jugador derribado presente | pos42 Tejemanejes (copia) | pos43 Temperamental (F): Acción: agota; elige un enfrentamiento con ≥1 jugador tuyo de pie; lanza 1 dado por cada jugador de pie que haya en él (de cualquier equipo); cada splat deja derribado a ese jugador | pos44 Entrenador de regeneración (copia) | pos45 Entrenador de juego sucio (copia, F) | pos46 Ventaja de campo (F): Fin: 1 fan. Respuesta: cada vez que obtengas mejoras de EQUIPO puedes robar 1 adicional antes de decidir cuál quedarte | pos47 Animadoras (copia) | pos48 Hinchas violentos y pendencieros (copia) | pos49 Soborno enorme (copia, F) | pos50 Jugador de la cantera (copia) | pos51 Recursos humanos (copia) | pos52 Ojeador (copia) | pos53 Impulso de marketing (SD): Fin: elige a otro entrenador; 1 fan por cada ficha de Contrato que posea ese entrenador | pos54 Temperamental (copia, F) | pos55 Ya los pillaremos la próxima temporada: Fin: 2 fans por cada Jugador estrella de tu plantilla SIN Independiente.
 Marcas: F = Soborno enorme, Soborno pequeño, Vendetta, Alarde, Soborno medio, Creador de figuras, Entrenador de juego sucio, Temperamental, Ventaja de campo. SD (calavera) = Entrenador de regeneración, Jugador de la cantera, Animadoras, Hinchas violentos y pendencieros, Victoria inesperada, Tejemanejes, Tácticas de engaño, Impulso de marketing. Resto = base.
 => CUADRO TÉCNICO COMPLETO. Pendiente: mejoras de equipo (12 mazos x 6; sheets mejoras_de_equipo_de_*), sanción (20: cartas_de_sanci_n_00-04), estadio (10: cartas_de_estadio_00-02), releer momentos con zoom.

## MEJORAS DE EQUIPO (team upgrades, 6 por equipo; icono casco dorado). Marca calavera abajo-dcha = Sudden Death
### Humanos (Reikland) [pos 0-5]
- Argucias publicitarias: Fin de partida: obtienes 2 hinchas por cada Jugador estrella con logo Segadores de Reikland en tu plantilla; 1 hincha por cada otro Jugador estrella de tu plantilla.
- Promoción de productos: Marcador: en Determinar ganador, obtienes 1 hincha en cada enfrentamiento donde el Poder de estrellato combinado de tu zona de equipo sea 4 o más.
- Jugador polivalente: Acción de enfrentamiento: agota; el jugador asignado puede usar una habilidad cualquiera (trampa, placaje, pase, sprint).
- Grifonade: Marcador: cada Jugador estrella elegido se considera con INDEPENDIENTE; tras elegirlo, devuelve un jugador de tu plantilla a la caja y baraja la plantilla para crear nuevo mazo de Equipo.
- Favoritos de los hinchas [SD]: Marcador: agota en Determinar ganador para ganar un enfrentamiento empatado con >=1 jugador tuyo presente, sin importar el portador del balón.
- Agente de compras: Marcador: al obtener Jugadores estrella puedes robar 1 carta adicional antes de elegir.
### Enanos
- Entrenamiento riguroso: Respuesta: cada vez que un jugador tuyo usa Defensa, roba 1 de tu mazo de Equipo y descarta 1 de tu mano.
- Resistencia legendaria: Acción: agota, lanza 1 dado; si sale (símbolo Objetivo derribado/splat) puedes levantar a un derribado tuyo.
- La ira crece: Marcador: +1 Poder de estrellato de tu equipo en cada enfrentamiento donde tengas >=1 jugador derribado.
- Recuerda el agravio: Acción: agota; un jugador derribado tuyo puede intentar un placaje usando su Poder de estrellato de pie.
- Determinación de acero [SD]: Respuesta: agota tras placar con éxito a un portador rival para mover el balón al placador.
- Lecciones de violencia: Marcador: 1 hincha por cada enfrentamiento donde el rival tenga más derribados que tú.
### Elfos silvanos
- Coreógrafo de celebraciones: Marcador: 1 hincha por cada enfrentamiento donde un jugador tuyo sea portador del balón.
- Algo parecido a esquivar: Respuesta: agota para obligar al rival a repetir 1 dado al intentar placar a un jugador tuyo.
- Clavos de Orion: Respuesta: agota cuando un jugador tuyo sea objetivo de placaje; el rival tira solo 1 dado (sin diferencia de poder) y aplica ese resultado.
- Agilidad antinatural [SD]: Marcador: en cada enfrentamiento donde un jugador tuyo sea portador, +1 Poder de estrellato.
- Asistente de interceptación: Acción: agota; el jugador asignado usa PASE dos veces (2 iconos pase).
- Preparador físico: Respuesta: cuando un portador tuyo sea objetivo de placaje, agota para revelar 1 ficha de Trampas; suma su poder al del jugador durante el intento y descarta la ficha.
### Orcos
- Sustitución ilegal: Acción: agota; hiere a 1 jugador tuyo y roba 1 carta de tu mazo de Equipo; colócalo DE PIE en el enfrentamiento donde fue herido el tuyo; no puede usar habilidades.
- ¡Zacadlez puntoz a palozl!: Respuesta: 2 hinchas cada vez que 1 jugador tuyo hiere a un rival.
- Golpear, machacar: Respuesta: tras placar con éxito a rival DE PIE, agota y lanza 1 dado; si sale (Objetivo derribado) el rival pasa a herido.
- Defensa ilegal con rebanadora [SD]: Respuesta: tras resolver rival un resultado Atacante derribado (X) en placaje contra jugador tuyo, agota para obtener 3 hinchas.
- Patrocinio de Orcidas: Respuesta: agota tras placar con éxito a portador rival este turno; da el balón al jugador tuyo que intentó el placaje.
- ¡WAAAGH!: Respuesta: agota antes de que un jugador tuyo intente placaje para considerar su Poder de estrellato mayor que el del objetivo. Si aplicas un resultado de (Objetivo fallado/blanco), pierdes 1 hincha.
### Skaven
- Souvenir de la disformidad: Marcador: 2 hinchas cada vez que pierdes un enfrentamiento.
- Mapa de las alcantarillas: Acción: agota; mueve un jugador tuyo de un enfrentamiento a otro válido; no puede usar habilidades.
- Tramposo profesional: Acción: agota; mira 1 ficha de Trampas sobre cualquier jugador de cualquier enfrentamiento; déjala o descártala (si descartas, roba otra de la reserva y colócala sobre este jugador).
- Tácticas de enjambre: Respuesta: antes de un placaje de un jugador tuyo, agota para +1 Poder de estrellato por cada jugador tuyo presente en este enfrentamiento.
- Seguidores de Plagaskaven [SD]: Mantenimiento: al reponer tu mano puedes robar 1 adicional. En Enfrentamiento, si al final de tu turno te queda exactamente 1 carta en mano, debes descartarla.
- Coordinador de asesinatos eshin: Respuesta: agota y elige un jugador rival antes de que uno tuyo intente placaje. En lugar del placaje, lanza 1 dado: (Objetivo derribado)=hieres al jugador; (Objetivo fallado) o X = pierdes 1 hincha.
### Caos (Dioses del Caos)
- Transformador de jugadas: Acción: agota; elige un Momento estelar con >=1 jugador tuyo; descártalo y sustitúyelo por el de la parte superior del mazo; oriéntalo como quieras.
- Risa burlona [SD]: Marcador: si un rival es expulsado de un enfrentamiento con >=1 jugador tuyo presente, agota para 2 hinchas.
- Vientos de cambio: Acción: agota; asigna 1 ficha de Trampas a cualquier jugador de un enfrentamiento con >=1 jugador tuyo.
- Mutación útil: Acción: agota, lanza 1 dado; si (Objetivo derribado) un jugador tuyo de cualquier enfrentamiento pasa a ser portador del balón.
- Entrenamiento agotador: Marcador: tras ser expulsado un jugador tuyo, roba 1 de tu mazo de Equipo y colócalo DE PIE en el enfrentamiento donde fue expulsado; no puede usar habilidades.
- Tentáculos retorcidos: Respuesta: agota para -1 Poder de estrellato a un rival durante un placaje en enfrentamiento con >=1 jugador tuyo.
### Elfos oscuros (calavera = SD)
- Recuento de bajas [SD]: Marcador: 1 hincha por cada jugador rival derribado en cada enfrentamiento donde tengas >=1 jugador, tras Determinar ganador.
- Odio hirviente [SD]: Respuesta: tras aplicar (Objetivo derribado) en un placaje, agota para intentar de inmediato otro placaje contra el mismo jugador. Si un jugador queda herido por este efecto, 2 hinchas.
- Asistente burlón [SD]: Respuesta: agota tras aplicar tú u otro entrenador (Objetivo fallado) o X en un placaje contra jugador tuyo. 1 hincha por cada jugador tuyo en ese enfrentamiento.
- Maleficio de bruja: Respuesta: agota tras lanzar otro entrenador 1+ dados; debe repetir todos los dados.
- Hechicera oscura [SD]: Acción: agota y elige 1 balón en cualquier enfrentamiento; lanza 1 dado: (Objetivo derribado)=mueve el balón al centro del campo; (Objetivo fallado)=sin efecto; X=dale el balón a cualquier jugador del enfrentamiento.
- Atadura mortal [SD]: Respuesta: agota tras lanzar cualquier entrenador 2 dados en un placaje para aplicar AMBOS resultados. Ignora las habilidades derribado de jugadores derribados por este efecto.
### Enanos del Caos (todas marcadas F = Foul Play)
- Cruzar la línea [F]: Respuesta: cuando 1 jugador tuyo fuese a usar sprint, agota para usar (icono puño/foul?) en su lugar; y viceversa (cuando fuese a usar ese icono, agota para usar sprint). [icono 2 sin verificar: parece mano con fichas = trampa/foul]
- Rendirse jamás [F]: Acción: agota para lesionar a 1 jugador tuyo de pie en cualquier enfrentamiento; luego gira 1 de tus derribados para ponerlo de pie en cualquier enfrentamiento; resuelve de inmediato las habilidades del jugador girado.
- Cabeza pesada [F]: Respuesta: agota tras placar con éxito un rival a 1 jugador tuyo para lanzar 1 dado; si (Objetivo derribado) el rival también queda derribado.
- Bajito y testarudo [F]: Marcador: elige un enfrentamiento donde tengas más derribados que cualquier otro entrenador; agota para colocar el balón en el centro del campo de ese enfrentamiento.
- Furia caótica [F]: Acción: agota para permitir que 1 jugador tuyo derribado use su habilidad derribado de PASE (icono moneda).
- El regreso [F]: Acción: agota para poner de pie 1 jugador tuyo derribado con Poder de estrellato de 2 o menos.
### Goblins (todas F)
- Intervención de prueba [F]: Respuesta: tras quedar derribado un jugador tuyo con Poder de estrellato 1, agota para ponerlo de pie y moverlo a otro enfrentamiento donde tengas >=1 jugador.
- Marrullerías [F]: Acción: agota para mover un balón de 1 jugador tuyo a cualquier otro jugador de cualquier enfrentamiento.
- Movimientos increíbles [F]: Respuesta: agota cuando un rival placa con éxito a 1 jugador tuyo para aplicar el resultado de los dados a otro jugador tuyo del mismo enfrentamiento en su lugar.
- Rastrero [F]: Respuesta: agota tras placar con éxito un jugador tuyo a un rival para que tu jugador use de inmediato la habilidad (icono puño = foul).
- Tipo pequeño, soborno grande [F]: Acción: agota para robar y mirar 1 ficha de Trampas; asígnasela a 1 jugador tuyo.
- Pequeña artimaña [F]: Acción: agota para asignar un jugador con Poder 1 desde tu mano a un enfrentamiento donde tengas >=1 jugador. No resuelvas sus habilidades. Después roba 1 de tu mazo de Equipo.
### No muertos (calavera=SD en todas)
- No hay paz para los malvados [SD]: Marcador: 1 hincha por cada enfrentamiento donde solo tengas jugadores de pie.
- Hundido [SD]: Respuesta: tras regenerar con éxito a un jugador tuyo, agota para elegir 1 rival de pie en este enfrentamiento; queda derribado de inmediato.
- Sindicato de sepultureros: Acción: agota y descarta 1 carta de tu mano; elige 1 carta de tu pila de descartes con Poder de pie <= al de la descartada y añádela a tu mano.
- Altar impío [SD]: Respuesta: antes de lanzar para regenerar, agota; se regenera con (Objetivo fallado/blanco) en lugar de X. Si falla regenerar, 1 hincha.
- Gremio de nigromantes [SD]: Acción: agota para poner de pie a 1 jugador tuyo que tenga icono regeneración (crossbones) en cualquier enfrentamiento. No cuenta como regeneración con éxito.
- Imparable [SD]: Respuesta: tras regenerar con éxito, agota para usar de inmediato las habilidades de pie del regenerado como si acabara de ser asignado.
### Nurgle (todas F)
- Repelente natural [F]: Marcador: 1 hincha por cada enfrentamiento con >=1 ficha de Enfermedad en el centro.
- Putrefactos unidos [F]: Acción: agota; lanza 1 dado por cada Línea putrefacto derribado tuyo; cada (Objetivo derribado) pone de pie a ese Línea putrefacto.
- Asquerosamente infeccioso [F]: Acción: agota para mover 1 ficha de Enfermedad del centro de un enfrentamiento al centro de otro.
- Abrazar la descomposición [F]: Respuesta: antes de un placaje de un jugador tuyo, agota para colocar 1 ficha de Enfermedad sobre el jugador objetivo.
- Epidemia virulenta [F]: Acción: agota; elige 1 enfrentamiento con >=1 ficha de Enfermedad en el centro; coloca 1 ficha de Enfermedad adicional en ese centro.
- Es sólo un resfriado [F]: Respuesta: tras fallar un jugador tuyo la regeneración, agota para repetir ambos dados. Si tiene éxito, ese jugador puede usar de inmediato la habilidad placaje (icono explosión).
### Vampiros (calavera en 4 = SD)
- Fuerza de voluntad [SD]: Marcador: el Poder de estrellato dado por todas tus fichas de Sangre aumenta a 1 (fijo).
- Hambre feroz [SD]: Acción: agota para permitir a 1 jugador tuyo de pie con habilidad de pie de placaje usar esa habilidad.
- Furia alimenticia [SD]: Respuesta: tras quedar herido cualquier jugador, agota para poner de pie a 1 jugador tuyo en el enfrentamiento del herido.
- El beso oscuro [SD]: Respuesta: cuando un jugador tuyo hiere a rival durante un placaje, agota para asignar 1 ficha de Sangre a 1 jugador tuyo en ese enfrentamiento.
- Probar la sangre [SD]: Respuesta: agota antes de un placaje con 1 jugador tuyo. Hasta final de tu turno obtiene FURIA (al intentar placaje, +1 Poder de estrellato durante el intento).
- Anuncios subliminales [SD]: Respuesta: al asignar un jugador a un enfrentamiento, agota para elegir 1 rival en él; pierde todas sus capacidades impresas hasta el final de tu turno.
(Mejoras de equipo: 12 equipos leídas. NOTA: en los ejemplos de Humanos 'Favoritos'/'Determinación' el marcador calavera abajo-dcha = carta de Sudden Death; F = Foul Play.)

## SANCIÓN (20 cartas, todas F; icono porra; "pierdes N" = N hinchas)
Mazo (pos 0-19):
- Tarjeta roja x1: devuelve 1 Jugador estrella de tu plantilla a la caja; baraja tu plantilla para nuevo mazo de Equipo; descarta esta carta.
- Golpe de suerte x1: descarta esta carta (sin efecto).
- Pasividad x3: pierdes 1 hincha; descarta.
- Libro de jugadas perdido x2: devuelve 1 Mejora de equipo al fondo del mazo de Mejoras de equipo; si no tienes, 1 Mejora de cuadro técnico al fondo de su mazo; descarta.
- Tarjeta amarilla x2: tras el siguiente paso "Reponer la mano" de Mantenimiento, descarta el jugador con mayor Poder de estrellato impreso de tu mano (eliges en empate) y roba 1 del mazo de Equipo; descarta esta carta.
- Comportamiento repulsivo x1: pierdes 3 hinchas; descarta.
- ¡Estás despedido! x2: devuelve 1 Mejora de cuadro técnico al fondo de su mazo; si no tienes, 1 Mejora de equipo al fondo del suyo; descarta.
- Conmo... ¿qué? x1: la próxima vez que fueras a robar 1+ Mejoras de equipo, roba 1 menos y descarta esta carta.
- Reducción de plantilla x1: igual con Mejoras del cuadro técnico.
- Comprobación del vídeo x1: lanza 1 dado: (Objetivo derribado) pierdes 1 hincha; (fallado) nada; X roba y resuelve 2 Sanciones; descarta.
- Karma del Caos x1: Respuesta (permanente): cada vez que un jugador tuyo plaque con éxito a rival, lanza 1 dado; si (Objetivo derribado) derriba también a tu jugador. Si uno tuyo queda derribado por esto, descarta esta carta.
- Pegar al árbitro x2: pierdes 2 hinchas; descarta.
- Pillado x1: Respuesta: cada vez que uses la habilidad trampa, primero revela la ficha de Trampas a los demás entrenadores, luego asígnala boca abajo normal. Marcador: descarta esta carta.
- Comedores de calabazas x1: Marcador: al comienzo de la fase de Marcador, mira 1 ficha de Trampas de 1 jugador tuyo en cada enfrentamiento; descarta cada una que no sea expulsión; descarta esta carta.
(Total contado = 1+1+3+2+2+1+2+1+1+1+1+2+1+1 = 20 ✔)
Cómo se roban Sanciones: ver reglas Foul Play en rules.txt (expulsión/ficha silbato -> robar Sanción).

## ESTADIOS (10, pos 0-9; tarjeta apaisada: franja izq con premios de zona SUPERIOR / INFERIOR del estadio, franja der con la regla simétrica en ambos extremos)
Notación: bonus = premio extra de zona que se suma al del Momento colocado encima (arriba/abajo = extremos de la franja izq). F=fan(bandera roja), S=icono estrella plateada (Jugador estrella), H=casco dorado (mejora de equipo).
0 Cúpula Mortal Nehekhara: bonus arriba S, abajo F. Regla: LÍMITE jugadores = 2 (círculo-casco con "2" + flecha izq: máx 2 por zona; sanción por cada exceso).
1 Coliseo Revista Spike!: bonus arriba F, abajo F. Prohibido: foul/puño.
2 Estadio del Lobo Blanco: bonus arriba FF, abajo F. Límite jugadores = 3 (flecha izq).
3 Puerto Bilbali: bonus arriba H, abajo F. Prohibido: placaje (explosión).
4 Campo de piedra Ogham: bonus arriba FF, abajo F. Prohibido: sprint (flecha).
5 Estadio Barak-Var: bonus arriba F, abajo F. Prohibido: regeneración (huesos).
6 La Parrilla de Ghrond: bonus arriba F, abajo S. Rango Poder de estrellato impreso: flecha IZQ + estrella "2" => máx 2 (sanción si un jugador tiene >2). [lectura de flecha como <=; confirmar]
7 Viejo Estadio Altdorf: bonus arriba F, abajo H. Rango: estrella "2" + flecha DCHA => mín 2 (sanción si <2).
8 Estadio FAN: bonus arriba F, abajo S. Prohibido: trampa (calavera) [trampa opcional ahí, según regla].
9 Castillo Waldenhof: bonus arriba icono Cuadro técnico (garra bronce), abajo F. Prohibido: icono "Cuadro técnico/garra" (círculo con puños-garra; = habilidad de contrato/otra?; asumir icono de habilidad Cabalvisión/Contrato) [DUDA].
Todas las reglas: "sanción cada vez que se usa/infringe" (Foul Play: robar Sanción).

## MOMENTOS — CORRECCIONES tras releer pos 0-23 con zoom (sheets momento_estelar_00..05)
LEYENDA DEFINITIVA: F=aficionado (bandera roja), S=Jugador estrella (estrella plateada), T=Mejora de EQUIPO (casco dorado), U=Mejora de CUADRO TÉCNICO (icono bronce con pinchos), K=Contrato (bola de cristal). "/" = a elegir uno u otro conjunto (el ganador elige).
Confirmadas: 0,1,2,3,11,12,13,14,16,17,18,19,20,21,23.
Corregidas: 8 Agallas desde la tumba: L F; C K+F; R T. | 9 Empalamiento lateral: L K; C S+2F; R S. | 10 Doble derribo: L 2F; C F/(2U); R S. | 15 Falta personal: L -; C 5F; R - (zonas laterales vacías). | 22 La sabandija artera: L 2F; C (2F)/(2T); R 2S.
Pos 24-46: lectura previa sin marcas "?" salvo las del texto; se mantienen. Las zonas vacías (-) existen (15, 17: solo premio central).
Releídas también 24-46 con zoom: TODAS confirmadas tal como la lectura previa (con la leyenda T=casco/equipo, U=bronce/cuadro técnico). Solo queda sin re-verificar el sheet 01 (pos 4-7), sin marcas de duda.
=== LECTURA DE CARTAS COMPLETA (equipos, estrellas, momentos, spike, cuadro técnico, mejoras de equipo, sanción, estadio). Los .obj (dados/fichas/árbitro) se ignoran: la distribución de dados y fichas ya está en las notas. ===
SIGUIENTE FASE: motor de juego (JS, un solo fichero), IA, UI móvil. Plan: scripts/build_data.py -> game/data.js (cartas+texto+efectos codificados), atlas de imágenes reducido; game/engine.js; game/ai.js; game/ui. NO publicar artefactos hasta que el usuario lo diga.

## MAPA CARTA->ROL DE EQUIPOS: scratchpad/teams_map.json (12 equipos, 12 cartas c/u verificadas visualmente; pos = posición en catalog.json dentro del mazo "Mazo de X"). Previews en prev/teams/.
Pendiente de mapear: pos->nombre de los mazos de estrellas (100) por imagen (usar sheets estrella_*; el orden de lectura en NOTES es el orden de las hojas, 4/hoja: pos=4*hoja+columna).
HECHO: scripts/teams_spec.py = stats/habilidades/claves de capacidad/derribado de los 12 equipos (validado contra teams_map.json). Claves de capacidades a implementar en engine: guard,dauntless,dirtyPlayer,dodge,dodgeCarrier,dumpOff,fend,frenzy,frenzyBoth,juggernaut,safeHands,standFirm,stealBall,pilingOn,blitzFan,scoreFanIfCarrier,tackleWinFan,tackleWinCheat,minotaurRetaliate,ratOgreLook,bloodthirst,alwaysHungry,spreadDisease,rotOfNurgle,immobilize,hardHead,trample,loner,throwTeammate,bomber,surge,sneak.
SIGUIENTE: mapa pos->estrella (4 mazos x 25) y scripts/build_data.py.
HECHO: stars_map.json (100 estrellas pos por mazo, independientes agrupados por rol).
HECHO: scripts/stars_spec.py (stats estrellas) validado vs stars_map.json.
HECHO: scripts/atlas.py -> game/atlas/{team,star,tupg,moment,spike,staff,stadium,penalty}.jpg (celdas 160x248, 10 cols) + manifest.json (clave 'deck|pos'->[atlas,col,row]); total ~3.7MB. SIGUIENTE: game/data_cards.js (momentos, spike, cuadro técnico, mejoras equipo, sanción, estadios codificados) y engine.js (núcleo: estado, fases, placaje, fichas) probado en Node.

## ESTADO MOTOR (turno actual)
- game/engine.js = núcleo con generadores y prompts (g.prompt / g.answer). Implementa: setup (mazos, Spike! 2T+2H+BloodBowl, 2 jug: 3T+BB), Mantenimiento, turnos (commit/pass/acción), habilidades (trampa/pase/sprint/placaje), placaje exacto (dados 2/1/2, dauntless, dodge, guard, juggernaut, fend, piling on, frenzy, nerves of steel, stand firm, sure hands, dump-off, dirty player), Marcador (fichas expulsión→bandera→poder, ganador, empates, pagos highlight/torneo, solo 1 equipo cobra todo, limpiar campo), pila de mejoras (freebooter), fin (fans, desempate por mejoras, suspensión).
- game/test_core.js: partidas aleatorias 2-5 jug OK con datos stub. game/data_core.json = equipos+estrellas+momentos (build_data.py).
- FALTA en data/engine: D.teamUpgrades[team] (6 cartas c/u con efectos), D.staff (56), D.penalties (20), D.headlines (16; 'imm' = draw2|star|moment; week flags: double,rain,noGuard,max3,violence,tackleBonus...), estadios (10, reglas), contratos K (se ignoran por ahora), balones encantados, habilidades de derribado/regen/foul, sanciones resolver, ficha PEN al revelar (ahora no roba Sanción), habilidades de marcador de estrellas, árbitro corrupto, enfermedad/sangre, efectos de mejoras (registro getActions/scoreAbilities/endAbilities), IA, UI.
- Decisión: partida por defecto con TODAS las expansiones activadas (47 momentos, 56 cuadro técnico, 6 torneos del pool, 16 titulares).

## ESTADO MOTOR (actualización)
- HECHO y probado (test_core.js 2-5 jug OK): game/effects.js = sanciones (20: resolución por clave; persistentes yellowCard/karma/caught/shortTeam/shortStaff/pumpkin), titulares (flags week: double,cursedBall,violence,blackout,rain,scavengers,rivalry,luckyStand,tackleBonus,bets,max3,foulInstead; imm: star,moment,draw2; 'ritual' NO implementado), estadios (bonus de zona L/R, ban de habilidad→sanción en cola, trampa opcional si ban=cheat; maxPlayers/min/maxPrinted/staffIcon AÚN SIN aplicar), cola de sanciones (queuePenalty/flushPenalties al final de Revelar mejoras), ficha PEN revelada → sanción.
- scripts/misc_spec.py (PEN, HEAD, STAD) → data_core.json (build_data.py).
- Decisión: estadio: arriba=zona L, abajo=zona R; sanciones del estadio se roban al momento y se resuelven al final de "Revelar pila de mejoras".
- FALTA: team upgrades (72) + staff (56) con efectos y nombres/img (hooks: getActions, scoreAbilities, endAbilities, respuestas), habilidades de derribado/regen/falta, contratos, balones encantados, árbitro corrupto, enfermedad/sangre, capacidades de estrellas/jugadores restantes, maxPlayers/rangos de estadio, ritual prepartido, IA, UI.

## INFRAESTRUCTURA DE MEJORAS (engine.js, hecha y probada)
Cada carta de mejora (def) lleva def.key; BB.FX[key] = {on:{evt:{cond,auto,free,info,run*}}, act:{can,run*}, score*(g,c,m,card), power(g,c,m,card)->n, afterTotals*(g,c,m,tot,card), afterWinner*(g,c,m,{winner,draw,ranking,tot,cs},card), tieWin:true, end*(g,c,card)}.
- Eventos fire(evt,ctx): tackleDeclared{att,tar,m,c,tc,attBonus,tarBonus,forceGreater,oneDie,cancel}, diceRolled{dice,reroll,applyBoth}, guardUsed/tackleHitPending/tackleSuccess{att,victim,m,wasCarrier,wasStanding}, tackleResolved{res}, tacklerDown, downed{p,m,src,byTackle}, woundedBy{src,p,m}, injured{p,m,src}, ejected{p,m}, committed{p,m,c}, stoodUp.
- Respuestas con coste agotan la carta; 'free' no agota; 'auto' no pregunta (prompt {type:'respond'}). g.pick(i,label,options,optional) genera prompt {type:'pick'}. g.turn={coach,player,m} = jugador asignado este turno.
- Acciones: availableActions(c) lista mejoras con fx.act.
PENDIENTE: escribir game/upgrades_team.js (72 mejoras de equipo) y upgrades_staff.js (56) registrando BB.FX; datos D.teamUpgrades/D.staff con {name,key,img}.

## ESTADO (upgrades base hechas)
- HECHO: game/upgrades_team.js = BB.FX de 36 mejoras de equipo (humanos, enanos, elfos_silvanos, orcos, skaven, caos) probadas con stat_test.js (60 partidas, sin errores). scripts/upgrades_spec.py = nombres/keys/img de las 72 (D.teamUpgrades en data_core.json). Engine: eventos replenished/endOfTurn, flip de momento, Grifonade/Agente de compras.
- ORDEN SIGUIENTE: (1) infraestructura derribado/regen/falta/sangre/enfermedad en engine (downedSkills hook ya llamado en hit; doFoul; tokens de sangre/enfermedad por matchup/jugador; poder por fichas) ; (2) 36 mejoras restantes (elfos_oscuros, enanos_del_caos, goblins, no_muertos, nurgle, vampiros: keys en upgrades_spec.py); (3) cuadro técnico 56 (upgrades_staff.js; textos en NOTES.md pos0-55); (4) capacidades de jugadores/estrellas restantes (claves en teams_spec/stars_spec); (5) contratos+balones encantados+árbitro corrupto+estadios maxPlayers/rangos+ritual; (6) IA (game/ai.js); (7) UI HTML iPhone 14 Pro con atlas.

## ESTADO (abilities.js hecho)
- HECHO: game/abilities.js: habilidades de derribado (orden = array def.downed; se ignoran con lluvias/doble 'down'), regeneración (2 dados, éxito con cara X 'self'; Altar impío cambia a 'miss'; eventos regenDeclared/regenRolled/regenerated/regenFailed con ctx{altar,reroll,success,fanOnFail}), Falta (foulTarget/foulCard prompts), capacidades: blitzFan,tackleWinFan,tackleWinCheat,cheatOnTackleWin,bloodOnTackleWin,bloodthirst,bomber,ratOgreLook,trample,minotaurRetaliate,hardHead (decisión: dos dados 'down'=25%),fan2OnWound,rotOfNurgle,reviveOnWound,fanOnWound,cheatWhenDowned,spreadDisease,hypnoticGaze,immobilize,hatred,stealBall,sneak. Sangre (p.blood, suministro 6) y Enfermedad (p.disease; m.disease en centro; pasa al jugador que entra; suministro 6) en engine (poder -1/+1).
- Probado: test_core.js, stat_test.js, chk.js.
- FALTA: 36 mejoras restantes (eo_*, ed_*, go_*, nm_*, nu_*, va_*), cuadro técnico 56, capacidades de estrellas restantes (stars_spec abilities no implementadas: ver claves), contratos, balones encantados, árbitro corrupto, estadios maxPlayers/rangos/staffIcon, ritual, IA, UI.

## ESTADO (upgrades_team2.js hecho)
- game/upgrades_team2.js: BB.FX de las 36 mejoras restantes (eo_*, ed_*, go_*, nm_*, nu_*, va_*). test_core/stat_test/chk OK.
- Engine: hasAb admite p.grant, silenced se limpia en endOfTurn, evento 'skillUse' en useIcon (icon mutable).
- Siguiente: cuadro técnico (56): scripts/staff_spec.py + game/upgrades_staff.js + D.staff en build_data.py.

## ESTADO (cuadro técnico hecho)
- scripts/staff_spec.py (56 cartas, marca F/SD), D.staff en data_core.json (name,key,exp,img). game/upgrades_staff.js = BB.FX de todas. Tests (test_core/stat_test/chk) OK con staff real.
- Engine nuevos eventos/hooks: penaltyDrawn{c,p,cancel} (receivePenalty), cheatAssigned{c,p,m,t}, payoutSection{c,i,items,m,replace}, FX.scoreStart(g,c,ms,card), Creador/Ventaja roban +1 en payItem. Staff deck se filtra por opts.expansions (def.exp).
- Decisiones: Hechicero fallo(blanco)=cae un jugador propio (elige el dueño); Animadoras/Repartiendo estopa se evalúan por enfrentamiento (Animadoras 1 vez por ronda, primer enfrentamiento válido); Potencia compara contra el siguiente clasificado.
- SIGUIENTE: capacidades de Star Players (stars_spec abilities no implementadas), luego contratos/balones encantados/árbitro/estadios/ritual/fuerza de voluntad, IA, UI.

## ESTADO (abilities_stars.js hecho)
- game/abilities_stars.js: capacidades de las estrellas restantes (spikeLook/peek, reviveOnOppPass, gatherCheats, carrierFan2, cheatToWoundingTackler, fanOnBecomeCarrier, peekOppCheat, noGuardForOpp (engine), bigWinFan2, cheatBothOnTackleWin, reviveOnCarrier, scoreCenterBallCarrier/takeCenterBall, replaceWhenTackled, cheatOnBallChange, moveExpulsions, fanOnCarrierDown, discardOtherCheat, rashnakSacrifice (+1 sangre: suposición), relocateOnCarrier, escapeOnFailedTackle, dumpOffAnywhere (engine+ballChanged), knockdownSmall, moveRevealedCheat). nervesOfSteel/loner/etc. ya existían.
- Engine: checkBall()/evento ballChanged{m,from,to}, iconUsed, ctx.wasCarrier en downed/injured, hooks starPlayed/preEject/starAfterWinner/scoreAbilities.
- Tests OK (test_core, stat_test, chk).
- SIGUIENTE: contratos (K, 15) + balones encantados (12) + árbitro corrupto + estadios (maxPlayers/minPrinted/maxPrinted/staffIcon) + ritual prepartido + Fuerza de voluntad; luego IA (game/ai.js) y UI.

## ESTADO (contratos/estadios/ench hecho)
- Contratos: this.contracts (15 fichas, 2x6,3x4,4x3,5x2) se roban con payItem K; al final de partida (tras endAbilities) se revelan y suman fans; suministro vacío => 1 fan (SUPOSICIÓN).
- Estadios: stadiumCheck(p,m) (maxPlayers por zona, maxPrinted/minPrinted por def.up) pone sanción en commit/movePlayer. staffIcon (Waldenhof) SIN implementar (ambiguo).
- Balones encantados: opts.enchanted (por defecto false): fichas star(+1 poder al portador)/fan(2 fans al portador en marcador)/sprint/tackle (distribución 3 cada una = SUPOSICIÓN); sprint/tackle usable al volverse portador (extras.js).
- NO implementados: Ritual prepartido (2º balón; modelo de 1 balón por enfrentamiento) y Árbitro corrupto (reglas opcionales); Fuerza de voluntad = +1 si hay sangre (aprox.).
- SIGUIENTE: IA (game/ai.js) para todos los tipos de prompt, luego UI iPhone (HTML único con atlas base64).

## ESTADO (ai.js hecho)
- game/ai.js: BB.AI.answer(g,prompt) cubre todos los tipos de prompt (turn, tackle, action, chooseDie(-1=default), dodge, guard, fend, pick, respond, draft, either, freebooter, useDowned, foul*, stealBall, discard*, passKeep, skillSet, tieBreak, dumpOff, throwTeammate, pumpkin*, redCard, returnUpgrade, optionalCheat, foulInstead, cursedBallPick, blackoutPick, yellowPick, standOne). game/ai_test.js: 48 partidas 2-5 jug (con y sin balones encantados) terminan, 0 prompts sin respuesta.
- Formatos de respuesta: turn {pid,m,zone}|{pass:true}; tackle {target}|{skip}; action {id}|{skip}; draft = índice; either = índice; skillSet = índice; respond = bool; pick = id|null.
- SIGUIENTE: UI iPhone 14 Pro (390x844) — un único HTML (game/ui.html -> build a dist/blood_bowl.html con engine+datos+atlas base64). Pantallas: setup (equipos, nº jugadores 2-5, vs IA), tablero de enfrentamientos (momentos+estadios rotados+torneo), mano, prompts modales por tipo, log, marcador. NO publicar artefacto.

## ESTADO (UI hecha, v1)
- game/ui.js + game/ui.css + scripts/build_html.py (`python3 -I scripts/build_html.py`) => dist/blood_bowl.html (5.2MB, autocontenido: engine, datos, atlas base64). Setup (2-5 jug, equipo, balones encantados), tablero por enfrentamiento (momento+estadio+zonas con cartas, derribados rotados/grises, balón, fichas), mano, hoja inferior por prompt (turn, action, tackle, chooseDie, dodge, guard, fend, respond, pick, draft, either, useDowned, skillSet, foul*, stealBall, passKeep, dumpOff, freebooter, tieBreak, discard*), zoom de cartas, mejoras, log, fin de partida. AUTO (IA decide por el humano): pumpkin*, blackoutPick, standOne, cursedBallPick, yellowPick, throwTeammate, redCard, returnUpgrade, optionalCheat, foulInstead.
- Probado con playwright 390x844: partidas completas vía UI sin errores (scripts de prueba: /tmp/claude-0/play.js, shot.js). Capturas en prev/ui_*.png.
- NO publicado como artefacto (instrucción del usuario). Entrega pendiente hasta que el usuario lo pida / al terminar.
- PENDIENTE (pulido): auditoría de reglas vs rules.txt (ver lista de suposiciones/gaps arriba), Ritual prepartido, Árbitro corrupto, staffIcon Waldenhof, verificar icono de "Cruzar la línea", UI: ritmo de IA (animación/log por jugada), confirmación de acciones con cartas ya jugadas, guardar partida (localStorage), mostrar tus fichas de trampa, vista de pila de mejoras.

## ESTADO (auditoría de reglas hecha)
- Auditado rules.txt completo vs engine: sin discrepancias salvo: (a) portador movido: ahora el dueño elige nuevo portador (ballChoices en checkBall) — corregido; (b) variante Temporada abreviada (mejoras iniciales) NO implementada; Temporada extendida (6) sí, opción en UI; (c) "Cruzar la línea" verificado = sprint<->falta (puño).
- UI: guardado/continuar por replay determinista (localStorage bb_save), ticker de log, temporada extendida.
- Gaps documentados (opcionales/ambiguos): Ritual prepartido, Árbitro corrupto, staffIcon Waldenhof, Fuerza de voluntad aprox.

## ESTADO (árbitro corrupto hecho)
- opts.referee (UI: "Árbitro corrupto"): el primero lo coloca tras preparar momentos (pick); al comprometer en su enfrentamiento el jugador recibe 1 ficha boca arriba (t.ref) y el árbitro avanza def.up casillas hacia Spike! (tope en el último enfrentamiento = interpretación de "saltar al más lejano"); al inicio de Marcador cada equipo allí sin ficha boca arriba recibe 1 sanción y se retiran las fichas t.ref. Indicador ⚖ en el enfrentamiento. Tests OK. AI guard robustecida.

## Cierre de huecos (sesión final)
- Temporada abreviada: engine.startingImprovements (4 estrellas→2, 1 mejora de equipo, 3 de cuadro técnico→1, revelar); opción en UI (rounds=4).
- Waldenhof: la prohibición es el icono PASE (verificado en la imagen de la carta): rule.ban='pass'.
- Ritual prepartido: 2º balón (m.ball2, m.nb=2) en los 2 primeros momentos (3 con balones encantados); helpers holds/slotsOf/slotOf/freeSlot/ownsBall/chooseSlot en engine; efectos que mueven/sueltan balón preguntan qué balón; puntuación suma por balón; empate con 2 propietarios distintos = empate.
- Fuerza de voluntad: sigue aproximada (texto ambiguo; el libro base no tiene fichas de Sangre).

## Revisión carta a carta (final)
Verificados contra imágenes: titulares, estadios, sanciones, momentos, mejoras de equipo/cuadro técnico. Correcciones: Estadio del Lobo Blanco (bonus L=1 bandera, R=2), Doble derribo, Recl. club de fans (5), Esquivar (1 dado), Favoritos, Bajito y testarudo, Maleficio, Waldenhof=PASE. Lluvias verificado (applyBoth + downedSkills). Pendiente de repaso visual: cartas de jugadores de equipo y estrellas.
Revisión jugadores (equipos+estrellas): corregidos iconos de derribado (Necrófago, Enanos del Caos, Doktor Dolorr, Nobbla, Max, Lucius, Jibber: trampa/pase según imagen), Cártilago (sprint/placaje a elegir), Phobos, Puntiagudo (+pase), Blitzer humano obtiene PASE y Bailarín guerrero SPRINT tras placaje con éxito (antes se daba 1 fan). Pendiente: ficha del glifo "obtiene" en Blitzer/Bailarín es lectura visual (icono pase/sprint).

## Legendaria (Ytrom, Legendary Edition) — expansión fan, inglés
Material nuevo: JSON TTS 2a6f5f0c (77 mazos), x_leg/a1..a5 (imágenes), PDF libro de equipos (x_leg/new.txt, new_c.txt = texto limpio), 
21 equipos nuevos: Elfheim Eagles (Elven Veteran: cartas Veterano al ganar mejora de equipo), Norsca Rampagers (Norse), Praag Changelings (Kislev), Mongrel Horde (Renegade), Oldheim Ogres (Ogre; lanzar snotling), Khorne's Killers, Amazon All-Stars, Sotek's Word (Lizard), Lustria Croakers (Slann), Galadrieth Gladiators (High Elves), Bright Crusaders (Bretonnian), Greenfield Grasshuggers (Halflings: fichas Comida x15), Neter-Khertet (Khemri: Inmortalidad + habilidad/capacidad Faraón), Underworld Creepers (Piedra bruja), Bruendar Grimjacks (Necro: Fases lunares Morrslieb/Mannslieb + cambio de fase obligatorio), Midden Moors Marauders (Slaanesh: fichas Seducción), Drakwald Beasts (Tzeentch: 11 Mutaciones, Pink Horror→2 Blue Horrors), Frozen Phantoms (Ethereal), Orcland Raiders (Black Orcs: 3 fichas CHOMP!), Evil Gitz (Squigg: Giant Squig 2 cartas, Ingest), Bögenhafen Barons (Imperial: 3 Banners Gloria/Fuerza/Prestigio).
7 ligas de estrellas (25 c/u): CABAL, WOA, ALL, AFI, TCD, FFS, NAF. + Torneos Legendarios (24), Cuadro técnico 49, Cheat tokens 38.
Pipeline: scripts/leg_cat.py -> leg/full/NNN.png (+_g) y leg/cards.json (face,pos,decks{deck:copias},ocr eng).
Progreso: upgrades 382-399 transcritas (khemri,slaanesh,bretonnian)
Progreso: upgrades 382-423 transcritas (hasta halflings); formato legspec/upgrades.txt
Progreso: upgrades hasta 453 (ethereal). Siguiente: 454-477 (norse,kislev,khorne,ogre),545-550 amazon,776-781 tzeentch,835-846 imperial/blackorcs
Progreso: upgrades hasta 477 + 545-550 (faltan tzeentch 776-781, imperial 835-840, blackorcs 841-846)
Progreso: TODAS las mejoras de equipo nuevas (16+ equipos) transcritas en legspec/upgrades.txt (excluyendo mazos base con nombre distinto). Siguiente: cartas de jugador de equipos nuevos (551-... ), estrellas, torneos 847-870, staff 871-882, mutaciones 788-798
Progreso: mutations.txt hecho (788-798). Nota: 782 = Human Adept Lineman (Tzeentch deck)
Progreso: players.txt hasta id 586 (lizard,slaanesh,elven veteran,high elves,halflings,necro,1 khemri). Siguiente: 587..
Progreso: players.txt hasta 625 (marcados ? = revisar). Siguiente: 626..
Progreso: players.txt hasta 634.
Progreso: players.txt hasta 664 (khorne ok; bretonnian lineman 660-664).
Progreso: players.txt hasta 694.
Progreso: players.txt hasta 703.
Progreso: players.txt hasta 733 (+Norse 704-707). Siguiente: 782-787, 799-813 (Tzeentch, Kislev, Imperial, Black Orcs) y estrellas.
Progreso: players.txt hasta 801 (Tzeentch ok).
Progreso: players.txt hasta 810.
Progreso: players.txt hasta 813 y estrellas FFS 599-604.
Progreso: FFS hasta 613.
Progreso: FFS completo (599-619); CABAL 635-637.
Progreso: CABAL hasta 646.
Progreso: CABAL completo 635-655. Siguiente WOA 668-688.
Progreso: WOA hasta 676.
Progreso: WOA hasta 685.
Progreso: WOA completo, ALL hasta 713.
Progreso: ALL hasta 722 (falta 723-728 ya vistos? no: 723-728 = ids no listados; revisar catálogo).
Progreso: ALL completo 708-728 (723 deck ALL), AFI 724-728?,734-736. (Decks: verificar con cards.json 'decks').
Progreso: players.txt hasta 745.
Progreso: players.txt hasta 754.
Progreso: players.txt hasta 763.
Progreso: players.txt hasta 772.
Progreso: players.txt hasta 819.
Progreso: players.txt hasta 828.
Progreso: players.txt COMPLETO (ids 551-834 salvo revisión '?'). Siguiente: torneos 847-870 (imagen), staff 871-882.
Progreso: torneos 847-855 transcritos (legspec/tournaments.txt); iconos B(huesos cruzados)/X(calavera) como premio: significado por determinar.
Progreso: torneos 847-864 transcritos.
Progreso: torneos 847-870 completos (legspec/tournaments.txt).
Nota: players.txt deck column corregida por rangos de cards.json (FFS 599-619, CABAL 635-655, WOA 668-688, ALL 708-728, AFI 734-754, TDC 755-775, NAF 814-834). Staff 871-882 = 'Sudden Death Staff Upgrade'; base 'Staff Upgrade Base Game + Expansions' 335-882. Skaven Deck 883-894 a comparar con base.
Progreso: datos de cartas completos salvo revisar Underworld 591/592/594/595 (distintos) y filas '?'. Siguiente: scripts/build_leg.py (copies desde leg/cards.json 'decks').
Underworld 591/592 y 594/595 duplicados añadidos; Warpstone: hex número = umbral; downed icons también con umbral.
build_leg.py OK -> game/data_leg.json (21 equipos, 7 ligas, upgrades, mutaciones, torneos). Siguiente: atlas/zmap LEG, motor.
leg_img.py OK: atlas leg + zmap LEG|id. Siguiente: motor.
merge_leg.py -> game/data_all.json (teams+league, stars, teamUpgrades key lg_<id>, mutations key mu_<id>, legTournaments, union). Ligas: CABAL=elfheim,norse,kislev; WOA=renegados,ogros,khorne; ALL=amazonas,lagartos,slann; AFI=altos_elfos,bretonia,halflings; TDC=khemri,underworld,necro; FFS=slaanesh,tzeentch,etereos; NAF=orcos_negros,squigg,imperio. build_html ahora usa data_all.
Motor: engine.js usa data.union y todos los mazos de estrellas; test_leg.js (equipos LEG con data_all) corre sin crash pero SIN capacidades/mejoras nuevas implementadas aún. Elfheim: sin mejoras de equipo (veteranos). Siguiente: implementar capacidades por lotes en game/legendary.js (+ añadir a build_html).
Lote1 hecho en engine.js: savage, honourable, rugby, hatred, stunty(=sneak), frightening(silence), immortal, imposing, interception, notice popup (UI+AI), frantic=frenzyBoth. 
game/legendary.js creado (PLAYED/ON, CARD_PLAYED por clave c<id>, G.legOn). Keywords implementados además: dive, trained, thwack, prehensileArm/Tail, longLegs, poison, stripBall, thickBones, terrifyingShout, bonehead, widows, captain, rugby. 96 cartas con capacidad individual 'c<id>' por implementar.
- 2026-11-22T20:28:34Z Lote B (≈45 cartas individuales: 553,554,557,558,570,587,600,603,604,622,624,632,637,640,641,643,670,672,677,680,681,689,693,706,708,709,711,721,723,726,727,728,737,742-745,748,750,753,767,773,774,814,818,827) en legendary.js; test_core/test_leg OK. Pendiente: mecánicas globales (Food, Banners, Chomp, Seduce, Warpstone, Moon, Veteran, Mutaciones, Pharaoh, Giant Squig), mejoras lg_*, torneos legendarios, UI/IA, comparativa final.
- 2026-11-22T20:29:55Z Food (15 fichas: 3 +1 afic. [interpretación del icono 'ganar inmediatamente'], 2 nada, 6 +1, 2 +2, 2 -2), Luna Morr/Mann (580,583,584,585, MORRCHG/MANNCHG al final), peekSwap 570 implementados; tests OK. Pendiente: Pharaoh/Immortal 586-590, Warpstone 591-598, Banners, Chomp, Seduce, Mutaciones, Squig, Veteran, lg_*, torneos, UI/IA, test dirigido de cartas.
- 2026-11-22T20:31:09Z Faraón (586,589,590), Inmortal, Warpstone (591-598, umbrales vía hasAb/WGATE, downed dW), Cabeza dura, Rot, Esqueleto 588 implementados; tests OK. Pendiente: Banners, Chomp, Seduce, Mutaciones/Horrors, Squig/Ingest, Veteran, lg_*, torneos, UI/IA, test dirigido.
- 2026-11-22T20:32:50Z Banners (Fuerza/Prestigio/Gloria; 804,808), Chomp! (811-813, cancela el siguiente icono rival), Seduce/Succubus (559) implementados; tests OK. Pendiente: Mutaciones/Horrors, Squig/Ingest, Veteran, lg_*, torneos, UI/IA, test dirigido.
- 2026-11-22T20:34:45Z Mutaciones (788-798, mazo por entrenador), Horrors (783-787, Blue en reserva) implementados; game/smoke_leg.js: partidas aleatorias con equipos LEG, cuenta apariciones de mecánicas; sin errores.
- 2026-11-22T20:37:27Z Giant Squig/Ingest (629,630,633,634; falta descarte de parte suelta al inicio del turno -> UI), Veteranos Elfheim (payItem T -> vetUpgrade; n=nº de mejoras de equipo ganadas, interpretación) implementados. Evento nuevo scoreEnd tras ganador; mutaciones/comida/seducción se limpian ahí. Auditoría: faltan handlers c555,568,573,602,607,608,636,645,651,669,710,713,740,741. smoke_leg.js acepta TEAMS=a,b.
- 2026-11-22T20:38:43Z Lote C: 555,568,573,602,607,608,636,645,651,669,710,713,740,741,814(savage) implementados (573 aproxima 'fallo' al evaluar dados: chooser/nDice añadidos a diceRolled). Pendiente: Freebooter, descarte parte suelta Squig, lg_* (96 mejoras), torneos legendarios, UI/IA/selección de equipos, test dirigido, comparativa final.
- 2026-11-22T20:41:20Z game/upgrades_leg.js creado (cargado desde legendary.js y build_html): mejoras lg_382-423 (Khemri, Slaanesh, Bretonia, Necro, Underworld, Lizard, Halflings). Motor: eventos actionDeclared/actionResolved/moonChange/foodGained, hit.skip en tackleHitPending, m.steal (Ofrenda), m.extraC (Todo o nada), p._toTop, p.pwr se limpia al terminar el enfrentamiento. Pendiente lg_424-477, 545-550, 776-781, 835-846; Freebooter; torneos; UI/IA.
- 2026-11-22T20:44:13Z upgrades_leg.js: lg_424-477 añadidos (Renegade, HighElves, Squigg, Slann, Ethereal, Norse, Kislev, Khorne, Ogre). Motor: wouldDown/wouldInjure (cancelables), m.noBall (slotsOf vacío), legMaintAsync, diveFailed, rotateMatchup, p._skipDowned. Interpretaciones: 449 Posesión (parcial: mueve al espectro rival; robo de pago no implementado), 428 Recruiting Agent y 447 sin hook de fichaje pendiente de revisar, 465 cuenta estrellas con def.team kislev/norse. Mimetismo comprueba can(). smoke 300 partidas sin errores. Pendiente: 545-550, 776-781, 835-846 (+ lg_428 reclutar estrellas), torneos, Freebooter, UI/IA, test dirigido.
- 2026-11-22T20:45:45Z upgrades_leg.js COMPLETO: las 120 mejoras lg_* tienen FX (545-550 Amazon, 776-781 Tzeentch, 835-846 Imperial/BlackOrcs; 779=copia de 776; 406/410 vía G.warp, 428 vía payItem S, 447 vía legMaintAsync). Nuevo evento scoreFinal (tras pagos) para limpiar mutaciones/comida/seduce/chomp/Kemath; scoreEnd solo cierra _scoring. Freebooter ya existía en el motor. Pendiente: 449 (robo de pago), torneos legendarios, UI/IA/selección de equipos, descarte parte suelta Squig, test dirigido, comparativa.
- 2026-11-22T20:47:08Z Torneos legendarios: parse_items en build_leg (W/R/L estructurados Wi/Ri/Li); engine usa D.legTournaments (24, final=The Blood Bowl 7F/4F/2F) cuando algún entrenador tiene equipo LEG (opts.legTournaments=false lo desactiva). Interpretaciones: X=ficha de trampa (calavera), B=ficha de Sangre (huesos cruzados), 859 LOSE=PEN (como carta base), 866 LOSE=PEN. payItem X/B añadidos.
- 2026-11-22T20:47:27Z Giant Squig: parte suelta descartable al inicio del turno (prompt turn.squig + botón UI; G.squigLoose/squigDiscard).
- 2026-11-22T20:50:34Z Bundle HTML reconstruido (sin publicar) y probado en Chromium: 33 equipos, 30 partidas LEG sin errores (/tmp/pw.js). game/test_cards.js: fuerza cada carta LEG (262 ids; 629 no se juega sola por diseño) y cada mejora lg_* (115/120 ejecutadas; 402,406,410,428,447 no tienen hook ejecutable propio o dependen de Luna): 0 excepciones. game/test_leg_sem.js: 19 comprobaciones semánticas (Warpstone, Comida, Chomp, Estandartes, Mutación, Luna, Faraón, Ingest) OK.
- 2026-11-22T20:51:51Z Carta 449 completa (robo de pago). Informe final: INFORME_LEGENDARY.md. HTML reconstruido y probado en Chromium; NO publicado.
- 2026-11-22 búsqueda profunda B/X/859/866: mirando las imágenes reales (leg/full/859,866,850,851). 859 LOSE = 1 estrella (S), NO sanción; 866 LOSE = vacío (nada). Calavera dorada (X) y huesos cruzados (B) NO están definidos en PDF, reglamento, catálogo ni OCR; se mantiene interpretación X=ficha de trampa, B=ficha de Sangre.
- 2026-11-22 22:xx revisión carta por carta completada: SPREE/OVERRUN/FRAIL/FEND/561/Tail/423/453 corregidos; tests ok (23 sem). Pendiente solo definiciones externas (B/X, '?').
- 2026-11-22 búsqueda web (BGG bloqueado, LaBSK y Steam sin info): B/X y '?' siguen sin definición externa accesible. Steam workshop 2029888812 (autor Ytrom): Veteranos = como mejoras de equipo, se roba y elige al ganar mejoras (coincide con vetUpgrade). Aclaraciones oficiales en BGG hilo 2614642 pág.1 (inaccesible desde aquí).
- 2026-11-22 PvP + IA adaptativa: game/learn.js (política de turno softmax lineal con REINFORCE, bandido contextual para decisiones opcionales, perfil del rival humano, aprendizaje por ronda y por partida, persistencia localStorage 'bb_ai', export/import, L.train autojuego), game/train.js (entrenamiento Node con punto de control; learn_init.json embebido, 96% victorias vs heurística en 600 partidas independientes), game/net.js (WebRTC DataChannel, códigos copiar/pegar, sin servidor), ui.js (pantalla online, panel IA, REC.ai para reanudar partidas con IA aprendida de forma exacta, espera del rival). Motor determinista lockstep: solo se envían respuestas. IA aislada del azar de la partida en solitario (g.rnd=L.rng); en PvP modo 'static' con azar compartido; AI.suggest no consume azar. Tests: /tmp/pvp.js (2 navegadores, partida completa idéntica), /tmp/solo.js (reanudación exacta, aprendizaje, entrenamiento UI). Limitaciones: sin TURN (redes muy restrictivas), sin reconexión, manos ocultas solo por UI (cada cliente simula toda la partida).

## IA con niveles Fácil / Medio / Difícil (autoaprendizaje en los 3)
- `game/learn.js`: `LEVELS` = parámetros por nivel (sharp = escala de los logits, T, eps de exploración del bandido, rasgos enmascarados, `dev` = desviación máxima de θ respecto a la heurística inicial). Fácil: sharp .08, eps .5, sin rasgos de rival/final; Medio: sharp .3, eps .28; Difícil: sharp 1, eps .04, todo.
- Cada nivel tiene sus propios datos (`L.datas[nivel]`, localStorage `bb_ai_facil|medio|dificil`; `bb_ai` antiguo migra a Difícil) y aprende por REINFORCE + bandido solo en su nivel; el perfil del humano se actualiza en los tres.
- Nivel por partida: `g._lv[i]`; se guarda en `REC.level` y se restaura al continuar la partida. PvP sigue en modo estático (sin niveles).
- UI: selector de nivel en la pantalla inicial; el panel «IA adaptativa» entrena/exporta/importa/reinicia por nivel (exportación v2 con los 3).
- `game/train.js <nivel|all> [partidas] [salida]` preentrena; resultado embebido (`learn_init.json` = {facil,medio,dificil}).
- Verificación (150 partidas, 2 jugadores, asientos alternos): vs heurística base fácil 81%, medio 92%, difícil 99%; medio gana a fácil 69%, difícil gana a medio 62% y a fácil 74%.
- Tests: core, leg, leg_sem (23), cards, ai_test, solo (reanudación exacta), pvp (estado idéntico), nivel fácil con reanudación: todos OK. No se ha publicado ningún artefacto.
- Entrenamiento ampliado (autojuego): fácil +1500, medio +3000, difícil +5000 partidas; vs base 82/90/93 %; medio gana a fácil 67 %, difícil a medio 60 % y a fácil 75 %. Corregido un fallo del motor (carta 559, jugador sin enfrentamiento) hallado entrenando.
