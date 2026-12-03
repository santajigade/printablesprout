import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import sitter, bear
SLUG = 'mia-and-the-messy-room'
MIA = dict(skin='#e9b98f', hair='#5a3420', shirt='#8e6bbf', pants='#2a9d8f', shoes='#f28bb4', pony=True)
MOM = dict(skin='#e3a77e', hair='#5a3420', top='#f2b134', skirt='#3d5a80', glasses=False, bun=True)
BUNNY, BIN = '#a9a9b3', '#3d8fd6'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
COLORS = ('#d7263d', '#f2b134', '#43a047', '#3d6fb8', '#f28bb4', '#e8742c')

def room(floor_y=600, wall='#fde8ef'):
    out = f'<rect x="0" y="0" width="1200" height="{floor_y}" fill="{F(wall, "vert")}"/>'
    out += ''.join(f'<circle cx="{xx}" cy="{yy}" r="5" fill="#f6c7d6"/>' for xx in range(40, 1200, 80) for yy in range(40, floor_y - 40, 80))
    out += f'<rect x="0" y="{floor_y}" width="1200" height="{800-floor_y}" fill="{F("#d9a76b", "vert")}"/>' + ''.join(f'<path d="M0 {yy} H 1200" stroke="#c48f55" stroke-width="3"/>' for yy in range(floor_y + 50, 800, 60))
    out += f'<rect x="0" y="{floor_y-16}" width="1200" height="18" fill="#ffffff"/>'
    return out

def rug(x, y, rx=330, ry=80):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{F("#b9e1d6")}"/><ellipse cx="{x}" cy="{y}" rx="{rx-30}" ry="{ry-20}" fill="none" stroke="#ffffff" stroke-width="6" stroke-dasharray="18 12"/>'

def block(x, y, sz=46, c='#d7263d', letter='A', r=0):
    return g(f'<rect x="{-sz/2}" y="{-sz}" width="{sz}" height="{sz}" rx="6" fill="{F(c)}"/><rect x="{-sz/2+6}" y="{-sz+6}" width="{sz-12}" height="{sz-12}" rx="4" fill="none" stroke="#ffffff" stroke-width="3" opacity=".7"/>'
             f'<text x="0" y="{-sz*0.28:.0f}" text-anchor="middle" font-family="{FONT}" font-size="{sz*0.55:.0f}" font-weight="bold" fill="#ffffff">{letter}</text>', x, y, 1, r)

def book(x, y, w=70, h=50, c='#3d6fb8', r=0):
    return g(f'<rect x="{-w/2}" y="{-h}" width="{w}" height="{h}" rx="5" fill="{F(c, "vert")}"/><rect x="{-w/2}" y="{-h*0.28:.0f}" width="{w}" height="{h*0.28:.0f}" fill="#ffffff" opacity=".85"/><rect x="{-w/2}" y="{-h}" width="10" height="{h}" fill="{_mix(c, -.25)}"/>', x, y, 1, r)

def sock(x, y, c='#f28bb4', r=0):
    return g(f'<path d="M-12 -60 H 12 V -20 Q 12 0 34 0 Q 46 0 46 10 Q 46 18 30 18 H -2 Q -12 18 -12 4 Z" fill="{F(c)}"/><rect x="-12" y="-60" width="24" height="12" fill="#ffffff"/>', x, y, 1, r)

def shirt(x, y, c='#43a047', r=0):
    return g(f'<path d="M-40 -60 L -14 -70 Q 0 -60 14 -70 L 40 -60 L 56 -36 L 34 -28 L 32 0 H -32 L -34 -28 L -56 -36 Z" fill="{F(c)}"/>', x, y, 1, r)

