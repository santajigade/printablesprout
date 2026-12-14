import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _eyes, _cheeks
from animals import moon, stars
SLUG = 'the-snowman-who-shared-his-scarf'
AVA = dict(skin='#c98e6a', hair='#2b1a12', shirt='#2f8f83', pants='#3b3550', shoes='#4a3426', pony=True)
FINN = dict(skin='#f1c29b', hair='#c7782f', shirt='#f2b134', pants='#2e4a7a', shoes='#3a2a20', pony=False)
GRANDPA = dict(skin='#e7b48c', hair='#d9d4cc', top='#8b2f2f', skirt='#3b3a4a', glasses=True, bun=False)
RED, GREEN = '#d7263d', '#2f8a4a'
SNOW = '#f4f8fc'

def winter_hat(x, base, s=1, color='#8e6bbf', head_y=-268, r=62):
    return g(f'<path d="M{-r-2} {head_y-16} C {-r-2} {head_y-88} {r+2} {head_y-88} {r+2} {head_y-16} Z" fill="{F(color)}"/>'
             f'<rect x="{-r-6}" y="{head_y-32}" width="{2*r+12}" height="26" rx="13" fill="{F("#f4f4f4", "vert")}"/><circle cx="0" cy="{head_y-86}" r="20" fill="{F("#f4f4f4")}"/>', x, base, s)

def mitts(x, base, s=1, color='#d7263d', arm_up=False):
    hx, hy = (68, -238) if arm_up else (54, -104)
    m = lambda mx, my: f'<ellipse cx="{mx}" cy="{my}" rx="18" ry="21" fill="{F(color)}"/><rect x="{mx-17}" y="{my+12}" width="34" height="9" rx="4" fill="#f4f4f4"/>'
    return g(m(hx, hy) + m(-54, -104), x, base, s)

def ava(x, base, s=1, arm_up=False, scarf=False):
    out = kid(x, base, s, arm_up=arm_up, **AVA) + winter_hat(x, base, s, '#8e6bbf') + mitts(x, base, s, '#8e6bbf', arm_up)
    if scarf:
        out += g(f'<path d="M-30 -196 Q 0 -182 30 -196 L 30 -180 Q 0 -166 -30 -180 Z" fill="{F(RED)}"/><rect x="-28" y="-186" width="16" height="48" rx="6" fill="{F(GREEN, "cyl")}"/>', x, base, s)
    return out

def finn(x, base, s=1, arm_up=False):
    return kid(x, base, s, arm_up=arm_up, **FINN) + winter_hat(x, base, s, '#2e6fb8') + mitts(x, base, s, '#2e6fb8', arm_up)

def grandpa(x, base, s=1):
    cap = winter_hat(0, 0, 1, '#2f6a3c', head_y=-334, r=60)
    beard = f'<path d="M-44 -318 Q -40 -270 0 -264 Q 40 -270 44 -318 Q 22 -296 0 -300 Q -22 -296 -44 -318 Z" fill="{F("#e8e4dc")}"/>'
    return grown_up(x, base, s, **GRANDPA) + g(beard + cap, x, base, s)

def striped_band(x1, y1, x2, y2, w=26, n=8):
    """A red and green striped scarf strip from (x1,y1) to (x2,y2)."""
    out = ''
    for i in range(n):
        a, b = i / n, (i + 1) / n
        ax, ay = x1 + (x2 - x1) * a, y1 + (y2 - y1) * a
        bx, by = x1 + (x2 - x1) * b, y1 + (y2 - y1) * b
        out += f'<line x1="{ax:.1f}" y1="{ay:.1f}" x2="{bx:.1f}" y2="{by:.1f}" stroke="{RED if i % 2 == 0 else GREEN}" stroke-width="{w}" stroke-linecap="butt"/>'
    return out

