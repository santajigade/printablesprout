import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'grandpas-garden-secret'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
LUCY = dict(skin='#c98d64', hair='#2e1c12', shirt='#e85d75', pants='#3d5a80', shoes='#f2b134', pony=True)
GRANDPA = dict(skin='#c98d64', hair='#d8d4ce', top='#3f7d5a', skirt='#5b5248', glasses=True, bun=False)
BEAN = '#b0563a'

def room(wall='#f6e7cf', floor='#c79a6a'):
    return (f'<rect x="0" y="0" width="1200" height="800" fill="{F(wall, "vert")}"/>'
            + ''.join(f'<rect x="{x}" y="0" width="60" height="600" fill="{_mix(wall, -.04)}"/>' for x in range(60, 1200, 120))
            + f'<rect x="0" y="600" width="1200" height="200" fill="{F(floor, "vert")}"/><rect x="0" y="596" width="1200" height="12" fill="{_mix(floor, -.2)}"/>')

def snowy_garden_window(x, y, w, h):
    out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="#ffffff"/>'
    ix, iy, iw, ih = x + 16, y + 16, w - 32, h - 32
    out += f'<rect x="{ix}" y="{iy}" width="{iw}" height="{ih}" rx="6" fill="{F("#b9d6ea", "sky")}"/>'
    out += f'<clipPath id="win"><rect x="{ix}" y="{iy}" width="{iw}" height="{ih}" rx="6"/></clipPath><g clip-path="url(#win)">'
    gy = iy + ih * 0.58
    # fence
    out += ''.join(f'<rect x="{xx}" y="{gy-70}" width="16" height="90" rx="4" fill="#a8773f"/><path d="M{xx} {gy-70} l 8 -12 l 8 12 Z" fill="#a8773f"/><rect x="{xx}" y="{gy-74}" width="16" height="8" rx="4" fill="#ffffff"/>' for xx in range(ix + 10, ix + iw, 48))
    out += f'<rect x="{ix}" y="{gy-50}" width="{iw}" height="10" fill="#8d5f30"/><rect x="{ix}" y="{gy-20}" width="{iw}" height="10" fill="#8d5f30"/>'
    out += f'<path d="M{ix} {gy} Q {ix+iw*0.3} {gy-16} {ix+iw*0.55} {gy} T {ix+iw} {gy} V {iy+ih} H {ix} Z" fill="{F("#ffffff", "vert")}"/>'
    # three snowy garden beds
    for bx in (ix + 40, ix + 240, ix + 440):
        out += f'<rect x="{bx}" y="{gy+46}" width="170" height="40" rx="6" fill="#8d5f30"/><path d="M{bx-6} {gy+50} Q {bx+85} {gy+14} {bx+176} {gy+50} Z" fill="#ffffff"/>'
    # bare bean pole teepee
    tx, ty = ix + iw - 150, gy + 40
    out += ''.join(f'<path d="M{tx+dx} {ty} L {tx} {ty-190}" stroke="#8d5f30" stroke-width="7" stroke-linecap="round"/>' for dx in (-60, -20, 20, 60))
    out += f'<path d="M{tx-26} {ty-104} H {tx+26}" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/><ellipse cx="{tx}" cy="{ty-190}" rx="16" ry="8" fill="#ffffff"/>'
    out += ''.join(f'<circle cx="{ix + (i*83) % iw}" cy="{iy + 20 + (i*47) % (ih-60)}" r="5" fill="#ffffff"/>' for i in range(26))
    out += '</g>'
    out += f'<rect x="{x+w/2-6}" y="{y+16}" width="12" height="{h-32}" fill="#ffffff"/><rect x="{x-10}" y="{y+h-10}" width="{w+20}" height="22" rx="8" fill="{F("#ffffff", "vert")}"/>'
    return out

def tin_box(x, y, w=260, h=110):
    out = shadow(x + w/2, y + h + 6, w*0.55, 12, .2)
    out += f'<path d="M{x} {y-6} L {x+w*0.12} {y-130} H {x+w*0.88} L {x+w} {y-6} Z" fill="{F("#2f6fa8", "vert")}"/>'   # open lid behind
    out += f'<path d="M{x+w*0.3} {y-80} h {w*0.4}" stroke="#f2b134" stroke-width="6" stroke-linecap="round"/>'
    # paper seed packets standing in the box
    cols = ('#f6e3b4', '#fbe9d4', '#efe0c0', '#f8eccd')
    labels = ('BEANS 2026', 'BEANS 2025', 'PEAS', 'BEANS 2024')
    for i, c in enumerate(cols):
        px = x + 18 + i * 60
        out += f'<rect x="{px}" y="{y-64 + (i%2)*10}" width="54" height="80" rx="4" fill="{F(c, "vert")}" transform="rotate({(i-1.5)*4} {px+27} {y})"/>'
        out += f'<text x="{px+27}" y="{y-34 + (i%2)*10}" text-anchor="middle" font-family="{FONT}" font-size="10" font-weight="bold" fill="#7a4a2a" transform="rotate({(i-1.5)*4} {px+27} {y})">{labels[i]}</text>'
    out += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{F("#3d86c6", "cyl")}"/><rect x="{x+10}" y="{y+14}" width="{w-20}" height="10" rx="5" fill="#2a5f90"/>'
    out += ''.join(f'<circle cx="{x+40+i*60}" cy="{y+66}" r="12" fill="{F("#f2b134")}"/>' for i in range(4))
    return out

