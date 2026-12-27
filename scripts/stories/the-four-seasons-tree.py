import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import bush
SLUG = 'the-four-seasons-tree'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
EZRA = dict(skin='#c68a5e', hair='#2b1a10', shirt='#3d8fd1', pants='#4a4a5e', shoes='#e8742c', pony=False)
NANA = dict(skin='#c68a5e', hair='#d9d4ce', top='#2f8f83', skirt='#6b4a7a', glasses=True, bun=True)
COAT_E = '#d7263d'     # Ezra's red winter coat
COAT_N = '#7a5ca8'     # Nana's purple winter coat
BARK = '#7a4e2d'
SHINE = r'<path d="M[^"]*" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>'


def _repose(out, skin, poses, sh, w, r):
    dk = _mix(skin, -.12)
    for side, hand_at in poses:
        if not hand_at: continue
        sx = sh[0] * side
        pat = r'<path d="M%d %d Q [-\d.]+ [-\d.]+ [-\d.]+ [-\d.]+" stroke="[^"]*" stroke-width="%d"[^>]*/><circle cx="[-\d.]+" cy="[-\d.]+" r="%d" fill="[^"]*"/>' % (sx, sh[1], w, r)
        m = re.search(pat, out)
        hx, hy = hand_at
        new = (f'<path d="M{sx} {sh[1]} Q {(sx+hx)/2 + 12*side} {(sh[1]+hy)/2 + 10} {hx} {hy}" stroke="{dk}" stroke-width="{w}" fill="none" stroke-linecap="round"/>'
               f'<circle cx="{hx}" cy="{hy}" r="{r}" fill="{F(skin)}"/>')
        out = out.replace(m.group(0), '', 1)
        k = out.rindex('</g>'); out = out[:k] + new + out[k:]
    return out


def _extra(out, svg):
    k = out.rindex('</g>'); return out[:k] + svg + out[k:]


MOUTHS = {'oh': '<ellipse cx="0" cy="-236" rx="9" ry="12" fill="#8a3a2a"/>',
          'grin': '<path d="M-15 -243 Q 0 -218 15 -243 Z" fill="#8a3a2a"/>'}

def KID_HAT(): return (f'<path d="M-64 -290 C -62 -352 62 -352 64 -290 Z" fill="{F("#f2b134")}"/>'
           f'<rect x="-68" y="-302" width="136" height="22" rx="11" fill="{F("#e8742c", "vert")}"/><circle cx="0" cy="-352" r="16" fill="{F("#fff3d6")}"/>')
def SCARF(): return f'<path d="M-30 -196 Q 0 -182 30 -196 L 32 -178 Q 0 -166 -32 -178 Z" fill="{F("#f2b134")}"/><rect x="12" y="-184" width="18" height="52" rx="8" fill="{F("#f2b134", "cyl")}"/>'


def child(x, base, s=1, left=None, right=None, mouth='smile', winter=False, extra='', **kw):
    kw = dict(kw)
    if winter: kw['shirt'] = COAT_E
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        out = _extra(out, MOUTHS[mouth])
    out = _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    if winter: out = _extra(out, SCARF() + KID_HAT())
    return _extra(out, extra) if extra else out


def adult(x, base, s=1, left=None, right=None, winter=False, extra='', **kw):
    kw = dict(kw)
    if winter: kw['top'] = COAT_N
    out = _repose(re.sub(SHINE, '', grown_up(x, base, s, **kw)), kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)
    if winter:
        out = _extra(out, f'<path d="M-40 -262 Q 0 -246 40 -262 L 42 -240 Q 0 -226 -42 -240 Z" fill="{F("#e85d75")}"/>')
    return _extra(out, extra) if extra else out


