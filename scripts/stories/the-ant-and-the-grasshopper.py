import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _eyes, _cheeks
SLUG = 'the-ant-and-the-grasshopper'
ANT = '#c0442b'
ANT_LEG = '#6e2a1c'
HOP = '#6db33f'
HOP_DK = '#4f8f2c'
GRAIN = '#f2c14e'

def bug_head(r, color, mouth='smile', worried=False):
    m = {'smile': f'<path d="M{-r*0.28:.0f} {r*0.3:.0f} Q 0 {r*0.55:.0f} {r*0.28:.0f} {r*0.3:.0f}" stroke="{INK}" stroke-width="{max(3, r*0.08):.1f}" fill="none" stroke-linecap="round"/>',
         'open': f'<ellipse cx="0" cy="{r*0.4:.0f}" rx="{r*0.17:.0f}" ry="{r*0.2:.0f}" fill="#8a2e2e"/><ellipse cx="0" cy="{r*0.5:.0f}" rx="{r*0.1:.0f}" ry="{r*0.07:.0f}" fill="#f28b8b"/>',
         'wobbly': f'<path d="M{-r*0.28:.0f} {r*0.42:.0f} q {r*0.1:.0f} {-r*0.1:.0f} {r*0.19:.0f} 0 t {r*0.19:.0f} 0 t {r*0.18:.0f} 0" stroke="{INK}" stroke-width="{max(3, r*0.07):.1f}" fill="none" stroke-linecap="round"/>'}[mouth]
    brows = (f'<path d="M{-r*0.52:.0f} {-r*0.42:.0f} L {-r*0.22:.0f} {-r*0.52:.0f} M{r*0.52:.0f} {-r*0.42:.0f} L {r*0.22:.0f} {-r*0.52:.0f}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>' if worried else '')
    shine = f'<path d="M{-r*0.55:.0f} {-r*0.6:.0f} Q {-r*0.1:.0f} {-r*0.95:.0f} {r*0.4:.0f} {-r*0.78:.0f}" stroke="#fff" stroke-width="{max(3, r*0.08):.0f}" fill="none" stroke-linecap="round" opacity=".3"/>'
    return (f'<circle cx="0" cy="0" r="{r}" fill="{F(color)}"/>' + shine + _eyes(-r*0.08, r*0.36, r*0.13, r*0.18) + _cheeks(r*0.26, r*0.62, r*0.15) + m + brows)

def antenna(x1, y1, cx, cy, x2, y2, color, w=6, tip=9):
    return f'<path d="M{x1} {y1} Q {cx} {cy} {x2} {y2}" stroke="{color}" stroke-width="{w}" fill="none" stroke-linecap="round"/><circle cx="{x2}" cy="{y2}" r="{tip}" fill="{F(color)}"/>'

def ant(x, base, s=1, grain=False, flip=False, mouth='smile', arms_folded=False):
    """Our own friendly ant, side view walking right, head turned to the viewer."""
    legs = ''.join(f'<path d="M{sx} -84 Q {sx + dx} -134 {sx + dx*1.8} -4" stroke="{ANT_LEG}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
                   for sx, dx in ((-6, -34), (8, -6), (22, 26)))
    far = ''.join(f'<path d="M{sx} -84 Q {sx + dx} -130 {sx + dx*1.6} -8" stroke="{_mix(ANT_LEG, -.3)}" stroke-width="8" fill="none" stroke-linecap="round"/>' for sx, dx in ((0, -20), (14, 12), (28, 40)))
    body = (f'<ellipse cx="-84" cy="-84" rx="60" ry="46" fill="{F(ANT)}"/><circle cx="-30" cy="-84" r="13" fill="{F(_mix(ANT, -.15))}"/>'
            f'<ellipse cx="12" cy="-90" rx="38" ry="26" fill="{F(ANT)}"/>')
    head = g(bug_head(50, ANT, mouth), 84, -132)
    ants = antenna(98, -176, 120, -250, 160, -246, ANT_LEG) + antenna(70, -178, 70, -250, 100, -268, ANT_LEG)
    load = (f'<ellipse cx="-50" cy="-160" rx="50" ry="34" fill="{F(GRAIN)}" transform="rotate(-10 -50 -160)"/>'
            f'<path d="M-82 -168 Q -50 -150 -18 -170" stroke="{_mix(GRAIN, -.25)}" stroke-width="4" fill="none" stroke-linecap="round"/>'
            f'<path d="M-6 -118 Q 10 -150 -10 -168" stroke="{ANT_LEG}" stroke-width="9" fill="none" stroke-linecap="round"/>') if grain else ''
    arms = (f'<path d="M30 -96 Q 64 -74 90 -82" stroke="{ANT_LEG}" stroke-width="10" fill="none" stroke-linecap="round"/>'
            f'<path d="M40 -84 Q 70 -96 96 -76" stroke="{_mix(ANT_LEG, .15)}" stroke-width="10" fill="none" stroke-linecap="round"/>') if arms_folded else ''
    inner = shadow(-20, -2, 110) + far + body + legs + load + ants + head + arms
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)

