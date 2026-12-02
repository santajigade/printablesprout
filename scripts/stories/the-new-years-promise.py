import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-new-years-promise'
NORA = dict(skin='#c98e6a', hair='#2e1d14', shirt='#e5607f', pants='#3d5a80', shoes='#8e6bbf', pony=True)
THEO = dict(skin='#c98e6a', hair='#2e1d14', shirt='#43a047', pants='#f2b134', shoes='#3d6fb8', pony=False)
MOM = dict(skin='#c98e6a', hair='#2e1d14', top='#3d6fb8', skirt='#3b3550', glasses=False, bun=True)
DAD = dict(skin='#b97a56', hair='#1f1a16', top='#f2b134', skirt='#4a4a5a', glasses=True, bun=False)
FONT = 'font-family="Trebuchet MS, Segoe UI, Arial, sans-serif"'

def star(x, y, r=14, c='#f2b134', stroke=''):
    pts = ' '.join(f'{x + (r if i % 2 == 0 else r*0.45) * math.cos(-math.pi/2 + i*math.pi/5):.1f},{y + (r if i % 2 == 0 else r*0.45) * math.sin(-math.pi/2 + i*math.pi/5):.1f}' for i in range(10))
    st = f' stroke="{stroke}" stroke-width="2"' if stroke else ''
    return f'<polygon points="{pts}" fill="{c}"{st}/>'

def hat(top=-318, w=34, h=92, c='#8e6bbf', stripe='#f2b134'):
    return (f'<path d="M{-w} {top} L 0 {top-h} L {w} {top} Z" fill="{F(c, "cyl")}"/>'
            f'<path d="M{-w*0.62:.0f} {top-h*0.36:.0f} L {w*0.62:.0f} {top-h*0.36:.0f} M{-w*0.3:.0f} {top-h*0.68:.0f} L {w*0.3:.0f} {top-h*0.68:.0f}" stroke="{stripe}" stroke-width="7"/>'
            f'<circle cx="0" cy="{top-h}" r="12" fill="{F("#ffffff")}"/>')

def big_card():
    """Nora's yellow card, full of big dreams, held up in the raised hand."""
    lines = ''.join(f'<path d="M{44} {-372 + i*14} q 20 -6 40 0 t 40 0" stroke="#7a5a2a" stroke-width="3" fill="none"/>' for i in range(7))
    return (f'<g transform="rotate(8 100 -330)"><rect x="34" y="-400" width="140" height="120" rx="8" fill="{F("#ffe08a", "vert")}"/>{lines}'
            f'<circle cx="150" cy="-298" r="10" fill="#e8742c"/><path d="M150 -309 v -6" stroke="#43a047" stroke-width="3"/>'
            f'<path d="M44 -294 h 26 l 6 8 h -32 Z" fill="#3d6fb8"/></g>')

def crayon(x1, y1, x2, y2, c='#f2b134'):
    return f'<path d="M{x1} {y1} L {x2} {y2}" stroke="{c}" stroke-width="12" stroke-linecap="round"/><circle cx="{x2}" cy="{y2}" r="4" fill="{_mix(c, -.3)}"/>'

def streamers(y=40, colors=('#e5607f', '#f2b134', '#3d6fb8', '#43a047', '#8e6bbf')):
    out = ''
    for i, c in enumerate(colors):
        x0 = i * 260 - 40
        out += f'<path d="M{x0} {y} Q {x0+130} {y+80} {x0+260} {y}" stroke="{c}" stroke-width="10" fill="none" stroke-linecap="round"/>'
    return out

def burst(x, y, r, c):
    return ''.join(f'<path d="M{x + r*0.35*math.cos(a):.0f} {y + r*0.35*math.sin(a):.0f} L {x + r*math.cos(a):.0f} {y + r*math.sin(a):.0f}" stroke="{c}" stroke-width="4" stroke-linecap="round"/>' for a in [i*math.pi/6 for i in range(12)])

def night_window(x, y, w, h, snow=False):
    out = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="#ffffff"/>'
           f'<rect x="{x+14}" y="{y+14}" width="{w-28}" height="{h-28}" rx="6" fill="{F("#1f2a5a", "sky")}"/>')
    out += f'<circle cx="{x+w-70}" cy="{y+70}" r="26" fill="{F("#fff4c2")}"/>'
    out += ''.join(f'<circle cx="{x + 30 + (i*97 + i*i*13) % (w-60)}" cy="{y + 40 + (i*61 + i*i*7) % (h-80)}" r="{3 if snow else 2.5}" fill="#ffffff"/>' for i in range(22 if snow else 12))
    return out

