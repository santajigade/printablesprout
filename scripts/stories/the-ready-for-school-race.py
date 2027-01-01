import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _eyes, _cheeks, _shine; from animals import sitter
SLUG = 'the-ready-for-school-race'
SKIN, HAIR = '#a86b45', '#2a1d16'
PJ = dict(skin=SKIN, hair=HAIR, shirt='#f28bb4', pants='#f28bb4', shoes=SKIN, pony=True)
SCHOOL = dict(skin=SKIN, hair=HAIR, shirt='#2a9d8f', pants='#3d5a80', shoes='#e8742c', pony=True)
COAT = dict(skin=SKIN, hair=HAIR, shirt='#d7263d', pants='#3d5a80', shoes='#6d4c41', pony=True)
DAD = dict(skin='#9c6340', hair='#1f1712', top='#3d6fb8', skirt='#4a4f5c', glasses=True, bun=False)
CAT = '#f2a65a'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'

def room(floor_y=600, wall='#fdeccd', stripe='#f6dcae'):
    out = f'<rect x="0" y="0" width="1200" height="{floor_y}" fill="{F(wall, "vert")}"/>'
    out += ''.join(f'<rect x="{xx}" y="0" width="26" height="{floor_y}" fill="{stripe}" opacity=".55"/>' for xx in range(30, 1200, 110))
    out += f'<rect x="0" y="{floor_y}" width="1200" height="{800-floor_y}" fill="{F("#c99a68", "vert")}"/>' + ''.join(f'<path d="M0 {yy} H 1200" stroke="#b5875a" stroke-width="3"/>' for yy in range(floor_y + 50, 800, 60))
    out += f'<rect x="0" y="{floor_y-16}" width="1200" height="18" fill="#ffffff"/>'
    return out

def snow_window(x, y, w=280, h=230):
    flakes = ''.join(f'<circle cx="{x+30+(i*53)%(w-50)}" cy="{y+28+(i*37)%(h-90)}" r="4" fill="#ffffff"/>' for i in range(14))
    return (window(x, y, w, h, '#ffffff', '#cfe6f7') +
            f'<path d="M{x+14} {y+h-70} Q {x+w*0.35} {y+h-100} {x+w*0.6} {y+h-78} T {x+w-14} {y+h-84} V {y+h-14} H {x+14} Z" fill="#ffffff"/>' + flakes
            + f'<rect x="{x+w/2-5}" y="{y+14}" width="10" height="{h-28}" fill="#ffffff"/><rect x="{x+14}" y="{y+h/2-5}" width="{w-28}" height="10" fill="#ffffff"/>')

def clock(x, y, r=52, hour=7.75):
    ticks = ''.join(f'<circle cx="{x+math.cos(a)*(r-13):.1f}" cy="{y+math.sin(a)*(r-13):.1f}" r="4" fill="{INK}"/>' for a in [i*math.pi/6 for i in range(12)])
    ha = (hour % 12) / 12 * 2 * math.pi - math.pi / 2
    ma = (hour % 1) * 2 * math.pi - math.pi / 2
    return (f'<circle cx="{x}" cy="{y}" r="{r+8}" fill="{F("#43a047")}"/><circle cx="{x}" cy="{y}" r="{r}" fill="#fffdf6"/>' + ticks +
            f'<path d="M{x} {y} L {x+math.cos(ma)*(r-16):.1f} {y+math.sin(ma)*(r-16):.1f}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M{x} {y} L {x+math.cos(ha)*(r-28):.1f} {y+math.sin(ha)*(r-28):.1f}" stroke="{INK}" stroke-width="7" stroke-linecap="round"/><circle cx="{x}" cy="{y}" r="6" fill="{INK}"/>')

def sock(x, y, r=0, c='#8e6bbf'):
    return g(f'<path d="M-9 -30 H 9 V 6 Q 9 14 18 14 H 24 Q 32 14 32 22 Q 32 30 24 30 H -2 Q -9 30 -9 22 Z" fill="{F(c)}"/><path d="M-9 -22 H 9 M-9 -14 H 9" stroke="#ffffff" stroke-width="3" opacity=".8"/>', x, y, 1, r)

def cat(x, base, s=.55, flip=False):
    return sitter(x, base, s, CAT, '#fff3e0', ears='pointy', flip=flip)

