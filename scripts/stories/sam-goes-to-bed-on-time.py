import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _eyes, _cheeks, _shine; from animals import bear, moon, stars
SLUG = 'sam-goes-to-bed-on-time'
SKIN, HAIR = '#c98d64', '#2e221a'
DAY = dict(skin=SKIN, hair=HAIR, shirt='#2a9d8f', pants='#3d5a80', shoes='#e8742c', pony=False)
PJ_C = '#f2b134'
PJ = dict(skin=SKIN, hair=HAIR, shirt=PJ_C, pants=PJ_C, shoes='#f2b134', pony=False)
MOM = dict(skin='#b97a52', hair='#2e221a', top='#8e6bbf', skirt='#3b3550', glasses=False, bun=True)
TEDDY = '#4f86c6'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
COLORS = ('#d7263d', '#f2b134', '#43a047', '#3d6fb8', '#f28bb4', '#e8742c')

def room(floor_y=600, wall='#dfe6fb', dots='#c5d0f2'):
    out = f'<rect x="0" y="0" width="1200" height="{floor_y}" fill="{F(wall, "vert")}"/>'
    out += ''.join(f'<path d="M{xx} {yy-7} l 2 5 l 5 2 l -5 2 l -2 5 l -2 -5 l -5 -2 l 5 -2 Z" fill="{dots}"/>' for xx in range(50, 1200, 90) for yy in range(50, floor_y - 40, 90))
    out += f'<rect x="0" y="{floor_y}" width="1200" height="{800-floor_y}" fill="{F("#c99a68", "vert")}"/>' + ''.join(f'<path d="M0 {yy} H 1200" stroke="#b5875a" stroke-width="3"/>' for yy in range(floor_y + 50, 800, 60))
    out += f'<rect x="0" y="{floor_y-16}" width="1200" height="18" fill="#ffffff"/>'
    return out

def block(x, y, sz=56, c='#d7263d', letter='A', r=0):
    return g(f'<rect x="{-sz/2}" y="{-sz}" width="{sz}" height="{sz}" rx="7" fill="{F(c)}"/><rect x="{-sz/2+6}" y="{-sz+6}" width="{sz-12}" height="{sz-12}" rx="4" fill="none" stroke="#ffffff" stroke-width="3" opacity=".7"/>'
             f'<text x="0" y="{-sz*0.28:.0f}" text-anchor="middle" font-family="{FONT}" font-size="{sz*0.55:.0f}" font-weight="bold" fill="#ffffff">{letter}</text>', x, y, 1, r)

def tower(x, base, n, sz=56):
    out = shadow(x, base, sz * 0.9, 10, .2)
    for i in range(n):
        out += block(x + (i % 2) * 4 - 2, base - i * sz, sz, COLORS[i % 6], 'SAMBEDTOWER'[i % 11])
    return out

def night_window(x, y, w=260, h=220):
    return (window(x, y, w, h, '#ffffff', '#24336b') + moon(x + w * 0.68, y + h * 0.32, 30)
            + stars([(x + 50, y + 50), (x + 90, y + 150), (x + 200, y + 170), (x + 150, y + 60), (x + 60, y + 120)], 4)
            )

def day_window(x, y, w=260, h=220):
    return window(x, y, w, h, '#ffffff', '#bfe3f5') + f'<circle cx="{x+80}" cy="{y+70}" r="28" fill="{F("#ffd34d")}"/>' + cloud(x + 140, y + 130, .5)

def clock(x, y, r=56):
    ticks = ''.join(f'<circle cx="{x+math.cos(a)*(r-14):.1f}" cy="{y+math.sin(a)*(r-14):.1f}" r="4" fill="{INK}"/>' for a in [i*math.pi/6 for i in range(12)])
    return (f'<circle cx="{x}" cy="{y}" r="{r+8}" fill="{F("#e8742c")}"/><circle cx="{x}" cy="{y}" r="{r}" fill="#fffdf6"/>' + ticks +
            f'<path d="M{x} {y} V {y-r+18}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/><path d="M{x} {y} L {x-22} {y+12}" stroke="{INK}" stroke-width="7" stroke-linecap="round"/><circle cx="{x}" cy="{y}" r="6" fill="{INK}"/>')

def teddy(x, base, s=.3):
    return bear(x, base, s, TEDDY, '#cfe0f3')

