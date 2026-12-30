import sys, math, re, random; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-princess-and-the-pea'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
SHINE = r'<path d="M[^"]*" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>'
PRINCESS = dict(skin='#f1c29b', hair='#b5531f', shirt='#8e6bbf', pants='#8e6bbf', shoes='#5b3a29', pony=True)
PRINCE = dict(skin='#e7b48c', hair='#3a2a20', shirt='#3d73b8', pants='#2e4057', shoes='#3a2a20', pony=False)
KING = dict(skin='#e7b48c', hair='#ffffff', top='#b8336a', skirt='#7a2348', glasses=False, bun=False)
QUEEN = dict(skin='#e7b48c', hair='#c9c6c0', top='#2e8a7a', skirt='#1f5e54', glasses=True, bun=False)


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


KID_M = {'oh': '<ellipse cx="0" cy="-236" rx="9" ry="12" fill="#8a3a2a"/>', 'grin': '<path d="M-15 -243 Q 0 -218 15 -243 Z" fill="#8a3a2a"/>',
         'yawn': '<ellipse cx="0" cy="-234" rx="12" ry="16" fill="#8a3a2a"/>'}
BIG_M = {'oh': '<ellipse cx="0" cy="-298" rx="9" ry="12" fill="#8a3a2a"/>', 'grin': '<path d="M-17 -306 Q 0 -280 17 -306 Z" fill="#8a3a2a"/>'}
SLEEPY = '<path d="M-30 -268 Q -19 -260 -8 -268 M8 -268 Q 19 -260 30 -268" stroke="#3a2a20" stroke-width="4" fill="none" stroke-linecap="round"/>'


def crown(y, c='#f2b134', w=1.0):
    return g(f'<path d="M-40 0 L -44 -44 L -20 -22 L 0 -52 L 20 -22 L 44 -44 L 40 0 Z" fill="{F(c)}"/>'
             f'<circle cx="0" cy="-14" r="6" fill="#d7263d"/><circle cx="-26" cy="-10" r="4" fill="#3d8fd1"/><circle cx="26" cy="-10" r="4" fill="#3d8fd1"/>', 0, y, w)


