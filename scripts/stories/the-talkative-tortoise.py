import sys; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import tortoise, face, bush
SLUG = 'the-talkative-tortoise'
TORT = dict(shell='#8bc34a', skin='#c5e1a5', rim='#558b2f')
GRAY = dict(body='#9e8f80', head='#7a6b5e', wing='#6d5f52')        # Gray Duck
WHITE = dict(body='#f4f1ea', head='#e9e4d8', wing='#d6cfc0')       # White Duck
BILL, STICK, HAY = '#f29a2e', '#8d5a2b', '#e8c25a'

def duck(x, base, s=1, body='#9e8f80', head='#7a6b5e', wing='#6d5f52', fly=False, flip=False, happy=False, talk=False):
    """Our own friendly wild duck seen from the side, facing right. fly=True spreads the wings. Bill tip is at about (118, -116)."""
    feet = '' if fly else (f'<path d="M-6 -24 V 0 M18 -24 V 0" stroke="{BILL}" stroke-width="7" stroke-linecap="round"/>'
                           f'<path d="M-6 0 L 12 0 M18 0 L 36 0" stroke="{BILL}" stroke-width="9" stroke-linecap="round"/>')
    back_wing = f'<path d="M-10 -78 Q -60 -200 10 -230 Q 30 -160 34 -80 Z" fill="{F(_mix(wing, -.15))}"/>' if fly else ''
    front_wing = (f'<path d="M-20 -70 Q -30 -190 60 -210 Q 50 -130 30 -64 Z" fill="{F(wing)}"/>'
                  f'<path d="M-4 -150 Q 20 -170 46 -186 M-10 -120 Q 16 -140 40 -150" stroke="{_mix(wing, .3)}" stroke-width="4" fill="none" stroke-linecap="round"/>') if fly else (
                  f'<path d="M-52 -72 Q 0 -100 40 -70 Q 0 -38 -60 -52 Z" fill="{F(wing)}"/>'
                  f'<path d="M-40 -62 Q -10 -70 20 -64" stroke="{_mix(wing, .3)}" stroke-width="4" fill="none" stroke-linecap="round"/>')
    bill = (f'<path d="M80 -124 Q 112 -128 122 -118 L 82 -112 Z" fill="{F(BILL)}"/><path d="M82 -110 L 116 -108 Q 104 -96 80 -102 Z" fill="{F(_mix(BILL, -.1))}"/>' if talk
            else f'<path d="M80 -126 Q 116 -130 124 -116 Q 116 -104 80 -106 Z" fill="{F(BILL)}"/><path d="M84 -116 H 118" stroke="{_mix(BILL, -.35)}" stroke-width="2.5"/>')
    eye = (f'<path d="M50 -130 Q 60 -122 70 -130" stroke="{INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>' if happy else
           f'<circle cx="62" cy="-128" r="8" fill="{INK}"/><circle cx="65" cy="-131" r="3" fill="#fff"/>')
    inner = ((shadow(0, 2, 70) if not fly else '') + feet + back_wing +
             f'<path d="M-60 -70 L -104 -92 L -92 -60 Z" fill="{F(body)}"/>'
             f'<ellipse cx="0" cy="-60" rx="74" ry="42" fill="{F(body)}"/>'
             f'<path d="M34 -80 Q 40 -112 50 -124 L 70 -100 Q 64 -84 58 -64 Z" fill="{F(body)}"/>'
             f'<circle cx="58" cy="-122" r="30" fill="{F(head)}"/>' + bill + eye +
             f'<circle cx="54" cy="-108" r="7" fill="#f28b8b" opacity=".5" filter="url(#blush)"/>'
             f'<path d="M36 -138 Q 52 -152 70 -146" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".3"/>' + front_wing)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)

