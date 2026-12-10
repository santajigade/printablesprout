import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'helping-dad-in-the-kitchen'
MAX = dict(skin='#d9a27a', hair='#3a2418', shirt='#43a047', pants='#3d5a80', shoes='#3a2a20', pony=False)
LILY = dict(skin='#d9a27a', hair='#3a2418', shirt='#f28bb4', pants='#8e6bbf', shoes='#d7263d', pony=True)
DAD = dict(skin='#d9a27a', hair='#3a2418', top='#f4efe4', skirt='#5b6b7a', glasses=False, bun=False)
MOM = dict(skin='#e9b98f', hair='#7a4a2a', top='#e8742c', skirt='#5b4a7a', glasses=False, bun=True)
APRON = '#3d6fb8'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
BERRY = '#3b4fa8'

def kitchen(wall='#fdf1d6'):
    out = f'<rect x="0" y="0" width="1200" height="800" fill="{F(wall, "vert")}"/>'
    # upper cabinets
    for x in (40, 250, 860, 1010):
        out += f'<rect x="{x}" y="40" width="150" height="170" rx="10" fill="{F("#9fc7b8", "vert")}"/><rect x="{x+14}" y="54" width="122" height="142" rx="6" fill="none" stroke="#ffffff" stroke-width="4" opacity=".6"/><circle cx="{x+120}" cy="180" r="6" fill="#f2b134"/>'
    out += window(470, 60, 300, 230, '#ffffff', '#bfe3f5')
    out += f'<circle cx="680" cy="120" r="30" fill="{F("#ffd34d")}"/>'
    # back counter with tiles
    out += ''.join(f'<rect x="{xx}" y="{yy}" width="58" height="38" fill="none" stroke="#f0dcb4" stroke-width="3"/>' for xx in range(0, 1200, 60) for yy in range(300, 420, 40))
    out += f'<rect x="0" y="420" width="1200" height="24" fill="{F("#d9d2c5", "vert")}"/><rect x="0" y="444" width="1200" height="120" fill="{F("#c98b4b", "vert")}"/>'
    return out

def island(y=540, color='#e8e2d6', top='#cfc6b8'):
    """The front counter that hides everyone's legs."""
    return (f'<rect x="60" y="{y+24}" width="1080" height="{800-y}" fill="{F(color, "vert")}"/>'
            + ''.join(f'<rect x="{xx}" y="{y+56}" width="230" height="{760-y-40}" rx="10" fill="none" stroke="#d6cdbd" stroke-width="5"/><rect x="{xx+95}" y="{y+76}" width="40" height="10" rx="5" fill="#b9ae9c"/>' for xx in (90, 350, 610, 870))
            + f'<rect x="40" y="{y}" width="1120" height="30" rx="8" fill="{F(top, "vert")}"/>')

def apron(x, base, s=1, c=APRON):
    a = (f'<path d="M-30 -262 H 30 L 34 -200 Q 50 -196 52 -186 L 58 -104 Q 0 -90 -58 -104 L -52 -186 Q -50 -196 -34 -200 Z" fill="{F(c)}"/>'
         f'<rect x="-22" y="-176" width="44" height="34" rx="6" fill="none" stroke="#ffffff" stroke-width="3" opacity=".7"/>')
    return g(a, x, base, s)

def bowl(x, y, w=170, c='#f2b134', batter='#f6e3a1'):
    return (f'<path d="M{x-w/2} {y-70} Q {x-w/2} {y} {x} {y} Q {x+w/2} {y} {x+w/2} {y-70} Z" fill="{F(c, "cyl")}"/>'
            f'<ellipse cx="{x}" cy="{y-70}" rx="{w/2}" ry="20" fill="{F(_mix(c, -.1))}"/><ellipse cx="{x}" cy="{y-68}" rx="{w/2-12}" ry="14" fill="{F(batter)}"/>')

