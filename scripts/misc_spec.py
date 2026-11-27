# Sanciones (pos -> (nombre, clave))
PEN=[("Tarjeta roja","redCard"),("Golpe de suerte","luck"),("Pasividad","fans1"),("Libro de jugadas perdido","lostPlaybook"),
("Tarjeta amarilla","yellowCard"),("Comportamiento repulsivo","fans3"),("¡Estás despedido!","fired"),("Conmo... ¿qué?","shortTeamUpg"),
("Comprobación del vídeo","videoCheck"),("Reducción de plantilla","shortStaffUpg"),("Pasividad","fans1"),("Karma del Caos","karma"),
("Tarjeta amarilla","yellowCard"),("Pasividad","fans1"),("Pegar al árbitro","fans2"),("Pillado","caught"),
("Pegar al árbitro","fans2"),("Libro de jugadas perdido","lostPlaybook"),("Comedores de calabazas","pumpkin"),("¡Estás despedido!","fired")]
# Titulares (pos Spike 6..21): (nombre, week flags, imm)
HEAD=[("Disputa de contratos arbitrales",["double"],None),("¡Balón maldito!",["cursedBall"],None),("¡Violencia en máximos históricos!",["violence"],None),
("Apagón de la red",["blackout"],None),("¡Aumento del tope salarial!",[],"star"),("¡Las lluvias inundan el campo!",["rain"],None),
("Ritual prepartido",["ritual"],None),("Más ventas, más partidos",[],"moment"),("Carroñeros de segunda clase",["scavengers"],None),
("Empieza la semana de la rivalidad",["rivalry"],None),("Mogollón de suerte y botín",["luckyStand"],None),("Entrenamiento de resistencia",[],"draw2"),
("Preparación de súper estrellas",["tackleBonus"],None),("Semana de grandes apuestas",["bets"],None),("¡El tiempo trastoca el partido!",["max3"],None),("Árbitros sustitutos",["foulInstead"],None)]
# Estadios (pos 0-9): (nombre, bonusL, bonusR, regla)
STAD=[("Cúpula Mortal Nehekhara",[["S",1]],[["F",1]],{"maxPlayers":2}),
("Coliseo Revista Spike!",[["F",1]],[["F",1]],{"ban":"foul"}),
("Estadio del Lobo Blanco",[["F",1]],[["F",2]],{"maxPlayers":3}),
("Puerto Bilbali",[["T",1]],[["F",1]],{"ban":"tackle"}),
("Campo de piedra Ogham",[["F",2]],[["F",1]],{"ban":"sprint"}),
("Estadio Barak-Var",[["F",1]],[["F",1]],{"ban":"regen"}),
("La Parrilla de Ghrond",[["F",1]],[["S",1]],{"maxPrinted":2}),
("Viejo Estadio Altdorf",[["F",1]],[["T",1]],{"minPrinted":2}),
("Estadio FAN",[["F",1]],[["S",1]],{"ban":"cheat"}),
("Castillo Waldenhof",[["U",1]],[["F",1]],{"ban":"pass"})]
