import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import sitter
SLUG = 'the-truth-about-the-broken-vase'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
MILO = dict(skin='#e0a982', hair='#7a4a26', shirt='#e8742c', pants='#3d5a80', shoes='#3a2a20', pony=False)
MOM = dict(skin='#e0a982', hair='#7a4a26', top='#8e6bbf', skirt='#3d3d5c', glasses=False, bun=True)
GRANDMA = dict(skin='#e7b48c', hair='#d9d4cf', top='#e85d75', skirt='#5b4a7a', glasses=True, bun=True)
VASE = '#3d8fd1'
PUP, PUP_CHEST, PUP_EAR = '#c98b4b', '#f4e6d4', '#8d5a2b'


def _repose(out, skin, poses, sh, w, r):
    dk = _mix(skin, -.12)
    for side, hand_at in poses:
        if not hand_at: continue
        sx = sh[0] * side
        pat = r'<path d="M%d %d Q [-\d.]+ [-\d.]+ [-\d.]+ [-\d.]+" stroke="[^"]*" stroke-width="%d"[^>]*/><circle cx="[-\d.]+" cy="[-\d.]+" r="%d" fill="[^"]*"/>' % (sx, sh[1], w, r)
        m = list(re.finditer(pat, out))
        if not m: continue
        hx, hy = hand_at
        new = (f'<path d="M{sx} {sh[1]} Q {(sx+hx)/2 + 12*side} {(sh[1]+hy)/2 + 10} {hx} {hy}" stroke="{dk}" stroke-width="{w}" fill="none" stroke-linecap="round"/>'
               f'<circle cx="{hx}" cy="{hy}" r="{r}" fill="{F(skin)}"/>')
        out = out.replace(m[0].group(0), new, 1)
    return out


SHINE = r'<path d="M[^"]*" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>'


def adult(x, base, s=1, left=None, right=None, **kw):
    return _repose(re.sub(SHINE, '', grown_up(x, base, s, **kw)), kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)


def child(x, base, s=1, left=None, right=None, mouth='smile', **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        extra = {'oh': '<ellipse cx="0" cy="-236" rx="9" ry="12" fill="#8a3a2a"/>',
                 'talk': '<ellipse cx="0" cy="-238" rx="9" ry="8" fill="#8a3a2a"/>',
                 'worry': '<path d="M-12 -234 Q 0 -244 12 -234" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M-32 -296 L -12 -290 M32 -296 L 12 -290" stroke="#3a2a20" stroke-width="4" stroke-linecap="round"/>'}[mouth]
        out = out.replace('</g>', extra + '</g>', 1)
    return _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)


def txt(x, y, t, size=30, c='#3a2a20', r=0, stroke=True):
    st = ' stroke="#fff" stroke-width="6" paint-order="stroke"' if stroke else ''
    return f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}" text-anchor="middle"{st} transform="rotate({r} {x} {y})">{t}</text>'


def bubble(x, y, text, c, size=34, w=None, tail=-1):
    w = w or len(text) * size * 0.56 + 50
    return (f'<path d="M{x+tail*20} {y+size-2} L {x+tail*60} {y+size+44} L {x+tail*60+tail*-40} {y+size-2} Z" fill="#ffffff" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>'
            f'<rect x="{x - w/2:.0f}" y="{y-38}" width="{w:.0f}" height="{size+34}" rx="30" fill="#ffffff" stroke="{c}" stroke-width="6"/>'
            f'<text x="{x}" y="{y + size*0.32:.0f}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{text}</text>')


def sparkle(x, y, r=14, c='#f2b134'):
    return f'<path d="M{x} {y-r} Q {x+3} {y-3} {x+r} {y} Q {x+3} {y+3} {x} {y+r} Q {x-3} {y+3} {x-r} {y} Q {x-3} {y-3} {x} {y-r} Z" fill="{c}"/>'


def heart(x, y, r=16, c='#e85d75'):
    return f'<path d="M{x} {y+r} C {x-r*1.8} {y-r*0.2} {x-r*0.9} {y-r*1.5} {x} {y-r*0.5} C {x+r*0.9} {y-r*1.5} {x+r*1.8} {y-r*0.2} {x} {y+r} Z" fill="{F(c)}"/>'