def grasshopper(x, base, s=1, mouth='smile', worried=False, scarf=False, knock=False, flip=False, seed=False):
    """Our own friendly grasshopper, side view facing right, big head turned to the viewer."""
    hind = lambda c, dx=0: (f'<ellipse cx="{-50+dx}" cy="-136" rx="62" ry="22" fill="{F(c)}" transform="rotate(39 {-50+dx} -136)"/>'
                            f'<path d="M{-96+dx} -170 L {-126+dx} -6" stroke="{c}" stroke-width="12" stroke-linecap="round"/><ellipse cx="{-116+dx}" cy="-4" rx="20" ry="8" fill="{c}"/>')
    front = ''.join(f'<path d="M{sx} -86 L {sx + dx} -44 L {sx + dx + 10} -4" stroke="{HOP_DK}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' for sx, dx in ((10, -14), (44, 14)))
    if knock:
        front = (f'<path d="M10 -86 L -4 -44 L 6 -4" stroke="{HOP_DK}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
                 f'<path d="M50 -92 L 110 -70 L 150 -110" stroke="{HOP_DK}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="152" cy="-112" r="10" fill="{F(HOP)}"/>')
    body = (f'<ellipse cx="-20" cy="-100" rx="104" ry="34" fill="{F(HOP)}" transform="rotate(-8 -20 -100)"/>'
            + ''.join(f'<path d="M{bx} -84 Q {bx+4} -100 {bx} -118" stroke="{HOP_DK}" stroke-width="3" fill="none" opacity=".6"/>' for bx in (-100, -76, -52))
            + f'<ellipse cx="-30" cy="-124" rx="92" ry="17" fill="{F("#8cc95a")}" transform="rotate(-10 -30 -124)"/>')
    head = g(bug_head(52, HOP, mouth, worried), 92, -148)
    ants = antenna(104, -194, 140, -300, 200, -310, HOP_DK, 5, 7) + antenna(80, -196, 70, -300, 110, -330, HOP_DK, 5, 7)
    sc = (f'<path d="M48 -110 Q 72 -88 106 -96 L 104 -80 Q 70 -72 44 -94 Z" fill="{F("#d7263d")}"/>'
          f'<path d="M60 -96 L 46 -46 L 64 -50 L 72 -94 Z" fill="{F("#d7263d", "cyl")}"/>'
          f'<path d="M50 -50 l -4 12 M58 -50 l 0 12 M66 -52 l 4 12" stroke="#d7263d" stroke-width="4"/>') if scarf else ''
    sd = (f'<ellipse cx="-30" cy="-166" rx="40" ry="26" fill="{F("#a9714a")}" transform="rotate(-12 -30 -166)"/>'
          f'<path d="M-56 -170 Q -30 -156 -4 -176" stroke="#7a4f32" stroke-width="4" fill="none"/>') if seed else ''
    inner = shadow(-20, -2, 130) + hind(_mix(HOP, -.2), 26) + body + sd + hind(HOP) + front + ants + head + sc
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)

def note(x, y, s=1, color='#7a4fa0'):
    return g(f'<ellipse cx="0" cy="0" rx="14" ry="10" fill="{color}" transform="rotate(-20)"/><path d="M12 -2 V -50 Q 30 -40 34 -24" stroke="{color}" stroke-width="5" fill="none" stroke-linecap="round"/>', x, y, s)

def daisy(x, base, h=260, s=1, petal='#ffd34d', mid='#e8742c'):
    head = ''.join(f'<ellipse cx="0" cy="-44" rx="22" ry="44" fill="{F(petal)}" transform="rotate({a*30})"/>' for a in range(12))
    return g(f'<path d="M0 0 Q 14 {-h/2} 0 {-h}" stroke="{F("#4f8f2c", "cyl")}" stroke-width="16" fill="none"/>'
             f'<path d="M4 {-h*0.4} Q 60 {-h*0.55} 80 {-h*0.45} Q 50 {-h*0.35} 4 {-h*0.36} Z" fill="{F("#5fa83a")}"/>'
             + g(head + f'<circle cx="0" cy="0" r="38" fill="{F(mid)}"/>', 0, -h, 1, 0, ), x, base, s)

def blades(pts, color='#4f8f2c'):
    return ''.join(f'<path d="M{x-14} {y} Q {x-6} {y-h*0.6} {x+8} {y-h} Q {x+6} {y-h*0.5} {x+14} {y} Z" fill="{F(color, "cyl")}"/>' for x, y, h in pts)

