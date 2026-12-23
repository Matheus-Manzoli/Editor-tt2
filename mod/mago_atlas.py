"""Atlas 1024x1024 do feiticeiro original "Solano, o Relojoeiro" + efeitos. Tudo desenhado aqui."""
import cairocffi as c, math, random, base64, json
from math import pi, cos, sin
W = 1024
S = c.ImageSurface(c.FORMAT_ARGB32, W, W); g = c.Context(S)
R = {}
OUT = (.07, .05, .06)
def cell(n, x, y, w, h):
    R[n] = [(x+1)/W, 1-(y+h-1)/W, (x+w-1)/W, 1-(y+1)/W]
    g.restore() if cell.on else None
    g.save(); cell.on = True
    g.rectangle(x, y, w, h); g.clip(); g.translate(x, y)
cell.on = False
def rgb(*k): g.set_source_rgba(*k) if len(k) == 4 else g.set_source_rgb(*k)
def fim(cor, lw=5):
    rgb(*cor); g.fill_preserve(); rgb(*OUT); g.set_line_width(lw); g.set_line_join(c.LINE_JOIN_ROUND); g.stroke()
def poli(p, cor, lw=5):
    g.new_path(); g.move_to(*p[0])
    for q in p[1:]: g.curve_to(*q) if len(q) == 6 else g.line_to(*q)
    g.close_path(); fim(cor, lw)
def elipse(x, y, a, b, cor, lw=5, rot=0):
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(a, b); g.new_path(); g.arc(0, 0, 1, 0, 2*pi); g.restore(); fim(cor, lw)
def linha(p, cor, lw):
    g.new_path(); g.move_to(*p[0])
    for q in p[1:]: g.curve_to(*q) if len(q) == 6 else g.line_to(*q)
    g.set_line_cap(c.LINE_CAP_ROUND)
    rgb(*OUT); g.set_line_width(lw+9); g.stroke_preserve(); rgb(*cor); g.set_line_width(lw); g.stroke()
def radial(x, y, r, stops):
    p = c.RadialGradient(x, y, 0, x, y, r)
    for s in stops: p.add_color_stop_rgba(*s)
    g.set_source(p); g.arc(x, y, r, 0, 2*pi); g.fill()

PELE = (.55, .33, .20); COBRE = (.80, .36, .13); COBRE2 = (.95, .52, .22)
PRETO = (.15, .15, .18); PRETO2 = (.24, .24, .29); VERDE = (.20, .85, .45); LATAO = (.86, .68, .30)

