import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-christmas-giving-box'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
NOAH = dict(skin='#c68e63', hair='#2e1c12', shirt='#2e7d32', pants='#3d5a80', shoes='#5b3a29', pony=False)
MOM = dict(skin='#c68e63', hair='#2e1c12', top='#d7263d', skirt='#3d3d5c', glasses=False, bun=True)
BROOKS = dict(skin='#e7b48c', hair='#8a8580', top='#1e88e5', skirt='#3d4f6b', glasses=True, bun=False)
BOX = '#c9935a'

def txt(x, y, t, size=30, c='#3a2a20', r=0, anchor='middle', stroke=True):
    st = ' stroke="#fff" stroke-width="5" paint-order="stroke"' if stroke else ''
    return f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" text-anchor="{anchor}"{st} transform="rotate({r} {x} {y})">{t}</text>'

def star(x, y, r=20, c='#ffd34d'):
    pts = ' '.join(f'{x + (r if i % 2 == 0 else r*0.45)*math.cos(math.radians(-90 + i*36)):.1f},{y + (r if i % 2 == 0 else r*0.45)*math.sin(math.radians(-90 + i*36)):.1f}' for i in range(10))
    return f'<polygon points="{pts}" fill="{F(c)}"/>'

def mini_tree(x, y, s=1):
    return g(f'<path d="M-20 10 L 0 -24 L 20 10 Z" fill="#2e7d32"/><rect x="-4" y="10" width="8" height="8" fill="#8d5a2b"/>', x, y, s)

def giving_box(x, base, w=300, h=200, open_top=True):
    """The decorated cardboard giving box (front face plus open flaps)."""
    out = shadow(x, base + 4, w * 0.6, 18, .22)
    if open_top:
        out += (f'<path d="M{x-w/2} {base-h} L {x-w/2-50} {base-h-46} L {x-20} {base-h-46} L {x} {base-h} Z" fill="{F(_mix(BOX, -.12), "vert")}"/>'
                f'<path d="M{x+w/2} {base-h} L {x+w/2+50} {base-h-46} L {x+20} {base-h-46} L {x} {base-h} Z" fill="{F(_mix(BOX, -.06), "vert")}"/>')
    out += f'<rect x="{x-w/2}" y="{base-h}" width="{w}" height="{h}" rx="6" fill="{F(BOX, "cyl")}"/>'
    out += txt(x, base - h + 58, 'GIVING BOX', 34, '#d7263d')
    out += star(x - w/2 + 40, base - h + 110, 20) + star(x + w/2 - 40, base - h + 110, 20, '#ffffff')
    out += mini_tree(x - 60, base - 70, 1.3) + mini_tree(x + 60, base - 70, 1.3) + star(x, base - 72, 16, '#d7263d')
    return out

def can(x, base, c='#d7263d', label='#fff'):
    return (f'<rect x="{x-24}" y="{base-64}" width="48" height="64" rx="6" fill="{F("#b0bec5", "cyl")}"/>'
            f'<rect x="{x-24}" y="{base-52}" width="48" height="38" fill="{F(c, "cyl")}"/><rect x="{x-14}" y="{base-40}" width="28" height="12" rx="3" fill="{label}"/>')

def knit_hat(x, y, s=1, c='#1e88e5'):
    return g(f'<path d="M-40 0 C -40 -56 40 -56 40 0 Z" fill="{F(c)}"/><rect x="-44" y="-8" width="88" height="18" rx="9" fill="{F(_mix(c, -.15), "vert")}"/><circle cx="0" cy="-50" r="13" fill="{F("#ffffff")}"/>', x, y, s)

def mitten(x, y, s=1, c='#1e88e5', r=0):
    return g(f'<path d="M-14 16 V -6 Q -14 -24 2 -24 Q 16 -24 16 -6 V 16 Z" fill="{F(c)}"/><ellipse cx="-16" cy="0" rx="7" ry="11" fill="{F(c)}" transform="rotate(-25 -16 0)"/>'
             f'<rect x="-16" y="12" width="34" height="10" rx="4" fill="#ffffff"/>', x, y, s, r)