def child(x, base, s, look, left=None, right=None, mouth='smile', extra='', front='', sleepy=False):
    out = re.sub(SHINE, '', kid(x, base, s, **look))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out); out = _extra(out, KID_M[mouth])
    if sleepy:
        out = re.sub(r'<ellipse cx="-19" cy="-266"[^>]*/><ellipse cx="19" cy="-266"[^>]*/>(<circle[^>]*/><circle[^>]*/>)?', '', out)
        out = _extra(out, SLEEPY)
    if extra: out = _extra(out, extra)
    out = _repose(out, look['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    return _extra(out, front) if front else out


def adult(x, base, s, look, left=None, right=None, mouth='smile', extra='', front=''):
    out = re.sub(SHINE, '', grown_up(x, base, s, **look))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-15 -304 Q 0 -290 15 -304"[^>]*/>', '', out); out = _extra(out, BIG_M[mouth])
    if extra: out = _extra(out, extra)
    out = _repose(out, look['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)
    return _extra(out, front) if front else out


def princess(x, base, s=1, wet=False, gown=True, **kw):
    hair = f'<path d="M-62 -280 Q -80 -200 -58 -160 Q -40 -200 -46 -250 Z M62 -280 Q 80 -200 58 -160 Q 40 -200 46 -250 Z" fill="{F(PRINCESS["hair"])}"/>'
    skirt = f'<path d="M-44 -96 Q 0 -80 44 -96 L 70 -14 Q 0 6 -70 -14 Z" fill="{F(PRINCESS["shirt"])}"/>' if gown else ''
    drips = ''
    if wet:
        drips = ''.join(f'<path d="M{dx} {dy} q 6 12 0 16 q -6 -4 0 -16 Z" fill="#9fd3f5"/>' for dx, dy in ((-60, -150), (60, -140), (-70, -60), (66, -40), (-30, -6), (34, 0), (-8, -170)))
        drips += '<ellipse cx="0" cy="4" rx="90" ry="12" fill="#7fb6d9" opacity=".6"/>'
    return child(x, base, s, PRINCESS, extra=hair + skirt + drips + kw.pop('extra', ''), **kw)


def prince(x, base, s=1, **kw):
    return child(x, base, s, PRINCE, extra=crown(-322, '#f2b134', .8) + kw.pop('extra', ''), **kw)


def king(x, base, s=1, **kw):
    beard = f'<path d="M-40 -312 Q -36 -250 0 -240 Q 36 -250 40 -312 Q 0 -300 -40 -312 Z" fill="{F("#ffffff")}"/>'
    return adult(x, base, s, KING, extra=crown(-388) + beard + kw.pop('extra', ''), **kw)


def queen(x, base, s=1, **kw):
    return adult(x, base, s, QUEEN, extra=crown(-388, '#f2b134', .85) + f'<path d="M-58 -112 Q 0 -96 58 -112 L 80 -12 Q 0 4 -80 -12 Z" fill="{F(QUEEN["skirt"])}"/>' + kw.pop('extra', ''), **kw)


def pea(x, y, r=9):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{F("#5fae3a")}"/><circle cx="{x-r*.35:.1f}" cy="{y-r*.35:.1f}" r="{r*.3:.1f}" fill="#ffffff" opacity=".6"/>'


def label(x, y, t, c='#3a2a20', size=26, stroke='#ffffff'):
    return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" stroke="{stroke}" stroke-width="5" paint-order="stroke">{t}</text>'


def speech(x, y, t, w=None, tail=(0, 40)):
    w = w or len(t) * 17 + 50
    tx, ty = tail
    return (f'<path d="M{x-14} {y+20} L {x+tx} {y+ty+20} L {x+16} {y+20} Z" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-w/2}" y="{y-34}" width="{w}" height="58" rx="26" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-18}" y="{y+14}" width="36" height="10" fill="#ffffff"/>'
            f'<text x="{x}" y="{y+4}" text-anchor="middle" font-family="{FONT}" font-size="28" font-weight="bold" fill="#3a2a20">{t}</text>')


def stone_wall(x0, x1, top, bottom, c='#8a8f98'):
    out = f'<rect x="{x0}" y="{top}" width="{x1-x0}" height="{bottom-top}" fill="{F(c, "vert")}"/>'
    for row, y in enumerate(range(top + 40, bottom, 40)):
        out += f'<path d="M{x0} {y} H {x1}" stroke="{_mix(c, -.25)}" stroke-width="3"/>'
        off = 0 if row % 2 else 40
        for x in range(x0 + off, x1, 80):
            out += f'<path d="M{x} {y-40} V {y}" stroke="{_mix(c, -.25)}" stroke-width="3"/>'
    out += ''.join(f'<rect x="{x}" y="{top-36}" width="44" height="40" fill="{F(c, "vert")}"/>' for x in range(x0, x1 - 30, 80))
    return out


def rain(n, seed):
    rnd = random.Random(seed)
    return ''.join(f'<path d="M{x:.0f} {y:.0f} l -10 28" stroke="#b9d7f0" stroke-width="3" stroke-linecap="round" opacity=".7"/>'
                   for x, y in ((rnd.uniform(0, 1220), rnd.uniform(0, 780)) for _ in range(n)))


def hand_lantern(x, y, s=1):
    return g('<circle cx="0" cy="30" r="70" fill="#ffd34d" opacity=".25"/>'
             f'<path d="M-14 -6 Q 0 -26 14 -6" stroke="#3a2a20" stroke-width="4" fill="none"/><rect x="-20" y="-8" width="40" height="10" rx="3" fill="{F("#5b5b66", "cyl")}"/>'
             f'<rect x="-18" y="2" width="36" height="46" rx="6" fill="#fff3b0"/><rect x="-22" y="46" width="44" height="10" rx="3" fill="{F("#5b5b66", "cyl")}"/>', x, y, s)


# 1. A stormy night: the old King opens the town gate and finds a soaking wet princess
s = Scene(sky='#34405e')
s.add('<path d="M820 0 L 770 120 L 810 120 L 750 260 L 850 100 L 805 100 L 860 0 Z" fill="#fff3a0"/>')
s.add(cloud(60, 80, 1.2, '#59647e'), cloud(380, 40, 1.1, '#4c5770'), cloud(900, 60, 1.3, '#59647e'))
s.add(stone_wall(0, 1200, 300, 640))
s.add(f'<path d="M380 640 V 380 Q 520 250 660 380 V 640 Z" fill="#2a2018"/>')
# the gate door swung open
s.add(f'<path d="M380 640 V 380 Q 400 350 430 330 L 300 360 V 660 Z" fill="{F("#8d5a2b", "cyl")}"/>'
      + ''.join(f'<path d="M{x} {350 + (x-300)*0.1:.0f} V 655" stroke="#5a3a22" stroke-width="3"/>' for x in (330, 360, 400))
      + '<circle cx="410" cy="520" r="8" fill="#3a2a20"/>')
s.add(f'<rect x="0" y="640" width="1200" height="160" fill="{F("#55606e", "vert")}"/>')
s.add(''.join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="8" fill="#7fb6d9" opacity=".55"/>' for x, y, rx in ((150, 700, 70), (980, 740, 90), (620, 760, 60))))
s.add(king(520, 760, .78, left=(-80, -200), right=(90, -190), mouth='oh', front=hand_lantern(90, -186, 1.1)))
s.add(princess(820, 760, .95, wet=True, left=(-60, -110), right=(50, -170), mouth='smile'))
s.add(rain(150, 3))
s.add(speech(860, 220, 'I am a real princess!', tail=(-20, 40)))
s.save(SLUG, 'old-king-opens-castle-gate-to-soaking-wet-princess-on-stormy-night',
       'On a stormy night with lightning and pouring rain, the old King in a red robe and gold crown holds up a lantern at the open town gate, and a young princess in a purple dress stands outside, dripping wet from her hair to her shoes, saying I am a real princess')

# 2. The Queen's secret test: one tiny pea, twenty mattresses and twenty feather beds, and a tall ladder
s = Scene(bg='#f3e2c8')
s.add(f'<rect x="0" y="0" width="1200" height="640" fill="{F("#e9d2b0", "vert")}"/>')
s.add(window(80, 90, 220, 260, '#ffffff', '#2f3b5c') + '<circle cx="230" cy="160" r="22" fill="#fff4c2"/>')
s.add(f'<rect x="0" y="640" width="1200" height="160" fill="{F("#b97a45", "vert")}"/>')
s.add(f'<rect x="900" y="80" width="200" height="560" fill="{F("#c95a5a", "cyl")}" opacity=".9"/><path d="M900 80 H 1100" stroke="#8d5a2b" stroke-width="10"/>')
# bed frame and the tall stack: 20 mattresses then 20 feather beds
bx, bw, base = 420, 380, 690
stack = shadow(bx + bw / 2, base + 6, 230, 22)
stack += f'<rect x="{bx-20}" y="{base-40}" width="20" height="60" fill="{F("#8d5a2b", "cyl")}"/><rect x="{bx+bw}" y="{base-40}" width="20" height="60" fill="{F("#8d5a2b", "cyl")}"/>'
stack += f'<rect x="{bx-20}" y="{base-40}" width="{bw+40}" height="22" rx="6" fill="{F("#a8703c", "vert")}"/>'
y = base - 40
mat = ['#f4ecd8', '#cfe3f2', '#f6d1dc', '#dcefd2', '#fbe6a8']
feather = ['#ffffff', '#e8e0f5', '#fff4e0', '#e0f0f5']
for i in range(40):
    h = 12 if i < 20 else 13
    c = mat[i % 5] if i < 20 else feather[i % 4]
    y -= h
    off = (i % 3 - 1) * 6
    stack += f'<rect x="{bx+off}" y="{y}" width="{bw}" height="{h+1}" rx="{6 if i < 20 else 7}" fill="{F(c, "vert")}" stroke="{_mix(c, -.18)}" stroke-width="1.5"/>'
    if i == 0: pea_y = y + h + 2
top_y = y
stack += pea(bx + 120, base - 44, 10)
s.add(stack)
# the ladder
s.add(f'<path d="M{bx+bw+60} {base} L {bx+bw+20} {top_y-10} M{bx+bw+120} {base} L {bx+bw+80} {top_y-10}" stroke="#8d5a2b" stroke-width="10" stroke-linecap="round"/>'
      + ''.join(f'<path d="M{bx+bw+60 - (base-yy)*40/(base-top_y+10):.0f} {yy} H {bx+bw+120 - (base-yy)*40/(base-top_y+10):.0f}" stroke="#8d5a2b" stroke-width="8" stroke-linecap="round"/>' for yy in range(base - 40, top_y, -50)))
s.add(princess(bx + bw / 2 + 40, top_y + 4, .42, left=(-70, -150), right=(70, -150), mouth='oh'))
s.add(queen(250, 770, .78, left=(-70, -200), right=(110, -260), mouth='grin', front=pea(116, -266, 12)))
s.add(label(bx + 120, base - 70, 'one pea', '#2e6e1e', 26))
s.add(f'<path d="M{bx+60} {base-90} Q {bx+40} {base-60} {bx+100} {base-50}" stroke="#2e6e1e" stroke-width="3" fill="none"/>')
s.add(label(bx + bw / 2, top_y + 140, '20 feather beds', '#6b4a9a', 32), label(bx + bw / 2, base - 150, '20 mattresses', '#3d5a80', 32))
s.add(speech(250, 220, 'Shh! My secret test.', tail=(0, 40)))
s.save(SLUG, 'queen-hides-one-pea-under-twenty-mattresses-and-twenty-feather-beds',
       'In a castle bedroom the old Queen in a green gown and crown holds up a tiny green pea and whispers shh, my secret test, beside a bed piled with twenty colorful mattresses and twenty soft feather beds, with one pea at the very bottom and the surprised princess standing on top of the tall stack next to a long wooden ladder')

# 3. The morning: the sleepy princess politely says she hardly slept, and the Queen and the Prince are delighted
s = Scene(bg='#f6e7cf')
s.add(f'<rect x="0" y="0" width="1200" height="600" fill="{F("#efdcbc", "vert")}"/>')
s.add(window(820, 70, 260, 240, '#ffffff', '#bfe3f5') + sun(990, 150, 30))
s.add(f'<rect x="0" y="600" width="1200" height="200" fill="{F("#b97a45", "vert")}"/>')
s.add(f'<rect x="80" y="120" width="160" height="200" rx="10" fill="{F("#d9b46a", "vert")}"/><rect x="96" y="136" width="128" height="168" rx="6" fill="#7aa6c9"/><circle cx="160" cy="200" r="30" fill="#f2b134"/>')
s.add(table(360, 560, 520))
s.add(''.join(f'<ellipse cx="{x}" cy="556" rx="46" ry="12" fill="#ffffff"/><circle cx="{x}" cy="548" r="14" fill="#f2b134"/>' for x in (470, 760)))
s.add(f'<rect x="600" y="520" width="36" height="40" rx="6" fill="{F("#ffffff", "cyl")}"/><path d="M636 530 q 16 6 0 20" stroke="#cccccc" stroke-width="5" fill="none"/>')
s.add(queen(240, 780, .8, left=(-70, -180), right=(80, -170), mouth='grin'))
s.add(princess(620, 780, .9, left=(-40, -250), right=(70, -110), mouth='yawn', sleepy=True,
               extra='<text x="70" y="-330" font-family="Trebuchet MS, Segoe UI, Arial, sans-serif" font-size="34" font-weight="bold" fill="#6b4a9a">z z</text>'))
s.add(prince(980, 780, .95, left=(-60, -120), right=(60, -120), mouth='grin'))
s.add(speech(620, 160, 'Thank you, but I hardly slept!', tail=(0, 40)))
s.save(SLUG, 'sleepy-princess-tells-queen-and-prince-she-hardly-slept-on-the-pea',
       'At breakfast in the castle, the sleepy princess in her purple dress yawns with tired eyes and says thank you, but I hardly slept, while the old Queen grins and the young prince in a blue shirt and gold crown smiles, knowing she must be a real princess')
print('ok')