def boneco(pose):
    # celula 256x320, pes em y=304
    dy = {'a': 0, 'b': -3, 'voo': -6, 'magia': 0}[pose]
    # disco solar nas costas (gnomon)
    radial(128, 128+dy, 112, [(0, .2, 1, .5, .35), (1, .2, 1, .5, 0)])
    g.new_path(); g.arc(128, 128+dy, 88, 0, 2*pi); rgb(*OUT); g.set_line_width(15); g.stroke_preserve(); rgb(*VERDE); g.set_line_width(7); g.stroke()
    for i in range(12):
        a = i*pi/6; r2 = 110 if i % 3 == 0 else 101
        linha([(128+94*cos(a), 128+dy+94*sin(a)), (128+r2*cos(a), 128+dy+r2*sin(a))], VERDE, 5)
    # pernas
    if pose == 'voo':
        linha([(112, 232), (92, 262), (70, 276)], PRETO2, 17); linha([(138, 232), (126, 268), (104, 288)], PRETO2, 17)
        elipse(64, 280, 15, 9, LATAO, 4, -.5); elipse(98, 293, 15, 9, LATAO, 4, -.5)
    else:
        d = {'a': 0, 'b': 14, 'magia': 8}[pose]
        linha([(112, 236), (110-d, 290)], PRETO2, 17); linha([(144, 236), (146+d, 290)], PRETO2, 17)
        elipse(114-d, 297, 18, 9, LATAO, 4); elipse(151+d, 297, 18, 9, LATAO, 4)
    # tranca cor de cobre (atras, caindo no ombro)
    pts = [(84, 122), (70, 146), (64, 172), (68, 198), (78, 220)]
    if pose in ('voo', 'b'): pts = [(82, 122), (60, 138), (40, 158), (26, 182), (20, 206)]
    for i, (x, y) in enumerate(pts): elipse(x, y+dy, 17-i*1.6, 15-i*1.2, COBRE if i % 2 else COBRE2, 4, .5)
    elipse(pts[-1][0], pts[-1][1]+13+dy, 7, 9, VERDE, 4)
    # poncho preto assimetrico
    poli([(128, 138+dy), (168, 140+dy, 192, 176+dy, 200, 222+dy), (170, 236+dy, 150, 226+dy, 132, 256+dy), (112, 236+dy, 84, 240+dy, 60, 214+dy), (66, 172+dy, 92, 140+dy, 128, 138+dy)], PRETO)
    g.new_path(); g.move_to(68, 206+dy); g.curve_to(92, 230+dy, 112, 226+dy, 132, 244+dy); g.curve_to(150, 216+dy, 172, 224+dy, 194, 212+dy)
    rgb(*VERDE); g.set_line_width(6); g.stroke()
    # broche de relogio de sol
    elipse(132, 168+dy, 14, 14, LATAO, 4); linha([(132, 168+dy), (138, 160+dy)], VERDE, 3)
    # bracos
    def mao(x, y): elipse(x, y, 11, 11, PELE, 4)
    if pose == 'magia':
        linha([(186, 180), (226, 158)], PRETO2, 17); mao(234, 154); linha([(74, 188), (54, 214)], PRETO2, 17); mao(50, 222)
    elif pose == 'voo':
        linha([(186, 176), (222, 190)], PRETO2, 17); mao(231, 193); linha([(74, 182), (44, 196)], PRETO2, 17); mao(36, 200)
    else:
        k = 6 if pose == 'b' else 0
        linha([(188, 190+dy), (200+k, 224)], PRETO2, 17); mao(202+k, 233); linha([(72, 188+dy), (58-k, 220)], PRETO2, 17); mao(55-k, 229)
    # cabeca sem capuz: cabelo cor de cobre repartido, preso na tranca
    poli([(72, 104+dy), (60, 52+dy, 92, 22+dy, 132, 22+dy), (176, 22+dy, 202, 54+dy, 188, 106+dy), (170, 134+dy, 92, 138+dy, 72, 104+dy)], COBRE)
    elipse(84, 106+dy, 10, 12, PELE, 4); elipse(180, 106+dy, 10, 12, PELE, 4)
    poli([(84, 106+dy), (80, 60+dy, 108, 46+dy, 134, 46+dy), (166, 46+dy, 184, 68+dy, 178, 108+dy), (160, 144+dy, 102, 144+dy, 84, 106+dy)], PELE)
    poli([(78, 96+dy), (74, 48+dy, 104, 28+dy, 150, 34+dy), (146, 56+dy, 116, 74+dy, 78, 96+dy)], COBRE2, 4)
    poli([(150, 34+dy), (178, 42+dy, 190, 66+dy, 184, 94+dy), (174, 78+dy, 158, 62+dy, 150, 34+dy)], COBRE, 4)
    # gola alta preta
    poli([(98, 134+dy), (118, 146+dy, 148, 146+dy, 168, 134+dy), (172, 142+dy, 170, 152+dy, 164, 156+dy), (146, 164+dy, 118, 164+dy, 102, 156+dy), (96, 150+dy, 95, 142+dy, 98, 134+dy)], PRETO2, 4)
    # olhos abertos, dourados, e marcas verdes
    for x in (114, 152):
        elipse(x, 100+dy, 11, 13, (1, .97, .88), 4); elipse(x+3, 101+dy, 5, 7, (.72, .45, .05), 0.1)
        elipse(x+4, 99+dy, 2, 2, (1, 1, 1), .1)
        linha([(x, 121+dy), (x, 126+dy)], VERDE, 2)
    g.new_path(); g.arc(134, 119+dy, 9, .2, pi-.4); rgb(*OUT); g.set_line_width(4); g.stroke()

