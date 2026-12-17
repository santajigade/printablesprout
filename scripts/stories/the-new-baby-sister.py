import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-new-baby-sister'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
ELI = dict(skin='#e0a982', hair='#5a3a24', shirt='#43a047', pants='#3d5a80', shoes='#3a2a20', pony=False)
MOM = dict(skin='#e0a982', hair='#5a3a24', top='#e85d75', skirt='#5b4a7a', glasses=False, bun=True)
DAD = dict(skin='#d39a6a', hair='#2b1d14', top='#3d8fd1', skirt='#4a4a5a', glasses=False, bun=False)
GRANDMA = dict(skin='#f1c29b', hair='#d8d4cf', top='#8e6bbf', skirt='#5b4a7a', glasses=True, bun=True)
UNCLE = dict(skin='#c68b5e', hair='#2b1d14', top='#f2b134', skirt='#4a4a5a', glasses=False, bun=False)
BLANKET = '#f4a7c0'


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


def child(x, base, s=1, left=None, right=None, frown=False, sing=False, **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if frown or sing:
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        out = out.replace('</g>', ('<path d="M-13 -234 Q 0 -246 13 -234" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>' if frown
                                   else '<ellipse cx="0" cy="-238" rx="10" ry="12" fill="#8a3a2a"/>') + '</g>', 1)
        if frown:
            out = out.replace('</g>', '<path d="M-30 -290 L -10 -282 M30 -290 L 10 -282" stroke="#3a2a20" stroke-width="4" stroke-linecap="round"/></g>', 1)
    return _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)


def room(wall='#fdeccf'):
    out = f'<rect x="0" y="0" width="1200" height="800" fill="{F(wall, "vert")}"/>'
    out += ''.join(f'<circle cx="{x}" cy="{y}" r="6" fill="{_mix(wall, -.07)}"/>' for x in range(40, 1200, 90) for y in range(50, 590, 90))
    out += f'<rect x="0" y="600" width="1200" height="200" fill="{F("#c98b4b", "vert")}"/><rect x="0" y="592" width="1200" height="14" fill="#ffffff"/>'
    out += ''.join(f'<rect x="0" y="{y}" width="1200" height="3" fill="#a8703a" opacity=".6"/>' for y in (650, 710, 770))
    return out


def snowy_window(x, y, w=260, h=220):
    out = window(x, y, w, h, '#ffffff', '#cfe3f2')
    out += f'<path d="M{x+14} {y+h-40} Q {x+w/2} {y+h-70} {x+w-14} {y+h-44} V {y+h-14} H {x+14} Z" fill="#ffffff"/>'
    out += ''.join(f'<circle cx="{x+dx}" cy="{y+dy}" r="5" fill="#ffffff"/>' for dx, dy in ((40, 40), (90, 80), (170, 50), (210, 110), (60, 130), (140, 140), (220, 30)))
    return out


def baby(x, y, s=1, crying=False, wide=False, r=0):
    """Baby Rosie swaddled in a pink blanket, head at top."""
    eyes = ('<path d="M-16 -46 Q -10 -40 -4 -46 M4 -46 Q 10 -40 16 -46" stroke="#3a2a20" stroke-width="3" fill="none" stroke-linecap="round"/>' if crying
            else (f'<circle cx="-10" cy="-46" r="{5 if wide else 3.5}" fill="#3a2a20"/><circle cx="10" cy="-46" r="{5 if wide else 3.5}" fill="#3a2a20"/>'
                  + ('<circle cx="-8.5" cy="-48" r="1.6" fill="#fff"/><circle cx="11.5" cy="-48" r="1.6" fill="#fff"/>' if wide else '')))
    mouth = ('<ellipse cx="0" cy="-32" rx="8" ry="7" fill="#8a3a2a"/>' if crying
             else '<path d="M-6 -34 Q 0 -28 6 -34" stroke="#3a2a20" stroke-width="2.5" fill="none" stroke-linecap="round"/>')
    inner = (f'<ellipse cx="0" cy="10" rx="40" ry="56" fill="{F(BLANKET)}"/>'
             f'<path d="M-36 -10 Q 0 20 36 -10" stroke="{_mix(BLANKET, -.15)}" stroke-width="4" fill="none"/>'
             f'<circle cx="0" cy="-42" r="27" fill="{F("#f1c29b")}"/>'
             f'<path d="M-27 -46 C -27 -82 27 -82 27 -46 C 14 -60 -14 -60 -27 -46 Z" fill="{F("#f2d24a")}"/><circle cx="0" cy="-76" r="7" fill="{F("#f2d24a")}"/>'
             + eyes + mouth + '<circle cx="-17" cy="-36" r="5" fill="#f28b8b" opacity=".55"/><circle cx="17" cy="-36" r="5" fill="#f28b8b" opacity=".55"/>')
    return g(inner, x, y, s, r)


