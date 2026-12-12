import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import bush, moon, stars
SLUG = 'the-monkey-king-bridge'
KING_FUR, KING_TAN = '#c8913a', '#f6dcae'     # the Monkey King: golden fur (same in every picture)
FUR, TAN = '#8d5a2b', '#efcfa4'               # the troop: brown fur
MANGO, MANGO_SMALL = '#f4a92c', '#8cc152'
WATER = '#4f9fd6'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'

def monkey(x, base, s=1, pose='sit', fur=FUR, tan=TAN, point=False, closed=False, flip=False):
    """Our own friendly monkey facing the viewer. pose: sit or up (arms up). point=True raises one arm."""
    dk = _mix(fur, -.15)
    tail = f'<path d="M36 -40 Q 130 -30 124 -110 Q 118 -160 82 -140" stroke="{dk}" stroke-width="15" fill="none" stroke-linecap="round"/>'
    legs = (f'<ellipse cx="-38" cy="-24" rx="34" ry="22" fill="{F(dk)}"/><ellipse cx="38" cy="-24" rx="34" ry="22" fill="{F(dk)}"/>'
            f'<ellipse cx="-54" cy="-6" rx="20" ry="10" fill="{F(tan)}"/><ellipse cx="54" cy="-6" rx="20" ry="10" fill="{F(tan)}"/>')
    up = lambda sx: f'<path d="M{sx*40} -124 Q {sx*74} -160 {sx*70} -214" stroke="{dk}" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="{sx*70}" cy="-220" r="12" fill="{F(tan)}"/>'
    down = lambda sx: f'<path d="M{sx*42} -122 Q {sx*72} -84 {sx*50} -50" stroke="{dk}" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="{sx*48}" cy="-46" r="12" fill="{F(tan)}"/>'
    if pose == 'up': arms = up(-1) + up(1)
    elif point: arms = down(-1) + f'<path d="M40 -124 Q 110 -110 168 -66" stroke="{dk}" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="172" cy="-62" r="12" fill="{F(tan)}"/>'
    else: arms = down(-1) + down(1)
    if closed:
        eyes = ''.join(f'<path d="M{sx*19-9} -196 Q {sx*19} -188 {sx*19+9} -196" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>' for sx in (-1, 1))
    else:
        eyes = ''.join(f'<ellipse cx="{sx*19}" cy="-196" rx="7" ry="9.5" fill="{INK}"/><circle cx="{sx*19+2.5}" cy="-200" r="2.8" fill="#fff"/>' for sx in (-1, 1))
    head = (''.join(f'<circle cx="{sx*58}" cy="-186" r="22" fill="{F(fur)}"/><circle cx="{sx*58}" cy="-186" r="12" fill="{tan}"/>' for sx in (-1, 1))
            + f'<circle cx="0" cy="-188" r="56" fill="{F(fur)}"/>'
            + f'<path d="M-6 -244 Q 0 -262 8 -246 Q 14 -258 18 -242" stroke="{fur}" stroke-width="7" fill="none" stroke-linecap="round"/>'
            + f'<g fill="{F(tan)}"><circle cx="-20" cy="-196" r="25"/><circle cx="20" cy="-196" r="25"/><ellipse cx="0" cy="-166" rx="36" ry="28"/></g>'
            + eyes + f'<circle cx="-5" cy="-174" r="3" fill="{INK}"/><circle cx="5" cy="-174" r="3" fill="{INK}"/>'
            + f'<path d="M-15 -160 Q 0 -146 15 -160" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>'
            + ''.join(f'<circle cx="{sx*34}" cy="-170" r="8" fill="#f28b8b" opacity=".5" filter="url(#blush)"/>' for sx in (-1, 1))
            + '<path d="M-30 -222 Q -12 -238 10 -232" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".3"/>')
    inner = (shadow(0, -2, 60) + tail + legs
             + f'<ellipse cx="0" cy="-82" rx="52" ry="68" fill="{F(fur)}"/><ellipse cx="0" cy="-74" rx="32" ry="46" fill="{F(tan)}"/>'
             + arms + head)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)

