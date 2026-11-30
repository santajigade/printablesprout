import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _eyes, _cheeks, _shine
from animals import moon, stars, bush
SLUG = 'toomai-of-the-elephants'
KALA = '#5f5c6b'          # Kala Nag, dark grey
TOOMAI = dict(skin='#b27650', hair='#1f1712', shirt='#f4f1e6', wrap='#d9a441')

def elephant(x, base, s=1, color=KALA, flip=False, trunk='down', tusks=True, stamp=False, rider='', blanket=None):
    """Our own friendly Asian elephant from the side, walking right, with a small ear and a curled trunk."""
    dk = _mix(color, -.18)
    def leg(lx, c, up=False):
        lift = 46 if up else 0
        return (f'<rect x="{lx-27}" y="{-190 - lift}" width="54" height="{190}" rx="24" fill="{F(c, "cyl")}"/>'
                + ''.join(f'<ellipse cx="{lx + k}" cy="{-10 - lift}" rx="8" ry="6" fill="#efe8dc"/>' for k in (-14, 0, 14)))
    tail = f'<path d="M-174 -230 Q -196 -190 -194 -130" stroke="{dk}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-194 -134 l -8 22 M-194 -134 l 0 24 M-194 -134 l 8 22" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    if trunk == 'up':
        tr = 'M214 -226 Q 290 -240 300 -320 Q 306 -380 340 -394 Q 360 -390 348 -372'
    else:
        tr = 'M206 -220 Q 246 -150 232 -70 Q 228 -40 252 -36 Q 266 -40 262 -54'
    trunk_svg = (f'<path d="{tr}" stroke="{dk}" stroke-width="50" fill="none" stroke-linecap="round"/>'
                 f'<path d="{tr}" stroke="{F(color, "cyl")}" stroke-width="40" fill="none" stroke-linecap="round"/>')
    if trunk == 'up':
        trunk_svg = ''
        up_svg = (f'<path d="{tr}" stroke="{dk}" stroke-width="48" fill="none" stroke-linecap="round"/><path d="{tr}" stroke="{color}" stroke-width="38" fill="none" stroke-linecap="round"/>'
                  + ''.join(f'<path d="M{px-14} {py} q 14 6 28 0" stroke="{dk}" stroke-width="3" fill="none"/>' for px, py in ((262, -236), (290, -276), (298, -316))))
    else:
        trunk_svg += ''.join(f'<path d="M{px-14} {py} q 14 6 28 0" stroke="{dk}" stroke-width="3" fill="none"/>' for px, py in ((226, -170), (236, -130), (234, -94)))
    tk = f'<path d="M190 -206 Q 214 -176 246 -182" stroke="#f6f1e4" stroke-width="15" fill="none" stroke-linecap="round"/>' if tusks else ''
    bl = (f'<path d="M-150 -310 Q -90 -330 -20 -320 L -6 -230 Q -80 -214 -166 -230 Z" fill="{F(blanket)}"/>'
          f'<path d="M-166 -230 Q -80 -214 -6 -230" stroke="#f2b134" stroke-width="8" fill="none"/>') if blanket else ''
    ear = (f'<path d="M80 -318 Q -6 -320 -4 -236 Q 0 -164 84 -178 Z" fill="{F(_mix(color, -.06))}"/>'
           f'<path d="M70 -298 Q 16 -298 18 -238 Q 22 -192 76 -198 Z" fill="#c98f9a" opacity=".5"/>')
    head = (f'<circle cx="140" cy="-262" r="98" fill="{F(color)}"/><circle cx="110" cy="-330" r="40" fill="{F(color)}"/><circle cx="170" cy="-334" r="40" fill="{F(color)}"/>'
            + '<path d="M96 -320 Q 130 -350 170 -340" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".3"/>'
            + ''
            + g(_eyes(0, 0, 9, 12) + _cheeks(26, 0, 13), 172, -276)
            + f'<path d="M184 -214 Q 196 -204 210 -212" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>')
    inner = (shadow(-10, -2, 220) + tail + leg(-110, dk) + leg(66, dk)
             + f'<ellipse cx="-20" cy="-210" rx="170" ry="118" fill="{F(color)}"/>' + bl
             + leg(-74, color) + leg(100, color, stamp) + ear + trunk_svg + tk + head + (up_svg if trunk == 'up' else '') + rider)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)

