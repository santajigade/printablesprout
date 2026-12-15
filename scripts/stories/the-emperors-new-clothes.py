import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-emperors-new-clothes'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
UNDIES = '#f6efe0'
EMPEROR = dict(skin='#eab894', hair='#8a5a32', top=UNDIES, skirt=UNDIES, glasses=False, bun=False)
MINISTER = dict(skin='#e7b48c', hair='#e4e0da', top='#3d5a80', skirt='#2f4566', glasses=True, bun=False)
WEAVER_A = dict(skin='#e7b48c', hair='#3a2418', top='#c8642b', skirt='#6b4a2e', glasses=False, bun=False)
WEAVER_B = dict(skin='#d9a27a', hair='#a36a3a', top='#4f8a72', skirt='#5a4a3a', glasses=False, bun=False)
LORD = dict(skin='#f1c29b', hair='#5a3a24', top='#8e3b5e', skirt='#3a2f4a', glasses=False, bun=False)
LORD2 = dict(skin='#c98d68', hair='#2b1d14', top='#2e7d6b', skirt='#3a2f4a', glasses=False, bun=False)
FATHER = dict(skin='#d9a27a', hair='#3a2418', top='#7a8a3a', skirt='#4a4a5a', glasses=False, bun=False)
CHILD = dict(skin='#d9a27a', hair='#3a2418', shirt='#f2b134', pants='#3d5a80', shoes='#3a2a20', pony=False)
GOLD = '#f2b134'

DEF_L = '<path d="M-46 -236 Q -66 -196 -66 -152"'
def person(x, base, s=1, left=None, right=None, **kw):
    """grown_up with optional arm poses: left/right = (hx, hy) hand position in local coords (shoulders at +-46, -236)."""
    out = grown_up(x, base, s, **kw)
    skin = kw.get('skin', '#e7b48c'); dk = _mix(skin, -.12)
    for side, hand_at in ((-1, left), (1, right)):
        if not hand_at: continue
        old = re.search(r'<path d="M%d -236 Q %d -196 %d -152"[^>]*/><circle cx="%d" cy="-146" r="14" fill="[^"]*"/>' % (46*side, 66*side, 66*side, 66*side), out).group(0)
        hx, hy = hand_at; sx = 46 * side
        new = (f'<path d="M{sx} -236 Q {(sx+hx)/2 + 14*side} {(-236+hy)/2 + 12} {hx} {hy}" stroke="{dk}" stroke-width="22" fill="none" stroke-linecap="round"/>'
               f'<circle cx="{hx}" cy="{hy}" r="14" fill="{F(skin)}"/>')
        out = out.replace(old, new)
    return out

def crown(x, y, s=1):
    c = (f'<path d="M-46 0 L -50 -46 L -26 -22 L 0 -56 L 26 -22 L 50 -46 L 46 0 Z" fill="{F(GOLD)}" stroke="#b07a12" stroke-width="3" stroke-linejoin="round"/>'
         f'<rect x="-48" y="-8" width="96" height="16" rx="5" fill="{F("#e09a1a", "vert")}"/>'
         f'<circle cx="0" cy="0" r="7" fill="#d7263d"/><circle cx="-28" cy="0" r="5" fill="#3d6fb8"/><circle cx="28" cy="0" r="5" fill="#3d6fb8"/>'
         f'<circle cx="0" cy="-56" r="7" fill="{F("#ffffff")}"/><circle cx="-50" cy="-46" r="6" fill="{F("#ffffff")}"/><circle cx="50" cy="-46" r="6" fill="{F("#ffffff")}"/>')
    return g(c, x, y, s)

def emperor(x, base, s=1):
    """The Emperor in his cream underclothes, with buttons and a crown."""
    out = grown_up(x, base, s, **EMPEROR)
    btn = ''.join(f'<circle cx="0" cy="{y}" r="5" fill="#c9b48a"/>' for y in (-236, -206, -176, -146))
    out += g(btn + '<path d="M-58 -112 Q 0 -98 58 -112" stroke="#d8ccb4" stroke-width="4" fill="none"/>', x, base, s)
    # little mustache and the crown
    out += g(f'<path d="M-22 -316 Q -10 -326 0 -316 Q 10 -326 22 -316 Q 10 -308 0 -314 Q -10 -308 -22 -316 Z" fill="{EMPEROR["hair"]}"/>', x, base, s)
    out += crown(x, base - 392 * s, s * .9)
    return out

def cap(x, base, s=1, c='#5a3a24'):
    """A soft floppy cap for a weaver."""
    return g(f'<path d="M-64 -362 Q -60 -420 0 -418 Q 70 -418 84 -376 Q 96 -350 76 -346 Q 40 -380 -64 -362 Z" fill="{F(c)}"/>', x, base, s)