def runner(x, y, s=1, fur=FUR, tan=TAN, baby=False):
    """A small monkey seen from the side, running to the right on all fours; y = the line its paws touch."""
    dk = _mix(fur, -.15)
    inner = (f'<path d="M-46 -40 Q -90 -60 -84 -100 Q -80 -120 -64 -112" stroke="{dk}" stroke-width="9" fill="none" stroke-linecap="round"/>'
             f'<path d="M-30 -30 L -46 0" stroke="{dk}" stroke-width="13" stroke-linecap="round"/><path d="M30 -30 L 50 0" stroke="{dk}" stroke-width="13" stroke-linecap="round"/>'
             f'<ellipse cx="0" cy="-40" rx="50" ry="26" fill="{F(fur)}"/>'
             f'<path d="M-20 -30 L -6 0" stroke="{fur}" stroke-width="13" stroke-linecap="round"/><path d="M24 -30 L 36 0" stroke="{fur}" stroke-width="13" stroke-linecap="round"/>'
             f'<circle cx="62" cy="-66" r="13" fill="{F(fur)}"/><circle cx="62" cy="-66" r="7" fill="{tan}"/>'
             f'<circle cx="74" cy="-58" r="30" fill="{F(fur)}"/><ellipse cx="86" cy="-54" rx="20" ry="17" fill="{F(tan)}"/>'
             f'<ellipse cx="88" cy="-62" rx="4.5" ry="6" fill="{INK}"/><circle cx="89.5" cy="-64" r="1.8" fill="#fff"/>'
             f'<path d="M86 -46 Q 94 -42 100 -48" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>')
    if baby:
        inner += (f'<circle cx="-10" cy="-74" r="16" fill="{F(fur)}"/><ellipse cx="-4" cy="-72" rx="10" ry="9" fill="{F(tan)}"/>'
                  f'<circle cx="-2" cy="-75" r="2.6" fill="{INK}"/><path d="M-26 -66 Q -40 -62 -38 -50" stroke="{dk}" stroke-width="5" fill="none" stroke-linecap="round"/>')
    return g(inner, x, y, s)

def mango(x, y, s=1, c=MANGO, r=0):
    return g(f'<path d="M0 -4 V -16" stroke="#6b8e23" stroke-width="3"/><path d="M0 -14 C 22 -14 26 18 6 30 C -14 38 -22 14 -16 0 C -12 -10 -6 -14 0 -14 Z" fill="{F(c)}"/>'
             f'<ellipse cx="8" cy="-18" rx="9" ry="4" fill="#5fae45" transform="rotate(-20 8 -18)"/>', x, y, s, r)

def mountains(y=430, night=False):
    out = ''
    for mx, h, w, c in ((140, 260, 420, '#9fb3c8'), (520, 330, 520, '#8ea4bb'), (900, 280, 460, '#9fb3c8'), (1180, 220, 380, '#a9bccf')):
        if night: c = _mix(c, -.45)
        out += f'<path d="M{mx-w/2} {y} L {mx} {y-h} L {mx+w/2} {y} Z" fill="{F(c, "vert")}"/>'
        cap = '#ffffff' if not night else '#c9d3e6'
        out += f'<path d="M{mx-w*0.13} {y-h*0.74} L {mx} {y-h} L {mx+w*0.13} {y-h*0.74} L {mx+w*0.06} {y-h*0.68} L {mx} {y-h*0.76} L {mx-w*0.06} {y-h*0.68} Z" fill="{cap}"/>'
    return out

def river_band(y1, y2, color=WATER):
    out = f'<rect x="0" y="{y1}" width="1200" height="{y2-y1}" fill="{F(color, "vert")}"/>'
    for yy in range(y1 + 26, y2, 44):
        for xx in range(30 + (yy % 140), 1200, 210):
            out += f'<path d="M{xx} {yy} q 18 -10 36 0 t 36 0" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".45"/>'
    return out

def big_crown(cx, cy, scale=1, dark=False):
    cols = ('#3f8a34', '#4f9a3a', '#5fae45', '#4f9a3a', '#3f8a34')
    if dark: cols = tuple(_mix(c, -.45) for c in cols)
    pts = ((-150, 40, 120), (0, -30, 150), (150, 30, 125), (-60, 90, 120), (80, 100, 115))
    return ''.join(f'<circle cx="{cx+dx*scale}" cy="{cy+dy*scale}" r="{r*scale}" fill="{F(c)}"/>' for (dx, dy, r), c in zip(pts, cols))