# ---- the tree --------------------------------------------------------------
BRANCHES = [  # (x1, y1, cx, cy, x2, y2, width) in tree coords, base at (0, 0)
    (0, -250, -40, -330, -170, -400, 26), (0, -230, 60, -320, 190, -390, 26),
    (0, -300, -10, -400, 10, -500, 28), (-100, -362, -150, -430, -150, -470, 14),
    (110, -350, 150, -430, 160, -470, 14), (5, -440, -60, -480, -90, -520, 12),
    (8, -430, 70, -470, 100, -520, 12), (-160, -395, -230, -390, -260, -360, 12),
    (180, -385, 240, -380, 262, -350, 12),
]
TIPS = [(b[4], b[5]) for b in BRANCHES]


def tree_trunk(snow=False):
    out = shadow(0, 4, 190, 26, .22)
    out += f'<path d="M-46 0 Q -30 -150 -24 -260 L 24 -260 Q 30 -150 46 0 Z" fill="{F(BARK, "cyl")}"/>'
    out += f'<path d="M-10 -40 q 6 -30 0 -60 M14 -120 q -6 -30 2 -60" stroke="{_mix(BARK, -.3)}" stroke-width="4" fill="none" stroke-linecap="round"/>'
    for x1, y1, cx, cy, x2, y2, w in BRANCHES:
        out += f'<path d="M{x1} {y1} Q {cx} {cy} {x2} {y2}" stroke="{_mix(BARK, -.05)}" stroke-width="{w}" fill="none" stroke-linecap="round"/>'
        if snow:
            out += f'<path d="M{x1} {y1-w*0.4:.0f} Q {cx} {cy-w*0.5:.0f} {x2} {y2-w*0.4:.0f}" stroke="#ffffff" stroke-width="{max(5, w*0.45):.0f}" fill="none" stroke-linecap="round"/>'
    return out


def buds(color='#9a5a3a'):
    return ''.join(f'<ellipse cx="{x}" cy="{y-10}" rx="7" ry="12" fill="{F(color)}"/>' for x, y in TIPS)


def crown(colors, blobs=None, r=1.0):
    blobs = blobs or [(-150, -420, 95), (150, -410, 95), (0, -500, 110), (-60, -380, 90), (70, -380, 90), (-230, -360, 60), (240, -350, 60), (-90, -510, 80), (100, -505, 80)]
    out = ''
    for i, (x, y, rr) in enumerate(blobs):
        out += f'<circle cx="{x}" cy="{y}" r="{rr*r:.0f}" fill="{F(colors[i % len(colors)])}"/>'
    return out


def maple_leaf(x, y, s=1, r=0, c='#e8742c'):
    p = 'M0 -30 L 8 -14 L 22 -20 L 16 -4 L 28 2 L 12 8 L 14 22 L 0 14 L -14 22 L -12 8 L -28 2 L -16 -4 L -22 -20 L -8 -14 Z'
    return g(f'<path d="{p}" fill="{F(c)}"/><path d="M0 14 V 34" stroke="{_mix(c, -.35)}" stroke-width="3" stroke-linecap="round"/>', x, y, s, r)


def small_leaves(color, n=40, seed=3, size=.42):
    out = ''
    for i in range(n):
        a = (i * 137.5 + seed) % 360
        x, y = TIPS[i % len(TIPS)]
        dx, dy = math.cos(math.radians(a)) * (18 + (i * 7) % 40), math.sin(math.radians(a)) * (14 + (i * 5) % 30)
        out += leaf(x + dx, y + dy, size, a, color, _mix(color, -.35))
    return out


def blossoms(n=30):
    out = ''
    for i in range(n):
        x, y = TIPS[i % len(TIPS)]
        a = math.radians(i * 97)
        cx, cy = x + math.cos(a) * (30 + i % 25), y + math.sin(a) * (24 + i % 20)
        out += ''.join(f'<circle cx="{cx + math.cos(k*1.256)*7:.1f}" cy="{cy + math.sin(k*1.256)*7:.1f}" r="6" fill="#f7b6cf"/>' for k in range(5))
        out += f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="4" fill="#f2b134"/>'
    return out