for i, p in enumerate(['a', 'b', 'voo', 'magia']):
    cell('b_'+p, i*256, 0, 256, 320); boneco(p)

# --- esfera verde: nucleo claro, casca de aneis de relogio
cell('esfera', 0, 320, 256, 256)
radial(128, 128, 127, [(0, .3, 1, .5, .9), (.6, .1, .9, .4, .55), (1, 0, .6, .3, 0)])
radial(128, 128, 78, [(0, 1, 1, .9, 1), (.35, .6, 1, .7, 1), (.85, .05, .7, .3, 1), (1, .02, .35, .16, .95)])
for a, q in ((.4, .35), (-.7, .5)):
    g.save(); g.translate(128, 128); g.rotate(a); g.scale(1, q); g.new_path(); g.arc(0, 0, 104, 0, 2*pi); g.restore(); rgb(.86, 1, .7, .95); g.set_line_width(5); g.stroke()
# --- anel
cell('anel', 256, 320, 256, 256)
p = c.RadialGradient(128, 128, 84, 128, 128, 127)
for s in [(0, .2, 1, .5, 0), (.6, .5, 1, .7, .9), (.75, .9, 1, .85, 1), (1, .1, .8, .4, 0)]: p.add_color_stop_rgba(*s)
g.set_source(p); g.arc(128, 128, 127, 0, 2*pi); g.fill()
# --- mostrador do dominio (chao)
cell('mostrador', 512, 320, 512, 512)
radial(256, 256, 254, [(0, .1, .5, .3, .15), (.8, .03, .25, .15, .55), (.98, .2, 1, .5, .5), (1, .2, 1, .5, 0)])
for r, lw in ((246, 6), (206, 3), (96, 4)):
    g.new_path(); g.arc(256, 256, r, 0, 2*pi); rgb(.5, 1, .65, .95); g.set_line_width(lw); g.stroke()
for i in range(60):
    a = i*pi/30; r1 = 210 if i % 5 else 176
    g.move_to(256+r1*cos(a), 256+r1*sin(a)); g.line_to(256+242*cos(a), 256+242*sin(a)); rgb(*((.95, .8, .4, 1) if i % 5 == 0 else (.5, 1, .65, .8))); g.set_line_width(7 if i % 5 == 0 else 3); g.stroke()
for i in range(12):
    a = i*pi/6+pi/12; g.save(); g.translate(256+146*cos(a), 256+146*sin(a)); g.rotate(a); g.new_path(); g.move_to(-16, 0); g.line_to(0, -9); g.line_to(16, 0); g.line_to(0, 9); g.close_path(); rgb(.5, 1, .65, .7); g.fill(); g.restore()
# --- ponteiro
cell('ponteiro', 0, 576, 256, 64)
g.move_to(4, 32); g.line_to(60, 14); g.line_to(252, 32); g.line_to(60, 50); g.close_path(); rgb(1, .86, .45, .95); g.fill()
# --- faixa da cupula, branco, fumaca, pedra, vinheta
cell('faixa', 0, 640, 256, 64)
p = c.LinearGradient(0, 0, 0, 64)
for s in [(0, .2, 1, .5, 0), (.4, .3, 1, .55, .5), (.5, .95, 1, .8, 1), (.6, .3, 1, .55, .5), (1, .2, 1, .5, 0)]: p.add_color_stop_rgba(*s)
g.set_source(p); g.paint()
cell('branco', 256, 576, 64, 64); rgb(1, 1, 1); g.paint()
cell('brilho', 320, 576, 128, 128); radial(64, 64, 63, [(0, 1, 1, 1, 1), (.4, 1, 1, 1, .45), (1, 1, 1, 1, 0)])
random.seed(4)
for k in range(3):
    cell('pedra%d' % k, k*128, 704, 128, 128)
    n = 7; pp = [(64+(40+random.random()*18)*cos(i*2*pi/n), 68+(34+random.random()*18)*sin(i*2*pi/n)) for i in range(n)]
    poli(pp, (.50, .48, .50), 6); poli([pp[4], pp[5], pp[6], (64, 62)], (.66, .64, .65), 3)
