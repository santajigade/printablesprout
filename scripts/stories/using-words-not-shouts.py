import sys, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import walker, sitter
SLUG = 'using-words-not-shouts'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
NICO = dict(skin='#c68a5e', hair='#22160f', shirt='#2f7fc1', pants='#4a4a5e', shoes='#e8742c', pony=False)
ADA = dict(skin='#f3cfae', hair='#e0a23a', shirt='#8e5bbf', pants='#2d4f6b', shoes='#7a2e3a', pony=True)
DAD = dict(skin='#b97b52', hair='#22160f', top='#3f9d6b', skirt='#3a4a66', glasses=False, bun=False)
CAT, CAT_BELLY = '#8f8f99', '#e6e2dc'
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


def _add(out, extra):
    k = out.rindex('</g>'); return out[:k] + extra + out[k:]


MOUTH = '<path d="M-13 -242 Q 0 -230 13 -242" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>'


def child(x, base, s=1, left=None, right=None, mouth='smile', brows=None, hot=False, hat=None, fists=False, **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if mouth != 'smile':
        out = out.replace(MOUTH, '', 1)
        out = _add(out, {'shout': '<path d="M-20 -248 Q 0 -256 20 -248 Q 18 -214 0 -212 Q -18 -214 -20 -248 Z" fill="#7a2a22"/><ellipse cx="0" cy="-222" rx="9" ry="6" fill="#e8737a"/>',
                         'talk': '<path d="M-12 -242 Q 0 -226 12 -242 Z" fill="#7a2a22"/>',
                         'oh': '<ellipse cx="0" cy="-236" rx="8" ry="10" fill="#7a2a22"/>',
                         'blow': '<circle cx="0" cy="-238" r="6" fill="#7a2a22"/>',
                         'grin': '<path d="M-16 -244 Q 0 -218 16 -244 Z" fill="#7a2a22"/>'}[mouth])
    if brows == 'mad':
        out = _add(out, '<path d="M-32 -292 L -10 -282 M32 -292 L 10 -282" stroke="#22160f" stroke-width="6" stroke-linecap="round"/>')
    if hot:
        out = _add(out, '<circle cx="-34" cy="-246" r="17" fill="#e0453a" opacity=".55" filter="url(#blush)"/><circle cx="34" cy="-246" r="17" fill="#e0453a" opacity=".55" filter="url(#blush)"/>')
    out = _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    if fists:   # knuckle lines on the hands so they read as tight fists
        for hx, hy in fists:
            out = _add(out, f'<path d="M{hx-7} {hy-4} h 14 M{hx-7} {hy+3} h 14" stroke="{_mix(kw["skin"], -.35)}" stroke-width="2.5" stroke-linecap="round"/>')
    if hat:
        out = _add(out, f'<path d="M-66 -284 C -68 -360 68 -360 66 -284 Z" fill="{F(hat)}"/><rect x="-68" y="-296" width="136" height="24" rx="12" fill="{F(_mix(hat, -.15), "vert")}"/><circle cx="0" cy="-350" r="18" fill="{F("#ffffff")}"/>')
    return out


def adult(x, base, s=1, left=None, right=None, mouth='smile', hat=None, **kw):
    out = re.sub(SHINE, '', grown_up(x, base, s, **kw))
    if hat:
        out = _add(out, f'<path d="M-64 -350 C -66 -424 66 -424 64 -350 Z" fill="{F(hat)}"/><rect x="-66" y="-362" width="132" height="24" rx="12" fill="{F(_mix(hat, -.15), "vert")}"/><circle cx="0" cy="-414" r="18" fill="{F("#ffffff")}"/>')
    if mouth == 'blow':
        out = out.replace('<path d="M-15 -304 Q 0 -290 15 -304" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>', '<circle cx="0" cy="-300" r="7" fill="#7a2a22"/>', 1)
    return _repose(out, kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)


def bubble(x, y, lines, c, size=34, tip=None):
    lines = [lines] if isinstance(lines, str) else lines
    w = max(len(t) for t in lines) * size * 0.56 + 56; h = len(lines) * size * 1.2 + 34
    bx, by = max(x-w/2+60, min(x+w/2-60, tip[0])), y+h-20
    return (f'<path d="M{bx-22} {by} L {tip[0]} {tip[1]} L {bx+22} {by} Z" fill="#fff" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>'
            f'<rect x="{x-w/2:.0f}" y="{y}" width="{w:.0f}" height="{h:.0f}" rx="30" fill="#fff" stroke="{c}" stroke-width="6"/>'
            + ''.join(f'<text x="{x}" y="{y + 18 + size*(0.92 + i*1.2):.0f}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{t}</text>' for i, t in enumerate(lines)))


def room(wall_c, floor='#cfa06d'):
    return (f'<rect width="1200" height="800" fill="{F(wall_c, "vert")}"/><rect y="590" width="1200" height="210" fill="{F(floor, "vert")}"/><rect y="584" width="1200" height="12" fill="{_mix(floor, -.2)}"/>')


def snow_window(x, y, w=250, h=210):
    flakes = ''.join(f'<circle cx="{x + 30 + (i*47) % (w-50)}" cy="{y + 30 + (i*61) % (h-50)}" r="{4 + i % 3}" fill="#fff"/>' for i in range(14))
    return window(x, y, w, h, view='#a9cde6') + flakes + f'<rect x="{x+14}" y="{y+h-40}" width="{w-28}" height="26" fill="#f4f8fb"/>'


def piece(x, y, c, r=0, s=1):
    return g(f'<path d="M-20 -20 H -6 A 7 7 0 1 1 6 -20 H 20 V -6 A 7 7 0 1 1 20 6 V 20 H -20 Z" fill="{F(c)}" stroke="{_mix(c, -.3)}" stroke-width="2"/>', x, y, s, r)


def puzzle(x, y, hole=True):
    """The fire truck puzzle lying on the rug (seen from above, squashed for perspective)."""
    truck = (f'<rect x="-170" y="-110" width="340" height="220" rx="8" fill="#bfe3f5"/>'
             f'<rect x="-170" y="40" width="340" height="70" fill="#9ccf6e"/>'
             f'<rect x="-130" y="-30" width="200" height="90" rx="10" fill="#d7263d"/><rect x="70" y="-60" width="70" height="120" rx="10" fill="#d7263d"/>'
             f'<rect x="84" y="-46" width="42" height="36" rx="4" fill="#e8f6ff"/>'
             f'<path d="M-120 -44 L 60 -96 M-110 -36 L 70 -88" stroke="#c9c9cf" stroke-width="7"/>' + ''.join(f'<path d="M{-100+i*34} {-48-i*9.5} l 6 18" stroke="#c9c9cf" stroke-width="5"/>' for i in range(5))
             + f'<circle cx="-80" cy="66" r="26" fill="#3a2a20"/><circle cx="-80" cy="66" r="10" fill="#c9c9cf"/>'
             + f'<circle cx="96" cy="66" r="26" fill="#3a2a20"/><circle cx="96" cy="66" r="10" fill="#c9c9cf"/>')
    if hole:
        truck += '<path d="M-100 46 H -86 A 7 7 0 1 1 -74 46 H -60 V 60 A 7 7 0 1 1 -60 72 V 86 H -100 Z" fill="#8a6a4a"/>'
    grid = ''.join(f'<path d="M{-170+i*42.5} -110 V 110" stroke="#ffffff" stroke-width="1.5" opacity=".55"/>' for i in range(1, 8)) + ''.join(f'<path d="M-170 {-110+i*44} H 170" stroke="#ffffff" stroke-width="1.5" opacity=".55"/>' for i in range(1, 5))
    return g(f'<g transform="scale(1,.55)">{truck}{grid}<rect x="-170" y="-110" width="340" height="220" rx="8" fill="none" stroke="#7a5129" stroke-width="4"/></g>', x, y)


def couch(x, base, w=380, c='#c2541b'):
    return (shadow(x + w/2, base, w*.55, 14, .22) +
            f'<rect x="{x}" y="{base-250}" width="{w}" height="150" rx="34" fill="{F(c, "vert")}"/>'
            f'<rect x="{x+10}" y="{base-130}" width="{w-20}" height="90" rx="22" fill="{F(_mix(c, .12), "vert")}"/>'
            f'<rect x="{x-24}" y="{base-170}" width="66" height="150" rx="28" fill="{F(c, "cyl")}"/><rect x="{x+w-42}" y="{base-170}" width="66" height="150" rx="28" fill="{F(c, "cyl")}"/>'
            f'<rect x="{x+10}" y="{base-40}" width="{w-20}" height="16" fill="#3a2a20" opacity=".55"/>'
            f'<rect x="{x+20}" y="{base-26}" width="18" height="26" fill="#5a3d26"/><rect x="{x+w-38}" y="{base-26}" width="18" height="26" fill="#5a3d26"/>')


def lines_burst(x, y, c='#e0453a'):
    return ''.join(f'<path d="M{x+a} {y+b} l {cc} {d}" stroke="{c}" stroke-width="7" stroke-linecap="round"/>' for a, b, cc, d in ((-80, -20, -26, -18), (-70, -60, -14, -28), (80, -20, 26, -18), (70, -60, 14, -28), (0, -86, 0, -30)))


def face_icon(x, y, c, mood, label):
    m = {'happy': '<path d="M-14 6 Q 0 20 14 6" stroke="#3a2a20" stroke-width="4" fill="none" stroke-linecap="round"/>',
         'sad': '<path d="M-14 16 Q 0 4 14 16" stroke="#3a2a20" stroke-width="4" fill="none" stroke-linecap="round"/>',
         'scared': '<ellipse cx="0" cy="12" rx="7" ry="9" fill="#3a2a20"/>',
         'angry': '<path d="M-14 14 H 14" stroke="#3a2a20" stroke-width="4" stroke-linecap="round"/><path d="M-20 -18 L -6 -10 M20 -18 L 6 -10" stroke="#3a2a20" stroke-width="4" stroke-linecap="round"/>',
         'frustrated': '<path d="M-14 14 L -7 9 L 0 14 L 7 9 L 14 14" stroke="#3a2a20" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-20 -14 Q -12 -22 -4 -14 M20 -14 Q 12 -22 4 -14" stroke="#3a2a20" stroke-width="4" fill="none" stroke-linecap="round"/>'}[mood]
    eyes = '<circle cx="-10" cy="-4" r="4" fill="#3a2a20"/><circle cx="10" cy="-4" r="4" fill="#3a2a20"/>'
    return g(f'<circle r="30" fill="{F(c)}"/>{eyes}{m}<text y="56" text-anchor="middle" font-family="{FONT}" font-size="17" font-weight="bold" fill="#3a2a20">{label}</text>', x, y)


def fridge(x, base, w=230, h=520):
    top = base - h; cx = x + w/2
    chart = (f'<rect x="{x+16}" y="{top+40}" width="{w-32}" height="388" rx="8" fill="#fffdf6" stroke="#d9cbb2" stroke-width="3"/>'
             f'<text x="{cx}" y="{top+80}" text-anchor="middle" font-family="{FONT}" font-size="26" font-weight="bold" fill="#c2541b">Feelings</text>'
             + face_icon(cx-52, top+128, '#ffd34d', 'happy', 'happy') + face_icon(cx+52, top+128, '#9fd0f2', 'sad', 'sad')
             + face_icon(cx-52, top+232, '#c7b8e8', 'scared', 'scared') + face_icon(cx+52, top+232, '#f28b6b', 'angry', 'angry')
             + face_icon(cx, top+336, '#f6b15a', 'frustrated', 'frustrated') + f'<circle cx="{cx}" cy="{top+46}" r="8" fill="#d7263d"/>')
    return (shadow(cx, base, w*.6, 14, .2) + f'<rect x="{x}" y="{top}" width="{w}" height="{h}" rx="20" fill="{F("#f4f6f8", "cyl")}"/>'
            f'<rect x="{x}" y="{top+446}" width="{w}" height="6" fill="#cfd6dc"/><rect x="{x+w-24}" y="{top+462}" width="10" height="44" rx="5" fill="#b8c0c8"/>' + chart)


def mug(x, y):
    """A pretend mug: a dashed outline with a see-through white fill, held in both hands."""
    return (f'<path d="M{x+34} {y-16} q 26 0 26 20 q 0 20 -26 20" fill="none" stroke="#8a6a4a" stroke-width="5" stroke-dasharray="9 7" stroke-linecap="round"/>'
            f'<rect x="{x-34}" y="{y-36}" width="68" height="72" rx="10" fill="#ffffff" fill-opacity=".45" stroke="#8a6a4a" stroke-width="5" stroke-dasharray="9 7"/>')


def puff(x, y, d=1):
    return ''.join(f'<path d="M{x + d*i*26} {y - i*4} q {d*10} -12 {d*20} 0 q {d*10} 12 {d*20} 0" stroke="#7fb6d9" stroke-width="5" fill="none" stroke-linecap="round" opacity="{.9 - i*.25:.2f}"/>' for i in range(3))


def snow_tree(x, base, s=1):
    return g(shadow(0, 2, 70) + '<rect x="-12" y="-60" width="24" height="60" fill="#7a5129"/>' + ''.join(
        f'<path d="M{-90 + i*16} {-50 - i*70} L 0 {-170 - i*70} L {90 - i*16} {-50 - i*70} Z" fill="{F("#2f7a4a")}"/><path d="M{-60 + i*12} {-110 - i*70} Q 0 {-140 - i*70} {60 - i*12} {-110 - i*70} L 0 {-170 - i*70} Z" fill="#ffffff" opacity=".9"/>' for i in range(3)), x, base, s)


def sled(x, base, c='#d7263d'):
    return (shadow(x, base, 120, 14, .2) +
            f'<path d="M{x-120} {base-10} H {x+100} Q {x+140} {base-10} {x+136} {base-44}" stroke="#7a5129" stroke-width="8" fill="none" stroke-linecap="round"/>'
            f'<rect x="{x-110}" y="{base-58}" width="210" height="34" rx="14" fill="{F(c, "vert")}"/>'
            f'<path d="M{x-90} {base-24} V {base-10} M{x+70} {base-24} V {base-10}" stroke="#7a5129" stroke-width="7"/>'
            f'<path d="M{x+100} {base-44} Q {x+150} {base-80} {x+180} {base-120}" stroke="#f2b134" stroke-width="5" fill="none"/>')


# 1. Nico shouts at the puzzle; Pepper zooms under the couch
s = Scene()
s.add(room('#f6ecd9'))
s.add(snow_window(70, 70), couch(760, 640, 380))
s.add(f'<ellipse cx="520" cy="700" rx="360" ry="70" fill="{F("#7cb3d9", "vert")}"/><ellipse cx="520" cy="700" rx="320" ry="54" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 10" opacity=".6"/>')
s.add(puzzle(560, 700))
s.add(piece(330, 742, '#d7263d', 20, .8), piece(760, 690, '#9ccf6e', -30, .8), piece(430, 640, '#bfe3f5', 45, .8), piece(705, 748, '#d7263d', 10, .8), piece(880, 735, '#bfe3f5', -15, .8))
s.add(f'<path d="M40 700 L 30 784 L 140 784 L 130 700 Z" fill="{F("#e8742c", "vert")}" transform="rotate(-10 85 740)"/>')
s.add(walker(960, 668, .5, CAT, CAT_BELLY, run=1, snout=False))
s.add(''.join(f'<path d="M{820+i*14} {560+i*22} h -40" stroke="#8f8f99" stroke-width="5" stroke-linecap="round"/>' for i in range(3)))
s.add(child(230, 760, 1.1, left=(-62, -150), right=(62, -150), mouth='shout', brows='mad', hot=True, fists=((-62, -150), (62, -150)), **NICO))
s.add(lines_burst(230, 420))
s.add(bubble(560, 110, 'WHERE IS IT?', '#d7263d', 48, tip=(330, 400)))
s.save(SLUG, 'boy-shouts-at-puzzle-with-missing-piece',
       'Nico stands by a half finished fire truck puzzle on the rug with red cheeks, tight fists and a big shout, while his gray cat Pepper runs to hide under the couch')

# 2. Dad and Nico take cocoa breaths by the feelings chart
s = Scene()
s.add(room('#e8f1ea', '#d9b98e'))
s.add(''.join(f'<rect x="{x}" y="590" width="2" height="210" fill="#b8956a"/>' for x in range(100, 1200, 160)))
s.add(f'<rect x="30" y="170" width="340" height="150" rx="8" fill="{F("#e9d4b4", "vert")}"/>' + ''.join(f'<rect x="{44 + i*110}" y="184" width="96" height="122" rx="6" fill="{F("#f3e2c7", "vert")}"/><circle cx="{128 + i*110 - 70*(i%2)}" cy="245" r="6" fill="#8a6a4a"/>' for i in range(3)))
s.add(f'<rect x="30" y="400" width="340" height="190" fill="{F("#e9d4b4", "vert")}"/><rect x="20" y="384" width="360" height="22" rx="6" fill="{F("#8fa3b0", "vert")}"/>' + ''.join(f'<rect x="{44 + i*110}" y="420" width="96" height="152" rx="6" fill="{F("#f3e2c7", "vert")}"/><rect x="{86 + i*110}" y="432" width="14" height="6" rx="3" fill="#8a6a4a"/>' for i in range(3)))
s.add(f'<path d="M260 384 q -10 -40 10 -60 q 20 20 10 60 Z" fill="{F("#7cb342")}"/><path d="M238 384 h 64 l -8 -40 h -48 Z" fill="{F("#e8742c", "cyl")}" transform="translate(0,0)"/>')
s.add(fridge(890, 640, 230, 520))
s.add(adult(500, 760, 1.08, left=(-30, -246), right=(30, -246), mouth='blow', **DAD))
s.add(mug(500, 494))
s.add(child(730, 760, 1.08, left=(-26, -186), right=(26, -186), mouth='blow', **NICO))
s.add(mug(730, 560))
s.add(puff(526, 432, 1), puff(756, 500, 1))
s.add(f'<text x="640" y="90" text-anchor="middle" font-family="{FONT}" font-size="42" font-weight="bold" fill="#c2541b" stroke="#fff" stroke-width="8" paint-order="stroke">Smell the cocoa. Cool the cocoa.</text>')
s.add(sitter(1120, 780, .38, CAT, CAT_BELLY, closed=True))
s.save(SLUG, 'dad-and-boy-take-cocoa-breaths-by-feelings-chart',
       'Dad and Nico stand in the kitchen holding pretend mugs and blowing slow cocoa breaths, next to a fridge with a feelings chart of five faces')

# 3. The sled hill: Nico uses calm words with Ada; Dad gives a thumbs up
s = Scene(sky='#bcdcf2')
s.add(f'<path d="M0 420 Q 300 300 620 380 T 1200 330 V 800 H 0 Z" fill="{F("#e4eef6", "vert")}"/>')
s.add(snow_tree(110, 470, .8), snow_tree(1080, 430, .9), snow_tree(980, 470, .6))
s.add(f'<path d="M0 560 Q 400 470 760 540 Q 1000 590 1200 560 V 800 H 0 Z" fill="{F("#ffffff", "vert")}"/>')
s.add(''.join(f'<circle cx="{(i*137) % 1200}" cy="{30 + (i*89) % 380}" r="{3 + i % 3}" fill="#fff"/>' for i in range(30)))
s.add(sled(640, 740))
s.add(child(680, 720, .95, mouth='oh', hat='#2fa3a3', **ADA))
s.add(child(330, 770, 1.08, left=(-54, -110), right=(60, -200), mouth='talk', hat='#e8742c', **NICO))
s.add(adult(1010, 770, 1.0, right=(104, -300), hat='#d7263d', **DAD))
s.add(f'<rect x="1106" y="436" width="15" height="30" rx="7" fill="{F(DAD["skin"])}"/>')
s.add(bubble(360, 60, ['I feel upset because it was', 'my turn. Can I go next?'], '#2f7fc1', 34, tip=(340, 390)))
s.save(SLUG, 'boy-uses-calm-words-with-friend-at-snowy-sled-hill',
       'On a snowy hill Nico talks calmly to his friend Ada, who stands on a red sled, while Dad smiles and gives a thumbs up nearby')
print('ok')
