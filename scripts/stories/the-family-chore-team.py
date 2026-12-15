import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-family-chore-team'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
KAI = dict(skin='#c68b5e', hair='#2b1d14', shirt='#3d8fd1', pants='#4a4a5a', shoes='#3a2a20', pony=False)
JUNE = dict(skin='#c68b5e', hair='#2b1d14', shirt='#f2b134', pants='#e85d75', shoes='#8e3b5e', pony=True)
MOM = dict(skin='#c68b5e', hair='#2b1d14', top='#43a047', skirt='#3d5a80', glasses=False, bun=True)
DAD = dict(skin='#b97a50', hair='#1e140e', top='#e8742c', skirt='#4a4a5a', glasses=True, bun=False)

def _repose(out, skin, poses, sh, dflt, w, r):
    dk = _mix(skin, -.12)
    for side, hand_at in poses:
        if not hand_at: continue
        sx = sh[0] * side
        pat = r'<path d="M%d %d Q [-\d.]+ [-\d.]+ [-\d.]+ [-\d.]+" stroke="[^"]*" stroke-width="%d"[^>]*/><circle cx="[-\d.]+" cy="[-\d.]+" r="%d" fill="[^"]*"/>' % (sx, sh[1], w, r)
        m = [mm for mm in re.finditer(pat, out)]
        if not m: continue
        hx, hy = hand_at
        new = (f'<path d="M{sx} {sh[1]} Q {(sx+hx)/2 + 12*side} {(sh[1]+hy)/2 + 10} {hx} {hy}" stroke="{dk}" stroke-width="{w}" fill="none" stroke-linecap="round"/>'
               f'<circle cx="{hx}" cy="{hy}" r="{r}" fill="{F(skin)}"/>')
        out = out.replace(m[0].group(0), new, 1)
    return out

def adult(x, base, s=1, left=None, right=None, **kw):
    """grown_up with optional hands: left/right = (hx, hy) in local coords (shoulders at +-46, -236)."""
    return _repose(grown_up(x, base, s, **kw), kw['skin'], ((-1, left), (1, right)), (46, -236), None, 22, 14)

def child(x, base, s=1, left=None, right=None, **kw):
    """kid with optional hands: left/right = (hx, hy) in local coords (shoulders at +-34, -168)."""
    return _repose(kid(x, base, s, **kw), kw['skin'], ((-1, left), (1, right)), (34, -168), None, 20, 13)

def room(wall='#fdf1d6'):
    out = f'<rect x="0" y="0" width="1200" height="800" fill="{F(wall, "vert")}"/>'
    out += ''.join(f'<rect x="{x}" y="0" width="4" height="600" fill="{_mix(wall, -.06)}"/>' for x in range(60, 1200, 120))
    out += f'<rect x="0" y="600" width="1200" height="200" fill="{F("#c98b4b", "vert")}"/><rect x="0" y="592" width="1200" height="14" fill="#ffffff"/>'
    out += ''.join(f'<rect x="0" y="{y}" width="1200" height="3" fill="#a8703a" opacity=".6"/>' for y in (650, 710, 770))
    return out

def couch(x, y, w=420, c='#8e6bbf'):
    return (shadow(x + w / 2, y + 170, w * .5, 14, .18) +
            f'<rect x="{x}" y="{y}" width="{w}" height="120" rx="30" fill="{F(c, "vert")}"/>'
            f'<rect x="{x+20}" y="{y+80}" width="{w-40}" height="70" rx="20" fill="{F(_mix(c, .15), "vert")}"/>'
            f'<rect x="{x-20}" y="{y+50}" width="50" height="110" rx="22" fill="{F(c, "cyl")}"/><rect x="{x+w-30}" y="{y+50}" width="50" height="110" rx="22" fill="{F(c, "cyl")}"/>'
            f'<rect x="{x+20}" y="{y+150}" width="16" height="22" fill="#5a3a24"/><rect x="{x+w-36}" y="{y+150}" width="16" height="22" fill="#5a3a24"/>')

def blocks(pts):
    cols = ['#d7263d', '#3d8fd1', '#f2b134', '#43a047', '#8e6bbf']
    return ''.join(f'<rect x="{x-20}" y="{y-20}" width="40" height="40" rx="6" fill="{F(cols[i % 5])}" transform="rotate({(i*23) % 40 - 20} {x} {y})"/>' for i, (x, y) in enumerate(pts))

def ball(x, y, r=34):
    return shadow(x, y + r, r * .9, 6, .2) + f'<circle cx="{x}" cy="{y}" r="{r}" fill="{F("#d7263d")}"/><path d="M{x-r} {y} Q {x} {y-r*.5} {x+r} {y}" stroke="#ffffff" stroke-width="5" fill="none"/>'

