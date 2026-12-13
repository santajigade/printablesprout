import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import stars
SLUG = 'the-shortest-day-lantern-walk'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
IVY = dict(skin='#f1c29b', hair='#b5531f', shirt='#8e6bbf', pants='#3d5a80', shoes='#5b3a29', pony=True)
GRANDPA = dict(skin='#f1c29b', hair='#dcd8d2', top='#2e6e8e', skirt='#4a4a5a', glasses=True, bun=False)
NEIGHBOR = dict(skin='#8d5a3c', hair='#2e1c12', shirt='#e8742c', pants='#2e4057', shoes='#3a2a20', pony=False, bun=True)
GLOW = '<defs><radialGradient id="glow"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset=".4" stop-color="#ffd34d" stop-opacity=".45"/><stop offset="1" stop-color="#ffd34d" stop-opacity="0"/></radialGradient></defs>'

def txt(x, y, t, size=30, c='#3a2a20', r=0, anchor='middle'):
    return f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" text-anchor="{anchor}" stroke="#fff" stroke-width="5" paint-order="stroke" transform="rotate({r} {x} {y})">{t}</text>'

def lantern(x, y, s=1, panes=('#f2b134', '#e8742c', '#d7263d', '#f2b134'), lit=True):
    """A glass jar lantern with tissue paper squares and a battery tea light; (x, y) = where the hand holds the wire."""
    inner = (f'<path d="M-30 6 Q 0 -30 30 6" stroke="#5b5b66" stroke-width="4" fill="none"/>' if True else '')
    inner = f'<path d="M-30 50 Q -30 0 0 0 Q 30 0 30 50" stroke="#5b5b66" stroke-width="4" fill="none"/>'
    if lit: inner += '<circle cx="0" cy="104" r="110" fill="url(#glow)"/>'
    inner += f'<rect x="-36" y="44" width="72" height="16" rx="4" fill="{F("#9e9e9e", "cyl")}"/>'
    inner += f'<rect x="-40" y="58" width="80" height="100" rx="16" fill="#fff8d6" opacity=".95"/>'
    for i, c in enumerate(panes):
        px, py = -34 + (i % 2) * 36, 64 + (i // 2) * 46
        inner += f'<rect x="{px}" y="{py}" width="32" height="42" rx="6" fill="{c}" opacity=".75"/>'
    if lit: inner += '<ellipse cx="0" cy="120" rx="12" ry="16" fill="#fffbe6"/>'
    inner += '<path d="M-30 70 Q -34 110 -28 146" stroke="#ffffff" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>'
    return g(inner, x, y, s)

def orange(x, y, s=1, tilt=-23):
    """The orange Earth model: a dot for the North Pole on top and a line around the middle, tilted."""
    return g(f'<circle cx="0" cy="0" r="46" fill="{F("#f28c28")}"/><rect x="-4" y="-60" width="8" height="18" rx="3" fill="#5b8a2e"/>'
             f'<ellipse cx="0" cy="0" rx="46" ry="10" fill="none" stroke="#3d5a80" stroke-width="4"/><circle cx="0" cy="-44" r="5" fill="#3d5a80"/>', x, y, s, tilt)

def flashlight(x, y, s=1, beam_to=None):
    out = ''
    if beam_to:
        bx, by = beam_to
        out += f'<path d="M{x} {y-16} L {bx} {by-80} L {bx} {by+80} L {x} {y+16} Z" fill="#fff3b0" opacity=".55"/>'
    out += g(f'<rect x="-70" y="-14" width="70" height="28" rx="8" fill="{F("#455a64", "vert")}"/><path d="M0 -14 L 22 -24 V 24 L 0 14 Z" fill="{F("#607d8b", "vert")}"/><rect x="20" y="-24" width="6" height="48" fill="#fff3b0"/>', x - 26, y, s)
    return out

def house(x, base, w=220, h=170, wall='#c97b5a', roof='#6d4c41', door='#3f7d5a'):
    win = lambda wx, wy: f'<rect x="{wx}" y="{wy}" width="44" height="44" rx="4" fill="#ffd34d"/><path d="M{wx+22} {wy} V {wy+44} M {wx} {wy+22} H {wx+44}" stroke="{_mix(wall, -.3)}" stroke-width="4"/>'
    return (f'<rect x="{x-w/2}" y="{base-h}" width="{w}" height="{h}" fill="{F(wall, "cyl")}"/><path d="M{x-w/2-20} {base-h} L {x} {base-h-100} L {x+w/2+20} {base-h} Z" fill="{F(roof, "vert")}"/>'
            f'<path d="M{x-w/2-20} {base-h} L {x} {base-h-100} L {x+w/2+20} {base-h} L {x+w/2} {base-h-10} L {x} {base-h-84} L {x-w/2} {base-h-10} Z" fill="#ffffff"/>'
            + win(x - w/2 + 22, base - h + 40) + win(x + w/2 - 66, base - h + 40) + f'<rect x="{x-24}" y="{base-80}" width="48" height="80" rx="6" fill="{F(door, "vert")}"/>')

def pine(x, base, s=1):
    out = f'<rect x="-12" y="-40" width="24" height="44" fill="{F("#7a4f2a", "cyl")}"/>'
    for w, y in ((110, -40), (90, -110), (66, -170)):
        out += f'<path d="M{-w} {y} L 0 {y-110} L {w} {y} Z" fill="{F("#2f6b46", "vert")}"/><path d="M{-w*0.5} {y-55} L 0 {y-110} L {w*0.5} {y-55} Q 0 {y-70} {-w*0.5} {y-55} Z" fill="#ffffff"/>'
    return g(out, x, base, s)

def coat_hat(c='#d7263d'):
    """Winter hat in kid() local coordinates."""
    return (f'<path d="M-66 -280 C -66 -356 66 -356 66 -280 Z" fill="{F(c)}"/><rect x="-70" y="-292" width="140" height="24" rx="12" fill="{F(_mix(c, -.15), "vert")}"/><circle cx="0" cy="-352" r="18" fill="{F("#ffffff")}"/>')

STAR_PTS = [(80, 60), (200, 120), (330, 50), (450, 140), (560, 70), (690, 40), (800, 130), (920, 60), (1040, 110), (1150, 40), (140, 220), (620, 200), (980, 230), (380, 250), (1110, 260)]

# 1. Grandpa's orange and flashlight trick at the kitchen table, early sunset in the window
s = Scene(bg='#f7e3c4')
s.add(GLOW)
s.add(f'<rect x="0" y="610" width="1200" height="190" fill="{F("#b98a5c", "vert")}"/><rect x="0" y="604" width="1200" height="12" fill="#8f6640"/>')
s.add(f'<rect x="760" y="80" width="360" height="260" rx="12" fill="#ffffff"/><rect x="774" y="94" width="332" height="232" rx="6" fill="{F("#f2a65a", "sky")}"/>')
s.add(f'<circle cx="960" cy="300" r="36" fill="{F("#ffd34d")}"/><path d="M774 296 Q 900 280 1106 300 V 326 H 774 Z" fill="#e9eef3"/>' + pine(840, 318, .32) + pine(1060, 318, .28))
s.add(f'<rect x="935" y="94" width="10" height="232" fill="#ffffff"/><rect x="774" y="205" width="332" height="10" fill="#ffffff"/>')
s.add(txt(940, 380, 'Sunset already?', 32, '#c2541b', -3))
s.add(grown_up(250, 720, 1.0, **GRANDPA))
s.add(kid(880, 720, 1.0, arm_up=True, **IVY))
s.add(table(140, 560, 760, '#9a6a3e', '#caa274'))
s.add(flashlight(330, 520, 1.1, beam_to=(640, 470)))
s.add(f'<circle cx="316" cy="560" r="14" fill="{F(GRANDPA["skin"])}"/>')
s.add(f'<path d="M612 560 L 618 516 H 662 L 668 560 Z" fill="{F("#4fc3f7", "cyl")}"/>')
s.add(orange(640, 474, 1.05, tilt=23))
s.add(txt(330, 430, 'Sun', 30, '#e8742c'), txt(640, 380, 'Earth', 30, '#3d5a80'))
s.save(SLUG, 'grandpa-showing-earth-tilt-with-orange-and-flashlight',
       'Grandpa shines a flashlight like the Sun on a tilted orange that Ivy holds up like the Earth, at the kitchen table, while an early winter sunset glows in the window')

# 2. The lantern walk on the longest night
s = Scene(sky='#1c2a4a')
s.add(GLOW)
s.add(stars(STAR_PTS, 4))
s.add(house(170, 520, 240, 180), house(520, 500, 200, 160, '#8e6bbf', '#4a3a6b', '#d7263d'), house(1040, 520, 240, 180, '#3d86c6', '#2e4057', '#f2b134'))
s.add(pine(760, 500, .7), pine(330, 510, .5))
s.add(f'<path d="M0 520 Q 600 480 1200 520 V 800 H 0 Z" fill="{F("#e9f0f7", "vert")}"/><path d="M80 800 Q 600 560 1120 800 Z" fill="#cfdbe8"/>')
s.add(grown_up(420, 740, .95, **GRANDPA))
s.add(lantern(420 + 66*.95, 740 - 146*.95, .9, ('#4fc3f7', '#3d86c6', '#3d86c6', '#4fc3f7')))
s.add(kid(620, 750, 1.0, holding=lantern(54, -104, 1.0), **IVY), g(coat_hat('#d7263d'), 620, 750, 1.0))
s.add(kid(860, 730, .85, holding=lantern(54, -104, 1.0, ('#7cb342', '#d7263d', '#d7263d', '#7cb342')), **NEIGHBOR))
s.add(txt(600, 330, 'Light up the longest night!', 40, '#c2541b', -3))
s.save(SLUG, 'girl-and-grandpa-lantern-walk-on-winter-solstice-night',
       'Ivy in a red hat and Grandpa walk down a snowy street under the stars on the longest night, carrying glowing jar lanterns with a neighbor girl')

# 3. Ivy puts her lantern on the windowsill: the days will get longer now
s = Scene(bg='#f3dcc0')
s.add(GLOW)
s.add(f'<rect x="0" y="610" width="1200" height="190" fill="{F("#b98a5c", "vert")}"/><rect x="0" y="604" width="1200" height="12" fill="#8f6640"/>')
s.add(f'<rect x="280" y="60" width="640" height="440" rx="14" fill="#ffffff"/><rect x="298" y="78" width="604" height="404" rx="6" fill="{F("#1c2a4a", "sky")}"/>')
s.add(stars([(340, 120), (420, 200), (520, 110), (640, 170), (760, 100), (850, 210), (380, 300), (700, 290), (870, 330)], 4))
s.add(f'<path d="M298 420 Q 600 390 902 420 V 482 H 298 Z" fill="#e9f0f7"/>' + pine(380, 440, .35) + pine(820, 446, .3))
s.add(f'<rect x="595" y="78" width="10" height="404" fill="#ffffff"/>')
s.add(f'<rect x="260" y="490" width="680" height="30" rx="8" fill="{F("#d39a62", "vert")}"/>')
s.add(lantern(470, 334, 1.0))
s.add(kid(760, 740, 1.05, arm_up=True, **IVY))
s.add(grown_up(1030, 740, .95, **GRANDPA))
s.add(txt(330, 600, 'Goodnight, longest night!', 36, '#3d5a80', -2))
s.save(SLUG, 'girl-putting-lantern-on-windowsill-longest-night',
       'Ivy puts her glowing jar lantern on the windowsill on the longest night of the year while Grandpa smiles beside her')
print('ok')