cell('cratera', 384, 704, 128, 128); radial(64, 64, 63, [(0, .05, .06, .05, .85), (.6, .07, .12, .08, .7), (.85, .15, .7, .3, .4), (1, .1, .5, .2, 0)])
# --- botoes 128
def botao(n, i, f):
    cell(n, i*128, 832, 128, 128)
    g.new_path(); g.arc(64, 64, 58, 0, 2*pi); rgb(.06, .08, .09, .88); g.fill_preserve(); rgb(*VERDE); g.set_line_width(5); g.stroke(); f()
def b_modo():
    g.arc(64, 64, 17, 0, 2*pi); rgb(*LATAO); g.fill()
    for i in range(8): a = i*pi/4; g.move_to(64+25*cos(a), 64+25*sin(a)); g.line_to(64+38*cos(a), 64+38*sin(a))
    rgb(*LATAO); g.set_line_width(7); g.set_line_cap(c.LINE_CAP_ROUND); g.stroke()
def b_esf(): radial(74, 64, 26, [(0, 1, 1, .9, 1), (.5, .3, 1, .5, 1), (1, .05, .6, .25, 1)]); [(g.move_to(20+k*3, 64+y), g.line_to(42, 64+y), rgb(.5, 1, .65), g.set_line_width(5), g.stroke()) for k, y in ((0, 0), (3, -15), (3, 15))]
def b_voo():
    for y in (40, 60, 80): g.move_to(38, y+12); g.line_to(64, y-10); g.line_to(90, y+12)
    rgb(1, 1, 1); g.set_line_width(8); g.set_line_join(c.LINE_JOIN_ROUND); g.stroke()
def b_tp():
    for x, y in ((42, 82), (86, 46)): g.save(); g.translate(x, y); g.scale(1, .5); g.new_path(); g.arc(0, 0, 21, 0, 2*pi); g.restore(); rgb(.4, 1, .6); g.set_line_width(6); g.stroke()
    g.set_dash([6, 9]); g.move_to(42, 76); g.curve_to(42, 34, 64, 24, 84, 38); rgb(1, 1, 1); g.set_line_width(5); g.stroke(); g.set_dash([])
def b_dom():
    g.arc(64, 82, 36, pi, 2*pi); g.close_path(); rgb(.2, .85, .45, .4); g.fill_preserve(); rgb(.6, 1, .7); g.set_line_width(6); g.stroke(); g.move_to(64, 82); g.line_to(64, 56); g.move_to(64, 82); g.line_to(80, 72); rgb(*LATAO); g.set_line_width(6); g.stroke()
for i, (n, f) in enumerate([('i_modo', b_modo), ('i_esfera', b_esf), ('i_voo', b_voo), ('i_tp', b_tp), ('i_dominio', b_dom)]): botao(n, i, f)
cell('mira', 640, 832, 128, 128)
g.arc(64, 64, 44, 0, 2*pi); rgb(.5, 1, .65); g.set_line_width(6); g.stroke()
for i in range(4): a = i*pi/2; g.move_to(64+34*cos(a), 64+34*sin(a)); g.line_to(64+60*cos(a), 64+60*sin(a))
g.set_line_width(7); g.stroke()
S.write_to_png('atlas.png')
# Unity usa alfa "reto"; o PNG do cairo ja sai assim
b = base64.b64encode(open('atlas.png', 'rb').read()).decode()
open('src/mago_atlas.ts', 'w').write('export const ATLAS = "%s";\nexport const Q: Record<string, number[]> = %s;\n' % (b, json.dumps(R)))
print(len(b))
