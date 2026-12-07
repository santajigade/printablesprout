import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import bush
SLUG = 'the-monkey-and-the-crocodile'
FUR, TAN = '#8d5a2b', '#efcfa4'          # monkey colors (same in every picture)
CROC, CBELLY, CDARK = '#5c9e3f', '#cfe08f', '#3f7a2a'   # crocodile colors
WATER = '#4f9fd6'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'

def monkey(x, base, s=1, pose='sit', flip=False):
    """Our own friendly monkey facing the viewer. pose: sit, up (arms up), leap (arms up, legs stretched)."""
    dk = _mix(FUR, -.15)
    tail = f'<path d="M36 -40 Q 130 -30 124 -110 Q 118 -160 82 -140" stroke="{dk}" stroke-width="15" fill="none" stroke-linecap="round"/>'
    if pose == 'leap':
        tail = f'<path d="M30 -40 Q 120 -10 170 -60 Q 200 -90 170 -110" stroke="{dk}" stroke-width="15" fill="none" stroke-linecap="round"/>'
        legs = (f'<g transform="rotate(25 -24 -30)"><rect x="-36" y="-40" width="24" height="70" rx="12" fill="{F(dk, "cyl")}"/><ellipse cx="-24" cy="34" rx="18" ry="11" fill="{F(TAN)}"/></g>'
                f'<g transform="rotate(-35 24 -30)"><rect x="12" y="-40" width="24" height="70" rx="12" fill="{F(dk, "cyl")}"/><ellipse cx="24" cy="34" rx="18" ry="11" fill="{F(TAN)}"/></g>')
    else:
        legs = (f'<ellipse cx="-38" cy="-24" rx="34" ry="22" fill="{F(dk)}"/><ellipse cx="38" cy="-24" rx="34" ry="22" fill="{F(dk)}"/>'
                f'<ellipse cx="-54" cy="-6" rx="20" ry="10" fill="{F(TAN)}"/><ellipse cx="54" cy="-6" rx="20" ry="10" fill="{F(TAN)}"/>')
    if pose in ('up', 'leap'):
        arms = ''.join(f'<path d="M{sx*40} -124 Q {sx*74} -160 {sx*70} -214" stroke="{dk}" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="{sx*70}" cy="-220" r="12" fill="{F(TAN)}"/>' for sx in (-1, 1))
    else:
        arms = ''.join(f'<path d="M{sx*42} -122 Q {sx*72} -84 {sx*50} -50" stroke="{dk}" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="{sx*48}" cy="-46" r="12" fill="{F(TAN)}"/>' for sx in (-1, 1))
    head = (''.join(f'<circle cx="{sx*58}" cy="-186" r="22" fill="{F(FUR)}"/><circle cx="{sx*58}" cy="-186" r="12" fill="{TAN}"/>' for sx in (-1, 1))
            + f'<circle cx="0" cy="-188" r="56" fill="{F(FUR)}"/>'
            + f'<path d="M-6 -244 Q 0 -262 8 -246 Q 14 -258 18 -242" stroke="{FUR}" stroke-width="7" fill="none" stroke-linecap="round"/>'
            + f'<g fill="{F(TAN)}"><circle cx="-20" cy="-196" r="25"/><circle cx="20" cy="-196" r="25"/><ellipse cx="0" cy="-166" rx="36" ry="28"/></g>'
            + ''.join(f'<ellipse cx="{sx*19}" cy="-196" rx="7" ry="9.5" fill="{INK}"/><circle cx="{sx*19+2.5}" cy="-200" r="2.8" fill="#fff"/>' for sx in (-1, 1))
            + f'<circle cx="-5" cy="-174" r="3" fill="{INK}"/><circle cx="5" cy="-174" r="3" fill="{INK}"/>'
            + f'<path d="M-15 -160 Q 0 -146 15 -160" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>'
            + ''.join(f'<circle cx="{sx*34}" cy="-170" r="8" fill="#f28b8b" opacity=".5" filter="url(#blush)"/>' for sx in (-1, 1))
            + '<path d="M-30 -222 Q -12 -238 10 -232" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".3"/>')
    inner = ((shadow(0, -2, 60) if pose == 'sit' else '') + tail + legs
             + f'<ellipse cx="0" cy="-82" rx="52" ry="68" fill="{F(FUR)}"/><ellipse cx="0" cy="-74" rx="32" ry="46" fill="{F(TAN)}"/>'
             + arms + head)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)

