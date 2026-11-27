# Informe de comparación — Legendary Edition (digitalización Blood Bowl: Team Manager)

Fecha: 2026-11-22. Estado: implementación completa en el motor (`game/`), **sin publicar** (a petición).

## 1. Equipos (PDF vs. datos del juego)
El PDF lista 33 equipos (12 del juego base + 21 nuevos). El juego contiene los 33.

| # | Equipo (PDF) | Clave | Liga | Cartas |
|---|---|---|---|---|
| 1 | Elfheim Eagles | elfheim | CABAL | 12 (+12 Veteranos) |
| 2 | Norsca Rampagers | norse | CABAL | 12 |
| 3 | Praag Changelings | kislev | CABAL | 12 |
| 4 | Mongrel Horde | renegados | WOA | 12 |
| 5 | Oldheim Ogres | ogros | WOA | 12 |
| 6 | Khorne's Killers | khorne | WOA | 12 |
| 7 | Amazones All-Stars | amazonas | ALL | 12 |
| 8 | Sotek's Word | lagartos | ALL | 12 |
| 9 | Lustria Croakers | slann | ALL | 12 |
| 10 | Galadrieth Gladiators | altos_elfos | AFI | 12 |
| 11 | Bright Crusaders | bretonia | AFI | 12 |
| 12 | Greenfield Grasshuggers | halflings | AFI | 12 |
| 13 | Neter-Khertet | khemri | TDC | 12 |
| 14 | Underworld Creepers | underworld | TDC | 12 |
| 15 | Bruendar Grimjacks | necro | TDC | 12 |
| 16 | Midden Moors Marauders | slaanesh | FFS | 12 |
| 17 | Drakwald Beasts | tzeentch | FFS | 16 (4 Blue Horrors se apartan como fichas) |
| 18 | Frozen Phantoms | etereos | FFS | 12 |
| 19 | Orcland Raiders | orcos_negros | NAF | 12 |
| 20 | Evil Gitz | squigg | NAF | 13 (Giant Squig = 2 cartas) |
| 21 | Bögenhafen Barons | imperio | NAF | 12 |

Ligas de estrellas: 11 mazos de 25 estrellas (4 del juego base/expansiones + las 7 nuevas: CABAL, WOA, ALL, AFI, TDC, FFS, NAF).
Contenido adicional: 120 mejoras de equipo `lg_*`, 11 mutaciones, 24 torneos.

## 2. Reglas especiales del PDF (9 secciones) y su implementación
| Regla | Equipo | Estado |
|---|---|---|
| Veteran Players | Elfheim | Hecha: al ganar mejoras de equipo se roban N Veteranos al azar, eliges uno y sustituye a la versión normal; se baraja. |
| Food tokens (15) | Greenfield | Hecha: pool de 15 (3 «ganar», 2 nada, 6 +1, 2 +2, 2 −2), vuelven al pool al herir/puntuar. |
| Pharaoh skill/ability | Neter-Khertet | Hecha (586, 589, 590) + Inmortal. |
| Warpstone (producción, umbrales, iconos de caído) | Underworld | Hecha. |
| Moon Phases (Morrslieb/Mannslieb, cambio de fase al final) | Bruendar | Hecha. |
| Mutations + Pink/Blue Horrors | Drakwald | Hecha (mazo de 11, inactivas si el jugador cae, Blue Horrors fuera del mazo). |
| Chomp! tokens | Orcland | Hecha (cancelan el siguiente icono rival, vuelven en mantenimiento). |
| Banners (Gloria, Fuerza, Prestigio) | Bögenhafen | Hecha. |
| Giant Squig + Ingest | Evil Gitz | Hecha (dos partes, descarte de parte suelta, Poder del ingerido al puntuar). |
| Seduce tokens / Succubus | Midden Moors | Hecha. |
| Freebooter / Veteran (habilidad) / habilidades de palabra clave | varios | Hechas (≈60 palabras clave + ≈115 capacidades de carta). |

## 3. FAQ
El PDF Legendary **no incluye una sección de FAQ**. Las FAQ del juego base (que prevalecen sobre el libro) ya estaban aplicadas y no se han modificado.