def scarf_neck(r=60, y=0):
    """Scarf wrapped around a neck at local y, width about 2r."""
    out = f'<path d="M{-r} {y-14} Q 0 {y+10} {r} {y-14} L {r} {y+14} Q 0 {y+38} {-r} {y+14} Z" fill="{F(RED, "vert")}"/>'
    for k in (-0.55, 0, 0.55):
        out += f'<rect x="{k*r-8:.0f}" y="{y-6+abs(k)*-8:.0f}" width="16" height="30" fill="{GREEN}" opacity=".95"/>'
    return out

def snowman(x, base, s=1, hat=True, scarf=True, tail=True, arm_wave=False, smile=True, carrot=True):
    """Our own friendly snowman: three snowballs, coal eyes, carrot nose, stick arms. About 470 px tall at s=1."""
    hy = -352
    arms = (f'<path d="M-62 -250 L -150 -300 M -122 -284 L -132 -320 M -122 -284 L -158 -278" stroke="#6b4a2f" stroke-width="9" fill="none" stroke-linecap="round"/>'
            + (f'<path d="M62 -250 L 150 -330 M 124 -306 L 128 -346 M 124 -306 L 162 -300" stroke="#6b4a2f" stroke-width="9" fill="none" stroke-linecap="round"/>' if arm_wave
               else f'<path d="M62 -250 L 150 -210 M 122 -222 L 140 -190 M 122 -222 L 152 -236" stroke="#6b4a2f" stroke-width="9" fill="none" stroke-linecap="round"/>'))
    body = (shadow(0, -4, 110) + arms +
            f'<circle cx="0" cy="-96" r="98" fill="{F("#ffffff")}"/><circle cx="0" cy="-238" r="70" fill="{F("#ffffff")}"/><circle cx="0" cy="{hy}" r="54" fill="{F("#ffffff")}"/>'
            + ''.join(f'<circle cx="0" cy="{y}" r="8" fill="{INK}"/>' for y in (-262, -232, -202, -130, -96))
            + _eyes(hy - 10, 18, 6, 8)
            + (f'<path d="M-2 {hy+2} L 54 {hy+12} L -2 {hy+16} Z" fill="{F("#ef7d22")}"/>' if carrot else '')
            + (''.join(f'<circle cx="{-24 + i*9}" cy="{hy + 26 + (4 - abs(i-3)*2) * (1 if smile else -1)}" r="4" fill="{INK}"/>' for i in range(7)) if smile else ''))
    if hat:
        body += (f'<rect x="-48" y="{hy-48}" width="96" height="12" rx="5" fill="{F("#2b2b33", "vert")}"/>'
                 f'<rect x="-32" y="{hy-118}" width="64" height="74" rx="6" fill="{F("#2b2b33", "cyl")}"/><rect x="-32" y="{hy-62}" width="64" height="12" fill="{RED}"/>'
                 f'<circle cx="22" cy="{hy-56}" r="9" fill="{F(GREEN)}"/>')
    if scarf:
        body += scarf_neck(56, -300)
        if tail:
            body += striped_band(36, -290, 52, -180, 26, 6)
    return g(body, x, base, s)

def little_snowman(x, base, s=1, scarf=False, carrot=False):
    """Finn's small snowman: two snowballs and pebble eyes."""
    body = (shadow(0, -4, 70) +
            f'<circle cx="0" cy="-64" r="64" fill="{F("#ffffff")}"/><circle cx="0" cy="-170" r="46" fill="{F("#ffffff")}"/>'
            + _eyes(-178, 15, 6, 7) + _cheeks(-160, 26, 7) +
            f'<path d="M-12 -156 Q 0 -146 12 -156" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>'
            f'<circle cx="0" cy="-70" r="7" fill="#8a8a92"/><circle cx="0" cy="-40" r="7" fill="#8a8a92"/>')
    if carrot:
        body += f'<path d="M-2 -172 L 40 -166 L -2 -160 Z" fill="{F("#ef7d22")}"/>'
    if scarf:
        body += scarf_neck(42, -128)
    return g(body, x, base, s)