def maple(x, base, s=1, season='winter'):
    if season == 'winter':
        inner = tree_trunk(snow=True) + buds()
    elif season == 'spring':
        inner = tree_trunk() + small_leaves('#9bd46a', 110, 5, .5) + blossoms(26)
    elif season == 'summer':
        inner = tree_trunk() + crown(('#3f8f3a', '#4fa64a', '#5cae3e'))
    else:
        inner = tree_trunk() + crown(('#e8742c', '#d7263d', '#f2b134', '#e05a2a'))
    return g(inner, x, base, s)


def bud_inset(x, y, r=118):
    """Magnifying circle: a twig tip with a bud wrapped in bud scales."""
    scales = (f'<path d="M0 -70 C 26 -40 30 10 0 30 C -30 10 -26 -40 0 -70 Z" fill="{F("#9a5a3a")}"/>'
              f'<path d="M-22 -4 Q 0 -30 22 -4" stroke="#6e3c22" stroke-width="3" fill="none"/>'
              f'<path d="M-18 14 Q 0 -8 18 14" stroke="#6e3c22" stroke-width="3" fill="none"/>'
              f'<path d="M-8 -60 Q -4 -40 -14 -20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".4"/>')
    twig = f'<path d="M-60 120 Q -10 80 0 30" stroke="{BARK}" stroke-width="22" fill="none" stroke-linecap="round"/>'
    return (f'<circle cx="{x}" cy="{y}" r="{r+10}" fill="#ffffff" stroke="#3a2a20" stroke-width="5"/>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="{F("#e3f1fa")}"/>'
            + g(twig + scales, x + 10, y + 10, .95) +
            f'<text x="{x+34}" y="{y-62}" font-family="{FONT}" font-size="26" font-weight="bold" fill="#6e3c22">bud</text>')


def snowflakes(n=40):
    return ''.join(f'<circle cx="{(i*173) % 1200}" cy="{(i*97) % 560}" r="{3 + i % 4}" fill="#ffffff" opacity=".9"/>' for i in range(n))


def falling(n=14):
    cols = ('#e8742c', '#d7263d', '#f2b134')
    pts = [(120 + (i * 151) % 1000, 140 + (i * 83) % 420, i) for i in range(n)]
    return ''.join(maple_leaf(x, y, .7, (i * 47) % 360, cols[i % 3]) for x, y, i in pts if not (580 < x < 820 and 360 < y < 600))


def leaf_pile(x, base, w=260):
    cols = ('#e8742c', '#d7263d', '#f2b134', '#c2541b')
    out = f'<path d="M{x-w/2} {base} Q {x} {base-260} {x+w/2} {base} Z" fill="{F("#d9822b")}"/>'
    for i in range(44):
        t = i / 43
        px = x - w / 2 + 20 + t * (w - 40)
        h = (1 - abs(2 * t - 1)) * 150
        out += maple_leaf(px, base - 10 - ((i * 37) % max(10, int(h))), .75, (i * 61) % 360, cols[i % 4])
    return out


def rake(x, base):
    return (f'<path d="M{x} {base-330} L {x+40} {base-20}" stroke="#b97a45" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="M{x-10} {base-10} Q {x+40} {base-40} {x+96} {base-10}" stroke="#7a7a86" stroke-width="7" fill="none"/>'
            + ''.join(f'<path d="M{x-6+k*16} {base-14} V {base+8}" stroke="#7a7a86" stroke-width="5" stroke-linecap="round"/>' for k in range(7)))


def fence(y=470):
    out = f'<rect x="0" y="{y+30}" width="1200" height="14" fill="{F("#f3e2c6", "vert")}"/><rect x="0" y="{y+80}" width="1200" height="14" fill="{F("#f3e2c6", "vert")}"/>'
    out += ''.join(f'<path d="M{x} {y+130} V {y+10} L {x+14} {y-6} L {x+28} {y+10} V {y+130} Z" fill="{F("#fff7ea", "cyl")}"/>' for x in range(-10, 1220, 64))
    return out