def rider(x=60, y=-318, wave=False, sleepy=False):
    """Little Toomai sitting astride the elephant's neck (coordinates inside the elephant group)."""
    c = TOOMAI
    dk = _mix(c['skin'], -.12)
    arm = (f'<path d="M14 -76 Q 40 -110 56 -142" stroke="{dk}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="58" cy="-146" r="11" fill="{F(c["skin"])}"/>' if wave
           else f'<path d="M16 -74 Q 44 -50 60 -20" stroke="{dk}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="62" cy="-16" r="11" fill="{F(c["skin"])}"/>')
    face = (_eyes(-150, 14, 5.5, 7.5) if not sleepy else
            '<path d="M-20 -150 q 6 6 12 0 M8 -150 q 6 6 12 0" stroke="#3a2a20" stroke-width="3.5" fill="none" stroke-linecap="round"/>')
    inner = (f'<path d="M0 -6 L 30 34 L 26 88" stroke="{c["wrap"]}" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
             f'<path d="M26 60 L 26 90" stroke="{dk}" stroke-width="20" stroke-linecap="round"/><ellipse cx="34" cy="98" rx="17" ry="9" fill="{dk}"/>'
             f'<path d="M-30 -4 Q -32 -60 -20 -84 Q 0 -96 22 -84 Q 34 -60 30 -4 Q 0 8 -30 -4 Z" fill="{F(c["shirt"])}"/>'
             f'<path d="M-32 -14 Q 0 0 32 -14 L 30 6 Q 0 16 -30 6 Z" fill="{F(c["wrap"])}"/>'
             + arm +
             f'<rect x="-9" y="-104" width="18" height="20" rx="5" fill="{dk}"/><circle cx="0" cy="-146" r="46" fill="{F(c["skin"])}"/>'
             f'<path d="M-46 -152 C -48 -204 48 -204 46 -152 C 30 -176 -10 -182 -46 -152 Z" fill="{F(c["hair"])}"/>'
             + face + _cheeks(-132, 26, 7.5) +
             f'<path d="M-10 -128 Q 0 -119 10 -128" stroke="{INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>')
    return g(inner, x, y)

def tent(x, base, s=1, color='#e9dcc0'):
    return g(shadow(0, 0, 120, 16, .15) + f'<path d="M-120 0 L 0 -150 L 120 0 Z" fill="{F(color, "vert")}"/><path d="M0 -150 L -34 0 H 34 Z" fill="{_mix(color, -.25)}"/><path d="M0 -150 V -176" stroke="#8d5a2b" stroke-width="6"/>', x, base, s)

def palm(x, base, s=1, dark=False):
    tc, lc = ('#2c2a22', '#1f3b2c') if dark else ('#8d5a2b', '#3f8a3c')
    fronds = ''.join(f'<path d="M0 -300 Q {math.cos(a)*90:.0f} {-300 + math.sin(a)*60 - 40:.0f} {math.cos(a)*170:.0f} {-300 + math.sin(a)*90 + 30:.0f}" stroke="{lc}" stroke-width="22" fill="none" stroke-linecap="round"/>' for a in (math.pi, math.pi*1.2, math.pi*1.5, math.pi*1.8, 0))
    return g(f'<path d="M-12 0 Q 20 -150 -4 -300 L 10 -300 Q 36 -150 12 0 Z" fill="{F(tc, "cyl")}"/>' + fronds, x, base, s)

def dark_tree(x, base, s=1, c='#1f3b2c'):
    return g(f'<rect x="-14" y="-160" width="28" height="160" fill="#241f1a"/><circle cx="-60" cy="-180" r="80" fill="{c}"/><circle cx="50" cy="-200" r="90" fill="{_mix(c, .08)}"/><circle cx="-5" cy="-270" r="80" fill="{c}"/>', x, base, s)

# 1. Little Toomai riding Kala Nag in the hill camp
s = Scene(sky='#cde8f5')
s.add(sun(1080, 110, 52), cloud(160, 90, .8), cloud(640, 70, .7))
s.add('<path d="M0 420 Q 220 280 470 380 Q 700 250 960 360 Q 1100 300 1200 340 V 800 H 0 Z" fill="%s"/>' % F('#7fae8a', 'vert'))
s.add('<path d="M0 470 Q 300 400 650 460 T 1200 450 V 800 H 0 Z" fill="%s"/>' % F('#9cc46a', 'vert'))
s.add(tent(140, 520, .8), tent(330, 500, .6, '#f0e6cf'), palm(1100, 560, .9), palm(60, 600, .8))
s.add(elephant(980, 520, .42, '#77737f', flip=True, tusks=False))
s.add(ground('#a8c66c', 600))
s.add(elephant(560, 760, 1.18, rider=rider(20, -322, wave=True), blanket='#d7263d'))
s.add(bush(150, 770, .9, '#5f9e45'))
s.save(SLUG, 'little-toomai-riding-old-elephant-kala-nag-in-hill-camp', 'Little Toomai sitting on the neck of Kala Nag, a big old grey elephant, in a camp in the green hills with tents behind them')

