import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
from animals import bush
SLUG = 'the-busy-bees'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
THEO = dict(skin='#c68a5e', hair='#2b1a10', shirt='#3d8fd1', pants='#3d5a80', shoes='#e8742c', pony=False)
ROSA = dict(skin='#c68a5e', hair='#2b1a10', top='#7cb342', skirt='#8d6e4a', glasses=False, bun=True)
SHINE = r'<path d="M[^"]*" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>'
POLLEN = '#ffcf33'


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


def theo(x, base, s=1, left=None, right=None, mouth='smile', extra='', front=''):
    out = re.sub(SHINE, '', kid(x, base, s, **THEO))
    # short curly hair on top
    out = _extra(out, ''.join(f'<circle cx="{cx}" cy="{cy}" r="20" fill="{F(THEO["hair"])}"/>' for cx, cy in ((-40, -316), (-14, -330), (14, -330), (40, -316))))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        out = _extra(out, {'oh': '<ellipse cx="0" cy="-236" rx="9" ry="12" fill="#8a3a2a"/>',
                           'grin': '<path d="M-15 -243 Q 0 -218 15 -243 Z" fill="#8a3a2a"/>'}[mouth])
    if extra: out = _extra(out, extra)
    out = _repose(out, THEO['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    return _extra(out, front) if front else out


def veil_hat():
    return (f'<path d="M-92 -300 Q 0 -250 92 -300 L 82 -390 Q 0 -360 -82 -390 Z" fill="#ffffff" opacity=".45"/>'
            + ''.join(f'<path d="M{x} -386 L {x*1.1:.0f} -292" stroke="#ffffff" stroke-width="2" opacity=".7"/>' for x in (-60, -30, 0, 30, 60))
            + f'<ellipse cx="0" cy="-390" rx="100" ry="22" fill="{F("#f4ecd8")}"/><path d="M-54 -392 Q -50 -450 0 -452 Q 50 -450 54 -392 Z" fill="{F("#f4ecd8")}"/>')


def rosa(x, base, s=1, left=None, right=None, extra='', hat=False, mouth='smile'):
    out = re.sub(SHINE, '', grown_up(x, base, s, **ROSA))
    if mouth == 'grin':
        out = re.sub(r'<path d="M-15 -304 Q 0 -290 15 -304"[^>]*/>', '', out)
        out = _extra(out, '<path d="M-17 -306 Q 0 -280 17 -306 Z" fill="#8a3a2a"/>')
    if hat: out = _extra(out, veil_hat())
    out = _repose(out, ROSA['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)
    return _extra(out, extra) if extra else out


def bee(x, y, s=1, r=0, pollen=False, flip=False):
    """Our own friendly honey bee: striped body, see-through wings, smiling face (faces right)."""
    p = ''.join(f'<circle cx="{px}" cy="{py}" r="5" fill="{POLLEN}"/>' for px, py in ((-20, 22), (8, 26), (-34, 6), (22, 18), (-8, -26))) if pollen else ''
    inner = (f'<ellipse cx="-14" cy="-34" rx="26" ry="16" fill="#e8f6ff" opacity=".85" stroke="#9fc6dd" stroke-width="2" transform="rotate(-30 -14 -34)"/>'
             f'<ellipse cx="10" cy="-36" rx="24" ry="15" fill="#e8f6ff" opacity=".85" stroke="#9fc6dd" stroke-width="2" transform="rotate(20 10 -36)"/>'
             f'<path d="M-48 2 L -60 4 L -48 8 Z" fill="#3a2a20"/>'
             f'<ellipse cx="-8" cy="4" rx="40" ry="26" fill="{F("#ffc83a")}"/>'
             f'<path d="M-24 -20 Q -30 4 -24 28 M-6 -24 Q -12 4 -6 30 M12 -22 Q 6 4 12 28" stroke="#3a2a20" stroke-width="9" fill="none"/>'
             + p +
             f'<path d="M-14 28 l -6 14 M0 30 l 0 14 M14 26 l 6 13" stroke="#3a2a20" stroke-width="4" stroke-linecap="round"/>'
             f'<circle cx="36" cy="-2" r="22" fill="{F("#3a2a20")}"/>'
             f'<path d="M40 -22 Q 44 -44 58 -48 M30 -22 Q 28 -46 40 -54" stroke="#3a2a20" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
             f'<circle cx="58" cy="-48" r="4.5" fill="#3a2a20"/><circle cx="40" cy="-54" r="4.5" fill="#3a2a20"/>'
             f'<circle cx="42" cy="-6" r="6" fill="#ffffff"/><circle cx="43.5" cy="-6" r="3.4" fill="#111"/><circle cx="29" cy="-6" r="5" fill="#ffffff"/><circle cx="30" cy="-6" r="2.8" fill="#111"/>'
             f'<path d="M30 6 Q 38 13 46 6" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/>')
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, y, s, r)


def flower(x, base, s=1, petal='#e85d9a', center='#f2b134', h=200, n=10, pr=34, pollen=False):
    """A garden flower on a stem, center at (x, base-h*s)."""
    pet = ''.join(f'<ellipse cx="0" cy="{-pr*1.25:.0f}" rx="{pr*0.55:.0f}" ry="{pr:.0f}" fill="{F(petal)}" transform="rotate({i*360/n:.0f})"/>' for i in range(n))
    dots = ''.join(f'<circle cx="{math.cos(a)*pr*0.45:.0f}" cy="{math.sin(a)*pr*0.45:.0f}" r="{pr*0.09:.1f}" fill="{_mix(center, -.35)}"/>' for a in [i*math.pi/4 for i in range(8)])
    pol = ''.join(f'<circle cx="{dx}" cy="{dy}" r="{pr*0.1:.1f}" fill="{POLLEN}"/>' for dx, dy in ((-pr*0.2, -pr*0.3), (pr*0.25, -pr*0.1), (0, pr*0.25))) if pollen else ''
    inner = (f'<path d="M0 0 Q 10 {-h*0.5:.0f} 0 {-h}" stroke="#4f8f36" stroke-width="10" fill="none" stroke-linecap="round"/>'
             f'<path d="M3 {-h*0.4:.0f} Q 40 {-h*0.55:.0f} 54 {-h*0.42:.0f} Q 30 {-h*0.32:.0f} 3 {-h*0.4:.0f} Z" fill="{F("#6fb04a")}"/>'
             f'<path d="M3 {-h*0.25:.0f} Q -36 {-h*0.4:.0f} -50 {-h*0.27:.0f} Q -26 {-h*0.16:.0f} 3 {-h*0.25:.0f} Z" fill="{F("#6fb04a")}"/>'
             f'<g transform="translate(0,{-h})">{pet}<circle cx="0" cy="0" r="{pr*0.75:.0f}" fill="{F(center)}"/>{dots}{pol}</g>')
    return g(inner, x, base, s)


def apple(x, y, s=1, c='#d7263d'):
    return g(f'<circle cx="-10" cy="0" r="26" fill="{F(c)}"/><circle cx="10" cy="0" r="26" fill="{F(c)}"/>'
             f'<path d="M0 -22 Q 2 -36 8 -42" stroke="#6b4423" stroke-width="5" fill="none" stroke-linecap="round"/>'
             f'<path d="M6 -34 Q 26 -46 34 -32 Q 18 -24 6 -34 Z" fill="{F("#6fb04a")}"/>', x, y, s)


def blossom_tree(x, base, s=1):
    blooms = ''.join(f'<circle cx="{cx}" cy="{cy}" r="9" fill="#ffffff"/><circle cx="{cx}" cy="{cy}" r="4" fill="#f7a8c4"/>'
                     for cx, cy in ((-110, -220), (-60, -290), (10, -330), (80, -280), (120, -210), (-20, -240), (50, -200), (-90, -170), (100, -320), (-30, -360), (150, -260), (-140, -280)))
    return tree(x, base, s, crown=('#7cb342', '#8fc456', '#6aa638')) + g(blooms, x, base, s)


def hive(x, base, s=1, c='#f4ecd8', roof='#d7a13a'):
    boxes = ''.join(f'<rect x="-80" y="{-60-i*62}" width="160" height="58" rx="6" fill="{F(c, "vert")}"/><rect x="-80" y="{-60-i*62}" width="160" height="10" fill="{_mix(c, -.1)}"/>' for i in range(3))
    inner = (shadow(0, 0, 100) + f'<rect x="-90" y="-20" width="180" height="20" rx="4" fill="{F("#8d5a2b", "vert")}"/>' + boxes +
             f'<rect x="-92" y="-262" width="184" height="30" rx="6" fill="{F(roof, "vert")}"/>'
             f'<rect x="-40" y="-34" width="80" height="12" rx="4" fill="#3a2a20"/>')
    return g(inner, x, base, s)


def frame_comb(x, y, s=1):
    cells = ''.join(f'<path d="M{cx-12} {cy} l 6 -10 h 12 l 6 10 l -6 10 h -12 Z" fill="{"#f2b134" if (i+j) % 3 else "#f7c95a"}" stroke="#c98b2b" stroke-width="2"/>'
                    for i in range(6) for j in range(4) for cx, cy in [(-60 + i*24, -46 + j*24 + (12 if i % 2 else 0))])
    return g(f'<rect x="-84" y="-76" width="168" height="130" rx="4" fill="#c98b4b"/><rect x="-74" y="-66" width="148" height="110" fill="#f7d98a"/>{cells}'
             f'<rect x="-100" y="-82" width="200" height="12" rx="4" fill="{F("#a8743d", "vert")}"/>', x, y, s)


def blanket(x, y, w=520, h=130):
    stripes = ''.join(f'<path d="M{x + i*w/8:.0f} {y} L {x + i*w/8 - 40:.0f} {y+h}" stroke="#ffffff" stroke-width="10" opacity=".6"/>' for i in range(1, 8))
    return (f'<path d="M{x} {y} H {x+w} L {x+w-40} {y+h} H {x-40} Z" fill="{F("#e85d5d", "vert")}"/>' + stripes)


def speech(x, y, t, w=None, tail=(0, 40)):
    w = w or len(t) * 17 + 50
    tx, ty = tail
    return (f'<path d="M{x-14} {y+20} L {x+tx} {y+ty+20} L {x+16} {y+20} Z" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-w/2}" y="{y-34}" width="{w}" height="58" rx="26" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
            f'<rect x="{x-18}" y="{y+14}" width="36" height="10" fill="#ffffff"/>'
            f'<text x="{x}" y="{y+4}" text-anchor="middle" font-family="{FONT}" font-size="28" font-weight="bold" fill="#3a2a20">{t}</text>')


def pill(x, y, t):
    w = len(t) * 19 + 44
    return f'<rect x="{x-w/2}" y="{y-30}" width="{w}" height="50" rx="25" fill="#ffffff" stroke="#b8336a" stroke-width="3"/>' + label(x, y + 6, t, '#b8336a', 30)


def label(x, y, t, c='#3a2a20', size=26):
    return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{t}</text>'


# 1. Picnic in Aunt Rosa's garden: a honey bee lands on Theo's apple
s = Scene(sky='#bfe3f5')
s.add(sun(1090, 90, 44), cloud(140, 80, .7), cloud(520, 60, .5))
s.add(ground('#9ccf6e', 470))
s.add(blossom_tree(1000, 520, 1.0), bush(110, 520, .8))
for fx, c, h in ((60, '#e85d9a', 170), (160, '#f2b134', 140), (250, '#8e6bbf', 180), (1130, '#e85d9a', 150), (860, '#f2b134', 130)):
    s.add(flower(fx, 760, .8, c, '#f7c95a' if c != '#f2b134' else '#8d5a2b', h))
s.add(blanket(340, 600))
s.add(f'<path d="M420 640 h 110 l -10 40 h -90 Z" fill="{F("#c98b4b", "cyl")}"/><path d="M430 640 Q 475 600 520 640" stroke="#a8743d" stroke-width="7" fill="none"/>')
s.add(apple(450, 632, .6), apple(495, 628, .6, '#7cb342'))
s.add(rosa(330, 760, .95, left=(-70, -150), right=(120, -260), mouth='grin'))
s.add(theo(700, 760, .95, left=(-110, -250), right=(70, -120), mouth='oh',
           front=g(apple(0, 0, 1.0), -118, -270) + bee(-104, -320, .7, -10)))
s.add(speech(700, 210, 'A bee! On my apple!', tail=(-30, 40)))
s.add(speech(300, 280, 'Do not swat. Watch!', tail=(20, 40)))
s.save(SLUG, 'boy-and-aunt-at-garden-picnic-with-honey-bee-landing-on-apple',
       'At a spring picnic in Aunt Rosa\'s garden, a small striped honey bee lands on the red apple Theo is holding, and Theo leans back with an open mouth while Aunt Rosa smiles and says do not swat, watch, beside an apple tree full of white blossoms and bright flowers')

# 2. Close up: the bee drinks nectar, gets dusted with pollen, and carries it to the next flower
s = Scene(sky='#d8f0fb')
s.add(cloud(80, 70, .6), cloud(900, 90, .7))
s.add(ground('#a6d47a', 640))
s.add(flower(330, 790, 1.9, '#e85d9a', '#f7c95a', 280, 12, 40, pollen=True))
s.add(flower(900, 790, 1.9, '#e85d9a', '#f7c95a', 250, 12, 40, pollen=True))
s.add(f'<path d="M420 230 Q 610 80 790 250" stroke="#3a2a20" stroke-width="5" fill="none" stroke-dasharray="4 16" stroke-linecap="round"/>'
      f'<path d="M772 226 L 798 258 L 760 256 Z" fill="#3a2a20"/>')
s.add(''.join(f'<circle cx="{px}" cy="{py}" r="7" fill="{POLLEN}"/>' for px, py in ((470, 200), (530, 160), (610, 150), (690, 170), (750, 205))))
s.add(bee(610, 250, 1.4, -8, pollen=True))
s.add(pill(330, 520, 'Sip nectar'), pill(900, 560, 'Drop pollen'))
s.add(theo(110, 800, .75, left=(-60, -110), right=(60, -280), mouth='grin',
           front=g(f'<path d="M-24 24 L -50 50" stroke="#8d5a2b" stroke-width="14" stroke-linecap="round"/><circle cx="0" cy="0" r="34" fill="#d8f0fb" opacity=".55" stroke="#3a2a20" stroke-width="8"/>', 110, -330)))
s.save(SLUG, 'honey-bee-carries-yellow-pollen-from-one-pink-flower-to-the-next',
       'A close up of two big pink flowers: a smiling honey bee dusted with yellow pollen flies along a dotted path from the first flower, where it sips nectar, to the second flower, where it drops pollen, while Theo peeks in with a magnifying glass')

# 3. At the hives: Theo does the bee dance while Aunt Rosa holds up a honeycomb frame
s = Scene(sky='#bfe3f5')
s.add(sun(110, 90, 44), cloud(800, 70, .7))
s.add(ground('#9ccf6e', 480))
s.add(f'<rect x="0" y="440" width="1200" height="20" fill="#c98b4b"/>' + ''.join(f'<rect x="{x}" y="400" width="16" height="70" rx="4" fill="{F("#c98b4b", "cyl")}"/>' for x in range(20, 1200, 110)))
s.add(hive(860, 620, .85), hive(1080, 620, .85, '#e6f2d8', '#7cb342'))
for bx, by, r in ((760, 300, 10), (930, 260, -15), (1020, 330, 5), (1130, 280, 20), (720, 230, -10)):
    s.add(bee(bx, by, .45, r))
for fx, c in ((60, '#f2b134'), (150, '#e85d9a'), (1150, '#8e6bbf')):
    s.add(flower(fx, 790, .7, c, '#8d5a2b' if c == '#f2b134' else '#f7c95a', 170))
s.add(rosa(640, 770, .95, left=(70, -196), right=(150, -186), hat=True, mouth='grin', extra=frame_comb(124, -236, .7)))
s.add(f'<path d="M160 620 q -14 -20 0 -40 M440 620 q 14 -20 0 -40" stroke="#3a2a20" stroke-width="5" fill="none" stroke-linecap="round"/>'
      f'<path d="M170 760 q -20 10 -40 0 M440 760 q 20 10 40 0" stroke="#3a2a20" stroke-width="5" fill="none" stroke-linecap="round"/>')
s.add(theo(300, 780, 1.0, left=(-110, -230), right=(110, -230), mouth='grin',
           extra=f'<path d="M-60 -170 Q -100 -200 -96 -150 Q -78 -150 -60 -170 Z M60 -170 Q 100 -200 96 -150 Q 78 -150 60 -170 Z" fill="#e8f6ff" opacity=".9" stroke="#9fc6dd" stroke-width="2"/>'))
s.add(speech(300, 330, 'Wiggle, wiggle, waggle!', tail=(0, 40)))
s.add(g(f'<rect x="-34" y="-80" width="68" height="80" rx="12" fill="{F("#f2b134", "cyl")}" opacity=".95"/><rect x="-30" y="-96" width="60" height="18" rx="5" fill="{F("#d7a13a", "cyl")}"/>'
        f'<rect x="-22" y="-58" width="44" height="30" rx="4" fill="#fff8e1"/>' + label(0, -36, 'HONEY', '#8d5a2b', 13), 500, 790))
s.save(SLUG, 'boy-does-bee-dance-beside-beehives-as-aunt-in-veil-hat-shows-honeycomb',
       'Beside two striped beehive boxes with bees buzzing around, Theo wiggles in a happy bee dance with paper wings saying wiggle, wiggle, waggle, while Aunt Rosa in a beekeeper hat with a see-through veil holds up a frame of golden honeycomb next to a jar of honey')
print('ok')