def hanging_tortoise(x, y, s=1, legs_out=False):
    """The tortoise seen from the front, biting the middle of the stick. x, y = the stick at its mouth."""
    pat = (f'<path d="M-30 90 L 0 76 L 30 90 L 26 126 L -26 126 Z M-30 90 L -66 80 M30 90 L 66 80 M-26 126 L -54 150 M26 126 L 54 150" stroke="{TORT["rim"]}" stroke-width="5" fill="none" stroke-linejoin="round"/>')
    sp = 30 if legs_out else 10
    legs = ''.join(f'<g transform="rotate({sx*sp} {sx*60} 140)"><rect x="{sx*60-15}" y="130" width="30" height="62" rx="15" fill="{F(_mix(TORT["skin"], -.1), "cyl")}"/></g>' for sx in (-1, 1))
    legs += ''.join(f'<g transform="rotate({sx*sp*1.6} {sx*70} 90)"><rect x="{sx*70-14}" y="84" width="28" height="56" rx="14" fill="{F(TORT["skin"], "cyl")}"/></g>' for sx in (-1, 1))
    inner = (legs + f'<rect x="-16" y="16" width="32" height="50" rx="14" fill="{F(TORT["skin"], "cyl")}"/>'
             f'<ellipse cx="0" cy="112" rx="94" ry="66" fill="{F(TORT["shell"])}"/>' + pat +
             f'<ellipse cx="0" cy="112" rx="94" ry="66" fill="none" stroke="{TORT["rim"]}" stroke-width="10"/>'
             + face(0, -14, 40, TORT['skin'], None, 'none', inner_ear=TORT['skin']))
    return g(inner, x, y, s)

def stick(x1, y1, x2, y2):
    return f'<path d="M{x1} {y1} L {x2} {y2}" stroke="{STICK}" stroke-width="12" stroke-linecap="round"/><path d="M{(x1+x2)/2-60} {(y1+y2)/2-4} l -14 -12" stroke="{STICK}" stroke-width="6" stroke-linecap="round"/>'

def reeds(x, base, s=1):
    return g(''.join(f'<path d="M{dx} 0 Q {dx+6} -60 {dx+r} -120" stroke="#5b8a2e" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="{dx+r-7}" y="-150" width="14" height="40" rx="7" fill="{F("#8d5a2b", "cyl")}"/>' for dx, r in ((0, -8), (24, 10), (46, 2))), x, base, s)

def haystack(x, base, s=1):
    lines = ''.join(f'<path d="M{dx} {-dy} q 10 -22 22 -30" stroke="#b88a2a" stroke-width="4" fill="none" stroke-linecap="round"/>' for dx, dy in ((-120, 30), (-70, 90), (-10, 140), (60, 100), (110, 40), (-40, 40), (30, 50), (0, 200)))
    return g(shadow(0, 0, 190, 24, .22) + f'<path d="M-180 0 Q -170 -240 0 -250 Q 170 -240 180 0 Z" fill="{F(HAY)}"/>' + lines, x, base, s)

def house(x, base, w=150, h=110, wall='#f3d9b1', roof='#c0504d'):
    return (f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" fill="{F(wall, "vert")}"/><path d="M{x-14} {base-h+4} L {x+w/2} {base-h-70} L {x+w+14} {base-h+4} Z" fill="{F(roof)}"/>'
            f'<rect x="{x+w*0.4}" y="{base-56}" width="{w*0.22}" height="56" rx="6" fill="#8d5a2b"/><rect x="{x+14}" y="{base-h+24}" width="30" height="30" rx="4" fill="#bfe3f5"/>')

def talk_marks(x, y):
    """A small speech bubble with dots: the tortoise is chatting. x, y = the bubble's tail tip."""
    return (f'<path d="M{x} {y} L {x+30} {y-46} L {x+56} {y-40} Z" fill="#ffffff"/><ellipse cx="{x+70}" cy="{y-80}" rx="70" ry="46" fill="#ffffff"/>'
            + ''.join(f'<circle cx="{x+70+dx}" cy="{y-80}" r="9" fill="#5a6b9a"/>' for dx in (-28, 0, 28)))

