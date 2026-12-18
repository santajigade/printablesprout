import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _eyes, _cheeks
from animals import bush
SLUG = 'how-the-elephant-got-its-trunk'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
BABY = '#a39fb3'                       # the Elephant's Child, light grey (same in every picture)
AUNT = '#857f95'                       # his elephant aunt
CROC, CBELLY, CDARK = '#5c9e3f', '#cfe08f', '#3f7a2a'
SNAKE, BAND = '#3c6fb6', '#f4c542'     # the two colored python
GIRAFFE, GSPOT = '#f2c14e', '#b8742c'
RIVER = '#8aa58f'                      # grey-green river


def elephant(x, base, s=1, color=BABY, nose='short', end=(400, 0), ctrl=(320, -150), mud=False, squint=False, flip=False, holding=''):
    """Our own friendly young elephant from the side, facing right. nose: short (small bulgy nose), long (stretched to end), up (a curled trunk)."""
    dk = _mix(color, -.18)
    def leg(lx, c):
        return (f'<rect x="{lx-24}" y="-132" width="48" height="132" rx="22" fill="{F(c, "cyl")}"/>'
                + ''.join(f'<ellipse cx="{lx + k}" cy="-8" rx="7" ry="5" fill="#efe8dc"/>' for k in (-12, 0, 12)))
    tail = (f'<path d="M-152 -190 Q -178 -160 -174 -112" stroke="{dk}" stroke-width="9" fill="none" stroke-linecap="round"/>'
            f'<path d="M-174 -116 l -7 18 M-174 -116 l 0 20 M-174 -116 l 7 18" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>')
    ear = (f'<ellipse cx="66" cy="-246" rx="74" ry="94" fill="{F(_mix(color, -.06))}"/>'
           f'<ellipse cx="60" cy="-242" rx="50" ry="68" fill="#d9909c" opacity=".45"/>')
    head = (f'<circle cx="138" cy="-252" r="88" fill="{F(color)}"/>'
            '<path d="M92 -318 Q 130 -346 176 -330" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".3"/>')
    if squint:
        face = '<path d="M156 -272 q 12 10 24 0" stroke="#3a2a20" stroke-width="5" fill="none" stroke-linecap="round"/>' + g(_cheeks(0, 0, 12), 176, -240)
        mouth = '<ellipse cx="194" cy="-206" rx="9" ry="11" fill="#8a3a2a"/>'
    else:
        face = g(_eyes(0, 0, 8, 11) + _cheeks(30, 0, 12), 170, -272)
        mouth = f'<path d="M180 -208 Q 194 -196 208 -206" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>'
    cap = ''
    if mud:
        cap = (f'<path d="M72 -306 Q 136 -366 202 -306 Q 190 -296 180 -300 Q 172 -284 164 -300 Q 136 -292 112 -300 Q 102 -284 94 -300 Q 82 -296 72 -306 Z" fill="{F("#7a5232")}"/>')
    if nose == 'short':
        n = (f'<ellipse cx="226" cy="-224" rx="24" ry="30" fill="{F(_mix(color, -.25))}"/>'
             f'<path d="M212 -236 q 14 5 28 0 M214 -220 q 14 5 26 0" stroke="{_mix(color, -.45)}" stroke-width="3" fill="none" stroke-linecap="round"/>')
    else:
        if nose == 'long':
            ex, ey = end; cx, cy = ctrl
            p = f'M204 -234 Q {cx} {cy} {ex} {ey}'
        else:
            p = 'M204 -232 Q 280 -236 292 -316 Q 300 -370 334 -384 Q 356 -380 344 -362'
        n = (f'<path d="{p}" stroke="{dk}" stroke-width="44" fill="none" stroke-linecap="round"/>'
             f'<path d="{p}" stroke="{F(color, "cyl")}" stroke-width="35" fill="none" stroke-linecap="round"/>'
             f'<path d="{p}" stroke="{dk}" stroke-width="28" fill="none" stroke-dasharray="3 22" opacity=".55"/>')
    inner = (shadow(-10, -2, 190) + tail + leg(-92, dk) + leg(52, dk)
             + f'<ellipse cx="-20" cy="-168" rx="142" ry="96" fill="{F(color)}"/>'
             + leg(-60, color) + leg(86, color) + ear + head + n + face + mouth + cap + holding)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


