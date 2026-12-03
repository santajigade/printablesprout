import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import face, walker, bush, moon, stars
SLUG = 'the-town-mouse-and-the-country-mouse'
COUNTRY = dict(fur='#a58b73', belly='#f1e2cf', outfit='scarf')
TOWN = dict(fur='#9a9aa6', belly='#ecebf0', outfit='bowtie')
PINK, SCARF, TIE = '#eaa0a6', '#5f9e45', '#d7263d'

def mouse(x, base, s=1, fur='#a58b73', belly='#f1e2cf', outfit='scarf', run=False, nose_up=False, flip=False, paw_item='', bag=False):
    """Our own friendly mouse standing upright and facing the viewer. About 230 px tall at s=1."""
    dk = _mix(fur, -.18)
    tail = f'<path d="M-30 -36 Q -110 -20 -112 -80 Q -114 -130 -80 -136" stroke="{PINK}" stroke-width="8" fill="none" stroke-linecap="round"/>'
    if run:
        feet = (f'<path d="M-16 -40 L -52 -12" stroke="{dk}" stroke-width="18" stroke-linecap="round"/><ellipse cx="-58" cy="-10" rx="20" ry="9" fill="{F(PINK)}"/>'
                f'<path d="M16 -40 L 44 -6" stroke="{dk}" stroke-width="18" stroke-linecap="round"/><ellipse cx="52" cy="-6" rx="20" ry="9" fill="{F(PINK)}"/>')
    else:
        feet = f'<ellipse cx="-22" cy="-8" rx="22" ry="10" fill="{F(PINK)}"/><ellipse cx="22" cy="-8" rx="22" ry="10" fill="{F(PINK)}"/>'
    body = (f'<ellipse cx="0" cy="-66" rx="46" ry="58" fill="{F(fur)}"/><ellipse cx="0" cy="-58" rx="28" ry="40" fill="{F(belly)}"/>')
    if run:
        arms = (f'<path d="M-36 -96 Q -64 -90 -72 -60" stroke="{dk}" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="-72" cy="-58" r="9" fill="{F(PINK)}"/>'
                f'<path d="M36 -96 Q 64 -112 74 -140" stroke="{dk}" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="74" cy="-142" r="9" fill="{F(PINK)}"/>')
    else:
        arms = (f'<path d="M-36 -96 Q -56 -80 -54 -54" stroke="{dk}" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="-54" cy="-52" r="9" fill="{F(PINK)}"/>'
                f'<path d="M36 -96 Q 58 -88 62 -70" stroke="{dk}" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="62" cy="-68" r="9" fill="{F(PINK)}"/>' + paw_item)
    ears = ''.join(f'<circle cx="{sx*40}" cy="-196" r="32" fill="{F(fur)}"/><circle cx="{sx*40}" cy="-196" r="20" fill="{PINK}"/>' for sx in (-1, 1))
    whisk = ''.join(f'<path d="M{sx*14} -146 L {sx*62} {-150 + dy}" stroke="{_mix(fur, -.4)}" stroke-width="2.5" stroke-linecap="round"/>' for sx in (-1, 1) for dy in (-10, 4))
    head = ears + face(0, -160, 46, fur, belly, 'none', nose=PINK, smile=not nose_up) + whisk
    if nose_up: head = f'<g transform="rotate(-12 0 -160)">{head}</g>'
    if outfit == 'bowtie':
        wear = (f'<path d="M0 -112 L -26 -126 L -26 -98 Z" fill="{F(TIE)}"/><path d="M0 -112 L 26 -126 L 26 -98 Z" fill="{F(TIE)}"/>'
                f'<circle cx="0" cy="-112" r="8" fill="{F(_mix(TIE, -.15))}"/>')
    else:
        wear = (f'<path d="M-34 -122 Q 0 -104 34 -122 L 34 -108 Q 0 -90 -34 -108 Z" fill="{F(SCARF)}"/>'
                f'<path d="M18 -110 L 30 -72 L 42 -76 L 32 -112 Z" fill="{F(SCARF, "cyl")}"/>')
    sack = (f'<path d="M-58 -50 Q -70 -96 -40 -108" stroke="#8d5a2b" stroke-width="5" fill="none"/>'
            f'<ellipse cx="-60" cy="-40" rx="24" ry="20" fill="{F("#d9b48a")}"/>') if bag else ''
    inner = shadow(0, -2, 60) + tail + feet + body + sack + arms + wear + head
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    if run: inner = f'<g transform="rotate({-10 if flip else 10} 0 -60)">{inner}</g>'
    return g(inner, x, base, s)

