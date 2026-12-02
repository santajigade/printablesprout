import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import bush
SLUG = 'the-crow-and-the-pitcher'
BODY, WING, BELLY, BEAK = '#343a4d', '#262b3a', '#4a5168', '#5b6170'
GLASS, EDGE, WATER = '#e3f3fa', '#7fb3c9', '#4fa3d9'
STONES = ('#9a8f84', '#b8aea2', '#7d746b', '#c9bfb2', '#8c8a93')

def crow(x, base, s=1, pose='stand', head=0, happy=False, pebble=False, open_beak=False, lean=0):
    """Our own friendly crow seen from the side, facing right. pose: stand or fly. head: degrees to tip the head down."""
    legs = (f'<path d="M-6 -42 L -12 0 M14 -42 L 18 0" stroke="{BEAK}" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M-30 0 H 8 M0 0 H 40" stroke="{BEAK}" stroke-width="7" stroke-linecap="round"/>') if pose == 'stand' else ''
    tail = f'<path d="M-60 -78 L -150 -56 L -146 -36 L -136 -40 L -132 -24 L -58 -50 Z" fill="{F(WING)}"/>'
    if pose == 'fly':
        wings = (f'<path d="M-20 -100 Q -60 -230 -10 -260 Q 10 -200 40 -110 Z" fill="{F(WING)}"/>'
                 f'<path d="M-10 -258 L -34 -226 M2 -250 L -18 -214 M14 -236 L 0 -200" stroke="{_mix(WING, .25)}" stroke-width="4" stroke-linecap="round"/>')
        front = f'<path d="M-10 -96 Q 40 -240 96 -250 Q 80 -170 36 -96 Z" fill="{F(_mix(WING, .08))}"/>'
    else:
        wings = ''
        front = (f'<path d="M-40 -110 Q 20 -126 46 -96 Q 20 -58 -70 -60 Z" fill="{F(WING)}"/>'
                 f'<path d="M-50 -74 L -16 -80 M-46 -64 L -6 -70" stroke="{_mix(WING, .25)}" stroke-width="4" stroke-linecap="round"/>')
    beak = ((f'<path d="M26 -14 L 84 -6 L 28 0 Z" fill="{F(BEAK)}"/><path d="M28 2 L 74 10 L 26 12 Z" fill="{F(BEAK)}"/>') if open_beak
            else f'<path d="M26 -16 L 86 2 L 26 14 Z" fill="{F(BEAK)}"/><path d="M28 0 L 80 2" stroke="#2a2e38" stroke-width="2"/>')
    peb = f'<circle cx="88" cy="4" r="12" fill="{F("#9a8f84")}"/>' if pebble else ''
    eye = (f'<path d="M-4 -12 Q 8 -2 20 -12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>' if happy else
           f'<circle cx="8" cy="-12" r="12" fill="#fff"/><circle cx="11" cy="-12" r="7.5" fill="#1a1c22"/><circle cx="14" cy="-15" r="2.8" fill="#fff"/>')
    blush = '<circle cx="12" cy="10" r="9" fill="#f28b8b" opacity=".5" filter="url(#blush)"/>'
    head_g = (f'<g transform="translate(58,-128) rotate({head})">'
              f'<circle cx="0" cy="0" r="38" fill="{F(BODY)}"/>{beak}{peb}{eye}{blush}'
              f'<path d="M-22 -26 Q -4 -40 16 -32" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".25"/></g>')
    inner = ((shadow(0, 2, 70) if pose == 'stand' and not lean else '') + legs + tail + wings +
             f'<ellipse cx="0" cy="-84" rx="74" ry="48" fill="{F(BODY)}" transform="rotate(-14 0 -84)"/>'
             f'<ellipse cx="22" cy="-70" rx="40" ry="24" fill="{F(BELLY)}" transform="rotate(-20 22 -70)" opacity=".7"/>'
             + front + f'<path d="M30 -118 Q 50 -150 58 -128 L 50 -98 Z" fill="{F(BODY)}"/>' + head_g)
    if lean:
        a = math.radians(lean); hips = [(hx * math.cos(a) + 42 * math.sin(a), hx * math.sin(a) - 42 * math.cos(a)) for hx in (-6, 14)]
        inner = inner.replace(legs, '')
        feet = ''.join(f'<path d="M{hx:.0f} {hy:.0f} L {fx} 0" stroke="{BEAK}" stroke-width="7" stroke-linecap="round"/>' for (hx, hy), fx in zip(hips, (4, 34)))
        feet += f'<path d="M-14 0 H 22 M16 0 H 52" stroke="{BEAK}" stroke-width="7" stroke-linecap="round"/>'
        inner = f'<g transform="rotate({lean})">{inner}</g>' + feet
    return g(inner, x, base, s)

