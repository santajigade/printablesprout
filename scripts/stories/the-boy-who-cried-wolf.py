import sys; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import *
SLUG = 'the-boy-who-cried-wolf'
BOY = dict(skin='#e2ab84', hair='#6b3e1f', shirt='#2f8f83', pants='#7a5a3a', shoes='#4a3426', pony=False)
BAKER = dict(skin='#c98d66', hair='#3a2a20', top='#f2b134', skirt='#8e3b46', glasses=False, bun=True)
FARMER = dict(skin='#eac09a', hair='#9a6a3a', top='#3d5a80', skirt='#6b5a44', glasses=False, bun=False)
WISE = dict(skin='#dfae8a', hair='#e6e2dc', top='#8e6bbf', skirt='#4a4458', glasses=True, bun=False)
WOOL, SFACE = '#ffffff', '#f1dcc4'
FOREST = '#2f5e3a'

def crook(hx, hy, top=-350):
    """A wooden shepherd's crook held at hand (hx, hy), in kid coordinates."""
    return (f'<path d="M{hx} {hy+90} L {hx} {top} Q {hx} {top-46} {hx+34} {top-46} Q {hx+66} {top-46} {hx+66} {top-12}" '
            f'stroke="#6b4a2f" stroke-width="12" fill="none" stroke-linecap="round"/>'
            f'<path d="M{hx} {hy+90} L {hx} {top}" stroke="#a5784a" stroke-width="5" fill="none" stroke-linecap="round" transform="translate(-2 0)"/>')

def boy(x, base, s=1, arm_up=False, laugh=False):
    hold = crook(-54, -104)
    mouth = ''
    if laugh:
        mouth = f'<path d="M-18 -246 Q 0 -222 18 -246 Z" fill="#7a2e2e" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
    cap = f'<path d="M-60 -290 C -58 -350 58 -350 60 -290 Q 0 -306 -60 -290 Z" fill="{F("#d7263d")}"/><path d="M40 -296 Q 84 -296 92 -286 Q 60 -280 40 -286 Z" fill="{_mix("#d7263d", -.2)}"/>'
    return kid(x, base, s, arm_up=arm_up, holding=hold + cap + mouth, **BOY)

def sheep(x, base, s=1, flip=False, look=True, run=0):
    a = 18 * run
    legs = ''.join(f'<g transform="rotate({(a if i % 2 else -a)} {lx} -60)"><rect x="{lx-8}" y="-62" width="16" height="62" rx="8" fill="{F("#4a3a30", "cyl")}"/></g>' for i, lx in enumerate((-46, -20, 22, 48)))
    puffs = [(-60, -86, 34), (-30, -112, 36), (8, -118, 36), (42, -104, 34), (58, -76, 30), (24, -66, 36), (-18, -66, 36), (-52, -64, 30), (-6, -92, 40)]
    wool = ''.join(f'<circle cx="{px}" cy="{py}" r="{pr}" fill="{F(WOOL)}"/>' for px, py, pr in puffs)
    hx, hy = 78, -112
    ears = (f'<ellipse cx="{hx-34}" cy="{hy-6}" rx="22" ry="10" fill="{F(SFACE)}" transform="rotate(-25 {hx-34} {hy-6})"/>'
            f'<ellipse cx="{hx+34}" cy="{hy-6}" rx="22" ry="10" fill="{F(SFACE)}" transform="rotate(25 {hx+34} {hy-6})"/>')
    head = ears + face(hx, hy, 30, SFACE, None, 'none', inner_ear=SFACE)
    tuft = ''.join(f'<circle cx="{hx+dx}" cy="{hy-28+dy}" r="13" fill="{F(WOOL)}"/>' for dx, dy in ((-14, 2), (0, -6), (14, 2)))
    inner = shadow(0, -2, 80) + legs + wool + head + tuft
    return g(_flip(inner, flip), x, base, s)

def _flip(inner, flip):
    return f'<g transform="scale(-1,1)">{inner}</g>' if flip else inner

def house(x, base, s=1, wall='#f0d9b5', roof='#c0392b'):
    return g(f'<rect x="-70" y="-90" width="140" height="90" fill="{F(wall, "vert")}"/><path d="M-88 -84 L 0 -150 L 88 -84 Z" fill="{F(roof, "vert")}"/>'
             f'<rect x="-16" y="-50" width="32" height="50" rx="5" fill="{F("#7a4a2f", "vert")}"/><rect x="-56" y="-70" width="28" height="24" rx="3" fill="#ffe9a8"/><rect x="28" y="-70" width="28" height="24" rx="3" fill="#ffe9a8"/>', x, base, s)

def pine(x, base, s=1, c=FOREST):
    return g(f'<rect x="-12" y="-40" width="24" height="40" fill="{F("#5a3f2a", "cyl")}"/>'
             f'<path d="M-90 -30 L 0 -160 L 90 -30 Z" fill="{F(c)}"/><path d="M-72 -110 L 0 -240 L 72 -110 Z" fill="{F(_mix(c, .08))}"/><path d="M-52 -190 L 0 -300 L 52 -190 Z" fill="{F(_mix(c, .16))}"/>', x, base, s)

def forest(x0, x1, base, s=1, c=FOREST):
    out = ''
    for i, x in enumerate(range(x0, x1, 70)):
        out += pine(x, base + (i % 2) * 18, s * (0.9 + 0.15 * (i % 3)), _mix(c, -.08 * (i % 2)))
    return out

