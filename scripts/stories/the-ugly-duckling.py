import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import sitter, bush
SLUG = 'the-ugly-duckling'
MOTHER = dict(body='#c9a27e', wing='#8d6b4e', beak='#f08a24')
CHICK = dict(body='#ffd84d', wing='#f2b134', beak='#f08a24')
GRAY = '#8f939c'          # the ugly duckling, same gray in every picture
GRAY_WING = '#71757e'
WATER = '#5aa6d6'

def _eye(x, y, r=7):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/><circle cx="{x+r*0.35:.1f}" cy="{y-r*0.4:.1f}" r="{r*0.38:.1f}" fill="#fff"/>'

def _blush(x, y, r=8):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f28b8b" opacity=".5" filter="url(#blush)"/>'

def duck(x, base, s=1, body='#ffd84d', wing='#f2b134', beak='#f08a24', flip=False, swim=False, sad=False, fluffy=False, look_up=False):
    """Our own friendly duck in side view, facing right (flip=True faces left). About 140 px tall at s=1."""
    hx, hy = (44, -112) if look_up else (48, -100)
    fluff = ''
    if fluffy:
        fluff = ''.join(f'<circle cx="{cx}" cy="{cy}" r="13" fill="{F(body)}"/>' for cx, cy in ((-44, -74), (-20, -82), (4, -82)))
        fluff += f'<path d="M{hx-26} {hy-26} q 6 -18 14 -4 q 6 -16 12 2" fill="{F(body)}"/>'
    feet = '' if swim else (f'<path d="M-14 -8 l -6 8 h 22 Z M 14 -8 l -6 8 h 22 Z" fill="{F(beak)}"/>')
    tail = f'<path d="M-50 -52 Q -86 -80 -78 -42 Z" fill="{F(body)}"/>'
    mouth = (f'<path d="M{hx+12} {hy+10} q 6 -4 12 0" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>' if sad else '')
    brow = ''
    beak_d = (f'M{hx+22} {hy+2} Q {hx+52} {hy-8} {hx+58} {hy+4} Q {hx+46} {hy+16} {hx+22} {hy+14} Z' if not look_up
              else f'M{hx+20} {hy-2} Q {hx+44} {hy-26} {hx+54} {hy-18} Q {hx+46} {hy+2} {hx+22} {hy+10} Z')
    inner = ((shadow(0, -2, 64) if not swim else '') + feet + tail + fluff +
             f'<ellipse cx="0" cy="-44" rx="64" ry="40" fill="{F(body)}"/>'
             f'<path d="M{hx-16} {hy+20} Q {hx-26} -70 10 -60 L 40 -60 Q {hx+20} {hy+24} {hx+12} {hy+20} Z" fill="{F(body)}"/>'
             f'<circle cx="{hx}" cy="{hy}" r="32" fill="{F(body)}"/>'
             f'<ellipse cx="-8" cy="-44" rx="38" ry="22" fill="{F(wing)}" transform="rotate(-8 -8 -44)"/>'
             f'<path d="M{hx-22} {hy-14} Q {hx-4} {hy-34} {hx+14} {hy-22}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".3"/>'
             f'<path d="{beak_d}" fill="{F(beak)}"/>'
             + _eye(hx + 10, hy - 6, 7) + _blush(hx + 4, hy + 12, 8) + mouth + brow)
    return g(f'<g transform="scale(-1,1)">{inner}</g>' if flip else inner, x, base, s)

def swan(x, base, s=1, flip=False, bow=False):
    """A white swan floating, facing right. base = waterline. About 230 px tall at s=1."""
    neck = ('M52 -40 C 96 -80 40 -130 60 -190 C 70 -220 104 -214 108 -196' if not bow
            else 'M52 -40 C 110 -70 70 -140 100 -150 C 120 -156 132 -138 136 -122')
    hx, hy = (98, -200) if not bow else (124, -132)
    bx = 26
    beak = (f'<path d="M{hx+10} {hy-4} Q {hx+bx+12} {hy+2} {hx+bx+14} {hy+10} Q {hx+18} {hy+14} {hx+8} {hy+10} Z" fill="{F("#f08a24")}"/>'
            f'<circle cx="{hx+10}" cy="{hy+2}" r="7" fill="{INK}"/>')
    inner = (f'<path d="M-100 -30 Q -126 -96 -60 -76 Q -10 -104 40 -70 Q 86 -50 84 -24 Q 40 6 -60 4 Q -104 0 -100 -30 Z" fill="{F("#ffffff")}"/>'
             f'<path d="M-70 -70 Q -20 -104 30 -66 Q -10 -44 -70 -50 Z" fill="{F("#eef1f6")}"/>'
             f'<path d="{neck}" stroke="{_mix("#ffffff", -.12)}" stroke-width="28" fill="none" stroke-linecap="round"/>'
             f'<path d="{neck}" stroke="#ffffff" stroke-width="20" fill="none" stroke-linecap="round"/>'
             f'<circle cx="{hx}" cy="{hy}" r="22" fill="{F("#ffffff")}"/>' + beak + _eye(hx + 2, hy - 6, 5) + _blush(hx - 2, hy + 8, 6))
    return g(f'<g transform="scale(-1,1)">{inner}</g>' if flip else inner, x, base, s)

def flying_swan(x, y, s=1):
    inner = (f'<path d="M-30 -6 Q -40 -110 -110 -130 Q -60 -60 -50 -4 Z" fill="{F("#f3f5f9")}"/>'
             f'<ellipse cx="0" cy="0" rx="70" ry="24" fill="{F("#ffffff")}"/>'
             f'<path d="M50 -6 Q 100 -14 140 -16" stroke="#ffffff" stroke-width="16" fill="none" stroke-linecap="round"/>'
             f'<circle cx="146" cy="-18" r="13" fill="#ffffff"/><path d="M156 -22 L 178 -16 L 156 -10 Z" fill="#f08a24"/>'
             f'<path d="M10 -6 Q 0 -100 60 -140 Q 50 -60 40 -2 Z" fill="{F("#ffffff")}"/>'
             f'<path d="M-70 0 L -96 -8 L -92 10 Z" fill="#ffffff"/>')
    return g(inner, x, y, s)

def water(y, color=WATER, h=800):
    return (f'<rect x="0" y="{y}" width="1200" height="{h-y}" fill="{F(color, "vert")}"/>'
            + ''.join(f'<path d="M{x} {yy} q 20 -8 40 0 q 20 8 40 0" stroke="#ffffff" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/>'
                      for x, yy in ((80, y+60), (300, y+140), (560, y+90), (840, y+170), (1020, y+70), (180, y+220), (700, y+230), (960, y+260))))

def ripple(x, y, w=90):
    return f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{w*0.14:.0f}" fill="none" stroke="#ffffff" stroke-width="4" opacity=".6"/>'

def reeds(x, base, s=1, color='#5f8f3a', n=5):
    out = ''
    for i in range(n):
        dx = (i - n / 2) * 18
        h = 150 + (i * 37) % 70
        out += f'<path d="M{dx} 0 Q {dx + (i % 2 * 2 - 1) * 14} {-h/2} {dx + (i % 3 - 1) * 10} {-h}" stroke="{color}" stroke-width="8" fill="none" stroke-linecap="round"/>'
        if i % 2 == 0:
            out += f'<rect x="{dx + (i % 3 - 1) * 10 - 7}" y="{-h - 6}" width="14" height="44" rx="7" fill="{F("#7a4a2a", "cyl")}"/>'
    return g(out, x, base, s)

def big_leaf(x, base, s=1, r=0, color='#4f9a3e'):
    return g(f'<path d="M0 0 C -90 -40 -110 -170 0 -230 C 110 -170 90 -40 0 0 Z" fill="{F(color)}"/><path d="M0 -10 V -210" stroke="{_mix(color, -.25)}" stroke-width="6"/>'
             + ''.join(f'<path d="M0 {-60 - i*40} L {sx*50} {-100 - i*40}" stroke="{_mix(color, -.25)}" stroke-width="4"/>' for i in range(3) for sx in (-1, 1)), x, base, s, r)

def egg_shell_halves(x, base, s=1):
    bottom = f'<path d="M-62 -60 L -46 -76 L -30 -60 L -12 -78 L 6 -60 L 24 -78 L 40 -60 L 58 -76 L 62 -60 Q 64 0 0 0 Q -64 0 -62 -60 Z" fill="{F("#f4efe2")}"/>'
    top = f'<path d="M-40 -170 Q 0 -230 50 -176 L 40 -160 L 24 -172 L 8 -156 L -8 -172 L -24 -158 Z" fill="{F("#f4efe2")}"/>'
    return g(bottom, x, base, s), g(top, x + 10, base - 40, s, -20)

# 1. Summer nest by the pond: the big last egg hatches into a large gray duckling
s = Scene(sky='#bfe3f5')
s.add(sun(1080, 100, 50), cloud(160, 110, .9), cloud(620, 80, .7))
s.add(f'<path d="M0 360 Q 300 330 600 360 T 1200 350 V 800 H 0 Z" fill="{F("#86c45e", "vert")}"/>')
s.add(f'<ellipse cx="1040" cy="470" rx="260" ry="60" fill="{F(WATER, "vert")}"/>')
s.add(reeds(860, 470, .9), reeds(1180, 480, .8))
s.add(big_leaf(140, 640, 1.3, -25), big_leaf(300, 600, 1.05, 10, '#5aa548'), big_leaf(940, 660, 1.2, 20, '#5aa548'), big_leaf(1100, 700, 1.1, 30))
s.add(f'<ellipse cx="560" cy="690" rx="330" ry="70" fill="{F("#b48a52", "vert")}"/><ellipse cx="560" cy="676" rx="280" ry="46" fill="{F("#d6b071", "vert")}"/>')
s.add(duck(400, 680, 1.9, **MOTHER, flip=False))
bot, top = egg_shell_halves(720, 700, 1.0)
s.add(bot, top)
s.add(duck(720, 640, 1.05, body=GRAY, wing=GRAY_WING, beak='#c98a4b', fluffy=True, flip=True))
s.add(duck(560, 740, .7, **CHICK), duck(250, 760, .7, **CHICK, flip=True), duck(860, 760, .66, **CHICK, flip=True), duck(470, 780, .62, **CHICK))
s.save(SLUG, 'mother-duck-and-yellow-ducklings-with-big-gray-duckling-hatching',
       'A brown mother duck in her nest under big green leaves looks at a big fluffy gray duckling climbing out of a large egg while four small yellow ducklings play nearby')

# 2. The cottage: the cat and the hen tell the duckling to purr or lay eggs
s = Scene(sky='#e9d6b8')
s.add(f'<rect x="0" y="0" width="1200" height="560" fill="{F("#d9bf98", "vert")}"/>')
s.add(''.join(f'<rect x="0" y="{y}" width="1200" height="6" fill="#c2a47a" opacity=".6"/>' for y in (120, 260, 400)))
s.add(window(800, 110, 260, 220, '#8d5a2b', '#9fb8d6'))
s.add(''.join(f'<path d="M{x} {y} l -8 22" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".8"/>' for x, y in ((850, 150), (920, 200), (990, 150), (870, 260), (1010, 250), (950, 290), (1030, 180), (840, 220))))
# fireplace
s.add(f'<rect x="80" y="230" width="300" height="330" rx="10" fill="{F("#a9796a", "vert")}"/><rect x="130" y="330" width="200" height="230" rx="80" fill="#3a2a20"/>'
      f'<path d="M180 540 Q 200 450 230 500 Q 250 420 280 520 Q 300 480 290 545 Z" fill="{F("#f2b134")}"/><path d="M205 545 Q 220 490 240 520 Q 258 480 268 545 Z" fill="#e8742c"/>'
      f'<rect x="60" y="220" width="340" height="30" rx="8" fill="{F("#8d5a2b", "vert")}"/>')
s.add(f'<rect x="0" y="560" width="1200" height="240" fill="{F("#b97a45", "vert")}"/>')
s.add(''.join(f'<rect x="{x}" y="560" width="4" height="240" fill="#9a6337" opacity=".6"/>' for x in range(150, 1200, 150)))
s.add(f'<ellipse cx="640" cy="700" rx="300" ry="60" fill="{F("#d7263d", "vert")}"/><ellipse cx="640" cy="700" rx="240" ry="42" fill="{F("#f2b134", "vert")}"/>')
s.add(sitter(380, 720, .95, '#e8742c', '#fff3e6', ears='pointy'))
# the hen: round body, red comb, short legs
hen = (shadow(0, -2, 60) + f'<path d="M-14 -10 V -40 M 14 -10 V -40" stroke="#f2b134" stroke-width="7" stroke-linecap="round"/>'
       f'<path d="M-60 -70 Q -110 -150 -40 -120 Z" fill="{F("#8a3b2a")}"/>'
       f'<ellipse cx="0" cy="-80" rx="66" ry="52" fill="{F("#b5532f")}"/><ellipse cx="-6" cy="-78" rx="36" ry="24" fill="{F("#8a3b2a")}"/>'
       f'<circle cx="44" cy="-140" r="30" fill="{F("#b5532f")}"/><path d="M30 -170 q 6 -20 14 -4 q 8 -18 14 2 q 8 -10 8 6 Z" fill="{F("#d7263d")}"/>'
       f'<path d="M72 -146 L 94 -138 L 72 -130 Z" fill="{F("#f2b134")}"/><ellipse cx="70" cy="-120" rx="7" ry="11" fill="#d7263d"/>' + _eye(54, -148, 6) + _blush(50, -132, 7))
s.add(g(hen, 860, 730, 1.0, 0))
s.add(duck(640, 712, 1.15, body=GRAY, wing=GRAY_WING, beak='#c98a4b', fluffy=True, sad=True))
s.save(SLUG, 'gray-duckling-with-cat-and-hen-in-cozy-cottage',
       'Inside a cozy cottage with a warm fireplace, an orange cat and a red brown hen sit on a rug beside the gray duckling, who looks a little sad')

# 3. Autumn: the gray duckling looks up at white swans flying away over the lake
s = Scene(sky='#f2b98a')
s.add(f'<circle cx="980" cy="420" r="90" fill="{F("#ffd34d")}" opacity=".85"/>')
s.add(f'<path d="M0 420 Q 300 380 600 410 T 1200 400 V 460 H 0 Z" fill="{F("#c96f3a", "vert")}"/>')
s.add(tree(150, 450, .9, ('#e8742c', '#f2b134', '#d7263d')), tree(1110, 450, .75, ('#d7263d', '#e8742c', '#f2b134')))
s.add(water(450, '#5d8fb8'))
s.add(flying_swan(350, 170, .9), flying_swan(560, 110, .8), flying_swan(760, 190, .85))
s.add(reeds(90, 640, 1.1, '#9a8a3a', 6), reeds(1120, 660, 1.0, '#9a8a3a', 5))
s.add(ripple(600, 640, 110), duck(600, 640, 1.4, body=GRAY, wing=GRAY_WING, beak='#c98a4b', fluffy=True, swim=True, look_up=True))
s.add(''.join(leaf(x, y, .7, r, c) for x, y, r, c in ((300, 520, 30, '#e8742c'), (840, 600, -20, '#f2b134'), (1000, 540, 60, '#d7263d'), (420, 720, -40, '#f2b134'))))
s.save(SLUG, 'gray-duckling-watching-white-swans-fly-south-autumn-lake',
       'At sunset on an autumn lake the fluffy gray duckling floats among the reeds and looks up at three beautiful white swans flying far away')

# 4. Spring: he sees his reflection and he is a swan; children by the garden cheer
s = Scene(sky='#cfe9f7')
s.add(cloud(120, 100, .8), cloud(760, 70, .7))
s.add(f'<path d="M0 380 Q 300 350 600 380 T 1200 370 V 440 H 0 Z" fill="{F("#86c45e", "vert")}"/>')
blossom = tree(1080, 420, .8, ('#ffffff', '#fbe3ee', '#ffffff'))
s.add(blossom, tree(140, 420, .7, ('#fbe3ee', '#ffffff', '#fbe3ee')))
s.add(kid(300, 430, .55, skin='#e9b893', hair='#5a3520', shirt='#e8742c', pants='#3d5a80', pony=False, arm_up=True),
      kid(400, 430, .55, skin='#a86b4a', hair='#2b1a12', shirt='#8e6bbf', pants='#3b3550', pony=True, arm_up=True))
s.add(water(430, '#6fb7e0'))
# the reflection: a faded upside down copy under the new swan
s.add(f'<g opacity=".35">{g(swan(0, 0, 1.15, bow=True), 640, 650, 1)}</g>'.replace('translate(640,650) rotate(0) scale(1)', 'translate(640,650) scale(1,-1)'))
s.add(swan(640, 650, 1.15, bow=True))
s.add(ripple(640, 652, 140))
s.add(swan(960, 485, .65, flip=True), swan(150, 600, .8, flip=False), swan(1030, 700, .85, flip=True))
s.add(''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="#e8c27a"/>' for x, y in ((520, 560), (560, 590), (760, 575), (700, 545))))
s.save(SLUG, 'young-white-swan-sees-reflection-with-swans-spring-lake',
       'In spring the grown up duckling bends his long neck to the lake and sees a beautiful white swan in the water, while other swans swim near and two children wave from the garden')
print('ok')
