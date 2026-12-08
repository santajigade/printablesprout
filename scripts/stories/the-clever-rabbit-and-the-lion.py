import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import *
SLUG = 'the-clever-rabbit-and-the-lion'
LION = dict(color='#e0a84c', belly='#f6dfb0', ears='round', tail_tip='#8a4f22', snout=True)
MANE = '#8a4f22'
RABBIT = dict(color='#d9cfc4', belly='#fbf6f0')          # Little Rabbit: soft light gray brown
FOX = dict(color='#e8742c', chest='#fff3e6', ears='pointy')
BEAR = dict(color='#7a4e2d', belly='#d9b48a')
STONE = '#a39a90'

def mane_ring(cx, cy, r=70, k=34):
    out = ''.join(f'<circle cx="{cx + r*math.cos(a/9*6.283):.0f}" cy="{cy + r*math.sin(a/9*6.283):.0f}" r="{k}" fill="{F(MANE)}"/>' for a in range(9))
    return out + f'<circle cx="{cx}" cy="{cy}" r="{r+8}" fill="{F(MANE)}"/>'

def brows(cx, cy, angry=True):
    d = 1 if angry else -1
    return (f'<path d="M{cx-34} {cy-26-6*d} L {cx-10} {cy-20+4*d}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M{cx+10} {cy-20+4*d} L {cx+34} {cy-26-6*d}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')

def lion(x, base, s=1, flip=False, angry=False, roar=False, run=0):
    """Durganta: our own lion, side view walker with a round mane behind the head."""
    hx, hy = 104, -196
    inner = mane_ring(hx, hy) + walker(0, 0, 1, run=run, **LION)
    if angry: inner += brows(hx, hy)
    if roar:   # open mouth over the smile
        inner += f'<ellipse cx="{hx}" cy="{hy+38}" rx="17" ry="13" fill="#8c2f39"/><ellipse cx="{hx}" cy="{hy+44}" rx="9" ry="5" fill="#e56b7d"/>'
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)

def rabbit(x, base, s=1, flip=False):
    return hare(x, base, s, flip=flip, **RABBIT)

def pine(x, base, s=1, c='#3f7d3a'):
    return g(f'<rect x="-14" y="-70" width="28" height="70" fill="{F("#7a5232", "cyl")}"/>'
             f'<path d="M-110 -60 L 0 -230 L 110 -60 Z" fill="{F(c)}"/><path d="M-90 -150 L 0 -310 L 90 -150 Z" fill="{F(_mix(c, .08))}"/><path d="M-66 -240 L 0 -380 L 66 -240 Z" fill="{F(_mix(c, .14))}"/>', x, base, s)

def flowers(pts):
    out = ''
    for i, (fx, fy) in enumerate(pts):
        c = ('#f28bb4', '#ffd34d', '#ffffff', '#b39ddb')[i % 4]
        out += f'<path d="M{fx} {fy} V {fy+30}" stroke="#4f8a3a" stroke-width="4"/>' + ''.join(f'<circle cx="{fx + 9*math.cos(a*1.2566):.1f}" cy="{fy + 9*math.sin(a*1.2566):.1f}" r="7" fill="{c}"/>' for a in range(5)) + f'<circle cx="{fx}" cy="{fy}" r="5" fill="#f2b134"/>'
    return out

def hills(c1='#8fbf63', c2='#a6cf75'):
    return (f'<path d="M0 470 Q 220 360 460 430 T 900 400 T 1200 420 V 800 H 0 Z" fill="{F(c1, "vert")}"/>'
            f'<path d="M0 520 Q 300 470 600 510 T 1200 500 V 800 H 0 Z" fill="{F(c2, "vert")}"/>')

def mountain():
    return (f'<path d="M560 470 L 820 150 L 1080 470 Z" fill="{F("#9bb0c4", "vert")}"/><path d="M760 224 L 820 150 L 880 224 L 850 210 L 820 232 L 790 210 Z" fill="#ffffff"/>')

def sound_lines(x, y, d=1):
    return ''.join(f'<path d="M{x} {y+dy} q {d*30} {-dy*0.3} {d*60} {-dy*0.1}" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>' for dy in (-40, 0, 40))

