import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _eyes, _cheeks
SLUG = 'the-snowflake-who-was-different'
THEO = dict(skin='#e9b893', hair='#5a3520', shirt='#d7263d', pants='#2e4a7a', shoes='#4a3426', pony=False)
MOM = dict(skin='#e4ae8a', hair='#6b3e26', top='#2f8f83', skirt='#3b3550', glasses=False, bun=False)
MITTEN = '#2f6fd1'
SKY = '#b9d4ea'
SNOW = '#f4f8fc'

def flake(x, y, r, style='pointy', rot=0, face=False, sw=None):
    """An original six-sided snowflake. style: pointy, lacy, plate, feather, round."""
    sw = sw or max(3, r * 0.07)
    arm = ''
    if style == 'pointy':
        arm = f'M0 0 V {-r} M0 {-r*0.55} L {-r*0.22} {-r*0.78} M0 {-r*0.55} L {r*0.22} {-r*0.78}'
    elif style == 'lacy':
        arm = (f'M0 0 V {-r*0.7} M0 {-r*0.3} L {-r*0.16} {-r*0.44} M0 {-r*0.3} L {r*0.16} {-r*0.44}'
               f' M0 {-r*0.5} L {-r*0.14} {-r*0.62} M0 {-r*0.5} L {r*0.14} {-r*0.62}')
    elif style == 'feather':
        arm = f'M0 0 V {-r}' + ''.join(f' M0 {-r*t:.1f} L {-r*0.14:.1f} {-r*(t+0.12):.1f} M0 {-r*t:.1f} L {r*0.14:.1f} {-r*(t+0.12):.1f}' for t in (0.3, 0.45, 0.6, 0.75))
    elif style == 'plate':
        arm = f'M0 0 V {-r*0.9}'
    elif style == 'round':
        arm = f'M0 0 V {-r*0.8} M0 {-r*0.45} L {-r*0.2} {-r*0.6} M0 {-r*0.45} L {r*0.2} {-r*0.6}'
    d = ''.join(f'<path d="{arm}" transform="rotate({a*60})"/>' for a in range(6))
    extra = ''
    if style == 'plate':
        hexa = lambda k: 'M' + ' L '.join(f'{k*math.sin(a*math.pi/3):.1f} {-k*math.cos(a*math.pi/3):.1f}' for a in range(6)) + ' Z'
        extra = f'<path d="{hexa(r*0.62)}" fill="#eaf4fc"/><path d="{hexa(r*0.62)}" fill="none"/><path d="{hexa(r*0.34)}" fill="none"/>'
    if style == 'round':
        extra = ''.join(f'<circle cx="{r*0.88*math.sin(a*math.pi/3):.1f}" cy="{-r*0.88*math.cos(a*math.pi/3):.1f}" r="{r*0.09:.1f}" fill="#ffffff"/>' for a in range(6))
    if style == 'lacy':
        extra = ''.join(f'<circle cx="{r*0.78*math.sin(a*math.pi/3):.1f}" cy="{-r*0.78*math.cos(a*math.pi/3):.1f}" r="{r*0.08:.1f}" fill="#ffffff"/>' for a in range(6))
    inner = (f'<g stroke="#7fb0d8" stroke-width="{sw*2.2:.1f}" stroke-linecap="round" fill="none" opacity=".55">{d}{extra}</g>'
             f'<g stroke="#ffffff" stroke-width="{sw:.1f}" stroke-linecap="round" fill="none">{d}{extra}</g>')
    if face:
        fr = r * 0.26
        inner += (f'<circle cx="0" cy="0" r="{fr:.0f}" fill="{F("#ffffff")}" stroke="#9cc7e6" stroke-width="{sw*0.6:.1f}"/>'
                  + g(_eyes(-fr*0.1, fr*0.38, fr*0.11, fr*0.15) + _cheeks(fr*0.28, fr*0.62, fr*0.14)
                      + f'<path d="M{-fr*0.25:.0f} {fr*0.3:.0f} Q 0 {fr*0.55:.0f} {fr*0.25:.0f} {fr*0.3:.0f}" stroke="{INK}" stroke-width="{max(2.5, fr*0.07):.1f}" fill="none" stroke-linecap="round"/>'))
    return g(inner, x, y, 1, rot)

