import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import bush, stars, moon
SLUG = 'stone-soup'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
TRAVELER = dict(skin='#e7b48c', hair='#7a4e2d', top='#5b8a3c', skirt='#6b4a2d', glasses=False, bun=False)
FARMER = dict(skin='#a8704a', hair='#2b1a10', top='#3d73b8', skirt='#4a4a5e', glasses=False, bun=False)
BAKER = dict(skin='#f1c29b', hair='#c2541b', top='#e85d75', skirt='#6b4a7a', glasses=False, bun=True)
GRANNY = dict(skin='#e0ac82', hair='#d9d4ce', top='#7a5ca8', skirt='#4a4a5e', glasses=True, bun=True)
LOTTE = dict(skin='#f1c29b', hair='#e0a23a', shirt='#f2b134', pants='#3d5a80', shoes='#d7263d', pony=True)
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


def _extra(out, svg, before_arms=False):
    k = out.rindex('</g>'); return out[:k] + svg + out[k:]


MOUTHS = {'oh': '<ellipse cx="0" cy="-236" rx="9" ry="12" fill="#8a3a2a"/>',
          'grin': '<path d="M-15 -243 Q 0 -218 15 -243 Z" fill="#8a3a2a"/>'}


def child(x, base, s=1, left=None, right=None, mouth='smile', extra='', **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        out = _extra(out, MOUTHS[mouth])
    out = _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    return _extra(out, extra) if extra else out


def hat():
    return (f'<ellipse cx="0" cy="-376" rx="86" ry="16" fill="{F("#6e4a2a")}"/>'
            f'<path d="M-50 -378 Q -48 -440 0 -444 Q 48 -440 50 -378 Z" fill="{F("#7a5530")}"/>'
            f'<rect x="-50" y="-394" width="100" height="14" fill="#c2541b"/>')


def beard():
    return f'<path d="M-46 -320 Q -50 -262 0 -258 Q 50 -262 46 -320 Q 30 -292 0 -292 Q -30 -292 -46 -320 Z" fill="{F("#7a4e2d")}"/><path d="M-15 -300 Q 0 -288 15 -300" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>'


def person(x, base, s=1, left=None, right=None, extra='', traveler=False, mouth=None, **kw):
    out = _repose(re.sub(SHINE, '', grown_up(x, base, s, **kw)), kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)
    if traveler:
        out = _extra(out, beard() + hat())
    if mouth == 'grin':
        out = re.sub(r'<path d="M-15 -304 Q 0 -290 15 -304"[^>]*/>', '', out)
        out = _extra(out, '<path d="M-17 -306 Q 0 -280 17 -306 Z" fill="#8a3a2a"/>')
    return _extra(out, extra) if extra else out


def cottage(x, base, w=260, wall='#f3e2c6', roof='#c2541b', shut=True, door_open=False, lit=False, h=200):
    win = '#ffe08a' if lit else '#bfe3f5'
    out = (shadow(x + w / 2, base + 2, w * 0.55, 14, .18) +
           f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" fill="{F(wall, "vert")}"/>'
           f'<path d="M{x-26} {base-h+8} L {x+w/2} {base-h-120} L {x+w+26} {base-h+8} Z" fill="{F(roof)}"/>')
    wx, wy = x + 26, base - h + 50
    out += f'<rect x="{wx}" y="{wy}" width="70" height="64" rx="6" fill="{win}" stroke="#ffffff" stroke-width="6"/>'
    if shut:
        out += (f'<rect x="{wx-4}" y="{wy-4}" width="39" height="72" rx="4" fill="{F("#5b8a3c", "cyl")}"/><rect x="{wx+35}" y="{wy-4}" width="39" height="72" rx="4" fill="{F("#5b8a3c", "cyl")}"/>'
                f'<path d="M{wx+4} {wy+20} h 24 M{wx+4} {wy+44} h 24 M{wx+43} {wy+20} h 24 M{wx+43} {wy+44} h 24" stroke="#3f6b2a" stroke-width="3"/>')
    dh, dw = int(h * 0.65), int(h * 0.37)
    dx = x + w - dw - 36
    if door_open:
        out += (f'<rect x="{dx}" y="{base-dh}" width="{dw}" height="{dh}" fill="#3a2a20"/>'
                f'<path d="M{dx+dw} {base-dh} L {dx+dw+30} {base-dh-10} L {dx+dw+30} {base+6} L {dx+dw} {base} Z" fill="{F("#8d5a2b", "cyl")}"/>')
    else:
        out += f'<rect x="{dx}" y="{base-dh}" width="{dw}" height="{dh}" rx="8" fill="{F("#8d5a2b", "vert")}"/><circle cx="{dx+dw-14}" cy="{base-dh/2:.0f}" r="5" fill="#f2b134"/>'
    return out


def big_pot(x, base, s=1, steam=True, food=False):
    inner = ''
    # fire and logs
    inner += (f'<path d="M-90 0 L 90 -30 M-90 -30 L 90 0" stroke="{F("#7a4e2d", "cyl")}" stroke-width="22" stroke-linecap="round"/>'
              f'<path d="M-60 -20 Q -70 -80 -30 -110 Q -36 -70 -10 -60 Q -6 -110 20 -130 Q 22 -80 50 -70 Q 64 -90 60 -110 Q 90 -60 60 -20 Z" fill="{F("#f28c28")}"/>'
              f'<path d="M-30 -24 Q -34 -64 -6 -80 Q 0 -54 20 -50 Q 30 -70 34 -76 Q 50 -46 34 -24 Z" fill="#ffd34d"/>')
    # pot
    inner += (f'<path d="M-130 -150 Q -136 -40 -60 -30 L 60 -30 Q 136 -40 130 -150 Z" fill="{F("#3d3d48")}"/>'
              f'<ellipse cx="0" cy="-150" rx="134" ry="26" fill="#2b2b33"/>'
              f'<ellipse cx="0" cy="-150" rx="118" ry="18" fill="{F("#e8b04a" if food else "#9fc7e0")}"/>'
              f'<path d="M-110 -120 Q -112 -70 -80 -52" stroke="#ffffff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".25"/>'
              f'<path d="M-134 -140 q -26 0 -26 20 M134 -140 q 26 0 26 20" stroke="#2b2b33" stroke-width="10" fill="none" stroke-linecap="round"/>')
    if food:
        inner += (f'<circle cx="-50" cy="-152" r="12" fill="{F("#e8742c")}"/><circle cx="30" cy="-148" r="14" fill="{F("#f3e2c6")}"/>'
                  f'<circle cx="70" cy="-154" r="10" fill="{F("#7cb342")}"/><circle cx="-10" cy="-146" r="9" fill="{F("#e8742c")}"/>')
    if steam:
        inner += ''.join(f'<path d="M{dx} -186 q -18 -30 0 -60 q 18 -30 0 -60" stroke="#ffffff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".7"/>' for dx in (-50, 10, 66))
    return g(inner, x, base, s)


def back_pot():
    """Small iron pot tied to the traveler's back, peeking over his shoulder."""
    return (f'<path d="M-20 -300 Q -24 -200 30 -196 L 70 -196 Q 110 -204 104 -300 Z" fill="{F("#3d3d48")}"/>'
            f'<ellipse cx="42" cy="-300" rx="64" ry="12" fill="#2b2b33"/>')


def stick(x1, y1, x2, y2):
    return f'<path d="M{x1} {y1} L {x2} {y2}" stroke="{F("#8d5a2b", "cyl")}" stroke-width="10" stroke-linecap="round"/>'


def stone(x, y, s=1):
    return g(f'<ellipse cx="0" cy="0" rx="22" ry="16" fill="{F("#9a9aa6")}"/><path d="M-12 -6 q 6 -6 14 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>', x, y, s)


def carrot(x, y, s=1, r=0):
    return g(f'<path d="M-8 -30 L 8 -30 L 0 30 Z" fill="{F("#e8742c")}"/><path d="M0 -30 l -10 -18 M0 -30 l 0 -22 M0 -30 l 10 -18" stroke="#5cae3e" stroke-width="5" stroke-linecap="round"/>', x, y, s, r)


def cabbage(x, y, s=1):
    return g(f'<circle cx="0" cy="0" r="30" fill="{F("#8fcf6a")}"/><path d="M-20 -6 Q 0 -30 20 -6 M-24 8 Q 0 -14 24 8" stroke="#5c9e3e" stroke-width="3" fill="none"/>', x, y, s)


def potatoes(x, y, s=1):
    return g(f'<path d="M-40 0 H 40 L 30 34 H -30 Z" fill="{F("#c98b4b", "cyl")}"/>' + ''.join(f'<ellipse cx="{dx}" cy="{-4 - (i % 2)*8}" rx="15" ry="11" fill="{F("#c9a06a")}"/>' for i, dx in enumerate((-24, -4, 16, 30))), x, y, s)


def salt_jar(x, y, s=1):
    return g(f'<rect x="-16" y="-34" width="32" height="40" rx="8" fill="{F("#ffffff", "cyl")}" stroke="#c9c2b6" stroke-width="2"/><rect x="-18" y="-42" width="36" height="12" rx="4" fill="#3d73b8"/>'
             f'<text x="0" y="-8" text-anchor="middle" font-family="{FONT}" font-size="11" font-weight="bold" fill="#3d73b8">SALT</text>', x, y, s)


def bread(x, y, s=1):
    return g(f'<ellipse cx="0" cy="0" rx="40" ry="20" fill="{F("#d9963f")}"/><path d="M-20 -12 l 8 10 M0 -16 l 8 10 M20 -12 l 6 8" stroke="#a86a22" stroke-width="3" stroke-linecap="round"/>', x, y, s)


def bowl(x, y, s=1):
    return g(f'<path d="M-30 0 Q 0 34 30 0 Z" fill="{F("#3d8fd1", "vert")}"/><ellipse cx="0" cy="0" rx="30" ry="7" fill="#e8b04a"/><path d="M-6 -16 q -6 -10 0 -18 M8 -14 q -6 -10 0 -18" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>', x, y, s)


def lantern(x, y):
    return (f'<path d="M{x} {y-30} V {y-60}" stroke="#3a2a20" stroke-width="3"/><rect x="{x-14}" y="{y-30}" width="28" height="36" rx="6" fill="#ffd34d"/>'
            f'<circle cx="{x}" cy="{y-12}" r="30" fill="#ffd34d" opacity=".25" filter="url(#soft)"/>')


def cobbles(y=600):
    return (f'<rect x="0" y="{y}" width="1200" height="{800-y}" fill="{F("#c9b79a", "vert")}"/>'
            + ''.join(f'<ellipse cx="{(i*97) % 1220}" cy="{y + 30 + (i*53) % (780-y)}" rx="30" ry="10" fill="#b8a588" opacity=".7"/>' for i in range(34)))


# 1. Evening: the traveler with a pot on his back knocks; shutters are closed, a farmer peeks out
s = Scene(sky='#f6c58a')
s.add(sun(1110, 230, 60, '#ffb347'), cloud(120, 90, .8, '#fde6c8'), cloud(700, 70, .6, '#fde6c8'))
s.add(cottage(-60, 600, 300, '#f3e2c6', '#c2541b', h=280), cottage(910, 600, 330, '#f6eed6', '#8e6bbf', h=280))
s.add(cottage(400, 600, 420, '#f3e2c6', '#3d73b8', shut=True, door_open=True, h=320))
s.add(cobbles())
s.add(bush(300, 610, .6, '#5f9e45'), bush(1150, 620, .6, '#5f9e45'))
# door is at x 666..784, y 392..600
farmer_peek = person(725, 604, .5, left=(-66, -150), right=(70, -250), mouth='grin', **FARMER)
s.add(f'<clipPath id="doorclip"><rect x="666" y="392" width="118" height="208"/></clipPath><g clip-path="url(#doorclip)">{farmer_peek}</g>')
s.add(g(back_pot(), 545, 780), person(545, 780, 1.0, left=(-70, -150), right=(120, -300), traveler=True,
             extra=stick(-80, -200, -100, 0), **TRAVELER))
s.add(f'<text x="590" y="330" font-family="{FONT}" font-size="34" font-weight="bold" fill="#5a3a1a" transform="rotate(-8 590 330)">knock knock</text>')
s.save(SLUG, 'hungry-traveler-with-soup-pot-knocks-on-cottage-door-in-village',
       'At sunset a smiling bearded traveler with a hat, a walking stick and an iron pot on his back knocks on a cottage door, while a farmer peeks out and every window in the little village has its shutters closed')

# 2. Village square: big pot over a fire, villagers bring salt, carrots, cabbage and potatoes
s = Scene(sky='#bfe3f5')
s.add(cloud(120, 110, .8), cloud(760, 80, .7))
s.add(cottage(-40, 560, 260, '#f3e2c6', '#c2541b', shut=False), cottage(940, 560, 280, '#f6eed6', '#8e6bbf', shut=False))
s.add(f'<rect x="438" y="360" width="12" height="130" fill="{F("#8d5a2b", "cyl")}"/><rect x="540" y="360" width="12" height="130" fill="{F("#8d5a2b", "cyl")}"/>'
      f'<path d="M415 370 L 495 300 L 575 370 Z" fill="{F("#c2541b")}"/><path d="M495 372 V 410" stroke="#3a2a20" stroke-width="3"/><path d="M480 410 h 30 l -4 26 h -22 Z" fill="{F("#b97a45", "cyl")}"/>'
      f'<rect x="425" y="470" width="140" height="90" rx="10" fill="{F("#9a8f84", "cyl")}"/><ellipse cx="495" cy="470" rx="70" ry="12" fill="#6e655c"/>'
      + ''.join(f'<path d="M{425 + (i % 2) * 20} {492 + (i // 4) * 22} h 140" stroke="#857a70" stroke-width="2"/>' for i in range(0, 12, 4)))
s.add(cobbles(560))
s.add(big_pot(600, 700, 1.0, food=True))
s.add(person(800, 780, 1.0, left=(-150, -300), right=(66, -150), traveler=True, mouth='grin',
             extra=f'<path d="M-150 -300 L -220 -232" stroke="{F("#b97a45", "cyl")}" stroke-width="12" stroke-linecap="round"/>', **TRAVELER))
s.add(child(330, 780, .9, left=(-50, -120), right=(80, -200), mouth='grin', extra=salt_jar(86, -200), **LOTTE))
s.add(person(150, 780, .95, left=(-66, -150), right=(70, -250), extra=carrot(78, -262, 1, 30) + carrot(94, -250, 1, 60), **FARMER))
s.add(person(1000, 780, .95, left=(-90, -240), right=(66, -150), extra=cabbage(-96, -262), **BAKER))
s.add(person(1120, 790, .9, left=(-80, -210), right=(66, -150), extra=potatoes(-88, -226), **GRANNY))
s.add(stone(600, 535, .9))
s.save(SLUG, 'villagers-bring-carrots-cabbage-and-potatoes-to-stone-soup-pot',
       'In the village square the traveler stirs a big steaming pot over a fire with a long spoon while Lotte brings salt, a farmer holds up carrots, the baker carries a cabbage and Granny brings a basket of potatoes')

# 3. Evening feast at a long table; the traveler gives the stone to Lotte
s = Scene(sky='#2f3f6e')
s.add(moon(1060, 110, 50), stars([(140, 90), (300, 60), (480, 120), (640, 70), (820, 140), (930, 60), (220, 200), (760, 220)]))
s.add(cottage(-40, 520, 260, '#e9d8b8', '#a8461b', shut=False, lit=True), cottage(930, 520, 300, '#ece2c8', '#6e5498', shut=False, lit=True))
s.add(f'<path d="M0 260 Q 300 330 600 270 T 1200 260" stroke="#3a2a20" stroke-width="3" fill="none"/>' + ''.join(lantern(x, y) for x, y in ((150, 340), (400, 340), (800, 320), (1050, 320))))
s.add(cobbles(520))
# people behind the table
s.add(person(230, 700, .85, left=(-60, -150), right=(70, -170), mouth='grin', **FARMER))
s.add(person(420, 700, .85, left=(-70, -160), right=(60, -170), mouth='grin', **GRANNY))
s.add(person(940, 700, .85, left=(-60, -160), right=(70, -150), mouth='grin', **BAKER))
s.add(table(130, 590, 940, '#8d5a2b', '#b97a45'))
s.add(f'<path d="M126 596 H 1074 L 1080 690 Q 600 704 120 690 Z" fill="{F("#d7263d", "vert")}"/>' + ''.join(f'<rect x="{150 + i*80}" y="600" width="40" height="92" fill="#ffffff" opacity=".35"/>' for i in range(12)))
s.add(''.join(bowl(x, 600) for x in (220, 330, 430, 900, 1000)), bread(560, 600), bread(1060, 604, .8), big_pot(760, 600, .5, steam=True, food=True))
s.add(child(600, 790, .9, left=(-40, -130), right=(80, -220), mouth='grin', **LOTTE))
s.add(person(820, 800, .95, left=(-110, -230), right=(66, -150), traveler=True, mouth='grin', extra=stone(-112, -244, .8), **TRAVELER))
s.save(SLUG, 'village-shares-stone-soup-feast-and-traveler-gives-stone-to-girl',
       'Under lanterns and stars the whole village shares soup and bread at a long table, while the traveler holds out his smooth gray stone to a smiling Lotte')
print('ok')