def village(x, base, s=.5):
    return house(x, base, s) + house(x + 70, base + 8, s * 0.9, '#e9cfa6', '#d35400') + house(x + 140, base - 4, s, '#f4e2c4', '#b03a2e')

def villager(x, base, s, who, lean=0):
    return f'<g transform="rotate({lean} {x} {base})">' + grown_up(x, base, s, **who) + '</g>'

# 1. The bored shepherd boy on the hill with his sheep
s = Scene(sky='#bfe3f5')
s.add(cloud(220, 110, 1.1), cloud(760, 80, .9), sun(1060, 110, 50))
s.add(ground('#a8d47a', 560, wave=10))
s.add(village(820, 560, .55), village(990, 572, .5))
s.add(forest(-20, 330, 470, .75))
s.add(f'<path d="M-40 800 Q 180 420 620 430 Q 900 440 1000 800 Z" fill="{F("#8cc85e", "vert")}"/>')
s.add(boulder(560, 560, 150, 70, '#a39a90'))
s.add(sheep(250, 720, 1.0), sheep(820, 700, .9, flip=True), sheep(420, 780, .85), sheep(960, 790, 1.0, flip=True))
s.add(boy(600, 690, 1.05))
s.save(SLUG, 'bored-shepherd-boy-with-sheep-on-hill-above-village',
       'A shepherd boy leaning on his wooden crook on a green hill with fluffy sheep, a dark forest on one side and a little village below')

# 2. Villagers run up the hill, the boy laughs, the sheep keep eating
s = Scene(sky='#bfe3f5')
s.add(cloud(120, 90, .9), cloud(640, 70, 1.0), cloud(980, 130, .8))
s.add(ground('#a8d47a', 600, wave=10))
s.add(village(960, 600, .5))
s.add(f'<path d="M-60 800 Q 120 330 520 340 Q 760 350 860 800 Z" fill="{F("#8cc85e", "vert")}"/>')
s.add(sheep(160, 590, .8), sheep(560, 610, .75, flip=True))
s.add(boy(360, 560, .95, arm_up=True, laugh=True))
s.add(villager(800, 780, .85, BAKER, -8), villager(1030, 790, .8, FARMER, -8))
# bread falling and a rake
s.add(f'<ellipse cx="900" cy="520" rx="30" ry="18" fill="{F("#d99a4e")}" transform="rotate(-20 900 520)"/>')
s.add(f'<path d="M1060 640 L 1170 600" stroke="#8d5a2b" stroke-width="10" stroke-linecap="round"/><path d="M1162 580 L 1178 622" stroke="#555" stroke-width="10" stroke-linecap="round"/>')
s.add(f'<path d="M880 660 l 40 -6 M880 700 l 50 0 M890 740 l 40 6" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
s.save(SLUG, 'villagers-running-up-hill-while-shepherd-boy-laughs',
       'The baker and the farmer running up the grassy hill while the shepherd boy laughs and the sheep calmly eat grass')

# 3. The real wolf comes out of the forest at sunset
s = Scene(sky='#f4a259')
s.add('<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d62b0"/><stop offset=".55" stop-color="#f0956a"/><stop offset="1" stop-color="#ffd38a"/></linearGradient></defs><rect width="1200" height="800" fill="url(#dusk)"/>')
s.add(f'<circle cx="760" cy="500" r="80" fill="{F("#ffd36b")}"/>')
s.add(ground('#7fb35a', 560, wave=10))
s.add(forest(-20, 440, 560, 1.0, '#244a30'))
s.add(f'<path d="M-40 800 Q 300 520 700 540 Q 1000 560 1240 800 Z" fill="{F("#73a650", "vert")}"/>')
s.add(walker(330, 690, .85, '#8f8f99', '#e6e2dc', ears='pointy', eye='#f2b134'))
s.add(sheep(640, 700, .75, run=1), sheep(780, 740, .8, run=1), sheep(700, 790, .7, run=1))
s.add(boy(1010, 760, 1.0, arm_up=True))
s.add(f'<path d="M1100 470 q 30 -20 50 0 M1110 440 q 40 -30 70 0" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/>')
s.save(SLUG, 'gray-wolf-coming-out-of-forest-toward-sheep-at-sunset',
       'A gray wolf stepping out of the dark forest at sunset while the frightened sheep run and the shepherd boy calls for help')

# 4. The village helps bring the sheep home
s = Scene(sky='#bfe3f5')
s.add(sun(180, 140, 60), cloud(700, 90, .9), cloud(1000, 150, .7))
s.add(ground('#a8d47a', 560, wave=12))
s.add(village(880, 560, .7), house(1120, 570, .6, '#f0d9b5', '#c0392b'))
s.add(forest(-30, 260, 560, .7))
s.add(f'<path d="M0 800 Q 400 600 1200 640 V 800 Z" fill="{F("#d9c08f", "vert")}"/>')
s.add(villager(220, 790, .85, FARMER), villager(980, 790, .85, BAKER))
s.add(sheep(400, 700, .75), sheep(760, 710, .72, flip=True))
s.add(boy(590, 770, .95))
s.add(sheep(420, 795, .8), sheep(790, 795, .8))
s.add(villager(1110, 790, .7, WISE))
s.save(SLUG, 'villagers-helping-shepherd-boy-bring-sheep-home',
       'The shepherd boy, the farmer and the baker walking the found sheep back toward the village in the morning sun')
print('ok')