def croc(x, base, s=1, mouth='closed', flip=False, legs=True):
    """Our own friendly crocodile from the side, facing right. base = bottom of the belly. mouth: closed or open (eyes shut)."""
    bumps = ''
    for i in range(14):
        bx = -300 + i * 30
        top = (-45 - 48 * math.sqrt(max(0, 1 - (bx / 150) ** 2))) if bx > -140 else (-18 - (bx + 330) / 230 * 50)
        bumps += f'<path d="M{bx-11} {top+6:.0f} L {bx} {top-14:.0f} L {bx+11} {top+6:.0f} Z" fill="{CDARK}"/>'
    lg = ''
    if legs:
        for lx in (-100, 80):
            lg += f'<rect x="{lx-14}" y="-40" width="30" height="48" rx="13" fill="{F(_mix(CROC, -.1), "cyl")}"/><ellipse cx="{lx+8}" cy="8" rx="24" ry="9" fill="{F(CROC)}"/>'
    eye = lambda ex, ey, far: (f'<circle cx="{ex}" cy="{ey}" r="22" fill="{F(_mix(CROC, -.1) if far else CROC)}"/>'
                               + (f'<path d="M{ex-11} {ey-2} Q {ex} {ey+8} {ex+11} {ey-2}" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>' if mouth == 'open'
                                  else f'<circle cx="{ex+2}" cy="{ey-2}" r="13" fill="#fffdf2"/><circle cx="{ex+5}" cy="{ey-1}" r="7" fill="{INK}"/><circle cx="{ex+7}" cy="{ey-4}" r="2.5" fill="#fff"/>'))
    lower = f'<path d="M150 -52 L 336 -50 Q 356 -48 350 -32 Q 340 -22 300 -22 L 140 -22 Z" fill="{F(CBELLY, "vert")}"/>'
    snout = (f'<path d="M140 -96 Q 200 -110 250 -86 L 330 -80 Q 360 -76 356 -56 Q 352 -46 336 -48 L 150 -48 Z" fill="{F(CROC)}"/>'
             f'<circle cx="338" cy="-82" r="9" fill="{F(CROC)}"/><circle cx="340" cy="-83" r="3" fill="{INK}"/>')
    if mouth == 'open':
        teeth_u = ''.join(f'<path d="M{tx-7} -48 L {tx} -36 L {tx+7} -48 Z" fill="#fff"/>' for tx in (220, 255, 290, 322))
        teeth_l = ''.join(f'<path d="M{tx-7} -50 L {tx} -62 L {tx+7} -50 Z" fill="#fff"/>' for tx in (210, 245, 280, 315))
        head = (lower + f'<path d="M158 -52 L 340 -50 L 334 -128 Z" fill="#e56b7d"/><path d="M210 -58 Q 270 -74 310 -100" stroke="#c8485b" stroke-width="10" fill="none" stroke-linecap="round"/>'
                + teeth_l + f'<g transform="rotate(-24 158 -52)">{snout}{teeth_u}</g>')
    else:
        teeth = ''.join(f'<path d="M{tx-6} -49 L {tx} -38 L {tx+6} -49 Z" fill="#fff"/>' for tx in (250, 290, 326))
        head = lower + snout + teeth + f'<path d="M300 -50 Q 330 -44 346 -58" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>'
    inner = (f'<path d="M-110 -78 Q -230 -64 -340 -20 Q -230 -8 -110 -6 Z" fill="{F(CROC, "vert")}"/>' + bumps
             + f'<ellipse cx="0" cy="-48" rx="150" ry="48" fill="{F(CROC)}"/><ellipse cx="10" cy="-14" rx="120" ry="14" fill="{F(CBELLY)}"/>'
             + ''.join(f'<ellipse cx="{sx}" cy="-62" rx="16" ry="10" fill="{CDARK}" opacity=".45"/>' for sx in (-80, -30, 20, 70))
             + lg + f'<ellipse cx="160" cy="-66" rx="60" ry="40" fill="{F(CROC)}"/>' + head
             + eye(150, -104, True) + eye(184, -108, False))
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)