# 1. The bossy lion roars from his rock while the animals huddle together
s = Scene(sky='#bfe3f5')
s.add(cloud(120, 110, .9), cloud(520, 80, .7), mountain(), hills())
s.add(pine(90, 560, .9), pine(1120, 540, .8, '#356e33'))
s.add(boulder(880, 660, 440, 170, STONE))
s.add(lion(900, 500, 1.15, flip=True, angry=True, roar=True))
s.add(sound_lines(700, 250, -1))
s.add(bear(270, 720, .75, **BEAR))
s.add(sitter(450, 730, .62, **FOX))
s.add(rabbit(140, 740, .55))
s.add(flowers([(560, 740), (620, 770), (60, 640)]))
s.save(SLUG, 'bossy-lion-roaring-at-forest-animals-on-rock', 'A big golden lion roaring from a rock while a rabbit, a fox and a bear huddle together in the forest')

# 2. Little Rabbit arrives late at the angry lion's cave
s = Scene(sky='#a9d8f2')
s.add(sun(600, 110, 58), cloud(120, 130, .7), hills('#9cc56b', '#b0d47e'))
s.add(f'<path d="M640 620 Q 660 260 900 230 Q 1160 220 1200 300 V 640 Z" fill="{F("#9a8f84", "vert")}"/>')
s.add(f'<path d="M760 640 Q 760 400 900 400 Q 1040 400 1040 640 Z" fill="#3b2f2a"/>')
s.add(lion(940, 700, 1.0, flip=True, angry=True))
s.add(rabbit(330, 720, .7))
s.add(f'<text x="210" y="470" font-family="Trebuchet MS, Arial" font-size="36" font-weight="bold" fill="#5a7a3a" opacity=".6">hop . . . hop . . .</text>')
s.add(flowers([(110, 700), (180, 740), (480, 760), (560, 700)]))
s.save(SLUG, 'little-rabbit-arriving-late-at-angry-lions-cave', 'Little Rabbit bowing in front of a rocky cave while the angry lion stands at the entrance')

# 3. The lion looks into the well and frowns at his own reflection
s = Scene(sky='#bfe3f5')
s.add(cloud(880, 100, .8), cloud(160, 90, .6), hills('#8fbf63', '#a6cf75'))
s.add(pine(1110, 560, .85), pine(80, 540, .75, '#356e33'))
WX, WY, WR = 520, 520, 190       # well center top and radius
BODY = f'M{WX-WR} {WY} V 730 Q {WX} 790 {WX+WR} 730 V {WY} Z'
well = (shadow(WX, 760, 220, 26, .22) + f'<clipPath id="wellbody"><path d="{BODY}"/></clipPath>' +
        f'<path d="{BODY}" fill="{F(STONE, "cyl")}"/><g clip-path="url(#wellbody)">')
for row, yy in enumerate(range(WY + 20, 740, 44)):   # stone pattern
    off = 0 if row % 2 else 40
    for xx in range(WX - WR + off, WX + WR, 80):
        well += f'<path d="M{xx} {yy} v 40" stroke="#867c72" stroke-width="4"/>'
    well += f'<path d="M{WX-WR} {yy+40} Q {WX} {yy+70} {WX+WR} {yy+40}" stroke="#867c72" stroke-width="4" fill="none"/>'
well += '</g>'
well += f'<ellipse cx="{WX}" cy="{WY}" rx="{WR+14}" ry="56" fill="{F("#b9b0a6")}"/><ellipse cx="{WX}" cy="{WY}" rx="{WR-12}" ry="42" fill="#2f5e86"/>'
# the reflection: a lion face in the water, squashed by the view from above
refl = mane_ring(0, 0, 52, 26) + face(0, 0, 46, LION['color'], LION['belly'], 'round', snout=True) + brows(0, 6)
well += f'<clipPath id="water"><ellipse cx="{WX}" cy="{WY}" rx="{WR-12}" ry="42"/></clipPath>'
well += f'<g clip-path="url(#water)" opacity=".75"><g transform="translate({WX},{WY+6}) scale(1.45,.62)">{refl}</g></g>'
well += ''.join(f'<ellipse cx="{WX}" cy="{WY+4}" rx="{r}" ry="{r*0.24:.0f}" fill="none" stroke="#9fd0f0" stroke-width="2.5" opacity=".6"/>' for r in (110, 150))
s.add(well)
s.add(lion(870, 700, 1.0, flip=True, angry=True))
s.add(rabbit(190, 730, .6, flip=False))
s.add(flowers([(70, 720), (330, 760), (1000, 760)]))
s.save(SLUG, 'lion-looking-at-his-reflection-in-stone-well', 'The lion frowning at his own reflection in an old stone well while Little Rabbit watches')
print('ok')
