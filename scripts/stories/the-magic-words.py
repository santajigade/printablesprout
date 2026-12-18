import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import bush
SLUG = 'the-magic-words'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
LILY = dict(skin='#c68b5e', hair='#2b1d14', shirt='#8e6bbf', pants='#e85d75', shoes='#3a2a20', pony=True)
OMAR = dict(skin='#e0a982', hair='#4a2c1d', shirt='#3d8fd1', pants='#4a4a5a', shoes='#3a2a20', pony=False)
GRANDPA = dict(skin='#b27650', hair='#e2ded8', top='#43a047', skirt='#4a4a5a', glasses=True, bun=False)
MOM = dict(skin='#c68b5e', hair='#2b1d14', top='#f2b134', skirt='#5b4a7a', glasses=False, bun=True)
SAND = '#f0d79a'
SHOVEL = '#d7263d'


def _repose(out, skin, poses, sh, w, r):
    dk = _mix(skin, -.12)
    for side, hand_at in poses:
        if not hand_at: continue
        sx = sh[0] * side
        pat = r'<path d="M%d %d Q [-\d.]+ [-\d.]+ [-\d.]+ [-\d.]+" stroke="[^"]*" stroke-width="%d"[^>]*/><circle cx="[-\d.]+" cy="[-\d.]+" r="%d" fill="[^"]*"/>' % (sx, sh[1], w, r)
        m = list(re.finditer(pat, out))
        if not m: continue
        hx, hy = hand_at
        new = (f'<path d="M{sx} {sh[1]} Q {(sx+hx)/2 + 12*side} {(sh[1]+hy)/2 + 10} {hx} {hy}" stroke="{dk}" stroke-width="{w}" fill="none" stroke-linecap="round"/>'
               f'<circle cx="{hx}" cy="{hy}" r="{r}" fill="{F(skin)}"/>')
        out = out.replace(m[0].group(0), new, 1)
    return out


SHINE = r'<path d="M[^"]*" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>'


def adult(x, base, s=1, left=None, right=None, **kw):
    return _repose(re.sub(SHINE, '', grown_up(x, base, s, **kw)), kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)


def child(x, base, s=1, left=None, right=None, frown=False, talk=False, **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if frown or talk:
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        out = out.replace('</g>', ('<path d="M-13 -234 Q 0 -246 13 -234" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>' if frown
                                   else '<ellipse cx="0" cy="-238" rx="9" ry="10" fill="#8a3a2a"/>') + '</g>', 1)
        if frown:
            out = out.replace('</g>', '<path d="M-30 -292 L -12 -298 M30 -292 L 12 -298" stroke="#3a2a20" stroke-width="4" stroke-linecap="round"/></g>', 1)
    return _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)


def shovel(x, y, s=1, r=0):
    """A toy shovel; x, y is where the hand holds the handle."""
    return g(f'<rect x="-6" y="-20" width="12" height="96" rx="6" fill="{F("#f2b134", "cyl")}"/><rect x="-16" y="-30" width="32" height="14" rx="7" fill="{F("#f2b134")}"/>'
             f'<path d="M-26 74 H 26 L 20 120 Q 0 134 -20 120 Z" fill="{F(SHOVEL)}"/>', x, y, s, r)


def bucket(x, base, s=1, c='#3d8fd1'):
    return g(shadow(0, 0, 40, 8, .2) + f'<path d="M-36 -70 H 36 L 28 0 H -28 Z" fill="{F(c, "cyl")}"/><rect x="-40" y="-78" width="80" height="12" rx="6" fill="{_mix(c, -.15)}"/>'
             f'<path d="M-36 -72 Q 0 -120 36 -72" stroke="#3a2a20" stroke-width="4" fill="none"/>', x, base, s)


def sandbox(x, y, w, h):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="{F("#b97a45", "vert")}"/>'
            f'<rect x="{x+18}" y="{y+16}" width="{w-36}" height="{h-30}" rx="10" fill="{F(SAND, "vert")}"/>'
            + ''.join(f'<circle cx="{x + 40 + (i*97) % (w-80)}" cy="{y + 30 + (i*53) % (h-50)}" r="3" fill="#d9b86e"/>' for i in range(14)))