def river(y, color=WATER, h=800):
    out = f'<rect x="0" y="{y}" width="1200" height="{h-y}" fill="{F(color, "vert")}"/>'
    for yy in range(y + 40, h, 60):
        for xx in range(40 + (yy % 120), 1200, 230):
            out += f'<path d="M{xx} {yy} q 20 -12 40 0 t 40 0" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".45"/>'
    return out

def submerge(inner, y, x1, x2, cid):
    """Clip a swimming animal at the water surface y and draw a foamy wave line from x1 to x2."""
    n = int((x2 - x1) / 60) + 1
    wave = ' '.join('q 30 -14 60 0' if i == 0 else 't 60 0' for i in range(n))
    return (f'<clipPath id="{cid}"><rect x="-10" y="-10" width="1220" height="{y+6}"/></clipPath>'
            f'<g clip-path="url(#{cid})">{inner}</g>'
            f'<path d="M{x1} {y} {wave}" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>')

def fruit_tree(x, base, s=1, fruit=('#f2b134', '#e8742c', '#d7263d')):
    crown = ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{F(c)}"/>' for cx, cy, r, c in ((-55, -170, 60, '#4f9a3a'), (50, -180, 62, '#5fae45'), (0, -230, 68, '#6cbd4f')))
    dots = ''.join(f'<circle cx="{fx}" cy="{fy}" r="12" fill="{F(fruit[i % 3])}"/>' for i, (fx, fy) in enumerate(((-60, -160), (-20, -210), (30, -240), (60, -175), (10, -170), (-50, -220), (40, -205))))
    return g(shadow(0, 0, 70) + f'<path d="M-16 0 L -10 -140 L 10 -140 L 16 0 Z" fill="{F("#8d5a2b", "cyl")}"/>' + crown + dots, x, base, s)

def island(x, y, w=420, trees=3, s=.6):
    out = f'<ellipse cx="{x}" cy="{y}" rx="{w/2}" ry="34" fill="{F("#e9d39a", "vert")}"/><ellipse cx="{x}" cy="{y-10}" rx="{w/2-30}" ry="26" fill="{F("#8fc86a", "vert")}"/>'
    for i in range(trees):
        tx = x - w / 2 + 80 + i * (w - 160) / max(1, trees - 1)
        out += fruit_tree(tx, y - 8, s)
    return out

def bank_tree(x, base, s=1, branch=True):
    br = f'<path d="M20 -300 Q 140 -320 250 -300" stroke="{_mix("#8d5a2b", -.05)}" stroke-width="30" fill="none" stroke-linecap="round"/>' if branch else ''
    crown = ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{F(c)}"/>' for cx, cy, r, c in ((-90, -430, 100, '#3f8a34'), (70, -460, 110, '#4f9a3a'), (-10, -540, 110, '#5fae45'), (150, -390, 70, '#4f9a3a'), (-150, -370, 70, '#3f8a34')))
    return g(f'<path d="M-50 0 Q -30 -200 -24 -420 L 34 -420 Q 40 -200 60 0 Z" fill="{F("#8d5a2b", "cyl")}"/>' + br + crown, x, base, s)

def word(x, y, t, size=54, c='#d7263d', r=-8):
    return f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" stroke="#fff" stroke-width="6" paint-order="stroke" transform="rotate({r} {x} {y})">{t}</text>'

