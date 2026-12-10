import sys, math, ast; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _eyes, _cheeks; from animals import *
SLUG = 'the-blue-jackal'

def borrow(path, names):
    """Load helper functions (and UPPERCASE constants) from another story script without running its scenes."""
    tree = ast.parse(open(path).read())
    keep = [n for n in tree.body if (isinstance(n, ast.FunctionDef) and n.name in names) or
            (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in names for t in n.targets))]
    exec(compile(ast.Module(body=keep, type_ignores=[]), path, 'exec'), globals())

FUR, TAN = '#8d5a2b', '#efcfa4'
borrow('scripts/stories/the-monkey-and-the-crocodile.py', {'monkey', 'FUR', 'TAN'})
borrow('scripts/stories/toomai-of-the-elephants.py', {'elephant', 'KALA'})
borrow('scripts/stories/the-clever-rabbit-and-the-lion.py', {'mane_ring', 'brows', 'lion', 'pine', 'LION', 'MANE'})

BLUE = dict(color='#3b78d8', chest='#a9cdf5', ears='pointy', snout=True)      # Fierce-Howl dyed blue
JACKAL = dict(color='#b08a5e', chest='#ecd9bd', ears='pointy', snout=True)    # Fierce-Howl and his family, real color
OLD = dict(color='#9c8a74', chest='#e2d6c4', ears='pointy', snout=True)
TIGER = '#e8892c'
NIGHT = '#27375f'

def tiger(x, base, s=1, flip=False):
    """A sitting tiger: the sitter shape with dark stripes on the body and head."""
    inner = sitter(0, 0, 1, TIGER, '#fff3e6', ears='round', snout=True)
    st = ''.join(f'<path d="M{sx*58} {y} q {-sx*18} 6 {-sx*30} 0" stroke="#3a2a20" stroke-width="7" fill="none" stroke-linecap="round"/>' for sx in (-1, 1) for y in (-150, -120, -90))
    st += ''.join(f'<path d="M{dx} -262 v 16" stroke="#3a2a20" stroke-width="6" stroke-linecap="round"/>' for dx in (-14, 0, 14))
    inner += st
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)

def drips(x, y, n=5, w=150, c='#3b78d8'):
    return ''.join(f'<path d="M{x - w/2 + i*w/(n-1):.0f} {y} q 6 {20 + 14*(i%3)} 0 {30 + 14*(i%3)} q -6 -10 0 {-30 - 14*(i%3)} Z" fill="{c}"/>' for i in range(n))

def pot(x, base, w=300, h=230, color='#b5653a', dye='#244f9e'):
    return (shadow(x, base, w*0.6, 20, .3) +
            f'<path d="M{x-w/2} {base-h} Q {x-w/2-40} {base-h/2} {x-w*0.32} {base} H {x+w*0.32} Q {x+w/2+40} {base-h/2} {x+w/2} {base-h} Z" fill="{F(color, "cyl")}"/>'
            f'<path d="M{x-w/2+10} {base-h*0.55} Q {x} {base-h*0.45} {x+w/2-10} {base-h*0.55}" stroke="{_mix(color, -.25)}" stroke-width="6" fill="none"/>'
            f'<ellipse cx="{x}" cy="{base-h}" rx="{w/2+16}" ry="30" fill="{F(_mix(color, .1))}"/>' + drips(x - 40, base - h + 16, 4, 120, dye))

def house(x, base, w=200, h=170, wall='#3a4772', roof='#2a3355', lit=True):
    win = f'<rect x="{x - 28}" y="{base - h + 50}" width="56" height="50" rx="6" fill="{"#ffd77a" if lit else "#1f2847"}"/>'
    return (f'<rect x="{x - w/2}" y="{base - h}" width="{w}" height="{h}" fill="{F(wall, "vert")}"/>'
            f'<path d="M{x - w/2 - 20} {base - h} L {x} {base - h - 90} L {x + w/2 + 20} {base - h} Z" fill="{F(roof, "vert")}"/>' + win)

def cloth_line(x1, x2, y, colors=('#3b78d8', '#d7263d', '#f2b134', '#7cb342')):
    out = f'<path d="M{x1} {y} Q {(x1+x2)/2} {y + 30} {x2} {y}" stroke="#d9cbb0" stroke-width="4" fill="none"/>'
    out += f'<rect x="{x1-6}" y="{y-6}" width="12" height="{560 - y + 6}" fill="{F("#7a5232", "cyl")}"/><rect x="{x2-6}" y="{y-6}" width="12" height="{560 - y + 6}" fill="{F("#7a5232", "cyl")}"/>'
    n = len(colors); step = (x2 - x1) / (n + 1)
    for i, c in enumerate(colors):
        cx = x1 + step * (i + 1); t = (i + 1) / (n + 1); cy = y + 4 * 30 * t * (1 - t) * 0.5 * 2
        out += f'<path d="M{cx-38:.0f} {cy:.0f} H {cx+38:.0f} L {cx+32:.0f} {cy+110:.0f} Q {cx:.0f} {cy+122:.0f} {cx-32:.0f} {cy+110:.0f} Z" fill="{F(c, "vert")}"/>'
    return out

def umbrella(x, y, r=90, pole=150, color='#d7263d'):
    scal = ''.join(f'<path d="M{x - r + i*2*r/5:.0f} {y} q {r/5:.0f} 26 {2*r/5:.0f} 0" fill="{F(color)}"/>' for i in range(5))
    return (f'<path d="M{x} {y} V {y + pole}" stroke="#6b4a2a" stroke-width="8" stroke-linecap="round"/>'
            f'<path d="M{x - r} {y} Q {x - r} {y - r*0.8} {x} {y - r*0.8} Q {x + r} {y - r*0.8} {x + r} {y} Z" fill="{F(color)}"/>' + scal +
            f'<circle cx="{x}" cy="{y - r*0.8 - 8}" r="9" fill="#f2b134"/>')

