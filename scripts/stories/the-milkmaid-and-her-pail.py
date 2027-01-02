import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _eyes, _cheeks, _shine; from animals import bush
SLUG = 'the-milkmaid-and-her-pail'
SKIN, HAIR, DRESS, APRON, SHOE = '#f1c29b', '#c4622d', '#4f8fd6', '#fffdf6', '#6d4c41'
PAIL, MILK = '#aab8c2', '#fffdf6'
MOM = dict(skin='#e7b48c', hair='#8a4a24', top='#7cb342', skirt='#5b6f3a', glasses=False, bun=True)
SKY, GRASS, ROAD = '#bfe6f7', '#9ccf6e', '#e9cf9b'

def pail(x, y, s=1, r=0, full=True):
    """A metal milk pail; (x, y) = middle of its bottom."""
    inner = (f'<path d="M-46 -70 L 46 -70 L 37 0 L -37 0 Z" fill="{F(PAIL, "cyl")}"/>'
             f'<path d="M-46 -52 H 46 M-42 -20 H 42" stroke="{_mix(PAIL, -.25)}" stroke-width="4"/>'
             f'<ellipse cx="0" cy="-70" rx="46" ry="11" fill="{_mix(PAIL, -.2)}"/><ellipse cx="0" cy="-69" rx="40" ry="8" fill="{MILK if full else _mix(PAIL, -.45)}"/>'
             f'<path d="M-44 -70 Q 0 -124 44 -70" stroke="{_mix(PAIL, -.35)}" stroke-width="5" fill="none"/>')
    return g(inner, x, y, s, r)

def hair_back(braids=True):
    if not braids: return ''
    return ''.join(f'<path d="M{sx*50} -250 Q {sx*66} -210 {sx*58} -176" stroke="{HAIR}" stroke-width="20" fill="none" stroke-linecap="round"/>'
                   f'<circle cx="{sx*58}" cy="-170" r="8" fill="#e85d75"/>' for sx in (-1, 1))

def face(mood='smile', closed=False):
    eyes = (''.join(f'<path d="M{dx-9} -266 Q {dx} -276 {dx+9} -266" stroke="{INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>' for dx in (-19, 19)) if closed else _eyes(-266))
    mouth = {'smile': f'<path d="M-13 -242 Q 0 -230 13 -242" stroke="{INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>',
             'oh': f'<ellipse cx="0" cy="-238" rx="9" ry="11" fill="#6b2b2b"/>',
             'sad': f'<path d="M-12 -234 Q 0 -244 12 -234" stroke="{INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>'}[mood]
    return eyes + _cheeks(-246) + mouth

def patty(x, base, s=1, pose='carry', mood='smile', closed=False, head_r=0):
    """Patty the milkmaid: red braids, blue dress, white apron. pose: carry (pail on head), toss (arms flung out), hold (hands together)."""
    dk = _mix(SKIN, -.12)
    legs = (f'<rect x="-24" y="-72" width="18" height="62" rx="9" fill="{F(dk, "cyl")}"/><rect x="6" y="-72" width="18" height="62" rx="9" fill="{F(dk, "cyl")}"/>'
            f'<ellipse cx="-17" cy="-10" rx="21" ry="11" fill="{F(SHOE)}"/><ellipse cx="17" cy="-10" rx="21" ry="11" fill="{F(SHOE)}"/>')
    dress = (f'<path d="M-32 -190 Q 0 -202 32 -190 L 70 -66 Q 0 -48 -70 -66 Z" fill="{F(DRESS)}"/>'
             f'<path d="M-26 -160 Q 0 -166 26 -160 L 40 -84 Q 0 -74 -40 -84 Z" fill="{F(APRON, "vert")}"/>'
             f'<path d="M-30 -150 H 30" stroke="{_mix(APRON, -.15)}" stroke-width="5"/>')
    def arm(sx, path, hand):
        return f'<path d="{path}" stroke="{F(DRESS)}" stroke-width="20" fill="none" stroke-linecap="round"/><circle cx="{hand[0]}" cy="{hand[1]}" r="13" fill="{F(SKIN)}"/>'
    if pose == 'carry':
        arms = arm(-1, 'M-30 -180 Q -86 -246 -50 -322', (-48, -328)) + arm(1, 'M30 -180 Q 86 -246 50 -322', (48, -328))
    elif pose == 'toss':
        arms = arm(-1, 'M-30 -180 Q -76 -200 -104 -236', (-108, -242)) + arm(1, 'M30 -180 Q 76 -200 104 -236', (108, -242))
    else:  # hold: hands together in front
        arms = arm(-1, 'M-30 -180 Q -52 -140 -14 -122', (-10, -122)) + arm(1, 'M30 -180 Q 52 -140 14 -122', (10, -122))
    head = (hair_back() + f'<rect x="-11" y="-212" width="22" height="26" rx="6" fill="{dk}"/><circle cx="0" cy="-268" r="62" fill="{F(SKIN)}"/>'
            f'<path d="M-62 -276 C -64 -344 64 -344 62 -276 C 40 -308 -12 -316 -62 -276 Z" fill="{F(HAIR)}"/>' + _shine(-286, 44) + face(mood, closed))
    if head_r: head = f'<g transform="rotate({head_r} 0 -206)">{head}</g>'
    inner = shadow(0, -2, 70) + legs + dress + head + arms
    if pose == 'carry': inner += pail(0, -318, .85)
    return g(inner, x, base, s)

