import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-screen-time-timer'
OWEN = dict(skin='#c98d63', hair='#2e1d14', shirt='#43a047', pants='#3d5a80', shoes='#e8742c', pony=False)
LILY = dict(skin='#c98d63', hair='#2e1d14', shirt='#f28bb4', pants='#8e6bbf', shoes='#f2b134', pony=True)
DAD = dict(skin='#b97c55', hair='#2e1d14', top='#3d6fb8', skirt='#4a4a58', glasses=True, bun=False)
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
TIMER = '#d7263d'

def room(floor_y=600, wall='#fdf1dc', dots='#f6dfb8'):
    out = f'<rect x="0" y="0" width="1200" height="{floor_y}" fill="{F(wall, "vert")}"/>'
    out += ''.join(f'<path d="M{xx} 0 V {floor_y}" stroke="{dots}" stroke-width="10"/>' for xx in range(60, 1200, 120))
    out += f'<rect x="0" y="{floor_y}" width="1200" height="{800-floor_y}" fill="{F("#c9925a", "vert")}"/>' + ''.join(f'<path d="M0 {yy} H 1200" stroke="#b37d48" stroke-width="3"/>' for yy in range(floor_y + 50, 800, 60))
    return out + f'<rect x="0" y="{floor_y-16}" width="1200" height="18" fill="#ffffff"/>'

def frown(x, base, s=1):
    """Cover the kid's smile with a small grumpy mouth (kid head is at -268, mouth at -242)."""
    return g(f'<ellipse cx="0" cy="-240" rx="18" ry="9" fill="{OWEN["skin"]}"/><path d="M-12 -234 Q 0 -246 12 -234" stroke="{INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>'
             f'<path d="M-30 -288 L -10 -282 M10 -282 L 30 -288" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>', x, base, s)

def tablet(x, y, w=120, h=84, r=0):
    pup = (f'<circle cx="{w*0.12:.0f}" cy="{-h*0.05:.0f}" r="13" fill="#e3c08f"/><circle cx="{w*0.12:.0f}" cy="{-h*0.05:.0f}" r="17" fill="none" stroke="#bfe6ff" stroke-width="3"/>'
           f'<circle cx="{-w*0.25:.0f}" cy="{h*0.12:.0f}" r="10" fill="#f2b134"/><circle cx="{w*0.3:.0f}" cy="{-h*0.22:.0f}" r="3" fill="#fff"/><circle cx="{-w*0.05:.0f}" cy="{-h*0.28:.0f}" r="2.5" fill="#fff"/>')
    return g(f'<rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" rx="10" fill="{F("#3a3a46", "vert")}"/><rect x="{-w/2+8}" y="{-h/2+8}" width="{w-16}" height="{h-16}" rx="5" fill="{F("#2a4f8f", "vert")}"/>{pup}', x, y, 1, r)

def red_timer(x, y, s=1):
    ticks = ''.join(f'<path d="M{28*math.cos(a/12*6.283):.1f} {-40+28*math.sin(a/12*6.283):.1f} L {34*math.cos(a/12*6.283):.1f} {-40+34*math.sin(a/12*6.283):.1f}" stroke="#ffffff" stroke-width="3"/>' for a in range(12))
    return g(shadow(0, 0, 44, 8, .2) + f'<ellipse cx="0" cy="-36" rx="46" ry="40" fill="{F(TIMER)}"/><rect x="-36" y="-6" width="72" height="10" rx="5" fill="{_mix(TIMER, -.25)}"/>'
             f'<circle cx="0" cy="-40" r="24" fill="#fff4f4" opacity=".25"/>{ticks}<path d="M0 -40 L 0 -64" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="-8" y="-84" width="16" height="10" rx="3" fill="#3a2a20"/>', x, y, s)

def bubble(x, y, w, h, text, size=34, tail_dx=-40, color='#ffffff'):
    return (f'<rect x="{x-w/2}" y="{y-h/2}" width="{w}" height="{h}" rx="{h/2}" fill="{color}" stroke="#e0d3c0" stroke-width="3"/>'
            f'<path d="M{x+tail_dx-14} {y+h/2-4} L {x+tail_dx} {y+h/2+30} L {x+tail_dx+14} {y+h/2-4} Z" fill="{color}"/>'
            f'<text x="{x}" y="{y+size*0.35:.0f}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="#3a2a20">{text}</text>')

def couch(x, base, w=520, c='#2a9d8f'):
    return (shadow(x + w/2, base, w*0.55, 16, .2) + f'<rect x="{x}" y="{base-250}" width="{w}" height="150" rx="40" fill="{F(c, "vert")}"/>'
            f'<rect x="{x+20}" y="{base-130}" width="{w-40}" height="90" rx="24" fill="{F(_mix(c, .1), "vert")}"/>'
            f'<rect x="{x-20}" y="{base-180}" width="70" height="160" rx="30" fill="{F(_mix(c, -.08), "cyl")}"/><rect x="{x+w-50}" y="{base-180}" width="70" height="160" rx="30" fill="{F(_mix(c, -.08), "cyl")}"/>'
            f'<rect x="{x+20}" y="{base-40}" width="18" height="40" fill="#6b4a2f"/><rect x="{x+w-38}" y="{base-40}" width="18" height="40" fill="#6b4a2f"/>')

def wall_clock(x, y):
    return f'<circle cx="{x}" cy="{y}" r="52" fill="{F("#ffffff")}" stroke="#8d5a2b" stroke-width="8"/><path d="M{x} {y} V {y-32} M{x} {y} L {x+22} {y+8}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'

