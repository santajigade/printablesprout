import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'listening-to-mom'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
BEN = dict(skin='#e8b48a', hair='#6b3a1e', shirt='#3d86c6', pants='#2e4057', shoes='#5b3a29', pony=False)
MOM = dict(skin='#e8b48a', hair='#6b3a1e', top='#8e6bbf', skirt='#3d3d5c', glasses=False, bun=True)
ROSIE = dict(skin='#a8704a', hair='#2e1c12', shirt='#f28bb4', pants='#5b4a7a', shoes='#3a2a20', pony=True)
MITTEN, HAT = '#d7263d', '#f2b134'

def hat(c=HAT):
    """A knit hat that fits the kit kid() head (local coordinates)."""
    return (f'<path d="M-66 -280 C -66 -356 66 -356 66 -280 Z" fill="{F(c)}"/>'
            f'<rect x="-70" y="-292" width="140" height="24" rx="12" fill="{F(_mix(c, -.15), "vert")}"/>'
            + ''.join(f'<path d="M{x} -330 V -296" stroke="{_mix(c, -.2)}" stroke-width="4" opacity=".5"/>' for x in (-36, -12, 12, 36))
            + f'<circle cx="0" cy="-352" r="18" fill="{F("#ffffff")}"/>')

def mitten(x, y, s=1, c=MITTEN, r=0):
    return g(f'<path d="M-14 16 V -6 Q -14 -24 2 -24 Q 16 -24 16 -6 V 16 Z" fill="{F(c)}"/><ellipse cx="-16" cy="0" rx="7" ry="11" fill="{F(c)}" transform="rotate(-25 -16 0)"/>'
             f'<rect x="-16" y="12" width="34" height="10" rx="4" fill="#ffffff"/>', x, y, s, r)

def ben(x, base, s=1, dressed=True, arm_up=False):
    extra = hat() if dressed else ''
    if dressed:
        extra += mitten(-54, -100, 1.0) + (mitten(68, -234, 1.0) if arm_up else mitten(54, -100, 1.0))
    # a scarf for the coat
    extra = f'<path d="M-30 -196 Q 0 -180 30 -196 L 30 -182 Q 0 -168 -30 -182 Z" fill="{F("#e8742c")}"/>' + extra
    return g(kid(0, 0, 1, arm_up=arm_up, **BEN) + extra, x, base, s)

def snow_dots(n=40, x0=0, y0=0, w=1200, h=800, r=5):
    return ''.join(f'<circle cx="{x0 + (i*137) % w}" cy="{y0 + (i*71) % h}" r="{r - (i % 3)}" fill="#ffffff" opacity=".9"/>' for i in range(n))

def pine(x, base, s=1, snow=True):
    out = f'<rect x="-12" y="-40" width="24" height="44" fill="{F("#7a4f2a", "cyl")}"/>'
    for i, (w, y) in enumerate(((110, -40), (90, -110), (66, -170))):
        out += f'<path d="M{-w} {y} L 0 {y-110} L {w} {y} Z" fill="{F("#2f7d4a", "vert")}"/>'
        if snow: out += f'<path d="M{-w*0.5} {y-55} L 0 {y-110} L {w*0.5} {y-55} Q 0 {y-70} {-w*0.5} {y-55} Z" fill="#ffffff"/>'
    return g(out, x, base, s)

def sled(x, y, s=1, c='#d7263d'):
    return g(f'<path d="M-90 0 H 70 Q 104 0 104 -30" stroke="#8d5a2b" stroke-width="8" fill="none" stroke-linecap="round"/>'
             f'<rect x="-84" y="-34" width="160" height="24" rx="10" fill="{F(c, "vert")}"/>'
             f'<path d="M-60 -10 V 0 M 40 -10 V 0" stroke="#8d5a2b" stroke-width="7"/>'
             f'<path d="M96 -26 Q 130 -60 150 -50" stroke="#f2b134" stroke-width="5" fill="none"/>', x, y, s)

