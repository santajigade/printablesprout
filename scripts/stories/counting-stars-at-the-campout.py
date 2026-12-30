import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import moon
SLUG = 'counting-stars-at-the-campout'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
SHINE = r'<path d="M[^"]*" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>'
ISLA = dict(skin='#c68a5e', hair='#2b1a10', shirt='#f2b134', pants='#3d5a80', shoes='#8a3a2a', pony=True)
GRANDPA = dict(skin='#c68a5e', hair='#dcd8d2', top='#3d8f6a', skirt='#4a4a5a', glasses=True, bun=False)
NIGHT = '#1d2b52'


def _repose(out, skin, poses, sh, w, r):
    dk = _mix(skin, -.12)
    for side, hand_at in poses:
        if not hand_at: continue
        sx = sh[0] * side
        pat = r'<path d="M%d %d Q [-\d.]+ [-\d.]+ [-\d.]+ [-\d.]+" stroke="[^"]*" stroke-width="%d"[^>]*/><circle cx="[-\d.]+" cy="[-\d.]+" r="%d" fill="[^"]*"/>' % (sx, sh[1], w, r)
        m = re.search(pat, out)
        hx, hy = hand_at
        new = (f'<path d="M{sx} {sh[1]} Q {(sx+hx)/2 + 12*side} {(sh[1]+hy)/2 + 10} {hx} {hy}" stroke="{dk}" stroke-width="{w}" fill="none" stroke-linecap="round"/>'
               f'<circle cx="{hx}" cy="{hy}" r="{r}" fill="{F(skin)}"/>')
        out = out.replace(m.group(0), '', 1)
        k = out.rindex('</g>'); out = out[:k] + new + out[k:]
    return out


def _extra(out, svg):
    k = out.rindex('</g>'); return out[:k] + svg + out[k:]


KID_M = {'oh': '<ellipse cx="0" cy="-236" rx="9" ry="12" fill="#8a3a2a"/>', 'grin': '<path d="M-15 -243 Q 0 -218 15 -243 Z" fill="#8a3a2a"/>'}
BIG_M = {'oh': '<ellipse cx="0" cy="-298" rx="9" ry="12" fill="#8a3a2a"/>', 'grin': '<path d="M-17 -306 Q 0 -280 17 -306 Z" fill="#8a3a2a"/>'}
# a knit hat and a jacket zip for Isla, a cap for Grandpa
def HAT(): return f'<path d="M-62 -282 C -64 -350 64 -350 62 -282 Z" fill="{F("#3d8fd1")}"/><rect x="-64" y="-292" width="128" height="20" rx="10" fill="{F("#f2b134", "vert")}"/><circle cx="0" cy="-344" r="16" fill="{F("#f2b134")}"/>'
def ZIP(): return '<path d="M0 -186 V -80" stroke="#c98b1f" stroke-width="4"/>'
def CAP(): return f'<path d="M-60 -350 C -58 -404 58 -404 60 -350 Z" fill="{F("#2e4057")}"/><path d="M40 -356 Q 90 -356 96 -344 L 40 -342 Z" fill="{F("#2e4057")}"/>'