def truck(x, y, s=1, c='#d7263d'):
    """A toy truck, local origin at the bottom middle."""
    return g(f'<rect x="-60" y="-50" width="80" height="34" rx="6" fill="{F(c, "vert")}"/><path d="M20 -16 V -56 H 46 L 62 -34 V -16 Z" fill="{F(c, "vert")}"/>'
             f'<path d="M26 -50 H 44 L 54 -36 H 26 Z" fill="#cfe9f7"/><circle cx="-36" cy="-12" r="13" fill="{F("#3a2a20")}"/><circle cx="36" cy="-12" r="13" fill="{F("#3a2a20")}"/>'
             f'<circle cx="-36" cy="-12" r="5" fill="#b0bec5"/><circle cx="36" cy="-12" r="5" fill="#b0bec5"/>', x, y, s)

def piggy(x, y, s=1):
    return g(f'<ellipse cx="0" cy="0" rx="46" ry="34" fill="{F("#f4a6b8")}"/><circle cx="40" cy="-6" r="16" fill="{F("#f4a6b8")}"/><ellipse cx="54" cy="-4" rx="7" ry="9" fill="#e48aa0"/>'
             f'<path d="M24 -30 L 32 -46 L 40 -28 Z" fill="#e48aa0"/><circle cx="40" cy="-12" r="3.5" fill="{INK}"/><rect x="-14" y="-36" width="24" height="5" rx="2" fill="{INK}"/>'
             f'<rect x="-30" y="26" width="12" height="16" rx="4" fill="#e48aa0"/><rect x="18" y="26" width="12" height="16" rx="4" fill="#e48aa0"/>', x, y, s)

def xtree(x, base, s=1):
    lights = ''.join(f'<circle cx="{lx}" cy="{ly}" r="9" fill="{F(c)}"/>' for lx, ly, c in ((-40, -90, '#d7263d'), (30, -120, '#ffd34d'), (-20, -170, '#4fc3f7'), (44, -60, '#ba68c8'), (-60, -40, '#ffd34d'), (10, -220, '#d7263d'), (0, -40, '#4fc3f7')))
    inner = (shadow(0, 0, 90) + f'<rect x="-14" y="-30" width="28" height="30" fill="{F("#8d5a2b", "cyl")}"/>'
             f'<path d="M-100 -20 L 0 -150 L 100 -20 Z" fill="{F("#2e7d32")}"/><path d="M-80 -110 L 0 -230 L 80 -110 Z" fill="{F("#388e3c")}"/><path d="M-56 -190 L 0 -290 L 56 -190 Z" fill="{F("#43a047")}"/>'
             + lights + star(0, -298, 30))
    return g(inner, x, base, s)

def gift(x, base, w=70, h=56, c='#1e88e5', rib='#ffd34d'):
    return (f'<rect x="{x-w/2}" y="{base-h}" width="{w}" height="{h}" rx="5" fill="{F(c, "cyl")}"/><rect x="{x-6}" y="{base-h}" width="12" height="{h}" fill="{rib}"/>'
            f'<ellipse cx="{x-12}" cy="{base-h-6}" rx="13" ry="7" fill="{rib}" transform="rotate(-20 {x-12} {base-h-6})"/><ellipse cx="{x+12}" cy="{base-h-6}" rx="13" ry="7" fill="{rib}" transform="rotate(20 {x+12} {base-h-6})"/>')

def room(wall='#fdebd3', floor='#b98a5c'):
    return (f'<rect x="0" y="0" width="1200" height="800" fill="{F(wall, "vert")}"/>'
            + ''.join(f'<rect x="{x}" y="0" width="50" height="610" fill="{_mix(wall, -.04)}"/>' for x in (50, 250, 450, 650, 850, 1050))
            + f'<rect x="0" y="610" width="1200" height="190" fill="{F(floor, "vert")}"/><rect x="0" y="604" width="1200" height="12" fill="{_mix(floor, -.2)}"/>')

