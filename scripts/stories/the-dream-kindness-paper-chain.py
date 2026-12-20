import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-dream-kindness-paper-chain'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
JADA = dict(skin='#8d5a3b', hair='#1e1410', shirt='#f2b134', pants='#3d5a80', shoes='#3a2a20', pony=False, bun=True)
DIEGO = dict(skin='#d9a066', hair='#2e1c12', shirt='#1e88e5', pants='#4a4a5a', shoes='#3a2a20', pony=False)
PRIYA = dict(skin='#b07a4f', hair='#1b1b1b', shirt='#8e6bbf', pants='#e85d75', shoes='#3a2a20', pony=True)
HANA = dict(skin='#f1d2b0', hair='#2a1a12', shirt='#e57373', pants='#5b4a7a', shoes='#3a2a20', pony=True)
RIVERA = dict(skin='#c68e63', hair='#3b2418', top='#2e7d32', skirt='#3d3d5c', glasses=False, bun=True)
DAD = dict(skin='#8d5a3b', hair='#1e1410', top='#d7263d', skirt='#3d4f6b', glasses=False, bun=False)
LINKS = ('#d7263d', '#f2b134', '#1e88e5', '#43a047', '#8e6bbf', '#e8742c')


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


def child(x, base, s=1, left=None, right=None, talk=False, **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if talk:
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        out = out.replace('</g>', '<ellipse cx="0" cy="-238" rx="9" ry="10" fill="#8a3a2a"/></g>', 1)
    return _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)


def txt(x, y, t, size=30, c='#3a2a20', r=0, stroke=True, anchor='middle'):
    st = ' stroke="#fff" stroke-width="5" paint-order="stroke"' if stroke else ''
    return f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" text-anchor="{anchor}"{st} transform="rotate({r} {x} {y})">{t}</text>'


def bubble(x, y, text, c, size=36, w=None):
    w = w or len(text) * size * 0.56 + 50
    return (f'<path d="M{x-30} {y+size-2} L {x-60} {y+size+40} L {x+4} {y+size-2} Z" fill="#ffffff" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>'
            f'<rect x="{x - w/2:.0f}" y="{y-38}" width="{w:.0f}" height="{size+34}" rx="30" fill="#ffffff" stroke="{c}" stroke-width="6"/>'
            f'<text x="{x}" y="{y + size*0.32:.0f}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{text}</text>')


def sparkle(x, y, r=14, c='#f2b134'):
    return f'<path d="M{x} {y-r} Q {x+3} {y-3} {x+r} {y} Q {x+3} {y+3} {x} {y+r} Q {x-3} {y+3} {x-r} {y} Q {x-3} {y-3} {x} {y-r} Z" fill="{c}"/>'


def heart(x, y, r=16, c='#e85d75'):
    return f'<path d="M{x} {y+r} C {x-r*1.8} {y-r*0.2} {x-r*0.9} {y-r*1.5} {x} {y-r*0.5} C {x+r*0.9} {y-r*1.5} {x+r*1.8} {y-r*0.2} {x} {y+r} Z" fill="{F(c)}"/>'


def chain(pts, n, size=1.0, start=0):
    """A paper chain along a list of points (polyline), n links, alternating open loops and side-on loops."""
    segs = [(pts[i], pts[i+1]) for i in range(len(pts) - 1)]
    lens = [math.dist(a, b) for a, b in segs]; total = sum(lens)
    out = ''
    for k in range(n):
        d = total * (k + 0.5) / n
        for (a, b), L in zip(segs, lens):
            if d <= L: break
            d -= L
        t = d / L; x = a[0] + (b[0] - a[0]) * t; y = a[1] + (b[1] - a[1]) * t
        ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
        c = LINKS[(k + start) % len(LINKS)]
        if k % 2 == 0:
            out += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{22*size:.1f}" ry="{14*size:.1f}" fill="none" stroke="{c}" stroke-width="{9*size:.1f}" transform="rotate({ang:.0f} {x:.1f} {y:.1f})"/>'
            out += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{22*size:.1f}" ry="{14*size:.1f}" fill="none" stroke="{_mix(c, .35)}" stroke-width="{2.5*size:.1f}" transform="rotate({ang:.0f} {x:.1f} {y:.1f}) translate(0 {-3*size:.1f})"/>'
        else:
            out += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{22*size:.1f}" ry="{7*size:.1f}" fill="none" stroke="{_mix(c, -.12)}" stroke-width="{9*size:.1f}" transform="rotate({ang + 90:.0f} {x:.1f} {y:.1f})"/>'
    return out


