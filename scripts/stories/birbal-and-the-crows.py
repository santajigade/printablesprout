import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'birbal-and-the-crows'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
GOLD = '#f2b134'
EMPEROR = dict(skin='#d9a27a', hair='#2b1d14', top='#7a2f6b', skirt='#7a2f6b', glasses=False, bun=False)
BIRBAL = dict(skin='#c98d68', hair='#3a2418', top='#f3e2b8', skirt='#e2c98e', glasses=False, bun=False)
COURTIER_A = dict(skin='#e7b48c', hair='#4a2c1d', top='#2e7d6b', skirt='#24604f', glasses=False, bun=False)
COURTIER_B = dict(skin='#b97a55', hair='#e4e0da', top='#3d5a80', skirt='#2f4566', glasses=True, bun=False)
COURTIER_C = dict(skin='#e0a982', hair='#5a3a24', top='#c8642b', skirt='#9a4a1f', glasses=False, bun=False)
CROW = '#2f3440'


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


def turban(color, jewel=None, plume=False):
    """A wrapped turban that sits on a grown_up head (local coords, head center 0,-334, r 60)."""
    d = _mix(color, -.25)
    out = (f'<path d="M-66 -338 C -76 -420 76 -420 66 -338 C 40 -360 -40 -360 -66 -338 Z" fill="{F(color)}"/>'
           f'<path d="M-62 -356 Q 0 -400 62 -370" stroke="{d}" stroke-width="5" fill="none" stroke-linecap="round"/>'
           f'<path d="M-58 -380 Q 4 -416 52 -396" stroke="{d}" stroke-width="5" fill="none" stroke-linecap="round"/>')
    if jewel:
        out += f'<circle cx="0" cy="-372" r="12" fill="{F(jewel)}" stroke="{GOLD}" stroke-width="4"/>'
    if plume:
        out += f'<path d="M6 -380 C 30 -430 48 -456 70 -470 C 52 -436 40 -414 18 -378 Z" fill="{F("#f7f2e6")}"/>'
    return out


def mustache(color):
    return f'<path d="M-24 -316 Q -12 -326 0 -316 Q 12 -326 24 -316 Q 12 -306 0 -312 Q -12 -306 -24 -316 Z" fill="{color}"/>'


def sash(color=GOLD):
    return f'<path d="M-44 -150 Q 0 -138 44 -150 L 46 -132 Q 0 -120 -46 -132 Z" fill="{F(color, "vert")}"/>'


def emperor(x, base, s=1, laugh=False, **arms):
    out = person(x, base, s, **arms, **EMPEROR)
    extra = sash() + mustache('#2b1d14') + turban('#f7f2e6', '#d7263d', plume=True)
    extra += ''.join(f'<circle cx="0" cy="{y}" r="5" fill="{GOLD}"/>' for y in (-240, -214, -188, -162))
    if laugh:
        extra += f'<path d="M-15 -304 Q 0 -280 15 -304 Z" fill="#8a3a2a"/>'
    return out + g(extra, x, base, s)


def birbal(x, base, s=1, **arms):
    out = person(x, base, s, **arms, **BIRBAL)
    extra = sash('#d7263d') + turban('#e8742c', GOLD)
    return out + g(extra, x, base, s)


def courtier(x, base, s, look, cap='#3d5a80', **arms):
    out = person(x, base, s, **arms, **look)
    return out + g(turban(cap), x, base, s)


def crow(x, y, s=1, flip=False, look_down=False):
    """A friendly sitting crow, side view, facing right (flip faces left)."""
    sc = -1 if flip else 1
    d = _mix(CROW, .25)
    inner = (f'<path d="M-30 10 L -62 30 L -56 4 Z" fill="{F(CROW)}"/>'
             f'<ellipse cx="0" cy="0" rx="36" ry="26" fill="{F(CROW)}"/>'
             f'<path d="M-24 -6 Q 2 -22 22 -2 Q 0 14 -24 -6 Z" fill="{d}"/>'
             f'<circle cx="28" cy="-22" r="20" fill="{F(CROW)}"/>'
             f'<path d="M44 {-24 if not look_down else -18} L 66 {-18 if not look_down else -6} L 44 {-12 if not look_down else -6} Z" fill="{F("#8a8f99")}"/>'
             f'<circle cx="34" cy="-26" r="6" fill="#ffffff"/><circle cx="35" cy="-26" r="3.2" fill="{INK}"/>'
             f'<path d="M-6 24 V 36 M 8 24 V 36" stroke="#5a5040" stroke-width="4" stroke-linecap="round"/>')
    return f'<g transform="translate({x},{y}) scale({sc*s},{s})">{inner}</g>'


