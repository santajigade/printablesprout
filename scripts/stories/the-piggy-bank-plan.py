import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import moon, stars, bush
SLUG = 'the-piggy-bank-plan'
ZOE = dict(skin='#d9a07a', hair='#2b1d14', shirt='#7b5cc4', pants='#3d5a80', shoes='#e8742c', pony=True)
DAD = dict(skin='#c98d64', hair='#2b1d14', top='#2a9d8f', skirt='#3b3550', glasses=True, bun=False)
SCOPE = '#3d6fb8'
GOLD, SILVER = '#f2b134', '#c9ccd3'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'

def txt(x, y, t, size=28, c=INK, anchor='middle', w='bold', r=0):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{FONT}" font-size="{size}" font-weight="{w}" fill="{c}" transform="rotate({r} {x} {y})">{t}</text>'

def telescope(x, y, s=1, ang=-30, legs=True, tag=False, leg=150):
    """A toy telescope on a tripod. x, y = the mount point; the tube points up and to the right by ang degrees."""
    tube = (f'<rect x="-110" y="-22" width="230" height="44" rx="14" fill="{F(SCOPE, "vert")}"/>'
            f'<rect x="110" y="-30" width="44" height="60" rx="10" fill="{F(_mix(SCOPE, -.15), "vert")}"/>'
            f'<rect x="-150" y="-13" width="44" height="26" rx="8" fill="{F("#2b3f6b", "vert")}"/>'
            f'<rect x="-40" y="-22" width="14" height="44" fill="{F(GOLD, "vert")}"/><rect x="60" y="-22" width="14" height="44" fill="{F(GOLD, "vert")}"/>'
            f'<ellipse cx="154" cy="0" rx="8" ry="28" fill="#cfe9f7"/>')
    out = ''
    if legs:
        out += ''.join(f'<path d="M0 0 L {dx} {leg}" stroke="{F("#6b6f78", "cyl")}" stroke-width="10" stroke-linecap="round"/>' for dx in (-70, 0, 70))
    out += f'<g transform="rotate({ang})">{tube}</g><circle cx="0" cy="0" r="14" fill="{F("#6b6f78")}"/>'
    if tag:
        out += f'<path d="M30 8 L 64 70" stroke="#8d6e63" stroke-width="2"/><g transform="rotate(8 64 70)"><rect x="34" y="70" width="70" height="40" rx="6" fill="#ffffff" stroke="{INK}" stroke-width="2"/>{txt(69, 99, "$24", 24, "#d7263d")}</g>'
    return g(out, x, y, s)

def pig(x, base, s=1):
    """A pink piggy bank."""
    pink, dk = '#f4a6b8', '#d9788f'
    inner = (shadow(0, 0, 80) +
             ''.join(f'<rect x="{lx}" y="-40" width="24" height="40" rx="8" fill="{F(dk, "cyl")}"/>' for lx in (-60, -24, 20, 50)) +
             f'<path d="M-92 -84 q -26 -6 -22 -26 q 4 -14 16 -4" stroke="{dk}" stroke-width="6" fill="none" stroke-linecap="round"/>'
             f'<ellipse cx="0" cy="-86" rx="96" ry="64" fill="{F(pink)}"/>'
             f'<path d="M30 -140 L 44 -172 L 64 -134 Z" fill="{F(dk)}"/><path d="M-6 -146 L 4 -176 L 26 -142 Z" fill="{F(pink)}"/>'
             f'<rect x="-30" y="-150" width="50" height="8" rx="4" fill="#8a4a5c"/>'
             f'<ellipse cx="96" cy="-82" rx="22" ry="26" fill="{F(dk)}"/><ellipse cx="90" cy="-90" rx="4" ry="6" fill="#8a4a5c"/><ellipse cx="102" cy="-76" rx="4" ry="6" fill="#8a4a5c"/>'
             f'<ellipse cx="56" cy="-108" rx="7" ry="9" fill="{INK}"/><circle cx="58" cy="-111" r="2.5" fill="#fff"/>'
             f'<circle cx="62" cy="-82" r="10" fill="#f28b8b" opacity=".5" filter="url(#blush)"/>')
    return g(inner, x, base, s)

def coin(x, y, r=16, c=GOLD):
    return f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*0.4:.1f}" fill="{F(c)}"/><ellipse cx="{x}" cy="{y-1}" rx="{r*0.6:.1f}" ry="{r*0.22:.1f}" fill="none" stroke="{_mix(c, -.25)}" stroke-width="2"/>'