def strip(x, y, c, r=0, w=150, h=34, label=''):
    out = f'<rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" rx="4" fill="{F(c, "vert")}"/>'
    if label:
        out += f'<text x="0" y="7" font-family="{FONT}" font-size="17" font-weight="bold" fill="#3a2a20" text-anchor="middle">{label}</text>'
    else:
        out += f'<path d="M{-w/2+14} 2 H {w/2-30}" stroke="{_mix(c, -.35)}" stroke-width="3" stroke-dasharray="10 8" stroke-linecap="round"/>'
    return g(out, x, y, 1, r)


def classroom(wall='#fdf0dc', floor='#c79a6a'):
    return (f'<rect x="0" y="0" width="1200" height="800" fill="{F(wall, "vert")}"/>'
            + ''.join(f'<rect x="{x}" y="0" width="40" height="610" fill="{_mix(wall, -.035)}"/>' for x in range(30, 1200, 120))
            + f'<rect x="0" y="610" width="1200" height="190" fill="{F(floor, "vert")}"/><rect x="0" y="604" width="1200" height="12" fill="{_mix(floor, -.2)}"/>')


def chalkboard(x, y, w, h, lines):
    out = (f'<rect x="{x-14}" y="{y-14}" width="{w+28}" height="{h+28}" rx="10" fill="{F("#a0703f", "vert")}"/>'
           f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{F("#2f5d46", "vert")}"/>'
           f'<rect x="{x+20}" y="{y+h+6}" width="{w-40}" height="10" rx="4" fill="#8a5c30"/><rect x="{x+60}" y="{y+h}" width="30" height="8" rx="3" fill="#ffffff"/>')
    for i, (t, size, c) in enumerate(lines):
        out += f'<text x="{x + w/2}" y="{y + 58 + i*62}" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" text-anchor="middle">{t}</text>'
    return out


def tray(x, y, s=1):
    return g(f'<rect x="-70" y="-14" width="140" height="28" rx="8" fill="{F("#4fc3f7", "vert")}"/>'
             f'<ellipse cx="-30" cy="-18" rx="24" ry="10" fill="{F("#f2b134")}"/><rect x="10" y="-36" width="22" height="26" rx="4" fill="{F("#ffffff", "cyl")}"/>'
             f'<rect x="10" y="-36" width="22" height="8" fill="#1e88e5"/><circle cx="50" cy="-22" r="12" fill="{F("#d7263d")}"/><path d="M50 -34 V -40" stroke="#5b3a29" stroke-width="3"/>', x, y, s)


# 1. Ms. Rivera tells the class about the Dream Kindness Chain; Jada holds up an empty yellow strip
s = Scene()
s.add(classroom())
s.add(chalkboard(300, 60, 560, 210, [('MLK Day: A Day On,', 40, '#ffffff'), ('Not a Day Off!', 40, '#ffffff'), ('What are you doing for others?', 30, '#ffe08a')]))
s.add(window(950, 90, 220, 200, '#ffffff', '#cfe3f2'))
s.add(adult(150, 730, 1.0, right=(118, -300), **RIVERA))
s.add(strip(150 + 128, 730 - 322, '#d7263d', -18, 120, 30), strip(150 + 140, 730 - 300, '#1e88e5', -8, 120, 30))
s.add(child(470, 700, .92, **DIEGO))
s.add(child(680, 700, .95, right=(100, -310), **JADA))
s.add(strip(680 + 118 * .95, 700 - 340 * .95, '#f2b134', -14, 150, 36))
s.add(child(890, 700, .92, left=(-50, -130), **PRIYA))
s.add(table(330, 560, 700, '#9a6436', '#c98b4b'))
s.add(strip(440, 552, '#43a047', 6, 130, 28), strip(560, 548, '#e8742c', -4, 130, 28), strip(920, 552, '#8e6bbf', 5, 130, 28))
s.add(chain([(640, 548), (800, 548)], 7, .8))
s.add(f'<rect x="830" y="526" width="34" height="18" rx="4" fill="{F("#5a5a66", "vert")}"/>')
s.add(sparkle(760, 340, 14), sparkle(620, 300, 10, '#e85d75'))
s.save(SLUG, 'teacher-and-kids-making-mlk-day-kindness-paper-chain-in-classroom',
       'In a classroom, Ms. Rivera holds up colored paper strips by a chalkboard that says MLK Day: A Day On, Not a Day Off and What are you doing for others, while Jada holds up an empty yellow strip and Diego and Priya stand at a table with the start of a paper chain')