def beans_bowl(x, y, s=1):
    beans = ''.join(f'<ellipse cx="{bx}" cy="{by}" rx="9" ry="6" fill="{F("#a8552e")}" transform="rotate({r} {bx} {by})"/>' for bx, by, r in ((-24, -12, 20), (-8, -18, -15), (10, -14, 30), (26, -10, -10), (0, -6, 5), (-16, -4, 40), (18, -2, -30)))
    return g(beans + f'<path d="M-44 -6 H 44 Q 40 30 0 32 Q -40 30 -44 -6 Z" fill="{F("#f2b134", "cyl")}"/>', x, y, s)

def cheese(x, y, s=1):
    return g(f'<path d="M-40 0 L 40 0 L 40 -30 L -40 -10 Z" fill="{F("#ffd34d", "vert")}"/><path d="M-40 -10 L 40 -30 L 40 -40 Z" fill="#ffe680"/>'
             '<circle cx="-12" cy="-8" r="5" fill="#e6b52e"/><circle cx="16" cy="-14" r="6" fill="#e6b52e"/><circle cx="28" cy="-6" r="4" fill="#e6b52e"/>', x, y, s)

def bread(x, y, s=1):
    return g(f'<path d="M-46 0 Q -50 -44 0 -46 Q 50 -44 46 0 Z" fill="{F("#d39a62")}"/>'
             '<path d="M-24 -34 L -14 -20 M-2 -38 L 8 -24 M20 -34 L 30 -20" stroke="#a8713f" stroke-width="4" stroke-linecap="round"/>', x, y, s)

def little_table(x, y, w=320):
    return (shadow(x, y + 140, w * 0.55, 16, .2) +
            f'<rect x="{x-w/2+24}" y="{y+18}" width="20" height="122" fill="{F("#8d5a2b", "cyl")}"/><rect x="{x+w/2-44}" y="{y+18}" width="20" height="122" fill="{F("#8d5a2b", "cyl")}"/>'
            f'<rect x="{x-w/2}" y="{y}" width="{w}" height="24" rx="8" fill="{F("#b97a45", "vert")}"/>')

def flower(x, y, c='#f28bb4'):
    return (f'<path d="M{x} {y} V {y+40}" stroke="#4f8f2c" stroke-width="4"/>' + ''.join(f'<circle cx="{x+math.cos(a)*9:.1f}" cy="{y+math.sin(a)*9:.1f}" r="7" fill="{c}"/>' for a in [i*math.pi/2.5 for i in range(5)])
            + f'<circle cx="{x}" cy="{y}" r="5" fill="#ffd34d"/>')

def cake(x, y, s=1):
    return g(f'<rect x="-80" y="-60" width="160" height="60" rx="10" fill="{F("#f6d9a8", "cyl")}"/><rect x="-54" y="-112" width="108" height="56" rx="10" fill="{F("#f6d9a8", "cyl")}"/>'
             f'<path d="M-82 -60 H 82 V -46 Q 70 -30 58 -46 Q 46 -30 34 -46 Q 22 -30 10 -46 Q -2 -30 -14 -46 Q -26 -30 -38 -46 Q -50 -30 -62 -46 Q -72 -32 -82 -46 Z" fill="{F("#f59ac0", "vert")}"/>'
             f'<path d="M-56 -112 H 56 V -98 Q 44 -84 32 -98 Q 20 -84 8 -98 Q -4 -84 -16 -98 Q -28 -84 -40 -98 Q -50 -86 -56 -98 Z" fill="{F("#f59ac0", "vert")}"/>'
             f'<circle cx="0" cy="-124" r="14" fill="{F("#d7263d")}"/><path d="M0 -138 Q 6 -150 14 -152" stroke="#4f8f2c" stroke-width="3" fill="none"/>'
             f'<ellipse cx="0" cy="2" rx="100" ry="12" fill="#ffffff" opacity=".9"/>', x, y, s)

def jelly(x, y, s=1, c='#e53950'):
    return g(f'<ellipse cx="0" cy="2" rx="62" ry="10" fill="#ffffff" opacity=".9"/><path d="M-48 0 Q -52 -70 0 -74 Q 52 -70 48 0 Z" fill="{F(c)}" opacity=".92"/>'
             '<path d="M-30 -10 Q -34 -50 -10 -60" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".5"/>'
             f'<path d="M-48 -10 Q -24 0 0 -10 Q 24 0 48 -10" stroke="{_mix(c, -.25)}" stroke-width="3" fill="none"/>', x, y, s)

def grapes(x, y, s=1):
    pts = [(-18, -16), (0, -16), (18, -16), (-9, -2), (9, -2), (0, 12), (-27, -30), (-9, -30), (9, -30), (27, -30)]
    return g(f'<ellipse cx="0" cy="18" rx="44" ry="8" fill="#ffffff" opacity=".9"/>' + ''.join(f'<circle cx="{px}" cy="{py}" r="11" fill="{F("#8e6bbf")}"/>' for px, py in pts)
             + '<path d="M0 -40 Q 4 -54 14 -58" stroke="#4f8f2c" stroke-width="4" fill="none"/>', x, y, s)