def moon_dot(x, y, r=0):
    return g('<path d="M4 -9 A 10 10 0 1 0 9 6 A 8 8 0 1 1 4 -9 Z" fill="#ffffff" opacity=".9"/>', x, y, 1, r)

def pj_print():
    pts = [(-20, -160, 10), (18, -150, -15), (-8, -118, 0), (24, -104, 20), (-28, -100, -10), (-16, -60, 0), (16, -40, 15), (16, -74, -10)]
    return ''.join(moon_dot(px, py, r) for px, py, r in pts)

def sam(x, base, s=1, pj=False, arm_up=False):
    return kid(x, base, s, arm_up=arm_up, holding=pj_print() if pj else '', **(PJ if pj else DAY))

def sam_head(x, y, s=1, sleepy=False):
    eyes = (f'<path d="M-27 2 q 8 7 16 0 M11 2 q 8 7 16 0" stroke="{INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>' if sleepy else _eyes(2))
    inner = (f'<circle cx="0" cy="0" r="62" fill="{F(SKIN)}"/>'
             f'<path d="M-62 -8 C -64 -76 64 -76 62 -8 C 40 -40 -12 -48 -62 -8 Z" fill="{F(HAIR)}"/>' + _shine(-32, 52)
             + eyes + _cheeks(22) + f'<path d="M-12 26 Q 0 36 12 26" stroke="{INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>')
    return g(inner, x, y, s)

def big_bed(x, y, w=560, blanket='#5b7fd1', sam_in=False, sleepy=False):
    """Bed seen from the side; headboard on the left. y = floor line."""
    out = (shadow(x + w / 2, y + 4, w * 0.55, 16, .2) +
           f'<rect x="{x}" y="{y-300}" width="40" height="300" rx="12" fill="{F("#b97a45", "cyl")}"/><rect x="{x+w-30}" y="{y-170}" width="30" height="170" rx="10" fill="{F("#b97a45", "cyl")}"/>'
           f'<rect x="{x+24}" y="{y-150}" width="{w-40}" height="80" rx="16" fill="{F("#ffffff", "vert")}"/>'
           f'<rect x="{x+44}" y="{y-196}" width="150" height="60" rx="26" fill="{F("#ffffff")}"/>')
    if sam_in:
        out += sam_head(x + 128, y - 214, .9, sleepy)
    out += (f'<path d="M{x+150} {y-170} Q {x+300} {y-214} {x+w-40} {y-176} L {x+w-24} {y-80} L {x+140} {y-80} Z" fill="{F(blanket, "vert")}"/>'
            + ''.join(f'<circle cx="{x+200+i*70}" cy="{y-140+(i%2)*18}" r="7" fill="#ffffff" opacity=".7"/>' for i in range(5))
            + f'<rect x="{x+24}" y="{y-74}" width="{w-44}" height="22" rx="7" fill="{F("#b97a45", "vert")}"/>')
    return out

def nightstand(x, base, lamp_on=True):
    glow = f'<circle cx="{x}" cy="{base-190}" r="120" fill="#fff1b8" opacity=".35" filter="url(#soft)"/>' if lamp_on else ''
    return (glow + shadow(x, base, 70, 12, .2) + f'<rect x="{x-60}" y="{base-130}" width="120" height="130" rx="10" fill="{F("#c98b4b", "vert")}"/><circle cx="{x}" cy="{base-70}" r="7" fill="#7a4a24"/>'
            f'<rect x="{x-6}" y="{base-190}" width="12" height="60" fill="#8d6e63"/><ellipse cx="{x}" cy="{base-132}" rx="30" ry="8" fill="#8d6e63"/>'
            f'<path d="M{x-44} {base-180} L {x-28} {base-236} H {x+28} L {x+44} {base-180} Z" fill="{F("#ffe08a", "vert")}"/>')