def duck(x, y, s=1):
    return g(f'<ellipse cx="0" cy="-30" rx="44" ry="30" fill="{F("#ffd34d")}"/><circle cx="28" cy="-70" r="26" fill="{F("#ffd34d")}"/>'
             f'<path d="M50 -70 L 74 -64 L 50 -58 Z" fill="#e8742c"/><circle cx="34" cy="-76" r="4.5" fill="{INK}"/><path d="M-44 -38 L -60 -50 L -40 -24 Z" fill="#ffd34d"/>', x, y, s)

def puppy(x, y, s=1):
    return g(sitter(0, 0, 1, '#e3c08f', '#fff3e6', ears='small', tail=True) +
             ''.join(f'<ellipse cx="{sx*48}" cy="-218" rx="16" ry="34" fill="{F("#9a6b3e")}" transform="rotate({-sx*20} {sx*48} -218)"/>' for sx in (-1, 1)), x, y, s)

def bunny(x, y, s=1):
    """Button: a soft gray bunny with one floppy ear."""
    body = sitter(0, 0, 1, BUNNY, '#ecebf0', ears='none', tail=False)
    ears = (f'<ellipse cx="-24" cy="-300" rx="15" ry="50" fill="{F(BUNNY)}" transform="rotate(-8 -24 -260)"/><ellipse cx="-24" cy="-298" rx="7" ry="36" fill="#f2a7a7" transform="rotate(-8 -24 -260)"/>'
            f'<ellipse cx="56" cy="-232" rx="15" ry="46" fill="{F(BUNNY)}" transform="rotate(-62 30 -248)"/><ellipse cx="56" cy="-232" rx="7" ry="32" fill="#f2a7a7" transform="rotate(-62 30 -248)"/>')
    return g(ears + body, x, y, s)

def bed(x, y, w=380, blanket='#f59ac0', tidy=True):
    out = (shadow(x + w / 2, y + 4, w * 0.55, 16, .2) +
           f'<rect x="{x}" y="{y-250}" width="34" height="250" rx="10" fill="{F("#b97a45", "cyl")}"/><rect x="{x+w-24}" y="{y-150}" width="24" height="150" rx="8" fill="{F("#b97a45", "cyl")}"/>'
           f'<rect x="{x+20}" y="{y-120}" width="{w-30}" height="70" rx="14" fill="{F("#ffffff", "vert")}"/>'
           f'<rect x="{x+40}" y="{y-150}" width="110" height="44" rx="20" fill="{F("#ffffff")}"/>')
    if tidy:
        out += f'<rect x="{x+150}" y="{y-128}" width="{w-140}" height="80" rx="16" fill="{F(blanket, "vert")}"/>'
    out += f'<rect x="{x+24}" y="{y-54}" width="{w-34}" height="20" rx="6" fill="{F("#b97a45", "vert")}"/>'
    return out

def shelf(x, y, books=True):
    out = (f'<rect x="{x}" y="{y-300}" width="200" height="300" rx="8" fill="{F("#c98b4b", "vert")}"/>'
           + ''.join(f'<rect x="{x+12}" y="{yy}" width="176" height="80" fill="{F("#a8713f", "vert")}"/>' for yy in (y - 288, y - 196, y - 104)))
    if books:
        bx = x + 18
        for i, (w, h) in enumerate(((22, 74), (18, 66), (26, 78), (20, 70), (24, 74), (18, 60), (22, 70))):
            out += f'<rect x="{bx}" y="{y-196+80-h}" width="{w}" height="{h}" rx="3" fill="{F(COLORS[i % 6], "cyl")}"/>'; bx += w + 3
        bx = x + 18
        for i, (w, h) in enumerate(((20, 70), (24, 78), (18, 62), (22, 72), (26, 76))):
            out += f'<rect x="{bx}" y="{y-104+80-h}" width="{w}" height="{h}" rx="3" fill="{F(COLORS[(i+3) % 6], "cyl")}"/>'; bx += w + 3
    return out

