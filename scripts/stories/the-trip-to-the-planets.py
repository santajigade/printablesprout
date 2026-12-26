import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _eyes, _cheeks
from animals import moon, stars
SLUG = 'the-trip-to-the-planets'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
KAI = dict(skin='#c68863', hair='#2a1a12', shirt='#3d7fd9', pants='#4a4a4a', shoes='#d7263d', pony=False)
NORA = dict(skin='#c68863', hair='#2a1a12', shirt='#8e6bbf', pants='#3d5a80', shoes='#3a2a20', pony=True)
BOX, CONE = '#c9955e', '#d7263d'
SPACE = '#14183a'


def txt(x, y, t, size=26, c='#ffffff', w='bold', anchor='middle'):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{FONT}" font-size="{size}" font-weight="{w}" fill="{c}">{t}</text>'


def star_field(n=90, seed=3, y1=800, op=.9):
    out = ''
    for i in range(n):
        x = (i * 467 + seed * 131) % 1200; y = (i * 283 + seed * 71) % y1; r = 1.5 + (i % 3)
        out += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity="{op - (i % 4) * .15:.2f}"/>'
    return out


def kai_face(r=34):
    """Kai's head as seen through the rocket window."""
    return (f'<circle cx="0" cy="6" r="{r}" fill="{F(KAI["skin"])}"/>'
            f'<path d="M{-r} 2 C {-r} {-r*1.4:.0f} {r} {-r*1.4:.0f} {r} 2 C {r*0.6:.0f} {-r*0.6:.0f} {-r*0.2:.0f} {-r*0.75:.0f} {-r} 2 Z" fill="{F(KAI["hair"])}"/>'
            + g(_eyes(0, 12, 6, 8) + _cheeks(16, 22, 6) + f'<path d="M-12 24 Q 0 38 12 24 Z" fill="#8a3a2a"/>', 0, 0, r / 40))


def rocket(x, base, s=1, flame=False, face=False, r=0):
    """Comet One: a cardboard box rocket with a paper nose cone. base = bottom of the fins."""
    fl = ''
    if flame:
        fl = (f'<path d="M-46 0 Q -30 90 0 150 Q 30 90 46 0 Z" fill="{F("#f2b134")}"/>'
              f'<path d="M-24 0 Q -14 60 0 100 Q 14 60 24 0 Z" fill="#fff3c4"/>')
    win = (f'<circle cx="0" cy="-230" r="52" fill="#ffffff"/><circle cx="0" cy="-230" r="42" fill="{F("#9fd3f0")}"/>'
           + (g(kai_face(30), 0, -232, 1, -r) if face else f'<path d="M-22 -250 Q -6 -266 12 -258" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>'))
    inner = (fl +
             f'<path d="M-70 -110 L -120 0 L -70 0 Z" fill="{F(CONE)}"/><path d="M70 -110 L 120 0 L 70 0 Z" fill="{F(CONE)}"/>'
             f'<rect x="-70" y="-330" width="140" height="330" rx="10" fill="{F(BOX, "cyl")}"/>'
             f'<path d="M-70 -300 H 70 M-70 -40 H 70" stroke="{_mix(BOX, -.25)}" stroke-width="4"/>'
             f'<path d="M-76 -330 L 0 -470 L 76 -330 Z" fill="{F(CONE)}"/>'
             f'<path d="M-40 -330 L 0 -400 L 40 -330" stroke="#ffffff" stroke-width="6" fill="none" opacity=".35"/>'
             + win +
             f'<text x="0" y="-102" text-anchor="middle" font-family="{FONT}" font-size="25" font-weight="bold" fill="#1f3a8a" transform="rotate(-90 0 -102)">COMET ONE</text>'
             f'<path d="M-40 0 V -30 M40 0 V -30" stroke="{_mix(BOX, -.3)}" stroke-width="5"/>')
    return g(inner, x, base, s, r)