def giraffe(x, base, s=1, flip=True, oh=False):
    """Our own friendly giraffe from the side (faces right before flip). About 640 px tall at s=1."""
    dk = _mix(GIRAFFE, -.12)
    legs = ''.join(f'<rect x="{lx-10}" y="-262" width="20" height="262" rx="9" fill="{F(c, "cyl")}"/><rect x="{lx-12}" y="-20" width="24" height="20" rx="6" fill="{INK}"/>'
                   for lx, c in ((-70, dk), (40, dk), (-40, GIRAFFE), (70, GIRAFFE)))
    spots = ''.join(f'<ellipse cx="{sx}" cy="{sy}" rx="{r}" ry="{r*0.8:.0f}" fill="{GSPOT}" opacity=".85" transform="rotate({(sx*7) % 50} {sx} {sy})"/>'
                    for sx, sy, r in ((-60, -300, 16), (-20, -280, 14), (20, -305, 15), (55, -275, 13), (-40, -255, 11), (10, -262, 10),
                                      (80, -360, 11), (95, -410, 12), (110, -460, 11), (128, -510, 10)))
    mouth = (f'<ellipse cx="210" cy="-560" rx="6" ry="8" fill="#8a3a2a"/>' if oh
             else f'<path d="M196 -556 q 10 8 20 0" stroke="{INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>')
    inner = (shadow(0, -2, 110) + legs
             + f'<path d="M-92 -300 Q -120 -260 -110 -230" stroke="{dk}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="-110" cy="-226" r="8" fill="{INK}"/>'
             + f'<ellipse cx="0" cy="-290" rx="100" ry="58" fill="{F(GIRAFFE)}"/>'
             + f'<path d="M48 -318 L 128 -560 L 166 -548 L 100 -280 Z" fill="{F(GIRAFFE, "cyl")}"/>'
             + f'<path d="M60 -330 L 132 -540" stroke="{GSPOT}" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>'
             + spots
             + ''.join(f'<path d="M{ox} -590 L {ox-4} -624" stroke="{dk}" stroke-width="8" stroke-linecap="round"/><circle cx="{ox-4}" cy="-628" r="8" fill="{F(GSPOT)}"/>' for ox in (140, 162))
             + f'<ellipse cx="124" cy="-584" rx="18" ry="9" fill="{F(GIRAFFE)}" transform="rotate(-30 124 -584)"/>'
             + f'<ellipse cx="166" cy="-572" rx="50" ry="30" fill="{F(GIRAFFE)}" transform="rotate(12 166 -572)"/>'
             + f'<ellipse cx="204" cy="-558" rx="22" ry="18" fill="{F("#f7dc94")}"/><circle cx="212" cy="-568" r="3" fill="{INK}"/>'
             + g(_eyes(0, 0, 6, 8) + _cheeks(16, -4, 8), 168, -584) + mouth)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