def cookies(x, y, s=1):
    return g(f'<ellipse cx="0" cy="4" rx="54" ry="10" fill="#ffffff" opacity=".9"/>' + ''.join(
        f'<ellipse cx="{cx}" cy="{cy}" rx="22" ry="14" fill="{F("#d39a62")}"/><circle cx="{cx-6}" cy="{cy-3}" r="3" fill="#5b3a22"/><circle cx="{cx+7}" cy="{cy+2}" r="3" fill="#5b3a22"/>'
        for cx, cy in ((-24, -6), (22, -6), (0, -18))), x, y, s)

def dog(x, base, s, color, belly):
    """A friendly dog running left: walker() plus floppy ears."""
    hx, hy, r = x - 104 * s, base - 196 * s, 52 * s
    ear = _mix(color, -.25)
    ears = ''.join(f'<ellipse cx="{hx + sx*r*0.92:.0f}" cy="{hy + r*0.05:.0f}" rx="{r*0.3:.0f}" ry="{r*0.68:.0f}" fill="{F(ear)}" transform="rotate({-sx*18} {hx + sx*r*0.92:.0f} {hy + r*0.05:.0f})"/>' for sx in (-1, 1))
    return walker(x, base, s, color, belly, ears='none', run=1, flip=True, snout=True) + ears

def chandelier(x, y):
    arms = ''.join(f'<path d="M{x} {y+40} Q {x+dx*0.5} {y+80} {x+dx} {y+60}" stroke="#d9a520" stroke-width="6" fill="none"/>'
                   f'<rect x="{x+dx-6}" y="{y+30}" width="12" height="30" fill="#fffaf0"/><ellipse cx="{x+dx}" cy="{y+22}" rx="7" ry="12" fill="#ffd34d"/>'
                   f'<circle cx="{x+dx}" cy="{y+22}" r="26" fill="#fff2a8" opacity=".35"/>' for dx in (-110, -55, 55, 110))
    return f'<path d="M{x} 0 V {y+40}" stroke="#d9a520" stroke-width="5"/>' + arms + f'<circle cx="{x}" cy="{y+44}" r="16" fill="{F("#f2c14e")}"/>'

# 1. Supper in the field: beans, cheese and bread at the Country Mouse's little table
s = Scene(sky='#fbe6bd')
s.add(sun(1030, 150, 56, '#ffcf5a'), cloud(180, 120, .9), cloud(700, 90, .7))
s.add(ground('#9ccf6e', 600, wave=22))
s.add(tree(150, 640, 1.25, crown=('#5f9e45', '#7cb342', '#4f8f2c')))
s.add(f'<path d="M98 640 Q 98 560 150 560 Q 202 560 202 640 Z" fill="{F("#4a2c1d", "vert")}"/><path d="M118 640 Q 118 580 150 580 Q 182 580 182 640 Z" fill="#f6c86a" opacity=".55"/>')
s.add(bush(1040, 640, .9))
s.add(little_table(600, 560, 330))
s.add(bread(500, 560, 1.0), beans_bowl(600, 552, 1.1), cheese(708, 560, 1.0))
s.add(mouse(330, 710, 1.45, **COUNTRY, paw_item=f'<path d="M62 -70 L 80 -110" stroke="#8d5a2b" stroke-width="5" stroke-linecap="round"/><ellipse cx="82" cy="-114" rx="9" ry="6" fill="#8d5a2b"/>'))
s.add(mouse(880, 710, 1.45, **TOWN, nose_up=True))
s.add(flower(260, 730, '#f28bb4'), flower(1000, 740, '#ffffff'), flower(470, 760, '#ffd34d'), flower(760, 765, '#f28bb4'), flower(1130, 720, '#ffd34d'))
s.save(SLUG, 'country-mouse-sharing-beans-and-cheese-with-town-mouse-cousin',
       'Two mice at a little wooden table in a cozy field home, with a bowl of beans, cheese and bread, while the mouse in a red bow tie turns up his nose')

# 2. A grand feast in town: cakes and jelly on the long dining table
s = Scene(sky='#f3e1c7')
s.add(''.join(f'<rect x="{xx}" y="0" width="40" height="520" fill="#ead2b0" opacity=".6"/>' for xx in range(0, 1200, 100)))
s.add(f'<rect x="80" y="110" width="230" height="300" rx="16" fill="{F("#ffffff", "vert")}"/><rect x="96" y="126" width="198" height="268" rx="10" fill="{F("#1f2a5a", "vert")}"/>'
      + moon(240, 190, 34) + stars([(130, 160), (170, 260), (270, 320), (140, 350), (220, 290)], 4)
      + f'<rect x="190" y="126" width="10" height="268" fill="#ffffff"/>')