def lena(x, base, s=1, outfit=PJ, arm_up=False, holding=''):
    return kid(x, base, s, arm_up=arm_up, holding=holding, **outfit)

def beanie(c='#f2b134'):
    return (f'<path d="M-64 -292 C -66 -362 66 -362 64 -292 Z" fill="{F(c)}"/><rect x="-68" y="-300" width="136" height="24" rx="12" fill="{F(_mix(c, -.15), "cyl")}"/>'
            f'<circle cx="0" cy="-350" r="18" fill="{F("#ffffff")}"/>')

def straps(c='#8e6bbf'):
    return f'<path d="M-24 -186 Q -34 -140 -30 -98 M24 -186 Q 34 -140 30 -98" stroke="{c}" stroke-width="11" fill="none" stroke-linecap="round"/>'

def mittens(c='#f2b134'):
    return f'<circle cx="-54" cy="-104" r="16" fill="{F(c)}"/><circle cx="68" cy="-236" r="16" fill="{F(c)}"/>'

def backpack_peek(x, base, s=1, c='#8e6bbf'):
    return g(f'<rect x="-60" y="-184" width="120" height="100" rx="26" fill="{F(c)}"/>', x, base, s)

def fridge(x, y, w=250, h=520):
    return (shadow(x + w / 2, y + h + 4, w * 0.55, 14, .2) +
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="{F("#eef2f6", "vert")}"/><path d="M{x} {y+170} H {x+w}" stroke="#c6ced8" stroke-width="5"/>'
            f'<rect x="{x+w-34}" y="{y+70}" width="12" height="80" rx="6" fill="#aab4c0"/><rect x="{x+w-34}" y="{y+200}" width="12" height="110" rx="6" fill="#aab4c0"/>')

def step_icon(kind, x, y):
    if kind == 'sink':
        return f'<rect x="{x-18}" y="{y-6}" width="36" height="16" rx="6" fill="#4f86c6"/><path d="M{x} {y-6} V {y-18} H {x+10}" stroke="#4f86c6" stroke-width="4" fill="none"/><circle cx="{x+10}" cy="{y-10}" r="3" fill="#4f86c6"/>'
    if kind == 'shirt':
        return f'<path d="M{x-16} {y-14} L {x-6} {y-18} Q {x} {y-12} {x+6} {y-18} L {x+16} {y-14} L {x+20} {y-4} L {x+12} {y-2} V {y+16} H {x-12} V {y-2} L {x-20} {y-4} Z" fill="#2a9d8f"/>'
    if kind == 'bowl':
        return f'<path d="M{x-20} {y-4} H {x+20} Q {x+18} {y+16} {x} {y+16} Q {x-18} {y+16} {x-20} {y-4} Z" fill="#e8742c"/><circle cx="{x-6}" cy="{y-8}" r="4" fill="#f2b134"/><circle cx="{x+5}" cy="{y-9}" r="4" fill="#f2b134"/>'
    if kind == 'brush':
        return f'<rect x="{x-20}" y="{y}" width="34" height="8" rx="4" fill="#43a047" transform="rotate(-30 {x} {y})"/><rect x="{x+8}" y="{y-10}" width="14" height="10" rx="3" fill="#ffffff" stroke="#9aa7c7" stroke-width="2" transform="rotate(-30 {x} {y})"/>'
    if kind == 'boot':
        return f'<path d="M{x-10} {y-18} H {x+6} V {y+2} H {x+16} Q {x+20} {y+2} {x+20} {y+8} V {y+14} H {x-10} Z" fill="#6d4c41"/>'
    if kind == 'bag':
        return f'<rect x="{x-14}" y="{y-14}" width="28" height="30" rx="8" fill="#8e6bbf"/><path d="M{x-7} {y-14} Q {x} {y-24} {x+7} {y-14}" stroke="#8e6bbf" stroke-width="4" fill="none"/>'
    return ''

STOPS = ['sink', 'shirt', 'bowl', 'brush', 'boot', 'bag']