def basket(x, base, with_tablet=True):
    t = tablet(x, base - 70, 100, 70, -8) if with_tablet else ''
    weave = ''.join(f'<path d="M{x-70} {yy} H {x+70}" stroke="#a8713f" stroke-width="3"/>' for yy in range(base - 56, base, 18))
    return shadow(x, base, 80, 12, .2) + t + f'<path d="M{x-80} {base-70} H {x+80} L {x+66} {base} H {x-66} Z" fill="{F("#e0b071", "cyl")}"/>' + weave + \
        f'<text x="{x}" y="{base-24}" text-anchor="middle" font-family="{FONT}" font-size="20" font-weight="bold" fill="#7a4e2d">SCREENS</text>'

# 1. Owen does not want to stop his game
s = Scene(bg='#fdf1dc')
s.add(room())
s.add(window(120, 120, 240, 200, '#ffffff', '#bfe3f5'), wall_clock(980, 150))
s.add(couch(80, 640, 560))
s.add(kid(470, 730, 1.15, **OWEN))
s.add(frown(470, 730, 1.15))
s.add(tablet(470, 610, 130, 90))
s.add(grown_up(880, 740, 1.05, **DAD))
s.add(bubble(870, 230, 280, 80, "Time's up!", 38, -20))
s.add(bubble(330, 300, 380, 80, 'One more minute!', 36, 60))
s.save(SLUG, 'boy-playing-tablet-game-on-couch-not-wanting-to-stop', 'Owen holding a tablet game in front of the couch with a grumpy face while Dad says time is up')

# 2. The family makes a screen plan at the kitchen table
s = Scene(bg='#e8f4ea')
s.add(room(600, '#e8f4ea', '#d3ead7'))
poster = (f'<rect x="250" y="60" width="560" height="330" rx="12" fill="#ffffff" stroke="#e0d3c0" stroke-width="4"/>'
          f'<text x="530" y="118" text-anchor="middle" font-family="{FONT}" font-size="40" font-weight="bold" fill="{TIMER}">OUR SCREEN PLAN</text>')
rows = (('#d7263d', 'Timer rings = game time ends'), ('#f2b134', 'No screens at dinner'), ('#3d6fb8', 'No screens 1 hour before bed'), ('#43a047', 'Screens off? Play List time!'))
for i, (c, t) in enumerate(rows):
    yy = 170 + i * 56
    poster += f'<circle cx="290" cy="{yy}" r="16" fill="{F(c)}"/><text x="320" y="{yy+10}" font-family="{FONT}" font-size="28" fill="#3a2a20">{t}</text>'
s.add(poster)
s.add(kid(310, 690, 1.0, **OWEN, arm_up=True))
s.add(kid(470, 690, .82, **LILY))
s.add(grown_up(900, 740, 1.0, **DAD))
s.add(table(180, 520, 840))
s.add(red_timer(640, 520, 1.1))
s.add(f'<rect x="740" y="490" width="140" height="32" rx="4" fill="#ffffff" transform="rotate(-4 810 506)"/>')
s.add(''.join(f'<rect x="{x}" y="496" width="12" height="44" rx="5" fill="{c}" transform="rotate(70 {x} 516)"/>' for x, c in ((300, '#d7263d'), (330, '#3d6fb8'), (360, '#f2b134'))))
s.save(SLUG, 'boy-and-dad-making-family-screen-plan-with-red-timer', 'Owen, Dad and Lily at the kitchen table with a screen plan poster on the wall and a red timer')

# 3. Owen and Lily blast off in a cardboard box rocket
s = Scene(bg='#e6ecfb')
s.add(room(600, '#e6ecfb', '#d5ddf5'))
s.add(window(860, 110, 240, 200, '#ffffff', '#bfe3f5'))
s.add(kid(500, 610, 1.0, **OWEN, arm_up=True))
s.add(kid(660, 610, .85, **LILY, arm_up=True))
BOX = '#c99a5f'
s.add(shadow(580, 720, 260, 20, .22))
s.add(f'<path d="M330 450 L 830 450 L 830 720 L 330 720 Z" fill="{F(BOX, "cyl")}"/>')
s.add(f'<circle cx="440" cy="590" r="58" fill="#ffffff"/><circle cx="440" cy="590" r="44" fill="#bfe3f5"/>')
s.add(''.join(f'<path d="M{x} {y-16} L {x+5} {y-5} L {x+16} {y} L {x+5} {y+5} L {x} {y+16} L {x-5} {y+5} L {x-16} {y} L {x-5} {y-5} Z" fill="#f2b134"/>' for x, y in ((560, 520), (640, 640), (760, 520), (720, 690), (560, 680))))
s.add(f'<circle cx="680" cy="580" r="34" fill="#e3c08f"/><path d="M646 580 A 34 34 0 0 1 714 580" stroke="#bfe6ff" stroke-width="6" fill="none"/><circle cx="670" cy="578" r="4" fill="{INK}"/><circle cx="690" cy="578" r="4" fill="{INK}"/>')
s.add(f'<path d="M830 450 L 935 585 L 830 720 Z" fill="{F(TIMER)}"/><path d="M332 450 L 262 390 L 332 530 Z M332 720 L 262 780 L 332 640 Z" fill="{F(TIMER)}"/>')
s.add(f'<text x="200" y="330" text-anchor="middle" font-family="{FONT}" font-size="34" font-weight="bold" fill="#8e6bbf">5 4 3 2 1</text>')
s.add(f'<text x="580" y="150" text-anchor="middle" font-family="{FONT}" font-size="56" font-weight="bold" fill="#3d6fb8">BLAST OFF!</text>')
s.add(table(960, 520, 220), basket(1070, 520))
s.add(red_timer(110, 740, 1.0))
s.save(SLUG, 'boy-and-sister-playing-in-cardboard-box-rocket', 'Owen and Lily sitting in a cardboard box rocket with a round window and drawn stars while the tablet rests in the screen basket')
print('ok')