def ostrich(x, base, s=1, flip=True, oh=False):
    """Our own friendly ostrich from the side (faces right before flip). About 430 px tall at s=1."""
    leg = '#e9a8a0'
    mouth = '' if not oh else '<ellipse cx="116" cy="-388" rx="5" ry="6" fill="#8a3a2a"/>'
    inner = (shadow(0, -2, 70)
             + ''.join(f'<path d="M{lx} -150 L {lx-8} -70 L {lx+4} -10" stroke="{_mix(leg, -.1)}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M{lx-10} -8 h 34" stroke="{_mix(leg, -.2)}" stroke-width="10" stroke-linecap="round"/>' for lx in (-14, 26))
             + ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{F("#ffffff")}"/>' for cx, cy, r in ((-86, -236, 26), (-96, -206, 24), (-80, -180, 22)))
             + f'<ellipse cx="0" cy="-196" rx="88" ry="62" fill="{F("#3b3b44")}"/>'
             + f'<path d="M-50 -214 Q 0 -240 50 -210" stroke="#5a5a66" stroke-width="6" fill="none" stroke-linecap="round"/>'
             + f'<path d="M54 -220 Q 96 -300 84 -380" stroke="{F(leg, "cyl")}" stroke-width="24" fill="none" stroke-linecap="round"/>'
             + f'<circle cx="88" cy="-400" r="28" fill="{F(leg)}"/>'
             + f'<path d="M108 -408 L 140 -398 L 108 -388 Z" fill="{F("#f2b134")}"/>'
             + f'<ellipse cx="94" cy="-408" rx="8" ry="10" fill="{INK}"/><circle cx="97" cy="-412" r="3" fill="#fff"/>'
             + f'<path d="M86 -420 l -4 -8 M94 -422 l 0 -9 M102 -420 l 4 -8" stroke="{INK}" stroke-width="2.5" stroke-linecap="round"/>' + mouth)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


def croc(x, base, s=1, flip=False):
    """Our own crocodile from the side (from the monkey story), mouth closed, facing right before flip."""
    bumps = ''
    for i in range(14):
        bx = -300 + i * 30
        top = (-45 - 48 * math.sqrt(max(0, 1 - (bx / 150) ** 2))) if bx > -140 else (-18 - (bx + 330) / 230 * 50)
        bumps += f'<path d="M{bx-11} {top+6:.0f} L {bx} {top-14:.0f} L {bx+11} {top+6:.0f} Z" fill="{CDARK}"/>'
    eye = lambda ex, ey, far: (f'<circle cx="{ex}" cy="{ey}" r="22" fill="{F(_mix(CROC, -.1) if far else CROC)}"/>'
                               f'<circle cx="{ex+2}" cy="{ey-2}" r="13" fill="#fffdf2"/><circle cx="{ex+5}" cy="{ey-1}" r="7" fill="{INK}"/><circle cx="{ex+7}" cy="{ey-4}" r="2.5" fill="#fff"/>')
    lower = f'<path d="M150 -52 L 336 -50 Q 356 -48 350 -32 Q 340 -22 300 -22 L 140 -22 Z" fill="{F(CBELLY, "vert")}"/>'
    snout = (f'<path d="M140 -96 Q 200 -110 250 -86 L 330 -80 Q 360 -76 356 -56 Q 352 -46 336 -48 L 150 -48 Z" fill="{F(CROC)}"/>'
             f'<circle cx="338" cy="-82" r="9" fill="{F(CROC)}"/><circle cx="340" cy="-83" r="3" fill="{INK}"/>')
    teeth = ''.join(f'<path d="M{tx-6} -49 L {tx} -38 L {tx+6} -49 Z" fill="#fff"/>' for tx in (250, 290))
    inner = (f'<path d="M-110 -78 Q -230 -64 -340 -20 Q -230 -8 -110 -6 Z" fill="{F(CROC, "vert")}"/>' + bumps
             + f'<ellipse cx="0" cy="-48" rx="150" ry="48" fill="{F(CROC)}"/><ellipse cx="10" cy="-14" rx="120" ry="14" fill="{F(CBELLY)}"/>'
             + ''.join(f'<ellipse cx="{sx}" cy="-62" rx="16" ry="10" fill="{CDARK}" opacity=".45"/>' for sx in (-80, -30, 20, 70))
             + f'<ellipse cx="160" cy="-66" rx="60" ry="40" fill="{F(CROC)}"/>' + lower + snout + teeth
             + eye(150, -104, True) + eye(184, -108, False))
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