def race_car(x, y, s=1):
    return g(f'<rect x="-26" y="-16" width="52" height="18" rx="8" fill="{F("#d7263d")}"/><path d="M-12 -16 Q -6 -30 8 -30 Q 16 -30 18 -16 Z" fill="{F("#d7263d")}"/>'
             f'<path d="M-6 -17 Q -2 -26 6 -26 Q 12 -26 13 -17 Z" fill="#cfe6f7"/><circle cx="-14" cy="4" r="8" fill="{INK}"/><circle cx="14" cy="4" r="8" fill="{INK}"/>'
             f'<circle cx="-14" cy="4" r="3" fill="#ffffff"/><circle cx="14" cy="4" r="3" fill="#ffffff"/>', x, y, s)

def finish_flag(x, y):
    sq = ''.join(f'<rect x="{x+4+(i%4)*8}" y="{y-40+(i//4)*8}" width="8" height="8" fill="{INK if (i + i//4) % 2 == 0 else "#ffffff"}"/>' for i in range(12))
    return f'<path d="M{x} {y+10} V {y-42}" stroke="{INK}" stroke-width="4"/>' + sq

def chart(x, y, car_at=0, w=200, h=300):
    """Race track paper on the fridge: 6 picture stops winding down, a start and a finish flag."""
    pts = [(x + 50, y + 60), (x + 150, y + 90), (x + 60, y + 135), (x + 150, y + 170), (x + 60, y + 210), (x + 150, y + 245)]
    path = 'M' + ' L '.join(f'{px} {py}' for px, py in pts)
    out = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="#fffdf6" transform="rotate(-2 {x+w/2} {y+h/2})"/>'
           f'<circle cx="{x+w/2}" cy="{y+6}" r="9" fill="{F("#d7263d")}"/>'
           f'<text x="{x+w/2}" y="{y+34}" text-anchor="middle" font-family="{FONT}" font-size="18" font-weight="bold" fill="#3d6fb8">READY RACE</text>'
           f'<path d="{path}" stroke="#9aa7c7" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
           f'<path d="{path}" stroke="#ffffff" stroke-width="3" fill="none" stroke-dasharray="8 8"/>')
    for (px, py), k in zip(pts, STOPS):
        out += f'<circle cx="{px}" cy="{py}" r="24" fill="#ffffff" stroke="#f2b134" stroke-width="4"/>' + step_icon(k, px, py)
    out += finish_flag(x + 170, y + 290)
    if car_at is not None:
        cx, cy = (pts[car_at] if car_at < len(pts) else (x + 150, y + 282))
        out += race_car(cx - 4, cy + 30 if car_at < len(pts) else cy, .8)
    return out

def chair_with_clothes(x, base):
    return (shadow(x, base, 80, 12, .2) +
            f'<rect x="{x-70}" y="{base-300}" width="20" height="300" rx="8" fill="{F("#b97a45", "cyl")}"/><rect x="{x+50}" y="{base-140}" width="20" height="140" rx="8" fill="{F("#b97a45", "cyl")}"/>'
            f'<rect x="{x-74}" y="{base-160}" width="150" height="24" rx="8" fill="{F("#d39a62", "vert")}"/>'
            f'<path d="M{x-60} {base-160} Q {x-64} {base-200} {x-40} {base-206} H {x+40} Q {x+60} {base-200} {x+56} {base-160} Z" fill="{F("#2a9d8f")}"/>'
            f'<rect x="{x-52} " y="{base-232}" width="100" height="28" rx="10" fill="{F("#3d5a80")}"/>'
            + sock(x + 30, base - 128, 0, '#f2b134') + sock(x - 30, base - 128, 0, '#f2b134'))

def bus(x, base, s=1):
    wins = ''.join(f'<rect x="{-150+i*62}" y="-130" width="46" height="40" rx="6" fill="#cfe6f7"/>' for i in range(5))
    return g(shadow(0, 0, 180, 14, .2) + f'<rect x="-170" y="-150" width="350" height="130" rx="22" fill="{F("#f2b134", "vert")}"/><path d="M-170 -70 H 180" stroke="{INK}" stroke-width="5"/>'
             + wins + f'<rect x="150" y="-130" width="24" height="60" rx="6" fill="#cfe6f7"/><circle cx="-100" cy="-16" r="24" fill="{INK}"/><circle cx="110" cy="-16" r="24" fill="{INK}"/>'
             f'<circle cx="-100" cy="-16" r="9" fill="#9aa7c7"/><circle cx="110" cy="-16" r="9" fill="#9aa7c7"/><circle cx="176" cy="-40" r="8" fill="#fff4b0"/>', x, base, s)