def hen(x, base, s=1, c='#c0602b', flip=False):
    fx = -1 if flip else 1
    inner = (shadow(0, 0, 40, 8, .2) + f'<path d="M-6 -4 V -20 M10 -4 V -20" stroke="#e8a33d" stroke-width="5" stroke-linecap="round"/>'
             f'<path d="M-44 -56 Q -70 -96 -40 -100 Q -48 -76 -30 -62 Z" fill="{F(_mix(c, -.2))}"/>'
             f'<ellipse cx="0" cy="-46" rx="46" ry="32" fill="{F(c)}"/><path d="M-14 -50 Q 4 -30 22 -48" stroke="{_mix(c, -.3)}" stroke-width="4" fill="none"/>'
             f'<circle cx="34" cy="-82" r="22" fill="{F(c)}"/><path d="M26 -104 Q 30 -116 36 -104 Q 42 -116 46 -102" fill="#d7263d" stroke="#d7263d" stroke-width="6" stroke-linejoin="round"/>'
             f'<path d="M54 -84 L 68 -78 L 54 -72 Z" fill="#f2b134"/><path d="M50 -70 Q 56 -60 48 -58" fill="#d7263d" stroke="#d7263d" stroke-width="4"/>'
             f'<circle cx="40" cy="-86" r="4.5" fill="{INK}"/><circle cx="41.5" cy="-87.5" r="1.5" fill="#fff"/>')
    return g(f'<g transform="scale({fx} 1)">{inner}</g>', x, base, s)

def egg(x, y, s=1, c='#fff3e0'):
    return g(f'<ellipse cx="0" cy="0" rx="16" ry="21" fill="{F(c)}"/>', x, y, s)

def egg_basket(x, y, s=1):
    eggs = ''.join(egg(ex, ey, 1, c) for ex, ey, c in ((-30, -14, '#fff3e0'), (0, -20, '#f3d9b8'), (30, -14, '#fff3e0'), (-14, -6, '#f3d9b8'), (16, -6, '#fff3e0')))
    return g(eggs + f'<path d="M-52 -6 H 52 L 40 40 H -40 Z" fill="{F("#c98b4b", "cyl")}"/><path d="M-48 8 H 48 M-44 24 H 44" stroke="#a66f38" stroke-width="3"/>', x, y, s)

def dress_pic(x, y, s=1):
    return g(f'<path d="M-30 -70 Q 0 -80 30 -70 L 60 40 Q 0 56 -60 40 Z" fill="{F("#e85d75")}"/>'
             f'<path d="M-30 -70 L -48 -46 L -30 -36 Z M30 -70 L 48 -46 L 30 -36 Z" fill="{F("#e85d75")}"/>'
             + ''.join(f'<circle cx="{dx}" cy="{dy}" r="6" fill="#fff"/>' for dx, dy in ((-20, -30), (12, -40), (-30, 10), (0, -6), (30, 4), (-10, 30), (22, 34))), x, y, s)

def hat_pic(x, y, s=1):
    return g(f'<ellipse cx="0" cy="0" rx="70" ry="16" fill="{F("#f2d27a")}"/><path d="M-38 0 Q -38 -50 0 -50 Q 38 -50 38 0 Z" fill="{F("#f2d27a")}"/>'
             f'<path d="M-38 -10 Q 0 -2 38 -10" stroke="#5aa9d6" stroke-width="9" fill="none"/>', x, y, s)

