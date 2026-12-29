import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import bush
SLUG = 'the-golden-goose'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
SHINE = r'<path d="M[^"]*" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>'
DUM = dict(skin='#f1c29b', hair='#c9772f', shirt='#3d8f6a', pants='#8d5a2b', shoes='#5a3a22', pony=False)
GREY = dict(skin='#e7b48c', hair='#c9c6c0', top='#8a8f98', skirt='#6b6f78', glasses=False, bun=False)
GOLD = '#f2c230'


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


KID_M = {'oh': '<ellipse cx="0" cy="-236" rx="9" ry="12" fill="#8a3a2a"/>', 'grin': '<path d="M-15 -243 Q 0 -218 15 -243 Z" fill="#8a3a2a"/>'}
BIG_M = {'oh': '<ellipse cx="0" cy="-298" rx="9" ry="12" fill="#8a3a2a"/>', 'grin': '<path d="M-17 -306 Q 0 -280 17 -306 Z" fill="#8a3a2a"/>'}


def child(x, base, s=1, look=None, left=None, right=None, mouth='smile', extra='', front=''):
    out = re.sub(SHINE, '', kid(x, base, s, **look))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out); out = _extra(out, KID_M[mouth])
    if extra: out = _extra(out, extra)
    out = _repose(out, look['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    return _extra(out, front) if front else out


def adult(x, base, s=1, look=None, left=None, right=None, mouth='smile', extra='', front=''):
    out = re.sub(SHINE, '', grown_up(x, base, s, **look))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-15 -304 Q 0 -290 15 -304"[^>]*/>', '', out); out = _extra(out, BIG_M[mouth])
    if extra: out = _extra(out, extra)
    out = _repose(out, look['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)
    return _extra(out, front) if front else out


def dummling(x, base, s=1, **kw):
    hair = ''.join(f'<ellipse cx="{cx}" cy="-322" rx="16" ry="12" fill="{F(DUM["hair"])}" transform="rotate({r} {cx} -322)"/>' for cx, r in ((-38, -30), (-14, -10), (12, 10), (36, 30)))
    return child(x, base, s, DUM, extra=hair + kw.pop('extra', ''), **kw)


def grey_man(x, base, s=1, **kw):
    hood = (f'<path d="M-66 -330 Q -60 -420 0 -470 Q 60 -420 66 -330 Q 0 -380 -66 -330 Z" fill="{F("#7a808a")}"/>')
    beard = f'<path d="M-46 -312 Q -40 -230 0 -210 Q 40 -230 46 -312 Q 20 -290 0 -292 Q -20 -290 -46 -312 Z" fill="{F("#e9e6e0")}"/>'
    return adult(x, base, s, GREY, extra=hood + beard + kw.pop('extra', ''), **kw)


def goose(x, base, s=1, flip=False, sparkle=True):
    """Our own golden goose: round body, long neck, orange beak (faces right)."""
    sp = ''.join(f'<path d="M{px} {py-14} L {px+4} {py-4} L {px+14} {py} L {px+4} {py+4} L {px} {py+14} L {px-4} {py+4} L {px-14} {py} L {px-4} {py-4} Z" fill="#fffbe0"/>'
                 for px, py in ((-90, -150), (70, -200), (-30, -40))) if sparkle else ''
    inner = (shadow(0, 0, 80) +
             f'<path d="M-30 -20 L -30 0 M20 -20 L 20 0" stroke="#e8742c" stroke-width="8" stroke-linecap="round"/>'
             f'<path d="M-44 0 h 22 M6 0 h 26" stroke="#e8742c" stroke-width="8" stroke-linecap="round"/>'
             f'<path d="M-90 -70 Q -110 -60 -96 -90 Z" fill="{F(GOLD)}"/>'
             f'<ellipse cx="-10" cy="-62" rx="84" ry="50" fill="{F(GOLD)}"/>'
             f'<path d="M-50 -76 Q -10 -110 40 -70 Q 0 -60 -50 -76 Z" fill="{F(_mix(GOLD, -.12))}"/>'
             f'<path d="M-40 -70 Q -10 -88 24 -70 M-34 -60 Q -6 -76 20 -60" stroke="#c99a10" stroke-width="3" fill="none"/>'
             f'<path d="M50 -80 Q 70 -110 58 -150" stroke="{GOLD}" stroke-width="30" fill="none" stroke-linecap="round"/>'
             f'<circle cx="62" cy="-160" r="26" fill="{F(GOLD)}"/>'
             f'<path d="M84 -166 L 112 -158 L 84 -148 Z" fill="{F("#e8742c")}"/>'
             f'<circle cx="68" cy="-166" r="5" fill="#3a2a20"/><circle cx="70" cy="-168" r="1.8" fill="#fff"/>' + sp)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


def pine(x, base, s=1, c='#3f7f4a'):
    return g(shadow(0, 0, 70) + f'<rect x="-14" y="-60" width="28" height="60" fill="{F("#7a4e2a", "cyl")}"/>'
             f'<path d="M-90 -60 L 0 -200 L 90 -60 Z" fill="{F(c)}"/><path d="M-74 -140 L 0 -270 L 74 -140 Z" fill="{F(_mix(c, .08))}"/><path d="M-56 -220 L 0 -330 L 56 -220 Z" fill="{F(_mix(c, .14))}"/>', x, base, s)


def old_tree(x, base, s=1):
    roots = ''.join(f'<path d="M{a} 0 Q {a*1.6} -10 {a*2.4} 6" stroke="#6b4423" stroke-width="18" fill="none" stroke-linecap="round"/>' for a in (-40, 40))
    return g(shadow(0, 4, 140) + roots + f'<path d="M-50 0 Q -40 -150 -30 -260 L 30 -260 Q 40 -150 50 0 Z" fill="{F("#7a4e2a", "cyl")}"/>'
             f'<ellipse cx="0" cy="-120" rx="14" ry="22" fill="#4a2e18"/>'
             f'<circle cx="-90" cy="-300" r="90" fill="{F("#5f8f3a")}"/><circle cx="80" cy="-310" r="95" fill="{F("#6a9a42")}"/><circle cx="0" cy="-390" r="100" fill="{F("#578a35")}"/>', x, base, s)


def cake(x, y, s=1, plain=False):
    return g(f'<ellipse cx="0" cy="10" rx="46" ry="12" fill="#ffffff"/><path d="M-38 6 V -18 Q 0 -30 38 -18 V 6 Q 0 16 -38 6 Z" fill="{F("#c98b4b", "cyl")}"/>'
             f'<ellipse cx="0" cy="-18" rx="38" ry="10" fill="{F("#b07a40" if plain else "#f4c98a")}"/>' + ('' if plain else ''.join(f'<circle cx="{cx}" cy="-19" r="4" fill="#d7263d"/>' for cx in (-18, 0, 18))), x, y, s)


def bottle(x, y, s=1):
    return g(f'<path d="M-14 0 V -44 Q -14 -54 -6 -58 V -70 H 6 V -58 Q 14 -54 14 -44 V 0 Z" fill="{F("#ffffff", "cyl")}" stroke="#9aa6b2" stroke-width="2"/><rect x="-8" y="-78" width="16" height="10" rx="3" fill="#c98b4b"/>', x, y, s)


def crown(y=-330, c='#f2b134'):
    return (f'<path d="M-40 {y} L -44 {y-44} L -20 {y-22} L 0 {y-52} L 20 {y-22} L 44 {y-44} L 40 {y} Z" fill="{F(c)}"/>'
            f'<circle cx="0" cy="{y-14}" r="6" fill="#d7263d"/><circle cx="-26" cy="{y-10}" r="4" fill="#3d8fd1"/><circle cx="26" cy="{y-10}" r="4" fill="#3d8fd1"/>')


def label(x, y, t, c='#3a2a20', size=26):
    return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{t}</text>'


def speech(x, y, t, w=None, tail=(0, 40)):
    w = w or len(t) * 17 + 50
    tx, ty = tail
    return (f'<path d="M{x-14} {y+20} L {x+tx} {y+ty+20} L {x+16} {y+20} Z" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-w/2}" y="{y-34}" width="{w}" height="58" rx="26" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-18}" y="{y+14}" width="36" height="10" fill="#ffffff"/>'
            f'<text x="{x}" y="{y+4}" text-anchor="middle" font-family="{FONT}" font-size="28" font-weight="bold" fill="#3a2a20">{t}</text>')


# the chain of people who got stuck, in order from the goose backwards
GIRLS = [dict(skin='#f1c29b', hair='#8a5a2b', shirt='#e85d75', pants='#5b4a7a', shoes='#3a2a20', pony=True),
         dict(skin='#f1c29b', hair='#8a5a2b', shirt='#f2b134', pants='#5b4a7a', shoes='#3a2a20', pony=True),
         dict(skin='#f1c29b', hair='#8a5a2b', shirt='#8e6bbf', pants='#5b4a7a', shoes='#3a2a20', pony=True)]
PARSON = dict(skin='#e7b48c', hair='#6b6f78', top='#2f3640', skirt='#2f3640', glasses=True, bun=False)
SEXTON = dict(skin='#c68a5e', hair='#3a2a20', top='#8d5a2b', skirt='#5a3a22', glasses=False, bun=False)
WORKERS = [dict(skin='#a8704a', hair='#2b1a10', top='#3d73b8', skirt='#6b5a3a', glasses=False, bun=False),
           dict(skin='#e7b48c', hair='#b8862b', top='#d7263d', skirt='#6b5a3a', glasses=False, bun=False)]


def hoe(x1, y1, x2, y2):
    return (f'<path d="M{x1} {y1} L {x2} {y2}" stroke="#8d5a2b" stroke-width="8" stroke-linecap="round"/>'
            f'<path d="M{x2} {y2} l -6 -24 l 22 4 Z" fill="#8a8f98"/>')


def chain(base, x0, gap, s_kid=.62, s_ad=.56, mouths=None):
    """Draw the chain right to left starting at x0: 3 girls, parson, sexton, 2 workers, linked hand to hand."""
    out, x = [], x0
    people = [('k', GIRLS[0]), ('k', GIRLS[1]), ('k', GIRLS[2]), ('a', PARSON), ('a', SEXTON), ('a', WORKERS[0]), ('a', WORKERS[1])]
    mouths = mouths or ['oh', 'grin', 'oh', 'oh', 'grin', 'oh', 'grin']
    for i, (kind, look) in enumerate(people):
        if kind == 'k':
            out.append(child(x, base, s_kid, look, left=(-86, -150), right=(86, -150), mouth=mouths[i]))
        else:
            extra = hoe(-40, -120, -60, -330) if look in WORKERS else ''
            out.append(adult(x, base, s_ad, look, left=(-96, -190), right=(96, -190), mouth=mouths[i], front=extra))
        x -= gap
    return out


# 1. In the forest Dummling shares his plain cake with the little grey man, beside the old tree
s = Scene(sky='#cfe6c8')
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="#b7d8b0" opacity=".4"/>')
s.add(pine(80, 520, .9, '#4a8a55'), pine(240, 500, .7, '#3f7f4a'), pine(1150, 520, .9), pine(1010, 500, .65, '#4a8a55'))
s.add(ground('#8fbf6a', 520))
s.add(old_tree(840, 600, 1.0))
s.add(bush(80, 700, .7, '#5f9e45'))
s.add(f'<ellipse cx="820" cy="600" rx="40" ry="10" fill="#3a2a20" opacity=".25"/>' + g(f'<path d="M-30 -8 L 20 -40 L 26 -30 L -24 2 Z" fill="#8a8f98"/><path d="M14 -30 L 70 40" stroke="#8d5a2b" stroke-width="8" stroke-linecap="round"/>', 690, 640))
s.add(g(f'<rect x="-120" y="-40" width="240" height="40" rx="18" fill="{F("#8d5a2b", "vert")}"/><ellipse cx="120" cy="-20" rx="18" ry="20" fill="#c98b4b"/>', 420, 740))
s.add(grey_man(560, 760, .6, left=(-70, -170), right=(-120, -200), mouth='grin', front=bottle(-120, -194, 1.2)))
s.add(dummling(330, 760, 1.0, left=(-60, -110), right=(110, -190), mouth='grin', front=cake(122, -200, .9, plain=True)))
s.add(speech(330, 250, 'Let us share!', tail=(0, 40)))
s.save(SLUG, 'young-man-shares-cake-with-little-grey-man-under-old-tree-in-forest',
       'In a green forest beside a huge old tree, Dummling in a green shirt smiles and holds out his plain, dry little cake to a tiny old man with a long white beard, a gray hood and a bottle, saying let us share, with his axe resting nearby')

# 2. The funny parade: Dummling carries the golden goose, and seven people are stuck in a line behind him
s = Scene(sky='#bfe3f5')
s.add(sun(1110, 90, 42), cloud(200, 80, .7), cloud(620, 60, .55))
s.add(ground('#9ccf6e', 470))
s.add(f'<path d="M0 640 Q 600 600 1200 650 V 760 Q 600 720 0 760 Z" fill="{F("#e2c58f", "vert")}"/>')
s.add(f'<path d="M30 470 L 30 420 L 80 380 L 130 420 L 130 470 Z" fill="{F("#f4ecd8")}"/><path d="M20 425 L 80 372 L 140 425" stroke="#b8462c" stroke-width="14" fill="none" stroke-linecap="round"/>'
      f'<rect x="65" y="430" width="28" height="40" fill="#8d5a2b"/><rect x="77" y="330" width="8" height="50" fill="#8a8f98"/>')
s.add(bush(1150, 520, .6))
s.add(*chain(760, 880, 122))
s.add(dummling(1040, 760, .78, left=(-50, -150), right=(70, -150), mouth='grin', extra=goose(-60, -60, .7)))
s.add(speech(740, 220, 'Let go! We are stuck!', tail=(40, 40)))
s.save(SLUG, 'young-man-with-golden-goose-leads-line-of-seven-stuck-people-down-country-road',
       'On a country road Dummling walks ahead with a shining golden goose under his arm, and behind him seven people are stuck together hand to hand: three sisters in pink, yellow and purple, the parson in black, the sexton in brown, and two farm workers with hoes, all shouting let go, we are stuck')

# 3. At the castle the serious princess bursts out laughing, and the king is amazed
s = Scene(sky='#bfe3f5')
s.add(cloud(120, 70, .6), cloud(1000, 60, .7))
castle = (f'<rect x="200" y="160" width="800" height="380" fill="{F("#d9d2c5", "vert")}"/>'
          + ''.join(f'<rect x="{x}" y="130" width="50" height="40" fill="#d9d2c5"/>' for x in range(200, 1000, 90))
          + f'<rect x="130" y="80" width="150" height="460" fill="{F("#cfc7b8", "cyl")}"/><rect x="920" y="80" width="150" height="460" fill="{F("#cfc7b8", "cyl")}"/>'
          + f'<path d="M115 80 L 205 -10 L 295 80 Z" fill="{F("#3d73b8")}"/><path d="M905 80 L 995 -10 L 1085 80 Z" fill="{F("#3d73b8")}"/>'
          + f'<path d="M520 540 V 400 Q 600 330 680 400 V 540 Z" fill="{F("#8d5a2b", "vert")}"/>'
          + ''.join(f'<path d="M{x} 300 V 250 Q {x+25} 220 {x+50} 250 V 300 Z" fill="#5a6f8a"/>' for x in (330, 820, 180, 970)))
s.add(castle)
s.add(f'<path d="M205 -10 V -60" stroke="#8d5a2b" stroke-width="5"/><path d="M205 -60 L 250 -48 L 205 -36 Z" fill="#d7263d"/>')
s.add(ground('#9ccf6e', 540))
s.add(*chain(780, 520, 74, .42, .38, ['grin', 'grin', 'oh', 'oh', 'grin', 'grin', 'oh']))
s.add(dummling(640, 780, .62, left=(-50, -150), right=(70, -150), mouth='grin', extra=goose(-60, -60, .7)))
s.add(adult(1080, 780, .8, dict(skin='#e7b48c', hair='#ffffff', top='#7a3a9a', skirt='#5b2a72', glasses=False, bun=False), left=(-70, -300), right=(70, -300), mouth='oh',
            extra=crown(-390, '#f2b134') + f'<path d="M-40 -312 Q -36 -250 0 -240 Q 36 -250 40 -312 Q 0 -300 -40 -312 Z" fill="{F("#ffffff")}"/>'))
s.add(child(880, 780, .85, dict(skin='#f1c29b', hair='#5a3a22', shirt='#e85d9a', pants='#e85d9a', shoes='#7a3a9a', pony=True), left=(-60, -230), right=(70, -100), mouth='grin',
            extra=crown(-326, '#f2b134') + f'<path d="M-44 -86 Q 0 -60 44 -86 L 66 -10 Q 0 6 -66 -10 Z" fill="{F("#e85d9a")}"/>'))
s.add(label(880, 330, 'Ha ha ha!', '#b8336a', 44))
s.save(SLUG, 'serious-princess-laughs-at-golden-goose-parade-in-front-of-castle',
       'In front of a stone castle with blue towers, the princess in a pink gown and gold crown bursts out laughing, ha ha ha, and the white bearded king throws up his hands in surprise, as Dummling arrives with the golden goose and the long line of seven stuck people behind him')
print('ok')