## 4. Verificación realizada
- `test_core.js`, `test_leg.js`, `ai_test.js`: OK.
- `smoke_leg.js`: 300 partidas aleatorias con equipos LEG, 0 errores.
- `test_cards.js`: fuerza cada una de las 262 cartas distintas de jugador (todas se juegan salvo Giant Squig 2/2, que por diseño no se compromete sola) y cada una de las 120 mejoras: 0 excepciones; 115 de 120 mejoras llegan a ejecutarse (402, 406, 410, 428, 447 actúan por reglas globales o dependen de la Luna).
- `test_leg_sem.js`: 19 comprobaciones semánticas (Warpstone, Comida, Chomp, Estandartes, Mutación, Luna, Faraón, Ingest): OK.
- Carga en Chromium móvil del HTML reconstruido: 33 equipos, 30 partidas completas con IA, 0 errores de página.

## 5. Lo que NO puedo garantizar al 100 % (interpretaciones documentadas)
1. **Iconos B y X de torneos** (no definidos en el PDF): X = ficha de trampa (calavera), B = ficha de Sangre (huesos cruzados).
2. **Perder en Goblin Tribal Leeg / Tournament of Pain**: la transcripción no era legible; se aplica sanción (como la carta base).
3. **Comida «ganar inmediatamente»**: icono sin texto; se interpreta como +1 aficionado.
4. **Veteranos**: nº de cartas robadas = nº de mejoras de equipo ganadas (el ejemplo «solo pago central → 2 cartas» no se puede distinguir).
5. **Carta 449 Posesión**: mueve al espectro rival a un enfrentamiento donde no tienes jugadores; si el dueño del poseído gana ese enfrentamiento, su pago de zona pasa a ti (interpretación de «wins the game»).
6. **Carta 573 Veterano (Altos Elfos)**: la repetición se decide mirando si el resultado va a fallar antes de resolverlo (aproximación).
7. **Estandarte de Gloria**: ninguna carta de jugador lo coloca; sólo la mejora 840.
8. **Torneos**: con equipos LEG se usa el set de 24 torneos Legendary (incluye reimpresiones con premios distintos a los de base).
9. **Valores «?» del PDF** (p. ej. el Poder de caído del Tomb Prince y de Dolfar Longstride, y algunos de Orgruga/Kemath): se usaron los legibles en las imágenes; revisar en partida.
10. **Número de «copias»** salió del JSON del mod, no del PDF.

No es posible certificar «exactitud frase a frase» sin una revisión humana carta por carta: lo anterior es lo verificado mecánicamente y lo interpretado.

## Revisión carta por carta (22-nov-2026, 2ª pasada)
Comparados uno a uno el texto de las 119 mejoras, las 11 mutaciones, los ~90 jugadores y las estrellas con su código. Correcciones:
- **SPREE** (Goblin Bruiser) y **OVERRUN** (Underworld Goblin, con W2) no tenían efecto: ahora revelan la carta superior, la comprometen si su Poder es ≤2 y, si no, la descartan y el jugador gana TRAMPA.
- **FRAIL** (Skink): quedaba derribado sin lesionarse; ahora se lesiona al caer en un placaje.
- **FEND** (Treeman) no estaba mapeado; ahora funciona como el Fend del juego base.
- **Elven Union Champion Veterano (561):** faltaba «si placa a un rival de Poder ≥3, ganas F».
- **Mutación Tail:** ahora puede usar una habilidad tras cualquier Mutación que reciba (y es opcional).
- **Mejora 423 (Starved to Death):** la condición de uso no coincidía con el efecto.
- **Mejora 453 (Incantation):** el robo aleatorio no usaba la semilla del juego.
- **Bodyguard (804):** el «downed icon» anotado era solo el escudo del equipo; no hay icono de derribado.
Tests: 23 comprobaciones semánticas (4 nuevas), 432 cartas y 120 mejoras sin errores.

## Juego en red e IA adaptativa (22-nov-2026)
- **PvP online sin servidor:** WebRTC entre dos móviles intercambiando dos códigos de texto. Ambos clientes ejecutan la misma partida (semilla compartida) y solo se envían las decisiones. Probado con dos navegadores: partidas completas idénticas en ambos. Limitaciones: sin servidor TURN (algunas redes móviles no conectan), sin reconexión, y las manos ocultas lo están solo en la pantalla (cada cliente simula toda la partida).
- **IA con autoaprendizaje:** aprende por gradiente de política (turno) y bandido contextual (decisiones opcionales), de cada ronda y de cada partida, y mantiene un perfil de tu estilo. Entrenada por autojuego (5000 partidas): 96 % de victorias frente a la IA anterior en 600 partidas independientes. Sigue aprendiendo en tu dispositivo; hay botón de entrenar, exportar, importar y reiniciar.