def jar(x, base, label, coins=4, goal=False, lid='#e8742c'):
    """A clear jar with a label and a pile of coins inside."""
    w, h = 130, 170
    out = shadow(x, base, 75, 12, .2)
    out += f'<rect x="{x-w/2}" y="{base-h}" width="{w}" height="{h}" rx="22" fill="#e6f5fd" opacity=".75" stroke="#9fc6dc" stroke-width="4"/>'
    for i in range(coins):
        cx = x - 34 + (i % 4) * 22 + (i // 4 % 2) * 10
        cy = base - 14 - (i // 4) * 11
        out += coin(cx, cy, 15, GOLD if i % 3 else SILVER)
    out += f'<rect x="{x-w/2-6}" y="{base-h-24}" width="{w+12}" height="30" rx="10" fill="{F(lid, "vert")}"/>'
    out += f'<rect x="{x-50}" y="{base-h+38}" width="100" height="44" rx="8" fill="#ffffff" stroke="{INK}" stroke-width="2"/>' + txt(x, base - h + 70, label, 24)
    out += f'<path d="M{x-w/2+14} {base-h+16} V {base-30}" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".7"/>'
    if goal:   # Zoe's drawing of the telescope taped above the label
        out += (f'<g transform="rotate(-6 {x} {base-h+8})"><rect x="{x-44}" y="{base-h-14}" width="88" height="48" rx="4" fill="#fffdf2" stroke="{INK}" stroke-width="2"/>'
                f'<rect x="{x-50}" y="{base-h-18}" width="22" height="10" fill="#f6e7a8" opacity=".9"/><rect x="{x+28}" y="{base-h-18}" width="22" height="10" fill="#f6e7a8" opacity=".9"/>'
                + g(f'<rect x="-26" y="-6" width="52" height="12" rx="4" fill="{SCOPE}"/><path d="M-6 6 L -14 18 M 0 6 V 18 M 6 6 L 14 18" stroke="{INK}" stroke-width="2"/>', x, base - h + 6, 1, -20) + '</g>')
    return out

def chart(x, y, done=1):
    out = f'<rect x="{x}" y="{y}" width="230" height="250" rx="10" fill="#ffffff" stroke="{INK}" stroke-width="3"/>' + txt(x + 115, y + 40, 'MY GOAL', 28, '#3d6fb8')
    for i in range(9):
        bx, by = x + 25 + (i % 3) * 64, y + 60 + (i // 3) * 60
        fill = '#f2b134' if i < done else '#ffffff'
        out += f'<rect x="{bx}" y="{by}" width="52" height="48" rx="6" fill="{fill}" stroke="{INK}" stroke-width="2.5"/>' + txt(bx + 26, by + 33, str(i + 1), 22, '#8a8a8a' if i >= done else INK)
    return out

def star_shape(x, y, r=10, c='#fff4c2'):
    pts = ' '.join(f'{x + math.cos(math.pi/2 + i*math.pi/5) * (r if i % 2 == 0 else r*0.45):.1f},{y - math.sin(math.pi/2 + i*math.pi/5) * (r if i % 2 == 0 else r*0.45):.1f}' for i in range(10))
    return f'<polygon points="{pts}" fill="{c}"/>'

# 1. Zoe and Dad look at the telescope in the toy shop window
s = Scene(sky='#cfe9f7')
s.add(cloud(1000, 60, .7))
s.add(f'<rect x="0" y="90" width="1200" height="580" fill="{F("#f3d9a4", "vert")}"/>')
s.add(''.join(f'<path d="M0 {yy} H 1200" stroke="#e5c48a" stroke-width="3"/>' for yy in range(140, 660, 50)))
s.add(f'<rect x="300" y="104" width="600" height="70" rx="12" fill="{F("#d7263d", "vert")}"/>' + txt(600, 155, 'TOY SHOP', 46, '#ffffff'))
s.add(''.join(f'<path d="M{80+i*70} 200 h 70 v 50 q -35 26 -70 0 Z" fill="{F("#d7263d" if i % 2 == 0 else "#ffffff", "vert")}"/>' for i in range(10)))
s.add(f'<rect x="90" y="250" width="680" height="370" rx="8" fill="#ffffff"/><rect x="104" y="264" width="652" height="342" fill="{F("#d6eefa", "vert")}"/>')
s.add(f'<rect x="104" y="410" width="652" height="16" fill="{F("#b97a45", "vert")}"/><rect x="104" y="590" width="652" height="16" fill="{F("#b97a45", "vert")}"/>')
s.add(telescope(430, 312, .75, -12, legs=True, tag=True, leg=130))
s.add(f'<circle cx="190" cy="560" r="30" fill="{F("#e5607f")}"/><path d="M162 552 Q 190 540 218 552" stroke="#ffffff" stroke-width="5" fill="none"/>')
s.add(''.join(f'<rect x="{bx}" y="{by}" width="44" height="44" rx="6" fill="{F(c)}"/>' for bx, by, c in ((600, 546, '#43a047'), (648, 546, '#f2b134'), (624, 502, '#3d6fb8'))))
s.add(f'<rect x="250" y="530" width="90" height="60" rx="8" fill="{F("#e8742c")}"/><circle cx="268" cy="594" r="12" fill="{F(INK)}"/><circle cx="322" cy="594" r="12" fill="{F(INK)}"/>')
s.add(f'<path d="M140 290 L 300 440" stroke="#ffffff" stroke-width="14" opacity=".4" stroke-linecap="round"/>')
s.add(f'<rect x="850" y="250" width="200" height="420" rx="10" fill="{F("#5b7fd1", "vert")}"/><rect x="872" y="276" width="156" height="150" rx="8" fill="#d6eefa"/><circle cx="1020" cy="480" r="10" fill="{GOLD}"/>')
s.add(f'<rect x="0" y="660" width="1200" height="140" fill="{F("#b9b4ae", "vert")}"/>' + ''.join(f'<path d="M{xx} 660 V 800" stroke="#a19b94" stroke-width="3"/>' for xx in range(150, 1200, 200)))
s.add(kid(470, 770, .95, **ZOE))
s.add(grown_up(760, 780, 1, **DAD))
s.save(SLUG, 'girl-looking-at-telescope-in-toy-shop-window',
       'Zoe and her dad on a sidewalk looking at a blue toy telescope with a price tag in a toy shop window')

# 2. Save, Spend, Share: Zoe drops coins into three jars at the kitchen table
s = Scene(sky='#fdf1dc')
s.add(f'<rect x="0" y="0" width="1200" height="520" fill="{F("#fbe8c8", "vert")}"/>')
s.add(window(60, 70, 260, 220, '#ffffff', '#bfe3f5'))
s.add(chart(900, 60, 1))
s.add(f'<rect x="0" y="520" width="1200" height="280" fill="{F("#c99a68", "vert")}"/>')
s.add(kid(600, 700, 1.05, arm_up=True, holding=coin(68, -252, 16), **ZOE))
s.add(table(100, 520, 1000))
s.add(pig(210, 520, .9))
s.add(jar(420, 520, 'SPEND', 3, lid='#e8742c'))
s.add(jar(800, 520, 'SAVE', 12, goal=True, lid='#43a047'))
s.add(jar(985, 520, 'SHARE', 3, lid='#e5607f'))
s.add(coin(780, 270, 15), f'<path d="M780 240 v -26 M764 244 l -8 -18 M796 244 l 8 -18" stroke="#7fb3c9" stroke-width="4" stroke-linecap="round"/>')
s.add(coin(330, 512, 15), coin(355, 508, 15, SILVER), coin(1075, 512, 15))
s.add(txt(690, 240, 'Clink!', 46, '#3d6fb8', r=-8))
s.save(SLUG, 'girl-sorting-coins-into-save-spend-share-jars',
       'Zoe at the kitchen table dropping coins into three jars labeled Save, Spend and Share, next to a pink piggy bank and a chart with nine boxes')

# 3. Week seven: Zoe and Dad look at the moon through the new telescope
s = Scene(sky='#1f2d5c')
s.add(stars([(80, 90), (200, 200), (330, 60), (450, 160), (620, 70), (720, 240), (1120, 330), (60, 330), (540, 300)], 4))
s.add(''.join(star_shape(sx, sy, 12) for sx, sy in ((260, 120), (1130, 110), (690, 150))))
s.add(moon(950, 190, 100))
s.add(''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#efe2a8"/>' for cx, cy, r in ((990, 220, 16), (915, 150, 12), (1000, 150, 9))))
s.add(f'<path d="M0 560 H 1200 V 520 H 0 Z" fill="none"/>')
s.add(''.join(f'<rect x="{fx}" y="430" width="34" height="150" rx="6" fill="{F("#a1887f", "cyl")}"/>' for fx in range(10, 1200, 60)) + f'<rect x="0" y="470" width="1200" height="16" fill="#8d6e63"/>')
s.add(ground('#4f8a3c', 580))
s.add(bush(120, 620, .8, '#3f7a2a'))
s.add(grown_up(300, 760, 1, **DAD))
s.add(kid(560, 760, 1, arm_up=True, **ZOE))
s.add(telescope(700, 412, 1, -34, legs=True, leg=310))
s.save(SLUG, 'girl-and-dad-looking-at-moon-through-telescope',
       'Zoe looking through her new blue telescope at a bright full moon in a starry night sky while Dad stands beside her in the backyard')
print('ok')
