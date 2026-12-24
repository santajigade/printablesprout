import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _eyes, _cheeks
SLUG = 'the-raindrop-who-traveled'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
AMARA = dict(skin='#8d5a3b', hair='#1f140f', shirt='#f2b134', pants='#3d5a80', shoes='#3f9d6b', pony=True)
GRANDPA = dict(skin='#8d5a3b', hair='#d8d4cf', top='#3d6fa8', skirt='#4a4a4a', glasses=True, bun=False)
DROP = '#5fb3e8'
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


def adult(x, base, s=1, left=None, right=None, extra='', **kw):
    out = _repose(re.sub(SHINE, '', grown_up(x, base, s, **kw)), kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)
    return _extra(out, extra) if extra else out


MOUTHS = {'oh': '<ellipse cx="0" cy="-236" rx="9" ry="12" fill="#8a3a2a"/>',
          'grin': '<path d="M-15 -243 Q 0 -218 15 -243 Z" fill="#8a3a2a"/>',
          'sad': '<path d="M-12 -234 Q 0 -244 12 -234" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>'}

RAINCOAT_HOOD = '<path d="M-70 -270 C -74 -360 74 -360 70 -270 L 58 -268 C 56 -330 -56 -330 -58 -268 Z" fill="{c}"/>'


def child(x, base, s=1, left=None, right=None, mouth='smile', hood=False, extra='', **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        out = _extra(out, MOUTHS[mouth])
    out = _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    if hood:
        out = _extra(out, RAINCOAT_HOOD.format(c=F(kw['shirt'])))
    return _extra(out, extra) if extra else out


def drop(x, y, r=40, face=True, mood='smile', fill=DROP, op=1):
    """Plink: an original friendly raindrop. (x, y) = center of the round part."""
    body = f'<path d="M0 {-r*1.9:.0f} C {r*0.35:.0f} {-r*1.2:.0f} {r:.0f} {-r*0.55:.0f} {r:.0f} 0 A {r} {r} 0 0 1 {-r} 0 C {-r:.0f} {-r*0.55:.0f} {-r*0.35:.0f} {-r*1.2:.0f} 0 {-r*1.9:.0f} Z" fill="{F(fill)}" opacity="{op}"/>'
    body += f'<path d="M{-r*0.55:.0f} {-r*0.35:.0f} Q {-r*0.5:.0f} {-r*0.9:.0f} {-r*0.15:.0f} {-r*1.25:.0f}" stroke="#fff" stroke-width="{max(3, r*0.12):.0f}" fill="none" stroke-linecap="round" opacity=".7"/>'
    if face:
        k = r / 40
        m = {'smile': f'<path d="M-12 14 Q 0 26 12 14" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>',
             'oh': f'<ellipse cx="0" cy="18" rx="7" ry="9" fill="#2a4a6a"/>'}[mood]
        body += g(_eyes(0, 13, 5, 7) + _cheeks(12, 24, 7) + m, 0, 0, k)
    return g(body, x, y)


def raindrops(x0, y0, x1, y1, n=40, seed=1, c='#8fc4ea', ln=22):
    out = ''
    for i in range(n):
        x = x0 + (i * 397 + seed * 113) % max(1, x1 - x0); y = y0 + (i * 211 + seed * 57) % max(1, y1 - y0)
        out += f'<path d="M{x} {y} l -5 {ln}" stroke="{c}" stroke-width="4" stroke-linecap="round" opacity=".8"/>'
    return out


def gray_cloud(x, y, s=1, c='#9fb0c2'):
    return g(f'<g fill="{F(c)}"><circle cx="0" cy="0" r="44"/><circle cx="54" cy="-22" r="58"/><circle cx="116" cy="-4" r="48"/><circle cx="160" cy="14" r="34"/><rect x="0" y="0" width="160" height="48" rx="20"/></g>', x, y, s)


def label(x, y, num, t, c):
    w = len(t) * 17 + 70
    return (f'<rect x="{x-w/2:.0f}" y="{y-28}" width="{w:.0f}" height="52" rx="26" fill="#fff" stroke="{c}" stroke-width="5"/>'
            f'<circle cx="{x-w/2+28:.0f}" cy="{y-2}" r="17" fill="{c}"/><text x="{x-w/2+28:.0f}" y="{y+6}" text-anchor="middle" font-family="{FONT}" font-size="22" font-weight="bold" fill="#fff">{num}</text>'
            f'<text x="{x+16:.0f}" y="{y+8}" text-anchor="middle" font-family="{FONT}" font-size="28" font-weight="bold" fill="{_mix(c, -.3)}">{t}</text>')


# 1. Amara at the rainy window meets Plink
s = Scene(bg='#f3ead8')
s.add(f'<rect y="600" width="1200" height="200" fill="{F("#b98a5e", "vert")}"/><rect y="594" width="1200" height="12" fill="#8d6440"/>')
view = (f'<rect x="164" y="84" width="572" height="462" fill="{F("#9fb4c8", "sky")}"/>'
        + gray_cloud(200, 170, 1.1) + gray_cloud(470, 140, .9, '#b2c0ce')
        + f'<path d="M164 430 Q 300 390 450 420 T 736 410 V 546 H 164 Z" fill="{F("#6f9a5a", "vert")}"/>'
        + g(f'<rect x="-14" y="-80" width="28" height="80" fill="{F("#6b4a2f", "cyl")}"/><circle cx="0" cy="-110" r="56" fill="{F("#4f8a4a")}"/>', 640, 440)
        + raindrops(170, 90, 730, 520, 46, 2))
s.add(f'<rect x="140" y="60" width="620" height="510" rx="14" fill="#ffffff"/>', view,
      f'<rect x="442" y="84" width="16" height="462" fill="#ffffff"/><rect x="164" y="307" width="572" height="16" fill="#ffffff"/>',
      f'<rect x="120" y="560" width="660" height="26" rx="8" fill="{F("#ffffff", "vert")}"/>')
s.add(''.join(f'<path d="M{x} {y} q -4 30 2 60" stroke="#d8ecf8" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/><circle cx="{x+2}" cy="{y+64}" r="7" fill="#d8ecf8" opacity=".9"/>' for x, y in ((230, 120), (360, 210), (520, 140), (600, 360), (280, 380))))
s.add(g(f'<path d="M-40 0 H 40 L 30 60 H -30 Z" fill="{F("#e8742c", "cyl")}"/><path d="M0 0 Q -30 -60 -60 -70 M0 0 Q 10 -70 40 -90 M0 0 Q 40 -40 70 -40" stroke="#3f9d6b" stroke-width="10" fill="none" stroke-linecap="round"/>', 220, 500))
s.add(drop(660, 440, 46, mood='smile'))
s.add(child(890, 770, 1.1, left=(-100, -230), mouth='oh', **AMARA))
s.save(SLUG, 'girl-at-rainy-window-meets-smiling-raindrop',
       'On a rainy day Amara in a yellow shirt stands by a big window streaked with rain and points in surprise at a smiling blue raindrop named Plink sitting on the glass')

# 2. Plink's trip around the water cycle
s = Scene(sky='#bfe3f7')
s.add(sun(110, 110, 62))
# hills and mountain on the right
s.add(f'<path d="M560 520 L 820 250 L 960 380 L 1060 300 L 1200 420 V 800 H 560 Z" fill="{F("#7aa860", "vert")}"/>')
s.add(f'<path d="M780 292 L 820 250 L 862 294 Q 840 306 820 296 Q 800 306 780 292 Z" fill="#ffffff"/>')
# ocean on the left
s.add(f'<path d="M0 560 Q 150 540 300 560 T 640 570 L 700 800 H 0 Z" fill="{F("#2f80c9", "vert")}"/>')
s.add(''.join(f'<path d="M{x} {y} q 20 -14 40 0 t 40 0" stroke="#bfe3f7" stroke-width="5" fill="none" stroke-linecap="round"/>' for x, y in ((60, 620), (220, 660), (380, 610), (120, 720), (330, 740), (500, 690))))
# river from the mountain back to the ocean
s.add(f'<path d="M930 400 C 900 470 980 520 900 580 S 700 640 620 700 L 560 760 L 640 760 C 700 700 820 660 940 600 S 990 480 960 400 Z" fill="{F("#4fa3dd", "vert")}"/>')
# evaporation: wavy arrows rising from the ocean
for x in (220, 300, 380):
    s.add(f'<path d="M{x} 540 q 18 -40 0 -80 t 0 -80 t 0 -80" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="4 14"/>'
          f'<path d="M{x-14} 312 L {x} 290 L {x+14} 312" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
s.add(drop(300, 610, 26), drop(470, 380, 26, face=True, fill='#e9f5fd', op=.55))
# condensation: cloud with tiny droplets
s.add(cloud(470, 170, 1.6, '#ffffff'))
s.add(''.join(drop(x, y, 9, face=False, fill=DROP) for x, y in ((520, 186), (560, 168), (600, 190), (640, 172), (680, 196), (585, 214))))
s.add(drop(560, 230, 22))
# precipitation: gray rain cloud over the mountain
s.add(gray_cloud(800, 150, 1.25, '#8ea1b5'))
s.add(raindrops(820, 210, 1010, 330, 22, 4, '#2f80c9', 26))
s.add(drop(900, 280, 24, mood='oh'))
# runoff: Plink in the river
s.add(drop(780, 640, 24))
# arrows linking the steps
s.add(f'<path d="M700 140 Q 760 110 790 130" stroke="#3a2a20" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="2 12"/><path d="M780 118 L 796 134 L 774 140" stroke="#3a2a20" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
s.add(label(250, 470, 1, 'Evaporation', '#e8742c'), label(560, 70, 2, 'Condensation', '#8e6bbf'),
      label(1010, 470, 3, 'Precipitation', '#2f80c9'), label(840, 750, 4, 'Runoff', '#3f9d6b'))
s.save(SLUG, 'water-cycle-picture-evaporation-condensation-precipitation-runoff',
       'A water cycle picture: the sun warms the ocean and water rises as invisible vapor, tiny drops gather in a white cloud, rain falls from a gray cloud onto a mountain, and a river carries the water back to the sea, with Plink the raindrop at each step')

# 3. Amara and Grandpa follow the water outside after the rain
s = Scene(sky='#cfe6f5')
s.add(sun(1080, 110, 50), gray_cloud(940, 120, 1.0, '#c3cfdb'), cloud(120, 110, 1.0))
s.add(f'<path d="M0 430 Q 300 400 600 430 T 1200 420 V 800 H 0 Z" fill="{F("#86b86a", "vert")}"/>')
# street and curb with running water
s.add(f'<path d="M0 560 H 1200 V 800 H 0 Z" fill="{F("#9a9a9a", "vert")}"/><rect y="548" width="1200" height="20" fill="#c9c9c9"/>')
s.add(f'<path d="M0 574 ' + ''.join(f'Q {x+30} 566 {x+60} 574 T {x+120} 574 ' for x in range(0, 1200, 120)) + 'V 602 Q 600 594 0 602 Z" fill="' + F("#7cc0ec", "vert") + '" opacity=".9"/>')
s.add(''.join(f'<path d="M{x} 586 l 28 0" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".8"/>' for x in range(40, 1200, 120)))
s.add(f'<path d="M1120 586 l 40 0 M1150 576 l 18 10 l -18 10" stroke="#2f80c9" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
# puddle
s.add(f'<ellipse cx="560" cy="700" rx="150" ry="34" fill="{F("#7cc0ec", "vert")}"/><ellipse cx="540" cy="694" rx="80" ry="10" fill="#e9f5fd" opacity=".7"/>')
# garden bed with a plant and drops on leaves
s.add(f'<rect x="60" y="420" width="300" height="110" rx="14" fill="{F("#7a5236", "vert")}"/>')
for x in (120, 210, 300):
    s.add(g(f'<path d="M0 0 V -90" stroke="#3f7d3a" stroke-width="8" stroke-linecap="round"/>' + leaf(-26, -60, 1.2, -60, '#4f9a45', '#2f6a2c') + leaf(26, -80, 1.2, 60, '#4f9a45', '#2f6a2c') + leaf(0, -110, 1.0, 0, '#5aa84f', '#2f6a2c'), x, 440))
s.add(''.join(f'<circle cx="{x}" cy="{y}" r="6" fill="#bfe3f7" stroke="#5fb3e8" stroke-width="2"/>' for x, y in ((96, 384), (236, 364), (330, 372), (180, 346))))
s.add(adult(980, 760, .95, right=(66, -140), **GRANDPA))
s.add(f'<line x1="1044" y1="626" x2="1050" y2="758" stroke="#d7263d" stroke-width="8" stroke-linecap="round"/><path d="M1030 640 Q 1046 700 1052 744 Q 1066 700 1062 640 Z" fill="{F("#d7263d")}"/>')
s.add(drop(540, 584, 20))
s.add(child(720, 770, 1.0, left=(-112, -196), mouth='grin', hood=True, **AMARA))
s.save(SLUG, 'girl-and-grandpa-watch-rainwater-run-down-street',
       'After the rain Amara in a yellow raincoat and green boots points at water running along the curb, with Plink the raindrop riding along, while Grandpa holds a red umbrella by a garden where drops shine on the leaves and a puddle sits on the street')
print('ok')
