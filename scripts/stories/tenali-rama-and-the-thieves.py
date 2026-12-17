import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import bush, moon, stars
SLUG = 'tenali-rama-and-the-thieves'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
GOLD = '#f2b134'
TENALI = dict(skin='#c68b5e', hair='#2b1d14', top='#f6e7c1', skirt='#efe3c8', glasses=False, bun=False)
WIFE = dict(skin='#c98d68', hair='#1e140e', top='#2e8b57', skirt='#2e8b57', glasses=False, bun=True)
TALL = dict(skin='#b97a55', hair='#2b1d14', top='#5a6378', skirt='#3e4454', glasses=False, bun=False)
SHORT = dict(skin='#d9a27a', hair='#3a2418', top='#8a5f45', skirt='#5a4232', glasses=False, bun=False)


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


def adult(x, base, s=1, left=None, right=None, **kw):
    out = re.sub(r'<path d="M[^"]*" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>', '', grown_up(x, base, s, **kw))
    return _repose(out, kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)


def turban(color):
    d = _mix(color, -.25)
    return (f'<path d="M-66 -338 C -76 -420 76 -420 66 -338 C 40 -360 -40 -360 -66 -338 Z" fill="{F(color)}"/>'
            f'<path d="M-62 -356 Q 0 -400 62 -370" stroke="{d}" stroke-width="5" fill="none" stroke-linecap="round"/>'
            f'<path d="M-58 -380 Q 4 -416 52 -396" stroke="{d}" stroke-width="5" fill="none" stroke-linecap="round"/>'
            f'<path d="M52 -366 C 80 -360 86 -330 74 -306 C 70 -330 62 -346 48 -352 Z" fill="{F(color)}"/>')


def headcloth(color):
    """A cloth wrapped over the head and knotted at the side, for the thieves."""
    d = _mix(color, -.25)
    return (f'<path d="M-64 -330 C -70 -418 70 -418 64 -330 C 40 -352 -40 -352 -64 -330 Z" fill="{F(color)}"/>'
            f'<path d="M60 -344 L 96 -360 L 90 -330 Z M60 -344 L 92 -316 L 70 -312 Z" fill="{d}"/>')


def mustache(color='#2b1d14'):
    return f'<path d="M-24 -316 Q -12 -326 0 -316 Q 12 -326 24 -316 Q 12 -306 0 -312 Q -12 -306 -24 -316 Z" fill="{color}"/>'


def tenali(x, base, s=1, **arms):
    out = adult(x, base, s, **arms, **TENALI)
    extra = (f'<path d="M-44 -250 L 40 -120 L 58 -128 L -26 -258 Z" fill="{F("#2e7d6b")}"/>' + mustache() + turban('#b03a48')
             + f'<path d="M-6 -404 L 0 -420 L 6 -404 Z" fill="{GOLD}"/>')
    return out + g(extra, x, base, s)


def wife(x, base, s=1, **arms):
    out = adult(x, base, s, **arms, **WIFE)
    extra = (f'<path d="M46 -250 C 20 -200 -20 -160 -56 -118 L -40 -112 C 0 -150 30 -190 58 -232 Z" fill="{F("#e8742c")}"/>'
             f'<path d="M-56 -118 L -40 -112" stroke="{GOLD}" stroke-width="5"/>'
             f'<circle cx="0" cy="-352" r="5" fill="#d7263d"/>'
             f'<circle cx="-58" cy="-318" r="6" fill="{GOLD}"/><circle cx="58" cy="-318" r="6" fill="{GOLD}"/>')
    return out + g(extra, x, base, s)


def thief(x, base, s, look, cloth, surprised=False, **arms):
    out = adult(x, base, s, **arms, **look)
    extra = headcloth(cloth) + f'<path d="M-46 -150 Q 0 -138 46 -150 L 46 -134 Q 0 -122 -46 -134 Z" fill="{_mix(cloth, -.1)}"/>'
    if surprised:
        out = re.sub(r'<path d="M-15 -304 Q 0 -290 15 -304"[^>]*/>', '', out)
        extra += '<ellipse cx="0" cy="-298" rx="11" ry="14" fill="#7a3a2a"/>'
    return out + g(extra, x, base, s)