def hat_and_mittens(x, base, s=1, arm_up=True):
    hat = (f'<path d="M-64 -284 C -64 -356 64 -356 64 -284 Z" fill="{F("#d7263d")}"/>'
           f'<rect x="-68" y="-300" width="136" height="26" rx="13" fill="{F("#f4f4f4", "vert")}"/><circle cx="0" cy="-352" r="20" fill="{F("#f4f4f4")}"/>')
    hx, hy = (68, -238) if arm_up else (54, -104)
    mit = lambda mx, my: f'<ellipse cx="{mx}" cy="{my}" rx="19" ry="22" fill="{F(MITTEN)}"/><ellipse cx="{mx-14}" cy="{my+4}" rx="8" ry="11" fill="{F(MITTEN)}"/><rect x="{mx-18}" y="{my+14}" width="36" height="10" rx="5" fill="#f4f4f4"/>'
    scarf = f'<path d="M-30 -196 Q 0 -182 30 -196 L 30 -180 Q 0 -166 -30 -180 Z" fill="{F("#f2b134")}"/><rect x="12" y="-186" width="16" height="50" rx="6" fill="{F("#f2b134", "cyl")}"/>'
    return g(hat + mit(hx, hy) + mit(-54, -104) + scarf, x, base, s)

def theo(x, base, s=1, arm_up=True):
    return kid(x, base, s, arm_up=arm_up, **THEO) + hat_and_mittens(x, base, s, arm_up)

def mom(x, base, s=1):
    hat = f'<g transform="translate({x},{base}) scale({s})"><path d="M-62 -346 C -62 -410 62 -410 62 -346 Z" fill="{F("#8e6bbf")}"/><rect x="-66" y="-360" width="132" height="24" rx="12" fill="{F("#f4f4f4", "vert")}"/><circle cx="0" cy="-410" r="18" fill="{F("#f4f4f4")}"/></g>'
    return grown_up(x, base, s, **MOM) + hat

def pine(x, base, s=1):
    return g(f'<rect x="-12" y="-40" width="24" height="40" fill="{F("#6b4a2f", "cyl")}"/>'
             f'<path d="M-90 -30 L 0 -150 L 90 -30 Z" fill="{F("#2f6a3c")}"/><path d="M-70 -110 L 0 -230 L 70 -110 Z" fill="{F("#357a44")}"/><path d="M-50 -190 L 0 -290 L 50 -190 Z" fill="{F("#3d8a4c")}"/>'
             f'<path d="M-50 -190 L 0 -290 L 50 -190 Q 25 -205 0 -195 Q -25 -205 -50 -190 Z" fill="#ffffff" opacity=".85"/>'
             f'<path d="M-70 -110 Q -35 -126 0 -116 Q 35 -126 70 -110 L 40 -150 L -40 -150 Z" fill="#ffffff" opacity=".6"/>'
             f'<path d="M-90 -30 Q -45 -46 0 -36 Q 45 -46 90 -30 L 60 -70 L -60 -70 Z" fill="#ffffff" opacity=".6"/>', x, base, s)

def dots(pts, r=5):
    return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity=".9"/>' for x, y in pts)

FALL = [(80, 90), (240, 200), (420, 70), (560, 160), (760, 60), (900, 190), (1100, 100), (180, 380), (980, 330), (1140, 260), (60, 260), (700, 260), (330, 300)]

def house(x, base, s=1):
    return g(f'<rect x="-130" y="-170" width="260" height="170" fill="{F("#e6c79c", "vert")}"/><path d="M-160 -160 L 0 -280 L 160 -160 Z" fill="{F("#7a4a3a", "vert")}"/>'
             f'<path d="M-160 -160 L 0 -280 L 160 -160 Q 0 -190 -160 -160 Z" fill="#ffffff" opacity=".9"/>'
             f'<rect x="-34" y="-96" width="68" height="96" rx="8" fill="{F("#2e4a7a", "vert")}"/><circle cx="20" cy="-48" r="5" fill="#f2b134"/>'
             + window(-116, -146, 66, 60, '#ffffff', '#ffe9a8') + window(50, -146, 66, 60, '#ffffff', '#ffe9a8'), x, base, s)

