import sys, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import walker, sitter
SLUG = 'the-new-kid-at-school'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
ROSA = dict(skin='#8d5a3b', hair='#1e120c', shirt='#e85d75', pants='#3d5a80', shoes='#f2b134', pony=True)
SAMI = dict(skin='#d9a77a', hair='#3a241b', shirt='#2fa3a3', pants='#5b4a3a', shoes='#3a2a20', pony=False)
JUNE = dict(skin='#f1c29b', hair='#b5452c', shirt='#f2b134', pants='#4a4a5e', shoes='#7a2e3a', pony=True)
MARCO = dict(skin='#a86b43', hair='#2b1a14', shirt='#7cb342', pants='#3a4a66', shoes='#3a2a20', pony=False)
GRANT = dict(skin='#f0c8a8', hair='#8a5a3a', top='#8e5bbf', skirt='#3d3d5c', glasses=True, bun=True)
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


def child(x, base, s=1, left=None, right=None, mouth='smile', brows=None, hot=False, hat=None, fists=False, down=False, pack=None, holding='', **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if down:   # eyes looking down at the shoes
        out = re.sub(r'<ellipse cx="-?19" cy="-266" rx="7" ry="10" fill="[^"]*"/>', '', out)
        out = re.sub(r'<circle cx="-?[0-9.]+" cy="-270" r="2.8" fill="#fff"/>', '', out)
        out = _add(out, '<path d="M-28 -262 Q -19 -254 -10 -262 M10 -262 Q 19 -254 28 -262" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>')
    if pack:   # a backpack behind the body, straps over the shoulders
        k = out.index('>') + 1; out = out[:k] + f'<rect x="-50" y="-196" width="100" height="120" rx="26" fill="{F(pack, "cyl")}"/>' + out[k:]
        k = out.index('<rect x="-11" y="-212"'); out = out[:k] + f'<path d="M-24 -190 Q -30 -150 -26 -112 M24 -190 Q 30 -150 26 -112" stroke="{_mix(pack, -.25)}" stroke-width="9" fill="none" stroke-linecap="round"/>' + out[k:]
    if mouth != 'smile':
        out = out.replace(MOUTH, '', 1)
        out = _add(out, {'shout': '<path d="M-20 -248 Q 0 -256 20 -248 Q 18 -214 0 -212 Q -18 -214 -20 -248 Z" fill="#7a2a22"/><ellipse cx="0" cy="-222" rx="9" ry="6" fill="#e8737a"/>',
                         'talk': '<path d="M-12 -242 Q 0 -226 12 -242 Z" fill="#7a2a22"/>',
                         'oh': '<ellipse cx="0" cy="-236" rx="8" ry="10" fill="#7a2a22"/>',
                         'blow': '<circle cx="0" cy="-238" r="6" fill="#7a2a22"/>',
                         'grin': '<path d="M-16 -244 Q 0 -218 16 -244 Z" fill="#7a2a22"/>', 'flat': '<path d="M-9 -238 Q 0 -241 9 -238" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>'}[mouth])
    if brows == 'mad':
        out = _add(out, '<path d="M-32 -292 L -10 -282 M32 -292 L 10 -282" stroke="#22160f" stroke-width="6" stroke-linecap="round"/>')
    if hot:
        out = _add(out, '<circle cx="-34" cy="-246" r="17" fill="#e0453a" opacity=".55" filter="url(#blush)"/><circle cx="34" cy="-246" r="17" fill="#e0453a" opacity=".55" filter="url(#blush)"/>')
    out = _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    if fists:   # knuckle lines on the hands so they read as tight fists
        for hx, hy in fists:
            out = _add(out, f'<path d="M{hx-7} {hy-4} h 14 M{hx-7} {hy+3} h 14" stroke="{_mix(kw["skin"], -.35)}" stroke-width="2.5" stroke-linecap="round"/>')
    if holding:
        out = _add(out, holding)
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


def snow_tree(x, base, s=1):
    return g(shadow(0, 2, 70) + '<rect x="-12" y="-60" width="24" height="60" fill="#7a5129"/>' + ''.join(
        f'<path d="M{-90 + i*16} {-50 - i*70} L 0 {-170 - i*70} L {90 - i*16} {-50 - i*70} Z" fill="{F("#2f7a4a")}"/><path d="M{-60 + i*12} {-110 - i*70} Q 0 {-140 - i*70} {60 - i*12} {-110 - i*70} L 0 {-170 - i*70} Z" fill="#ffffff" opacity=".9"/>' for i in range(3)), x, base, s)


def octopus(x, y, s=1, c='#e8742c', line=False):
    """A simple octopus: round head and eight wiggly arms. line=True draws it as lines pressed into snow."""
    arms = ''.join(f'<path d="M{-42 + i*12} 20 q {(-14 if i % 2 else 14)} 30 {-10 + i*3 - 8 + (i-3.5)*10} 62 q {(10 if i % 2 else -10)} 16 {(i-3.5)*6} 26" stroke="{c if line else _mix(c, -.05)}" stroke-width="{6 if line else 14}" fill="none" stroke-linecap="round"/>' for i in range(8))
    if line:
        body = f'<ellipse cx="0" cy="-10" rx="52" ry="46" fill="none" stroke="{c}" stroke-width="6"/><circle cx="-16" cy="-14" r="5" fill="{c}"/><circle cx="16" cy="-14" r="5" fill="{c}"/><path d="M-10 6 Q 0 14 10 6" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round"/>'
    else:
        body = f'<ellipse cx="0" cy="-10" rx="52" ry="46" fill="{F(c)}"/><circle cx="-16" cy="-14" r="6" fill="#3a2a20"/><circle cx="16" cy="-14" r="6" fill="#3a2a20"/><path d="M-10 6 Q 0 14 10 6" stroke="#3a2a20" stroke-width="4" fill="none" stroke-linecap="round"/>'
    return g(arms + body, x, y, s)


def hooks(x, y, names, coats):
    out = f'<rect x="{x-20}" y="{y-14}" width="{len(names)*120+20}" height="28" rx="8" fill="{F("#b97a45", "vert")}"/>'
    for i, (n, c) in enumerate(zip(names, coats)):
        hx = x + 40 + i*120
        out += f'<rect x="{hx-46}" y="{y-64}" width="92" height="34" rx="6" fill="#fff" stroke="#d9cbb2" stroke-width="3"/><text x="{hx}" y="{y-40}" text-anchor="middle" font-family="{FONT}" font-size="20" font-weight="bold" fill="#3a2a20">{n}</text>'
        out += f'<path d="M{hx} {y} v 18 q 0 10 10 8" stroke="#8a8f99" stroke-width="5" fill="none" stroke-linecap="round"/>'
        if c:
            out += f'<path d="M{hx-30} {y+20} Q {hx} {y+6} {hx+30} {y+20} L {hx+44} {y+150} Q {hx} {y+162} {hx-44} {y+150} Z" fill="{F(c, "cyl")}"/><path d="M{hx} {y+18} V {y+152}" stroke="{_mix(c, -.3)}" stroke-width="3"/>'
    return out


def desk(x, base, w=260, c='#d39a62'):
    return (shadow(x, base, w*.5, 12, .2) + f'<rect x="{x-w/2}" y="{base-150}" width="{w}" height="26" rx="8" fill="{F(c, "vert")}"/>'
            f'<rect x="{x-w/2+14}" y="{base-124}" width="{w-28}" height="80" rx="4" fill="{F(_mix(c, -.15), "vert")}"/>'
            f'<rect x="{x-w/2+22}" y="{base-44}" width="14" height="44" fill="#8a8f99"/><rect x="{x+w/2-36}" y="{base-44}" width="14" height="44" fill="#8a8f99"/>')


def door(x, base, w=190, h=440):
    return (f'<rect x="{x-14}" y="{base-h-14}" width="{w+28}" height="{h+14}" rx="6" fill="{F("#c99a63", "vert")}"/>'
            f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" fill="{F("#f4ece0", "vert")}"/>'
            f'<text x="{x+w/2}" y="{base-h-28}" text-anchor="middle" font-family="{FONT}" font-size="30" font-weight="bold" fill="#c2541b">Room 4</text>')


def fountain(x, base):
    return (shadow(x, base, 60, 10, .2) + f'<rect x="{x-50}" y="{base-250}" width="100" height="70" rx="14" fill="{F("#c9d3db", "cyl")}"/>'
            f'<rect x="{x-14}" y="{base-180}" width="28" height="180" fill="{F("#aab6c0", "cyl")}"/><path d="M{x-6} {base-246} q 20 -34 36 0" stroke="#7fb6d9" stroke-width="5" fill="none"/>')


def rug(x, y, w=300):
    return f'<ellipse cx="{x}" cy="{y}" rx="{w/2}" ry="{w*.12}" fill="{F("#f2b134", "vert")}"/><ellipse cx="{x}" cy="{y}" rx="{w/2-24}" ry="{w*.12-12}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="12 10" opacity=".7"/>'


def folder(c='#f2b134'):
    return f'<g transform="rotate(-8)"><rect x="-56" y="-46" width="112" height="86" rx="6" fill="{F(c, "vert")}"/>' + octopus(0, -6, .42, '#8e5bbf') + '</g>'


def whale_line(x, y, s=1, c='#8fb6cf'):
    return g(f'<path d="M-90 0 Q -80 -60 0 -56 Q 70 -52 80 -10 Q 110 -40 130 -30 Q 110 0 130 30 Q 106 20 80 10 Q 60 40 -10 40 Q -86 40 -90 0 Z" fill="none" stroke="{c}" stroke-width="6" stroke-linejoin="round"/><circle cx="-52" cy="-14" r="5" fill="{c}"/><path d="M-30 -60 q -6 -24 6 -36 M-30 -60 q 10 -22 26 -26" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round"/>', x, y, s)


def crab_line(x, y, s=1, c='#8fb6cf'):
    legs = ''.join(f'<path d="M{sx*40} {-4 + i*12} l {sx*30} {6 + i*6}" stroke="{c}" stroke-width="5" stroke-linecap="round"/>' for sx in (-1, 1) for i in range(3))
    return g(legs + f'<ellipse cx="0" cy="0" rx="48" ry="30" fill="none" stroke="{c}" stroke-width="6"/><path d="M-30 -24 l -20 -40 M30 -24 l 20 -40" stroke="{c}" stroke-width="5"/><path d="M-62 -78 a 16 16 0 1 0 20 10 l -10 -2 Z M62 -78 a 16 16 0 1 1 -20 10 l 10 -2 Z" fill="none" stroke="{c}" stroke-width="5"/><circle cx="-12" cy="-6" r="4" fill="{c}"/><circle cx="12" cy="-6" r="4" fill="{c}"/>', x, y, s)


def stick(x1, y1, x2, y2):
    return f'<path d="M{x1} {y1} L {x2} {y2}" stroke="#7a5129" stroke-width="8" stroke-linecap="round"/>'


# 1. Sami at the classroom door; Rosa waves from her desk
s = Scene()
s.add(room('#eaf2f7', '#cfa06d'))
s.add(door(70, 600), snow_window(470, 70, 280, 220))
s.add(hooks(830, 210, ['ROSA', 'SAMI', 'JUNE'], ['#e85d75', None, '#f2b134']))
s.add(f'<rect x="440" y="330" width="340" height="190" rx="10" fill="#2f5d50" stroke="#b97a45" stroke-width="12"/><text x="610" y="400" text-anchor="middle" font-family="{FONT}" font-size="40" font-weight="bold" fill="#ffffff">Welcome back!</text><text x="610" y="460" text-anchor="middle" font-family="{FONT}" font-size="30" fill="#ffe1a8">Room 4</text>')
s.add(child(165, 600, .98, left=(-28, -150), right=(28, -150), mouth='flat', down=True, pack='#d7263d', **SAMI))
s.add(adult(350, 770, 1.02, left=(-90, -230), **GRANT))
s.add(child(880, 772, 1.06, right=(90, -300), mouth='grin', **ROSA))
s.add(desk(880, 775, 300))
s.save(SLUG, 'new-boy-at-classroom-door-on-first-day',
       'A new boy named Sami stands at the classroom door holding his backpack straps and looking at his shoes, while Rosa smiles and waves from her desk and snow falls outside the window')

# 2. Rosa's welcome tour: the hooks and the water fountain
s = Scene()
s.add(room('#fdf3e1', '#cfa06d'))
s.add(hooks(60, 200, ['ROSA', 'SAMI', 'JUNE', 'MARCO'], ['#e85d75', '#2fa3a3', '#f2b134', '#7cb342']))
s.add(f'<rect x="640" y="90" width="300" height="190" rx="10" fill="#fff" stroke="#b97a45" stroke-width="10"/>' + octopus(720, 170, .55, '#e8742c') + g(sun(0, 0, 26), 850, 160, 1) + f'<text x="790" y="262" text-anchor="middle" font-family="{FONT}" font-size="24" font-weight="bold" fill="#c2541b">Our Art Wall</text>')
s.add(fountain(1040, 640))
s.add(rug(300, 720, 420))
s.add(child(330, 760, 1.06, left=(-30, -150), right=(30, -150), mouth='smile', holding=g(folder(), 0, -150), **SAMI))
s.add(child(640, 770, 1.1, left=(-56, -110), right=(156, -196), mouth='talk', **ROSA))
s.add(bubble(800, 330, 'Here is the water fountain!', '#c2541b', 32, tip=(740, 450)))
s.save(SLUG, 'girl-shows-new-classmate-around-the-classroom',
       'Rosa points to the water fountain and the coat hooks as she shows Sami around the classroom, and Sami holds a folder with an octopus drawing on it')

# 3. A snow aquarium: drawing sea animals in the snow at recess
s = Scene(sky='#c4def0')
s.add(f'<path d="M0 470 Q 400 430 800 470 T 1200 450 V 800 H 0 Z" fill="{F("#eef4f9", "vert")}"/>')
s.add(''.join(f'<rect x="{i*60}" y="400" width="14" height="90" rx="4" fill="#b97a45"/>' for i in range(21)) + '<rect x="0" y="420" width="1200" height="10" fill="#b97a45"/><rect x="0" y="455" width="1200" height="10" fill="#b97a45"/>')
s.add(snow_tree(1110, 470, .7), snow_tree(80, 470, .55))
s.add(f'<path d="M820 470 L 860 300 L 900 300 L 1000 470" fill="none" stroke="#2f7fc1" stroke-width="14" stroke-linecap="round"/><path d="M880 300 L 1060 460" stroke="{_mix("#f2b134", 0)}" stroke-width="26" stroke-linecap="round"/><path d="M850 330 h 50 M840 370 h 60 M830 410 h 70" stroke="#2f7fc1" stroke-width="8" stroke-linecap="round"/>')
s.add(f'<path d="M0 520 Q 600 480 1200 520 V 800 H 0 Z" fill="{F("#ffffff", "vert")}"/>')
s.add(''.join(f'<circle cx="{(i*151) % 1200}" cy="{20 + (i*83) % 360}" r="{3 + i % 3}" fill="#fff"/>' for i in range(26)))
snowlines = '<g transform="translate(0,0)">' + g(octopus(0, 0, 1, '#8fb6cf', line=True), 320, 690, .68) + g(octopus(0, 0, 1, '#8fb6cf', line=True), 575, 696, .6) + whale_line(860, 700, .8) + crab_line(1060, 712, .7) + '</g>'
s.add(snowlines)
s.add(child(200, 650, .9, right=(70, -110), mouth='grin', hat='#d7263d', holding=stick(70, -110, 120, 26), **SAMI))
s.add(child(450, 650, .9, left=(-70, -110), right=(70, -110), mouth='grin', hat='#f2b134', holding=stick(70, -110, 116, 24), **ROSA))
s.add(child(760, 610, .78, right=(70, -110), mouth='smile', hat='#2fa3a3', holding=stick(70, -110, 120, 30), **JUNE))
s.add(child(1110, 640, .8, left=(-70, -110), mouth='grin', hat='#8e5bbf', holding=stick(-70, -110, -120, 30), **MARCO))
s.save(SLUG, 'kids-draw-sea-animals-in-the-snow-at-recess',
       'On a snowy playground Rosa and Sami draw octopuses in the snow with sticks, while their friends June and Marco draw a whale and a crab nearby')
print('ok')