def teddy(x, y, s=1, c='#b07a4a'):
    t = (f'<ellipse cx="0" cy="20" rx="30" ry="34" fill="{F(c)}"/><circle cx="0" cy="-26" r="26" fill="{F(c)}"/>'
         f'<circle cx="-20" cy="-46" r="10" fill="{F(c)}"/><circle cx="20" cy="-46" r="10" fill="{F(c)}"/>'
         f'<circle cx="-8" cy="-30" r="3.5" fill="{INK}"/><circle cx="8" cy="-30" r="3.5" fill="{INK}"/><ellipse cx="0" cy="-18" rx="7" ry="5" fill="#5a3a24"/>')
    return g(t, x, y, s)

def basket_clothes(x, y, s=1, spill=True):
    t = (shadow(0, 70, 90, 12, .2) +
         (f'<path d="M-60 -10 Q -40 -50 -10 -30 Q 20 -60 50 -24 Q 70 -40 70 -6 Z" fill="{F("#f28bb4")}"/><path d="M-30 -20 Q 0 -54 30 -20 Z" fill="{F("#7ec8e3")}"/>' if spill else '') +
         f'<path d="M-80 -10 H 80 L 66 70 H -66 Z" fill="{F("#e8d4a8", "cyl")}"/>'
         + ''.join(f'<path d="M{xx} -6 L {xx*0.84:.0f} 66" stroke="#c9b07a" stroke-width="5"/>' for xx in range(-60, 70, 30))
         + f'<rect x="-86" y="-16" width="172" height="16" rx="8" fill="{F("#d6bd8a", "vert")}"/>')
    return g(t, x, y, s)

def window_plant(x, y):
    return window(x, y, 260, 220, '#ffffff', '#bfe3f5') + f'<circle cx="{x+190}" cy="{y+70}" r="26" fill="{F("#ffd34d")}"/>' + cloud(x + 40, y + 80, .55)

def flower_pot(x, base, s=1, dry=False):
    stem = '#7cb342' if not dry else '#a8a86a'
    t = (shadow(0, 0, 50, 10, .2) + f'<path d="M-40 -80 H 40 L 30 0 H -30 Z" fill="{F("#c8642b", "cyl")}"/><rect x="-46" y="-92" width="92" height="18" rx="6" fill="{F("#d9773a", "vert")}"/>'
         f'<path d="M0 -92 V -180 M -6 -130 Q -40 -150 -46 -176 M 6 -140 Q 40 -160 46 -186" stroke="{stem}" stroke-width="7" fill="none" stroke-linecap="round"/>'
         + ''.join(f'<circle cx="{fx}" cy="{fy}" r="18" fill="{F(fc)}"/><circle cx="{fx}" cy="{fy}" r="7" fill="#f2b134"/>' for fx, fy, fc in ((0, -190, '#e85d75'), (-48, -182, '#8e6bbf'), (48, -192, '#3d8fd1'))))
    return g(t, x, base, s)

def watering_can(x, y, s=1):
    t = (f'<path d="M-40 -30 H 30 V 30 Q 30 40 20 40 H -30 Q -40 40 -40 30 Z" fill="{F("#43a047", "cyl")}"/>'
         f'<path d="M28 -10 L 86 -46" stroke="#43a047" stroke-width="12" stroke-linecap="round"/><ellipse cx="90" cy="-48" rx="10" ry="14" fill="{F("#2e7d32")}" transform="rotate(-30 90 -48)"/>'
         f'<path d="M-30 -30 Q -10 -64 20 -30" stroke="#2e7d32" stroke-width="8" fill="none"/>')
    return g(t, x, y, s)

def vacuum(x, y, hx, hy):
    return (shadow(x, y + 8, 60, 8, .2) + f'<path d="M{hx} {hy} L {x+10} {y-30}" stroke="#6f7a84" stroke-width="10" stroke-linecap="round"/>'
            f'<rect x="{x-60}" y="{y-34}" width="120" height="40" rx="14" fill="{F("#d7263d", "vert")}"/><rect x="{x-56}" y="{y-2}" width="112" height="10" rx="4" fill="#3a2a20"/>'
            f'<rect x="{hx-14}" y="{hy-10}" width="28" height="20" rx="8" fill="#3a2a20"/>')

