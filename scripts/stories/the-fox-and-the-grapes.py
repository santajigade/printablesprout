import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import walker, bush
SLUG = 'the-fox-and-the-grapes'
FOX = dict(color='#e8742c', belly='#fff3e6', ears='pointy', tail_tip='#ffffff')
GRAPE, VINE, VLEAF = '#7b3fa0', '#7a5230', '#6aa84f'
SKY = '#bfe6f7'

def grapes(x, y, s=1):
    """A hanging bunch of round purple grapes (top of the stem at x, y)."""
    rows = [(5, 0), (4, 1), (4, 2), (3, 3), (2, 4), (1, 5)]
    out = f'<path d="M0 -40 Q 6 -20 0 0" stroke="{VINE}" stroke-width="7" fill="none" stroke-linecap="round"/>'
    out += f'<path d="M4 -30 C 40 -60 70 -30 60 0 C 40 -6 20 -14 4 -30 Z" fill="{F(VLEAF)}"/><path d="M8 -28 Q 34 -24 56 -4" stroke="{_mix(VLEAF, -.3)}" stroke-width="3" fill="none"/>'
    for n, r in rows:
        for i in range(n):
            cx = (i - (n - 1) / 2) * 30 + (5 if r % 2 else 0)
            out += f'<circle cx="{cx:.0f}" cy="{14 + r * 26}" r="17" fill="{F(GRAPE)}"/>'
    return g(out, x, y, s)

def orchard_tree(x, base, s=1, fruit='#d7263d'):
    dots = ''.join(f'<circle cx="{dx}" cy="{dy}" r="9" fill="{F(fruit)}"/>' for dx, dy in ((-60, -220), (30, -250), (70, -190), (-20, -300), (-90, -170), (40, -320)))
    return tree(x, base, s, crown=('#5f9e45', '#7cb342', '#6aa84f')) + g(dots, x, base, s)

def big_branch(y=150):
    """A big tree on the right with a long branch reaching left, and a vine curling along it."""
    out = (f'<path d="M1080 800 L 1060 120 L 1130 110 L 1150 800 Z" fill="{F("#8d5a2b", "cyl")}"/>'
           f'<path d="M1080 {y+20} Q 800 {y-20} 520 {y+10}" stroke="{F("#8d5a2b", "vert")}" stroke-width="34" fill="none" stroke-linecap="round"/>'
           f'<circle cx="1110" cy="60" r="120" fill="{F("#5f9e45")}"/><circle cx="1000" cy="40" r="90" fill="{F("#7cb342")}"/><circle cx="1190" cy="140" r="90" fill="{F("#6aa84f")}"/>')
    xs = list(range(1040, 540, -60))
    d = f'M{xs[0]} {y+12}' + ''.join(f' Q {x0-30} {y+12+(18 if i % 2 else -18)} {x0-60} {y+12}' for i, x0 in enumerate(xs[:-1]))
    out += f'<path d="{d}" stroke="{VINE}" stroke-width="7" fill="none" stroke-linecap="round"/>'
    for i, px in enumerate(xs[1::2]):
        out += leaf(px, y + 34, 1.1, 30 if i % 2 else -30, VLEAF, _mix(VLEAF, -.3))
    return out

def base_scene():
    s = Scene(sky=SKY)
    s.add(sun(140, 110, 56), cloud(330, 90, .9), cloud(640, 70, .7))
    s.add(ground('#a6d47a', 600, wave=16))
    s.add(orchard_tree(120, 610, .75), orchard_tree(360, 600, .6, '#f2b134'))
    return s

# 1. The fox looks up at the grapes
s = base_scene()
s.add(big_branch(150), grapes(700, 170, 1.15))
s.add(bush(250, 760, .9, '#5f9e45'))
s.add(g(walker(0, 0, 1.05, **FOX), 560, 740, 1, -7))
s.save(SLUG, 'fox-looking-up-at-purple-grapes-on-high-vine', 'A red fox looking up at purple grapes on a high vine')

# 2. The fox jumps high (still out of reach)
s = base_scene()
s.add(big_branch(120), grapes(700, 140, 1.15))
s.add(shadow(620, 742, 120, 22, .2))
s.add(g(walker(0, 0, 1.0, run=1, **FOX), 600, 610, 1, -24))
motion = ''.join(f'<path d="M{x} {y} q -30 20 -60 10" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>' for x, y in ((420, 560), (400, 600), (430, 640)))
s.add(motion, bush(1000, 760, .9, '#5f9e45'))
s.save(SLUG, 'fox-jumping-high-for-grapes-in-orchard', 'The fox leaping high for the grapes')

# 3. The fox walks away with his nose in the air
s = base_scene()
s.add(big_branch(150), grapes(700, 170, 1.15))
s.add(g(walker(0, 0, .95, closed=True, flip=True, **FOX), 420, 740, 1, 12))
s.add(bush(860, 740, 1.0, '#5f9e45'))
s.save(SLUG, 'fox-walking-away-nose-in-air-from-grapes', 'The fox walking away from the grapes with his nose in the air')