def loom(x, base, w=230, h=300, wood='#a0663a'):
    """An empty wooden loom: two posts, beams and bare frame, no cloth at all."""
    d = _mix(wood, -.2)
    return (shadow(x + w / 2, base, w * .6, 14, .18) +
            f'<rect x="{x}" y="{base-h}" width="20" height="{h}" rx="6" fill="{F(wood, "cyl")}"/><rect x="{x+w-20}" y="{base-h}" width="20" height="{h}" rx="6" fill="{F(wood, "cyl")}"/>'
            f'<rect x="{x-14}" y="{base-h-8}" width="{w+28}" height="26" rx="10" fill="{F(wood, "vert")}"/>'
            f'<rect x="{x}" y="{base-110}" width="{w}" height="22" rx="8" fill="{F(d, "vert")}"/>'
            f'<rect x="{x}" y="{base-h+70}" width="{w}" height="14" rx="6" fill="{F(d, "vert")}"/>'
            f'<rect x="{x-10}" y="{base-14}" width="{w+20}" height="16" rx="6" fill="{F(d, "vert")}"/>')

def sparkle(x, y, r=12, c='#ffffff'):
    return f'<path d="M{x} {y-r} L {x+r*.28} {y-r*.28} L {x+r} {y} L {x+r*.28} {y+r*.28} L {x} {y+r} L {x-r*.28} {y+r*.28} L {x-r} {y} L {x-r*.28} {y-r*.28} Z" fill="{c}"/>'

def motion(x, y):
    return ''.join(f'<path d="M{x+dx} {y+dy} q 14 -10 28 0" stroke="#fff7e0" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>' for dx, dy in ((0, 0), (10, 18), (-6, 34)))

def hand(x, y, skin, r=13):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{F(skin)}"/>'

def arm(x1, y1, x2, y2, skin, wd=22):
    return f'<path d="M{x1} {y1} Q {(x1+x2)/2 + 8} {(y1+y2)/2 + 10} {x2} {y2}" stroke="{_mix(skin, -.12)}" stroke-width="{wd}" fill="none" stroke-linecap="round"/>' + hand(x2, y2, skin, 14)

def speech(x, y, text, w=300, color='#d7263d', tail_left=True):
    tx = x + 60 if tail_left else x + w - 96
    return (f'<rect x="{x}" y="{y}" width="{w}" height="70" rx="30" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<path d="M{tx} {y+68} L {tx-20} {y+104} L {tx+36} {y+68} Z" fill="#ffffff" stroke="#3a2a20" stroke-width="3" stroke-linejoin="round"/><rect x="{tx-2}" y="{y+60}" width="40" height="10" fill="#ffffff"/>'
            f'<text x="{x+w/2}" y="{y+46}" text-anchor="middle" font-family="{FONT}" font-size="30" font-weight="bold" fill="{color}">{text}</text>')

def stone_room(wall='#cbb89a'):
    out = f'<rect x="0" y="0" width="1200" height="800" fill="{F(wall, "vert")}"/>'
    for row, y in enumerate(range(0, 600, 60)):
        off = 0 if row % 2 else 60
        out += ''.join(f'<rect x="{x}" y="{y}" width="118" height="58" rx="6" fill="none" stroke="{_mix(wall, -.15)}" stroke-width="3" opacity=".7"/>' for x in range(-off, 1200, 120))
    out += f'<rect x="0" y="600" width="1200" height="200" fill="{F("#8a6a4a", "vert")}"/>'
    out += ''.join(f'<rect x="{x}" y="600" width="4" height="200" fill="#6f5238" opacity=".6"/>' for x in range(0, 1200, 120))
    return out

def candle(x, y):
    return (f'<circle cx="{x}" cy="{y-66}" r="90" fill="#ffd77a" opacity=".12"/>'
            f'<ellipse cx="{x}" cy="{y}" rx="30" ry="9" fill="{F("#b7a18a")}"/><rect x="{x-11}" y="{y-52}" width="22" height="50" rx="5" fill="{F("#fbf1dc", "cyl")}"/>'
            f'<path d="M{x} {y-86} Q {x+13} {y-66} {x} {y-54} Q {x-13} {y-66} {x} {y-86} Z" fill="{F("#ffb43a")}"/><path d="M{x} {y-76} Q {x+5} {y-64} {x} {y-58} Q {x-5} {y-64} {x} {y-76} Z" fill="#fff3b0"/>')

