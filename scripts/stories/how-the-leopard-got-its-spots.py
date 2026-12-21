import sys, math, random; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import walker, sitter, bush, boulder
SLUG = 'how-the-leopard-got-its-spots'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
SANDY = '#e3b45a'; CREAM = '#fbeccb'     # the Leopard (same in every picture)
GIR, PATCH = '#f0c766', '#a65f2a'
PLAINZ = '#dcb877'                        # Zebra before her stripes
BAB, BABF = '#8a7a4c', '#c9a98a'          # Baviaan the baboon
SPOT = '#4a2f1b'


def eye(x, y, r=9):
    return f'<ellipse cx="{x}" cy="{y}" rx="{r*0.8:.1f}" ry="{r}" fill="{INK}"/><circle cx="{x+r*0.3:.1f}" cy="{y-r*0.4:.1f}" r="{r*0.35:.1f}" fill="#fff"/>'


def blush(x, y, r=10):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f28b8b" opacity=".5" filter="url(#blush)"/>'


def rosette(x, y, r=13, a=0):
    """One spot: five fingertip marks in a ring."""
    return ''.join(f'<circle cx="{x + r*math.cos(a + k*2*math.pi/5):.1f}" cy="{y + r*math.sin(a + k*2*math.pi/5):.1f}" r="{r*0.42:.1f}" fill="{SPOT}"/>' for k in range(5))


def leopard(x, base, s=1, spots=0, low=0, flip=False):
    """Side view Leopard, head turned to the viewer. spots: 0 none, 1 all over, .5 only the back half."""
    lift = low * 70
    inner = walker(0, 0, 1, SANDY, CREAM, ears='round', eye='#6b8e23', low=low, snout=False)
    pts = [(-86, -128), (-54, -155), (-50, -112), (-18, -165), (-14, -127), (22, -160), (26, -122)]
    if spots:
        pts = [p for p in pts if spots == 1 or p[0] < 10]
        inner += ''.join(rosette(px, py + lift, 11.5, i * .3) for i, (px, py) in enumerate(pts))
        inner += ''.join(f'<circle cx="{px}" cy="{py + lift*k}" r="7" fill="{SPOT}"/>' for px, py, k in ((-132, -134, 1), (-162, -148, 1), (-178, -176, .7)))
        if not low: inner += ''.join(f'<circle cx="{px}" cy="{py}" r="5.5" fill="{SPOT}"/>' for px, py in ((-82, -74), (-74, -52), (-82, -32), *(((54, -74), (62, -52), (54, -32)) if spots == 1 else ())))
        if spots == 1: inner += ''.join(f'<circle cx="{104+px}" cy="{-196+lift+py}" r="{r}" fill="{SPOT}"/>' for px, py, r in ((-14, -38, 4), (0, -42, 4), (14, -38, 4), (-7, -29, 3.5), (7, -29, 3.5), (-40, 4, 3.5), (40, 4, 3.5)))
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


_N = [0]
def clip(shapes, pattern):
    _N[0] += 1
    return f'<clipPath id="cp{_N[0]}">{shapes}</clipPath><g clip-path="url(#cp{_N[0]})">{pattern}</g>'


def zebra(x, base, s=1, stripes=True, flip=False):
    c = '#fbf7ef' if stripes else PLAINZ
    dk = _mix(c, -.14); st = '#3a3038'; mane = st if stripes else '#a8803f'
    body = '<ellipse cx="0" cy="-200" rx="118" ry="62"/>'
    neck = '<path d="M36 -240 Q 100 -290 122 -352 L 186 -330 Q 166 -240 112 -186 Q 76 -178 36 -240 Z"/>'
    def leg(lx, col, bars=True):
        out = f'<rect x="{lx-13}" y="-170" width="26" height="160" rx="12" fill="{F(col, "cyl")}"/><rect x="{lx-15}" y="-20" width="30" height="18" rx="5" fill="{INK}"/>'
        if stripes: out += ''.join(f'<path d="M{lx-12} {yy} Q {lx} {yy+7} {lx+12} {yy}" stroke="{st}" stroke-width="8" fill="none"/>' for yy in (-130, -104, -78, -52))
        return out
    pat = ('', '')
    if stripes:
        pat = (clip(body, ''.join(f'<path d="M{xx} -270 Q {xx-18} -200 {xx+6} -130" stroke="{st}" stroke-width="13" fill="none"/>' for xx in range(-104, 120, 30))),
               clip(neck, ''.join(f'<path d="M{60+k*17} {-216-k*27} Q {104+k*13} {-222-k*24} {136+k*12} {-172-k*32}" stroke="{st}" stroke-width="11" fill="none"/>' for k in range(-1, 6))))
    head = g(f'<path d="M-30 -24 L -34 -66 L -10 -32 Z" fill="{F(c)}"/><path d="M-8 -30 L -4 -70 L 14 -30 Z" fill="{F(c)}"/>'
             f'<ellipse cx="4" cy="0" rx="60" ry="35" fill="{F(c)}"/>'
             + (''.join(f'<path d="M{a} -30 Q {a+8} -14 {a} 2" stroke="{st}" stroke-width="7" fill="none" stroke-linecap="round"/>' for a in (-34, -16)) if stripes else '')
             + f'<ellipse cx="50" cy="6" rx="24" ry="24" fill="{F("#7a6a66" if stripes else "#b98f55")}"/>'
             + eye(8, -8) + f'<ellipse cx="60" cy="0" rx="4" ry="5" fill="{INK}"/><path d="M40 18 Q 52 26 62 16" stroke="{INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>' + blush(18, 13, 9), 172, -358, 1, 22)
    inner = (shadow(0, -2, 140) + f'<path d="M-112 -214 Q -150 -190 -142 -120" stroke="{mane}" stroke-width="13" fill="none" stroke-linecap="round"/>'
             + leg(-74, dk) + leg(66, dk) + f'<path d="M44 -248 Q 92 -300 118 -372" stroke="{mane}" stroke-width="24" fill="none" stroke-linecap="round" stroke-dasharray="1 0"/>'
             + f'<g fill="{F(c)}">{body}</g>' + pat[0] + f'<g fill="{F(c)}">{neck}</g>' + pat[1] + leg(-50, c) + leg(88, c) + head)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


def giraffe(x, base, s=1, patches=True, flip=False):
    c = GIR; dk = _mix(c, -.15)
    body = '<path d="M-116 -300 Q -110 -350 -30 -356 Q 60 -384 104 -350 Q 130 -300 96 -262 Q 0 -226 -90 -250 Q -120 -264 -116 -300 Z"/>'
    neck = '<path d="M40 -350 Q 100 -480 122 -640 L 174 -634 Q 166 -460 112 -300 Z"/>'
    def leg(lx, col):
        out = f'<rect x="{lx-13}" y="-280" width="26" height="272" rx="12" fill="{F(col, "cyl")}"/><rect x="{lx-15}" y="-20" width="30" height="18" rx="5" fill="{INK}"/>'
        if patches: out += ''.join(f'<rect x="{lx-8+(i%2)*4}" y="{yy}" width="13" height="20" rx="6" fill="{PATCH}"/>' for i, yy in enumerate((-214, -184, -154)))
        return out
    pat = ''
    if patches:
        def blob(px, py, r, a): return f'<path d="M{-r} {-r*.4:.0f} L {-r*.2:.0f} {-r} L {r*.9:.0f} {-r*.6:.0f} L {r} {r*.5:.0f} L {r*.1:.0f} {r} L {-r*.9:.0f} {r*.6:.0f} Z" fill="{PATCH}" stroke="{PATCH}" stroke-width="7" stroke-linejoin="round" transform="translate({px},{py}) rotate({a})"/>'
        pat = clip(body, ''.join(blob(px, py, 17, i*37) for i, (px, py) in enumerate(((-88, -312), (-84, -268), (-44, -330), (-42, -284), (0, -340), (2, -294), (0, -250), (44, -350), (46, -304), (48, -262), (90, -330), (90, -286)))))
        pat += clip(neck, ''.join(blob(px, py, 13, i*41) for i, (px, py) in enumerate(((82, -372), (116, -372), (98, -410), (132, -414), (112, -450), (142, -456), (122, -492), (150, -500), (128, -534), (156, -542), (134, -576), (160, -584), (138, -614)))))
    head = g(f'<path d="M-14 -24 L -18 -62 M8 -26 L 8 -64" stroke="{dk}" stroke-width="9" stroke-linecap="round"/><circle cx="-18" cy="-64" r="8" fill="{SPOT}"/><circle cx="8" cy="-66" r="8" fill="{SPOT}"/>'
             f'<ellipse cx="-42" cy="-18" rx="24" ry="11" fill="{F(dk)}" transform="rotate(18 -42 -18)"/>'
             f'<ellipse cx="6" cy="0" rx="50" ry="31" fill="{F(c)}"/><ellipse cx="46" cy="10" rx="24" ry="20" fill="{F(_mix(c, .45))}"/>'
             + eye(6, -8) + f'<ellipse cx="56" cy="5" rx="3.5" ry="4.5" fill="{INK}"/><path d="M36 20 Q 48 28 58 19" stroke="{INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>' + blush(16, 12, 8), 158, -644, 1, 14)
    inner = (shadow(0, -2, 130) + f'<path d="M-112 -306 Q -146 -270 -138 -210" stroke="{dk}" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="-138" cy="-200" rx="9" ry="17" fill="{SPOT}"/>'
             + leg(-70, dk) + leg(58, dk) + f'<path d="M44 -366 Q 98 -490 116 -636" stroke="#b9772f" stroke-width="13" fill="none" stroke-linecap="round"/>'
             + f'<g fill="{F(c, "cyl")}">{neck}</g><g fill="{F(c)}">{body}</g>' + pat + leg(-94, c) + leg(84, c) + head)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


def baboon(x, base, s=1, wink=False, left=(-96, -86), right=(96, -86), fingers=False, flip=False):
    """Baviaan, our own wise old baboon, sitting. left/right = hand positions."""
    dk = _mix(BAB, -.2)
    def arm(side, p):
        sx = 58 * side; mx, my = (sx + p[0]) / 2 + 16 * side, (-170 + p[1]) / 2 + 16
        out = f'<path d="M{sx} -176 Q {mx} {my} {p[0]} {p[1]}" stroke="{F(_mix(BAB, -.1), "cyl") if abs(p[0]-sx) > 20 and abs(p[1]+176) > 20 else _mix(BAB, -.1)}" stroke-width="34" fill="none" stroke-linecap="round"/>'
        if fingers and side == 1:
            out += ''.join(f'<path d="M{p[0]} {p[1]} l {40*math.cos(a):.1f} {40*math.sin(a):.1f}" stroke="{BABF}" stroke-width="11" stroke-linecap="round"/><circle cx="{p[0]+42*math.cos(a):.1f}" cy="{p[1]+42*math.sin(a):.1f}" r="7.5" fill="{SPOT}"/>' for a in (-.85, -.42, 0, .42, .85))
        return out + f'<circle cx="{p[0]}" cy="{p[1]}" r="21" fill="{F(BABF)}"/>'
    mc = _mix(BAB, .1)
    tuft = lambda n, ro, ri: 'M' + ' L '.join(f'{(ro if k%2==0 else ri)*math.cos(k*math.pi/n):.0f} {-262 + (ro*1.04 if k%2==0 else ri)*math.sin(k*math.pi/n):.0f}' for k in range(2*n)) + ' Z'
    mane = (f'<path d="{tuft(22, 108, 90)}" fill="{F(mc)}" stroke="{_mix(mc, -.08)}" stroke-width="5" stroke-linejoin="round"/>'
            + ''.join(f'<path d="M{72*math.cos(a):.0f} {-262+72*math.sin(a):.0f} L {92*math.cos(a+.06):.0f} {-262+92*math.sin(a+.06):.0f}" stroke="{_mix(mc, -.22)}" stroke-width="4" stroke-linecap="round"/>' for a in [i*math.pi/11 for i in range(22)]))
    wk = f'<path d="M12 -276 Q 24 -266 36 -276" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round"/>' if wink else eye(24, -276, 11)
    inner = (shadow(0, -2, 110) + f'<path d="M70 -40 Q 150 -30 140 -120 Q 138 -150 156 -160" stroke="{dk}" stroke-width="16" fill="none" stroke-linecap="round"/>'
             f'<ellipse cx="0" cy="-108" rx="82" ry="104" fill="{F(BAB)}"/><ellipse cx="0" cy="-94" rx="48" ry="68" fill="{F(_mix(BAB, .35))}"/>'
             f'<ellipse cx="-52" cy="-20" rx="44" ry="20" fill="{F(BABF)}"/><ellipse cx="52" cy="-20" rx="44" ry="20" fill="{F(BABF)}"/>'
             + mane + f'<circle cx="-70" cy="-274" r="17" fill="{F(BABF)}"/><circle cx="70" cy="-274" r="17" fill="{F(BABF)}"/>'
             f'<circle cx="0" cy="-268" r="62" fill="{F(BAB)}"/><ellipse cx="0" cy="-262" rx="48" ry="40" fill="{F(BABF)}"/>'
             f'<path d="M-46 -296 Q -24 -314 -4 -298 M4 -298 Q 24 -314 46 -296" stroke="{dk}" stroke-width="12" fill="none" stroke-linecap="round"/>'
             + eye(-24, -276, 11) + wk +
             f'<ellipse cx="0" cy="-232" rx="34" ry="36" fill="{F(_mix(BABF, .2))}"/><ellipse cx="0" cy="-248" rx="17" ry="10" fill="{INK}"/>'
             f'<path d="M-18 -220 Q 0 -204 18 -220" stroke="{INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>' + blush(-44, -246, 9) + blush(44, -246, 9)
             + arm(-1, left) + arm(1, right))
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


def bubble(x, y, lines, c, size=34, tip=None, w=None):
    lines = [lines] if isinstance(lines, str) else lines
    w = w or max(len(t) for t in lines) * size * 0.55 + 56
    h = len(lines) * size * 1.2 + 34
    bx, by = max(x-w/2+60, min(x+w/2-60, tip[0])), y+h-20
    return (f'<path d="M{bx-24} {by-14} L {tip[0]} {tip[1]} L {bx+24} {by+14} Z" fill="#fff" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>'
            f'<rect x="{x-w/2:.0f}" y="{y}" width="{w:.0f}" height="{h:.0f}" rx="30" fill="#fff" stroke="{c}" stroke-width="6"/>'
            + ''.join(f'<text x="{x}" y="{y + 18 + size*(0.92 + i*1.2):.0f}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{t}</text>' for i, t in enumerate(lines)))


def grass(x, base, s=1, c='#d9a441', n=9):
    return g(''.join(f'<path d="M{(i-n/2)*9:.0f} 0 Q {(i-n/2)*11:.0f} {-40-(i*17)%34} {(i-n/2)*17:.0f} {-62-(i*29)%44}" stroke="{_mix(c, ((i%3)-1)*.14)}" stroke-width="7" fill="none" stroke-linecap="round"/>' for i in range(n)), x, base, s)


def veldt():
    return (sun(1080, 110, 56) + cloud(170, 110, .6, '#fffdf5') + f'<path d="M0 490 Q 260 420 560 480 T 1200 450 V 800 H 0 Z" fill="{F("#e6bd62", "vert")}"/>' + ground('#f0cd7a', 560, wave=22)
            + ''.join(grass(60 + (i*173) % 1120, 600 + (i*37) % 60, .55) for i in range(9)))


def forest(seed=4):
    """Dark dappled forest: trunks, leaves and little pieces of light."""
    rnd = random.Random(seed)
    out = f'<rect width="1200" height="800" fill="{F("#5d8f63", "vert")}"/>'
    for i in range(9): out += f'<rect x="{20 + i*140 + rnd.randint(-20, 20)}" y="0" width="{26 + i%3*8}" height="600" fill="{_mix("#3f6b4a", rnd.uniform(-.1, .1))}" opacity=".7"/>'
    out += ground('#4d7a4a', 580, wave=16)
    for i in range(46): out += f'<ellipse cx="{rnd.randint(0, 1200)}" cy="{rnd.randint(600, 790)}" rx="{rnd.randint(14, 40)}" ry="{rnd.randint(5, 11)}" fill="{"#a9cf74" if i%2 else "#345a3a"}" opacity=".6"/>'
    return out


def trunk(x, w=60, c='#6d4c33'):
    return f'<path d="M{x-w/2} 0 L {x-w/2-4} 600 Q {x-w} 640 {x-w*1.1} 650 H {x+w*1.1} Q {x+w} 640 {x+w/2+4} 600 L {x+w/2} 0 Z" fill="{F(c, "cyl")}"/>' + ''.join(f'<path d="M{x-w*.2+(k%2)*w*.35} {40+k*90} q 8 30 0 56" stroke="{_mix(c, -.3)}" stroke-width="5" fill="none" stroke-linecap="round"/>' for k in range(6))


def canopy(seed=2, n=26):
    rnd = random.Random(seed)
    return ''.join(f'<circle cx="{int(i*1240/n) - 10}" cy="{rnd.randint(-20, 50)}" r="{rnd.randint(50, 82)}" fill="{F(("#3f7d46", "#569a4c", "#2f6a42")[i%3])}"/>' for i in range(n))


# 1. Everyone is sandy: the plain Leopard hides in the yellow grass near sandy Giraffe and Zebra
s = Scene(sky='#bfe3f5')
s.add(veldt())
s.add(giraffe(760, 660, .8, patches=False), zebra(990, 700, .72, stripes=False))
s.add(leopard(330, 750, 1.05, low=1))
s.add(''.join(grass(x, y, k) for x, y, k in ((150, 775, 1.1), (270, 785, .9), (370, 785, .8), (510, 780, 1.1), (600, 760, .8))))
s.save(SLUG, 'plain-sandy-leopard-hides-in-yellow-grass-near-giraffe-and-zebra',
       'On a sunny yellow plain the Leopard has no spots yet and lies low in the golden grass, while a plain sandy Giraffe and a plain sandy Zebra stand nearby')

# 2. Baviaan winks and gives his riddle
s = Scene(sky='#bfe3f5')
s.add(veldt())
s.add(boulder(850, 730, 420, 250, '#c9a06a'))
s.add(baboon(850, 500, .92, wink=True, right=(120, -240), left=(-70, -70)))
s.add(leopard(350, 740, 1.12))
s.add(grass(90, 780, 1), grass(1130, 775, 1.1), grass(620, 785, .8))
s.add(bubble(490, 90, ['Go into other spots', 'as soon as you can!'], '#7a5a1e', 38, tip=(742, 268)))
s.save(SLUG, 'wise-old-baboon-winks-and-gives-leopard-a-riddle-about-spots',
       'Baviaan the wise old baboon sits on a big rock, winks, raises one hand and says, Go into other spots as soon as you can, while the plain sandy Leopard listens below')

# 3. In the forest: striped Zebra and blotchy Giraffe blend in, the sandy Leopard stands out
s = Scene()
s.add(forest())
s.add(''.join(trunk(x, w) for x, w in ((60, 56), (560, 50), (1165, 64))))
s.add(''.join(f'<rect x="{x}" y="0" width="{w}" height="660" fill="{c}"/>' for x, w, c in ((880, 12, '#2f4a37'), (908, 9, '#dbe8c4'), (936, 13, '#2f4a37'), (968, 10, '#dbe8c4'), (998, 12, '#2f4a37'), (1030, 9, '#dbe8c4'), (1060, 13, '#2f4a37'), (1092, 10, '#dbe8c4'))))
s.add(giraffe(720, 660, .82), zebra(960, 735, .8))
s.add(trunk(812, 34, '#7a5638'))
s.add(canopy(2))
s.add(''.join(grass(x, y, k, '#5f9e45', 11) for x, y, k in ((700, 740, 1.2), (880, 790, 1.2), (1080, 780, 1.3), (1010, 795, 1), (620, 700, .9))))
s.add(leopard(290, 750, 1.08))
s.add(bubble(330, 230, ['Where did', 'you go?'], '#7a5a1e', 40, tip=(385, 455)))
s.save(SLUG, 'striped-zebra-and-blotchy-giraffe-hide-in-forest-shadows',
       'In a shady green forest the striped Zebra and the blotchy Giraffe blend in behind trees and tall grass, while the plain sandy Leopard stands out and asks, Where did you go?')

# 4. Baviaan dabs five-fingertip spots on the Leopard
s = Scene()
s.add(forest(9))
s.add(''.join(trunk(x, w) for x, w in ((110, 60), (640, 44), (1120, 60))))
s.add(canopy(5))
s.add(baboon(300, 720, 1.05, right=(150, -176), fingers=True))
s.add(leopard(760, 745, 1.25, spots=.5))
s.add(g(shadow(0, 0, 60, 10) + f'<ellipse cx="0" cy="-8" rx="66" ry="18" fill="{F("#8d5a2b")}"/><ellipse cx="0" cy="-12" rx="52" ry="11" fill="{SPOT}"/>', 480, 765))
s.add(bubble(620, 210, ['Five little marks', 'make one spot!'], '#7a5a1e', 38, tip=(420, 400)))
s.save(SLUG, 'baboon-dabs-five-fingertip-spots-on-leopard-coat',
       'In the shady forest Baviaan the baboon dips his five fingertips in dark mud and dabs spots on the Leopard, whose back half is already covered in rings of five little marks')
print('ok')
