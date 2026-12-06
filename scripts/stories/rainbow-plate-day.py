import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'rainbow-plate-day'
NORA = dict(skin='#a86b45', hair='#2b1d14', shirt='#f2b134', pants='#5c6bc0', pony=True)
MOM = dict(skin='#a86b45', hair='#2b1d14', top='#26a69a', skirt='#3d4f6b', glasses=False, bun=True)
WALL, FLOOR = '#fdf0dc', '#e2c29c'

def tomato(x, y, r=15):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{F("#e53935")}"/>'
            f'<path d="M{x-8} {y-r+2} L {x} {y-r-4} L {x+8} {y-r+2} M{x} {y-r-4} V {y-r+5}" stroke="#2e7d32" stroke-width="4" fill="none" stroke-linecap="round"/>')
def carrot_stick(x, y, r=0, L=58):
    return g(f'<rect x="{-L/2}" y="-7" width="{L}" height="14" rx="7" fill="{F("#f57c00", "vert")}"/><path d="M{-L/2+10} -2 h 8 M{-L/2+30} 3 h 8" stroke="#c75b00" stroke-width="2"/>', x, y, 1, r)
def carrot(x, y, r=0, s=1):
    return g(f'<path d="M-14 0 Q 0 6 14 0 L 2 80 Q 0 84 -2 80 Z" fill="{F("#f57c00", "cyl")}"/><path d="M0 0 L -14 -30 M0 0 L 0 -36 M0 0 L 14 -30" stroke="#43a047" stroke-width="6" stroke-linecap="round"/>', x, y, s, r)
def corn(x, y, r=0, s=1):
    k = ''.join(f'<circle cx="{dx}" cy="{dy}" r="5" fill="{_mix("#fdd835", .3)}"/>' for dy in range(-34, 40, 12) for dx in (-9, 0, 9))
    return g(f'<path d="M-6 44 Q -40 0 -10 -50 Q -14 0 0 44 Z" fill="{F("#7cb342")}"/><ellipse cx="0" cy="0" rx="19" ry="48" fill="{F("#fbc02d")}"/>{k}<path d="M6 44 Q 40 0 12 -46 Q 14 0 0 44 Z" fill="{F("#689f38")}"/>', x, y, s, r)
def corn_bits(x, y, n=8):
    return ''.join(f'<circle cx="{x + (i % 4) * 13 - 20}" cy="{y + (i // 4) * 12}" r="7" fill="{F("#fbc02d")}"/>' for i in range(n))
def broccoli(x, y, s=1):
    return g(f'<path d="M-8 0 L -6 36 Q 0 42 6 36 L 8 0 Z" fill="{F("#9ccc65", "cyl")}"/>'
             f'<circle cx="-16" cy="-6" r="16" fill="{F("#388e3c")}"/><circle cx="16" cy="-6" r="16" fill="{F("#388e3c")}"/><circle cx="0" cy="-18" r="18" fill="{F("#43a047")}"/>', x, y, s)
