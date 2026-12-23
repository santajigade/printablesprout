import sys, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'asking-for-help-is-brave'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
HANA = dict(skin='#e8bf98', hair='#1b1410', shirt='#8e5bbf', pants='#3d5a80', shoes='#e85d75', pony=True)
HANA_COAT = dict(HANA, shirt='#2fa3a3')
ARJUN = dict(skin='#a86b43', hair='#1e120c', shirt='#f2b134', pants='#3a4a66', shoes='#3a2a20', pony=False)
JUNIE = dict(skin='#f1c29b', hair='#b5452c', shirt='#e8742c', pants='#4a4a5e', shoes='#7a2e3a', pony=True)
DEE = dict(skin='#7a4a2e', hair='#1e120c', top='#f2b134', skirt='#3d3d5c', glasses=False, bun=True)
LOPEZ = dict(skin='#c68f63', hair='#2b1a14', top='#3d7a5c', skirt='#4a4a5e', glasses=True, bun=False)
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




def thought(x, y, lines, c, size=32, tip=(0, 0)):
    """A thought cloud: rounded box plus small circles trailing to the thinker's head."""
    lines = [lines] if isinstance(lines, str) else lines
    w = max(len(t) for t in lines) * size * 0.56 + 60; h = len(lines) * size * 1.2 + 36
    by = y + h
    dots = ''.join(f'<circle cx="{x + (tip[0]-x)*t:.0f}" cy="{by + (tip[1]-by)*t:.0f}" r="{r}" fill="#fff" stroke="{c}" stroke-width="5"/>' for t, r in ((.3, 16), (.6, 11), (.85, 7)))
    return (dots + f'<rect x="{x-w/2:.0f}" y="{y}" width="{w:.0f}" height="{h:.0f}" rx="{h/2:.0f}" fill="#fff" stroke="{c}" stroke-width="6"/>'
            + ''.join(f'<text x="{x}" y="{y + 20 + size*(0.92 + i*1.2):.0f}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{t}</text>' for i, t in enumerate(lines)))


def top_desk(x, top=600, w=340, c='#d39a62'):
    """A school desk seen a little from above: a top surface, a front panel and legs."""
    return (shadow(x, 778, w*.5, 12, .2) +
            f'<path d="M{x-w/2} {top+40} L {x+w/2} {top+40} L {x+w/2-34} {top} L {x-w/2+34} {top} Z" fill="{F(c, "vert")}"/>'
            f'<rect x="{x-w/2}" y="{top+40}" width="{w}" height="16" rx="4" fill="{_mix(c, -.2)}"/>'
            f'<rect x="{x-w/2+16}" y="{top+56}" width="{w-32}" height="70" rx="4" fill="{F(_mix(c, -.12), "vert")}"/>'
            f'<rect x="{x-w/2+24}" y="{top+126}" width="14" height="{652-top}" fill="#8a8f99"/><rect x="{x+w/2-38}" y="{top+126}" width="14" height="{652-top}" fill="#8a8f99"/>')


def paper(x, y, hole=True):
    """A number puzzle page lying on a desk, with an eraser hole."""
    out = (f'<path d="M{x-84} {y+30} L {x+70} {y+32} L {x+58} {y} L {x-74} {y-2} Z" fill="#ffffff" stroke="#c9c2b4" stroke-width="2"/>'
           + ''.join(f'<path d="M{x-66 + i*2} {y+6 + i*8} h {100 - i*2}" stroke="#9fb6cf" stroke-width="3"/>' for i in range(3)))
    if hole:
        out += f'<ellipse cx="{x+30}" cy="{y+16}" rx="12" ry="6" fill="#6b4a2e"/><circle cx="{x+50}" cy="{y+24}" r="2.5" fill="#e88aa0"/><circle cx="{x+44}" cy="{y+27}" r="2" fill="#e88aa0"/><circle cx="{x+56}" cy="{y+20}" r="2" fill="#e88aa0"/>'
    return out


def hand(x, y, skin, r=14):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{F(skin)}"/>'


def pencil(x, y, ang=-35, c='#f2b134'):
    return f'<g transform="translate({x},{y}) rotate({ang})"><rect x="-6" y="-60" width="12" height="56" fill="{c}"/><path d="M-6 -4 L 0 10 L 6 -4 Z" fill="#f0d2a8"/><path d="M-2 5 L 0 10 L 2 5 Z" fill="#3a2a20"/><rect x="-6" y="-70" width="12" height="10" fill="#e88aa0"/></g>'


def board(x, y, w, h, lines):
    out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="#2f5d50" stroke="#b97a45" stroke-width="12"/>'
    for i, (t, size, col) in enumerate(lines):
        out += f'<text x="{x + w/2}" y="{y + 64 + i*62}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{col}">{t}</text>'
    return out


def blocks(x, y, n, c='#2f7fc1', size=30):
    return ''.join(f'<rect x="{x + i*(size+6)}" y="{y-size}" width="{size}" height="{size}" rx="5" fill="{F(c)}"/>' for i in range(n))


def boots(c='#d7263d'):
    return f'<path d="M-44 -54 h 30 v 44 h -30 Z M14 -54 h 30 v 44 h -30 Z" fill="{F(c, "cyl")}"/><ellipse cx="-24" cy="-10" rx="28" ry="12" fill="{F(c)}"/><ellipse cx="24" cy="-10" rx="28" ry="12" fill="{F(c)}"/>'


def zipper(stuck=True):
    out = '<path d="M0 -186 V -80" stroke="#1f6f6f" stroke-width="4"/>' + ''.join(f'<path d="M-4 {-180 + i*10} h 8" stroke="#cfd6dc" stroke-width="2.5"/>' for i in range(10))
    return out + '<rect x="-6" y="-112" width="12" height="18" rx="3" fill="#cfd6dc" stroke="#8a8f99" stroke-width="2"/>'