def diaper_basket(x, base, s=1):
    t = (shadow(0, 0, 80, 10, .2) + f'<path d="M-70 -70 H 70 L 58 0 H -58 Z" fill="{F("#e8d4a8", "cyl")}"/>'
         + ''.join(f'<path d="M{xx} -66 L {xx*0.84:.0f} -4" stroke="#c9b07a" stroke-width="4"/>' for xx in range(-50, 60, 25))
         + ''.join(f'<rect x="{dx-24}" y="{dy}" width="48" height="26" rx="8" fill="{F(c, "vert")}"/>' for dx, dy, c in ((-34, -96, '#ffffff'), (14, -96, '#d9f0ff'), (-10, -122, '#ffffff'), (36, -122, '#fff0f6')))
         + f'<rect x="-76" y="-78" width="152" height="14" rx="7" fill="{F("#d6bd8a", "vert")}"/>')
    return g(t, x, base, s)


def baby_hat(x, y, s=1):
    ribs = ''.join(f'<path d="M{dx} -2 V 22" stroke="#d1a820" stroke-width="3"/>' for dx in range(-36, 40, 9))
    knit = ''.join(f'<path d="M{dx} -8 Q {dx*0.7:.0f} -40 {dx*0.3:.0f} -58" stroke="#e0b830" stroke-width="2.5" fill="none"/>' for dx in (-24, -8, 8, 24))
    return g(f'<path d="M-42 0 C -46 -70 46 -70 42 0 Z" fill="{F("#f7da55")}"/>{knit}'
             f'<rect x="-46" y="-4" width="92" height="28" rx="10" fill="{F("#efc93a", "vert")}"/>{ribs}'
             f'<circle cx="-10" cy="-66" r="13" fill="{F("#fff3b8")}"/><circle cx="10" cy="-68" r="13" fill="{F("#fff3b8")}"/><circle cx="0" cy="-80" r="13" fill="{F("#fff3b8")}"/>', x, y, s)


def photo(x, y, s=1):
    return g(f'<rect x="-50" y="-60" width="100" height="120" rx="6" fill="#ffffff" stroke="#8d5a2b" stroke-width="6"/>'
             f'<rect x="-38" y="-48" width="76" height="86" fill="#cfe9f7"/><ellipse cx="0" cy="8" rx="20" ry="24" fill="{F("#7ec8e3")}"/><circle cx="0" cy="-16" r="13" fill="{F("#f1c29b")}"/>', x, y, s)


def bassinet_back(x, base, s=1):
    return g(shadow(0, 0, 130, 16, .22) +
             ''.join(f'<rect x="{lx-7}" y="-120" width="14" height="120" rx="6" fill="{F("#b97a45", "cyl")}"/>' for lx in (-110, -40, 40, 110))
             + f'<rect x="-124" y="-128" width="248" height="14" rx="7" fill="{F("#d39a62", "vert")}"/>'
             f'<ellipse cx="0" cy="-196" rx="150" ry="30" fill="#f9d0dd"/>', x, base, s)


def bassinet_front(x, base, s=1):
    weave = ''.join(f'<path d="M{dx} -196 Q {dx*1.02:.0f} -160 {dx*0.86:.0f} -128" stroke="#c9b07a" stroke-width="4" fill="none"/>' for dx in range(-120, 130, 24))
    return g(f'<path d="M-150 -196 Q -146 -128 -110 -124 H 110 Q 146 -128 150 -196 Q 0 -170 -150 -196 Z" fill="{F("#e8d4a8", "cyl")}"/>{weave}'
             f'<path d="M-150 -196 Q 0 -170 150 -196" stroke="#d6bd8a" stroke-width="10" fill="none" stroke-linecap="round"/>', x, base, s)


def tower(x, base, n=7):
    cols = ['#d7263d', '#3d8fd1', '#f2b134', '#43a047', '#8e6bbf']
    return shadow(x, base, 50, 8, .2) + ''.join(f'<rect x="{x-24 + (i % 2) * 4}" y="{base-48*(i+1)}" width="48" height="48" rx="6" fill="{F(cols[i % 5])}"/>' for i in range(n))


def note(x, y, s=1, c='#8e6bbf'):
    return g(f'<ellipse cx="0" cy="0" rx="12" ry="9" fill="{c}" transform="rotate(-20)"/><path d="M10 -4 V -46 Q 22 -40 28 -28" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round"/>', x, y, s)