def mug(x, y, c='#3d86c6'):
    return (f'<path d="M{x-30} {y-60} h 60 v 52 q 0 14 -14 14 h -32 q -14 0 -14 -14 Z" fill="{F(c, "cyl")}"/>'
            f'<path d="M{x+30} {y-46} q 22 0 22 18 q 0 18 -22 18" stroke="{c}" stroke-width="8" fill="none"/>'
            f'<ellipse cx="{x}" cy="{y-60}" rx="30" ry="8" fill="#7a4a2a"/><circle cx="{x-8}" cy="{y-62}" r="6" fill="#ffffff"/><circle cx="{x+8}" cy="{y-60}" r="5" fill="#ffffff"/>'
            + ''.join(f'<path d="M{x+dx} {y-74} q -10 -16 0 -30 q 10 -14 0 -30" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>' for dx in (-12, 12)))

def room(wall='#fdebd3', floor='#b98a5c'):
    return (f'<rect x="0" y="0" width="1200" height="800" fill="{F(wall, "vert")}"/>'
            + ''.join(f'<rect x="{x}" y="0" width="50" height="610" fill="{_mix(wall, -.04)}"/>' for x in (50, 250, 450, 650, 850, 1050))
            + f'<rect x="0" y="610" width="1200" height="190" fill="{F(floor, "vert")}"/><rect x="0" y="604" width="1200" height="12" fill="{_mix(floor, -.2)}"/>')

def word(x, y, t, size=46, c='#d7263d', r=-6):
    return f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" stroke="#fff" stroke-width="6" paint-order="stroke" transform="rotate({r} {x} {y})">{t}</text>'

# 1. Snow day: Ben rushes to the open door while Mom holds up his mittens and hat
s = Scene()
s.add(room())
# open front door with the snowy yard outside
s.add(f'<rect x="720" y="150" width="300" height="460" fill="{F("#cfe6f5", "sky")}"/>')
s.add(f'<clipPath id="door"><rect x="720" y="150" width="300" height="460"/></clipPath><g clip-path="url(#door)">'
      f'<path d="M720 470 Q 870 440 1020 470 V 610 H 720 Z" fill="{F("#ffffff", "vert")}"/>' + pine(800, 480, .55) + pine(960, 470, .45)
      + snow_dots(30, 720, 150, 300, 330) + '</g>')
s.add(f'<rect x="704" y="136" width="332" height="20" rx="6" fill="{F("#8d5a2b", "vert")}"/><rect x="704" y="136" width="18" height="474" fill="{F("#8d5a2b", "cyl")}"/><rect x="1018" y="136" width="18" height="474" fill="{F("#8d5a2b", "cyl")}"/>')
s.add(f'<path d="M1036 156 L 1150 120 L 1150 640 L 1036 610 Z" fill="{F("#3f7d5a", "cyl")}"/><circle cx="1060" cy="390" r="9" fill="#f2b134"/>')
# coat hooks
s.add(f'<rect x="30" y="190" width="180" height="16" rx="6" fill="#8d5a2b"/>' + ''.join(f'<circle cx="{x}" cy="214" r="8" fill="#5b3a29"/>' for x in (70, 120, 170)))
s.add(g('<path d="M-40 0 Q 0 -20 40 0 L 50 120 H -50 Z" fill="%s"/>' % F('#2e6e8e'), 110, 220))
# Mom holding up mittens and hat
s.add(grown_up(300, 720, 1.0, **MOM))
s.add(g(hat(), 226, 748, .55), mitten(372, 560, 1.4, MITTEN, 10), mitten(400, 580, 1.4, MITTEN, -10))
# Ben running to the door, no hat, no mittens
s.add(ben(620, 730, .95, dressed=False, arm_up=True))
s.add(word(420, 110, 'Mittens and hat first!', 44, '#8e6bbf', -3))
s.save(SLUG, 'boy-rushing-out-into-snow-mom-holding-mittens-and-hat',
       'Ben in a blue coat runs toward the open front door and the snowy yard while Mom in a purple sweater holds up his red mittens and yellow hat')