def house(x, y):
    return (f'<rect x="{x}" y="{y}" width="230" height="190" fill="{F("#f2b134", "vert")}"/>'
            f'<path d="M{x-24} {y+6} L {x+115} {y-100} L {x+254} {y+6} Z" fill="{F("#c2541b")}"/>'
            f'<rect x="{x+30}" y="{y+50}" width="60" height="60" rx="6" fill="#ffffff"/><rect x="{x+36}" y="{y+56}" width="48" height="48" fill="#bfe3f5"/>'
            f'<rect x="{x+130}" y="{y+70}" width="64" height="120" rx="8" fill="{F("#3d73b8", "vert")}"/><circle cx="{x+182}" cy="{y+132}" r="5" fill="#f2b134"/>')


def label(x, y, t, c='#3a2a20', bg='#ffffff'):
    w = len(t) * 19 + 44
    return (f'<rect x="{x-w/2:.0f}" y="{y-34}" width="{w}" height="50" rx="25" fill="{bg}" stroke="{c}" stroke-width="3"/>'
            f'<text x="{x}" y="{y}" text-anchor="middle" font-family="{FONT}" font-size="28" font-weight="bold" fill="{c}">{t}</text>')


# 1. Winter: snowy yard, bare tree with buds, Nana shows Ezra a bud through a magnifying glass
s = Scene(sky='#c9d9e8')
s.add(snowflakes(), house(900, 300), fence(440))
s.add(ground('#f4f8fc', 600, wave=14))
s.add(maple(360, 640, 1.0, 'winter'))
s.add(bush(150, 640, .8, '#5f8a55'), f'<ellipse cx="160" cy="552" rx="44" ry="13" fill="#ffffff"/><ellipse cx="108" cy="574" rx="30" ry="10" fill="#ffffff"/><ellipse cx="220" cy="580" rx="26" ry="9" fill="#ffffff"/>')
s.add(child(640, 770, .95, left=(-90, -300), right=(54, -120), mouth='oh', winter=True, **EZRA))
s.add(adult(820, 770, 1.0, left=(-80, -300), right=(66, -160), winter=True, **NANA))
s.add('<path d="M566 232 Q 584 228 600 226" stroke="#3a2a20" stroke-width="4" stroke-dasharray="3 9" fill="none" stroke-linecap="round"/><circle cx="550" cy="238" r="16" fill="none" stroke="#3a2a20" stroke-width="3"/>')
s.add(bud_inset(720, 175))
s.add(label(120, 80, 'Winter', '#3d73b8'))
s.save(SLUG, 'boy-and-grandma-look-at-bud-on-bare-tree-in-winter-snow',
       'In a snowy yard Ezra in a red coat and Nana in a purple coat stand by a bare tree with snow on its branches, and a magnifying circle shows a brown bud wrapped in bud scales at the tip of a twig')

# 2. Spring: buds open into little green leaves and pink blossoms
s = Scene(sky='#bfe3f5')
s.add(sun(1090, 100, 48), cloud(520, 110, .8), cloud(840, 180, .6), house(900, 300), fence(440))
s.add(ground('#9ccf6e', 600, wave=14))
s.add(maple(360, 640, 1.0, 'spring'))
s.add(''.join(f'<circle cx="{x}" cy="{y}" r="14" fill="{F(c)}"/><circle cx="{x}" cy="{y}" r="6" fill="#f2b134"/>' for x, y, c in ((90, 700, '#f7b6cf'), (180, 740, '#ffffff'), (1000, 700, '#f2b134'), (1120, 740, '#f7b6cf'), (560, 720, '#ffffff'))))
s.add(child(660, 770, .95, left=(-60, -320), right=(54, -110), mouth='grin', **EZRA))
s.add(adult(860, 770, 1.0, left=(-66, -150), right=(70, -170), **NANA))
s.add(label(120, 80, 'Spring', '#3f8a2a'))
s.save(SLUG, 'tree-buds-open-into-green-leaves-and-blossoms-in-spring',
       'On a sunny spring day the same tree is covered in tiny light green leaves and pink blossoms, and Ezra points up at a branch with a big grin while Nana smiles beside him')