# 1. The monkey in his tree on the riverbank; the crocodile calls from the water
s = Scene(sky='#cfe9f7')
s.add(sun(1080, 110, 55), cloud(560, 90, .9), cloud(860, 150, .6))
s.add(f'<path d="M0 360 Q 300 330 600 360 T 1200 350 V 420 H 0 Z" fill="{F("#7fbf5c", "vert")}"/>')
s.add(river(400))
s.add(island(820, 480, 440, 3, .62))
s.add(f'<path d="M0 420 Q 160 410 330 470 Q 420 560 380 800 H 0 Z" fill="{F("#9ccf6e", "vert")}"/>')
s.add(bush(60, 790, .8))
s.add(bank_tree(150, 760, 1.05))
s.add(monkey(330, 427, .62))
s.add(submerge(croc(700, 742, .95, flip=True, legs=False), 712, 350, 1040, 'wa'))
s.add(word(560, 560, 'Hello, Monkey!', 46, '#2e6b2a', -4))
s.save(SLUG, 'monkey-in-tree-by-river-crocodile-calling',
       'A little brown monkey sitting in a big tree on a riverbank while a green crocodile calls up to him from the water, with a fruit tree island in the river')

# 2. The monkey rides on the crocodile's back across the river
s = Scene(sky='#cfe9f7')
s.add(sun(110, 110, 55), cloud(420, 100, .8), cloud(900, 80, 1))
s.add(f'<path d="M0 330 Q 300 300 600 330 T 1200 320 V 400 H 0 Z" fill="{F("#7fbf5c", "vert")}"/>')
s.add(river(380))
s.add(island(1010, 430, 360, 2, .5))
s.add(submerge(croc(560, 640, 1.15, legs=False) + monkey(520, 560, .72), 612, 150, 1000, 'wb'))
for sx, sy in ((180, 590), (230, 570), (980, 600), (1030, 585)):
    s.add(f'<circle cx="{sx}" cy="{sy}" r="9" fill="#ffffff" opacity=".85"/>')
s.add(f'<path d="M140 620 q 40 -30 80 0 M940 625 q 40 -30 80 0" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/>')
s.save(SLUG, 'monkey-riding-crocodile-back-across-river',
       "The monkey riding on the crocodile's back in the middle of the river, holding on tight as the crocodile swims")

# 3. Sunset: the crocodile on the rock opens wide, eyes shut, and the monkey leaps over him
s = Scene(sky='#f7b27a')
s.add(f'<circle cx="600" cy="420" r="110" fill="{F("#ffd36b")}" opacity=".95"/>')
s.add(cloud(160, 120, .9, '#ffd9c2'), cloud(880, 100, .8, '#ffd9c2'))
s.add(f'<path d="M0 380 Q 300 350 600 380 T 1200 370 V 430 H 0 Z" fill="{F("#6f9e4f", "vert")}"/>')
s.add(river(420, '#4a7fc0'))
s.add(island(170, 520, 360, 2, .5))
s.add(f'<path d="M820 440 Q 1000 430 1200 450 V 800 H 900 Q 840 640 820 440 Z" fill="{F("#7fb85a", "vert")}"/>')
s.add(bank_tree(1080, 700, .8, branch=False))
s.add(f'<path d="M330 700 C 330 600 420 570 520 570 C 640 570 700 610 700 700 Z" fill="{F("#9a8f84")}"/>')
s.add(croc(470, 610, .9, mouth='open'))
s.add(f'<path d="M330 698 q 30 -12 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>')
s.add(''.join(f'<path d="M{620-i*6} {250+i*30} h -60" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".8"/>' for i in range(3)))
s.add(monkey(740, 300, .62, pose='leap'))
s.add(word(300, 250, 'Boing!', 64, '#d7263d', -8))
s.save(SLUG, 'monkey-jumping-over-crocodile-on-rock-at-sunset',
       'At sunset the monkey leaps high over the crocodile, who lies on a rock in the river with his mouth wide open and his eyes shut tight')
print('ok')