def word(x, y, t, size=46, c='#d7263d', r=-6):
    return f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" stroke="#fff" stroke-width="6" paint-order="stroke" transform="rotate({r} {x} {y})">{t}</text>'

# 1. The giant mango tree by the river; the Monkey King points at the tiny mangoes on the river branch
s = Scene(sky='#bfe3f5')
s.add(sun(1090, 90, 44), cloud(220, 90, .8), cloud(640, 60, .7))
s.add(mountains(450))
s.add(f'<rect x="0" y="430" width="1200" height="40" fill="{F("#8fc865", "vert")}"/>')
s.add(bush(980, 470, .6), bush(1130, 470, .5))
s.add(river_band(466, 610))
s.add(f'<path d="M0 600 Q 300 584 640 604 T 1200 600 V 800 H 0 Z" fill="{F("#8fc865", "vert")}"/>')
# trunk and the long branch over the river
s.add(shadow(300, 735, 160))
s.add(f'<path d="M230 740 Q 260 560 250 330 L 340 330 Q 330 560 380 740 Z" fill="{F("#8d5a2b", "cyl")}"/>')
s.add(f'<path d="M320 360 Q 560 300 900 360" stroke="#7d4f25" stroke-width="34" fill="none" stroke-linecap="round"/>')
s.add(f'<path d="M760 340 Q 830 300 880 290" stroke="#7d4f25" stroke-width="16" fill="none" stroke-linecap="round"/>')
s.add(big_crown(290, 200, 1.0))
s.add(f'<circle cx="950" cy="300" r="46" fill="{F("#5fae45")}"/><circle cx="905" cy="280" r="34" fill="{F("#4f9a3a")}"/>')
# big ripe mangoes in the crown, tiny green ones on the river branch
for mx, my, r in ((170, 180, -10), (250, 120, 8), (360, 150, -6), (420, 230, 12), (200, 290, 4), (330, 280, -14), (120, 250, 10), (440, 120, -8)):
    s.add(mango(mx, my, 1.1, MANGO, r))
for mx, my in ((880, 360), (920, 350), (850, 368), (900, 330)):
    s.add(mango(mx, my + 20, .55, MANGO_SMALL))
# the troop in the tree and on the ground
s.add(monkey(190, 250, .45, 'up'), monkey(390, 200, .42), monkey(290, 110, .4, 'up'), monkey(480, 330, .4))
s.add(monkey(120, 720, .55), monkey(470, 730, .5, 'up'), runner(620, 720, .8, baby=True))
# the Monkey King on the river branch, pointing at the tiny mangoes
s.add(monkey(700, 352, .62, fur=KING_FUR, tan=KING_TAN, point=True))
s.save(SLUG, 'monkey-king-pointing-at-mangoes-in-giant-tree-by-river',
       'A golden Monkey King sitting on a long branch over the river and pointing at tiny green mangoes, while brown monkeys eat big golden mangoes in the giant tree with snowy mountains behind')