# 3. Summer: a big green crown, picnic in the shade
s = Scene(sky='#9fd3f0')
blanket = (f'<path d="M420 650 L 760 650 L 820 730 L 360 730 Z" fill="{F("#e85d75", "vert")}"/>'
           + ''.join(f'<path d="M{450 + i*60} 650 L {400 + i*70} 730" stroke="#ffffff" stroke-width="10" opacity=".8"/>' for i in range(6)))
lemonade = f'<rect x="-12" y="-28" width="24" height="34" rx="5" fill="#fff59a" stroke="#d9c25a" stroke-width="2"/><circle cx="0" cy="-30" r="7" fill="#f2b134"/>'
s.add(sun(1080, 110, 64), cloud(560, 120, .7), house(900, 300), fence(440))
s.add(ground('#7cc25a', 600, wave=14))
s.add(f'<ellipse cx="440" cy="690" rx="400" ry="70" fill="#2f6b2a" opacity=".35"/>')
s.add(maple(360, 640, 1.0, 'summer'))
s.add(blanket, g(f'<path d="M-40 0 H 40 L 30 40 H -30 Z" fill="{F("#c98b4b", "cyl")}"/><path d="M-34 0 Q 0 -50 34 0" stroke="#c98b4b" stroke-width="7" fill="none"/>', 760, 690))
s.add(child(500, 760, .95, left=(-60, -110), right=(70, -180), mouth='grin', extra=g(lemonade, 70, -170), **EZRA))
s.add(adult(650, 770, 1.0, left=(-70, -280), right=(70, -150), **NANA))
s.add(label(120, 80, 'Summer', '#c2541b'))
s.save(SLUG, 'boy-and-grandma-picnic-in-shade-of-green-tree-in-summer',
       'On a hot summer day Ezra holds a cup of lemonade and Nana waves from a red striped picnic blanket in the cool shade of the tree, now full of big green leaves')

# 4. Fall: red, orange and yellow leaves; Ezra jumps into a leaf pile
s = Scene(sky='#f6d9b0')
s.add(sun(1090, 100, 46, '#ffc14d'), house(900, 300), fence(440))
s.add(ground('#b9c96a', 600, wave=14))
s.add(maple(360, 640, 1.0, 'fall'))
s.add(child(700, 720, .95, left=(-80, -300), right=(80, -300), mouth='grin', **EZRA))
s.add(leaf_pile(700, 770, 400))
s.add(maple_leaf(600, 330, .9, 20, '#d7263d'), maple_leaf(800, 300, .9, -30, '#f2b134'), maple_leaf(720, 260, .8, 60, '#e8742c'))
s.add(falling(10))
s.add(adult(1000, 770, 1.0, left=(-70, -240), right=(66, -150), extra=rake(-80, 0), **NANA))
s.add(''.join(maple_leaf(x, y, .6, r, c) for x, y, r, c in ((140, 700, 10, '#d7263d'), (250, 740, 80, '#f2b134'), (480, 720, -40, '#e8742c'), (880, 740, 30, '#d7263d'))))
s.add(label(120, 80, 'Fall', '#c2541b'))
s.save(SLUG, 'boy-jumps-in-pile-of-red-orange-yellow-leaves-in-fall',
       'In the fall the tree glows red, orange and yellow, leaves drift down, and Ezra leaps into a big leaf pile with both arms up while Nana leans on her rake and laughs')
print('ok')
