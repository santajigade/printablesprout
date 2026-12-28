import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import bush, walker, sitter, face
SLUG = 'the-gingerbread-man'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
GRANNY = dict(skin='#f1c29b', hair='#e8e4de', top='#7a5ca8', skirt='#5b4a7a', glasses=True, bun=True)
GRANDPA = dict(skin='#e0ac82', hair='#e8e4de', top='#3d73b8', skirt='#6b4a2d', glasses=False, bun=False)
FARM1 = dict(skin='#a8704a', hair='#2b1a10', top='#d7263d', skirt='#3d5a80', glasses=False, bun=False)
FARM2 = dict(skin='#f1c29b', hair='#c2541b', top='#7cb342', skirt='#6b4a2d', glasses=False, bun=True)
GINGER = '#b5651d'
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


def apron(pocket_gb=False):
    out = (f'<path d="M-36 -236 L 36 -236 L 50 -116 Q 0 -104 -50 -116 Z" fill="{F("#fff7ea", "vert")}"/>'
           f'<path d="M-36 -236 Q 0 -260 36 -236" stroke="#fff7ea" stroke-width="6" fill="none"/>')
    if pocket_gb:
        out += g(gb_head(), 0, -204, .82)
    out += f'<path d="M-28 -176 H 28 V -140 Q 0 -128 -28 -140 Z" fill="{F("#f2b134", "vert")}"/>'
    return out


def cap():
    return (f'<path d="M-62 -360 Q -60 -410 0 -412 Q 60 -410 62 -360 Z" fill="{F("#6b4a2d")}"/>'
            f'<path d="M20 -366 Q 70 -372 92 -356 Q 60 -350 20 -356 Z" fill="{_mix("#6b4a2d", -.2)}"/>')


def mustache():
    return '<path d="M-30 -312 Q -16 -324 0 -314 Q 16 -324 30 -312 Q 16 -302 0 -308 Q -16 -302 -30 -312 Z" fill="#f4f1ea"/>'


def straw_hat():
    return (f'<ellipse cx="0" cy="-376" rx="92" ry="18" fill="{F("#f2d27a")}"/>'
            f'<path d="M-50 -378 Q -48 -432 0 -436 Q 48 -432 50 -378 Z" fill="{F("#e8c25a")}"/>'
            f'<rect x="-50" y="-394" width="100" height="12" fill="#d7263d"/>')


def rake(h=300):
    return (f'<path d="M0 0 V {-h}" stroke="#b97a45" stroke-width="9" stroke-linecap="round"/>'
            f'<path d="M-36 {-h} H 36" stroke="#7a7a86" stroke-width="8" stroke-linecap="round"/>'
            + ''.join(f'<path d="M{-32 + k*16} {-h} v -22" stroke="#7a7a86" stroke-width="5" stroke-linecap="round"/>' for k in range(5)))


def person(x, base, s=1, look=None, left=None, right=None, extra='', mouth='smile', **kw):
    out = re.sub(SHINE, '', grown_up(x, base, s, **kw))
    if mouth == 'oh':
        out = re.sub(r'<path d="M-15 -304 Q 0 -290 15 -304"[^>]*/>', '', out)
        out = _extra(out, '<ellipse cx="0" cy="-298" rx="10" ry="13" fill="#8a3a2a"/>')
    elif mouth == 'grin':
        out = re.sub(r'<path d="M-15 -304 Q 0 -290 15 -304"[^>]*/>', '', out)
        out = _extra(out, '<path d="M-17 -306 Q 0 -280 17 -306 Z" fill="#8a3a2a"/>')
    if extra: out = _extra(out, extra)
    out = _repose(out, kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)
    return out


def granny(x, base, s=1, pocket_gb=False, **kw):
    return person(x, base, s, extra=apron(pocket_gb), **dict(GRANNY, **kw))


def grandpa(x, base, s=1, **kw):
    return person(x, base, s, extra=mustache() + cap(), **dict(GRANDPA, **kw))


def farmer(x, base, s=1, who=FARM1, **kw):
    return person(x, base, s, extra=straw_hat(), **dict(who, **kw))