def diaper(x, y, s=1):
    return g(f'<path d="M-46 -40 H 46 Q 40 -6 20 6 Q 14 34 0 36 Q -14 34 -20 6 Q -40 -6 -46 -40 Z" fill="{F("#ffffff", "vert")}" stroke="#a9bccb" stroke-width="3"/>'
             f'<rect x="-58" y="-42" width="24" height="16" rx="5" fill="#7ec8e3"/><rect x="34" y="-42" width="24" height="16" rx="5" fill="#7ec8e3"/>'
             + ''.join(f'<circle cx="{dx}" cy="{dy}" r="4" fill="#f4a7c0"/>' for dx, dy in ((-20, -24), (8, -18), (-4, 4), (22, -30))), x, y, s)


# 1. Getting ready: Eli packs tiny diapers and picks a yellow hat while Mom shows his baby photo
s = Scene()
s.add(room(), snowy_window(820, 110))
s.add(table(330, 500, 360))
s.add(diaper_basket(420, 502, .95), baby_hat(600, 478, .95))
s.add(child(250, 740, .95, right=(116, -284), **ELI))
s.add(adult(900, 760, .95, left=(-96, -300), **MOM))
s.add(photo(808, 470, .9))
s.add(f'<text x="560" y="250" text-anchor="middle" font-family="{FONT}" font-size="36" font-weight="bold" fill="#8e3b5e">Was I ever this small?</text>')
s.save(SLUG, 'boy-and-mom-pack-tiny-diapers-and-yellow-hat-for-new-baby',
       'Eli in a green shirt stacks tiny diapers in a basket next to a little yellow baby hat while Mom smiles and holds up an old baby picture')

# 2. Visitors crowd around the baby; Eli feels left out next to his tall tower
s = Scene()
s.add(room('#e9f2e0'), snowy_window(500, 90, 220, 190))
s.add(adult(330, 760, .9, right=(80, -200), **GRANDMA))
s.add(adult(720, 760, .9, left=(-80, -200), **DAD))
s.add(adult(560, 780, .82, left=(-60, -220), right=(60, -220), **UNCLE))
s.add(bassinet_back(530, 780, .95), baby(530, 588, 1.0, r=-80), bassinet_front(530, 780, .95))
s.add(child(980, 760, .9, frown=True, left=(-40, -150), right=(40, -150), **ELI))
s.add(tower(1120, 760, 8))
s.add(f'<text x="1000" y="250" text-anchor="middle" font-family="{FONT}" font-size="36" font-weight="bold" fill="#3d5a80">Look!</text>')
s.add(''.join(f'<path d="M{x} {y} c -6 -10 -24 -10 -24 6 c 0 14 24 24 24 24 c 0 0 24 -10 24 -24 c 0 -16 -18 -16 -24 -6 Z" fill="{F("#e85d75")}"/>' for x, y in ((360, 240), (720, 200), (260, 320))))
s.add(f'<text x="470" y="140" font-family="{FONT}" font-size="30" font-weight="bold" fill="#e85d75">So cute!</text>')
s.save(SLUG, 'visitors-look-at-new-baby-while-big-brother-feels-left-out',
       'Grandma, an uncle and Dad lean over baby Rosie in her basket while Eli stands with a frown next to a tall block tower that nobody is looking at')

# 3. Eli sings and dances; Rosie stops crying and watches
s = Scene()
s.add(room(), snowy_window(860, 110))
s.add(adult(300, 760, .95, left=(-20, -190), right=(70, -170), **MOM))
s.add(baby(320, 590, 1.05, wide=True, r=-60))
s.add(adult(1010, 760, .9, right=(112, -300), **DAD))
s.add(diaper(1128, 466, .95))
s.add(child(640, 740, .95, sing=True, arm_up=True, left=(-80, -240), **ELI))
s.add(note(520, 300, 1.1, '#8e6bbf'), note(760, 250, 1.2, '#3d8fd1'), note(650, 170, 1, '#e85d75'), note(820, 360, .9, '#43a047'))
s.add(f'<path d="M560 750 q 20 -14 40 0 M680 750 q 20 -14 40 0" stroke="#8a6a4a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>')
s.add(f'<text x="300" y="250" text-anchor="middle" font-family="{FONT}" font-size="34" font-weight="bold" fill="#e85d75">She likes you!</text>')
s.save(SLUG, 'big-brother-sings-and-dances-for-baby-sister-who-stops-crying',
       'Eli sings and dances with musical notes floating around him while baby Rosie in Mom\'s arms watches with wide happy eyes and Dad holds a clean diaper')
print('ok')