def toy_bin(x, base, c='#3d8fd1'):
    return shadow(x, base, 70, 10, .2) + f'<path d="M{x-66} {base-100} H {x+66} L {x+56} {base} H {x-56} Z" fill="{F(c, "cyl")}"/><rect x="{x-72}" y="{base-108}" width="144" height="16" rx="8" fill="{F(_mix(c, .1), "vert")}"/>' + blocks(((x - 24, base - 112), (x + 18, base - 118)))

def chart(x, y, w=380, h=300, stars=None):
    """The Family Chore Team chart: four rows (Kai, June, Mom, Dad) with star boxes."""
    names = (('Kai', '#3d8fd1'), ('June', '#f2b134'), ('Mom', '#43a047'), ('Dad', '#e8742c'))
    out = (shadow(x + w / 2, y + h + 10, w * .45, 8, .12) + f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="#ffffff" stroke="#3a2a20" stroke-width="4"/>'
           f'<text x="{x+w/2}" y="{y+44}" text-anchor="middle" font-family="{FONT}" font-size="30" font-weight="bold" fill="#8e3b5e">Family Chore Team</text>'
           f'<circle cx="{x+w/2}" cy="{y-6}" r="10" fill="#d7263d"/>')
    for i, (n, c) in enumerate(names):
        ry = y + 70 + i * 56
        out += f'<rect x="{x+16}" y="{ry}" width="90" height="44" rx="10" fill="{c}"/><text x="{x+61}" y="{ry+31}" text-anchor="middle" font-family="{FONT}" font-size="24" font-weight="bold" fill="#ffffff">{n}</text>'
        for k in range(4):
            bx = x + 124 + k * 62
            out += f'<rect x="{bx}" y="{ry}" width="50" height="44" rx="8" fill="none" stroke="#c9b9a8" stroke-width="3"/>'
            if stars is None or (i, k) in stars:
                cx, cy, r = bx + 25, ry + 22, 17
                pts = ' '.join(f'{cx + (r if j % 2 == 0 else r*.45) * math.sin(j*math.pi/5):.1f},{cy - (r if j % 2 == 0 else r*.45) * math.cos(j*math.pi/5):.1f}' for j in range(10))
                out += f'<polygon points="{pts}" fill="{F("#f2b134")}" stroke="#c98b1a" stroke-width="2"/>'
    return out

def bulb(x, y):
    return (f'<circle cx="{x}" cy="{y}" r="28" fill="{F("#ffe066")}"/><rect x="{x-12}" y="{y+24}" width="24" height="16" rx="4" fill="#9aa5ad"/>'
            + ''.join(f'<line x1="{x+math.cos(a)*38:.0f}" y1="{y+math.sin(a)*38:.0f}" x2="{x+math.cos(a)*54:.0f}" y2="{y+math.sin(a)*54:.0f}" stroke="#f2b134" stroke-width="5" stroke-linecap="round"/>' for a in [math.pi*(1 + k/4) for k in range(5)]))

# 1. Saturday morning mess: Kai holds up his idea
s = Scene()
s.add(room(), window_plant(860, 120), couch(80, 400, 440))
s.add(adult(180, 720, .95, right=(52, -372), **DAD))                           # Dad scratches his head
s.add(f'<text x="250" y="270" font-family="{FONT}" font-size="34" font-weight="bold" fill="#8a6a4a" opacity=".8">Phew...</text>')
s.add(adult(1010, 730, .95, left=(-80, -190), right=(80, -190), **MOM), basket_clothes(1010, 560, .9))
s.add(blocks(((330, 700), (380, 730), (430, 690), (760, 750), (900, 760))), teddy(700, 690, .8), ball(260, 740, 30))
s.add(child(820, 740, .66, right=(64, -100), **JUNE))
s.add(child(580, 720, .92, left=(-50, -100), right=(50, -100), **KAI))
s.add(f'<rect x="470" y="545" width="220" height="100" rx="10" fill="#ffffff" stroke="#3a2a20" stroke-width="3"/>'
      f'<text x="580" y="587" text-anchor="middle" font-family="{FONT}" font-size="28" font-weight="bold" fill="#3d8fd1">Family</text>'
      f'<text x="580" y="625" text-anchor="middle" font-family="{FONT}" font-size="28" font-weight="bold" fill="#8e3b5e">Chore Team!</text>')
s.add(f'<circle cx="534" cy="630" r="13" fill="{F(KAI["skin"])}"/><circle cx="626" cy="630" r="13" fill="{F(KAI["skin"])}"/>')
s.add(bulb(580, 290))
s.save(SLUG, 'boy-holds-up-family-chore-team-sign-in-messy-living-room',
       'Kai holding up a sign that says Family Chore Team in a messy living room with toys on the floor while Dad looks tired, Mom carries a full laundry basket and little sister June plays')