def bin_(x, base, full=False):
    top = ''
    if full:
        top = ''.join(block(x + dx, base - 118 + dy, 40, COLORS[i % 6], 'ABCDEF'[i], r) for i, (dx, dy, r) in enumerate(((-50, 0, -8), (-6, -6, 6), (40, 2, -4), (-28, -34, 12), (18, -32, -10))))
    return (shadow(x, base, 90, 14, .2) + top +
            f'<path d="M-82 -130 H 82 L 70 0 H -70 Z" fill="{F(BIN, "cyl")}" transform="translate({x},{base})"/>'
            f'<rect x="{x-88}" y="{base-140}" width="176" height="18" rx="8" fill="{F(_mix(BIN, -.15), "vert")}"/>')

def hamper(x, base, peek=True):
    p = sock(x - 20, base - 140, '#f28bb4', -20) + shirt(x + 30, base - 124, '#43a047', 12) if peek else ''
    weave = ''.join(f'<path d="M{x-60} {yy} H {x+60}" stroke="#a8713f" stroke-width="3"/>' for yy in range(base - 120, base, 22))
    return (shadow(x, base, 76, 12, .2) + p + f'<path d="M{x-66} {base-140} H {x+66} L {x+56} {base} H {x-56} Z" fill="{F("#e0b071", "cyl")}"/>' + weave
            + f'<rect x="{x-72}" y="{base-148}" width="144" height="16" rx="8" fill="{F("#c98b4b", "vert")}"/>')

def window_(x, y):
    return window(x, y, 240, 200, '#ffffff', '#bfe3f5') + f'<circle cx="{x+60}" cy="{y+60}" r="22" fill="{F("#ffd34d")}"/>' + cloud(x + 130, y + 120, .45)

def note(x, y, s=1, c='#8e6bbf'):
    return g(f'<ellipse cx="0" cy="0" rx="12" ry="9" fill="{c}" transform="rotate(-20)"/><path d="M10 -3 V -46 Q 24 -40 26 -26" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round"/>', x, y, s)

def heart(x, y, s=1, c='#f28bb4'):
    return g(f'<path d="M0 12 C -30 -8 -22 -34 0 -20 C 22 -34 30 -8 0 12 Z" fill="{F(c)}"/>', x, y, s)

def mia(x, base, s=1, arm_up=False, holding=''):
    return kid(x, base, s, arm_up=arm_up, holding=holding, **MIA)

# 1. The messy room: Mia looks for Button
s = Scene(sky='#fde8ef', bg='#fde8ef')
s.add(room())
s.add(window_(480, 90))
s.add(shelf(80, 600, books=False))
s.add(bed(800, 640, 390, tidy=False))
s.add(rug(560, 690))
s.add(f'<path d="M840 600 Q 900 470 1000 480 Q 1110 470 1150 600 Z" fill="{F("#f59ac0", "vert")}"/>')
s.add(bear(930, 520, .32, '#8d5a2b', '#d9b48a'), duck(1040, 520, .7), puppy(1110, 540, .32))
s.add(f'<path d="M880 560 Q 960 500 1060 540 Q 1120 560 1140 600 L 880 610 Z" fill="{F("#7fc8a9", "vert")}"/><path d="M890 590 Q 1000 560 1130 596" stroke="#ffffff" stroke-width="5" fill="none" stroke-dasharray="14 10"/>')
s.add(f'<ellipse cx="1012" cy="600" rx="12" ry="30" fill="{F(BUNNY)}" transform="rotate(64 1012 600)"/><ellipse cx="1012" cy="600" rx="5" ry="20" fill="#f2a7a7" transform="rotate(64 1012 600)"/>')
for i, (bx, by, r) in enumerate(((330, 720, -10), (390, 760, 14), (460, 700, 6), (700, 740, -18), (760, 700, 22), (640, 780, 0), (250, 680, 8))):
    s.add(block(bx, by, 46, COLORS[i % 6], 'ABCDEFG'[i], r))