s.add(f'<path d="M60 90 Q 120 260 70 430 L 40 430 L 40 90 Z" fill="{F("#a12a3c", "cyl")}"/><path d="M330 90 Q 270 260 320 430 L 350 430 L 350 90 Z" fill="{F("#a12a3c", "cyl")}"/>')
s.add(chandelier(700, 40))
s.add(f'<rect x="0" y="560" width="1200" height="240" fill="{F("#ffffff", "vert")}"/><path d="M0 560 H 1200" stroke="#e5dccf" stroke-width="6"/>'
      + ''.join(f'<path d="M{xx} 600 Q {xx+50} 640 {xx+100} 600" stroke="#eee5d8" stroke-width="5" fill="none"/>' for xx in range(0, 1200, 100)))
s.add(cake(620, 560, 1.15), jelly(950, 560, 1.0), jelly(1080, 560, .7, '#f2b134'), grapes(430, 546, 1.0))
s.add(mouse(250, 560, 1.15, **COUNTRY, paw_item=f'<path d="M50 -60 L 90 -84 L 92 -60 Z" fill="{F("#f6d9a8")}"/><path d="M50 -60 L 90 -84 L 88 -76 L 54 -56 Z" fill="#f59ac0"/>'))
s.add(mouse(790, 560, 1.0, **TOWN, flip=True, paw_item=f'<ellipse cx="66" cy="-84" rx="20" ry="13" fill="{F("#d39a62")}"/><circle cx="60" cy="-86" r="3" fill="#5b3a22"/><circle cx="72" cy="-80" r="3" fill="#5b3a22"/>'))
s.add(cookies(1150, 556, .8))
s.save(SLUG, 'two-mice-feasting-on-cakes-and-jelly-in-grand-dining-room',
       'The Country Mouse in a green scarf and the Town Mouse in a red bow tie eating cake and jelly on a long dining table under a chandelier')

# 3. Woof! Two big dogs bound in and the mice run for the mouse hole
s = Scene(sky='#f3e1c7')
s.add(''.join(f'<rect x="{xx}" y="0" width="40" height="560" fill="#ead2b0" opacity=".6"/>' for xx in range(0, 1200, 100)))
s.add(f'<rect x="0" y="560" width="1200" height="240" fill="{F("#c9925a", "vert")}"/>' + ''.join(f'<path d="M0 {yy} H 1200" stroke="#b07d4a" stroke-width="3"/>' for yy in (620, 690, 760)))
s.add(f'<rect x="0" y="530" width="1200" height="34" fill="{F("#ffffff", "vert")}"/>')
s.add(f'<path d="M70 564 V 500 Q 70 460 110 460 Q 150 460 150 500 V 564 Z" fill="{F("#3a2a20", "vert")}"/>')
s.add(f'<rect x="850" y="120" width="300" height="444" fill="#5b3a22"/><rect x="866" y="136" width="268" height="428" fill="{F("#fbe6bd", "vert")}"/>')
s.add(f'<path d="M1134 136 L 1200 100 L 1200 600 L 1134 564 Z" fill="{F("#b97a45", "cyl")}"/><circle cx="1150" cy="360" r="8" fill="#f2c14e"/>')
s.add(dog(1060, 650, .78, '#6e4a2e', '#e4c9a6'))
s.add(dog(870, 700, .9, '#b07a46', '#f1dcc0'))
s.add(mouse(240, 720, .85, **TOWN, run=True, flip=True), mouse(420, 740, .85, **COUNTRY, run=True, flip=True))
s.add(''.join(f'<path d="M{x1} {y1} h 70" stroke="#b07d4a" stroke-width="6" stroke-linecap="round" opacity=".7"/>' for x1, y1 in ((310, 640), (330, 680), (500, 660), (520, 700))))
s.add(f'<path d="M560 170 h 250 a 24 24 0 0 1 24 24 v 70 a 24 24 0 0 1 -24 24 h -150 l -30 40 l -6 -40 h -64 a 24 24 0 0 1 -24 -24 v -70 a 24 24 0 0 1 24 -24 Z" fill="#ffffff" stroke="#3a2a20" stroke-width="4"/>'
      '<text x="684" y="250" text-anchor="middle" font-family="Trebuchet MS, Segoe UI, Arial, sans-serif" font-size="56" font-weight="bold" fill="#d7263d">WOOF!</text>')
s.save(SLUG, 'two-big-dogs-burst-in-as-mice-run-to-mouse-hole',
       'Two big brown dogs bounding through an open door into the dining room while the two little mice run across the floor toward a mouse hole')
print('ok')