# 1. The old minister peers at the empty looms while the two weavers pretend to work
s = Scene()
s.add(stone_room())
s.add(f'<rect x="520" y="70" width="170" height="200" rx="80" fill="#5d4a3a"/><rect x="534" y="84" width="142" height="186" rx="70" fill="{F("#22305e", "sky")}"/><circle cx="640" cy="140" r="20" fill="{F("#fff4c2")}"/>')
s.add(''.join(f'<circle cx="{555 + (i*37) % 110}" cy="{110 + (i*29) % 140}" r="3" fill="#ffffff"/>' for i in range(8)))
s.add(candle(470, 330), f'<rect x="420" y="330" width="100" height="16" rx="6" fill="{F("#7a5a3a", "vert")}"/>')
s.add(loom(40, 700), loom(430, 700))
# weavers stand beside their looms and wave their hands at nothing
s.add(person(330, 720, .82, left=(-130, -250), **WEAVER_A), cap(330, 720, .82, '#7a3a1a'), motion(196, 476))
s.add(person(720, 720, .82, left=(-130, -250), **WEAVER_B), cap(720, 720, .82, '#2f5a4a'), motion(586, 476))
# knapsack stuffed with the gold and silk they kept
s.add(shadow(130, 760, 70, 14, .2), f'<path d="M70 760 Q 60 680 100 660 H 170 Q 206 680 196 760 Z" fill="{F("#8a6a3a")}"/>'
      f'<ellipse cx="134" cy="664" rx="58" ry="14" fill="{F("#6e5230")}"/>'
      f'<circle cx="110" cy="650" r="18" fill="{F(GOLD)}"/><circle cx="148" cy="644" r="18" fill="{F("#e85d75")}"/><circle cx="130" cy="634" r="15" fill="{F("#7ec8e3")}"/>'
      + sparkle(96, 620, 12, '#fff3b0') + sparkle(170, 616, 10, '#fff3b0'))
# the old minister leans in with his glasses, puzzled, a worried drop on his forehead
s.add(grown_up(990, 760, .95, **MINISTER))
s.add(f'<path d="M1032 372 q 10 -20 20 0 q 0 14 -10 14 q -10 0 -10 -14 Z" fill="#8fcbef"/>')
s.add(f'<text x="1090" y="250" font-family="{FONT}" font-size="70" font-weight="bold" fill="#3d5a80">?</text><text x="1140" y="205" font-family="{FONT}" font-size="48" font-weight="bold" fill="#3d5a80" opacity=".7">?</text>')
s.save(SLUG, 'old-minister-peering-at-empty-looms-while-two-weavers-pretend-to-weave',
       'Two weavers waving their hands at two empty wooden looms while a puzzled old minister with glasses leans in to look, and a sack of gold thread sits on the floor')

# 2. Dressing the Emperor in clothes that are not there, in front of a tall mirror
s = Scene()
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="{F("#e9d6f0", "vert")}"/>')
s.add(''.join(f'<rect x="{x}" y="0" width="60" height="600" fill="#dcc3e6" opacity=".6"/>' for x in range(30, 1200, 120)))
s.add(f'<rect x="0" y="600" width="1200" height="200" fill="{F("#b04a5a", "vert")}"/><rect x="0" y="600" width="1200" height="14" fill="{GOLD}"/>')
# tall gold mirror on the right, with a soft reflection of the Emperor
s.add(f'<rect x="880" y="120" width="260" height="560" rx="130" fill="{F(GOLD, "cyl")}"/><rect x="900" y="140" width="220" height="520" rx="110" fill="{F("#cfe8f3", "vert")}"/>')
s.add(f'<g opacity=".5">{emperor(1010, 640, .72)}</g>')
s.add(f'<path d="M930 220 L 980 170" stroke="#ffffff" stroke-width="8" opacity=".6" stroke-linecap="round"/><path d="M930 270 L 1010 190" stroke="#ffffff" stroke-width="5" opacity=".5" stroke-linecap="round"/>')
s.add(shadow(1010, 690, 140, 18, .2))
# Emperor in the middle, arms out, proud
s.add(emperor(640, 700, 1))
s.add(sparkle(560, 200, 14, '#ffffff'), sparkle(760, 240, 10, '#ffffff'))
# the two weavers hold up a cloak and trousers made of nothing
s.add(person(120, 740, .78, right=(100, -330), **WEAVER_B), cap(120, 740, .78, '#2f5a4a'))
s.add(person(340, 720, .84, left=(-100, -330), right=(100, -330), **WEAVER_A), cap(340, 720, .84, '#7a3a1a'))
s.add(f'<path d="M198 486 Q 210 620 256 446" stroke="#ffffff" stroke-width="4" fill="none" stroke-dasharray="8 10" opacity=".95"/>')
s.add(f'<path d="M424 446 Q 440 520 470 470" stroke="#ffffff" stroke-width="4" fill="none" stroke-dasharray="8 10" opacity=".95"/>')
s.add(speech(150, 120, 'Light as a cobweb!', 330, '#8e3b5e'))
s.save(SLUG, 'emperor-in-underclothes-trying-on-invisible-suit-in-front-of-mirror',
       'The Emperor in a crown and cream underclothes standing proudly in front of a tall gold mirror while two weavers hold up a pretend cloak made of nothing')