def planet(x, y, r, c, kind='plain', ring=False, spot=False, tilt=0):
    out = f'<circle cx="0" cy="0" r="{r}" fill="{F(c)}"/>'
    if kind == 'bands':
        out = (f'<clipPath id="cp{x}"><circle cx="0" cy="0" r="{r}"/></clipPath>' + out +
               f'<g clip-path="url(#cp{x})">' + ''.join(
                   f'<rect x="{-r}" y="{-r + i * r * 0.28:.0f}" width="{2*r}" height="{r*0.12:.0f}" fill="{_mix(c, -.22 if i % 2 else .25)}" opacity=".75"/>' for i in range(1, 7)) + '</g>'
               + f'<circle cx="0" cy="0" r="{r}" fill="url(#shade)" />')
    if kind == 'earth':
        out += (f'<path d="M{-r*0.5:.0f} {-r*0.5:.0f} q {r*0.4:.0f} {-r*0.2:.0f} {r*0.5:.0f} {r*0.2:.0f} q {-r*0.1:.0f} {r*0.4:.0f} {-r*0.4:.0f} {r*0.4:.0f} Z" fill="#4f9a45"/>'
                f'<path d="M{r*0.15:.0f} {r*0.1:.0f} q {r*0.4:.0f} {-r*0.1:.0f} {r*0.45:.0f} {r*0.3:.0f} q {-r*0.2:.0f} {r*0.35:.0f} {-r*0.45:.0f} {r*0.2:.0f} Z" fill="#4f9a45"/>')
    if kind == 'craters':
        out += ''.join(f'<circle cx="{r*dx:.0f}" cy="{r*dy:.0f}" r="{r*rr:.1f}" fill="{_mix(c, -.25)}"/>' for dx, dy, rr in ((-.3, -.2, .18), (.3, .25, .14), (.1, -.45, .1), (-.15, .45, .12)))
    if spot:
        out += f'<ellipse cx="{r*0.28:.0f}" cy="{r*0.32:.0f}" rx="{r*0.24:.0f}" ry="{r*0.13:.0f}" fill="{F("#c0392b")}"/>'
    if ring:
        back = f'<path d="M{-r*1.9:.0f} 0 A {r*1.9:.0f} {r*0.5:.0f} 0 0 1 {r*1.9:.0f} 0" stroke="#e8d3a0" stroke-width="{r*0.22:.0f}" fill="none" opacity=".9"/>'
        front = (f'<path d="M{-r*1.9:.0f} 0 A {r*1.9:.0f} {r*0.5:.0f} 0 0 0 {r*1.9:.0f} 0" stroke="#e8d3a0" stroke-width="{r*0.22:.0f}" fill="none"/>'
                 f'<path d="M{-r*1.55:.0f} 0 A {r*1.55:.0f} {r*0.38:.0f} 0 0 0 {r*1.55:.0f} 0" stroke="#c9a96b" stroke-width="{r*0.08:.0f}" fill="none"/>')
        out = back + out + front
    return g(out, x, y, 1, tilt)


def shade_def():
    return '<defs><radialGradient id="shade" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>'


# 1. Countdown in the living room
s = Scene(bg='#e9dcc6')
s.add(f'<rect y="610" width="1200" height="190" fill="{F("#a87a52", "vert")}"/><rect y="604" width="1200" height="10" fill="#7d5636"/>')
# night window with stars and moon
s.add(f'<rect x="700" y="70" width="400" height="330" rx="14" fill="#ffffff"/><rect x="716" y="86" width="368" height="298" rx="6" fill="{F("#1e2554", "sky")}"/>')
s.add(stars([(760, 130), (820, 210), (900, 120), (980, 250), (1040, 150), (780, 320), (1060, 330), (940, 340)], 5), moon(1010, 170, 40))
s.add(f'<rect x="895" y="86" width="10" height="298" fill="#ffffff"/><rect x="716" y="230" width="368" height="10" fill="#ffffff"/><rect x="684" y="396" width="432" height="18" rx="6" fill="{F("#ffffff", "vert")}"/>')
# planet poster on the wall
s.add(f'<rect x="80" y="90" width="330" height="200" rx="8" fill="{F(SPACE, "sky")}"/><rect x="80" y="90" width="330" height="200" rx="8" fill="none" stroke="#f2b134" stroke-width="6"/>')
s.add(f'<circle cx="80" cy="190" r="60" fill="{F("#ffd34d")}"/>' if False else '')
for i, (r, c) in enumerate(((5, '#a8a29a'), (9, '#e8c27a'), (9, '#3d8fd6'), (7, '#d0603a'), (24, '#d9a066'), (20, '#e8cf8a'), (13, '#8fd3e0'), (13, '#3d5fd6'))):
    s.add(f'<circle cx="{110 + i*38 + (8 if i > 3 else 0) + (10 if i > 4 else 0)}" cy="190" r="{r}" fill="{F(c)}"/>')
s.add(f'<ellipse cx="{110 + 5*38 + 18}" cy="190" rx="34" ry="7" fill="none" stroke="#e8d3a0" stroke-width="4"/>')
# rug
s.add(f'<ellipse cx="520" cy="700" rx="380" ry="62" fill="{F("#3f9d6b", "vert")}"/><ellipse cx="520" cy="700" rx="320" ry="44" fill="none" stroke="#f2b134" stroke-width="6" stroke-dasharray="18 12"/>')
s.add(shadow(330, 712, 130), rocket(330, 712, .95))
s.add(kid(580, 720, 1.05, arm_up=True, **KAI))
# Mission Control table with flashlight and notebook
s.add(table(870, 500, 290))
s.add(f'<rect x="900" y="472" width="120" height="30" rx="4" fill="{F("#ffffff", "vert")}"/><path d="M960 472 V 502" stroke="#9fb4c8" stroke-width="3"/>')
s.add(f'<path d="M1094 488 L 1150 470 L 1150 500 Z" fill="#fff3c4" opacity=".7"/><rect x="1052" y="478" width="44" height="22" rx="6" fill="{F("#3d5a80", "cyl")}"/>')
s.add(f'<rect x="890" y="546" width="250" height="44" rx="10" fill="#ffffff" stroke="#8e6bbf" stroke-width="4"/>', txt(1015, 577, 'MISSION CONTROL', 24, '#8e6bbf'))
s.add(kid(780, 760, 1.12, **NORA))
s.save(SLUG, 'boy-cardboard-rocket-living-room-mission-control',
       'At night in the living room Kai in a blue shirt raises his arm beside a cardboard rocket named Comet One with a red paper nose cone, while his cousin Nora stands by a Mission Control table with a notebook and a flashlight, under a planet poster and a starry window')