STARS = [(80, 60), (220, 140), (330, 50), (480, 110), (610, 40), (700, 160), (820, 70), (1150, 230), (560, 200), (150, 250), (1100, 40), (980, 120)]

# 1. In the dyer's yard at night, the jackal climbs out of the indigo pot, dripping blue
s = Scene(sky=NIGHT)
s.add(stars(STARS), moon(1040, 120, 56))
s.add(house(140, 470, 220, 190), house(390, 470, 180, 150, '#34416a', '#252d4c', False), house(1090, 480, 200, 170))
s.add(f'<path d="M0 470 H 1200 V 800 H 0 Z" fill="{F("#7d6a55", "vert")}"/>')
s.add(cloth_line(640, 1150, 300))
s.add(f'<ellipse cx="330" cy="690" rx="70" ry="16" fill="#3b78d8" opacity=".7"/><ellipse cx="420" cy="720" rx="44" ry="10" fill="#3b78d8" opacity=".6"/>')
# the jackal is drawn first, then the pot front covers his legs
s.add(sitter(520, 560, .95, **BLUE))
s.add(pot(520, 700, 320, 230))
s.add(''.join(f'<ellipse cx="{px}" cy="466" rx="30" ry="17" fill="{F("#3b78d8")}"/>' + ''.join(f'<path d="M{px+t} 456 v 12" stroke="#244f9e" stroke-width="3" stroke-linecap="round"/>' for t in (-9, 0, 9)) for px in (478, 562)))
s.add(pot(180, 720, 170, 130, '#a85a34', '#c23b4a'), pot(860, 730, 190, 140, '#b5653a', '#e0a92c'))
s.add(drips(520, 470, 5, 70, '#3b78d8'))
s.save(SLUG, 'blue-jackal-climbing-out-of-indigo-dye-pot-at-night', "A jackal dripping with bright blue dye climbing out of a big clay pot in a dyer's yard at night")

# 2. King Fierce-Howl on his rock, with his new helpers
s = Scene(sky='#bfe3f5')
s.add(sun(1080, 100, 50), cloud(120, 110, .8), cloud(560, 80, .6))
s.add(f'<path d="M0 470 Q 220 380 460 440 T 900 410 T 1200 430 V 800 H 0 Z" fill="{F("#8fbf63", "vert")}"/>'
      f'<path d="M0 540 Q 300 490 600 530 T 1200 520 V 800 H 0 Z" fill="{F("#a6cf75", "vert")}"/>')
s.add(pine(80, 560, .8), pine(1140, 560, .75, '#356e33'))
s.add(elephant(1010, 720, .62, color='#7d7a88', flip=True))
s.add(boulder(560, 560, 380, 190, '#a39a90'))
s.add(sitter(560, 400, .78, **BLUE))
s.add(g(monkey(0, 0, .72, pose='up'), 712, 470))
s.add(f'<g transform="rotate(-24 662 314)">' + umbrella(662, 104, 110, 210) + '</g>')
s.add(lion(250, 760, .72))
s.add(tiger(760, 770, .72))
s.add(f'<g fill="#f2b134">' + ''.join(f'<path d="M{x} {y} l 6 14 l 15 2 l -11 10 l 3 15 l -13 -8 l -13 8 l 3 -15 l -11 -10 l 15 -2 Z"/>' for x, y in ((470, 140), (650, 120))) + '</g>')
s.save(SLUG, 'blue-jackal-king-on-rock-with-lion-tiger-elephant-monkey', 'The blue jackal sitting proudly on a big rock while a lion, a tiger and an elephant stand nearby and a monkey holds a red umbrella over his head')

# 3. Home again: the jackal family sings together under the moon
s = Scene(sky=NIGHT)
s.add(stars(STARS), moon(980, 150, 80))
s.add(f'<path d="M0 560 Q 300 420 640 470 T 1200 520 V 800 H 0 Z" fill="{F("#3f6b4a", "vert")}"/>'
      f'<path d="M0 640 Q 400 580 800 620 T 1200 610 V 800 H 0 Z" fill="{F("#4f7d55", "vert")}"/>')
s.add(bush(100, 660, .9, '#2f5e3a'), bush(1110, 650, .8, '#2f5e3a'))
def howler(x, base, sc, look, **kw):
    """A sitting jackal with the head tilted up toward the moon, singing."""
    inner = sitter(0, 0, 1, closed=True, **kw) + '<ellipse cx="0" cy="-160" rx="13" ry="16" fill="#5a2a2a"/><ellipse cx="0" cy="-154" rx="7" ry="6" fill="#e56b7d"/>'
    return g(f'<g transform="rotate({look} 0 -100)">{inner}</g>', x, base, sc)
s.add(howler(300, 700, .78, -18, **OLD))
s.add(howler(520, 690, .9, -10, **JACKAL))
s.add(howler(720, 700, .62, 10, color='#c09a6c', chest='#f2e4cc', ears='pointy', snout=True))
s.add(howler(880, 712, .55, 18, color='#a8845a', chest='#ead8bc', ears='pointy', snout=True))
notes = ''.join(f'<g transform="translate({x},{y})"><ellipse cx="0" cy="0" rx="11" ry="8" fill="#fff8d6"/><path d="M10 0 V -34 q 10 4 16 14" stroke="#fff8d6" stroke-width="4" fill="none"/></g>' for x, y in ((440, 300), (610, 250), (760, 320), (360, 230)))
s.add(notes)
s.save(SLUG, 'jackal-family-howling-together-under-moon-on-hill', 'Four gray-brown jackals sitting together on a grassy hill under a big moon and stars, singing their evening song')
print('ok')