def castle(x, base, s=1):
    c = SAND
    return g(shadow(0, 0, 110, 14, .2)
             + f'<rect x="-100" y="-90" width="200" height="90" rx="8" fill="{F(c, "vert")}"/>'
             + ''.join(f'<rect x="{tx-28}" y="-170" width="56" height="170" rx="8" fill="{F(c, "cyl")}"/>' + ''.join(f'<rect x="{tx-28 + k*20}" y="-188" width="16" height="22" rx="4" fill="{F(c)}"/>' for k in range(3)) for tx in (-82, 82))
             + f'<rect x="-36" y="-240" width="72" height="150" rx="8" fill="{F(_mix(c, .1), "cyl")}"/>'
             + ''.join(f'<rect x="{-36 + k*26}" y="-258" width="20" height="24" rx="4" fill="{F(c)}"/>' for k in range(3))
             + '<path d="M0 -256 V -320" stroke="#8d5a2b" stroke-width="5"/><path d="M0 -320 L 44 -306 L 0 -292 Z" fill="#d7263d"/>'
             + '<path d="M-20 0 V -46 Q 0 -66 20 -46 V 0 Z" fill="#c9a764"/>'
             + ''.join(f'<rect x="{tx-8}" y="-130" width="16" height="22" rx="8" fill="#c9a764"/>' for tx in (-82, 82, 0)), x, base, s)


def bubble(x, y, text, c, size=40, w=None):
    w = w or len(text) * size * 0.56 + 50
    return (f'<rect x="{x - w/2:.0f}" y="{y-38}" width="{w:.0f}" height="{size+34}" rx="30" fill="#ffffff" stroke="{c}" stroke-width="6"/>'
            f'<text x="{x}" y="{y + size*0.32:.0f}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{text}</text>')


def sparkle(x, y, r=14, c='#f2b134'):
    return f'<path d="M{x} {y-r} Q {x+3} {y-3} {x+r} {y} Q {x+3} {y+3} {x} {y+r} Q {x-3} {y+3} {x-r} {y} Q {x-3} {y-3} {x} {y-r} Z" fill="{c}"/>'


def park():
    out = sun(1090, 100, 50) + cloud(140, 100, .8) + cloud(620, 70, .6)
    out += f'<path d="M0 470 Q 300 420 600 460 T 1200 440 V 800 H 0 Z" fill="{F("#8fc86a", "vert")}"/>'
    out += tree(90, 520, .7, ('#4f9a3a', '#5fae45', '#6cbd4f')) + tree(1130, 500, .6, ('#4f9a3a', '#5fae45', '#6cbd4f'))
    out += ground('#9ccf6e', 560)
    return out


def bench(x, base, s=1):
    return g(shadow(0, 0, 110, 12, .2)
             + ''.join(f'<rect x="{lx-8}" y="-70" width="16" height="70" fill="{F("#5a5a66", "cyl")}"/>' for lx in (-90, 90))
             + f'<rect x="-120" y="-84" width="240" height="20" rx="6" fill="{F("#b97a45", "vert")}"/>'
             + ''.join(f'<rect x="-120" y="{yy}" width="240" height="16" rx="6" fill="{F("#c98b4b", "vert")}"/>' for yy in (-150, -122)), x, base, s)


# 1. At the park: Grandpa tells Lily about three magic words; Omar waits in the sandbox without his shovel
s = Scene(sky='#cfe9f7')
s.add(park())
s.add(sandbox(700, 560, 440, 150))
s.add(bucket(1060, 650, .8, '#43a047'))
s.add(child(900, 670, .82, frown=True, **OMAR))
s.add(bench(170, 700, .9))
s.add(adult(330, 770, 1.0, left=(-30, -170), right=(94, -300), **GRANDPA))
s.add(child(560, 770, .95, left=(-60, -110), **LILY))
s.add(shovel(560 - 60 * .95, 770 - 110 * .95, .95, -10))
s.add(bubble(300, 110, 'please', '#3d8fd1', 40), bubble(560, 190, 'thank you', '#43a047', 40), bubble(840, 110, 'sorry', '#e85d75', 40))
s.add(sparkle(180, 200, 16), sparkle(430, 60, 14, '#e8742c'), sparkle(700, 80, 18), sparkle(980, 200, 14, '#8e6bbf'), sparkle(740, 260, 12, '#e85d75'))
s.save(SLUG, 'grandpa-tells-girl-three-magic-words-please-thank-you-sorry-at-park',
       'At the park Grandpa points up at three word bubbles that say please, thank you and sorry, while Lily holds a red toy shovel and her friend Omar waits sadly in the sandbox')