def well(x, base, s=1, rope_to=None):
    inner = (shadow(0, 0, 140, 22, .25) +
             f'<rect x="-120" y="-150" width="240" height="150" rx="16" fill="{F("#a89a8a", "cyl")}"/>'
             + ''.join(f'<path d="M-120 {y} H 120" stroke="#857868" stroke-width="3"/>' for y in (-100, -50))
             + ''.join(f'<path d="M{xx} {y} V {y+50}" stroke="#857868" stroke-width="3"/>' for y, xs in ((-150, (-60, 20, 90)), (-100, (-90, -20, 50)), (-50, (-50, 30))) for xx in xs)
             + f'<ellipse cx="0" cy="-150" rx="120" ry="26" fill="{F("#bdb0a0")}"/><ellipse cx="0" cy="-150" rx="100" ry="18" fill="#22303a"/>'
             f'<rect x="-112" y="-330" width="16" height="182" fill="{F("#8d5a2b", "cyl")}"/><rect x="96" y="-330" width="16" height="182" fill="{F("#8d5a2b", "cyl")}"/>'
             f'<path d="M-150 -320 L 0 -390 L 150 -320 Z" fill="{F("#b5543a")}"/><path d="M-150 -320 H 150" stroke="#7a3a2a" stroke-width="8" stroke-linecap="round"/>'
             f'<rect x="-104" y="-286" width="208" height="14" rx="7" fill="{F("#7a4a24", "vert")}"/>')
    if rope_to is None:
        inner += f'<path d="M0 -278 V -200" stroke="#c9a66b" stroke-width="5"/><path d="M-24 -200 H 24 L 18 -160 H -18 Z" fill="{F("#9a6b3a", "cyl")}"/>'
    else:
        hx, hy = rope_to
        inner += f'<path d="M0 -278 V -160" stroke="#c9a66b" stroke-width="5"/><path d="M0 -278 Q {hx/2} -290 {hx} {hy}" stroke="#c9a66b" stroke-width="5" fill="none"/>'
    return g(inner, x, base, s)


def trunk(x, y, w=170, h=90, open_=False, stones=False):
    out = (shadow(x, y + h, w * .55, 12, .25) +
           f'<rect x="{x-w/2}" y="{y}" width="{w}" height="{h}" rx="10" fill="{F("#9a6232", "vert")}"/>'
           f'<rect x="{x-w/2}" y="{y+h*.35}" width="{w}" height="10" fill="#5a3a1c"/>'
           f'<rect x="{x-w/2+18}" y="{y}" width="10" height="{h}" fill="#5a3a1c"/><rect x="{x+w/2-28}" y="{y}" width="10" height="{h}" fill="#5a3a1c"/>')
    if open_:
        out += f'<path d="M{x-w/2} {y} L {x-w/2+10} {y-74} L {x+w/2+10} {y-74} L {x+w/2} {y} Z" fill="{F("#7a4a24", "vert")}"/>'
        if stones:
            cols = ['#9a9590', '#b5aea6', '#c46a4a', '#8a847e', '#a8a29b']
            out += ''.join(f'<ellipse cx="{x+dx}" cy="{y+dy}" rx="{rx}" ry="{rx*.72:.0f}" fill="{F(cols[i % 5])}"/>' for i, (dx, dy, rx) in enumerate(((-50, -2, 26), (-10, -10, 30), (34, -4, 26), (62, 4, 18), (-62, 8, 16), (10, 6, 20))))
            out += f'<rect x="{x-30}" y="{y-26}" width="40" height="22" rx="3" fill="{F("#c46a4a", "vert")}" transform="rotate(-14 {x-10} {y-14})"/>'
    else:
        out += f'<rect x="{x-w/2-4}" y="{y-14}" width="{w+8}" height="22" rx="10" fill="{F("#7a4a24", "vert")}"/>'
        out += f'<rect x="{x-12}" y="{y+8}" width="24" height="26" rx="4" fill="{F("#8a8f99")}"/><path d="M{x-8} {y+8} Q {x} {y-6} {x+8} {y+8}" stroke="#5a5f68" stroke-width="5" fill="none"/>'
    return out


def banana(x, base, s=1, droop=False, c='#4f9a3a'):
    leaves = ''
    for ang in (-60, -25, 20, 55):
        a = math.radians(ang); tipx = math.sin(a) * 170; tipy = -330 + (1 - math.cos(a)) * 120 + (140 if droop else 0)
        cx_ = math.sin(a) * 80; cy_ = -360 - (0 if droop else 40)
        leaves += (f'<path d="M0 -230 Q {cx_-24} {cy_} {tipx} {tipy} Q {cx_+24} {cy_+40} 0 -230 Z" fill="{F(_mix(c, -.12) if droop else c)}"/>'
                   f'<path d="M0 -230 Q {cx_} {cy_+20} {tipx} {tipy}" stroke="{_mix(c, -.3)}" stroke-width="3" fill="none"/>')
    inner = shadow(0, 0, 60) + f'<path d="M-18 0 L -12 -240 L 12 -240 L 18 0 Z" fill="{F("#8aa848", "cyl")}"/>' + leaves
    return g(inner, x, base, s)


