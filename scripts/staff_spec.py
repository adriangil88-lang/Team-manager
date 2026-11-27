# 56 Mejoras del cuadro técnico: pos -> (nombre, key, marca) marca: None base, 'F' Foul Play, 'SD' Sudden Death
K={
'sobG':('Soborno enorme','st_sobG','F'),'hech':('Hechicero contratado','st_hech',None),'etram':('Entrenador de trampas','st_etram',None),
'salon':('Salón de la fama','st_salon',None),'sobP':('Soborno pequeño','st_sobP','F'),'ereg':('Entrenador de regeneración','st_ereg','SD'),
'apot':('Apotecario del equipo','st_apot',None),'cant':('Jugador de la cantera','st_cant','SD'),'vend':('Vendetta','st_vend','F'),
'mejor':('¡Los mejores jugadores de la liga!','st_mejor',None),'anim':('Animadoras','st_anim','SD'),'alar':('Alarde','st_alar','F'),
'sobM':('Soborno medio','st_sobM','F'),'recl':('Reclutamiento del club de fans','st_recl',None),'ecar':('Entrenador de carrera','st_ecar',None),
'coord':('Coordinador ofensivo','st_coord',None),'epas':('Entrenador de pase','st_epas',None),'crea':('Creador de figuras','st_crea','F'),
'esto':('¡Repartiendo estopa!','st_esto',None),'hinV':('Hinchas violentos y pendencieros','st_hinV','SD'),'esuc':('Entrenador de juego sucio','st_esuc','F'),
'vict':('Victoria inesperada','st_vict','SD'),'pote':('Potencia de fuego ofensiva','st_pote',None),'hinS':('Hinchas sedientos de sangre','st_hinS',None),
'tien':('Tienda del club','st_tien',None),'rrhh':('Recursos humanos','st_rrhh',None),'epla':('Entrenador de placajes','st_epla',None),
'teje':('Tejemanejes','st_teje','SD'),'racha':('Racha de tantos en el último minuto','st_racha',None),'cimg':('Contrato de imagen','st_cimg',None),
'ojea':('Ojeador','st_ojea',None),'enga':('Tácticas de engaño','st_enga','SD'),'temp':('Temperamental','st_temp','F'),
'vent':('Ventaja de campo','st_vent','F'),'impu':('Impulso de marketing','st_impu','SD'),'pill':('Ya los pillaremos la próxima temporada','st_pill',None)}
ORDER=['sobG','hech','etram','salon','sobP','ereg','apot','cant','vend','mejor','anim','alar','sobM','recl','ecar','coord','epas','crea','esto','hinV','esuc','epas','vict','pote','coord','etram','hinS','hech','ecar','tien','sobM','rrhh','epla','vict','teje','racha','cimg','apot','ojea','epla','sobP','enga','teje','temp','ereg','esuc','vent','anim','hinV','sobG','cant','rrhh','ojea','impu','temp','pill']
assert len(ORDER)==56
STAFF=[K[k] for k in ORDER]
