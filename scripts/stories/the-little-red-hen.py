import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import sitter, bush
SLUG = 'the-little-red-hen'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
HEN = dict(body='#c8502e', wing='#9e3a1f', comb='#e0262b', beak='#f2b134')
CHICK = '#ffd84d'
PIG, PIG_DK = '#f4a6b8', '#d9788f'
CAT, CAT_CHEST = '#e8a04a', '#fff3e0'
RAT, RAT_BELLY, PINK = '#9a9aa6', '#ecebf0', '#eaa0a6'
WHEAT = '#e8b84a'


def _eye(x, y, r=7, closed=False):
    if closed:
        return f'<path d="M{x-r} {y} Q {x} {y+r} {x+r} {y}" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>'
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/><circle cx="{x+r*0.35:.1f}" cy="{y-r*0.4:.1f}" r="{r*0.38:.1f}" fill="#fff"/>'


def _blush(x, y, r=8):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f28b8b" opacity=".5" filter="url(#blush)"/>'


def bubble(x, y, t, w=None, tail=(0, 40)):
    w = w or len(t) * 17 + 40
    return (f'<path d="M{x-12} {y+22} L {x+tail[0]} {y+tail[1]} L {x+14} {y+22} Z" fill="#fff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-w/2:.0f}" y="{y-28}" width="{w}" height="54" rx="27" fill="#fff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-16}" y="{y+16}" width="32" height="12" fill="#fff"/>'
            f'<text x="{x}" y="{y+9}" text-anchor="middle" font-family="{FONT}" font-size="28" font-weight="bold" fill="#3a2a20">{t}</text>')


def hen(x, base, s=1, flip=False, seed=False, sack=False, peck=False):
    """Our own Little Red Hen in side view, facing right. About 190 px tall at s=1."""
    b, w, c, k = HEN['body'], HEN['wing'], HEN['comb'], HEN['beak']
    hx, hy = (58, -118) if not peck else (70, -96)
    legs = (f'<path d="M-12 -40 V -6 M14 -40 V -6" stroke="{k}" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M-26 -4 H 2 M0 -4 H 30" stroke="{k}" stroke-width="6" stroke-linecap="round"/>')
    tail = (f'<path d="M-54 -78 Q -100 -150 -64 -150 Q -44 -120 -40 -96 Z" fill="{F(_mix(b, -.12))}"/>'
            f'<path d="M-50 -82 Q -86 -130 -88 -120 Q -70 -100 -54 -70 Z" fill="{F(w)}"/>')
    body = f'<ellipse cx="0" cy="-74" rx="66" ry="52" fill="{F(b)}"/>'
    neck = f'<path d="M{hx-30} {hy+14} Q {hx-34} -70 14 -64 L 48 -70 Q {hx+22} {hy+30} {hx+18} {hy+16} Z" fill="{F(b)}"/>'
    head = f'<circle cx="{hx}" cy="{hy}" r="30" fill="{F(b)}"/>'
    comb = ''.join(f'<circle cx="{hx-14+i*12}" cy="{hy-30+abs(i-1)*4}" r="10" fill="{F(c)}"/>' for i in range(3))
    wattle = f'<ellipse cx="{hx+22}" cy="{hy+24}" rx="7" ry="11" fill="{F(c)}"/>'
    beak = f'<path d="M{hx+24} {hy-4} L {hx+50} {hy+6} L {hx+24} {hy+14} Z" fill="{F(k)}"/>'
    sd = (f'<path d="M{hx+46} {hy+8} q 16 -4 30 4" stroke="{_mix(WHEAT, -.25)}" stroke-width="7" fill="none" stroke-linecap="round"/>' if seed else '')
    wing = f'<ellipse cx="-6" cy="-76" rx="40" ry="26" fill="{F(w)}" transform="rotate(-10 -6 -76)"/><path d="M-30 -72 Q -6 -60 22 -70" stroke="{_mix(w, -.25)}" stroke-width="3" fill="none"/>'
    bag = ''
    if sack:
        bag = (f'<path d="M-50 -140 Q -60 -196 -10 -200 Q 40 -198 34 -140 Q 0 -120 -50 -140 Z" fill="{F("#e6d3ad")}"/>'
               f'<path d="M-28 -196 Q -12 -214 6 -198" stroke="#a88a5a" stroke-width="6" fill="none" stroke-linecap="round"/>'
               f'<text x="-10" y="-156" text-anchor="middle" font-family="{FONT}" font-size="22" font-weight="bold" fill="#8a6a3a">WHEAT</text>')
    inner = (shadow(0, -2, 70) + legs + tail + body + bag + neck + head + comb + wattle + beak + sd + wing
             + f'<path d="M{hx-18} {hy-12} Q {hx-4} {hy-30} {hx+12} {hy-20}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".3"/>'
             + _eye(hx + 10, hy - 4, 6) + _blush(hx + 2, hy + 12, 7))
    return g(f'<g transform="scale(-1,1)">{inner}</g>' if flip else inner, x, base, s)


def chick(x, base, s=1, flip=False, peep=False):
    """A fluffy yellow chick, facing right. About 80 px tall at s=1."""
    beak = (f'<path d="M30 -58 L 46 -52 L 30 -46 Z" fill="{F(HEN["beak"])}"/>' if not peep
            else f'<path d="M30 -60 L 46 -58 L 32 -54 Z M30 -50 L 44 -46 L 30 -46 Z" fill="{F(HEN["beak"])}"/>')
    inner = (shadow(0, -1, 34) + f'<path d="M-6 -16 V -2 M8 -16 V -2" stroke="{HEN["beak"]}" stroke-width="4" stroke-linecap="round"/>'
             f'<ellipse cx="0" cy="-32" rx="32" ry="26" fill="{F(CHICK)}"/><circle cx="16" cy="-56" r="20" fill="{F(CHICK)}"/>'
             f'<path d="M10 -76 q 4 -10 8 0 q 4 -10 8 0" stroke="{_mix(CHICK, -.2)}" stroke-width="3" fill="none"/>'
             f'<ellipse cx="-6" cy="-32" rx="16" ry="10" fill="{F(_mix(CHICK, -.12))}"/>' + beak + _eye(22, -60, 4.5) + _blush(18, -48, 5))
    return g(f'<g transform="scale(-1,1)">{inner}</g>' if flip else inner, x, base, s)


def pig(x, base, s=1, closed=False, happy=True):
    """Our own pink pig sitting and facing you. About 250 px tall at s=1."""
    inner = (shadow(0, -2, 90) +
             f'<path d="M70 -60 q 34 -6 30 -32 q -4 -14 -16 -4" stroke="{PIG_DK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
             f'<ellipse cx="0" cy="-80" rx="84" ry="74" fill="{F(PIG)}"/>'
             f'<ellipse cx="-40" cy="-14" rx="26" ry="16" fill="{F(PIG_DK)}"/><ellipse cx="40" cy="-14" rx="26" ry="16" fill="{F(PIG_DK)}"/>'
             f'<ellipse cx="-38" cy="-12" rx="12" ry="5" fill="#8a4a5c"/><ellipse cx="38" cy="-12" rx="12" ry="5" fill="#8a4a5c"/>'
             f'<path d="M-62 -230 L -70 -280 L -26 -244 Z" fill="{F(PIG_DK)}"/><path d="M62 -230 L 70 -280 L 26 -244 Z" fill="{F(PIG_DK)}"/>'
             f'<circle cx="0" cy="-190" r="66" fill="{F(PIG)}"/>'
             f'<path d="M-36 -230 Q -6 -252 26 -238" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".3"/>'
             f'<ellipse cx="0" cy="-168" rx="30" ry="22" fill="{F(PIG_DK)}"/><ellipse cx="-10" cy="-168" rx="5" ry="8" fill="#8a4a5c"/><ellipse cx="10" cy="-168" rx="5" ry="8" fill="#8a4a5c"/>'
             + _eye(-26, -204, 8, closed) + _eye(26, -204, 8, closed) + _blush(-46, -176, 10) + _blush(46, -176, 10)
             + (f'<path d="M-14 -138 Q 0 -126 14 -138" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>' if happy
                else f'<ellipse cx="0" cy="-134" rx="9" ry="6" fill="#8a3a2a"/>'))
    return g(inner, x, base, s)


def rat(x, base, s=1, mirror=False, closed=False, paw_item=''):
    """Our own gray rat standing and facing you, with a long pink tail. About 210 px tall at s=1."""
    dk = _mix(RAT, -.18)
    tail = f'<path d="M30 -30 Q 120 -10 118 -70 Q 116 -110 86 -116" stroke="{PINK}" stroke-width="7" fill="none" stroke-linecap="round"/>'
    feet = f'<ellipse cx="-20" cy="-8" rx="20" ry="9" fill="{F(PINK)}"/><ellipse cx="20" cy="-8" rx="20" ry="9" fill="{F(PINK)}"/>'
    body = f'<ellipse cx="0" cy="-60" rx="42" ry="54" fill="{F(RAT)}"/><ellipse cx="0" cy="-52" rx="26" ry="36" fill="{F(RAT_BELLY)}"/>'
    arms = (f'<path d="M-32 -88 Q -54 -74 -50 -50" stroke="{dk}" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="-50" cy="-48" r="8" fill="{F(PINK)}"/>')
    if mirror:
        arms += (f'<path d="M32 -88 Q 60 -100 64 -128" stroke="{dk}" stroke-width="12" fill="none" stroke-linecap="round"/>'
                 f'<rect x="60" y="-130" width="8" height="40" rx="4" fill="#8d5a2b" transform="rotate(-20 64 -110)"/>'
                 f'<ellipse cx="74" cy="-156" rx="24" ry="30" fill="#c9a24a"/><ellipse cx="74" cy="-156" rx="18" ry="24" fill="{F("#cfe8f5")}"/>'
                 f'<circle cx="64" cy="-128" r="8" fill="{F(PINK)}"/>')
    else:
        arms += f'<path d="M32 -88 Q 54 -74 50 -50" stroke="{dk}" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="50" cy="-48" r="8" fill="{F(PINK)}"/>' + paw_item
    ears = ''.join(f'<circle cx="{sx*34}" cy="-172" r="24" fill="{F(RAT)}"/><circle cx="{sx*34}" cy="-172" r="14" fill="{PINK}"/>' for sx in (-1, 1))
    head = (ears + f'<ellipse cx="0" cy="-140" rx="40" ry="38" fill="{F(RAT)}"/><ellipse cx="0" cy="-120" rx="20" ry="16" fill="{F(RAT_BELLY)}"/>'
            f'<ellipse cx="0" cy="-130" rx="8" ry="6" fill="{PINK}"/>'
            + ''.join(f'<path d="M{sx*12} -124 L {sx*52} {-130 + dy}" stroke="{_mix(RAT, -.4)}" stroke-width="2" stroke-linecap="round"/>' for sx in (-1, 1) for dy in (-8, 4))
            + _eye(-16, -148, 6, closed) + _eye(16, -148, 6, closed) + _blush(-26, -126, 7) + _blush(26, -126, 7)
            + f'<path d="M-8 -114 Q 0 -108 8 -114" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>')
    return g(shadow(0, -2, 50) + tail + feet + body + arms + head, x, base, s)


def cat(x, base, s=1, closed=False):
    return sitter(x, base, s, CAT, CAT_CHEST, 'pointy', closed=closed, eye='#7cb342')


def barn(x, base, w=300, h=220):
    return (f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" fill="{F("#b83a2e", "cyl")}"/>'
            f'<path d="M{x-20} {base-h} L {x+w/2} {base-h-120} L {x+w+20} {base-h} Z" fill="{F("#6d4c41")}"/>'
            f'<rect x="{x+w/2-60}" y="{base-130}" width="120" height="130" fill="#ffffff"/><rect x="{x+w/2-52}" y="{base-122}" width="104" height="122" fill="{F("#8e2e24", "cyl")}"/>'
            f'<path d="M{x+w/2-52} {base-122} L {x+w/2+52} {base} M{x+w/2+52} {base-122} L {x+w/2-52} {base}" stroke="#ffffff" stroke-width="8"/>'
            f'<rect x="{x+w/2-30}" y="{base-h-70}" width="60" height="50" fill="#ffffff"/><rect x="{x+w/2-24}" y="{base-h-64}" width="48" height="38" fill="#4a2c1d"/>')


def fence(x0, x1, y):
    out = f'<rect x="{x0}" y="{y-60}" width="{x1-x0}" height="12" fill="{F("#d9b48a", "vert")}"/><rect x="{x0}" y="{y-30}" width="{x1-x0}" height="12" fill="{F("#d9b48a", "vert")}"/>'
    for x in range(x0, x1 + 1, 70):
        out += f'<path d="M{x-10} {y} V {y-76} L {x} {y-88} L {x+10} {y-76} V {y} Z" fill="{F("#e6c9a0", "cyl")}"/>'
    return out


def wheat(x, base, h=170, s=1):
    out = f'<path d="M0 0 Q 4 {-h/2} 0 {-h}" stroke="#c9952e" stroke-width="5" fill="none"/>'
    for i in range(6):
        y = -h + i * 14
        out += f'<ellipse cx="-9" cy="{y}" rx="6" ry="11" fill="{F(WHEAT)}" transform="rotate(-25 -9 {y})"/><ellipse cx="9" cy="{y}" rx="6" ry="11" fill="{F(WHEAT)}" transform="rotate(25 9 {y})"/>'
    out += f'<ellipse cx="0" cy="{-h-12}" rx="6" ry="12" fill="{F(WHEAT)}"/>'
    return g(out, x, base, s)


def windmill(x, base, s=1):
    blades = ''.join(f'<rect x="-14" y="-150" width="28" height="140" rx="6" fill="{F("#f3ead8", "cyl")}" transform="rotate({a})"/>' for a in (20, 110, 200, 290))
    inner = (f'<path d="M-60 0 L -40 -240 L 40 -240 L 60 0 Z" fill="{F("#c9b08a", "cyl")}"/><path d="M-50 -240 L 0 -300 L 50 -240 Z" fill="{F("#8d5a2b")}"/>'
             f'<rect x="-18" y="-60" width="36" height="60" rx="18" fill="#6d4c41"/>' + g(blades + f'<circle cx="0" cy="0" r="14" fill="{F("#6d4c41")}"/>', 0, -250))
    return g(inner, x, base, s)


def hay(x, base, w=200, h=80):
    return (f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" rx="14" fill="{F("#e8c26a", "vert")}"/>'
            + ''.join(f'<path d="M{x+12+i*22} {base-h+10} l 8 {h-20}" stroke="#c9a24a" stroke-width="3"/>' for i in range(w // 22)))


def loaf(x, y, s=1):
    return g(f'<ellipse cx="0" cy="0" rx="80" ry="44" fill="{F("#c98b4b")}"/>'
             + ''.join(f'<path d="M{dx-14} -30 q 14 18 28 0" stroke="#e8b878" stroke-width="6" fill="none" stroke-linecap="round"/>' for dx in (-36, 0, 36))
             + '<path d="M-60 -12 Q -20 -40 40 -30" stroke="#fff" stroke-width="6" fill="none" opacity=".25" stroke-linecap="round"/>', x, y, s)


def slice_(x, y, s=1):
    return g(f'<path d="M-26 20 V -6 Q -30 -30 0 -30 Q 30 -30 26 -6 V 20 Z" fill="{F("#c98b4b")}"/><path d="M-20 16 V -4 Q -22 -22 0 -22 Q 22 -22 20 -4 V 16 Z" fill="#f6e2b8"/>', x, y, s)


def zzz(x, y):
    return ''.join(f'<text x="{x+i*22}" y="{y-i*26}" font-family="{FONT}" font-size="{26+i*6}" font-weight="bold" fill="#5a6a8a">z</text>' for i in range(3))


# 1. The Little Red Hen finds a wheat seed and asks for help
s = Scene(sky='#bfe3f7')
s.add(sun(1100, 90, 46), cloud(160, 100, .9), cloud(640, 70, .7))
s.add(barn(40, 470, 280, 200))
s.add(ground('#9ccf6e', 470, wave=10))
s.add(fence(360, 1200, 470))
s.add(hay(760, 520, 230, 70))
s.add(cat(870, 452, .62, closed=True), zzz(930, 300))
s.add(pig(640, 640, .78))
s.add(rat(1070, 650, .9, mirror=True))
s.add(hen(300, 690, 1.25, seed=True))
s.add(chick(120, 700, .9), chick(200, 740, .8, peep=True), chick(70, 770, .75, flip=True))
s.add(bubble(640, 380, 'Not I!', tail=(0, 46)), bubble(870, 230, 'Not I!', tail=(-20, 50)), bubble(1080, 410, 'Not I!', tail=(-10, 46)))
s.save(SLUG, 'little-red-hen-finds-wheat-seed-pig-cat-rat-say-not-i',
       'In a sunny farmyard the Little Red Hen holds a wheat seed in her beak with her yellow chicks, while a pink pig, a sleepy orange cat on a hay bale and a gray rat with a hand mirror all say Not I')

# 2. She carries the wheat to the mill while the others nap
s = Scene(sky='#cfe9f7')
s.add(sun(150, 100, 50), cloud(420, 90, .8))
s.add(f'<path d="M600 430 Q 900 330 1200 400 V 800 H 600 Z" fill="{F("#86b86a", "vert")}"/>')
s.add(windmill(990, 410, .9))
s.add(ground('#a8d07a', 520, wave=14))
s.add(f'<path d="M0 800 Q 380 640 700 600 T 1200 560 L 1200 600 Q 900 620 760 660 T 120 800 Z" fill="{F("#d9b48a", "vert")}"/>')
s.add(''.join(wheat(x, 560 + (x % 3) * 8, 130 + (x % 5) * 8, .9) for x in range(720, 1200, 34)))
s.add(tree(170, 560, .95, crown=('#5f9e45', '#7cb342', '#4f8a3a')))
s.add(rat(48, 720, .58, closed=True), pig(190, 720, .62, closed=True), cat(330, 700, .5, closed=True))
s.add(zzz(250, 470), zzz(360, 520))
s.add(hen(640, 690, 1.15, sack=True))
s.save(SLUG, 'little-red-hen-carries-wheat-sack-to-windmill',
       'The Little Red Hen walks along a dirt path carrying a sack of wheat toward a windmill on the hill, past a golden wheat field, while the pig, the cat and the rat nap under a tree')

# 3. Next spring everyone helps and everyone shares the bread
s = Scene(sky='#d8eefa')
s.add(sun(1080, 100, 46), cloud(200, 90, .9))
s.add(barn(930, 440, 240, 170))
s.add(ground('#9ccf6e', 440, wave=10))
s.add(''.join(wheat(x, 470, 110, .8) for x in range(40, 380, 40)))
s.add(rat(290, 612, .88), cat(420, 612, .7), hen(560, 590, .95), pig(890, 618, .8))
s.add(table(200, 560, 800, '#a86f3c', '#d39a62'))
s.add(f'<rect x="190" y="560" width="820" height="40" rx="10" fill="{F("#ffffff", "vert")}"/>'
      + ''.join(f'<rect x="{x}" y="560" width="40" height="40" fill="#e05a4e" opacity=".75"/>' for x in range(210, 1000, 80)))
s.add(loaf(730, 530, .9))
s.add(slice_(290, 548, .8), slice_(420, 548, .8), slice_(560, 548, .8), slice_(890, 548, .8))
s.add(chick(1040, 770, .8, flip=True), chick(1110, 790, .75, flip=True, peep=True), chick(1160, 740, .7, flip=True))
s.add(bubble(600, 140, 'Bread tastes better when we all help!', tail=(0, 46)))
s.save(SLUG, 'hen-pig-cat-rat-share-bread-together',
       'The next spring the Little Red Hen, the pig, the cat and the rat sit together at a long table outside the barn sharing slices from a warm loaf of bread, with the chicks nearby')
print('ok')
