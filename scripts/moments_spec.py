# pos|name|L|C|R  (F fan,S star,T team upg,U staff upg,K contract; '/' = choose; '-' empty)
M="""0|Defensa al ojo|S|2F+U|2F
1|Espectáculo repleto de estrellas|S|2S|2S
2|Súper finta|S|4F|2S
3|Sin seguridad|3F|S|K
4|Desrodillado|3F|F|3F
5|Ofensiva total|T|(2U)/(3F)|2U
6|Tirón de la espinilla|F|F+3S|F
7|Gran pifia|F|2S+F|F
8|Agallas desde la tumba|F|K+F|T
9|Empalamiento lateral|K|S+2F|S
10|Doble derribo|2F|(2F)/(2U)|S
11|Dureza innecesaria|S|S+3F|S
12|Separación de huesos|2S|K|2F
13|Enseñar los colmillos|2F|K/(2U)|F
14|Cuerda en la banda|U/T|K/(2S)|F
15|Falta personal|-|5F|-
16|La línea de tropiezo|T|4F|T
17|Tiempo muerto extendido|-|F+2K|-
18|Salto heroico|U|(2S)/(3F)|2S
19|Gritón de la banda|2S|4F|U
20|Conducta antideportiva|T|3U|2S
21|Equipo de un solo hombre|U|3S|T
22|La sabandija artera|2F|(2F)/(2T)|2S
23|Con la cabeza en el partido|2F|2U+T|2F
24|Pose para los hinchas|T|3F|2U
25|Recepción a una mano|F|2F|2F
26|La ratonera|S|U+3F|F
27|Por el medio|3U|(2S)/(2U)|2F
28|Bocata de nudillos|T|2T|2U
29|Paliza intencionada|2U|3S|2U
30|La jaula rodante|S|4F|U
31|Lanzamiento lapidario|2S|K|2T
32|Rutas traidoras|2F|T/(2F)|3S
33|Sinfonía machacacráneos|2S|2F|2U
34|Una finta podrida|2F|K/(2S)|F
35|¡A correr por las alcantarillas!|2S|2T+F|U
36|Hacerse el muerto|2U|K|2S
37|Contraataque ilegal|F+S|K+F|S
38|Distracción|U|4F|2U
39|Masacre en la línea de anotación|U|U+S+T|2F
40|Mala anticipación|2F|2F+T|S
41|Donde más duele|2F|3F|F
42|Procedimiento ilegal|F|2F+S|2S
43|El mamporrazo|T|3F|U
44|Interceptación de pase|2F|K|F
45|Puñalada trapera especial|S|3F|2F
46|Pies ligeros|T|2U+F|2F"""
import re
def parse_payout(s):
    s=s.strip()
    if s=='-': return []
    alts=[]
    for part in s.split('/'):
        part=part.strip().strip('()')
        items=[]
        for tok in part.split('+'):
            m=re.fullmatch(r'(\d*)([FSTUK])',tok.strip()); assert m,(s,tok)
            items.append([m.group(2),int(m.group(1) or 1)])
        alts.append(items)
    return alts[0] if len(alts)==1 else {'or':alts}
def moments():
    out=[]
    for line in M.split('\n'):
        p,n,l,c,r=line.split('|')
        out.append({'pos':int(p),'name':n,'L':parse_payout(l),'C':parse_payout(c),'R':parse_payout(r)})
    assert len(out)==47
    return out