def fence(y, x1=0, x2=1200, step=56):
    out = f'<rect x="{x1}" y="{y-70}" width="{x2-x1}" height="12" fill="{F("#efe6d6", "vert")}"/><rect x="{x1}" y="{y-30}" width="{x2-x1}" height="12" fill="{F("#efe6d6", "vert")}"/>'
    for x in range(x1 + 10, x2, step):
        out += f'<path d="M{x} {y} V {y-96} L {x+14} {y-112} L {x+28} {y-96} V {y} Z" fill="{F("#fbf6ec", "cyl")}"/><path d="M{x} {y-96} L {x+14} {y-112} L {x+28} {y-96}" fill="#ffffff"/>'
    return out

def lights(x1, y1, x2, y2, n=9, on=True):
    cols = ('#d7263d', '#f2b134', '#2f8a4a', '#2e6fb8', '#e8742c')
    mx, my = (x1 + x2) / 2, max(y1, y2) + 26
    out = f'<path d="M{x1} {y1} Q {mx} {my} {x2} {y2}" stroke="#2b3a2b" stroke-width="3" fill="none"/>'
    for i in range(1, n + 1):
        t = i / (n + 1); x = (1-t)**2*x1 + 2*(1-t)*t*mx + t**2*x2; y = (1-t)**2*y1 + 2*(1-t)*t*my + t**2*y2
        c = cols[i % len(cols)]
        if on: out += f'<circle cx="{x:.0f}" cy="{y+9:.0f}" r="14" fill="{c}" opacity=".35" filter="url(#blush)"/>'
        out += f'<ellipse cx="{x:.0f}" cy="{y+9:.0f}" rx="6" ry="9" fill="{F(c)}"/>'
    return out

def house(x, base, s=1, night=False, ava_window=False):
    glow = '#ffd97a' if night else '#ffe9a8'
    win_l = window(-116, -146, 66, 60, '#ffffff', glow)
    wreath = (f'<circle cx="0" cy="-72" r="22" fill="none" stroke="{F(GREEN)}" stroke-width="12"/><path d="M-8 -52 L 0 -60 L 8 -52" stroke="{RED}" stroke-width="5" fill="none"/>')
    out = (f'<rect x="-130" y="-170" width="260" height="170" fill="{F("#e6c79c" if not night else "#b79c7c", "vert")}"/><path d="M-160 -160 L 0 -280 L 160 -160 Z" fill="{F("#7a4a3a", "vert")}"/>'
           f'<path d="M-160 -160 L 0 -280 L 160 -160 Q 0 -190 -160 -160 Z" fill="#ffffff" opacity=".9"/>'
           f'<rect x="-34" y="-96" width="68" height="96" rx="8" fill="{F("#2e4a7a", "vert")}"/><circle cx="20" cy="-40" r="5" fill="#f2b134"/>' + wreath + win_l
           + window(50, -146, 66, 60, '#ffffff', glow) + lights(-150, -164, 0, -276, 6, night) + lights(0, -276, 150, -164, 6, night))
    return g(out, x, base, s)

FALL = [(80, 90), (240, 200), (420, 70), (560, 160), (760, 60), (900, 190), (1100, 100), (180, 380), (980, 330), (1140, 260), (60, 260), (700, 260), (330, 300)]
def flakes(pts, r=5, o=.9):
    return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity="{o}"/>' for x, y in pts)

def pine(x, base, s=1):
    return g(f'<rect x="-12" y="-40" width="24" height="40" fill="{F("#6b4a2f", "cyl")}"/>'
             f'<path d="M-90 -30 L 0 -150 L 90 -30 Z" fill="{F("#2f6a3c")}"/><path d="M-70 -110 L 0 -230 L 70 -110 Z" fill="{F("#357a44")}"/><path d="M-50 -190 L 0 -290 L 50 -190 Z" fill="{F("#3d8a4c")}"/>'
             f'<path d="M-50 -190 L 0 -290 L 50 -190 Q 25 -205 0 -195 Q -25 -205 -50 -190 Z" fill="#ffffff" opacity=".85"/>'
             f'<path d="M-70 -110 Q -35 -126 0 -116 Q 35 -126 70 -110 L 40 -150 L -40 -150 Z" fill="#ffffff" opacity=".6"/>', x, base, s)