def gb_head():
    return (f'<circle cx="0" cy="0" r="44" fill="{F(GINGER)}"/>'
            f'<path d="M-30 -22 Q 0 -44 30 -22" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="2 9"/>'
            f'<ellipse cx="-15" cy="-6" rx="6.5" ry="8.5" fill="#3a2a20"/><ellipse cx="15" cy="-6" rx="6.5" ry="8.5" fill="#3a2a20"/>'
            f'<circle cx="-13" cy="-9" r="2.4" fill="#fff"/><circle cx="17" cy="-9" r="2.4" fill="#fff"/>'
            f'<circle cx="-27" cy="10" r="7" fill="#f28b8b" opacity=".6"/><circle cx="27" cy="10" r="7" fill="#f28b8b" opacity=".6"/>'
            f'<path d="M-15 14 Q 0 28 15 14" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round"/>')


def gb(x, base, s=1, run=0, arms='out', r=0, flip=False):
    """Our own gingerbread man: raisin eyes, icing smile and trim, three candy buttons. About 230 px tall at s=1."""
    a = 26 * run
    def limb(x1, y1, x2, y2, w=30):
        return (f'<path d="M{x1} {y1} L {x2} {y2}" stroke="{_mix(GINGER, -.08)}" stroke-width="{w}" stroke-linecap="round"/>'
                f'<path d="M{x2 - (x2-x1)*0.18:.0f} {y2 - (y2-y1)*0.18 - 9:.0f} q 5 9 0 18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>')
    if run:
        legs = limb(-14, -70, -52, -12) + limb(14, -70, 46, -24)
    else:
        legs = limb(-14, -70, -30, -14) + limb(14, -70, 30, -14)
    arm_pts = {'out': ((-34, -128, -84, -150), (34, -128, 84, -150)),
               'up': ((-34, -128, -70, -196), (34, -128, 70, -196)),
               'run': ((-34, -128, -80, -104), (34, -128, 78, -170)),
               'reach': ((-34, -128, -78, -112), (34, -128, 86, -126))}[arms]
    inner = (shadow(0, -2, 52) + legs +
             f'<path d="M-40 -150 Q -46 -78 -26 -66 L 26 -66 Q 46 -78 40 -150 Q 0 -166 -40 -150 Z" fill="{F(GINGER)}"/>'
             + limb(*arm_pts[0]) + limb(*arm_pts[1]) +
             ''.join(f'<circle cx="0" cy="{cy}" r="8" fill="{F(c)}"/>' for cy, c in ((-138, '#d7263d'), (-114, '#7cb342'), (-90, '#d7263d')))
             + g(gb_head(), 0, -196))
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s, r)


def cow(x, base, s=1, run=1, flip=False):
    inner = walker(0, 0, 1, '#f4f1ea', '#f2c4c4', ears='round', run=run, snout=True)
    spots = ('<ellipse cx="-40" cy="-140" rx="30" ry="20" fill="#3a2a20" opacity=".85"/>'
             '<ellipse cx="30" cy="-118" rx="22" ry="14" fill="#3a2a20" opacity=".85"/>'
             '<path d="M70 -238 q -16 -20 -4 -34 M138 -238 q 16 -20 4 -34" stroke="#e8d9b8" stroke-width="10" fill="none" stroke-linecap="round"/>')
    inner = re.sub(r'<path d="M-96 -128 Q -170 -130 -184 -200(?:\.0)?" stroke="([^"]+)" stroke-width="36"', r'<path d="M-96 -128 Q -150 -120 -160 -60" stroke="\1" stroke-width="10"', inner, count=1)
    spots += '<ellipse cx="-160" cy="-56" rx="12" ry="18" fill="#3a2a20"/>'
    i0 = inner.index('<g transform="translate(104,')
    inner = inner[:i0] + spots + inner[i0:]
    body = f'<g transform="scale(-1,1)">{inner}</g>' if flip else inner
    return g(body, x, base, s)