def school_door(x, base, w=180, h=360):
    return (f'<rect x="{x-10}" y="{base-h-10}" width="{w+20}" height="{h+10}" rx="6" fill="{F("#b5452c", "vert")}"/>'
            f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" fill="{F("#e9eef2", "vert")}"/><rect x="{x+30}" y="{base-h+30}" width="{w-60}" height="110" rx="6" fill="#a9cde6"/>'
            f'<circle cx="{x+w-24}" cy="{base-h/2}" r="8" fill="#8a8f99"/>')


def fort(x, base):
    out = ''
    for row in range(3):
        for i in range(5 - row):
            bx = x + i*62 + row*31
            out += f'<rect x="{bx}" y="{base - 46 - row*44}" width="58" height="42" rx="12" fill="{F("#ffffff")}" stroke="#d6e4ee" stroke-width="3"/>'
    return out


# ---------- 1. Hana stuck on the number puzzle ----------
s = Scene()
s.add(room('#eaf2f7', '#cfa06d'))
s.add(snow_window(40, 70, 260, 220))
s.add(board(700, 70, 420, 230, [('Number Puzzles', 40, '#ffffff'), ('3 + 2 = 5', 36, '#ffe1a8'), ('4 + &#9633; = 7', 36, '#ffe1a8')]))
s.add(child(500, 740, 1.1, left=(-82, -111), right=(66, -114), mouth='flat', hot=True, down=True, **HANA))
s.add(top_desk(500, 600, 340))
s.add(paper(490, 606, hole=True))
s.add(hand(410, 622, HANA['skin']), hand(570, 616, HANA['skin']), pencil(572, 616, -30))
s.add(child(940, 760, 1.0, left=(-80, -118), right=(64, -122), mouth='smile', down=True, **ARJUN))
s.add(top_desk(940, 620, 320, '#c98f58'))
s.add(paper(930, 626, hole=False), hand(860, 640, ARJUN['skin']), hand(1004, 636, ARJUN['skin']), pencil(1006, 636, -30, '#7cb342'))
s.add(thought(470, 90, ['Everyone knows', 'this but me!'], '#6a3fa0', 32, tip=(500, 360)))
s.save(SLUG, 'girl-stuck-on-number-puzzle-in-class',
       'Hana sits at her classroom desk with hot cheeks, looking at a number puzzle page with an eraser hole in it, while her classmate Arjun writes and snow falls outside the window')

# ---------- 2. Ms. Dee helps with the stuck zipper ----------
s = Scene(sky='#c4def0')
s.add(f'<rect x="0" y="150" width="330" height="420" fill="{F("#d9876a", "vert")}"/>' + ''.join(f'<path d="M0 {190 + i*40} H 330" stroke="#c4705a" stroke-width="3"/>' for i in range(10)))
s.add(school_door(70, 560))
s.add(f'<path d="M0 520 Q 600 480 1200 520 V 800 H 0 Z" fill="{F("#ffffff", "vert")}"/>')
s.add(snow_tree(1120, 520, .6))
s.add(child(930, 600, .72, left=(-60, -100), right=(60, -100), mouth='grin', hat='#f2b134', **JUNIE))
s.add(child(1050, 610, .7, left=(-60, -100), right=(60, -100), mouth='grin', hat='#7cb342', **ARJUN))
s.add(fort(860, 640))
s.add(''.join(f'<circle cx="{(i*151) % 1200}" cy="{20 + (i*83) % 360}" r="{3 + i % 3}" fill="#fff"/>' for i in range(26)))
s.add(child(420, 730, 1.1, left=(-12, -150), right=(14, -118), mouth='flat', hot=True, hat='#e85d75', holding=zipper(), **HANA_COAT))
s.add(adult(640, 740, 1.05, left=(-196, -160), **DEE))
s.add(g(boots(), 640, 740, 1.05))
s.add(bubble(700, 50, 'Do you need some help?', '#c2541b', 34, tip=(680, 300)))
s.save(SLUG, 'recess-helper-fixes-girls-stuck-coat-zipper',
       'On a snowy playground Ms. Dee, the recess helper in red boots, helps Hana with her stuck teal coat zipper, while friends build a snow fort behind them')

# ---------- 3. Hana raises her hand; Mr. Lopez brings blocks ----------
s = Scene()
s.add(room('#fdf3e1', '#cfa06d'))
s.add(board(50, 60, 350, 230, [('Number Puzzles', 38, '#ffffff'), ('4 + 3 = 7', 40, '#ffe1a8')]))
s.add(snow_window(880, 70, 260, 210))
s.add(child(420, 740, 1.1, left=(-82, -111), right=(56, -330), mouth='grin', **HANA))
s.add(top_desk(420, 600, 410))
s.add(paper(300, 608, hole=True))
s.add(blocks(392, 630, 7, size=26))
s.add(hand(262, 624, HANA['skin']))
s.add(adult(700, 900, 1.0, left=(-150, -270), mouth='smile', **LOPEZ))
s.add(child(1010, 760, .95, left=(-110, -140), right=(60, -120), mouth='smile', **ARJUN))
s.add(top_desk(1010, 640, 300, '#c98f58'))
s.add(bubble(650, 40, 'I need help, please.', '#6a3fa0', 34, tip=(470, 330)))
s.save(SLUG, 'girl-raises-hand-to-ask-teacher-for-help',
       'Hana raises her hand high and smiles as Mr. Lopez shows her seven blue counting blocks on her desk, and Arjun leans over to look')
print('ok')