# 2. Everyone has a job: Dad vacuums, June puts toys away, Mom folds towels, Kai waters the flowers
s = Scene()
s.add(room(), window_plant(860, 120), couch(380, 400, 360, '#8e6bbf'))
s.add(adult(160, 730, .92, right=(70, -170), **DAD), vacuum(330, 740, 226, 574))
s.add(toy_bin(520, 760), blocks(((600, 770), (640, 745))))
s.add(child(420, 760, .66, right=(80, -150), **JUNE))
s.add(adult(720, 720, .92, left=(-50, -190), right=(50, -190), **MOM))
s.add(f'<rect x="660" y="520" width="120" height="70" rx="8" fill="{F("#7ec8e3", "vert")}"/><path d="M660 548 H 780" stroke="#5aa8c8" stroke-width="4"/>')
s.add(f'<circle cx="674" cy="545" r="13" fill="{F(MOM["skin"])}"/><circle cx="766" cy="545" r="13" fill="{F(MOM["skin"])}"/>')
s.add(f'<g>' + ''.join(f'<rect x="560" y="{y}" width="90" height="22" rx="6" fill="{F(c, "vert")}"/>' for y, c in ((566, '#f28bb4'), (544, '#f2b134'), (522, '#7ec8e3'))) + '</g>')
s.add(flower_pot(1110, 760, .9))
s.add(child(950, 740, .9, right=(64, -150), **KAI), watering_can(1000, 598, .9))
s.add(''.join(f'<path d="M{1084+k*10} {552+k*12} q 4 10 0 16" stroke="#7ec8e3" stroke-width="4" fill="none" stroke-linecap="round"/>' for k in range(3)))
s.save(SLUG, 'family-doing-chores-together-dad-vacuums-mom-folds-towels-kids-help',
       'The whole family doing chores together: Dad vacuums, Mom folds towels, little June puts blocks in a blue toy bin and Kai waters the flowers by the window')

# 3. The chart is full of stars, and it is park time
s = Scene()
s.add(room('#fbe9d0'))
s.add(chart(410, 90, 380, 300, stars={(i, k) for i in range(4) for k in range(4)} - {(2, 2)}))
s.add(adult(220, 730, .95, left=(-110, -340), right=(110, -340), **DAD))
s.add(adult(980, 730, .95, left=(-110, -340), right=(110, -340), **MOM))
s.add(child(1120, 740, .62, left=(-60, -250), right=(60, -250), **JUNE))
s.add(f'<rect x="530" y="600" width="160" height="70" rx="10" fill="{F("#d39a62", "vert")}"/><rect x="540" y="670" width="20" height="60" fill="#a8703a"/><rect x="660" y="670" width="20" height="60" fill="#a8703a"/>')
s.add(child(610, 604, .86, right=(80, -330), **KAI))
cx, cy, r = 683, 300, 17
s.add(f'<polygon points="' + ' '.join(f'{cx + (r if j % 2 == 0 else r*.45) * math.sin(j*math.pi/5):.1f},{cy - (r if j % 2 == 0 else r*.45) * math.cos(j*math.pi/5):.1f}' for j in range(10)) + f'" fill="{F("#f2b134")}" stroke="#c98b1a" stroke-width="2"/>')
s.add(ball(400, 730, 34), f'<g transform="translate(830 700)">{shadow(0, 44, 70, 10, .2)}<path d="M-34 -10 Q 0 -70 34 -10" stroke="#a0663a" stroke-width="8" fill="none"/><path d="M-60 -10 H 60 L 50 44 H -50 Z" fill="{F("#c98b4b", "cyl")}"/><path d="M-50 -14 L 0 -34 L 50 -14 L 30 8 L -30 8 Z" fill="#d7263d"/><path d="M-30 -22 L 30 -22 M -14 -30 L 14 4" stroke="#ffffff" stroke-width="4"/></g>')
s.add(''.join(f'<circle cx="{x}" cy="{y}" r="6" fill="{c}"/>' for x, y, c in ((350, 160, '#d7263d'), (380, 420, '#3d8fd1'), (850, 140, '#43a047'), (870, 430, '#f2b134'), (320, 300, '#8e6bbf'), (900, 300, '#e85d75'))))
s.save(SLUG, 'boy-adds-last-star-to-family-chore-chart-family-cheers',
       'Kai standing on a little stool puts the last gold star on the Family Chore Team chart while Dad, Mom and June cheer, with a ball and a picnic basket ready for the park')
print('ok')