def flying_crow(x, y, s=1, flip=False, up=True):
    sc = -1 if flip else 1
    w = -40 if up else 26
    inner = (f'<path d="M-6 -2 Q -30 {w} -64 {w-6} Q -36 {w/2+10} -10 8 Z" fill="{F(CROW)}"/>'
             f'<ellipse cx="0" cy="4" rx="30" ry="14" fill="{F(CROW)}"/><path d="M-26 4 L -50 16 L -46 -2 Z" fill="{F(CROW)}"/>'
             f'<circle cx="28" cy="-2" r="13" fill="{F(CROW)}"/><path d="M38 -4 L 54 0 L 38 4 Z" fill="#8a8f99"/>'
             f'<circle cx="31" cy="-5" r="4" fill="#ffffff"/><circle cx="32" cy="-5" r="2" fill="{INK}"/>'
             f'<path d="M4 -2 Q 20 {w} 40 {w-10} Q 26 {w/2+6} 12 8 Z" fill="{_mix(CROW, .15)}"/>')
    return f'<g transform="translate({x},{y}) scale({sc*s},{s})">{inner}</g>'


def dome(x, base, w=160, color='#f3e8d6'):
    h = w * .9
    return (f'<rect x="{x-w/2}" y="{base-40}" width="{w}" height="40" fill="{F(color, "vert")}"/>'
            f'<path d="M{x-w/2} {base-40} C {x-w/2} {base-40-h*.9} {x-8} {base-40-h*.8} {x} {base-40-h} C {x+8} {base-40-h*.8} {x+w/2} {base-40-h*.9} {x+w/2} {base-40} Z" fill="{F(color)}"/>'
            f'<rect x="{x-3}" y="{base-40-h-34}" width="6" height="36" fill="{GOLD}"/><circle cx="{x}" cy="{base-40-h-36}" r="8" fill="{F(GOLD)}"/>')


def arch_wall(y, h, color='#c8664a', arch='#7a3a2a', step=150, x0=0, x1=1200):
    out = f'<rect x="{x0}" y="{y}" width="{x1-x0}" height="{h}" fill="{F(color, "vert")}"/>'
    for x in range(x0 + 30, x1 - 60, step):
        out += f'<path d="M{x} {y+h-10} V {y+70} Q {x+45} {y+16} {x+90} {y+70} V {y+h-10} Z" fill="{arch}"/>'
    out += f'<rect x="{x0}" y="{y-14}" width="{x1-x0}" height="18" rx="4" fill="{F(_mix(color, .2), "vert")}"/>'
    return out


def speech(x, y, text, w=300, color='#7a2f6b', tail_left=True, size=30):
    tx = x + 60 if tail_left else x + w - 96
    return (f'<rect x="{x}" y="{y}" width="{w}" height="70" rx="30" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<path d="M{tx} {y+68} L {tx-20} {y+104} L {tx+36} {y+68} Z" fill="#ffffff" stroke="#3a2a20" stroke-width="3" stroke-linejoin="round"/><rect x="{tx-2}" y="{y+60}" width="40" height="10" fill="#ffffff"/>'
            f'<text x="{x+w/2}" y="{y+46}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{color}">{text}</text>')


GREEN = ('#4f9a3a', '#6cb04a', '#3f8a32')

# 1. Akbar and Birbal walk in the palace garden while crows sit everywhere
s = Scene(sky='#bfe3f5')
s.add(sun(1080, 110, 50))
s.add(dome(600, 330, 230), dome(360, 330, 120), dome(840, 330, 120))
s.add(arch_wall(330, 170))
s.add(ground('#8cc46a', 500, wave=10))
s.add(f'<path d="M380 800 Q 560 560 620 500 L 700 500 Q 720 600 820 800 Z" fill="{F("#e8d4b0", "vert")}"/>')
s.add(tree(120, 590, .95, GREEN), tree(1090, 600, .95, GREEN))
# fountain
s.add(shadow(600, 560, 120, 18, .18), f'<ellipse cx="600" cy="540" rx="120" ry="28" fill="{F("#d9cbb4")}"/><ellipse cx="600" cy="532" rx="100" ry="20" fill="{F("#7ec8e3")}"/>'
      f'<rect x="590" y="470" width="20" height="62" fill="{F("#d9cbb4", "cyl")}"/><path d="M600 470 Q 570 440 556 500 M600 470 Q 630 440 644 500" stroke="#bfe6f5" stroke-width="6" fill="none" stroke-linecap="round"/>')
# crows on the trees, the wall and the dome
for x, y, f in ((70, 380, False), (170, 350, True), (110, 300, False), (1040, 380, False), (1140, 360, True), (1100, 300, True)):
    s.add(crow(x, y, .7, f))
for x, f in ((530, False), (420, True), (760, True), (900, False), (960, True)):
    s.add(crow(x, 300, .62, f))
s.add(crow(560, 170, .6, False), crow(650, 160, .6, True))
s.add(flying_crow(360, 120, .8), flying_crow(450, 80, .7, up=False), flying_crow(820, 120, .75, True))
s.add(emperor(470, 760, .82, right=(112, -362)))
s.add(birbal(760, 760, .82))
s.add(speech(20, 190, 'How many crows live in my city?', 460, tail_left=False, size=27))
s.save(SLUG, 'emperor-akbar-and-birbal-in-palace-garden-full-of-crows',
       'Emperor Akbar in a purple robe and white turban points up at crows on the palace walls, domes and garden trees while Birbal in an orange turban walks beside him')