def puppy(x, base, s=1, flip=False):
    """Pepper, a small floppy eared puppy, sitting and facing you."""
    ears = ''.join(f'<ellipse cx="{sx*56}" cy="-200" rx="20" ry="42" fill="{F(PUP_EAR)}" transform="rotate({sx*-18} {sx*56} -236)"/>' for sx in (-1, 1))
    collar = f'<rect x="-40" y="-158" width="80" height="14" rx="7" fill="{F("#d7263d", "vert")}"/><circle cx="0" cy="-138" r="10" fill="{F("#ffd34d")}"/>'
    return g(sitter(0, 0, 1, PUP, PUP_CHEST, ears='none', flip=flip) + collar + ears, x, base, s)


def ball(x, y, r=30):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{F("#43a047")}"/>'
            f'<path d="M{x-r*0.95:.0f} {y-r*0.3:.0f} Q {x} {y+r*0.2:.0f} {x+r*0.95:.0f} {y-r*0.3:.0f}" stroke="#e8742c" stroke-width="{r*0.22:.0f}" fill="none"/>'
            f'<path d="M{x-r*0.8:.0f} {y+r*0.5:.0f} Q {x} {y+r*0.95:.0f} {x+r*0.8:.0f} {y+r*0.5:.0f}" stroke="#e8742c" stroke-width="{r*0.18:.0f}" fill="none"/>')


def vase(x, base, s=1, r=0, c=VASE):
    return g(f'<path d="M-24 0 Q -46 -52 -18 -84 L -16 -104 H 16 L 18 -84 Q 46 -52 24 0 Z" fill="{F(c, "cyl")}"/>'
             f'<ellipse cx="0" cy="-104" rx="18" ry="6" fill="{_mix(c, -.3)}"/><path d="M-30 -46 Q 0 -36 30 -46" stroke="#ffffff" stroke-width="5" fill="none" opacity=".8"/>', x, base, s, r)


def shards(x, y, s=1):
    return g(shadow(0, 8, 90, 12, .18)
             + f'<path d="M-80 0 L -60 -40 L -30 -36 L -38 6 Z" fill="{F(VASE)}"/><path d="M-10 4 L 0 -48 L 34 -30 L 28 6 Z" fill="{F(VASE)}"/>'
             + f'<path d="M50 6 L 62 -22 L 92 -10 L 84 8 Z" fill="{F(VASE)}"/><path d="M-4 -36 Q 16 -30 30 -32" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/>', x, y, s)


def room(wall='#eaf1f8', floor='#c79a6a', rain=True):
    out = (f'<rect x="0" y="0" width="1200" height="800" fill="{F(wall, "vert")}"/>'
           + ''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="{_mix(wall, -.05)}"/>' for x in range(40, 1200, 80) for y in range(40, 600, 80))
           + f'<rect x="0" y="610" width="1200" height="190" fill="{F(floor, "vert")}"/><rect x="0" y="604" width="1200" height="12" fill="{_mix(floor, -.2)}"/>')
    return out


def shelf(x, y, w=320):
    books = ''.join(f'<rect x="{x + 14 + i*30}" y="{y - h}" width="26" height="{h}" rx="3" fill="{F(c, "cyl")}"/>' for i, (c, h) in enumerate((('#d7263d', 86), ('#f2b134', 74), ('#2e7d32', 92), ('#8e6bbf', 80))))
    return (f'<rect x="{x}" y="{y}" width="{w}" height="18" rx="5" fill="{F("#b97a45", "vert")}"/>'
            f'<path d="M{x+30} {y+18} L {x+30} {y+60} L {x+70} {y+18} Z" fill="#9a6436"/><path d="M{x+w-30} {y+18} L {x+w-30} {y+60} L {x+w-70} {y+18} Z" fill="#9a6436"/>' + books)


def rain_window(x, y, w=260, h=220):
    drops = ''.join(f'<path d="M{x + 30 + (i*47) % (w-50)} {y + 26 + (i*31) % (h-60)} l -6 18" stroke="#6f9fc4" stroke-width="3" stroke-linecap="round"/>' for i in range(14))
    return window(x, y, w, h, '#ffffff', '#b8c9d6') + drops


def sun_window(x, y, w=260, h=220):
    return window(x, y, w, h, '#ffffff', '#bfe3f5') + f'<circle cx="{x + w - 60}" cy="{y + 60}" r="28" fill="{F("#ffd34d")}"/>'