def bean(x, y, r=0, s=1):
    return g(f'<ellipse cx="0" cy="0" rx="14" ry="9" fill="{F(BEAN)}"/><circle cx="-5" cy="-2" r="2.6" fill="#f3e2c8"/><circle cx="4" cy="3" r="2.2" fill="#f3e2c8"/><circle cx="7" cy="-3" r="1.8" fill="#f3e2c8"/>', x, y, s, r)

def jar(x, base, n=26):
    out = shadow(x, base + 4, 60, 10, .2)
    out += f'<rect x="{x-50}" y="{base-140}" width="100" height="140" rx="20" fill="#e6f3fa" opacity=".75"/>'
    out += ''.join(bean(x - 34 + (i*17) % 70, base - 16 - (i // 5) * 16, (i*37) % 180, .9) for i in range(n))
    out += f'<rect x="{x-50}" y="{base-140}" width="100" height="140" rx="20" fill="none" stroke="#9fc4d8" stroke-width="4"/>'
    out += f'<rect x="{x-44}" y="{base-162}" width="88" height="26" rx="8" fill="{F("#d7263d", "vert")}"/>'
    out += f'<rect x="{x-32}" y="{base-96}" width="64" height="36" rx="5" fill="#fffaf0"/><text x="{x}" y="{base-73}" text-anchor="middle" font-family="{FONT}" font-size="14" font-weight="bold" fill="#7a4a2a">BEANS</text>'
    return out

def dry_pod(x, y, r=0, s=1):
    return g('<path d="M-60 4 Q -40 -20 0 -16 Q 40 -14 62 -2 Q 40 16 0 14 Q -40 14 -60 4 Z" fill="%s"/>' % F('#b99363')
             + '<path d="M-50 2 Q 0 -6 54 0" stroke="#8d6a3e" stroke-width="3" fill="none"/>'
             + ''.join(f'<ellipse cx="{dx}" cy="0" rx="10" ry="7" fill="#9b7a4e" opacity=".55"/>' for dx in (-30, -8, 14, 36))
             + '<path d="M62 -2 q 14 -4 18 -16" stroke="#8d6a3e" stroke-width="4" fill="none" stroke-linecap="round"/>', x, y, s, r)

def sprout(x, base, h=40):
    return (f'<path d="M{x} {base} V {base-h}" stroke="#3f8a2c" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M{x} {base-h+6} Q {x-30} {base-h-14} {x-36} {base-h+10} Q {x-14} {base-h+16} {x} {base-h+6} Z" fill="{F("#6abf4b")}"/>'
            f'<path d="M{x} {base-h+6} Q {x+30} {base-h-14} {x+36} {base-h+10} Q {x+14} {base-h+16} {x} {base-h+6} Z" fill="{F("#6abf4b")}"/>')

def watering_can(x, y, s=1):
    return g(f'<rect x="-46" y="-40" width="92" height="70" rx="14" fill="{F("#3d86c6", "cyl")}"/><path d="M46 -14 L 100 -50" stroke="#3d86c6" stroke-width="12" stroke-linecap="round"/>'
             f'<ellipse cx="104" cy="-54" rx="14" ry="8" fill="#2a5f90"/><path d="M-30 -40 Q 0 -86 30 -40" stroke="#2a5f90" stroke-width="9" fill="none"/>'
             + ''.join(f'<path d="M{112+i*8} {-44+i*4} q 6 20 2 40" stroke="#8fcbef" stroke-width="4" fill="none" stroke-linecap="round"/>' for i in range(3)), x, y, s)

def label(x, y, w, h, text, c='#fffaf0', size=24):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{F(c, "vert")}" stroke="#8d5f30" stroke-width="4"/>'
            f'<text x="{x+w/2}" y="{y+h/2+size*0.36}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="#7a4a2a">{text}</text>')

# 1. Lucy and Grandpa look out at the snowy garden
s = Scene()
s.add(room())
s.add(snowy_garden_window(470, 70, 660, 440))
s.add(f'<rect x="440" y="512" width="720" height="16" rx="6" fill="{F("#ffffff", "vert")}"/>')
s.add(f'<g transform="translate(1040,512)"><path d="M-30 0 L -24 -40 H 24 L 30 0 Z" fill="{F("#c0674a", "cyl")}"/><path d="M0 -40 V -80" stroke="#3f8a2c" stroke-width="5"/><ellipse cx="-14" cy="-70" rx="16" ry="8" fill="{F("#6abf4b")}"/><ellipse cx="14" cy="-82" rx="16" ry="8" fill="{F("#6abf4b")}"/></g>')
s.add(grown_up(260, 700, 1.0, **GRANDPA))
s.add(kid(470, 720, .95, **LUCY))
s.save(SLUG, 'girl-and-grandpa-looking-at-snowy-winter-garden-from-window', 'Lucy in a pink shirt and Grandpa in a green sweater standing by a big window that shows a snowy garden with a fence, garden beds under snow and bare bean poles')

# 2. Grandpa's secret: a tin box of saved bean seeds, a jar of speckled beans and one dry pod that rattles
s = Scene()
s.add(room('#f3e3c8'))
s.add(window(860, 80, 260, 220, '#ffffff', '#c9dcec'), f'<rect x="874" y="250" width="232" height="36" fill="#ffffff"/>')
s.add(''.join(f'<circle cx="{892 + (i*97) % 210}" cy="{104 + (i*61) % 136}" r="4" fill="#fff"/>' for i in range(12)))
s.add(grown_up(190, 720, 1.0, **GRANDPA))
s.add(kid(820, 720, .95, arm_up=True, **LUCY))
s.add(dry_pod(898, 466, -30, 1.0))
s.add(f'<text x="900" y="380" font-family="{FONT}" font-size="34" font-weight="bold" fill="#e8742c" transform="rotate(-8 900 380)">rattle, rattle!</text>')
s.add(table(100, 560, 1000, '#9a6a3e', '#caa274'))
s.add(tin_box(300, 448, 240))
s.add(jar(640, 552))
s.add(''.join(bean(x, 548, r) for x, r in ((570, 10), (596, -20), (712, 30), (736, -10))))
s.add(label(930, 514, 150, 40, 'Lucy, 2026', '#fff6d6', 20))
s.save(SLUG, 'grandpa-showing-girl-tin-box-of-saved-bean-seeds', 'Grandpa at the kitchen table with an open blue tin box of labeled seed packets and a jar of speckled beans while Lucy shakes a dry brown bean pod')

# 3. Spring: Lucy and Grandpa plant the family beans together
s = Scene(sky='#bfe3f5')
s.add(sun(1080, 110, 50), cloud(160, 120, 1), cloud(620, 80, .8))
s.add(f'<rect x="0" y="330" width="1200" height="40" fill="#a8773f"/>' + ''.join(f'<rect x="{xx}" y="290" width="18" height="110" rx="4" fill="#a8773f"/><path d="M{xx} 290 l 9 -14 l 9 14 Z" fill="#a8773f"/>' for xx in range(20, 1200, 60)))
s.add(ground('#8fc865', 470))
s.add(f'<rect x="120" y="560" width="960" height="70" rx="12" fill="{F("#7a5033", "vert")}"/><rect x="140" y="560" width="920" height="22" rx="10" fill="#5e3b22"/>')
for dx in (-70, -24, 24, 70):
    s.add(f'<path d="M{600+dx} 566 L 600 300" stroke="#8d5f30" stroke-width="8" stroke-linecap="round"/>')
s.add(f'<path d="M560 420 H 640" stroke="#8d5f30" stroke-width="6" stroke-linecap="round"/>')
s.add(sprout(220, 566, 30), sprout(310, 566, 46), sprout(860, 566, 38), sprout(960, 566, 52))
s.add(grown_up(440, 740, .95, **GRANDPA))
s.add(watering_can(520, 610, .8))
s.add(kid(790, 740, .95, arm_up=True, **LUCY))
s.add(bean(856, 494, 20, 1.3))
s.add(f'<path d="M185 696 V 770" stroke="#8d5f30" stroke-width="10"/>')
s.add(label(40, 640, 290, 56, "Grandma Rose's Beans", '#fff6d6', 24))
s.add(''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="{c}"/>' for x, y, c in ((1000, 690, '#f2b134'), (1060, 720, '#e85d75'), (1120, 680, '#ffffff'), (80, 720, '#f2b134'))))
s.save(SLUG, 'girl-and-grandpa-planting-family-bean-seeds-in-spring-garden', 'Lucy holding up a speckled bean seed and Grandpa with a blue watering can beside a garden bed with bean poles, tiny green sprouts and a sign that says Grandma Rose\'s Beans')
print('ok')
