import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-big-sorry'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
ELLIE = dict(skin='#a86b43', hair='#2b1a14', shirt='#f2b134', pants='#3d5a80', shoes='#d7263d', pony=True)
OSCAR = dict(skin='#f1c29b', hair='#a5552a', shirt='#3f9d6b', pants='#5b4a3a', shoes='#3a2a20', pony=False)
LOPEZ = dict(skin='#d9a077', hair='#3a241b', top='#1f8a8a', skirt='#3d3d5c', glasses=True, bun=True)
BOX, FLAG, TAPE, CAPE = '#c99a63', '#d7263d', '#3d8fd1', '#8e5bbf'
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
        arm = m.group(0); out = out.replace(arm, '', 1)
        k = out.rindex('</g>'); out = out[:k] + new + out[k:]
    return out


def adult(x, base, s=1, left=None, right=None, **kw):
    return _repose(re.sub(SHINE, '', grown_up(x, base, s, **kw)), kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)


def child(x, base, s=1, left=None, right=None, mouth='smile', cape=None, r=0, **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        extra = {'oh': '<ellipse cx="0" cy="-236" rx="9" ry="12" fill="#8a3a2a"/>',
                 'grin': '<path d="M-15 -243 Q 0 -218 15 -243 Z" fill="#8a3a2a"/>',
                 'worry': '<path d="M-11 -235 Q 0 -243 11 -235" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M-32 -296 L -12 -290 M32 -296 L 12 -290" stroke="#3a2a20" stroke-width="4" stroke-linecap="round" opacity=".0"/>'}[mouth]
        k = out.rindex('</g>'); out = out[:k] + extra + out[k:]
    out = _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    if cape:
        d = {'swirl': 'M-22 -200 Q -90 -200 -190 -150 Q -260 -120 -300 -150 Q -290 -80 -220 -50 Q -120 -10 -20 -60 L 40 -90 L 22 -200 Z',
             'hang': 'M-24 -202 Q -64 -120 -74 -26 Q 0 -6 74 -26 Q 64 -120 24 -202 Z'}[cape]
        folds = {'swirl': 'M-60 -170 Q -150 -120 -250 -110 M-50 -130 Q -120 -70 -190 -66', 'hang': 'M-50 -60 V -30 M50 -60 V -30'}[cape]
        back = f'<path d="{d}" fill="{F(CAPE)}"/><path d="{folds}" stroke="{_mix(CAPE, -.25)}" stroke-width="6" fill="none" stroke-linecap="round"/>'
        k = out.index('>') + 1; out = out[:k] + back + out[k:]
        k = out.rindex('</g>'); out = out[:k] + f'<path d="M-26 -196 Q 0 -178 26 -196" stroke="{CAPE}" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="0" cy="-186" r="8" fill="{F("#ffd34d")}"/>' + out[k:]
    return f'<g transform="rotate({r} {x} {base})">{out}</g>' if r else out


def bubble(x, y, lines, c, size=34, tip=None):
    lines = [lines] if isinstance(lines, str) else lines
    w = max(len(t) for t in lines) * size * 0.55 + 56; h = len(lines) * size * 1.2 + 34
    bx, by = max(x-w/2+60, min(x+w/2-60, tip[0])), y+h-20
    return (f'<path d="M{bx-22} {by} L {tip[0]} {tip[1]} L {bx+22} {by} Z" fill="#fff" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>'
            f'<rect x="{x-w/2:.0f}" y="{y}" width="{w:.0f}" height="{h:.0f}" rx="30" fill="#fff" stroke="{c}" stroke-width="6"/>'
            + ''.join(f'<text x="{x}" y="{y + 18 + size*(0.92 + i*1.2):.0f}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{t}</text>' for i, t in enumerate(lines)))


def txt(x, y, t, size=30, c='#3a2a20', r=0):
    return f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" text-anchor="middle" stroke="#fff" stroke-width="8" paint-order="stroke" transform="rotate({r} {x} {y})">{t}</text>'


def tower(x, base, w=90, h=230, r=0, tape=False, flag=True):
    d = _mix(BOX, -.3)
    cren = ''.join(f'<rect x="{-w/2 - 6 + i*(w+12)/3 + 2:.0f}" y="{-h-22}" width="{(w+12)/3 - 8:.0f}" height="30" rx="3" fill="{F(BOX, "cyl")}"/>' for i in range(3))
    fl = f'<rect x="-3" y="{-h-96}" width="6" height="82" fill="#8d5a2b"/><path d="M3 {-h-96} L 58 {-h-78} L 3 {-h-58} Z" fill="{F(FLAG)}"/>' if flag else ''
    tp = ''.join(f'<rect x="{-w/2-3}" y="{yy}" width="{w+6}" height="15" rx="3" fill="{F(TAPE, "vert")}"/>' for yy in (-h+34, -h+128)) if tape else ''
    return g(fl + f'<rect x="{-w/2}" y="{-h}" width="{w}" height="{h}" rx="4" fill="{F(BOX, "cyl")}"/>' + cren
             + f'<path d="M-13 {-h+104} V {-h+80} Q 0 {-h+58} 13 {-h+80} V {-h+104} Z" fill="{d}"/>' + tp, x, base, 1, r)


def wall(x, base, w=220, h=130, gate=True, bridge=False):
    d = _mix(BOX, -.1)
    out = f'<rect x="{-w/2}" y="{-h}" width="{w}" height="{h}" fill="{F(d, "vert")}"/>' + ''.join(f'<rect x="{-w/2 + 6 + i*w/5:.0f}" y="{-h-18}" width="{w/5-12:.0f}" height="24" rx="3" fill="{F(d, "vert")}"/>' for i in range(5))
    out += ''.join(f'<path d="M{-w/2+14+i*58} {-h+26+(i%2)*14} h 30" stroke="{_mix(BOX, -.28)}" stroke-width="4" stroke-linecap="round"/>' for i in range(4))
    if gate: out += f'<path d="M-42 0 V -62 Q 0 -112 42 -62 V 0 Z" fill="#5a3d26"/>'
    if bridge: out += f'<path d="M-40 -2 L 40 -2 L 62 48 L -62 48 Z" fill="{F("#a8743f", "vert")}"/><path d="M-48 14 H 48 M-54 30 H 54" stroke="#7a5129" stroke-width="4"/><path d="M-40 -66 L -60 46 M40 -66 L 60 46" stroke="#f7f0e0" stroke-width="4"/>'
    return g(out, x, base)


def room(wall_c='#eaf3ee', floor='#cfa06d'):
    out = (f'<rect width="1200" height="800" fill="{F(wall_c, "vert")}"/><rect y="590" width="1200" height="210" fill="{F(floor, "vert")}"/><rect y="584" width="1200" height="12" fill="{_mix(floor, -.2)}"/>')
    return out


def art_wall(x, y):
    cs = ('#ffe1a8', '#cfe6f7', '#f9d2d8')
    art = (g(sun(0, 0, 26), 46, 54, .55), leaf(45, 55, 1, 10, '#7cb342', '#4b7a22'), f'<circle cx="45" cy="55" r="24" fill="{F("#e8742c")}"/>')
    return ''.join(g(f'<rect width="92" height="108" rx="6" fill="#fff"/><rect x="7" y="7" width="78" height="94" rx="4" fill="{cs[i]}"/>{art[i]}<circle cx="46" cy="2" r="6" fill="#d7263d"/>', x + i*112, y + (i % 2)*12, 1, (-3, 2, -2)[i]) for i in range(3))


def bookshelf(x, base, w=230, rows=2):
    h = rows * 112 + 16; cs = ('#d7263d', '#f2b134', '#2e7d32', '#8e6bbf', '#3d8fd1', '#e8742c')
    out = shadow(x + w/2, base, w*.55, 12, .2) + f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" rx="8" fill="{F("#b97a45", "vert")}"/>'
    for r_ in range(rows):
        y = base - h + 14 + r_*112; out += f'<rect x="{x+12}" y="{y}" width="{w-24}" height="96" fill="#7d4f2a"/>'
        out += ''.join(f'<rect x="{x+18+i*27}" y="{y+96-(64+(i*13+r_*7)%26)}" width="23" height="{64+(i*13+r_*7)%26}" rx="3" fill="{F(cs[(i+r_*2)%6], "cyl")}"/>' for i in range(int((w-36)//27)))
    return out


# 1. The cape swooshes and the castle tumbles; Oscar gasps
s = Scene()
s.add(room())
s.add(window(60, 80, 250, 210), art_wall(400, 100), bookshelf(930, 600, 230))
s.add(shadow(640, 716, 230, 26, .25))
s.add(tower(735, 690, 88, 220), tower(618, 690, 80, 215, flag=False), wall(640, 710, 210, 130), tower(570, 660, 88, 210, -34), tower(800, 720, 80, 160, 24, flag=False))
s.add(''.join(f'<path d="M{a} {b} l {c} {d}" stroke="#e8742c" stroke-width="7" stroke-linecap="round"/>' for a, b, c, d in ((478, 408, -20, -22), (510, 380, -8, -28), (452, 446, -28, -6))))
s.add(g(f'<path d="M-46 -8 L 30 -20 L 46 6 L -34 20 Z" fill="{F("#a8743f", "vert")}"/><path d="M-20 -12 L -8 16 M6 -16 L 18 11" stroke="#7a5129" stroke-width="4"/>', 520, 750))
s.add(g(child(0, 0, 1.08, left=(-84, -196), right=(84, -196), mouth='grin', cape='swirl', r=0, **ELLIE), 0, 0).replace('translate(0,0) rotate(0) scale(1.08)', 'translate(0,0) rotate(0) scale(-1.08,1.08)', 1).replace('<g transform="translate(0,0) rotate(0) scale(1)">', '<g transform="translate(250,745)">', 1))
s.add(child(1010, 745, 1.02, left=(-40, -246), right=(40, -246), mouth='oh', **OSCAR))
s.add(txt(610, 330, 'CRUNCH!', 66, '#d7263d', -6))
s.save(SLUG, 'girl-in-purple-cape-knocks-over-cardboard-castle',
       'In a classroom Ellie spins in a long purple cape, and the cape hits a tall cardboard castle so its towers tumble, while her friend Oscar gasps with his hands on his cheeks')

# 2. Ms. Lopez shows the three planks of a Big Sorry
s = Scene()
s.add(room('#eef0fa'))
planks = ''.join(g(f'<rect x="-190" y="-34" width="380" height="68" rx="12" fill="{F(c, "vert")}"/><circle cx="-160" cy="0" r="20" fill="#fff"/><text x="-160" y="10" text-anchor="middle" font-family="{FONT}" font-size="28" font-weight="bold" fill="#3a2a20">{i+1}</text><text x="22" y="11" text-anchor="middle" font-family="{FONT}" font-size="33" font-weight="bold" fill="#3a2a20">{t}</text>', 640, 210 + i*84) for i, (t, c) in enumerate((('I did it.', '#ffc766'), ('You feel sad.', '#9fd0f2'), ('How can I help?', '#a9d98a'))))
s.add(f'<rect x="410" y="60" width="460" height="400" rx="16" fill="#fff" stroke="#b97a45" stroke-width="12"/><text x="640" y="136" text-anchor="middle" font-family="{FONT}" font-size="44" font-weight="bold" fill="#c2541b">A Big Sorry</text>' + planks)
s.add(bookshelf(950, 600, 220))
s.add(table(470, 530, 340))
s.add(g(f'<path d="M-60 0 L 50 -12 L 66 8 L -46 22 Z" fill="{F("#a8743f", "vert")}"/><path d="M-24 -3 L -10 17 M10 -8 L 26 13" stroke="#7a5129" stroke-width="4"/>', 640, 512))
s.add(adult(270, 765, 1.12, right=(150, -330), **LOPEZ))
s.add(child(920, 765, 1.08, mouth='smile', cape='hang', **ELLIE))
s.save(SLUG, 'teacher-shows-girl-three-steps-of-a-big-sorry',
       'Ms. Lopez points to a board with three planks that say I did it, You feel sad and How can I help, while Ellie in the purple cape listens')

# 3. Ellie holds the tower, Oscar has the tape; the castle is strong again
s = Scene()
s.add(room('#fdf3e1'))
s.add(window(80, 80, 250, 210), art_wall(790, 90))
s.add(f'<circle cx="265" cy="140" r="24" fill="{F("#ffd34d")}"/>')
s.add(shadow(600, 722, 270, 28, .25))
s.add(tower(510, 660, 80, 290, tape=True), tower(690, 660, 80, 290, tape=True))
s.add(wall(600, 706, 260, 150, bridge=True))
s.add(tower(455, 720, 92, 230, tape=True, flag=False), tower(745, 720, 92, 230, tape=True, flag=False))
s.add(child(290, 760, 1.08, right=(108, -190), mouth='grin', **ELLIE))
s.add(child(920, 760, 1.08, left=(-84, -190), mouth='grin', **OSCAR))
s.add(g(f'<circle r="32" fill="{F(TAPE)}"/><circle r="17" fill="#fdf3e1"/><circle r="17" fill="none" stroke="#c99a63" stroke-width="6"/>', 818, 548))
s.add(f'<path d="M560 210 C 536 176 566 150 600 184 C 634 150 664 176 640 210 Q 624 234 600 250 Q 576 234 560 210 Z" fill="{F("#e85d75")}"/>')
s.save(SLUG, 'two-friends-fix-cardboard-castle-together-with-tape',
       'Ellie holds a cardboard tower steady while Oscar holds a roll of blue tape, and the mended castle stands tall with red flags, blue tape stripes and a drawbridge')
print('ok')