# 1. CRASH! The bouncy ball hits the shelf and Grandma's blue vase tips off; Milo gasps and Pepper watches
s = Scene()
s.add(room())
s.add(rain_window(830, 90))
s.add(txt(960, 350, 'Rainy day', 26, '#3d5a80'))
s.add(shelf(120, 300, 340))
s.add(vase(500, 380, 1.0, 38))
s.add(''.join(f'<path d="M{a} {b} q 14 -8 26 0" stroke="#3a2a20" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>' for a, b in ((440, 250), (470, 230), (520, 268))))
s.add(txt(560, 190, 'CRASH!', 64, '#d7263d', -8))
s.add(ball(400, 250, 30))
s.add(''.join(f'<path d="M{a} {b} q -14 -6 -24 4" stroke="#43a047" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>' for a, b in ((372, 300), (356, 280), (380, 322))))
s.add(child(760, 740, 1.0, left=(-38, -252), right=(38, -252), mouth='oh', **MILO))
s.add(puppy(300, 720, .62))
s.add(sparkle(1080, 420, 12, '#3d8fd1'))
s.save(SLUG, 'boy-bounces-ball-indoors-and-blue-vase-falls-off-shelf',
       'On a rainy day Milo bounces a green and orange ball inside, it hits the shelf and Grandma\'s blue vase tips off with a CRASH, while Milo holds his cheeks in surprise and his puppy Pepper watches')

# 2. Milo tells Mom the truth; she listens and thanks him, with the broken pieces on the floor
s = Scene()
s.add(room('#f6ece1', '#c79a6a'))
s.add(rain_window(60, 90))
s.add(shelf(880, 390, 290))
s.add(shards(560, 700, 1.0))
s.add(adult(300, 740, 1.0, right=(120, -170), **MOM))
s.add(child(820, 740, .95, left=(-70, -120), mouth='talk', **MILO))
s.add(puppy(1050, 720, .6, flip=True))
s.add(bubble(800, 230, 'I did it. I am sorry.', '#e8742c', 34))
s.add(bubble(330, 230, 'Thank you for the truth.', '#8e6bbf', 32, tail=1))
s.add(heart(560, 400, 20), heart(610, 360, 13, '#f2b134'))
s.save(SLUG, 'boy-tells-mom-truth-about-broken-vase',
       'Milo stands by the broken pieces of the blue vase and tells Mom, I did it. I am sorry, and Mom answers, Thank you for the truth, while Pepper the puppy sits nearby')

# 3. Grandma holds the painted blue jar with yellow flowers; Milo smiles, the sun is out
s = Scene()
s.add(room('#fdf3e1', '#c79a6a'))
s.add(sun_window(470, 80))
s.add(shelf(860, 260, 280))
flowers = ''.join(f'<path d="M0 -96 Q {dx*0.4} -140 {dx} {dy}" stroke="#2e7d32" stroke-width="5" fill="none"/>' for dx, dy in ((-40, -190), (0, -210), (40, -186), (-20, -160), (24, -166)))
flowers += ''.join(''.join(f'<circle cx="{dx + 13*math.cos(a):.1f}" cy="{dy + 13*math.sin(a):.1f}" r="10" fill="{F("#ffd34d")}"/>' for a in [k*math.pi/3 for k in range(6)]) + f'<circle cx="{dx}" cy="{dy}" r="9" fill="{F("#e8742c")}"/>' for dx, dy in ((-40, -190), (0, -210), (40, -186), (-20, -160), (24, -166)))
jar = (f'<rect x="-40" y="-96" width="80" height="96" rx="12" fill="{F(VASE, "cyl")}"/><rect x="-44" y="-104" width="88" height="14" rx="6" fill="{F(_mix(VASE, -.15), "vert")}"/>'
       + ''.join(f'<rect x="-40" y="{yy}" width="80" height="10" fill="#e8742c"/>' for yy in (-74, -46, -20)))
s.add(adult(330, 740, 1.0, right=(124, -150), **GRANDMA))
s.add(g(flowers + jar, 500, 630, .95))
s.add(child(760, 740, .95, right=(66, -250), **MILO))
s.add(puppy(950, 720, .6, flip=True))
s.add(ball(1060, 740, 26))
s.add(sparkle(240, 200, 14), sparkle(600, 360, 12, '#e85d75'), heart(680, 300, 16))
s.save(SLUG, 'grandma-holds-painted-jar-vase-with-flowers-from-boy',
       'Grandma smiles and holds up a blue painted jar with orange stripes full of yellow flowers that Milo made for her, while Milo waves, Pepper the puppy sits and the sun shines in the window')
print('ok')