def colander(x, y, w=130):
    out = (f'<path d="M{x-w/2} {y-54} Q {x-w/2} {y} {x} {y} Q {x+w/2} {y} {x+w/2} {y-54} Z" fill="{F("#d7263d", "cyl")}"/>'
           + ''.join(f'<circle cx="{x+dx}" cy="{y-30+dy}" r="4" fill="#8c1c2a"/>' for dx in (-36, -12, 12, 36) for dy in (0, 16)))
    out += ''.join(f'<circle cx="{x+dx}" cy="{y-58+dy}" r="11" fill="{F(BERRY)}"/>' for dx, dy in ((-36, 4), (-14, -6), (8, 0), (30, -4), (44, 6), (-24, -16), (18, -14)))
    return out + f'<ellipse cx="{x}" cy="{y-54}" rx="{w/2}" ry="10" fill="none" stroke="#a51d2e" stroke-width="5"/>'

def pancakes(x, y, n=3, w=110):
    out = shadow(x, y + 4, w * 0.7, 10, .15) + f'<ellipse cx="{x}" cy="{y}" rx="{w*0.75}" ry="20" fill="{F("#ffffff")}"/>'
    for i in range(n):
        yy = y - 10 - i * 18
        out += f'<ellipse cx="{x}" cy="{yy}" rx="{w/2}" ry="16" fill="{F("#d9973f")}"/><ellipse cx="{x}" cy="{yy-5}" rx="{w/2-6}" ry="11" fill="{F("#e9b45e")}"/>'
    top = y - 10 - (n - 1) * 18 - 8
    return out + ''.join(f'<circle cx="{x+dx}" cy="{top+dy}" r="9" fill="{F(BERRY)}"/>' for dx, dy in ((-18, 0), (4, -4), (22, 2)))

def bubbles(pts):
    return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity=".85" stroke="#a9d8f2" stroke-width="2"/>' for x, y, r in pts)

def speech(x, y, text, w=260):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="70" rx="30" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<path d="M{x+60} {y+68} L {x+40} {y+104} L {x+96} {y+68} Z" fill="#ffffff" stroke="#3a2a20" stroke-width="3" stroke-linejoin="round"/><rect x="{x+58}" y="{y+60}" width="40" height="10" fill="#ffffff"/>'
            f'<text x="{x+w/2}" y="{y+46}" text-anchor="middle" font-family="{FONT}" font-size="32" font-weight="bold" fill="#d7263d">{text}</text>')

# 1. Clean hands first: Max on his step stool and Dad at the sink
s = Scene()
s.add(kitchen())
s.add(grown_up(760, 662, 1, **DAD), apron(760, 662, 1))
s.add(kid(470, 616, .92, **MAX))
s.add(island())
# sink set into the counter, with a tall faucet and running water
s.add(f'<ellipse cx="600" cy="552" rx="200" ry="22" fill="#9aa5ad"/><ellipse cx="600" cy="552" rx="184" ry="15" fill="#6f7a84"/>')
s.add(f'<path d="M600 540 V 400 Q 600 370 630 370 H 660" stroke="#b8c2ca" stroke-width="16" fill="none" stroke-linecap="round"/><rect x="584" y="530" width="32" height="16" rx="6" fill="#9aa5ad"/>')
s.add(f'<path d="M662 378 V 548" stroke="#8fcbef" stroke-width="12" opacity=".8" stroke-linecap="round"/>')
s.add(f'<rect x="880" y="470" width="44" height="70" rx="10" fill="{F("#7cc4a4", "cyl")}"/><rect x="894" y="446" width="16" height="26" fill="#ffffff"/><path d="M902 450 H 930" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>')
s.add(f'<ellipse cx="430" cy="532" rx="28" ry="16" fill="{F(MAX["skin"])}"/><ellipse cx="520" cy="532" rx="28" ry="16" fill="{F(MAX["skin"])}"/>')
s.add(bubbles([(410, 512, 12), (450, 498, 9), (500, 506, 13), (540, 494, 8), (470, 478, 10), (530, 470, 7), (690, 520, 11), (720, 506, 8), (840, 520, 10)]))
s.add(f'<text x="90" y="300" font-family="{FONT}" font-size="40" font-weight="bold" fill="#43a047" opacity=".8">18, 19, 20!</text>')
s.save(SLUG, 'boy-and-dad-washing-hands-at-kitchen-sink-before-cooking', 'Max on a step stool washing his hands with soap at the kitchen sink next to Dad in a blue apron')