def anthill(x, base, s=1, snow=False, door=True, ddx=0):
    d = (f'<ellipse cx="0" cy="-70" rx="56" ry="62" fill="{F("#8d5a2b")}"/><ellipse cx="0" cy="-66" rx="44" ry="50" fill="{F("#b97a45", "vert")}"/>'
         f'<path d="M0 -114 V -18 M-36 -66 H 36" stroke="#8d5a2b" stroke-width="5"/><circle cx="26" cy="-60" r="7" fill="{F("#f2b134")}"/>') if door else ''
    d = g(d, ddx, 0)
    top = f'<path d="M-240 0 Q -170 -230 0 -240 Q 170 -230 240 0 Z" fill="{F("#c9925a")}"/>'
    sn = f'<path d="M-170 -150 Q -110 -232 0 -240 Q 110 -232 170 -150 Q 120 -170 70 -150 Q 20 -176 -30 -150 Q -90 -176 -170 -150 Z" fill="#ffffff"/>' if snow else ''
    specks = ''.join(f'<circle cx="{px}" cy="{py}" r="5" fill="#a8743f"/>' for px, py in ((-150, -60), (-100, -150), (120, -120), (170, -40), (-60, -200), (60, -200)))
    return g(shadow(0, 0, 230, 26, .2) + top + specks + sn + d, x, base, s)

# 1. Summer: Grasshopper sings on a flower, Ant carries a grain of corn
s = Scene(sky='#bfe6fa')
s.add(sun(1060, 120, 62), cloud(140, 110, .9), cloud(620, 80, .7))
s.add('<path d="M0 470 Q 300 410 650 460 T 1200 440 V 800 H 0 Z" fill="%s"/>' % F('#a7d36a', 'vert'))
s.add(ground('#8cc95a', 600))
s.add(blades([(60, 640, 150), (110, 650, 110), (1120, 640, 160), (1160, 660, 120), (980, 650, 100)]))
s.add(daisy(560, 640, 240, 1.3, '#ffd34d'), daisy(860, 620, 140, .9, '#f28bb8', '#f2b134'), daisy(1060, 610, 120, .8, '#ffffff', '#f2b134'))
s.add(grasshopper(560, 368, .82, mouth='open'))
s.add(note(720, 200, 1.1), note(800, 140, .9, '#d7263d'), note(660, 120, .8, '#2f6fd1'))
s.add(ant(250, 740, .95, grain=True))
s.add(blades([(20, 810, 120), (420, 805, 90), (720, 810, 110)], '#5fa83a'))
s.save(SLUG, 'grasshopper-singing-while-ant-carries-grain-summer-meadow', 'A green grasshopper singing on a flower while a busy red ant carries a golden grain across a sunny summer meadow')

# 2. Winter: a cold Grasshopper knocks at Ant's door
s = Scene(sky='#c9d9e8')
s.add(cloud(120, 110, 1, '#eef3f8'), cloud(760, 90, .9, '#eef3f8'))
s.add('<path d="M0 470 Q 300 420 650 460 T 1200 440 V 800 H 0 Z" fill="%s"/>' % F('#e6eef5', 'vert'))
s.add(ground('#f6f9fc', 620))
s.add(anthill(880, 680, 1.15, snow=True, ddx=-110))
s.add(grasshopper(540, 720, 1.05, mouth='wobbly', worried=True, scarf=True, knock=True))
s.add('<path d="M400 470 q -10 10 0 20 q 10 10 0 20 M370 500 q -10 10 0 20 q 10 10 0 20" stroke="#7fb0d8" stroke-width="5" fill="none" stroke-linecap="round"/>')
s.add('<text x="700" y="360" font-family="Trebuchet MS, Arial" font-size="34" font-weight="bold" fill="#8a5a2b" opacity=".8">knock knock</text>')
s.add(''.join(f'<circle cx="{x}" cy="{y}" r="6" fill="#ffffff"/>' for x, y in ((60, 260), (200, 360), (330, 220), (500, 300), (640, 210), (900, 300), (1050, 220), (1150, 360), (980, 140), (420, 150))))
s.add(f'<path d="M0 780 Q 300 760 600 790 T 1200 770 V 800 H 0 Z" fill="#ffffff"/>')
s.save(SLUG, 'cold-grasshopper-knocking-at-ant-nest-door-in-winter-snow', 'A shivering grasshopper with a scarf knocking at the little round door of the ant nest in a snowy winter meadow')

# 3. Next summer: Grasshopper and Ant carry seeds together
s = Scene(sky='#bfe6fa')
s.add(sun(140, 120, 58), cloud(560, 90, .8), cloud(900, 130, .7))
s.add('<path d="M0 470 Q 300 410 650 460 T 1200 440 V 800 H 0 Z" fill="%s"/>' % F('#a7d36a', 'vert'))
s.add(ground('#8cc95a', 600))
s.add(anthill(1000, 660, .95))
s.add(daisy(80, 640, 160, .9, '#f28bb8', '#f2b134'))
s.add(grasshopper(360, 730, .95, seed=True))
s.add(ant(700, 735, .9, grain=True))
s.add(note(470, 360, .9), note(540, 300, .8, '#d7263d'))
s.add(blades([(20, 810, 120), (560, 805, 90), (860, 810, 110), (1180, 800, 120)], '#5fa83a'))
s.save(SLUG, 'grasshopper-and-ant-carrying-seeds-together-in-summer', 'The grasshopper and the ant smiling and carrying seeds together toward the ant nest on a sunny summer day')
print('ok')