# 2. Lily and Omar build a sandcastle together, taking turns with the shovel
s = Scene(sky='#cfe9f7')
s.add(sun(110, 100, 50), cloud(520, 90, .8), cloud(900, 60, .6))
s.add(f'<path d="M0 420 Q 300 380 600 410 T 1200 400 V 800 H 0 Z" fill="{F("#8fc86a", "vert")}"/>')
s.add(tree(1110, 470, .6, ('#4f9a3a', '#5fae45', '#6cbd4f')))
s.add(sandbox(60, 500, 1080, 290))
s.add(castle(600, 700, 1.0))
s.add(bucket(470, 720, .9))
s.add(child(310, 770, .95, right=(60, -130), **LILY))
s.add(child(880, 770, .95, left=(-70, -150), **OMAR))
s.add(shovel(880 - 70 * .95, 770 - 150 * .95, .95, 25))
s.add(bubble(300, 380, 'Thank you!', '#43a047', 38), bubble(900, 380, 'Your turn!', '#3d8fd1', 38))
s.add(sparkle(600, 330, 18), sparkle(520, 270, 12, '#e85d75'), sparkle(690, 260, 14, '#8e6bbf'))
s.save(SLUG, 'girl-and-boy-friend-share-shovel-and-build-sandcastle',
       'Lily and Omar stand on both sides of a big sandcastle with a red flag in the sandbox, taking turns with the red shovel and smiling, with speech bubbles saying thank you and your turn')

# 3. Dinner at home: Lily says please, and everyone at the table smiles
s = Scene(sky='#fdeccf')
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="{F("#fdeccf", "vert")}"/>')
s.add(''.join(f'<circle cx="{x}" cy="{y}" r="6" fill="#f1dcb8"/>' for x in range(40, 1200, 90) for y in range(50, 560, 90)))
s.add(window(800, 90, 260, 210, '#ffffff', '#f7b27a'))
s.add(f'<rect x="0" y="600" width="1200" height="200" fill="{F("#c98b4b", "vert")}"/><rect x="0" y="592" width="1200" height="14" fill="#ffffff"/>')
s.add(adult(260, 800, .95, right=(100, -200), **GRANDPA))
s.add(adult(960, 800, .95, left=(-130, -200), **MOM))
s.add(child(600, 790, .9, talk=True, left=(-80, -200), right=(80, -200), **LILY))
s.add(table(200, 610, 800, '#9a6436', '#c98b4b'))
s.add(f'<ellipse cx="400" cy="608" rx="62" ry="14" fill="#ffffff"/><ellipse cx="600" cy="608" rx="62" ry="14" fill="#ffffff"/><ellipse cx="760" cy="608" rx="56" ry="13" fill="#ffffff"/>')
s.add(f'<ellipse cx="400" cy="602" rx="34" ry="8" fill="#7cb342"/><ellipse cx="600" cy="602" rx="34" ry="8" fill="#e8742c"/><ellipse cx="760" cy="602" rx="30" ry="7" fill="#f2b134"/>')
s.add(g(f'<path d="M-56 0 H 56 L 46 36 H -46 Z" fill="{F("#c98b4b", "cyl")}"/>'
        + ''.join(f'<ellipse cx="{bx}" cy="-6" rx="22" ry="14" fill="{F("#e3a85a")}"/>' for bx in (-28, 0, 28)), 870, 578))
s.add(bubble(600, 150, 'Please pass the bread!', '#8e6bbf', 38))
s.add(sparkle(330, 210, 14), sparkle(1000, 360, 16, '#e85d75'), sparkle(600, 250, 12, '#43a047'))
s.save(SLUG, 'girl-says-please-pass-the-bread-at-family-dinner',
       'At the dinner table Lily says please pass the bread while Grandpa and Mom smile at her, with plates of food and a basket of rolls on the table')
print('ok')