def chili(x, base, s=1, droop=False):
    lc = '#5f8a3a' if droop else '#43a047'
    inner = shadow(0, 0, 40) + f'<path d="M0 0 V -70" stroke="#4a7a2a" stroke-width="7"/>'
    for dx, dy in ((-30, -60), (28, -70), (-20, -96), (22, -100), (0, -120)):
        inner += f'<ellipse cx="{dx}" cy="{dy + (16 if droop else 0)}" rx="22" ry="{9 if droop else 12}" fill="{F(lc)}" transform="rotate({dx} {dx} {dy})"/>'
    if not droop:
        inner += ''.join(f'<path d="M{dx} {dy} q 6 22 -4 34" stroke="#d7263d" stroke-width="9" fill="none" stroke-linecap="round"/>' for dx, dy in ((-12, -74), (14, -84), (2, -60)))
    return g(inner, x, base, s)


def mango(x, base, s=1, droop=False):
    c = ('#6f8f3a', '#7e9a42', '#64823a') if droop else ('#3f8a32', '#5fa83f', '#4f9a3a')
    return tree(x, base, s, c)


def ditch(d):
    return f'<path d="{d}" stroke="#6a4a2c" stroke-width="26" fill="none" stroke-linecap="round"/><path d="{d}" stroke="#7ec8e3" stroke-width="14" fill="none" stroke-linecap="round"/>'


def house(x0, x1, top, base, lit=True):
    out = f'<rect x="{x0}" y="{top}" width="{x1-x0}" height="{base-top}" fill="{F("#e6c79a", "vert")}"/>'
    out += f'<path d="M{x0-30} {top+6} L {x0+(x1-x0)*.45} {top-110} L {x1+30} {top+6} Z" fill="{F("#b5543a")}"/>'
    out += ''.join(f'<path d="M{x0-30+i*44} {top+6} L {x0+(x1-x0)*.45} {top-110}" stroke="#8a3a2a" stroke-width="3" opacity=".6"/>' for i in range(0, int((x1-x0+60)/44)+1))
    return out


NIGHT = '#23305c'
STARS = [(120, 60), (260, 130), (420, 50), (560, 100), (700, 40), (820, 110), (930, 70), (1170, 200), (360, 240), (640, 250)]

# 1. Tenali and his wife carry the heavy trunk to the well; two thieves peek from the bushes
s = Scene(sky=NIGHT)
s.add(stars(STARS, 4), moon(1060, 120, 54))
s.add(house(-40, 300, 300, 560))
s.add(f'<rect x="60" y="380" width="120" height="110" rx="10" fill="#ffffff"/><rect x="72" y="392" width="96" height="86" rx="6" fill="{F("#ffd36b")}"/><rect x="116" y="392" width="8" height="86" fill="#ffffff"/>')
s.add(ground('#4f7a3a', 540, wave=12))
s.add(banana(1150, 600, .6, droop=True), chili(1090, 620, .7, droop=True))
s.add(well(330, 720, .9))
s.add(thief(1000, 765, .62, TALL, '#3a3f52'), thief(1125, 770, .58, SHORT, '#6a4a36'))
s.add(bush(1020, 760, 1.25, '#3f7a34'), bush(1170, 770, 1.0, '#447f38'))
s.add(tenali(560, 770, .8, right=(110, -170), left=(-66, -160)))
s.add(wife(820, 770, .8, left=(-110, -170), right=(66, -160)))
s.add(trunk(690, 600, 190, 80))
s.add(f'<text x="600" y="190" text-anchor="middle" font-family="{FONT}" font-size="34" font-weight="bold" fill="#ffe9a8">Into the well it goes!</text>')
s.add('<rect width="1200" height="800" fill="#1a2550" opacity=".12"/>')
s.save(SLUG, 'tenali-rama-and-wife-carry-trunk-to-well-while-thieves-hide-in-bushes',
       'On a moonlit night Tenali Rama in a red turban and his wife carry a heavy wooden trunk to the garden well while two thieves peek out from behind the bushes')