def pig(x, base, s=1, run=1, flip=False):
    inner = walker(0, 0, 1, '#f2a7b8', '#f7c6d1', ears='pointy', run=run, snout=True)
    inner = re.sub(r'<path d="M-96 -128 Q -170 -130 -184 -200(?:\.0)?" stroke="[^"]+" stroke-width="36"[^>]*/>',
                   '<path d="M-100 -130 q -36 -6 -36 -34 q 0 -20 18 -16 q 14 6 0 22" stroke="#e98aa0" stroke-width="9" fill="none" stroke-linecap="round"/>', inner, count=1)
    snout = ('<ellipse cx="104" cy="-174" rx="24" ry="17" fill="#e98aa0"/>'
             '<ellipse cx="96" cy="-174" rx="4" ry="6" fill="#8a3a4a"/><ellipse cx="112" cy="-174" rx="4" ry="6" fill="#8a3a4a"/>')
    k = inner.rindex('</g>'); inner = inner[:k] + snout + inner[k:]
    body = f'<g transform="scale(-1,1)">{inner}</g>' if flip else inner
    return g(body, x, base, s)


def fox(x, base, s=1, flip=False, paw=False):
    inner = sitter(0, 0, 1, '#e8742c', '#fff3e6', ears='pointy', snout=True)
    if paw:
        inner = _extra(inner, f'<path d="M30 -110 Q 80 -140 96 -190" stroke="#e8742c" stroke-width="26" fill="none" stroke-linecap="round"/><ellipse cx="98" cy="-196" rx="18" ry="14" fill="{F("#3a2a20")}"/>')
    body = f'<g transform="scale(-1,1)">{inner}</g>' if flip else inner
    return g(body, x, base, s)


def cottage(x, base, w=300, h=210, wall='#f3e2c6', roof='#c2541b', lit=False):
    win = '#ffe08a' if lit else '#bfe3f5'
    return (shadow(x + w / 2, base + 2, w * 0.55, 14, .18) +
            f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" fill="{F(wall, "vert")}"/>'
            f'<path d="M{x-26} {base-h+8} L {x+w/2} {base-h-120} L {x+w+26} {base-h+8} Z" fill="{F(roof)}"/>'
            f'<rect x="{x+w-90}" y="{base-h-110}" width="36" height="70" fill="{F("#9a8f84", "cyl")}"/>'
            f'<rect x="{x+30}" y="{base-h+50}" width="74" height="64" rx="6" fill="{win}" stroke="#ffffff" stroke-width="6"/>'
            f'<rect x="{x+w-110}" y="{base-130}" width="76" height="130" rx="8" fill="{F("#8d5a2b", "vert")}"/><circle cx="{x+w-46}" cy="{base-62}" r="5" fill="#f2b134"/>')


def barn(x, base, w=260, h=200):
    return (shadow(x + w / 2, base + 2, w * 0.55, 14, .18) +
            f'<path d="M{x} {base} V {base-h} L {x+w*0.2} {base-h-70} H {x+w*0.8} L {x+w} {base-h} V {base} Z" fill="{F("#c0392b", "vert")}"/>'
            f'<rect x="{x+w*0.3}" y="{base-120}" width="{w*0.4}" height="120" fill="#7a2a20"/>'
            f'<path d="M{x+w*0.3} {base-120} L {x+w*0.7} {base} M{x+w*0.7} {base-120} L {x+w*0.3} {base}" stroke="#ffffff" stroke-width="6"/>'
            f'<rect x="{x+w*0.3}" y="{base-120}" width="{w*0.4}" height="120" fill="none" stroke="#ffffff" stroke-width="6"/>'
            f'<rect x="{x+w*0.4}" y="{base-h-30}" width="{w*0.2}" height="40" fill="#f2d27a" stroke="#ffffff" stroke-width="5"/>')


def stove(x, base, open_=True):
    out = (shadow(x + 120, base, 150, 14, .2) +
           f'<rect x="{x}" y="{base-240}" width="240" height="240" rx="12" fill="{F("#4a4a5e", "vert")}"/>'
           f'<rect x="{x-10}" y="{base-256}" width="260" height="22" rx="8" fill="{F("#3a3a44", "vert")}"/>'
           f'<rect x="{x+150}" y="{base-420}" width="50" height="170" fill="{F("#3a3a44", "cyl")}"/>'
           f'<rect x="{x+30}" y="{base-200}" width="180" height="130" rx="10" fill="#2a2a34"/>')
    if open_:
        out += (f'<rect x="{x+42}" y="{base-188}" width="156" height="106" rx="8" fill="{F("#f2a33a")}"/>'
                f'<path d="M{x+30} {base-70} L {x+10} {base-20} L {x+230} {base-20} L {x+210} {base-70} Z" fill="{F("#5a5a6e", "vert")}"/>'
                f'<rect x="{x+60}" y="{base-92}" width="120" height="10" rx="4" fill="#9a9aa6"/>')
    out += ''.join(f'<circle cx="{x+60+i*60}" cy="{base-224}" r="9" fill="#c9ced6"/>' for i in range(3))
    return out