def open_book(x, y, s=1):
    return g(f'<path d="M0 0 Q -40 -16 -80 -6 V 54 Q -40 44 0 60 Z" fill="{F("#ffffff", "vert")}" stroke="#3d6fb8" stroke-width="5" stroke-linejoin="round"/>'
             f'<path d="M0 0 Q 40 -16 80 -6 V 54 Q 40 44 0 60 Z" fill="{F("#ffffff", "vert")}" stroke="#3d6fb8" stroke-width="5" stroke-linejoin="round"/>'
             f'<circle cx="-40" cy="22" r="14" fill="#8d6e63"/><circle cx="-46" cy="18" r="4" fill="#fff"/><circle cx="-34" cy="18" r="4" fill="#fff"/>'
             + ''.join(f'<path d="M14 {yy} H 66" stroke="#9aa7c7" stroke-width="3"/>' for yy in (10, 22, 34)), x, y, s)

def tablet_on_shelf(x, y):
    return (f'<rect x="{x}" y="{y}" width="200" height="16" rx="6" fill="{F("#c98b4b", "vert")}"/>'
            f'<rect x="{x+40}" y="{y-80}" width="64" height="84" rx="10" fill="{F("#3a3f4b")}"/><rect x="{x+48}" y="{y-72}" width="48" height="64" rx="5" fill="#1d2230"/>'
            f'<path d="M{x+104} {y-10} q 30 0 30 30 V {y+60}" stroke="#555" stroke-width="4" fill="none"/>')

def zzz(x, y, s=1):
    return g(''.join(f'<text x="{dx}" y="{dy}" font-family="{FONT}" font-size="{fs}" font-weight="bold" fill="#8e9ad6">z</text>' for dx, dy, fs in ((0, 0, 34), (26, -34, 42), (58, -76, 52))), x, y, s)

# 1. Building the tower as bedtime gets close; Mom points to the clock
s = Scene(sky='#dfe6fb', bg='#dfe6fb')
s.add(room())
s.add(night_window(470, 80))
s.add(clock(860, 150))
s.add(f'<ellipse cx="420" cy="690" rx="330" ry="70" fill="{F("#f6c26b")}"/><ellipse cx="420" cy="690" rx="300" ry="52" fill="none" stroke="#ffffff" stroke-width="6" stroke-dasharray="18 12"/>')
s.add(tower(300, 712, 5))
s.add(block(220, 720, 50, '#43a047', 'Z', -12), block(560, 735, 50, '#d7263d', 'Q', 10))
s.add(sam(440, 740, .95, arm_up=True))
s.add(block(505, 512, 50, '#3d6fb8', 'P', 0))
s.add(f'<g>{grown_up(900, 770, 1.0, **MOM)}</g>')
s.save(SLUG, 'boy-building-block-tower-at-bedtime-mom-and-clock',
       'Sam building a tall tower of colorful blocks on the rug in the evening while Mom smiles beside him and the moon shines in the window')

# 2. Brush, book, bed: Mom reads a story while Sam cuddles his teddy
s = Scene(sky='#c9d2f0', bg='#c9d2f0')
s.add(room(600, '#c9d2f0', '#b3bfe6'))
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="#1d2550" opacity=".18"/>')
s.add(night_window(820, 70))
s.add(nightstand(110, 690))
s.add(big_bed(220, 700, 560, sam_in=True))
s.add(teddy(420, 560, .3))
s.add(grown_up(930, 770, 1.0, **MOM))
s.add(open_book(930, 600, .9))
s.save(SLUG, 'mom-reading-bedtime-story-to-boy-in-bed-with-teddy-bear',
       'Mom reads a picture book in a soft lamp glow while Sam lies cozy in bed with his blue teddy bear and the moon shines outside')

# 3. Good morning: Sam wakes up bright and finishes his tallest tower
s = Scene(sky='#fff1cf', bg='#fff1cf')
s.add(room(600, '#fff1cf', '#f6dca0'))
s.add(day_window(470, 80))
s.add(f'<path d="M470 300 L 380 600 H 760 L 730 300 Z" fill="#fff8e0" opacity=".45"/>')
s.add(big_bed(-320, 680, 560, blanket='#5b7fd1'))
s.add(teddy(110, 528, .3))
s.add(f'<ellipse cx="760" cy="700" rx="300" ry="64" fill="{F("#f6c26b")}"/>')
s.add(tower(880, 722, 9, 52))
s.add(sam(660, 740, 1.0, pj=True, arm_up=True))
s.save(SLUG, 'boy-in-pajamas-waking-up-happy-next-to-tallest-block-tower',
       'Sam in yellow moon pajamas cheering in the morning sunshine next to his tallest block tower, with his teddy bear on the bed')
print('ok')