def snowman(x, base, s=1):
    return g(shadow(0, 0, 60, 10, .2) + f'<circle cx="0" cy="-50" r="50" fill="{F("#ffffff")}"/><circle cx="0" cy="-128" r="36" fill="{F("#ffffff")}"/>'
             f'<circle cx="-12" cy="-134" r="4" fill="{INK}"/><circle cx="12" cy="-134" r="4" fill="{INK}"/><path d="M0 -126 L 24 -120 L 0 -118 Z" fill="#e8742c"/>'
             f'<path d="M-12 -112 Q 0 -104 12 -112" stroke="{INK}" stroke-width="3" fill="none"/><path d="M-34 -98 Q 0 -86 34 -98" stroke="#43a047" stroke-width="12" fill="none" stroke-linecap="round"/>'
             f'<circle cx="0" cy="-66" r="4" fill="{INK}"/><circle cx="0" cy="-42" r="4" fill="{INK}"/>', x, base, s)

# 1. The slow, slow morning: one sock on, watching snow, Dad points to the clock
s = Scene(sky='#fdeccd', bg='#fdeccd')
s.add(room())
s.add(snow_window(150, 90))
s.add(clock(700, 150, hour=7.75))
s.add(cat(250, 700, .6))
s.add(lena(470, 730, 1.0, PJ, arm_up=True))
s.add(sock(540, 500, 20))
s.add(sock(430, 724, -70, '#8e6bbf'))
s.add(grown_up(930, 770, 1.0, **DAD))
s.save(SLUG, 'girl-in-pajamas-holding-one-sock-slow-school-morning-dad-and-clock',
       'Lena in pink pajamas holds up one purple sock and looks at the snow while her orange cat sits nearby and Dad waits under the kitchen clock')

# 2. Dad and Lena make a race track chart on the fridge, clothes ready on a chair
s = Scene(sky='#e3f1e6', bg='#e3f1e6')
s.add(room(600, '#e3f1e6', '#cfe7d4'))
s.add(fridge(430, 90))
s.add(chart(455, 110, car_at=None))
s.add(chair_with_clothes(1040, 700))
s.add(lena(330, 740, 1.0, PJ, arm_up=True))
s.add(race_car(402, 500, 1.1))
s.add(grown_up(760, 770, 1.0, **DAD))
s.save(SLUG, 'dad-and-girl-making-morning-routine-race-track-chart-on-fridge',
       'Dad and Lena stand by the fridge with a paper race track that has six picture stops and a red toy car, and her school clothes wait on a chair')

# 3. Ready! Coat, hat and backpack on, time for a snowman before the yellow bus
s = Scene(sky='#cfe6f7', bg='#cfe6f7')
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="{F("#cfe6f7", "sky")}"/>')
s.add(f'<rect x="40" y="120" width="300" height="470" fill="{F("#e07a5f", "vert")}"/><path d="M20 130 L 190 20 L 360 130 Z" fill="{F("#7a4a24")}"/><path d="M20 130 L 190 20 L 360 130" stroke="#ffffff" stroke-width="14" fill="none"/>'
      f'<rect x="130" y="330" width="110" height="260" rx="10" fill="{F("#3d6fb8", "vert")}"/><circle cx="220" cy="460" r="8" fill="#f2b134"/>')
s.add(ground('#ffffff', 580, wave=14))
s.add(''.join(f'<circle cx="{(i*97)%1200}" cy="{30+(i*61)%520}" r="5" fill="#ffffff"/>' for i in range(24)))
s.add(bus(1000, 640, .7))
s.add(snowman(720, 700, .95))
s.add(grown_up(430, 760, 1.0, **DAD))
s.add(backpack_peek(570, 750, 1.0))
s.add(lena(570, 750, 1.0, COAT, arm_up=True, holding=beanie() + straps() + mittens()))
s.save(SLUG, 'girl-ready-for-school-in-snow-coat-backpack-snowman-school-bus',
       'Lena in a red coat, yellow hat and purple backpack cheers next to a little snowman and Dad while the yellow school bus comes down the snowy street')
print('ok')