# 2. Night: Kala Nag carries Little Toomai across a moonlit river
s = Scene(sky='#1d2b4a')
s.add(moon(980, 130, 56), stars([(80, 80), (220, 160), (360, 60), (520, 120), (700, 70), (820, 180), (1140, 70), (1100, 230), (600, 220), (300, 260)], 3.5))
s.add('<path d="M0 420 Q 300 330 600 400 T 1200 380 V 800 H 0 Z" fill="#1f3326"/>')
s.add(dark_tree(110, 520, 1.1), dark_tree(1120, 520, 1.0, '#223f2e'), palm(330, 520, .8, True), palm(900, 500, .7, True))
s.add('<path d="M0 520 Q 600 480 1200 520 V 800 H 0 Z" fill="#26402f"/>')
s.add(elephant(600, 740, 1.05, '#57546a', rider=rider(20, -322), tusks=True))
s.add('<path d="M0 640 Q 300 620 600 645 T 1200 630 V 800 H 0 Z" fill="#2f5d8a" opacity=".92"/>')
s.add(''.join(f'<path d="M{x} {y} q 30 -10 60 0" stroke="#bcd8f0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>' for x, y in ((120, 690), (300, 740), (520, 700), (760, 720), (960, 690), (1080, 760), (420, 770))))
s.add('<ellipse cx="980" cy="690" rx="70" ry="10" fill="#fff4c2" opacity=".35"/>')
s.save(SLUG, 'elephant-carrying-boy-through-moonlit-forest-river', 'Kala Nag the elephant wading across a moonlit forest river with Little Toomai holding on tight on his neck')

# 3. The elephant dance in the moonlit clearing
s = Scene(sky='#22325a')
s.add(moon(600, 110, 60), stars([(80, 70), (200, 150), (340, 80), (860, 60), (980, 160), (1120, 90), (460, 200), (760, 220)], 3.5))
s.add('<path d="M0 360 Q 250 290 520 350 T 1200 330 V 800 H 0 Z" fill="#1f3326"/>')
s.add(dark_tree(80, 470, 1.0), dark_tree(1130, 470, 1.05, '#223f2e'), dark_tree(980, 440, .7))
s.add('<path d="M0 480 Q 600 440 1200 480 V 800 H 0 Z" fill="#2a3d2c"/>')
s.add(f'<ellipse cx="640" cy="600" rx="520" ry="130" fill="{F("#8a7258", "vert")}"/>')
s.add('<ellipse cx="640" cy="600" rx="420" ry="96" fill="#9c8466" opacity=".5"/>')
herd = [(430, 530, .4, '#6c6876', False, 'down'), (720, 515, .38, '#77737f', True, 'up'), (980, 530, .4, '#625f70', True, 'down'),
        (580, 660, .55, '#706c7c', False, 'up'), (980, 665, .55, '#66626f', True, 'up')]
for (x, y, sc, c, fl, tr) in herd:
    s.add(elephant(x, y, sc, c, flip=fl, trunk=tr, tusks=False, stamp=True))
    s.add(''.join(f'<ellipse cx="{x + dx*sc}" cy="{y + 2}" rx="{36*sc:.0f}" ry="{10*sc:.0f}" fill="#c9b08a" opacity=".55"/>' for dx in (-120, 110)))
s.add(elephant(150, 790, .85, KALA, rider=rider(20, -322, wave=True), tusks=True, blanket='#d7263d'))
s.add('<text x="520" y="770" font-family="Trebuchet MS, Arial" font-size="40" font-weight="bold" fill="#f2d48a" opacity=".85">BOOM  BOOM  BOOM</text>')
s.save(SLUG, 'wild-elephants-dancing-in-moonlit-jungle-clearing', 'A herd of elephants stamping together in a moonlit clearing on a hilltop while Little Toomai watches from Kala Nag\'s neck')
print('ok')