# 1. Noah decorates the giving box while Mom holds the list of three things
s = Scene()
s.add(room())
s.add(window(860, 90, 260, 220, '#ffffff', '#c9dcec'), ''.join(f'<circle cx="{880 + (i*53) % 220}" cy="{110 + (i*37) % 170}" r="4" fill="#fff"/>' for i in range(14)))
s.add(xtree(1070, 700, 1.0), gift(990, 712, 76, 56, '#d7263d'), gift(1150, 716, 66, 48, '#8e6bbf', '#ffffff'))
s.add(grown_up(160, 720, 1.0, **MOM))
# the list Mom holds in her hand
s.add(f'<rect x="200" y="440" width="230" height="150" rx="8" fill="#ffffff" stroke="#c9b9a6" stroke-width="3" transform="rotate(-4 315 515)"/>'
      + txt(316, 485, 'Something to Eat', 21, '#2e7d32', -4, stroke=False) + txt(318, 525, 'Something Warm', 21, '#1e88e5', -4, stroke=False) + txt(320, 565, 'Something to Play', 21, '#d7263d', -4, stroke=False)
      + f'<circle cx="226" cy="574" r="14" fill="{F(MOM["skin"])}"/>')
s.add(giving_box(610, 740, 320, 210))
s.add(kid(840, 740, 1.0, arm_up=True, holding='<rect x="62" y="-300" width="12" height="60" rx="4" fill="#d7263d" transform="rotate(-20 68 -270)"/>', **NOAH))
s.add(''.join(f'<rect x="{x}" y="750" width="14" height="56" rx="5" fill="{c}" transform="rotate(70 {x} 750)"/>' for x, c in ((470, '#2e7d32'), (500, '#ffd34d'))))
s.save(SLUG, 'boy-and-mom-decorating-christmas-giving-box',
       'Noah in a green sweater decorates a big cardboard Giving Box with red markers while Mom holds a list that says Something to Eat, Something Warm and Something to Play, next to the Christmas tree')

# 2. The hard choice: Noah hugs his red truck and thinks of buying a new yellow one with his piggy bank coins
s = Scene()
s.add(room('#e8f1f8', '#c79a6a'))
# toy shelf
s.add(f'<rect x="80" y="180" width="380" height="430" rx="10" fill="{F("#b97a45", "cyl")}"/>' + ''.join(f'<rect x="96" y="{y}" width="348" height="14" fill="{_mix("#b97a45", -.25)}"/>' for y in (310, 450)))
s.add(f'<rect x="96" y="196" width="348" height="114" fill="#f6e3c8"/><rect x="96" y="324" width="348" height="126" fill="#f6e3c8"/><rect x="96" y="464" width="348" height="130" fill="#f6e3c8"/>')
s.add(piggy(170, 276, 1.0))
s.add(f'<circle cx="250" cy="300" r="9" fill="{F("#ffd34d")}"/><circle cx="270" cy="302" r="9" fill="{F("#ffd34d")}"/><circle cx="260" cy="288" r="9" fill="{F("#ffd34d")}"/>')
s.add(g(f'<ellipse cx="0" cy="0" rx="50" ry="30" fill="{F("#7cb342")}"/><circle cx="44" cy="-30" r="20" fill="{F("#7cb342")}"/><rect x="34" y="-34" width="10" height="30" fill="#7cb342"/>'
        f'<rect x="-34" y="20" width="14" height="22" rx="5" fill="#689f38"/><rect x="20" y="20" width="14" height="22" rx="5" fill="#689f38"/><path d="M-50 -6 L -76 6 L -48 10 Z" fill="#7cb342"/><circle cx="50" cy="-34" r="3.5" fill="{INK}"/>', 360, 400))