def speech(x, y, t, tail=(0, 40), size=28):
    w = len(t) * size * 0.58 + 50
    tx, ty = tail
    return (f'<path d="M{x-14} {y+20} L {x+tx} {y+ty+20} L {x+16} {y+20} Z" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-w/2:.0f}" y="{y-34}" width="{w:.0f}" height="58" rx="26" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-18}" y="{y+14}" width="36" height="10" fill="#ffffff"/>'
            f'<text x="{x}" y="{y+4}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="#3a2a20">{t}</text>')


def trees(xs, base, c='#4f8a3c'):
    return ''.join(f'<rect x="{x-10}" y="{base-90}" width="20" height="90" fill="{F("#7a4e2d", "cyl")}"/><circle cx="{x}" cy="{base-140}" r="{60 + (i % 2)*14}" fill="{F(c if i % 2 else _mix(c, .12))}"/>' for i, x in enumerate(xs))


# 1. In the cottage kitchen the gingerbread man hops out of the open oven
s = Scene(sky='#f6e7d0')
s.add(f'<rect x="0" y="580" width="1200" height="220" fill="{F("#c49a6c", "vert")}"/>')
s.add(''.join(f'<path d="M{x} 580 V 800" stroke="#a87e52" stroke-width="3"/>' for x in range(0, 1200, 110)))
s.add(window(820, 120, 260, 200, '#ffffff', '#bfe3f5'), bush(900, 300, .5, '#5f9e45'))
s.add(f'<rect x="760" y="390" width="400" height="24" rx="8" fill="{F("#d39a62", "vert")}"/>'
      f'<rect x="790" y="414" width="22" height="200" fill="{F("#b97a45", "cyl")}"/><rect x="1110" y="414" width="22" height="200" fill="{F("#b97a45", "cyl")}"/>'
      f'<ellipse cx="930" cy="384" rx="80" ry="14" fill="#e8e4de"/><ellipse cx="930" cy="378" rx="70" ry="10" fill="#c98b4b"/>'
      f'<rect x="1020" y="340" width="70" height="46" rx="10" fill="{F("#3d8fd1", "cyl")}"/>')
s.add(stove(60, 700))
s.add(gb(470, 520, 1.0, run=1, arms='up', r=12))
s.add(''.join(f'<path d="M{350 + i*26} 470 q 12 -20 0 -40" stroke="#e8c25a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>' for i in range(3)))
s.add(granny(700, 770, 1.0, left=(-80, -330), right=(70, -330), mouth='oh'))
s.add(grandpa(980, 780, .95, left=(-66, -170), right=(80, -300), mouth='oh'))
s.add(speech(470, 120, 'Hop, hop! Off I go!', tail=(0, 40)))
s.save(SLUG, 'gingerbread-man-hops-out-of-oven-as-old-woman-and-old-man-gasp',
       'In a cozy cottage kitchen a gingerbread man with raisin eyes, an icing smile and three candy buttons hops out of the open oven, while the little old woman in her apron and the little old man in his cap gasp in surprise')

