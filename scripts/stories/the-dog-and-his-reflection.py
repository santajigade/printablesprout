import sys; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import walker, sitter, bush, _flip
SLUG = 'the-dog-and-his-reflection'
DOG, BELLY, EAR = '#c98b4b', '#f6e6cc', '#7a4a26'
BONE = '#f6efe0'
SKY, GRASS, WATER, WOOD = '#bfe6f7', '#9ccf6e', '#5aa9d6', '#a8703a'
WL = 520   # water line

def ears(hx, hy, r):
    """Two soft floppy dog ears hanging at the sides of a round head."""
    return ''.join(f'<ellipse cx="{hx + sx*r*0.92:.0f}" cy="{hy + r*0.12:.0f}" rx="{r*0.3:.0f}" ry="{r*0.66:.0f}" fill="{F(EAR)}" transform="rotate({sx*-14} {hx + sx*r*0.92:.0f} {hy:.0f})"/>' for sx in (-1, 1))

def bone(x, y, s=1, r=0):
    k = 11
    inner = (f'<rect x="-44" y="-9" width="88" height="18" rx="8" fill="{F(BONE, "vert")}"/>'
             + ''.join(f'<circle cx="{sx*46}" cy="{sy*k}" r="13" fill="{F(BONE)}"/>' for sx in (-1, 1) for sy in (-1, 1)))
    return g(inner, x, y, s, r)

def dog(x, base, s=1, holding=True, mouth_open=False, flip=False, r=0, closed=False):
    """Our own friendly tan dog from the side, head turned to the viewer, with floppy ears."""
    inner = walker(0, 0, 1, DOG, BELLY, ears='none', closed=closed, tail_tip=None)
    inner += ears(104, -196, 52)
    if mouth_open:
        inner += f'<ellipse cx="104" cy="-152" rx="15" ry="13" fill="#6b2b2b"/><ellipse cx="104" cy="-146" rx="8" ry="5" fill="#e77a7a"/>'
    if holding:
        inner += bone(104, -150, .85)
    return g(_flip(inner, flip), x, base, s, r)

def stream_scene(dark=False):
    s = Scene(sky=SKY)
    s.add(sun(1060, 110, 52), cloud(160, 90, .9), cloud(520, 70, .7))
    s.add(f'<path d="M0 420 Q 300 400 600 420 T 1200 420 V {WL} H 0 Z" fill="{F(GRASS, "vert")}"/>')
    s.add(tree(110, 440, .7, crown=('#5f9e45', '#7cb342', '#6aa84f')), tree(1130, 440, .6, crown=('#6aa84f', '#5f9e45', '#7cb342')))
    s.add(f'<rect x="0" y="{WL}" width="1200" height="{800-WL}" fill="{F(WATER, "vert")}"/>')
    return s

def ripples(xs, y0=WL + 30):
    return ''.join(f'<path d="M{x} {y} q 30 -8 60 0" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>' for x, y in xs)

def bridge(y=470):
    """A plank bridge from bank to bank, low over the water."""
    posts = ''.join(f'<rect x="{px}" y="{y}" width="22" height="{WL - y + 40}" fill="{F(_mix(WOOD, -.2), "cyl")}"/>' for px in (200, 590, 980))
    planks = ''.join(f'<path d="M{px} {y} V {y+26}" stroke="{_mix(WOOD, -.3)}" stroke-width="3"/>' for px in range(140, 1080, 60))
    return (posts + f'<rect x="110" y="{y}" width="980" height="28" rx="6" fill="{F(WOOD, "vert")}"/>' + planks)

def reflect(svg, alpha=.5):
    """Mirror a drawing in the water (upside down below the water line)."""
    return (f'<clipPath id="water"><rect x="0" y="{WL}" width="1200" height="{800-WL}"/></clipPath>'
            f'<g clip-path="url(#water)" opacity="{alpha}"><g transform="translate(0 {2*WL}) scale(1 -1)">{svg}</g></g>')

# 1. The dog trots across the bridge with his bone
s = stream_scene()
s.add(reflect(bridge(470), .35), bridge(470))
s.add(ripples([(130, 600), (420, 700), (760, 640), (1000, 730), (260, 760)]))
s.add(dog(520, 472, .9))
s.add(bush(1000, 440, .7, '#5f9e45'))
s.save(SLUG, 'happy-dog-carrying-bone-across-wooden-bridge-over-stream', 'A happy dog carrying a bone across a wooden bridge over a stream')

# 2. He looks down and sees a dog in the water
s = stream_scene()
d = dog(600, 472, .9, r=6)
s.add(reflect(bridge(470) + d, .55), bridge(470), d)
s.add(ripples([(120, 610), (960, 650), (300, 760), (1020, 760)]))
s.save(SLUG, 'dog-with-bone-looking-down-at-reflection-in-stream', 'The dog looking down at his own reflection in the water')

# 3. He opens his mouth and the bone falls, splash!
s = stream_scene()
s.add(reflect(bridge(470), .35), bridge(470))
s.add(dog(600, 472, .9, holding=False, mouth_open=True))
s.add(bone(720, 590, .8, 35))
splash = ''.join(f'<ellipse cx="740" cy="{y}" rx="{rx}" ry="{rx*0.22:.0f}" stroke="#ffffff" stroke-width="5" fill="none" opacity=".8"/>' for y, rx in ((640, 70), (650, 120), (662, 170)))
drops = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="14" fill="#e6f6ff" transform="rotate({rr} {x} {y})"/>' for x, y, rr in ((670, 600, -30), (690, 570, -20), (800, 575, 25), (820, 605, 35), (745, 560, 0)))
s.add(splash, drops, ripples([(140, 620), (360, 740), (1000, 700)]))
s.save(SLUG, 'bone-falling-with-a-splash-into-stream-below-dog', 'The bone falling with a splash into the stream while the dog looks on with his mouth open')

# 4. Home again: supper and a lesson learned
s = Scene(sky='#f7d9a8')
s.add(sun(1040, 160, 70, '#ffb347'), cloud(200, 110, .8, '#fff4e0'))
s.add(ground(GRASS, 560, wave=14))
house = (shadow(330, 650, 170, 26, .22) +
         f'<rect x="200" y="420" width="260" height="230" rx="10" fill="{F("#e0a64e", "cyl")}"/>'
         f'<path d="M180 430 L 330 300 L 480 430 Z" fill="{F("#d7263d")}"/>'
         f'<path d="M282 650 V 540 Q 330 480 378 540 V 650 Z" fill="#5a3a24"/>')
bowl = (shadow(850, 662, 80, 14, .2) + f'<path d="M770 610 H 930 L 905 660 H 795 Z" fill="{F("#3d7fd6", "cyl")}"/>'
        + ''.join(f'<circle cx="{x}" cy="{y}" r="13" fill="{F("#9a5b2b")}"/>' for x, y in ((805, 606), (830, 600), (855, 604), (880, 598), (905, 606), (842, 592), (868, 590))))
s.add(house, bowl, bush(1080, 620, .8, '#5f9e45'))
pup = sitter(0, 0, 1, DOG, BELLY, ears='none', tail=True, closed=True, snout=False) + ears(0, -205, 54)
s.add(g(pup, 620, 668, .95))
s.save(SLUG, 'dog-home-at-doghouse-with-supper-bowl-at-sunset', 'The dog home again at his doghouse, sitting happily beside his supper bowl at sunset')
print('ok')