PITCHER = 'M-90 0 Q -122 -40 -118 -140 Q -112 -220 -62 -262 L -58 -318 Q -62 -336 -74 -344 L 60 -344 L 112 -362 L 72 -326 Q 60 -300 60 -262 Q 112 -220 118 -140 Q 122 -40 90 0 Z'

def pitcher(x, base, s=1, level=0.3, stones=8, cid='jug'):
    """A clear glass pitcher (so kids can see the water rise). level: 0 bottom to 1 rim. stones: pebbles inside."""
    top = -344
    wy = level * top
    rows, out, k = [], '', 0
    for i in range(stones):
        row, col = divmod(i, 6)
        px = -70 + col * 28 + (14 if row % 2 else 0); py = -16 - row * 24
        out += f'<circle cx="{px}" cy="{py}" r="{15 + (i * 7) % 5}" fill="{F(STONES[i % 5])}"/>'
    water = (f'<rect x="-130" y="{wy:.0f}" width="260" height="{-wy+10:.0f}" fill="{F(WATER, "vert")}" opacity=".85"/>'
             f'<path d="M-130 {wy:.0f} Q -95 {wy-8:.0f} -60 {wy:.0f} T 10 {wy:.0f} T 80 {wy:.0f} T 150 {wy:.0f}" stroke="#bfe6fb" stroke-width="5" fill="none"/>')
    inner = (shadow(0, 2, 120, 20, .2) +
             f'<defs><clipPath id="{cid}"><path d="{PITCHER}"/></clipPath></defs>'
             f'<path d="M-60 -302 Q -176 -304 -154 -180 Q -142 -122 -112 -110" stroke="{F(EDGE, "cyl")}" stroke-width="22" fill="none" stroke-linecap="round"/>'
             f'<path d="{PITCHER}" fill="{GLASS}" opacity=".75"/>'
             f'<g clip-path="url(#{cid})">{water}{out}</g>'
             f'<path d="{PITCHER}" fill="none" stroke="{EDGE}" stroke-width="7" stroke-linejoin="round"/>'
             f'<path d="M-86 -200 Q -96 -120 -76 -50" stroke="#ffffff" stroke-width="12" fill="none" stroke-linecap="round" opacity=".8"/>'
             f'<path d="M-44 -300 V -270" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".8"/>')
    return g(inner, x, base, s)

def pile(x, base, n=9, s=1):
    out = ''
    for i in range(n):
        row = 0 if i < 5 else (1 if i < 8 else 2)
        idx = i - (0 if row == 0 else 5 if row == 1 else 8)
        cx = -64 + idx * 32 + row * 16; cy = -14 - row * 22
        out += f'<circle cx="{cx}" cy="{cy}" r="17" fill="{F(STONES[(i * 3) % 5])}"/>'
    return g(shadow(0, 0, 90, 14, .2) + out, x, base, s)

def flower(x, base, c):
    return (f'<path d="M{x} {base} V {base-70}" stroke="#4f8a34" stroke-width="6"/>'
            + ''.join(f'<circle cx="{x + 16*math.cos(a):.0f}" cy="{base-70 + 16*math.sin(a):.0f}" r="12" fill="{F(c)}"/>' for a in [i * math.pi / 2.5 for i in range(5)])
            + f'<circle cx="{x}" cy="{base-70}" r="9" fill="{F("#f2b134")}"/>')

def fence():
    out = f'<rect x="0" y="470" width="1200" height="16" fill="{F("#d9b48a", "vert")}"/><rect x="0" y="520" width="1200" height="16" fill="{F("#d9b48a", "vert")}"/>'
    for xx in range(20, 1200, 70):
        out += f'<path d="M{xx} 580 V 440 L {xx+22} 418 L {xx+44} 440 V 580 Z" fill="{F("#ecd2ae", "cyl")}"/>'
    return out

def word(x, y, t, size=54, c='#d7263d', r=-8):
    return f'<text x="{x}" y="{y}" font-family="Trebuchet MS, Segoe UI, Arial, sans-serif" font-size="{size}" font-weight="bold" fill="{c}" stroke="#fff" stroke-width="6" paint-order="stroke" transform="rotate({r} {x} {y})">{t}</text>'