# 2. The chase down the country road: old woman, old man, two farmers, a cow and a pig
s = Scene(sky='#bfe3f5')
s.add(sun(1100, 90, 46), cloud(180, 90, .7), cloud(620, 70, .5))
s.add(f'<path d="M0 360 Q 300 320 600 360 T 1200 350 V 800 H 0 Z" fill="{F("#9ccf6e", "vert")}"/>')
s.add(barn(60, 400, 220, 160), ''.join(f'<path d="M{x} 380 l 10 -60 l 10 60 Z" fill="#e8c25a"/>' for x in range(330, 560, 34)))
s.add(f'<path d="M-20 800 Q 300 640 600 650 T 1220 560 L 1220 640 Q 900 700 620 740 T 120 820 Z" fill="{F("#e6cf9c", "vert")}"/>')
s.add(granny(110, 790, .62, left=(-70, -260), right=(80, -240)))
s.add(grandpa(220, 770, .62, left=(-70, -250), right=(80, -260)))
s.add(farmer(360, 760, .6, FARM1, left=(-66, -170), right=(70, -260)))
s.add(farmer(470, 745, .6, FARM2, left=(-66, -170), right=(70, -260)))
s.add(cow(650, 730, .6))
s.add(pig(840, 700, .55))
s.add(gb(1040, 660, .75, run=1, arms='run'))
s.add(speech(1000, 380, 'You cannot catch me!', tail=(20, 60), size=26))
s.save(SLUG, 'gingerbread-man-runs-from-old-couple-farmers-cow-and-pig',
       'On a sunny country road the gingerbread man runs ahead calling You cannot catch me, while the little old woman, the little old man, two farmers in straw hats, a spotted cow and a pink pig all run after him past a red barn and a hay field')

# 3. At the edge of the woods a sly fox calls the gingerbread man closer
s = Scene(sky='#cfe3c8')
s.add(f'<path d="M0 470 Q 300 440 600 470 T 1200 460 V 800 H 0 Z" fill="{F("#7cb342", "vert")}"/>')
s.add(trees((60, 200, 340, 900, 1040, 1160), 480))
s.add(bush(470, 520, .8, '#4f8a3c'), bush(760, 520, .7, '#5f9e45'))
s.add(f'<path d="M260 800 Q 560 600 900 560 L 1000 560 Q 700 640 520 800 Z" fill="{F("#e6cf9c", "vert")}"/>')
s.add(fox(420, 720, 1.05, paw=True))
s.add(gb(760, 720, .95, arms='reach', r=-8))
s.add(speech(380, 190, 'Come closer, little one!', tail=(10, 40)))
s.add(''.join(f'<path d="M{x} 540 q 6 -14 12 0" stroke="#3a6a2a" stroke-width="3" fill="none"/>' for x in (120, 600, 980, 1100)))
s.save(SLUG, 'sly-fox-calls-gingerbread-man-closer-at-edge-of-woods',
       'At the edge of the woods a smiling orange fox sits and waves one paw, saying Come closer, little one, as the gingerbread man tiptoes toward him on the path')

# 4. Safe at home: the gingerbread man rides in the old woman's apron pocket, the fox runs off
s = Scene(sky='#f6c59a')
s.add(sun(1080, 300, 60, '#ffb14d'))
s.add(f'<path d="M0 470 Q 300 440 600 470 T 1200 460 V 800 H 0 Z" fill="{F("#9ccf6e", "vert")}"/>')
s.add(trees((1080, 1170), 490, '#4f8a3c'))
s.add(g(walker(0, 0, 1, '#e8742c', '#fff3e6', ears='pointy', tail_tip='#ffffff', run=1, snout=True), 1080, 560, .4))
s.add(cottage(60, 520, 300, 200, lit=True))
s.add(granny(470, 770, 1.0, pocket_gb=True, left=(-60, -190), right=(60, -190), mouth='grin'))
s.add(grandpa(640, 770, .95, left=(-60, -200), right=(80, -300), mouth='grin'))
s.add(farmer(800, 720, .7, FARM1, left=(-66, -170), right=(70, -280)))
s.add(farmer(920, 720, .7, FARM2, left=(-66, -280), right=(70, -170)))
s.add(cow(300, 790, .55, run=0))
s.add(pig(1020, 780, .5, run=0, flip=True))
s.add(speech(330, 120, 'I will stay close to you!', tail=(100, 380)))
s.save(SLUG, 'gingerbread-man-safe-in-old-womans-apron-pocket-as-fox-runs-away',
       'At sunset by the cottage the gingerbread man peeks out of the little old woman\'s apron pocket saying I will stay close to you, while the little old man, two farmers, the cow and the pig smile and the fox runs off into the woods')
print('ok')