# 1. The tortoise chatting at the pond with Gray Duck and White Duck, a stick on the grass
s = Scene(sky='#cfe9f7')
s.add(sun(1070, 110, 50), cloud(160, 110, .9), cloud(640, 70, .7))
s.add('<path d="M0 430 Q 250 330 520 410 Q 800 300 1200 400 V 800 H 0 Z" fill="%s"/>' % F('#b7dc8a', 'vert'))
s.add(ground('#a8d47a', 520))
s.add(f'<ellipse cx="300" cy="660" rx="300" ry="90" fill="{F("#4fa3d9", "vert")}"/><ellipse cx="300" cy="652" rx="280" ry="76" fill="{F("#6cbbe6", "vert")}"/>')
s.add(''.join(f'<ellipse cx="{px}" cy="{py}" rx="34" ry="12" fill="#5f9e45"/><path d="M{px} {py} l 30 -6" stroke="#6cbbe6" stroke-width="5"/>' for px, py in ((170, 640), (380, 690), (470, 630))))
s.add(reeds(40, 640, 1), bush(1080, 560, .8))
s.add(stick(700, 742, 1010, 726))
s.add(tortoise(560, 690, 1.2, **TORT), talk_marks(730, 500))
s.add(duck(870, 630, 1.0, **GRAY), duck(1090, 700, 1.0, flip=True, happy=True, **WHITE))
s.save(SLUG, 'talking-tortoise-by-pond-with-two-wild-ducks-and-stick',
       'A chatty green tortoise by a blue pond talking to two wild ducks, one gray and one white, with a long stick lying in the grass')

# 2. Up in the sky: the ducks carry the tortoise on the stick over a village, children point up
s = Scene(sky='#bfe3f5')
s.add(cloud(80, 120, 1.0), cloud(980, 80, .8), cloud(560, 330, .6))
s.add('<path d="M0 600 Q 300 540 600 590 T 1200 570 V 800 H 0 Z" fill="%s"/>' % F('#a8d47a', 'vert'))
s.add(house(70, 700, 150, 110), house(300, 720, 130, 100, '#f7e4c6', '#d98c3a'), house(930, 700, 160, 110, '#efe0c8', '#7a8fbf'))
s.add(haystack(700, 640, .35), haystack(800, 650, .3))
s.add(tree(1150, 640, .45, ('#7cb342', '#9ccc65', '#689f38')))
s.add(kid(560, 780, .48, shirt='#e8742c', arm_up=True), kid(660, 790, .48, skin='#c68c63', hair='#2e221a', shirt='#3d6fb8', pants='#5b4a7a', pony=False, arm_up=True))
s.add(duck(270, 350, 1.05, fly=True, **GRAY), duck(934, 350, 1.05, fly=True, flip=True, **WHITE))
s.add(hanging_tortoise(602, 222, .95))
s.add(stick(392, 228, 812, 228))
s.save(SLUG, 'two-ducks-carrying-tortoise-on-stick-over-village-children-pointing',
       'Two wild ducks flying high with a stick in their bills while the tortoise holds the middle in his mouth, and two children below point up at them')

# 3. Flump! The tortoise lands in a soft haystack, the ducks fly down to help
s = Scene(sky='#cfe9f7')
s.add(sun(1110, 90, 45), cloud(560, 90, .8))
s.add('<path d="M0 470 Q 400 400 800 460 T 1200 440 V 800 H 0 Z" fill="%s"/>' % F('#c5e1a5', 'vert'))
s.add(ground('#b8d97c', 560))
s.add(haystack(1060, 600, .55), haystack(140, 590, .5))
s.add(haystack(560, 760, 1.25))
s.add(tortoise(500, 470, 1.0, **TORT))
s.add(''.join(f'<path d="M{px} {py} l 22 -10" stroke="#b88a2a" stroke-width="5" stroke-linecap="round"/>' for px, py in ((440, 380), (520, 360), (580, 400), (470, 420))))
s.add(''.join(f'<path d="M{px} {py} l {dx} {dy}" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>' for px, py, dx, dy in ((330, 330, -40, -30), (320, 400, -50, 0), (720, 330, 40, -30), (730, 400, 50, 0))))
s.add(duck(250, 300, .9, fly=True, **GRAY), duck(940, 330, .9, fly=True, flip=True, happy=True, **WHITE))
s.save(SLUG, 'tortoise-lands-safely-in-soft-haystack-ducks-flying-down',
       'The tortoise sitting safe and smiling on top of a big soft haystack with bits of hay on his shell while the two ducks fly down to check on him')
print('ok')
