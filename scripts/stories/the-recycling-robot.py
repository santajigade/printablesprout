import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import bush
SLUG = 'the-recycling-robot'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
NORA = dict(skin='#a8704a', hair='#2b1a10', shirt='#f2b134', pants='#7a5ca8', shoes='#d7263d', pony=True)
DAD = dict(skin='#a8704a', hair='#2b1a10', top='#3d8f6a', skirt='#3d5a80', glasses=True, bun=False)
CARD = '#c98b4b'      # cardboard brown
SHINE = r'<path d="M[^"]*" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>'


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


MOUTHS = {'oh': '<ellipse cx="0" cy="-236" rx="9" ry="12" fill="#8a3a2a"/>',
          'grin': '<path d="M-15 -243 Q 0 -218 15 -243 Z" fill="#8a3a2a"/>'}


def robot_suit():
    """Nora's cardboard robot suit: a box body with drawn buttons, plus a paper tube antenna headband."""
    body = (f'<rect x="-58" y="-204" width="116" height="128" rx="6" fill="{F(CARD, "vert")}"/>'
            f'<path d="M-58 -204 L -76 -222 L -40 -222 L -22 -204 Z M58 -204 L 76 -222 L 40 -222 L 22 -204 Z" fill="{_mix(CARD, -.12)}"/>'
            f'<rect x="-58" y="-150" width="116" height="12" fill="#e8d9b8" opacity=".85"/>'
            f'<rect x="-38" y="-196" width="76" height="40" rx="6" fill="#3a4a5e"/>'
            f'<path d="M-30 -176 h 10 l 6 -10 l 8 20 l 6 -10 h 32" stroke="#7fe08a" stroke-width="3.5" fill="none" stroke-linejoin="round"/>'
            f'<circle cx="-30" cy="-118" r="10" fill="{F("#d7263d")}"/><circle cx="-2" cy="-118" r="10" fill="{F("#3d8fd1")}"/><circle cx="26" cy="-118" r="10" fill="{F("#7cb342")}"/>'
            f'<rect x="-34" y="-100" width="68" height="12" rx="6" fill="#8d5a2b"/>')
    head = (f'<path d="M-60 -292 Q 0 -330 60 -292" stroke="#3d8fd1" stroke-width="10" fill="none" stroke-linecap="round"/>'
            f'<rect x="-8" y="-372" width="16" height="64" rx="5" fill="{F("#e0c49a", "cyl")}"/>'
            f'<circle cx="0" cy="-378" r="15" fill="{F("#d7263d")}"/>')
    return body, head


def nora(x, base, s=1, left=None, right=None, mouth='smile', suit=True, extra='', **kw):
    kw = dict(NORA, **kw)
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        out = _extra(out, MOUTHS[mouth])
    if suit:
        body, head = robot_suit()
        out = _extra(out, body + head)
    out = _repose(out, kw['skin'], ((-1, left or (-54, -104)), (1, right or (54, -104))), (34, -168), 20, 13)
    return _extra(out, extra) if extra else out