def isla(x, base, s=1, left=None, right=None, mouth='smile', front=''):
    out = re.sub(SHINE, '', kid(x, base, s, **ISLA))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out); out = _extra(out, KID_M[mouth])
    out = _extra(out, ZIP() + HAT())
    out = _repose(out, ISLA['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    return _extra(out, front) if front else out


def grandpa(x, base, s=1, left=None, right=None, mouth='smile', front=''):
    out = re.sub(SHINE, '', grown_up(x, base, s, **GRANDPA))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-15 -304 Q 0 -290 15 -304"[^>]*/>', '', out); out = _extra(out, BIG_M[mouth])
    beard = f'<path d="M-40 -318 Q -36 -262 0 -256 Q 36 -262 40 -318 Q 20 -300 0 -302 Q -20 -300 -40 -318 Z" fill="{F("#e9e6e0")}"/>'
    out = _extra(out, beard + CAP())
    out = _repose(out, GRANDPA['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)
    return _extra(out, front) if front else out


def star(x, y, r=10, c='#fff3b0', glow=True):
    pts = ' '.join(f'{x + math.cos(-math.pi/2 + i*math.pi/5) * (r if i % 2 == 0 else r*.45):.1f},{y + math.sin(-math.pi/2 + i*math.pi/5) * (r if i % 2 == 0 else r*.45):.1f}' for i in range(10))
    halo = f'<circle cx="{x}" cy="{y}" r="{r*1.8:.0f}" fill="#fff3b0" opacity=".18"/>' if glow else ''
    return halo + f'<polygon points="{pts}" fill="{c}"/>'


def dots(n, seed, box, r=(1.5, 3)):
    import random
    rnd = random.Random(seed); x0, y0, x1, y1 = box
    return ''.join(f'<circle cx="{rnd.uniform(x0, x1):.0f}" cy="{rnd.uniform(y0, y1):.0f}" r="{rnd.uniform(*r):.1f}" fill="#fff8d6" opacity="{rnd.uniform(.5, 1):.2f}"/>' for _ in range(n))


def pine(x, base, s=1, c='#1f4a3a'):
    return g(f'<rect x="-14" y="-60" width="28" height="60" fill="{F("#4a3020", "cyl")}"/>'
             f'<path d="M-90 -60 L 0 -200 L 90 -60 Z" fill="{F(c)}"/><path d="M-74 -140 L 0 -270 L 74 -140 Z" fill="{F(_mix(c, .06))}"/><path d="M-56 -220 L 0 -330 L 56 -220 Z" fill="{F(_mix(c, .12))}"/>', x, base, s)


def tent(x, base, s=1, c='#e8742c'):
    return g(shadow(0, 0, 190) + f'<path d="M-180 0 L 0 -230 L 180 0 Z" fill="{F(c)}"/>'
             f'<path d="M-50 0 L 0 -150 L 50 0 Z" fill="{_mix(c, -.45)}"/><path d="M0 -150 L 0 0" stroke="{_mix(c, -.3)}" stroke-width="4"/>'
             f'<path d="M0 -230 V -260" stroke="#5a3a22" stroke-width="7" stroke-linecap="round"/>'
             f'<path d="M-180 0 L -230 20 M180 0 L 230 20" stroke="#cfc7b8" stroke-width="3"/>', x, base, s)


def camp_lantern(x, y, s=1, lit=True):
    glow = '<circle cx="0" cy="-30" r="120" fill="#ffd34d" opacity=".22"/><circle cx="0" cy="-30" r="60" fill="#fff3b0" opacity=".35"/>' if lit else ''
    return g(glow + f'<path d="M-18 -66 Q 0 -96 18 -66" stroke="#5b5b66" stroke-width="5" fill="none"/><rect x="-26" y="-70" width="52" height="12" rx="4" fill="{F("#2e6e8e", "cyl")}"/>'
             f'<rect x="-22" y="-58" width="44" height="52" rx="8" fill="{"#fff3b0" if lit else "#b8c4cc"}" opacity=".95"/>'
             f'<rect x="-28" y="-8" width="56" height="12" rx="4" fill="{F("#2e6e8e", "cyl")}"/>', x, y, s)


def red_light(x, y, s=1, beam=None):
    out = ''
    if beam:
        bx, by = beam
        out += f'<path d="M{x} {y-8} L {bx-70} {by} L {bx+70} {by} L {x} {y+8} Z" fill="#ff5a5a" opacity=".28"/>'
    return out + g(f'<rect x="-10" y="-34" width="20" height="40" rx="6" fill="{F("#455a64", "cyl")}"/><rect x="-13" y="2" width="26" height="12" rx="4" fill="#ff5a5a"/>', x, y, s)


def label(x, y, t, c='#fff8d6', size=30, stroke=NIGHT):
    return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" stroke="{stroke}" stroke-width="5" paint-order="stroke">{t}</text>'


def speech(x, y, t, w=None, tail=(0, 40)):
    w = w or len(t) * 17 + 50
    tx, ty = tail
    return (f'<path d="M{x-14} {y+20} L {x+tx} {y+ty+20} L {x+16} {y+20} Z" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-w/2}" y="{y-34}" width="{w}" height="58" rx="26" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-18}" y="{y+14}" width="36" height="10" fill="#ffffff"/>'
            f'<text x="{x}" y="{y+4}" text-anchor="middle" font-family="{FONT}" font-size="28" font-weight="bold" fill="#3a2a20">{t}</text>')


def hills(color='#1b3326', y=520):
    return f'<path d="M0 {y} Q 200 {y-70} 420 {y-20} T 820 {y-40} T 1200 {y-10} V 800 H 0 Z" fill="{F(color, "vert")}"/>'


# 1. Arriving at the campsite: the lantern is bright, a town glows far away, and only a few stars show
s = Scene(sky='#34508a')
s.add('<path d="M0 520 Q 300 420 600 470 T 1200 470 V 560 H 0 Z" fill="#f2b134" opacity=".18"/>')
s.add(star(160, 120, 9), star(560, 90, 8), star(980, 150, 9))
s.add(moon(1060, 110, 46))
s.add(hills('#20402f', 520))
# a far away town glowing on the hill
s.add(''.join(f'<rect x="{x}" y="{y}" width="10" height="10" fill="#ffd34d"/>' for x, y in ((590, 470), (610, 476), (632, 466), (655, 478), (676, 470), (698, 476))))
s.add(pine(70, 600, .9), pine(1150, 610, .95), pine(1010, 590, .6, '#24503e'))
s.add(f'<path d="M0 600 Q 600 560 1200 600 V 800 H 0 Z" fill="{F("#3e6b3a", "vert")}"/>')
s.add(tent(400, 700, 1.0))
s.add(camp_lantern(640, 720, 1.0))
s.add(grandpa(800, 770, .9, left=(-80, -200), right=(70, -150), mouth='smile'))
s.add(isla(1000, 770, .95, left=(-60, -110), right=(95, -300), mouth='oh'))
s.add(speech(980, 220, 'Where are the stars?', tail=(0, 40)))
s.save(SLUG, 'girl-and-grandpa-arrive-at-campsite-with-bright-lantern-and-few-stars',
       'At a campsite at dusk, Isla in a yellow jacket and blue knit hat points up at the sky and asks where are the stars, while Grandpa in a green shirt and cap smiles beside an orange tent and a bright camping lantern, with only three stars, the moon and a glowing town far away on the hill')

# 2. Lantern off, red flashlight on: Isla counts stars 1 to 10 as her eyes get used to the dark
s = Scene(sky=NIGHT)
s.add(dots(170, 7, (0, 0, 1200, 480)))
counted = [(140, 110), (300, 70), (420, 180), (560, 90), (700, 150), (820, 60), (930, 190), (1060, 100), (250, 260), (640, 270)]
for i, (x, y) in enumerate(counted, 1):
    s.add(star(x, y, 14), label(x + 26, y + 34, str(i), '#ffd34d', 30))
s.add(hills('#122a20', 540))
s.add(pine(60, 620, .9, '#163a2c'), pine(1140, 630, 1.0, '#163a2c'))
s.add(f'<path d="M0 620 Q 600 590 1200 620 V 800 H 0 Z" fill="{F("#234a30", "vert")}"/>')
s.add(f'<ellipse cx="620" cy="740" rx="330" ry="44" fill="{F("#8e6bbf", "vert")}"/><path d="M330 740 H 910" stroke="#b39ad6" stroke-width="5" stroke-dasharray="20 14"/>')
s.add(tent(180, 640, .62))
s.add(camp_lantern(360, 650, .8, lit=False))
s.add(grandpa(470, 760, .82, left=(-70, -150), right=(70, -150), mouth='smile', front=red_light(70, -150, 1.2, beam=(130, 20))))
s.add(isla(760, 760, .92, left=(-60, -110), right=(95, -300), mouth='grin'))
s.add(speech(980, 400, 'Eight, nine, ten!', tail=(-90, 40)))
s.save(SLUG, 'girl-counts-ten-stars-with-grandpa-and-red-flashlight-at-campout',
       'With the lantern switched off, Grandpa holds a small red flashlight that lights the ground, and Isla stands on a purple blanket pointing up and shouting eight, nine, ten as ten bright stars marked 1 to 10 shine over the dark pine trees, with hundreds of tiny stars behind them')

# 3. Grandpa shows the Big Dipper: seven stars, a bowl and a handle, and the two pointer stars show the North Star
s = Scene(sky='#16224a')
s.add(dots(220, 11, (0, 0, 1200, 520), (1.2, 2.6)))
dip = [(250, 330), (350, 290), (440, 280), (530, 290), (560, 390), (700, 410), (720, 300)]
path = ' '.join(f'{"M" if i == 0 else "L"}{x} {y}' for i, (x, y) in enumerate(dip)) + f' L {dip[3][0]} {dip[3][1]}'
s.add(f'<path d="{path}" stroke="#9fb8ff" stroke-width="4" fill="none" stroke-dasharray="10 8" opacity=".85"/>')
for i, (x, y) in enumerate(dip, 1):
    s.add(star(x, y, 18))
north = (760, 80)
s.add(f'<path d="M720 300 L {north[0]} {north[1]+40}" stroke="#ffd34d" stroke-width="5" stroke-dasharray="14 10"/><path d="M{north[0]-14} {north[1]+48} L {north[0]+3} {north[1]+26} L {north[0]+14} {north[1]+52} Z" fill="#ffd34d"/>')
s.add(star(north[0], north[1], 22), label(north[0] + 160, north[1] + 12, 'North Star', '#ffd34d', 34))
s.add(label(320, 380, 'handle', '#cfe0ff', 30), label(640, 470, 'bowl', '#cfe0ff', 30))
s.add(hills('#102418', 560))
s.add(pine(1100, 640, .9, '#163a2c'), pine(90, 640, .8, '#163a2c'))
s.add(f'<path d="M0 640 Q 600 610 1200 640 V 800 H 0 Z" fill="{F("#1f4229", "vert")}"/>')
s.add(grandpa(780, 780, .82, left=(-120, -440), right=(70, -150), mouth="grin"))
s.add(isla(960, 780, .9, left=(-50, -110), right=(40, -150), mouth='oh'))
s.add(speech(1010, 330, 'Seven stars!', tail=(-20, 40)))
s.save(SLUG, 'grandpa-shows-girl-big-dipper-seven-stars-pointing-to-north-star',
       'Under a sky full of tiny stars, Grandpa points up at the Big Dipper, seven big stars joined by a dotted line into a bowl and a handle, and a yellow arrow runs from the two end stars of the bowl to the North Star, while Isla gasps seven stars')
print('ok')