# 1. Christmas Eve afternoon: Ava wraps her long striped scarf around Mr. Puff while Grandpa watches
s = Scene(sky='#b9d4ea')
s.add(house(1010, 470, 1.0), pine(140, 480, 1.0), pine(280, 470, .7))
s.add(ground(SNOW, 470, wave=20))
s.add(snowman(640, 720, 1.05, scarf=True, tail=False))
# the scarf runs from Mr. Puff's neck down to Ava's raised mitten
sx, sy = 640 - 56 * 1.05, 720 - 300 * 1.05 + 10
ax, ay = 400 + 68 * 1.05, 740 - 238 * 1.05
s.add(striped_band(sx + 6, sy, ax + 6, ay + 4, 26, 8))
s.add(ava(400, 740, 1.05, arm_up=True))
s.add(grandpa(930, 760, 1.0))
s.add(flakes(FALL, 5))
s.save(SLUG, 'girl-and-grandpa-wrapping-striped-scarf-on-snowman-christmas-eve',
       'Ava in a purple hat wraps her long red and green striped scarf around a big snowman while Grandpa smiles in the snowy yard on Christmas Eve')

# 2. Christmas Eve night: Mr. Puff leans over the fence and shares his scarf with Finn's little snowman
s = Scene(sky='#1d2a4a')
s.add(moon(1040, 120, 56), stars([(120, 80), (260, 150), (420, 60), (600, 120), (760, 70), (880, 170), (330, 240), (960, 260), (1150, 220), (60, 220), (700, 220)], 4))
s.add(house(170, 470, .9, night=True))
s.add(ground('#dfe7f2', 470, wave=20))
s.add(f'<rect x="0" y="470" width="1200" height="330" fill="#1d2a4a" opacity=".12"/>')
s.add(fence(600, 0, 1200, 56))
s.add(snowman(470, 740, 1.0, scarf=True, tail=False, arm_wave=True))
s.add(little_snowman(790, 740, 1.05, scarf=True))
# one long scarf hangs between the two necks, over the fence
s.add(f'<path d="M520 444 Q 650 560 760 610" stroke="{RED}" stroke-width="26" fill="none"/>')
s.add(f'<path d="M520 444 Q 650 560 760 610" stroke="{GREEN}" stroke-width="26" fill="none" stroke-dasharray="34 34"/>')
s.add(striped_band(770, 622, 800, 690, 22, 4))
s.add(flakes(FALL, 4, .7))
s.save(SLUG, 'snowman-sharing-long-scarf-with-little-snowman-christmas-eve-night',
       'On a starry Christmas Eve night the big snowman leans over the fence and wraps one end of his long striped scarf around the little snowman next door')

# 3. Christmas morning: Ava and Finn build a third snowman friend together
s = Scene(sky='#bfe0f3')
s.add(sun(1080, 110, 52), pine(90, 470, .9))
s.add(ground(SNOW, 470, wave=20))
s.add(fence(560, 0, 1200, 56))
s.add(snowman(250, 740, .9, scarf=True, tail=False, arm_wave=True))
s.add(little_snowman(470, 730, .95, scarf=True))
s.add(f'<path d="M300 478 Q 380 560 445 590" stroke="{RED}" stroke-width="24" fill="none"/><path d="M300 478 Q 380 560 445 590" stroke="{GREEN}" stroke-width="24" fill="none" stroke-dasharray="30 30"/>')
s.add(little_snowman(1000, 730, .9, scarf=False, carrot=True))
s.add(ava(700, 760, 1.0, arm_up=False), finn(860, 760, .9, arm_up=True))
s.add(flakes([(x, y) for x, y in FALL if y < 260], 4, .8))
s.save(SLUG, 'girl-and-neighbor-boy-building-snowman-friend-christmas-morning',
       'On Christmas morning Ava and Finn stand by a new little snowman they built together, next to Mr. Puff and Finn\'s snowman who share one long striped scarf')
print('ok')