# 3. The parade: a child on a crate points and says the Emperor has nothing on
s = Scene(sky='#bfe3f5')
# town houses behind the street
for i, (x, c, h) in enumerate(((0, '#f2c6a0', 300), (200, '#c9dcb0', 340), (420, '#f3d9a4', 290), (640, '#d9c3e6', 330), (860, '#f2c6a0', 300), (1060, '#c9dcb0', 340))):
    top = 520 - h
    s.add(f'<rect x="{x}" y="{top}" width="200" height="{h}" fill="{F(c, "vert")}"/><path d="M{x-10} {top} L {x+100} {top-70} L {x+210} {top} Z" fill="{F("#b0503a")}"/>')
    s.add(''.join(f'<rect x="{x+28+k*90}" y="{top+40}" width="54" height="64" rx="6" fill="#ffffff"/><rect x="{x+34+k*90}" y="{top+46}" width="42" height="52" rx="4" fill="#9fd0ea"/>' for k in range(2)))
bunt = lambda x: 120 + 60 * math.sin(math.pi * x / 600) ** 2
s.add('<path d="' + 'M0 120 ' + ' '.join(f'L{x} {bunt(x):.0f}' for x in range(0, 1201, 20)) + '" stroke="#8a6a4a" stroke-width="3" fill="none"/>')
s.add(''.join(f'<path d="M{x-18} {bunt(x-18):.0f} L {x} {bunt(x)+38:.0f} L {x+18} {bunt(x+18):.0f} Z" fill="{c}"/>' for x, c in zip(range(40, 1200, 70), ['#d7263d', '#f2b134', '#3d6fb8', '#43a047'] * 5)))
s.add(f'<rect x="0" y="520" width="1200" height="280" fill="{F("#d9c7a8", "vert")}"/>')
s.add(''.join(f'<ellipse cx="{x}" cy="{y}" rx="26" ry="10" fill="#c9b594" opacity=".7"/>' for x, y in ((80, 560), (300, 600), (520, 570), (760, 610), (1000, 580), (1150, 640))))
# canopy over the Emperor, on two poles held by bearers
s.add(f'<rect x="437" y="270" width="11" height="420" fill="{F("#a0663a", "cyl")}"/><rect x="833" y="270" width="11" height="420" fill="{F("#a0663a", "cyl")}"/>')
s.add(f'<path d="M420 280 Q 640 210 860 280 L 860 300 Q 640 240 420 300 Z" fill="{F("#d7263d")}"/>'
      + ''.join(f'<path d="M{x} 296 q 16 26 32 0" fill="{GOLD}"/>' for x in range(424, 846, 36)))
s.add(person(400, 690, .7, right=(60, -310), **LORD2), person(880, 690, .7, left=(-60, -310), **LORD))
s.add(emperor(640, 720, .92))
# crowd at the front edge
s.add(f'<rect x="0" y="700" width="1200" height="100" fill="{F("#a0663a", "vert")}"/><rect x="0" y="694" width="1200" height="16" rx="6" fill="{F("#7a4a2a", "vert")}"/>')
for x, c, hc in ((960, '#4f8a72', '#3a2418'), (1040, '#e8742c', '#a36a3a'), (1130, '#3d6fb8', '#5a3a24')):
    s.add(f'<circle cx="{x}" cy="690" r="40" fill="{F("#e7b48c")}"/><path d="M{x-40} 690 C {x-42} 640 {x+42} 640 {x+40} 690 C {x+20} 668 {x-14} 664 {x-40} 690 Z" fill="{F(hc)}"/>'
          f'<ellipse cx="{x-12}" cy="694" rx="4" ry="6" fill="{INK}"/><ellipse cx="{x+12}" cy="694" rx="4" ry="6" fill="{INK}"/><ellipse cx="{x}" cy="714" rx="8" ry="6" fill="#8a3a2a"/>')
# father and child standing on a crate at the left
s.add(grown_up(250, 800, .86, **FATHER))
s.add(f'<rect x="20" y="640" width="150" height="160" rx="8" fill="{F("#c98b4b", "vert")}"/><path d="M20 690 H 170 M 20 740 H 170" stroke="#8a5a2a" stroke-width="5"/>')
s.add(kid(96, 644, .78, arm_up=True, **CHILD))
s.add(speech(30, 130, 'He has nothing on!', 330, '#d7263d'))
s.save(SLUG, 'child-in-crowd-points-and-says-the-emperor-has-nothing-on-at-parade',
       'A child standing on a wooden crate in the crowd points at the Emperor walking under a red canopy in his underclothes and crown and calls out that he has nothing on')
print('ok')