# 2. The thieves pull up water all night and it runs along the ditches into the garden
s = Scene(sky=NIGHT)
s.add(stars(STARS, 4), moon(140, 110, 50))
s.add(house(-60, 200, 300, 560))
s.add(f'<rect x="40" y="370" width="120" height="110" rx="10" fill="#ffffff"/><rect x="52" y="382" width="96" height="86" rx="6" fill="#2a3560"/>')
s.add(g(f'<circle cx="0" cy="0" r="30" fill="{F(TENALI["skin"])}"/>' + g(turban('#b03a48'), 0, 167, .5) + '<circle cx="-10" cy="-2" r="4" fill="#3a2a20"/><circle cx="10" cy="-2" r="4" fill="#3a2a20"/><path d="M-10 12 Q 0 20 10 12" stroke="#3a2a20" stroke-width="3" fill="none"/>', 100, 445))
s.add(ground('#4f7a3a', 540, wave=12))
s.add(ditch('M750 705 Q 790 690 820 650 Q 880 600 960 610'), ditch('M800 640 Q 860 680 1000 690 Q 1080 690 1130 660'))
s.add(mango(1110, 600, .7), banana(880, 610, .75), banana(1010, 650, .6), chili(800, 660, .8), chili(1140, 700, .7))
s.add(thief(300, 760, .8, TALL, '#3a3f52', left=(-40, -420), right=(30, -430)))
s.add(well(430, 740, .85, rope_to=(-155, -385)))
s.add(thief(640, 770, .8, SHORT, '#6a4a36', left=(40, -250), right=(100, -210)))
# the short thief tips a bucket; water pours to the ditch
s.add(f'<path d="M738 590 Q 760 640 752 700" stroke="#9fd6f0" stroke-width="14" fill="none" stroke-linecap="round" opacity=".95"/>')
s.add(f'<path d="M-30 -26 L 30 -26 L 24 26 L -24 26 Z" fill="{F("#9a6b3a", "cyl")}" transform="translate(708 586) rotate(40)"/>')
s.add(f'<text x="760" y="170" font-family="{FONT}" font-size="38" font-weight="bold" fill="#bfe6f5">Glug, glug, glug...</text>')
s.add('<rect width="1200" height="800" fill="#1a2550" opacity=".12"/>')
s.save(SLUG, 'two-thieves-pull-water-from-well-all-night-watering-tenali-garden',
       'Under the moon and stars one thief pulls a bucket up from the well while the other pours water that flows along little ditches to the banana plants and the young mango tree')

# 3. Sunrise: the trunk is full of stones and Tenali thanks the thieves
s = Scene(sky='#f6b98a')
s.add(sun(470, 230, 58, '#ffd86b'), cloud(140, 110, .8, '#fde3cf'), cloud(600, 80, .6, '#fde3cf'))
s.add(ground('#6cb04a', 520, wave=12))
s.add(mango(1100, 560, .8), banana(950, 560, .75), banana(160, 560, .7), chili(1040, 620, .8), chili(260, 600, .7))
s.add(f'<ellipse cx="500" cy="700" rx="200" ry="30" fill="#7ec8e3" opacity=".5"/>')
s.add(well(120, 720, .75))
s.add(thief(340, 780, .78, TALL, '#3a3f52', True, left=(-70, -330), right=(70, -330)))
s.add(trunk(530, 640, 190, 90, open_=True, stones=True))
s.add(thief(710, 790, .72, SHORT, '#6a4a36', True, left=(-60, -360)))
s.add(tenali(930, 790, .82, right=(100, -380)))
s.add(f'<rect x="660" y="300" width="440" height="80" rx="34" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
      f'<path d="M890 378 L 905 440 L 940 378 Z" fill="#ffffff" stroke="#3a2a20" stroke-width="3" stroke-linejoin="round"/><rect x="888" y="368" width="54" height="12" fill="#ffffff"/>'
      f'<text x="880" y="352" text-anchor="middle" font-family="{FONT}" font-size="30" font-weight="bold" fill="#b03a48">Thank you for watering!</text>')
s.add(f'<text x="420" y="500" font-family="{FONT}" font-size="56" font-weight="bold" fill="#3d5a80">?!</text>')
s.save(SLUG, 'thieves-find-stones-in-trunk-as-tenali-rama-thanks-them-at-sunrise',
       'At sunrise the two tired thieves stare at an open trunk full of stones while Tenali Rama smiles and thanks them beside his green, freshly watered garden')
print('ok')