def sill_frame(x, y, w, h):
    return f'<rect x="{x+w/2-6}" y="{y+14}" width="12" height="{h-28}" fill="#ffffff"/><rect x="{x}" y="{y+h-8}" width="{w}" height="18" rx="6" fill="{F("#ffffff", "vert")}"/>'

# 1. New Year's Eve at the kitchen table: Nora holds up a card full of big dreams
s = Scene(sky='#f6e2c4')
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="{F("#f6e2c4", "vert")}"/>')
s.add(night_window(820, 90, 300, 240))
s.add(burst(920, 170, 46, '#e5607f'), burst(1010, 230, 34, '#f2b134'), burst(880, 260, 26, '#8fd3ff'))
s.add(sill_frame(820, 90, 300, 240))
s.add(streamers())
s.add(grown_up(200, 770, 1.0, **MOM), g(hat(-384, 32, 86, '#43a047', '#ffffff'), 200, 770))
s.add(grown_up(1000, 790, 1.0, **DAD), g(hat(-384, 32, 86, '#d7263d', '#ffffff'), 1000, 790))
s.add(kid(470, 690, 1.0, arm_up=True, holding=hat(-320, 34, 92, '#8e6bbf') + big_card(), **NORA))
s.add(kid(770, 700, .82, arm_up=True, holding=hat(-320, 34, 92, '#3d6fb8', '#e5607f'), **THEO))
s.add(table(120, 560, 960))
s.add(f'<rect x="250" y="530" width="80" height="34" rx="4" fill="{F("#8fd3ff", "vert")}" transform="rotate(-8 290 547)"/><rect x="360" y="536" width="80" height="30" rx="4" fill="{F("#c5e1a5", "vert")}" transform="rotate(6 400 551)"/>')
s.add(f'<rect x="560" y="490" width="50" height="72" rx="8" fill="{F("#ffffff", "cyl")}"/>' + crayon(570, 494, 562, 452, '#d7263d') + crayon(586, 494, 590, 446, '#3d6fb8') + crayon(600, 494, 612, 454, '#43a047'))
s.add(f'<path d="M820 520 Q 830 566 880 566 H 940 Q 990 566 1000 520 Z" fill="{F("#d7263d", "cyl")}"/>' + ''.join(f'<circle cx="{850 + (i*23) % 130}" cy="{512 - (i*7) % 22}" r="13" fill="{F("#fff8e0")}"/>' for i in range(9)))
s.save(SLUG, 'family-writing-new-years-promise-cards-at-kitchen-table',
       "Nora in a party hat holding a card full of big dreams at the kitchen table on New Year's Eve with Mom, Dad and little brother Theo")

# 2. Nora reads a bedtime book to Theo
s = Scene(sky='#4b5a96')
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="{F("#4b5a96", "vert")}"/>')
s.add(f'<circle cx="1035" cy="380" r="170" fill="#ffe9a8" opacity=".25" filter="url(#soft)"/>')
s.add(night_window(90, 90, 280, 240, snow=True), sill_frame(90, 90, 280, 240))
s.add(f'<rect x="0" y="640" width="1200" height="160" fill="{F("#8a6a9e", "vert")}"/>')
s.add(f'<rect x="340" y="260" width="560" height="320" rx="40" fill="{F("#b97a45", "vert")}"/><rect x="370" y="290" width="500" height="260" rx="26" fill="{F("#d39a62", "vert")}"/>')
s.add(f'<ellipse cx="520" cy="480" rx="120" ry="50" fill="{F("#ffffff")}"/><ellipse cx="740" cy="480" rx="110" ry="46" fill="{F("#ffffff")}"/>')
book = (f'<path d="M0 -176 L -84 -186 L -84 -110 L 0 -100 Z" fill="{F("#ffffff", "vert")}"/><path d="M0 -176 L 84 -186 L 84 -110 L 0 -100 Z" fill="{F("#f4f4f4", "vert")}"/>'
        f'<path d="M0 -176 V -100" stroke="#b0a090" stroke-width="3"/><circle cx="-42" cy="-150" r="16" fill="#8d5a2b"/><circle cx="-48" cy="-154" r="4" fill="#fff"/><circle cx="-36" cy="-154" r="4" fill="#fff"/>'
        + ''.join(f'<path d="M14 {-164 + i*14} H 70" stroke="#9a8f84" stroke-width="3"/>' for i in range(4)))