# 2. In the court, the courtiers try to count the crows and fail
s = Scene(bg='#f3dcc0')
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="{F("#f3dcc0", "vert")}"/>')
s.add(''.join(f'<rect x="{x}" y="0" width="34" height="600" fill="{F("#e0b98a", "cyl")}"/>' for x in (300, 860)))
# big arched window with crows flying past
s.add(f'<path d="M400 600 V 200 Q 580 30 760 200 V 600 Z" fill="#c8664a"/><path d="M420 590 V 210 Q 580 60 740 210 V 590 Z" fill="{F("#9fd6f0", "sky")}"/>')
s.add(cloud(470, 240, .6), cloud(640, 360, .5))
s.add(flying_crow(500, 180, .7), flying_crow(640, 230, .75, True, False), flying_crow(560, 330, .7, False, False), flying_crow(690, 420, .65, True), flying_crow(480, 450, .6))
s.add(f'<rect x="0" y="600" width="1200" height="200" fill="{F("#b04a5a", "vert")}"/><rect x="0" y="600" width="1200" height="12" fill="{GOLD}"/>')
# a courtier at the window counting on his fingers
s.add(courtier(620, 780, .82, COURTIER_A, '#f2b134', left=(-60, -360), right=(70, -300)))
for i, (tx, ty) in enumerate(((700, 505), (748, 455), (796, 405))):
    s.add(f'<text x="{tx}" y="{ty}" font-family="{FONT}" font-size="{40 - i*6}" font-weight="bold" fill="#2e7d6b">{i+1}</text>')
s.add(f'<text x="700" y="140" font-family="{FONT}" font-size="34" font-weight="bold" fill="#2e7d6b">4, 5... oh no!</text>')
# two puzzled courtiers on the left
s.add(courtier(150, 790, .8, COURTIER_B, '#7ec8e3', right=(60, -390)))
s.add(courtier(320, 800, .76, COURTIER_C, '#43a047'))
s.add(f'<text x="210" y="380" font-family="{FONT}" font-size="64" font-weight="bold" fill="#3d5a80">?</text><text x="370" y="390" font-family="{FONT}" font-size="48" font-weight="bold" fill="#3d5a80" opacity=".75">?</text>')
# the emperor on a low golden platform on the right, chin on his hand
s.add(f'<rect x="860" y="690" width="340" height="40" rx="10" fill="{F(GOLD, "vert")}"/><rect x="880" y="380" width="300" height="320" rx="40" fill="{F("#7a2f6b", "vert")}"/><rect x="900" y="400" width="260" height="280" rx="30" fill="{F("#a04a8a", "vert")}"/>')
s.add(emperor(1030, 700, .8, right=(30, -296)))
s.save(SLUG, 'courtiers-trying-to-count-crows-flying-past-palace-window',
       'A courtier at a tall arched palace window counts crows on his fingers as they fly away, two other courtiers scratch their heads and the emperor waits on his golden platform')

# 3. Birbal gives his exact number and the whole court laughs
s = Scene(bg='#f3dcc0')
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="{F("#f3dcc0", "vert")}"/>')
s.add(f'<path d="M60 560 V 240 Q 170 140 280 240 V 560 Z" fill="#c8664a"/><path d="M76 550 V 250 Q 170 166 264 250 V 550 Z" fill="{F("#9fd6f0", "sky")}"/>')
s.add(f'<rect x="56" y="548" width="228" height="18" rx="5" fill="{F("#e0b98a", "vert")}"/>')
s.add(crow(120, 520, .7, False, True), crow(220, 520, .7, True, True))
s.add(f'<rect x="0" y="600" width="1200" height="200" fill="{F("#b04a5a", "vert")}"/><rect x="0" y="600" width="1200" height="12" fill="{GOLD}"/>')
s.add(f'<rect x="760" y="690" width="400" height="40" rx="10" fill="{F(GOLD, "vert")}"/><rect x="790" y="360" width="340" height="340" rx="40" fill="{F("#7a2f6b", "vert")}"/><rect x="810" y="380" width="300" height="300" rx="30" fill="{F("#a04a8a", "vert")}"/>')
s.add(emperor(960, 700, .82, laugh=True, left=(-80, -300), right=(80, -300)))
s.add(birbal(520, 780, .9, right=(112, -392)))
s.add(courtier(320, 800, .72, COURTIER_C, '#43a047'), courtier(1150, 800, .62, COURTIER_A, '#f2b134'))
s.add(speech(440, 60, '86,342 crows, Your Majesty!', 470, '#c8642b', size=30))
for x, y in ((700, 300), (1060, 330), (300, 380)):
    s.add(f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="34" font-weight="bold" fill="#d7263d">ha ha!</text>')
s.save(SLUG, 'birbal-tells-the-emperor-the-number-of-crows-and-the-court-laughs',
       'Birbal in an orange turban raises one finger and tells the laughing emperor there are 86,342 crows, while two crows peek in through the palace window')
print('ok')