s.add(''.join(f'<rect x="{110 + i*36}" y="{480 - (i % 2)*8}" width="28" height="{106 + (i % 2)*8}" rx="3" fill="{F(c, "cyl")}"/>' for i, c in enumerate(('#d7263d', '#1e88e5', '#ffd34d', '#8e6bbf', '#2e7d32', '#e8742c'))))
s.add(f'<rect x="330" y="540" width="100" height="54" rx="6" fill="{F("#4fc3f7", "cyl")}"/><circle cx="380" cy="528" r="14" fill="{F("#f06292")}"/>')
# Noah holding his red truck close
s.add(kid(620, 740, 1.05, **NOAH))
s.add(truck(640, 640, 1.15))
# thought bubble with the new yellow truck
s.add(f'<circle cx="720" cy="390" r="12" fill="#ffffff"/><circle cx="760" cy="350" r="18" fill="#ffffff"/>'
      f'<ellipse cx="930" cy="230" rx="210" ry="140" fill="{F("#ffffff")}"/>' + truck(900, 260, 1.6, '#f2b134'))
s.add(txt(930, 150, 'A new one, just for them!', 28, '#2e7d32', -3))
s.add(f'<circle cx="1020" cy="300" r="14" fill="{F("#ffd34d")}"/><circle cx="1050" cy="296" r="14" fill="{F("#ffd34d")}"/><circle cx="1036" cy="276" r="14" fill="{F("#ffd34d")}"/>')
s.save(SLUG, 'boy-holding-favorite-toy-truck-thinking-of-new-gift',
       'Noah holds his favorite red toy truck by his toy shelf and piggy bank and thinks about using his saved coins to buy a new yellow truck for another child')

# 3. Giving day at the community center: Noah hands the box to Mr. Brooks
s = Scene(bg='#fff4e0')
s.add(f'<rect x="0" y="610" width="1200" height="190" fill="{F("#d8c3a5", "vert")}"/><rect x="0" y="604" width="1200" height="12" fill="#b9a283"/>')
s.add(txt(600, 70, 'Community Center', 40, '#3d5a80'))
# food shelf
s.add(f'<rect x="60" y="200" width="300" height="410" rx="8" fill="{F("#90a4ae", "cyl")}"/>' + ''.join(f'<rect x="72" y="{y}" width="276" height="12" fill="#607d8b"/>' for y in (330, 470)))
s.add(f'<rect x="72" y="212" width="276" height="118" fill="#eef3f5"/><rect x="72" y="342" width="276" height="128" fill="#eef3f5"/><rect x="72" y="482" width="276" height="116" fill="#eef3f5"/>')
s.add(''.join(can(110 + i*58, 330, c) for i, c in enumerate(('#d7263d', '#2e7d32', '#e8742c', '#1e88e5', '#d7263d'))))
s.add(''.join(can(110 + i*58, 470, c) for i, c in enumerate(('#8e6bbf', '#ffd34d', '#2e7d32', '#d7263d', '#e8742c'))))
s.add(txt(210, 190, 'Food Pantry', 30, '#2e7d32'))
# coat basket
s.add(f'<path d="M370 520 H 500 L 486 610 H 384 Z" fill="{F("#c98b4b", "cyl")}"/>' + knit_hat(410, 520, .7, '#e8742c') + mitten(460, 508, 1.0, '#8e6bbf', 20))
s.add(txt(435, 480, 'Coats', 26, '#1e88e5'))
s.add(xtree(1110, 600, .85), gift(1050, 618, 60, 46, '#1e88e5'), gift(1115, 624, 54, 40, '#d7263d', '#ffffff'), gift(1170, 616, 50, 44, '#2e7d32'))
s.add(txt(1110, 300, 'Toy Drive', 30, '#d7263d'))
s.add(grown_up(570, 730, .85, **MOM))
s.add(kid(700, 750, 1.0, arm_up=False, **NOAH))
s.add(truck(800, 636, .75, '#f2b134'), knit_hat(860, 640, .55, '#1e88e5'), can(760, 640, '#2e7d32'))
s.add(g(giving_box(0, 0, 320, 210, open_top=False), 820, 750, .55))
s.add(grown_up(970, 740, .95, **BROOKS))
s.save(SLUG, 'boy-giving-donation-box-at-community-center-toy-drive',
       'Noah hands his Giving Box with cans, a blue hat and a new yellow truck to Mr. Brooks at the community center, beside the food pantry shelf, the coat basket and the toy drive tree')
print('ok')