def dad(x, base, s=1, left=None, right=None, extra='', mouth='smile'):
    out = re.sub(SHINE, '', grown_up(x, base, s, **DAD))
    out = _extra(out, f'<path d="M-60 -338 C -58 -372 -30 -390 0 -390 C 30 -390 58 -372 60 -338 C 40 -362 -40 -362 -60 -338 Z" fill="{F(DAD["hair"])}"/>')
    if mouth == 'grin':
        out = re.sub(r'<path d="M-15 -304 Q 0 -290 15 -304"[^>]*/>', '', out)
        out = _extra(out, '<path d="M-17 -306 Q 0 -280 17 -306 Z" fill="#8a3a2a"/>')
    out = _repose(out, DAD['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)
    return _extra(out, extra) if extra else out


# ---- things to sort -----------------------------------------------------------
def can(x, base, s=1, c='#d7263d'):
    return g(f'<rect x="-22" y="-74" width="44" height="72" rx="6" fill="{F(c, "cyl")}"/>'
             f'<ellipse cx="0" cy="-74" rx="22" ry="7" fill="{F("#d9dde3")}"/><rect x="-22" y="-52" width="44" height="22" fill="#ffffff" opacity=".55"/>', x, base, s)


def bottle(x, base, s=1, c='#9fd8f0', cap='#3d8fd1'):
    return g(f'<path d="M-24 -2 L -24 -84 Q -24 -100 -10 -110 L -10 -126 L 10 -126 L 10 -110 Q 24 -100 24 -84 L 24 -2 Z" fill="{F(c, "cyl")}" opacity=".9"/>'
             f'<rect x="-12" y="-138" width="24" height="14" rx="4" fill="{F(cap)}"/><rect x="-24" y="-70" width="48" height="26" fill="{F("#7cb342", "cyl")}"/>'
             f'<path d="M-14 -96 V -20" stroke="#ffffff" stroke-width="5" opacity=".6" stroke-linecap="round"/>', x, base, s)


def jar(x, base, s=1, lid='#e8742c'):
    return g(f'<rect x="-30" y="-86" width="60" height="84" rx="12" fill="{F("#cfeee8", "cyl")}" opacity=".9"/>'
             f'<rect x="-26" y="-100" width="52" height="18" rx="5" fill="{F(lid, "cyl")}"/>'
             f'<path d="M-18 -72 V -16" stroke="#ffffff" stroke-width="6" opacity=".7" stroke-linecap="round"/>', x, base, s)


def cbox(x, base, w=120, h=90, flat=False):
    if flat:
        return (f'<path d="M{x-w/2} {base} L {x-w/2+16} {base-16} L {x+w/2+16} {base-16} L {x+w/2} {base} Z" fill="{F(CARD, "vert")}"/>'
                f'<path d="M{x-w/2+10} {base-8} H {x+w/2+6}" stroke="{_mix(CARD, -.25)}" stroke-width="2.5"/>')
    return (f'<rect x="{x-w/2}" y="{base-h}" width="{w}" height="{h}" fill="{F(CARD, "vert")}"/>'
            f'<path d="M{x-w/2} {base-h} L {x-w/2+24} {base-h-22} L {x+w/2+24} {base-h-22} L {x+w/2} {base-h} Z" fill="{_mix(CARD, .15)}"/>'
            f'<path d="M{x+w/2} {base} L {x+w/2+24} {base-22} L {x+w/2+24} {base-h-22} L {x+w/2} {base-h} Z" fill="{_mix(CARD, -.2)}"/>'
            f'<rect x="{x-8}" y="{base-h}" width="16" height="{h}" fill="#e8d9b8" opacity=".8"/>')


def pizza_box(x, base, s=1, crust=True):
    inner = (f'<path d="M-90 0 L -60 -40 L 110 -40 L 80 0 Z" fill="{F("#f3e2c6", "vert")}"/>'
             f'<path d="M-90 0 L 80 0 L 80 14 L -90 14 Z" fill="{_mix("#f3e2c6", -.15)}"/>'
             f'<ellipse cx="-10" cy="-22" rx="26" ry="8" fill="#e0b070" opacity=".55"/><ellipse cx="40" cy="-14" rx="14" ry="5" fill="#e0b070" opacity=".55"/>')
    if crust:
        inner += f'<path d="M-40 -26 Q 10 -46 60 -28" stroke="{F("#d9963a")}" stroke-width="12" fill="none" stroke-linecap="round"/>'
    return g(inner, x, base, s)


def gift_wrap(x, base, s=1):
    pts = 'M-50 -10 L -60 -50 L -30 -70 L 0 -56 L 30 -78 L 58 -46 L 46 -8 L 10 0 Z'
    return g(f'<path d="{pts}" fill="{F("#c0418e")}"/>'
             f'<path d="M-44 -40 L -10 -20 M -20 -62 L 20 -30 M 18 -66 L 40 -26" stroke="#f2b134" stroke-width="5" stroke-linecap="round"/>'
             + ''.join(f'<path d="M{px} {py-9} L {px+3} {py-3} L {px+9} {py} L {px+3} {py+3} L {px} {py+9} L {px-3} {py+3} L {px-9} {py} L {px-3} {py-3} Z" fill="#ffffff"/>' for px, py in ((-30, -46), (22, -52), (-4, -14))), x, base, s)


def plastic_bag(x, base, s=1):
    return g(f'<path d="M-36 -2 L -40 -80 L 40 -80 L 36 -2 Q 0 8 -36 -2 Z" fill="{F("#f4f6f8")}"/>'
             f'<path d="M-28 -80 Q -26 -112 -8 -112 Q 0 -112 -4 -80 M28 -80 Q 26 -112 8 -112 Q 0 -112 4 -80" stroke="#c9d3dc" stroke-width="6" fill="none"/>'
             f'<path d="M-20 -60 Q 0 -50 18 -64" stroke="#c9d3dc" stroke-width="3" fill="none"/>', x, base, s)


def battery(x, base, s=1, r=0):
    return g(f'<rect x="-34" y="-16" width="64" height="32" rx="6" fill="{F("#3a3a44", "vert")}"/><rect x="-34" y="-16" width="24" height="32" rx="6" fill="{F("#f2b134", "vert")}"/>'
             f'<rect x="30" y="-7" width="8" height="14" rx="2" fill="#9a9aa6"/>'
             f'<text x="6" y="7" text-anchor="middle" font-family="{FONT}" font-size="20" font-weight="bold" fill="#ffffff">+</text>', x, base, s, r)


def arrows_logo(cx, cy, r=26, c='#ffffff'):
    """Three simple chasing arrows in a loop (the general recycling symbol idea, drawn our own way)."""
    out = ''
    for k in range(3):
        a0 = math.radians(k * 120 - 90 + 15); a1 = math.radians(k * 120 - 90 + 95)
        x0, y0 = cx + r * math.cos(a0), cy + r * math.sin(a0)
        x1, y1 = cx + r * math.cos(a1), cy + r * math.sin(a1)
        out += f'<path d="M{x0:.1f} {y0:.1f} A {r} {r} 0 0 1 {x1:.1f} {y1:.1f}" stroke="{c}" stroke-width="7" fill="none"/>'
        ta = a1 + math.radians(14)
        tx, ty = cx + r * math.cos(ta), cy + r * math.sin(ta)
        nx, ny = math.cos(a1), math.sin(a1)
        out += f'<path d="M{x1 + nx*10:.1f} {y1 + ny*10:.1f} L {tx:.1f} {ty:.1f} L {x1 - nx*10:.1f} {y1 - ny*10:.1f} Z" fill="{c}"/>'
    return out


def bin_(x, base, c='#3d73b8', w=170, h=210, logo=True, word='', lid=True):
    out = shadow(x, base, w * 0.55, 14, .2)
    out += f'<path d="M{x-w/2} {base-h} L {x+w/2} {base-h} L {x+w/2-14} {base} L {x-w/2+14} {base} Z" fill="{F(c, "cyl")}"/>'
    if lid:
        out += f'<rect x="{x-w/2-8}" y="{base-h-20}" width="{w+16}" height="24" rx="8" fill="{F(_mix(c, -.15), "vert")}"/>'
    if logo:
        out += arrows_logo(x, base - h * 0.55, 30)
    if word:
        out += f'<text x="{x}" y="{base-24}" text-anchor="middle" font-family="{FONT}" font-size="22" font-weight="bold" fill="#ffffff">{word}</text>'
    return out


def tote(x, base, c='#e8742c', word='Special trip'):
    return (shadow(x, base, 90, 12, .18) +
            f'<path d="M{x-80} {base-150} L {x+80} {base-150} L {x+70} {base} L {x-70} {base} Z" fill="{F(c, "cyl")}"/>'
            f'<path d="M{x-46} {base-150} Q {x-46} {base-210} {x} {base-210} Q {x+46} {base-210} {x+46} {base-150}" stroke="{_mix(c, -.25)}" stroke-width="10" fill="none"/>'
            f'<rect x="{x-62}" y="{base-110}" width="124" height="40" rx="10" fill="#ffffff"/>'
            f'<text x="{x}" y="{base-82}" text-anchor="middle" font-family="{FONT}" font-size="20" font-weight="bold" fill="{_mix(c, -.35)}">{word}</text>')


def kitchen_back(window_view='#bfe3f5'):
    out = f'<rect x="0" y="560" width="1200" height="240" fill="{F("#d9b48a", "vert")}"/>'
    out += ''.join(f'<path d="M{x} 560 V 800" stroke="#c49a6c" stroke-width="3"/>' for x in range(0, 1200, 120))
    out += window(470, 90, 280, 210, '#ffffff', window_view)
    out += cloud(520, 160, .45) + cloud(640, 210, .35)
    return out


def counter(x, y, w):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{560-y+40}" fill="{F("#7a9cc2", "vert")}"/>'
            + ''.join(f'<rect x="{x+20+i*((w-40)//3)}" y="{y+40}" width="{(w-40)//3-20}" height="{560-y-30}" rx="8" fill="{_mix("#7a9cc2", .12)}"/>' for i in range(3))
            + f'<rect x="{x-14}" y="{y-24}" width="{w+28}" height="28" rx="8" fill="{F("#f3efe8", "vert")}"/>')


def sign(x, y, t, c='#3a2a20', bg='#ffffff', size=26):
    w = len(t) * size * 0.62 + 40
    return (f'<rect x="{x-w/2:.0f}" y="{y-size-12}" width="{w:.0f}" height="{size+26}" rx="{(size+26)/2:.0f}" fill="{bg}" stroke="{c}" stroke-width="3"/>'
            f'<text x="{x}" y="{y}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{t}</text>')


def speech(x, y, t, w=None, tail=(0, 40)):
    w = w or len(t) * 17 + 50
    tx, ty = tail
    return (f'<path d="M{x-14} {y+20} L {x+tx} {y+ty+20} L {x+16} {y+20} Z" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-w/2}" y="{y-34}" width="{w}" height="58" rx="26" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-18}" y="{y+14}" width="36" height="10" fill="#ffffff"/>'
            f'<text x="{x}" y="{y+4}" text-anchor="middle" font-family="{FONT}" font-size="28" font-weight="bold" fill="#3a2a20">{t}</text>')


# 1. The messy kitchen after the party; Nora pops up in her new cardboard robot suit
s = Scene(sky='#f6e7d0')
s.add(kitchen_back())
s.add(f'<path d="M0 40 Q 300 90 600 40 T 1200 40" stroke="#e85d75" stroke-width="5" fill="none"/>'
      + ''.join(f'<path d="M{x} {52 + 18*math.sin(x/95):.0f} l 16 34 l 16 -34 Z" fill="{c}"/>' for x, c in ((60, '#f2b134'), (180, '#3d8fd1'), (300, '#7cb342'), (420, '#d7263d'), (780, '#f2b134'), (900, '#3d8fd1'), (1020, '#7cb342'), (1140, '#d7263d'))))
s.add(counter(30, 380, 400))
s.add(can(80, 356, .9, '#d7263d'), can(130, 356, .9, '#3d8fd1'), bottle(190, 356, .9), jar(250, 356, .9), can(300, 356, .9, '#7cb342'), bottle(350, 356, .9, '#bfe8c9', '#7cb342'))
s.add(pizza_box(130, 404, 1.0))
s.add(cbox(1050, 720, 150, 110), cbox(940, 740, 110, 80), gift_wrap(820, 760, 1.0), gift_wrap(1120, 770, .8), plastic_bag(700, 770, .9))
s.add(cbox(330, 770, 120, 70), jar(150, 770, 1))
s.add(dad(520, 770, 1.0, left=(-70, -250), right=(66, -150), mouth='grin'))
s.add(nora(800, 640, .95, left=(-90, -270), right=(90, -270), mouth='grin'))
s.add(speech(800, 190, 'Beep boop!', tail=(10, 40)))
s.save(SLUG, 'girl-in-cardboard-robot-suit-in-kitchen-full-of-boxes-cans-and-bottles',
       'In a kitchen after a party, Nora pops up in a cardboard robot suit with drawn buttons and a paper tube antenna, saying Beep boop, while Dad laughs beside a counter full of cans, bottles, jars and a pizza box')

# 2. Sorting into three places: recycling bin, trash can and the special trip bag
s = Scene(sky='#f6e7d0')
s.add(kitchen_back())
s.add(counter(30, 380, 330))
s.add(f'<rect x="100" y="350" width="150" height="30" rx="8" fill="#9aa6b2"/><path d="M230 350 V 300 Q 230 286 216 286 H 200" stroke="#9aa6b2" stroke-width="10" fill="none" stroke-linecap="round"/>'
      f'<path d="M200 294 V 318" stroke="#7fc8f0" stroke-width="6" stroke-dasharray="6 6"/>')
s.add(dad(200, 770, 1.0, left=(-36, -196), right=(36, -196), extra=g(jar(0, 0, .9), 0, -150)
          + ''.join(f'<ellipse cx="{dx}" cy="{dy}" rx="5" ry="8" fill="#7fc8f0"/>' for dx, dy in ((-40, -140), (44, -120), (-30, -110), (36, -150)))))
s.add(g(cbox(0, 0, 110, 1, flat=True), 540, 560, 1, -25), g(cbox(0, 0, 100, 1, flat=True), 580, 556, 1, 20), can(520, 570, .8, '#d7263d'), bottle(605, 580, .8))
s.add(bin_(560, 760, '#3d73b8', word='Recycling', lid=False))
s.add(g(f'<path d="M-40 -26 Q 10 -46 60 -28" stroke="{F("#d9963a")}" stroke-width="12" fill="none" stroke-linecap="round"/>', 760, 600, .8), gift_wrap(810, 600, .8))
s.add(bin_(780, 760, '#5a6670', w=130, h=170, logo=False, word='Trash', lid=False))
s.add(plastic_bag(1005, 625, .8), battery(1075, 590, 1.0, -55))
s.add(tote(1040, 760))
s.add(nora(390, 770, .95, left=(-60, -110), right=(60, -110), mouth='grin', extra=cbox(0, 6, 140, 1, flat=True)))
s.add(f'<path d="M330 790 l -18 10 M450 790 l 18 10 M390 800 v 12" stroke="#3a2a20" stroke-width="4" stroke-linecap="round"/>')
s.add(speech(420, 300, 'Stomp! Flat box!', tail=(-10, 40)))
s.save(SLUG, 'girl-robot-flattens-box-beside-recycling-bin-trash-can-and-special-trip-bag',
       'Dad holds a dripping, freshly rinsed glass jar by the sink while Nora in her robot suit stomps a cardboard box flat, next to a blue recycling bin with flat boxes, a can and a bottle, a gray trash can with a pizza crust and shiny gift wrap, and an orange Special trip bag with a plastic bag and a battery')

# 3. Truck day at the curb, with a dream bubble of what recycling becomes
s = Scene(sky='#bfe3f5')
s.add(sun(1100, 90, 46), cloud(120, 90, .7), cloud(420, 60, .5))
s.add(f'<rect x="0" y="420" width="1200" height="380" fill="{F("#9ccf6e", "vert")}"/>')
s.add(f'<rect x="0" y="560" width="1200" height="150" fill="{F("#8a8f98", "vert")}"/><path d="M0 635 H 1200" stroke="#ffffff" stroke-width="6" stroke-dasharray="40 30"/>')
s.add(f'<rect x="0" y="700" width="1200" height="100" fill="{F("#d6d2c8", "vert")}"/>')
s.add(bush(80, 560, .8), bush(1120, 560, .7))
truck = (f'<rect x="0" y="-230" width="330" height="200" rx="16" fill="{F("#3d8f6a", "vert")}"/>'
         f'<path d="M330 -170 H 420 Q 450 -170 460 -130 L 470 -40 H 330 Z" fill="{F("#f2f2f2", "vert")}"/>'
         f'<path d="M350 -156 H 412 Q 432 -156 438 -124 L 442 -100 H 350 Z" fill="#bfe3f5"/>'
         f'<rect x="0" y="-50" width="470" height="24" rx="8" fill="#4a4a5e"/>'
         + arrows_logo(165, -130, 44)
         + ''.join(f'<circle cx="{wx}" cy="-20" r="38" fill="{F("#3a3a44")}"/><circle cx="{wx}" cy="-20" r="16" fill="#c9ced6"/>' for wx in (80, 250, 390)))
s.add(shadow(860, 650, 260, 22, .2), g(truck, 630, 668))
s.add(bin_(470, 760, '#3d73b8', w=140, h=170, word='Recycling'))
s.add(dad(230, 780, .95, left=(-66, -160), right=(110, -320)))
s.add(nora(370, 790, .85, left=(-60, -110), right=(90, -290), mouth='grin'))
s.add('<ellipse cx="330" cy="235" rx="250" ry="150" fill="#ffffff" stroke="#3a2a20" stroke-width="4"/>'
      '<circle cx="452" cy="400" r="15" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/><circle cx="462" cy="440" r="9" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>')
paper = (f'<rect x="-36" y="-50" width="72" height="92" rx="4" fill="{F("#ffffff")}" stroke="#9aa6b2" stroke-width="3"/>'
         + ''.join(f'<path d="M-22 {yy} H 22" stroke="#9fd8f0" stroke-width="3"/>' for yy in (-28, -12, 4, 20)))
bench = (f'<rect x="-80" y="-60" width="160" height="16" rx="6" fill="{F("#3d8f6a", "vert")}"/><rect x="-80" y="-36" width="160" height="16" rx="6" fill="{F("#3d8f6a", "vert")}"/>'
         f'<rect x="-84" y="-12" width="168" height="16" rx="6" fill="{F("#3d8f6a", "vert")}"/><rect x="-70" y="4" width="12" height="36" fill="#3a3a44"/><rect x="58" y="4" width="12" height="36" fill="#3a3a44"/>')
s.add(g(paper, 180, 225), g(jar(0, 30, 1.0, '#7cb342'), 318, 220), g(bench, 458, 215, .85))
s.add(f'<text x="180" y="320" text-anchor="middle" font-family="{FONT}" font-size="22" font-weight="bold" fill="#3a2a20">new paper</text>'
      f'<text x="318" y="320" text-anchor="middle" font-family="{FONT}" font-size="22" font-weight="bold" fill="#3a2a20">new jar</text>'
      f'<text x="458" y="320" text-anchor="middle" font-family="{FONT}" font-size="22" font-weight="bold" fill="#3a2a20">park bench</text>'
      f'<text x="330" y="140" text-anchor="middle" font-family="{FONT}" font-size="26" font-weight="bold" fill="#3d73b8">Old things, new things!</text>')
s.save(SLUG, 'girl-robot-and-dad-wave-at-recycling-truck-dreaming-of-new-paper-jar-and-park-bench',
       'On truck day Nora in her robot suit and Dad wave at a green recycling truck beside their blue recycling bin, and a dream bubble shows what recycling can become: new paper, a new glass jar and a park bench')
print('ok')