def fever_tree(x, base, s=1):
    """A tall yellow green trunked tree with a flat leafy top."""
    tc = '#c9c85a'
    br = ''.join(f'<path d="M0 -200 Q {bx*0.4:.0f} -260 {bx} -330" stroke="{F(tc, "cyl")}" stroke-width="16" fill="none" stroke-linecap="round"/>' for bx in (-80, 70))
    crown = ''.join(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{F(c)}"/>' for cx, cy, rx, ry, c in ((-90, -340, 90, 30, '#6f9e45'), (80, -350, 100, 32, '#7fae4f'), (0, -372, 110, 34, '#8cbc58')))
    return g(shadow(0, 0, 80, 14, .18) + f'<path d="M-16 0 Q -8 -120 -10 -210 L 10 -210 Q 8 -120 16 0 Z" fill="{F(tc, "cyl")}"/>' + br + crown, x, base, s)


def fruit_tree(x, base, s=1):
    crown = ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{F(c)}"/>' for cx, cy, r, c in ((-80, -300, 90, '#4f9a3a'), (70, -320, 95, '#5fae45'), (0, -390, 100, '#6cbd4f')))
    dots = ''.join(f'<circle cx="{fx}" cy="{fy}" r="15" fill="{F(c)}"/>' for fx, fy, c in ((-100, -290, '#f2b134'), (-40, -360, '#e8742c'), (40, -420, '#f2b134'), (90, -300, '#e8742c'), (20, -300, '#f2b134'), (-70, -400, '#e8742c'), (110, -360, '#f2b134')))
    return g(shadow(0, 0, 90) + f'<path d="M-22 0 L -14 -250 L 14 -250 L 22 0 Z" fill="{F("#8d5a2b", "cyl")}"/>' + crown + dots, x, base, s)


def qmark(x, y, size=70, c='#d7263d', r=0):
    return f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" stroke="#fff" stroke-width="6" paint-order="stroke" transform="rotate({r} {x} {y})">?</text>'


def word(x, y, t, size=54, c='#d7263d', r=-6):
    return f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" stroke="#fff" stroke-width="7" paint-order="stroke" transform="rotate({r} {x} {y})">{t}</text>'


def hills(color='#b9cf7a'):
    return f'<path d="M0 470 Q 200 380 420 450 Q 640 360 880 440 Q 1050 390 1200 430 V 800 H 0 Z" fill="{F(color, "vert")}"/>'


# 1. The Elephant's Child with his small bulgy nose asks tall Giraffe and Ostrich his questions
s = Scene(sky='#cfe9f7')
s.add(sun(1080, 100, 52), cloud(150, 90, .8), cloud(560, 70, .7))
s.add(hills())
s.add(fever_tree(560, 470, .55), fever_tree(1110, 460, .5))
s.add(ground('#d8c879', 560))
s.add(bush(60, 790, .9, '#7a9e45'))
s.add(giraffe(980, 760, .82))
s.add(ostrich(700, 760, .9))
s.add(elephant(300, 770, .95))
s.add(qmark(300, 380, 80, '#d7263d', -12), qmark(390, 330, 64, '#3c6fb6', 8), qmark(470, 390, 54, '#e8742c', 14))
s.save(SLUG, 'curious-baby-elephant-asking-giraffe-and-ostrich-questions',
       "The little grey Elephant's Child with a short bulgy nose looks up at a tall giraffe and an ostrich, with question marks floating above his head")

# 2. At the grey-green river: the Crocodile pulls, the Elephant's Child pulls back, the two colored Python helps
s = Scene(sky='#dceee2')
s.add(cloud(820, 80, .8), cloud(300, 110, .6))
s.add(f'<path d="M0 420 Q 300 360 640 410 T 1200 390 V 800 H 0 Z" fill="{F("#a9c27a", "vert")}"/>')
s.add(fever_tree(700, 470, .75), fever_tree(1050, 460, .8), fever_tree(430, 455, .55))
s.add(f'<rect x="0" y="560" width="1200" height="240" fill="{F(RIVER, "vert")}"/>')
s.add(''.join(f'<path d="M{xx} {yy} q 20 -10 40 0 t 40 0" stroke="#e6efe6" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>' for xx, yy in ((640, 610), (900, 640), (1060, 600), (760, 760), (1000, 770), (560, 730))))
s.add(f'<path d="M0 520 Q 260 500 440 560 Q 540 600 520 800 H 0 Z" fill="{F("#b8a46a", "vert")}"/>')
s.add(f'<path d="M-10 690 C -20 600 40 560 110 560 C 180 560 200 620 190 690 Z" fill="{F("#9a8f84")}"/>')
body = 'M86 470 Q 120 530 80 570 Q 30 610 70 640 Q 120 668 180 628'
s.add(f'<path d="{body}" stroke="{_mix(SNAKE, -.2)}" stroke-width="36" fill="none" stroke-linecap="round"/>'
      f'<path d="{body}" stroke="{F(SNAKE, "cyl")}" stroke-width="28" fill="none" stroke-linecap="round"/>'
      f'<path d="{body}" stroke="{BAND}" stroke-width="28" fill="none" stroke-dasharray="12 18"/>')
s.add(elephant(300, 690, .92, nose='long', end=(402, -22), ctrl=(330, -130), squint=True))
s.add(f'<ellipse cx="232" cy="622" rx="58" ry="13" fill="none" stroke="{_mix(SNAKE, -.2)}" stroke-width="34"/>'
      f'<ellipse cx="232" cy="622" rx="58" ry="13" fill="none" stroke="{SNAKE}" stroke-width="26"/>'
      f'<ellipse cx="232" cy="622" rx="58" ry="13" fill="none" stroke="{BAND}" stroke-width="26" stroke-dasharray="12 18"/>')
s.add(g(f'<ellipse cx="0" cy="0" rx="36" ry="26" fill="{F(SNAKE)}"/><ellipse cx="22" cy="6" rx="16" ry="12" fill="{F(_mix(SNAKE, .35))}"/>'
        + _eyes(-8, 11, 6, 8) + f'<path d="M6 12 q 12 8 24 -2" stroke="{INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>', 96, 462))
s.add(f'<clipPath id="wa"><rect x="0" y="0" width="1200" height="704"/></clipPath><g clip-path="url(#wa)">{croc(1000, 720, 1.0, flip=True)}</g>')
s.add('<path d="M600 704 q 30 -14 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>')
s.add(word(420, 300, 'Pull!', 72, '#d7263d', -8))
s.save(SLUG, 'crocodile-pulling-baby-elephant-nose-at-grey-green-river',
       "At the grey-green river a green crocodile holds the little elephant's nose and pulls, the nose stretches long, and a blue and yellow python wraps around the elephant's back legs to pull him back")

# 3. Back home: with a mud cap and a new trunk he picks fruit, while his aunt and Giraffe stare in surprise
s = Scene(sky='#cfe9f7')
s.add(sun(1090, 100, 50), cloud(560, 90, .8))
s.add(hills('#a9c96e'))
s.add(fever_tree(760, 450, .5))
s.add(ground('#c9d27c', 570))
s.add(fruit_tree(180, 740, 1.05))
s.add(giraffe(1110, 700, .62, oh=True))
s.add(elephant(845, 760, 1.12, AUNT, flip=True))
s.add(g(f'<ellipse cx="0" cy="0" rx="9" ry="11" fill="#8a3a2a"/>', 845 - 194 * 1.12, 760 - 206 * 1.12))
s.add(elephant(470, 760, .92, nose='up', mud=True, flip=True,
               holding=f'<circle cx="348" cy="-360" r="16" fill="{F("#f2b134")}"/>'))
s.add(f'<g stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"><path d="M640 330 q 8 -14 16 0 M648 330 v 8"/></g><ellipse cx="648" cy="342" rx="7" ry="9" fill="#555"/>'
      f'<ellipse cx="640" cy="334" rx="8" ry="5" fill="#dbe9f5" opacity=".8"/><ellipse cx="656" cy="334" rx="8" ry="5" fill="#dbe9f5" opacity=".8"/>')
s.add(word(520, 250, 'Wow!', 66, '#2e6b2a', -6))
s.save(SLUG, 'baby-elephant-with-new-trunk-and-mud-cap-picking-fruit',
       "Back home, the little elephant wears a cool mud cap and uses his new long trunk to pick a yellow fruit from a tree while his elephant aunt and a giraffe stare in surprise")
print('ok')
