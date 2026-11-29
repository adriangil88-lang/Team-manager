# Blood Bowl: Team Manager — versión digital

Digitalización jugable en el navegador (pensada para móvil) del juego de cartas **Blood Bowl: Team Manager** (edición Edge en español) con las expansiones **Foul Play**, **Sudden Death** y la **Legendary Edition**.

## Jugar
- Abre `docs/index.html` (es un único archivo autocontenido; las imágenes de zoom están en `docs/zs/`).
- Con GitHub Pages activado sobre `/docs`, la partida se sirve directamente desde la web.

## Qué incluye
- Motor determinista de reglas (libro + FAQ; las FAQ mandan sobre el libro), 12 equipos base, 4 mazos de Jugadores Estrella, mejoras de equipo y de cuadro técnico, Revista Spike!, estadios, sanciones, árbitro corrupto, contratos, balones encantados, enfermedad, sangre y las mecánicas de equipo de la Legendary Edition.
- **Reglas dentro del juego**: botón 📖 en el menú y durante la partida; buscador, índice por secciones, glosario de habilidades y FAQ.
- **IA con 3 niveles** (Fácil, Medio, Difícil) con **autoaprendizaje** independiente en cada nivel (se guarda en el dispositivo; entrenar/exportar/importar/reiniciar desde el menú).
- **Jugador contra jugador por internet** (WebRTC, sin servidor: se intercambian dos códigos). Sin TURN ni reconexión.
- Partida guardada automáticamente y reanudable de forma exacta.

## Estructura
- `game/` — motor (`engine.js`, `effects.js`, `abilities*.js`, `legendary.js`, `upgrades_*.js`, `extras.js`), IA (`ai.js`, `learn.js`, `learn_init.json`), red (`net.js`), reglas en pantalla (`rules.js`), interfaz (`ui.js`, `ui.css`), datos (`data_*.json`) y atlas de cartas (`atlas/`).
- `scripts/` — construcción de datos y del HTML (`build_html.py`, `build_leg.py`, `merge_leg.py`).
- `legspec/` — especificación de la Legendary Edition en texto.
- `NOTES.md`, `INFORME_LEGENDARY.md` — notas de trabajo e informe de verificación carta por carta.
- `docs/` — build jugable (`index.html`) e imágenes de zoom (`zs/`, hojas de 2×2 cartas).

## Pruebas (Node 22)
```
cd game
node test_core.js && node test_leg.js && node test_leg_sem.js && node ai_test.js
node train.js <facil|medio|dificil|all> [partidas]   # preentrenamiento por autojuego
```
Reconstruir el HTML: `python3 scripts/build_html.py` desde la raíz del proyecto de trabajo (requiere Pillow y los atlas).

## Limitaciones conocidas
- Interpretaciones sin definir en el libro (iconos B/X, algunos premios de torneos legendarios) documentadas en `INFORME_LEGENDARY.md` y en la sección «FAQ y decisiones» de las reglas del juego.
- PvP: las manos ocultas solo se ocultan por interfaz; en PvP la IA ayudante usa la heurística base.

## Aviso
Proyecto de aficionado, sin ánimo de lucro. Blood Bowl y sus marcas pertenecen a Games Workshop; el juego de cartas fue publicado por Fantasy Flight / Edge. Las imágenes proceden de un mod de Tabletop Simulator aportado por el autor del proyecto.

## Modo sin conexión
Tras cambiar archivos de docs/ ejecutar `python3 tools/mk_offline.py` (regenera sw.js con versión nueva y offline-files.json, e inyecta el aviso «Instalación completa» de docs/offline.js).