s.add(kid(560, 700, 1.0, holding=book, **NORA))
s.add(kid(740, 700, .82, **THEO))
s.add(f'<path d="M300 620 Q 620 590 940 620 L 960 770 Q 620 795 280 770 Z" fill="{F("#e5c35a", "vert")}"/>')
for i in range(6):
    s.add(star(360 + i * 105, 670 + (i % 2) * 40, 18, '#ffffff'))
s.add(f'<rect x="980" y="520" width="150" height="230" rx="10" fill="{F("#b97a45", "cyl")}"/><rect x="1030" y="400" width="12" height="120" fill="#8d5a2b"/><path d="M990 400 L 1080 400 L 1060 330 L 1010 330 Z" fill="{F("#ffe08a", "vert")}"/>')
s.save(SLUG, 'girl-reading-bedtime-book-to-little-brother',
       'Nora sitting up in bed reading a picture book to little brother Theo by the glow of a lamp on a snowy night')

# 3. A fridge full of stars: Nora colors the last one while the family cheers
s = Scene(sky='#fbeedd')
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="{F("#fbeedd", "vert")}"/>')
s.add(f'<rect x="0" y="650" width="1200" height="150" fill="{F("#c9a27e", "vert")}"/>')
s.add(window(60, 80, 300, 240, '#ffffff', '#cfe9f7'))
s.add(''.join(f'<circle cx="{90 + (i*61) % 240}" cy="{110 + (i*43) % 180}" r="4" fill="#ffffff"/>' for i in range(14)))
s.add(f'<rect x="740" y="60" width="390" height="700" rx="26" fill="{F("#e9eef2", "cyl")}"/><path d="M740 520 H 1130" stroke="#c4ccd3" stroke-width="5"/><rect x="1100" y="120" width="14" height="160" rx="7" fill="#c4ccd3"/><rect x="1100" y="550" width="14" height="120" rx="7" fill="#c4ccd3"/>')
gx, gy, cell = 800, 210, 40
chart = f'<rect x="{gx-16}" y="{gy-96}" width="{7*cell+28}" height="{6*cell+112}" rx="6" fill="#ffffff" stroke="#d9d0c4" stroke-width="2"/>'
chart += f'<text x="{gx + 7*cell/2 - 2}" y="{gy-56}" text-anchor="middle" {FONT} font-size="28" font-weight="bold" fill="#3d6fb8">JANUARY</text>'
chart += ''.join(f'<text x="{gx + c*cell + 18}" y="{gy-12}" text-anchor="middle" {FONT} font-size="16" font-weight="bold" fill="#8a7f72">{d}</text>' for c, d in enumerate('SMTWTFS'))
for day in range(1, 32):
    k = day + 4; r_, c_ = divmod(k, 7); bx, by = gx + c_*cell, gy + r_*cell
    chart += f'<rect x="{bx}" y="{by}" width="{cell-4}" height="{cell-4}" rx="4" fill="#ffffff" stroke="#b9b0a4" stroke-width="2"/>'
    if day == 14: continue
    if day == 31: chart += star(bx + 18, by + 18, 14, '#ffe08a', '#d9a400'); continue
    chart += star(bx + 18, by + 18, 14, ('#f2b134', '#e5607f', '#43a047', '#3d6fb8', '#8e6bbf')[day % 5])
s.add(chart, f'<rect x="{gx+7*cell/2-30}" y="{gy-106}" width="60" height="20" rx="3" fill="#bfe3f5" opacity=".9"/>')
s.add(grown_up(130, 780, 1.0, **DAD), grown_up(340, 790, 1.0, **MOM))
s.add(kid(520, 780, .82, arm_up=True, **THEO))
s.add(kid(700, 718, 1.05, arm_up=True, holding=crayon(68, -236, 112, -282, '#f2b134'), **NORA))
for i in range(18):
    cx_, cy_ = 120 + (i*67) % 560, 90 + (i*53) % 260
    s.add(f'<rect x="{cx_}" y="{cy_}" width="14" height="8" rx="2" fill="{("#e5607f", "#f2b134", "#43a047", "#3d6fb8", "#8e6bbf")[i % 5]}" transform="rotate({(i*37) % 180} {cx_} {cy_})"/>')
s.save(SLUG, 'girl-coloring-last-star-on-goal-chart-family-cheering',
       'Nora coloring the last star on a January goal chart full of stars on the fridge while Mom, Dad and Theo cheer')
print('ok')