# 1. Theo holds out his mitten to catch snowflakes
s = Scene(sky=SKY)
s.add(house(950, 520, 1.1), pine(190, 520, 1.1), pine(330, 500, .8), pine(1150, 540, .7))
s.add(ground(SNOW, 520, wave=22))
s.add(theo(600, 740, 1.3))
s.add(dots(FALL, 6))
for (x, y, r, st, rot) in ((300, 140, 30, 'pointy', 10), (840, 120, 26, 'feather', 0), (520, 300, 22, 'plate', 15), (1040, 380, 20, 'round', 5), (130, 470, 22, 'lacy', 20)):
    s.add(flake(x, y, r, st, rot))
s.add(flake(706, 378, 18, 'lacy', 0))
s.save(SLUG, 'boy-catching-snowflakes-on-blue-mitten-snowy-morning', 'Theo in a red coat and hat holding out his blue mitten to catch falling snowflakes in a snowy yard with pine trees')

# 2. Close up: Pip on the mitten, seen through the magnifying glass
s = Scene(sky='#a9c9e4')
s.add(dots([(x, y + 20) for x, y in FALL], 7))
# a giant mitten filling the bottom of the picture
s.add(f'<path d="M180 800 Q 150 520 330 430 Q 600 330 860 430 Q 1040 520 1000 800 Z" fill="{F(MITTEN)}"/>')
s.add(f'<path d="M210 560 Q 90 520 90 420 Q 100 350 170 380 Q 220 420 260 500 Z" fill="{F(MITTEN)}"/>')
s.add(f'<path d="M260 760 Q 590 700 930 760" stroke="{_mix(MITTEN, -.25)}" stroke-width="8" fill="none" opacity=".5"/>')
s.add(f'<rect x="160" y="740" width="880" height="70" rx="30" fill="{F("#f4f4f4", "vert")}"/>')
# the magnifying glass
s.add(f'<path d="M800 560 L 1010 760" stroke="{_mix("#8d5a2b", -.1)}" stroke-width="54" stroke-linecap="round"/><path d="M800 560 L 1010 760" stroke="#b97a45" stroke-width="34" stroke-linecap="round"/>')
s.add(f'<circle cx="620" cy="390" r="250" fill="#eaf5ff" opacity=".45"/>')
s.add(f'<circle cx="620" cy="390" r="250" fill="none" stroke="{F("#6b6f7a", "cyl")}" stroke-width="30"/>')
s.add(f'<circle cx="620" cy="390" r="250" fill="none" stroke="#c9ced8" stroke-width="10"/>')
s.add(flake(620, 400, 180, 'lacy', 0, face=True, sw=13))
s.add('<path d="M470 230 Q 520 180 600 172" stroke="#ffffff" stroke-width="16" fill="none" stroke-linecap="round" opacity=".55"/>')
s.add(flake(170, 160, 34, 'pointy', 10), flake(1040, 150, 30, 'feather', 0), flake(1080, 420, 24, 'plate', 0))
s.save(SLUG, 'tiny-snowflake-pip-on-mitten-under-magnifying-glass', 'A big magnifying glass showing Pip, a smiling lacy snowflake, resting on Theo\'s blue mitten')

# 3. Theo and Mom look up at big snowflakes that are all different
s = Scene(sky=SKY)
s.add(pine(110, 540, 1.0), pine(1110, 540, 1.05), pine(990, 520, .7))
s.add(ground(SNOW, 540, wave=22))
s.add(mom(720, 760, 1.15), theo(470, 760, 1.15))
s.add(dots(FALL, 5))
for (x, y, r, st, rot) in ((200, 150, 62, 'pointy', 0), (420, 110, 52, 'plate', 0), (640, 90, 56, 'feather', 0), (880, 140, 60, 'round', 0), (1070, 220, 48, 'pointy', 15), (300, 330, 40, 'lacy', 0), (980, 380, 40, 'plate', 20)):
    s.add(flake(x, y, r, st, rot))
s.save(SLUG, 'mom-and-boy-looking-at-different-snowflakes', 'Theo and Mom in the snowy yard smiling up at big snowflakes that each have a different shape')
print('ok')