# 2. Night: the Monkey King holds the branch while the troop runs across his back and the bamboo
s = Scene(sky='#1d2b53')
s.add(moon(600, 110, 50), stars(((90, 60), (240, 130), (380, 50), (820, 70), (980, 150), (1120, 50), (720, 190), (460, 180), (160, 220)), 3.5))
s.add(mountains(470, night=True))
# river in the middle, steep banks on both sides
s.add(river_band(470, 800, '#2f6fa8'))
s.add(f'<path d="M0 300 L 260 300 Q 300 300 310 360 L 340 800 H 0 Z" fill="{F("#5b7d3a", "vert")}"/>')
s.add(f'<path d="M1200 330 L 960 330 Q 920 330 912 390 L 880 800 H 1200 Z" fill="{F("#5b7d3a", "vert")}"/>')
s.add(f'<path d="M0 300 L 260 300 Q 300 300 310 360 L 312 380 L 0 380 Z" fill="#6f9447" opacity=".7"/>')
# a small campfire glow far below on the left bank
s.add(f'<circle cx="120" cy="700" r="70" fill="#f6b94b" opacity=".18" filter="url(#soft)"/><path d="M104 712 Q 120 660 136 712 Z" fill="#f6b94b"/><path d="M112 712 Q 120 684 128 712 Z" fill="#fde68a"/>')
# the mango tree on the left bank with the branch reaching out
s.add(f'<path d="M90 310 Q 110 200 100 90 L 170 90 Q 160 200 190 310 Z" fill="{F("#6b4520", "cyl")}"/>')
s.add(f'<path d="M150 160 Q 300 150 420 210" stroke="#6b4520" stroke-width="26" fill="none" stroke-linecap="round"/>')
s.add(big_crown(130, 60, .75, dark=True))
s.add(mango(60, 80, .8, '#c88a2a'), mango(200, 40, .8, '#c88a2a'))
# the tree on the far bank where the bamboo is tied
s.add(f'<path d="M1040 340 Q 1050 220 1046 150 L 1100 150 Q 1096 220 1110 340 Z" fill="{F("#6b4520", "cyl")}"/>')
s.add(big_crown(1080, 110, .55, dark=True))
s.add(bush(980, 340, .5, '#3f6e2c'))
# the bamboo from the far tree to the Monkey King's waist
s.add(f'<path d="M1050 250 Q 800 300 560 262" stroke="#c9b458" stroke-width="12" fill="none" stroke-linecap="round"/>')
s.add(''.join(f'<path d="M{bx} {by-7} v 14" stroke="#8c7a2e" stroke-width="4"/>' for bx, by in ((640, 274), (740, 286), (840, 290), (940, 282))))
s.add(f'<path d="M1040 240 l 22 0 l 0 22 l -22 0 Z" fill="none" stroke="#8c7a2e" stroke-width="5"/>')
# the Monkey King stretched out: hands on the branch, body over the water, bamboo knotted at his waist
dk = _mix(KING_FUR, -.15)
king = (f'<path d="M438 210 Q 470 236 500 252" stroke="{dk}" stroke-width="20" fill="none" stroke-linecap="round"/>'
        f'<path d="M418 218 Q 450 246 480 262" stroke="{KING_FUR}" stroke-width="20" fill="none" stroke-linecap="round"/>'
        f'<circle cx="424" cy="210" r="13" fill="{F(KING_TAN)}"/><circle cx="410" cy="216" r="13" fill="{F(KING_TAN)}"/>'
        f'<path d="M600 268 Q 650 262 680 290" stroke="{dk}" stroke-width="18" fill="none" stroke-linecap="round"/>'
        f'<path d="M596 282 Q 640 290 662 318" stroke="{dk}" stroke-width="18" fill="none" stroke-linecap="round"/>'
        f'<path d="M606 286 Q 650 330 636 360 Q 626 380 610 368" stroke="{dk}" stroke-width="11" fill="none" stroke-linecap="round"/>'
        f'<ellipse cx="545" cy="270" rx="70" ry="34" fill="{F(KING_FUR)}" transform="rotate(10 545 270)"/>'
        f'<ellipse cx="545" cy="282" rx="46" ry="14" fill="{F(KING_TAN)}" transform="rotate(10 545 282)"/>'
        f'<ellipse cx="568" cy="274" rx="9" ry="35" fill="#c9b458" stroke="#8c7a2e" stroke-width="3" transform="rotate(10 568 274)"/><circle cx="574" cy="262" r="9" fill="#8c7a2e"/>')
s.add(king)
s.add(g(''.join(f'<circle cx="{sx*36}" cy="-6" r="14" fill="{F(KING_FUR)}"/><circle cx="{sx*36}" cy="-6" r="7" fill="{KING_TAN}"/>' for sx in (-1, 1))
        + f'<circle cx="0" cy="0" r="36" fill="{F(KING_FUR)}"/>'
        + f'<g fill="{F(KING_TAN)}"><circle cx="-12" cy="-4" r="15"/><circle cx="12" cy="-4" r="15"/><ellipse cx="0" cy="14" rx="22" ry="16"/></g>'
        + ''.join(f'<ellipse cx="{sx*12}" cy="-4" rx="4.5" ry="6" fill="{INK}"/><circle cx="{sx*12+1.6}" cy="-6.5" r="1.8" fill="#fff"/>' for sx in (-1, 1))
        + f'<path d="M-9 20 Q 0 27 9 20" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>', 488, 286))