# 1. Thirsty crow flies over a dry pond on a hot day
s = Scene(sky='#ffd98f')
s.add(sun(1030, 140, 80, '#ffb703'))
s.add(f'<path d="M0 470 Q 300 430 600 470 T 1200 460 V 800 H 0 Z" fill="{F("#d9b77a", "vert")}"/>')
s.add(f'<ellipse cx="560" cy="640" rx="330" ry="90" fill="{F("#c49a5e", "vert")}"/><ellipse cx="560" cy="636" rx="300" ry="74" fill="{F("#b88a50", "vert")}"/>')
for d in ('M300 630 L 380 610 L 420 650 L 500 630', 'M560 580 L 590 630 L 560 680', 'M620 640 L 700 620 L 760 660 L 820 640', 'M420 680 L 470 660 L 520 690', 'M650 690 L 690 670'):
    s.add(f'<path d="{d}" stroke="#8a6232" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
for bx, by in ((120, 560), (960, 590), (1110, 520), (220, 720)):
    s.add(''.join(f'<path d="M{bx} {by} q {dx} -40 {dx*2} -60" stroke="#a5824a" stroke-width="6" fill="none" stroke-linecap="round"/>' for dx in (-14, -4, 6, 14)))
s.add(bush(70, 470, .8, '#a3a35a'), bush(1040, 470, .7, '#a3a35a'))
s.add(crow(470, 360, 1.05, pose='fly', open_beak=True))
s.add(word(700, 210, 'Caw!', 58, '#3a2a20', -6))
s.save(SLUG, 'thirsty-crow-flying-over-dry-pond-hot-sun',
       'A black crow flying over a dried up, cracked pond under a hot summer sun, looking for water')

# 2. The crow drops pebbles in one by one and the water rises
s = Scene(sky='#cfe9f7')
s.add(cloud(120, 120, 1), cloud(860, 90, .8))
s.add(fence())
s.add(ground('#9ccf6e', 580))
s.add(flower(120, 700, '#e5607f'), flower(190, 730, '#f2b134'), flower(1080, 700, '#8e6bbf'), flower(1140, 740, '#e5607f'))
s.add(pitcher(540, 750, 1.3, level=0.42, stones=10, cid='jugA'))
s.add(pile(860, 750, 9, 1.1))
s.add(crow(476, 315, .95, head=58, pebble=False))
s.add(f'<circle cx="560" cy="440" r="15" fill="{F("#9a8f84")}"/><path d="M560 400 v -22 M548 404 l -8 -16 M572 404 l 8 -16" stroke="#7fb3c9" stroke-width="4" stroke-linecap="round"/>')
s.add(f'<circle cx="600" cy="535" r="6" fill="#bfe6fb"/><circle cx="520" cy="530" r="5" fill="#bfe6fb"/>')
s.add(word(760, 330, 'Plink!', 60, '#3d6fb8', -10))
s.save(SLUG, 'crow-dropping-pebble-into-pitcher-water-rising',
       'The crow on the rim of a clear pitcher dropping a pebble into the water, with pebbles piled at the bottom and the water rising')

# 3. A cool drink at last
s = Scene(sky='#cfe9f7')
s.add(sun(1060, 120, 60), cloud(160, 110, 1))
s.add(fence())
s.add(ground('#9ccf6e', 580))
s.add(flower(120, 700, '#e5607f'), flower(190, 730, '#f2b134'), flower(1080, 700, '#8e6bbf'), flower(1140, 740, '#e5607f'))
s.add(pitcher(560, 750, 1.3, level=0.96, stones=36, cid='jugB'))
s.add(pile(880, 750, 3, 1.1))
s.add(crow(492, 312, .95, head=58, happy=True, lean=34))
s.add('<ellipse cx="614" cy="318" rx="26" ry="6" fill="none" stroke="#ffffff" stroke-width="3" opacity=".9"/>')
for hx, hy, hs in ((360, 170, 1), (420, 110, .7), (300, 110, .6)):
    s.add(g(f'<path d="M0 10 C -30 -14 -18 -40 0 -24 C 18 -40 30 -14 0 10 Z" fill="{F("#e5607f")}"/>', hx, hy, hs))
s.add(word(700, 250, 'Gulp, gulp!', 54, '#3d6fb8', -6))
s.save(SLUG, 'happy-crow-drinking-water-from-full-pitcher',
       'The happy crow drinking from the top of the pitcher, now filled almost to the brim with water above a pile of pebbles')
print('ok')