def lane_scene(farm=True, sky=True):
    s = Scene(sky=SKY)
    s.add(cloud(150, 90, .9))
    if sky: s.add(sun(1060, 110, 52), cloud(560, 60, .7))
    s.add(f'<path d="M0 380 Q 300 340 600 370 T 1200 360 V 800 H 0 Z" fill="{F("#86c060", "vert")}"/>')
    s.add(ground(GRASS, 500, wave=14))
    s.add(f'<path d="M-20 800 C 300 700 520 600 760 520 C 900 474 1060 470 1220 470 V 520 C 1060 520 940 540 820 580 C 640 640 480 740 380 800 Z" fill="{F(ROAD, "vert")}"/>')
    if farm:
        s.add(f'<rect x="90" y="270" width="170" height="130" fill="{F("#d7263d", "cyl")}"/><path d="M70 280 L 175 200 L 280 280 Z" fill="{F("#8d5a2b")}"/>'
              f'<rect x="150" y="330" width="50" height="70" fill="#ffffff"/><path d="M150 330 L 200 400 M200 330 L 150 400" stroke="#d7263d" stroke-width="6"/>')
    fence = ''.join(f'<rect x="{fx}" y="420" width="12" height="70" rx="3" fill="{F("#b97a45", "cyl")}"/>' for fx in range(20, 560, 60))
    s.add(fence + '<rect x="14" y="436" width="546" height="10" fill="#b97a45"/><rect x="14" y="464" width="546" height="10" fill="#b97a45"/>')
    return s

# 1. Patty walks down the lane to market with the pail on her head
s = lane_scene()
s.add(tree(1080, 470, .6, crown=('#5f9e45', '#7cb342', '#6aa84f')), bush(880, 470, .7))
s.add(hen(300, 560, .8), hen(420, 580, .7, '#f3e3c3', flip=True))
s.add(patty(700, 700, .95))
s.save(SLUG, 'milkmaid-girl-carrying-milk-pail-on-head-down-country-lane-to-market', 'Patty the milkmaid carrying a pail of milk on her head down a country lane')

# 2. She daydreams: hens, eggs, a new dress and a hat
s = lane_scene(farm=False, sky=False)
s.add(bush(140, 500, .8), tree(1130, 470, .55, crown=('#6aa84f', '#5f9e45', '#7cb342')))
s.add(patty(330, 720, .95))
bub = (f'<circle cx="420" cy="330" r="14" fill="#ffffff"/><circle cx="470" cy="290" r="20" fill="#ffffff"/><circle cx="530" cy="250" r="26" fill="#ffffff"/>'
       f'<path d="M560 110 Q 600 40 700 60 Q 780 10 880 50 Q 980 20 1060 80 Q 1140 110 1120 190 Q 1160 270 1080 320 Q 1020 380 920 350 Q 840 400 740 360 Q 640 380 600 310 Q 520 280 550 200 Q 510 140 560 110 Z" fill="#ffffff" stroke="#d8e6ee" stroke-width="6"/>')
s.add(bub, hen(650, 260, .75), egg_basket(785, 250, .8), dress_pic(910, 225, .85), hat_pic(1030, 250, .6))
s.save(SLUG, 'milkmaid-daydreaming-of-hens-eggs-new-dress-and-hat', 'Patty daydreaming of hens, a basket of eggs, a new dress and a straw hat')

# 3. She tosses her head and the pail falls, splash!
s = lane_scene(farm=False)
s.add(bush(1000, 480, .8), tree(140, 470, .6, crown=('#5f9e45', '#7cb342', '#6aa84f')))
s.add(patty(560, 720, .95, pose='toss', mood='oh', head_r=-14))
milk = (f'<path d="M700 400 C 760 440 790 540 800 650 C 830 690 900 700 960 690 C 1010 700 990 730 930 735 C 860 745 760 740 720 720 C 700 700 760 690 770 660 C 760 560 730 470 690 420 Z" fill="#fffdf6" opacity=".95"/>'
        + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fffdf6"/>' for x, y, r in ((740, 380, 10), (770, 420, 8), (720, 470, 7), (860, 660, 9), (900, 650, 7))))
s.add(milk, pail(690, 360, .85, 120))
s.save(SLUG, 'milkmaid-tosses-her-head-and-milk-pail-falls-spilling-milk', 'Patty tossing her head as the milk pail tips off and the milk spills on the road')

# 4. Home: Mother gives a kind hug and a plan, one step at a time
s = Scene(sky='#fdeccd')
s.add(f'<rect x="0" y="600" width="1200" height="200" fill="{F("#c99a68", "vert")}"/><rect x="0" y="584" width="1200" height="18" fill="#ffffff"/>')
s.add(window(120, 150, 280, 230, '#ffffff', '#bfe6f7'))
s.add(table(780, 470, 330))
s.add(pail(900, 470, .7, full=False))
s.add(grown_up(520, 700, 1, **MOM))
s.add(patty(660, 710, .9, pose='hold', mood='smile'))
s.save(SLUG, 'mother-and-milkmaid-daughter-smiling-at-home-kitchen', 'Patty back home in the kitchen with her mother, both smiling, with the empty pail on the table')
print('ok')