s.add(book(170, 760, 80, 26, '#d7263d', -6), book(240, 780, 70, 24, '#43a047', 10), book(130, 690, 74, 22, '#f2b134', 20), book(820, 780, 76, 24, '#3d6fb8', -12))
s.add(sock(420, 620, '#f28bb4', -30), shirt(220, 620, '#43a047', -12), sock(980, 760, '#3d6fb8', 40), shirt(760, 630, '#f2b134', 18))
s.add(mia(560, 700, 1.05, arm_up=True))
s.add(f'<text x="680" y="250" font-family="{FONT}" font-size="80" font-weight="bold" fill="#8e6bbf">?</text><text x="420" y="300" font-family="{FONT}" font-size="60" font-weight="bold" fill="#8e6bbf">?</text>')
s.save(SLUG, 'girl-looking-for-lost-bunny-in-messy-bedroom-full-of-toys',
       'Mia in a purple shirt standing in her messy bedroom with blocks, books, clothes and stuffed animals all over the floor')

# 2. Round one: Mia and Mom sing and drop the blocks into the blue bin
s = Scene(sky='#fde8ef', bg='#fde8ef')
s.add(room())
s.add(window_(860, 90))
s.add(shelf(60, 600, books=False))
s.add(rug(600, 700, 420, 80))
s.add(bin_(600, 730, full=True))
s.add(block(600, 520, 44, '#43a047', 'M', 14), f'<path d="M600 440 v 24 M586 446 l 6 14 M614 446 l -6 14" stroke="#b9a27e" stroke-width="4" stroke-linecap="round"/>')
s.add(grown_up(340, 760, 1.0, **MOM), block(276, 640, 40, '#f2b134', 'B', -6))
s.add(mia(820, 740, 1.0, holding=block(-54, -100, 40, '#d7263d', 'A', 10)))
for i, (bx, by, r) in enumerate(((990, 770, -8), (1060, 740, 16), (1120, 780, 4))):
    s.add(block(bx, by, 44, COLORS[(i + 3) % 6], 'XYZ'[i], r))
s.add(note(380, 200, 1.1), note(520, 140, 1.0, '#d7263d'), note(700, 200, .9, '#43a047'), note(820, 140, 1.0, '#3d6fb8'), note(260, 290, .8, '#e8742c'))
s.save(SLUG, 'girl-and-mom-singing-while-putting-blocks-in-blue-bin',
       'Mia and Mom standing on the rug on each side of a blue bin, singing and dropping colorful blocks into it while music notes float above them')

# 3. Tidy room: Mia hugs Button
s = Scene(sky='#fde8ef', bg='#fde8ef')
s.add(room())
s.add(window_(470, 90))
s.add(shelf(70, 600, books=True))
s.add(f'<rect x="82" y="312" width="176" height="80" fill="none"/>')
s.add(bed(800, 640, 390, tidy=True))
s.add(bear(960, 520, .3, '#8d5a2b', '#d9b48a'), duck(1060, 520, .62), puppy(1130, 526, .3))
s.add(rug(560, 700))
s.add(bin_(360, 740, full=True), hamper(1000, 780, peek=True))
hug = bunny(0, -96, .42) + f'<path d="M-50 -120 Q -10 -150 30 -136" stroke="{_mix(MIA["skin"], -.12)}" stroke-width="20" fill="none" stroke-linecap="round"/><circle cx="34" cy="-136" r="13" fill="{F(MIA["skin"])}"/>'
s.add(mia(640, 720, 1.1, holding=hug))
s.add(heart(420, 330, 1.3), heart(790, 250, 1.0, '#d7263d'), heart(840, 350, .8, '#8e6bbf'))
s.save(SLUG, 'girl-hugging-found-gray-bunny-in-tidy-bedroom',
       'Mia smiling and hugging her gray bunny Button in her tidy bedroom, with blocks in the bin, books on the shelf and stuffed animals lined up on the bed')
print('ok')