# 2. The eight planets in order from the Sun
s = Scene(bg=SPACE)
s.add(shade_def(), star_field(110, 5))
s.add(f'<circle cx="-70" cy="380" r="170" fill="{F("#ffb733")}"/><circle cx="-70" cy="380" r="196" fill="#ffd34d" opacity=".18"/>')
P = [('Mercury', 150, 11, '#a8a29a', 'craters'), ('Venus', 232, 24, '#e8c27a', 'plain'), ('Earth', 318, 25, '#3d8fd6', 'earth'), ('Mars', 398, 16, '#d0603a', 'craters'),
     ('Jupiter', 560, 92, '#d9a066', 'bands'), ('Saturn', 800, 66, '#e8cf8a', 'bands'), ('Uranus', 1000, 40, '#8fd3e0', 'plain'), ('Neptune', 1122, 38, '#3d5fd6', 'plain')]
for i, (name, x, r, c, kind) in enumerate(P):
    s.add(planet(x, 380, r, c, kind, ring=(name == 'Saturn'), spot=(name == 'Jupiter'), tilt=(-12 if name == 'Saturn' else 0)))
    if name == 'Uranus':
        s.add(f'<ellipse cx="{x}" cy="380" rx="10" ry="56" fill="none" stroke="#c9eef5" stroke-width="3" opacity=".8"/>')
    ly = 540 if (i % 2 == 0 or i > 3) else 600
    if i > 3: ly = 540 if i % 2 == 0 else 600
    s.add(f'<path d="M{x} {380 + r + 8} V {ly - 40}" stroke="#ffffff" stroke-width="2" stroke-dasharray="4 6" opacity=".5"/>')
    s.add(f'<circle cx="{x}" cy="{ly-22}" r="16" fill="#f2b134"/>', txt(x, ly - 14, str(i + 1), 20, SPACE), txt(x, ly + 22, name, 24))
s.add(txt(600, 70, 'The 8 Planets in Order From the Sun', 40, '#ffd34d'))
s.add(txt(600, 110, 'Planet sizes are only a guide, not to scale', 22, '#c9d3f0', 'normal'))
s.add(f'<rect x="120" y="690" width="330" height="54" rx="27" fill="none" stroke="#d0603a" stroke-width="4"/>', txt(285, 726, 'Rocky planets 1 to 4', 26, '#ffb08a'))
s.add(f'<rect x="470" y="690" width="420" height="54" rx="27" fill="none" stroke="#d9a066" stroke-width="4"/>', txt(680, 726, 'Gas giants 5 and 6', 26, '#ffd9a0'))
s.add(f'<rect x="910" y="690" width="270" height="54" rx="27" fill="none" stroke="#8fd3e0" stroke-width="4"/>', txt(1045, 726, 'Ice giants 7 and 8', 26, '#c9eef5'))
s.add(rocket(320, 215, .28, flame=True, r=75))
s.save(SLUG, 'eight-planets-in-order-from-the-sun-chart-for-kids',
       'A chart of the eight planets in order from the Sun: Mercury, Venus, Earth and Mars as small rocky planets, then the gas giants Jupiter with its red spot and ringed Saturn, then the ice giants Uranus and Neptune, with a tiny cardboard rocket flying past')

# 3. Comet One flies past Jupiter's storm and Saturn's rings
s = Scene(bg=SPACE)
s.add(shade_def(), star_field(120, 9))
s.add(planet(170, 640, 330, '#d9a066', 'bands', spot=True))
s.add(planet(960, 210, 110, '#e8cf8a', 'bands', ring=True, tilt=-14))
s.add(f'<circle cx="760" cy="560" r="14" fill="{F("#cfcfcf")}"/><circle cx="1120" cy="420" r="10" fill="{F("#d8c8a8")}"/>')
s.add(rocket(700, 520, .9, flame=True, face=True, r=40))
s.add(f'<path d="M420 680 Q 470 640 520 660" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="2 14" opacity=".7"/>')
s.add(f'<rect x="230" y="540" width="300" height="50" rx="25" fill="#ffffff" opacity=".92"/>', txt(380, 574, 'Great Red Spot storm', 26, '#c0392b'))
s.add(f'<path d="M330 590 Q 320 650 290 712" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/>')
s.add(f'<rect x="815" y="16" width="290" height="50" rx="25" fill="#ffffff" opacity=".92"/>', txt(960, 50, 'Rings of ice and rock', 26, '#8a6a2a'))
s.add(f'<path d="M1080 66 Q 1110 100 1120 130" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/>')
s.save(SLUG, 'boy-in-cardboard-rocket-flies-past-jupiter-and-saturn',
       'In a pretend trip through space Kai smiles from the round window of his cardboard rocket as it zooms past giant striped Jupiter with its Great Red Spot storm and ringed Saturn')
print('ok')