# monkeys running over his back and along the bamboo
s.add(runner(548, 240, .5), runner(680, 286, .55, baby=True), runner(800, 300, .55), runner(920, 290, .55))
# monkeys already safe on the far bank, and more waiting in the tree
s.add(monkey(1140, 340, .32, 'up'), monkey(990, 336, .3), monkey(80, 296, .3, 'up'), monkey(230, 296, .28))
s.add(word(700, 470, 'Run softly, run quickly!', 36, '#f2b134', -3))
s.save(SLUG, 'monkey-king-making-bridge-with-bamboo-across-river-at-night',
       'At night under the moon, the golden Monkey King holds the end of a branch with both hands and stretches over the river, with bamboo tied at his waist to a tree on the far bank, while small brown monkeys run across his back to safety')

# 3. Morning: the kind king cares for the tired Monkey King on a soft bed by the river
s = Scene(sky='#ffd9a8')
s.add(sun(700, 150, 60, '#ffb347'), cloud(160, 110, .8, '#fff4e6'), cloud(560, 80, .6, '#fff4e6'))
s.add(mountains(430))
s.add(f'<rect x="0" y="420" width="1200" height="40" fill="{F("#8fc865", "vert")}"/>')
s.add(f'<path d="M960 440 Q 1000 330 990 250 L 1040 250 Q 1036 330 1070 440 Z" fill="{F("#8d5a2b", "cyl")}"/>' + big_crown(1010, 210, .55))
s.add(monkey(760, 452, .3, 'up'), monkey(1110, 452, .3), monkey(1040, 300, .26, 'up'))
s.add(river_band(455, 560))
s.add(f'<path d="M0 548 Q 300 534 640 552 T 1200 548 V 800 H 0 Z" fill="{F("#8fc865", "vert")}"/>')
# a low wooden platform with a soft bed
s.add(shadow(520, 712, 270))
s.add(f'<rect x="270" y="610" width="500" height="34" rx="8" fill="{F("#b97a45", "vert")}"/>'
      + ''.join(f'<rect x="{lx}" y="640" width="26" height="70" rx="6" fill="{F("#9a6a3e", "cyl")}"/>' for lx in (290, 500, 730)))
s.add(f'<rect x="290" y="572" width="460" height="48" rx="22" fill="{F("#fff1d6", "vert")}"/><ellipse cx="350" cy="560" rx="70" ry="30" fill="{F("#ffffff")}"/>')
# the Monkey King resting, wrapped in a yellow cloth, smiling
s.add(monkey(430, 612, .62, fur=KING_FUR, tan=KING_TAN))
s.add(f'<path d="M370 612 Q 368 560 400 548 Q 470 540 500 560 Q 520 590 520 612 Z" fill="{F("#f2c230")}"/><path d="M380 586 Q 440 572 508 590" stroke="#d9a520" stroke-width="5" fill="none"/>')
# a little cup of sweet water on the bed
s.add(f'<path d="M640 566 L 648 600 H 680 L 688 566 Z" fill="{F("#c0674a", "cyl")}"/><ellipse cx="664" cy="566" rx="24" ry="7" fill="#8fcbef"/>')
# the kind human king with a gold crown, kneeling beside the bed
KING = dict(skin='#c98d64', hair='#2e1c12', top='#7b3fa0', skirt='#5b2d73', glasses=False, bun=False)
s.add(g(grown_up(0, 0, 1, **KING) + '<path d="M-44 -384 L -40 -430 L -20 -404 L 0 -440 L 20 -404 L 40 -430 L 44 -384 Z" fill="%s"/>' % F('#f2c230')
        + '<circle cx="0" cy="-410" r="6" fill="#d7263d"/><circle cx="-28" cy="-398" r="4.5" fill="#3d86c6"/><circle cx="28" cy="-398" r="4.5" fill="#3d86c6"/>', 860, 760, .9))
s.add(word(110, 330, 'Thank you for teaching me.', 38, '#7b3fa0', -3))
s.save(SLUG, 'kind-king-caring-for-tired-monkey-king-at-sunrise',
       'At sunrise by the river, a kind king in a purple robe and gold crown stands beside a wooden platform where the golden Monkey King rests on a soft bed wrapped in a yellow cloth, while monkeys watch from a tree across the water')
print('ok')