# 2. At lunch Jada waves the new girl Hana over to sit with her and Diego
s = Scene()
s.add(classroom('#e6f2e6', '#b9a283'))
s.add(f'<rect x="60" y="80" width="300" height="70" rx="12" fill="{F("#ffffff", "vert")}"/>' + txt(210, 128, 'Lunch Room', 38, '#2e7d32', stroke=False))
s.add(window(460, 70, 240, 200, '#ffffff', '#cfe3f2'), window(760, 70, 240, 200, '#ffffff', '#cfe3f2'))
s.add(child(230, 700, .9, **DIEGO))
s.add(child(440, 700, .92, right=(70, -250), talk=True, **JADA))
s.add(table(90, 560, 620, '#7a8a99', '#aab8c4'))
s.add(tray(230, 550, .9), tray(470, 550, .9))
s.add(f'<rect x="560" y="530" width="120" height="22" rx="6" fill="{F("#e6eef3", "vert")}"/>')
s.add(child(950, 750, 1.0, left=(-50, -128), right=(50, -128), **HANA))
s.add(tray(950, 750 - 124, 1.0))
s.add(bubble(560, 330, 'Hana! Sit with us!', '#e8742c', 36))
s.add(heart(820, 360, 16), heart(860, 320, 11, '#f2b134'), sparkle(1080, 380, 14, '#8e6bbf'))
s.save(SLUG, 'girl-invites-new-classmate-to-sit-at-lunch-table',
       'In the school lunch room, Jada waves from the table and calls Hana! Sit with us! to a new girl named Hana, who holds her lunch tray, while Diego sits next to Jada')

# 3. By Friday the chain goes all around the classroom; the class cheers
s = Scene()
s.add(classroom('#fdf0dc', '#c79a6a'))
s.add(f'<rect x="980" y="250" width="170" height="360" rx="8" fill="{F("#b97a45", "cyl")}"/><rect x="998" y="270" width="134" height="110" rx="6" fill="#cfe3f2"/><circle cx="1110" cy="450" r="10" fill="{F("#ffd34d")}"/>')
s.add(window(60, 150, 220, 200, '#ffffff', '#cfe3f2'))
s.add(f'<rect x="330" y="230" width="560" height="70" rx="14" fill="{F("#ffffff", "vert")}" stroke="#f2b134" stroke-width="5"/>' + txt(610, 278, 'Our Dream Kindness Chain', 38, '#d7263d', stroke=False))
s.add(chain([(0, 60), (150, 130), (300, 70), (450, 140), (600, 80), (750, 140), (900, 70), (1065, 235), (1200, 80)], 66, 1.0))
s.add(chain([(0, 430), (40, 380), (60, 140)], 10, .9, 3))
s.add(f'<rect x="410" y="320" width="400" height="56" rx="12" fill="{F("#fff5d6", "vert")}"/>' + txt(610, 360, '112 links of kindness!', 32, '#2e7d32', stroke=False))
s.add(adult(160, 740, .9, right=(100, -280), **RIVERA))
s.add(child(370, 760, .85, left=(-70, -250), right=(70, -250), **DIEGO))
s.add(child(560, 770, .9, left=(-74, -260), right=(74, -260), talk=True, **JADA))
s.add(child(750, 760, .85, left=(-70, -250), right=(70, -250), **HANA))
s.add(child(920, 770, .85, left=(-70, -250), right=(70, -250), **PRIYA))
s.add(sparkle(470, 450, 14), sparkle(660, 440, 12, '#e85d75'), sparkle(840, 460, 14, '#1e88e5'), heart(280, 470, 14))
s.save(SLUG, 'kids-cheer-under-kindness-paper-chain-around-classroom',
       'A long rainbow paper chain loops all around the classroom walls and over the door under a sign that says Our Dream Kindness Chain and 112 links of kindness, while Jada, Diego, Hana, Priya and Ms. Rivera cheer with their arms up')
print('ok')