def blueberries(x, y, n=6, r=9):
    out = ''
    for i in range(n):
        bx, by = x + (i % 3) * (r * 2) - r * 2 + (r if i // 3 else 0), y + (i // 3) * (r * 1.6)
        out += f'<circle cx="{bx:.0f}" cy="{by:.0f}" r="{r}" fill="{F("#3949ab")}"/><circle cx="{bx-2:.0f}" cy="{by-3:.0f}" r="2.4" fill="#1a237e"/>'
    return out
def plum(x, y, r=24):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{F("#7b1fa2")}"/><path d="M{x} {y-r+4} Q {x+6} {y} {x} {y+r-6}" stroke="#4a148c" stroke-width="2" fill="none" opacity=".6"/><path d="M{x} {y-r} q 4 -10 10 -14" stroke="#6d4c41" stroke-width="4" fill="none"/>'
def plum_slice(x, y, r=0):
    return g(f'<path d="M-16 0 A 16 16 0 0 1 16 0 Z" fill="{F("#7b1fa2")}"/><path d="M-12 -1 A 12 12 0 0 1 12 -1 Z" fill="#f9c74f"/>', x, y, 1, r)
def banana(x, y, s=1):
    return g(f'<path d="M-40 -6 Q 0 34 44 -10 Q 48 -16 42 -18 Q 0 14 -36 -14 Z" fill="{F("#fdd835")}"/><path d="M42 -18 l 6 -4" stroke="#6d4c41" stroke-width="5" stroke-linecap="round"/>', x, y, s)
def mac(x, y, n=14):
    return ''.join(f'<path d="M{x + ((i * 23) % 70) - 35} {y + ((i * 11) % 24) - 12} q 6 -8 12 0" stroke="{F("#f9a825")}" stroke-width="7" fill="none" stroke-linecap="round"/>' for i in range(n))
def plate(x, y, rx=120, ry=40):
    return shadow(x, y + 10, rx * .9, ry * .5, .15) + f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{F("#ffffff", "vert")}" stroke="#d9d4cc" stroke-width="3"/><ellipse cx="{x}" cy="{y}" rx="{rx*.72}" ry="{ry*.68}" fill="none" stroke="#ece7df" stroke-width="3"/>'
def top_table(cx, w=760, y0=560, y1=720):
    """A table seen a little from above, so food on top shows and the child sits behind it."""
    return (shadow(cx, 790, w * .5, 16, .18) +
            f'<rect x="{cx-w/2+40}" y="{y1}" width="26" height="{800-y1}" fill="{F("#9c6a3c", "cyl")}"/><rect x="{cx+w/2-66}" y="{y1}" width="26" height="{800-y1}" fill="{F("#9c6a3c", "cyl")}"/>'
            f'<path d="M{cx-w/2+50} {y0} H {cx+w/2-50} L {cx+w/2} {y1} H {cx-w/2} Z" fill="{F("#d39a62", "vert")}"/>'
            f'<rect x="{cx-w/2}" y="{y1}" width="{w}" height="22" rx="6" fill="{F("#b97a45", "vert")}"/>')
def kitchen(evening=False):
    s = Scene(bg=WALL)
    s.add(f'<rect y="620" width="1200" height="180" fill="{F(FLOOR, "vert")}"/>')
    view = '#f6b26b' if evening else '#bfe3f5'
    s.add(window(860, 90, 260, 220, view=view))
    if evening: s.add(f'<circle cx="930" cy="250" r="30" fill="#ffd34d" opacity=".8"/>')
    else: s.add(cloud(920, 150, .5))
    s.add('<rect x="0" y="0" width="1200" height="30" fill="#efd9bd"/>')
    return s

# 1. Nora's all yellow lunch, Mom brings a basket of colors
s = kitchen()
s.add(kid(390, 700, 1.05, **NORA))
s.add(top_table(400, 620, 560, 720))
s.add(plate(400, 640, 150, 55), banana(350, 636, 1.0), mac(450, 640, 16), corn_bits(430, 612, 8))
s.add(grown_up(860, 780, 1.0, **MOM))
basket_svg = (f'<path d="M-100 0 H 100 L 80 80 H -80 Z" fill="{F("#c98b4b", "cyl")}"/>'
              f'<path d="M-100 0 H 100" stroke="#a86f36" stroke-width="10" stroke-linecap="round"/>')
food = tomato(-70, -14, 18) + tomato(-40, -24, 18) + carrot(-10, -60, -25, .9) + carrot(10, -58, 10, .9) + broccoli(52, -28, 1.1) + blueberries(80, -16, 6, 9)
s.add(g(food + basket_svg + '<path d="M-90 30 H 90 M-86 52 H 86" stroke="#a86f36" stroke-width="4"/>', 860, 620))
s.add(g(f'<circle cx="-66" cy="0" r="15" fill="{F(MOM["skin"])}"/><circle cx="66" cy="0" r="15" fill="{F(MOM["skin"])}"/>', 860, 630))
s.save(SLUG, 'girl-with-yellow-dinner-mom-holding-colorful-vegetables', 'Nora with an all yellow lunch while Mom holds a basket of colorful vegetables')

# 2. Washing and sorting a rainbow on the counter
s = kitchen()
s.add(kid(330, 640, 1.1, arm_up=True, holding=tomato(68, -262, 16), **NORA))
s.add(f'<rect x="0" y="540" width="1200" height="260" fill="{F("#7fa7c9", "vert")}"/><rect x="0" y="520" width="1200" height="34" rx="6" fill="{F("#eceff1", "vert")}"/>')
s.add('<rect x="40" y="600" width="260" height="170" rx="12" fill="#6f97b9"/><rect x="330" y="600" width="260" height="170" rx="12" fill="#6f97b9"/><rect x="620" y="600" width="260" height="170" rx="12" fill="#6f97b9"/><rect x="910" y="600" width="260" height="170" rx="12" fill="#6f97b9"/>')
s.add(f'<ellipse cx="140" cy="530" rx="120" ry="16" fill="#90a4ae"/><path d="M140 520 V 420 Q 140 390 180 390 H 200" stroke="{F("#b0bec5", "cyl")}" stroke-width="16" fill="none" stroke-linecap="round"/>')
s.add(''.join(f'<ellipse cx="{200 + dx}" cy="{420 + dy}" rx="4" ry="7" fill="#4fc3f7"/>' for dx, dy in ((0, 0), (-6, 26), (5, 50), (-2, 76))))
xs = [480, 600, 720, 845, 975, 1100]
s.add(tomato(xs[0] - 24, 502, 20), tomato(xs[0] + 20, 504, 20), tomato(xs[0] - 2, 470, 20))
s.add(carrot_stick(xs[1], 512, 0, 76), carrot_stick(xs[1], 494, 0, 76), carrot_stick(xs[1], 476, 0, 76))
s.add(corn(xs[2], 488, 90, 1.0))
s.add(broccoli(xs[3] - 26, 482, 1.25), broccoli(xs[3] + 28, 482, 1.25))
s.add(blueberries(xs[4], 480, 6, 13))
s.add(plum(xs[5], 488, 32))
s.save(SLUG, 'girl-washing-and-sorting-rainbow-fruits-and-vegetables', 'Nora sorting fruits and vegetables into rainbow rows on the counter')

# 3. A plate full of rainbow at dinner
s = kitchen(evening=True)
s.add(kid(560, 712, 1.05, arm_up=True, **NORA))
s.add(grown_up(980, 790, .95, **MOM))
s.add(top_table(580, 780, 560, 730))
P = (580, 648)
s.add(shadow(P[0], P[1] + 14, 220, 30, .18), f'<ellipse cx="{P[0]}" cy="{P[1]}" rx="230" ry="82" fill="{F("#ffffff", "vert")}" stroke="#d9d4cc" stroke-width="3"/>')
rows = []
rows.append(''.join(tomato(P[0] - 54 + i * 36, P[1] - 54, 11) for i in range(4)))
rows.append(''.join(g(carrot_stick(0, 0, (i % 2) * 8 - 4, 40), P[0] - 112 + i * 56, P[1] - 30, .8) for i in range(5)))
rows.append(''.join(f'<circle cx="{P[0] - 160 + i * 13}" cy="{P[1] - 8 + (i % 2) * 6}" r="6" fill="{F("#fbc02d")}"/>' for i in range(12)) + mac(P[0] + 90, P[1] + 0, 14))
rows.append(''.join(broccoli(P[0] - 128 + i * 64, P[1] + 22, .55) for i in range(5)))
rows.append(blueberries(P[0] - 100, P[1] + 46, 6, 7) + blueberries(P[0] - 40, P[1] + 46, 6, 7) + plum_slice(P[0] + 50, P[1] + 56, 0) + plum_slice(P[0] + 90, P[1] + 60, 10) + plum_slice(P[0] + 130, P[1] + 52, -10))
s.add(*rows)
s.add(''.join(f'<path d="M{x} {y} l 0 -16 M{x-8} {y-8} h 16" stroke="#ffd34d" stroke-width="5" stroke-linecap="round"/>' for x, y in ((330, 400), (790, 330), (400, 290), (720, 450))))
s.save(SLUG, 'girl-smiling-at-rainbow-plate-of-fruits-and-vegetables', 'Nora smiling at a rainbow plate of fruits and vegetables')