# 2. The sledding hill: Ben waits at the top with Mom until Rosie moves out of the path
s = Scene(sky='#bfe3f5')
s.add(cloud(840, 90, .8), cloud(1040, 150, .6))
s.add(pine(1100, 420, .6), pine(980, 430, .5), pine(60, 330, .55))
s.add(f'<path d="M0 360 Q 260 330 420 380 Q 700 470 900 600 Q 1040 680 1200 690 V 800 H 0 Z" fill="{F("#ffffff", "vert")}"/>')
s.add(f'<path d="M0 360 Q 260 330 420 380 Q 700 470 900 600 Q 1040 680 1200 690" stroke="#dbe9f3" stroke-width="10" fill="none"/>')
s.add(f'<path d="M440 400 Q 700 500 880 620 Q 1000 690 1160 712" stroke="#cfe0ec" stroke-width="40" fill="none" stroke-linecap="round" opacity=".7"/>')
s.add(snow_dots(26, 0, 0, 1200, 300, 4))
# Ben and Mom at the top of the hill with the red sled
s.add(grown_up(150, 470, .85, **MOM))
s.add(ben(320, 470, .8))
s.add(sled(420, 470, .8))
# Rosie at the bottom, picking up her lost mitten in the sled path
s.add(g(kid(0, 0, 1, **ROSIE) + hat('#8e6bbf') + mitten(-54, -100, 1, '#8e6bbf'), 950, 740, .6))
s.add(mitten(1000, 712, 1.1, '#8e6bbf', 30))
s.add(word(520, 250, 'Stop and look first.', 44, '#3d86c6', -3))
s.save(SLUG, 'boy-waiting-at-top-of-sledding-hill-with-mom',
       'Ben in a yellow hat and red mittens waits with his red sled and Mom at the top of a snowy hill while a little girl named Rosie picks up her purple mitten at the bottom of the sled path')

# 3. Warm cocoa in the kitchen: Mom listens while Ben tells about his ride
s = Scene()
s.add(room('#fff1dd', '#c79a6a'))
s.add(window(820, 90, 280, 230, '#ffffff', '#cfe6f5'), snow_dots(14, 840, 110, 240, 190, 4))
# mittens and hat drying on a line
s.add(f'<path d="M120 120 Q 380 160 640 120" stroke="#8d5a2b" stroke-width="4" fill="none"/>')
s.add(mitten(260, 168, 1.3, MITTEN, 5), mitten(340, 174, 1.3, MITTEN, -5), g(hat(), 470, 318, .5), ''.join(f'<rect x="{x}" y="{y}" width="10" height="26" rx="3" fill="#c98b4b"/>' for x, y in ((256, 130), (336, 134), (465, 128))))
s.add(grown_up(300, 720, 1.0, **MOM))
s.add(ben(820, 720, .95, dressed=False, arm_up=True))
s.add(table(140, 560, 920, '#9a6a3e', '#caa274'))
s.add(mug(420, 560, '#8e6bbf'), mug(700, 560, '#3d86c6'))
s.add(f'<ellipse cx="560" cy="552" rx="56" ry="12" fill="#ffffff"/>' + ''.join(f'<circle cx="{540 + i*16}" cy="{546 - (i%2)*4}" r="9" fill="{F("#c9874a")}"/>' for i in range(3)))
s.add(word(600, 420, 'Whoosh!', 52, '#e8742c', -8))
s.save(SLUG, 'mom-and-boy-drinking-warm-cocoa-after-snow-play',
       'Ben and Mom at the kitchen table with two mugs of warm cocoa, Ben waving his arm as he tells about his sled ride while Mom listens and his red mittens dry on a line')
print('ok')