# 2. Stirring the batter, with one big splash on the counter
s = Scene()
s.add(kitchen())
s.add(grown_up(820, 662, 1, **DAD), apron(820, 662, 1))
s.add(kid(470, 616, .92, **MAX))
s.add(island())
s.add(bowl(560, 560, 190))
s.add(f'<path d="M590 496 L 548 440" stroke="#b97a45" stroke-width="12" stroke-linecap="round"/>')   # spoon in the batter
s.add(f'<path d="M501 462 Q 524 478 544 452" stroke="{_mix(MAX["skin"], -.12)}" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="546" cy="446" r="12" fill="{F(MAX["skin"])}"/>')   # Max's stirring arm
s.add(f'<path d="M640 556 Q 660 540 690 548 Q 720 540 730 556 Q 700 566 670 562 Q 650 566 640 556 Z" fill="{F("#f6e3a1")}"/><circle cx="700" cy="530" r="7" fill="#f6e3a1"/><circle cx="676" cy="520" r="5" fill="#f6e3a1"/>')
s.add(f'<text x="640" y="470" font-family="{FONT}" font-size="40" font-weight="bold" fill="#e8742c" transform="rotate(-8 640 470)">SPLOOSH!</text>')
s.add(f'<rect x="724" y="500" width="70" height="46" rx="8" fill="{F("#7cc4a4")}"/>')   # Dad's cloth
s.add(colander(250, 560))
s.add(f'<path d="M360 556 q 14 -24 34 0 Z" fill="#fbf4e8"/><path d="M400 556 q 12 -20 28 0 Z" fill="#fbf4e8"/>')   # egg shell halves
s.add(f'<rect x="950" y="470" width="80" height="80" rx="10" fill="{F("#ffffff", "cyl")}"/><text x="990" y="520" text-anchor="middle" font-family="{FONT}" font-size="22" font-weight="bold" fill="#3d6fb8">MILK</text>')
s.save(SLUG, 'boy-stirring-pancake-batter-with-dad-small-spill-on-counter', 'Max stirring a big yellow bowl of pancake batter while Dad holds a cloth, with a small batter spill and a colander of blueberries')

# 3. Breakfast together: Max says thank you
s = Scene()
s.add(kitchen('#fdecd0'))
s.add(grown_up(250, 700, .95, **DAD))
s.add(kid(500, 660, .9, **MAX))
s.add(grown_up(760, 700, .95, **MOM))
s.add(kid(980, 640, .72, arm_up=True, **LILY))
# table with a checked cloth that hides legs
s.add(f'<rect x="60" y="560" width="1080" height="240" fill="{F("#ffffff", "vert")}"/>'
      + ''.join(f'<rect x="{xx}" y="560" width="40" height="240" fill="#e86a6a" opacity=".35"/>' for xx in range(60, 1140, 80))
      + ''.join(f'<rect x="60" y="{yy}" width="1080" height="40" fill="#e86a6a" opacity=".35"/>' for yy in range(600, 800, 80))
      + f'<rect x="40" y="548" width="1120" height="24" rx="10" fill="{F("#d7263d", "vert")}"/>')
s.add(pancakes(250, 560), pancakes(500, 560, 2), pancakes(760, 560), pancakes(980, 560, 2, 90))
s.add(f'<rect x="1080" y="476" width="50" height="78" rx="10" fill="{F("#ffffff", "cyl")}"/><rect x="1086" y="500" width="38" height="44" rx="6" fill="#f2b134" opacity=".8"/>')
s.add(speech(430, 250, 'Thank you, Dad!', 272))
s.add(f'<path transform="translate(40,0)" d="M412 230 c -10 -18 -36 -8 -24 12 l 24 20 l 24 -20 c 12 -20 -14 -30 -24 -12 Z" fill="#e85d75"/>')
s.save(SLUG, 'family-eating-blueberry-pancakes-at-table-boy-saying-thank-you', 'Max, Dad, Mom and little sister Lily at the kitchen table with plates of blueberry pancakes while Max says thank you to Dad')
print('ok')
