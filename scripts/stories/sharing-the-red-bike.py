import sys, re, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'sharing-the-red-bike'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
JONAH = dict(skin='#f0c8a8', hair='#c27a3a', shirt='#2fa3a3', pants='#3d5a80', shoes='#3a2a20', pony=False)
JONAH_HELMET = '#2f7fc1'
LENA = dict(skin='#7a4a2e', hair='#1e120c', shirt='#7cb342', pants='#8e5bbf', shoes='#e85d75', pony=True)
GRANDPA = dict(skin='#f0c8a8', hair='#d9d4cc', top='#b5452c', skirt='#5b4a3a', glasses=True, bun=False)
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


def _add(out, extra):
    k = out.rindex('</g>'); return out[:k] + extra + out[k:]


MOUTH = '<path d="M-13 -242 Q 0 -230 13 -242" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>'


def child(x, base, s=1, left=None, right=None, mouth='smile', brows=None, hot=False, hat=None, fists=False, down=False, pack=None, holding='', **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if down:   # eyes looking down at the shoes
        out = re.sub(r'<ellipse cx="-?19" cy="-266" rx="7" ry="10" fill="[^"]*"/>', '', out)
        out = re.sub(r'<circle cx="-?[0-9.]+" cy="-270" r="2.8" fill="#fff"/>', '', out)
        out = _add(out, '<path d="M-28 -262 Q -19 -254 -10 -262 M10 -262 Q 19 -254 28 -262" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>')
    if pack:   # a backpack behind the body, straps over the shoulders
        k = out.index('>') + 1; out = out[:k] + f'<rect x="-50" y="-196" width="100" height="120" rx="26" fill="{F(pack, "cyl")}"/>' + out[k:]
        k = out.index('<rect x="-11" y="-212"'); out = out[:k] + f'<path d="M-24 -190 Q -30 -150 -26 -112 M24 -190 Q 30 -150 26 -112" stroke="{_mix(pack, -.25)}" stroke-width="9" fill="none" stroke-linecap="round"/>' + out[k:]
    if mouth != 'smile':
        out = out.replace(MOUTH, '', 1)
        out = _add(out, {'shout': '<path d="M-20 -248 Q 0 -256 20 -248 Q 18 -214 0 -212 Q -18 -214 -20 -248 Z" fill="#7a2a22"/><ellipse cx="0" cy="-222" rx="9" ry="6" fill="#e8737a"/>',
                         'talk': '<path d="M-12 -242 Q 0 -226 12 -242 Z" fill="#7a2a22"/>',
                         'oh': '<ellipse cx="0" cy="-236" rx="8" ry="10" fill="#7a2a22"/>',
                         'blow': '<circle cx="0" cy="-238" r="6" fill="#7a2a22"/>',
                         'grin': '<path d="M-16 -244 Q 0 -218 16 -244 Z" fill="#7a2a22"/>', 'flat': '<path d="M-9 -238 Q 0 -241 9 -238" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>'}[mouth])
    if brows == 'mad':
        out = _add(out, '<path d="M-32 -292 L -10 -282 M32 -292 L 10 -282" stroke="#22160f" stroke-width="6" stroke-linecap="round"/>')
    if hot:
        out = _add(out, '<circle cx="-34" cy="-246" r="17" fill="#e0453a" opacity=".55" filter="url(#blush)"/><circle cx="34" cy="-246" r="17" fill="#e0453a" opacity=".55" filter="url(#blush)"/>')
    out = _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    if fists:   # knuckle lines on the hands so they read as tight fists
        for hx, hy in fists:
            out = _add(out, f'<path d="M{hx-7} {hy-4} h 14 M{hx-7} {hy+3} h 14" stroke="{_mix(kw["skin"], -.35)}" stroke-width="2.5" stroke-linecap="round"/>')
    if holding:
        out = _add(out, holding)
    if hat:
        out = _add(out, f'<path d="M-66 -284 C -68 -360 68 -360 66 -284 Z" fill="{F(hat)}"/><rect x="-68" y="-296" width="136" height="24" rx="12" fill="{F(_mix(hat, -.15), "vert")}"/><circle cx="0" cy="-350" r="18" fill="{F("#ffffff")}"/>')
    return out


def adult(x, base, s=1, left=None, right=None, mouth='smile', hat=None, **kw):
    out = re.sub(SHINE, '', grown_up(x, base, s, **kw))
    if hat:
        out = _add(out, f'<path d="M-64 -350 C -66 -424 66 -424 64 -350 Z" fill="{F(hat)}"/><rect x="-66" y="-362" width="132" height="24" rx="12" fill="{F(_mix(hat, -.15), "vert")}"/><circle cx="0" cy="-414" r="18" fill="{F("#ffffff")}"/>')
    if mouth == 'blow':
        out = out.replace('<path d="M-15 -304 Q 0 -290 15 -304" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>', '<circle cx="0" cy="-300" r="7" fill="#7a2a22"/>', 1)
    return _repose(out, kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)


def bubble(x, y, lines, c, size=34, tip=None):
    lines = [lines] if isinstance(lines, str) else lines
    w = max(len(t) for t in lines) * size * 0.56 + 56; h = len(lines) * size * 1.2 + 34
    bx, by = max(x-w/2+60, min(x+w/2-60, tip[0])), y+h-20
    return (f'<path d="M{bx-22} {by} L {tip[0]} {tip[1]} L {bx+22} {by} Z" fill="#fff" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>'
            f'<rect x="{x-w/2:.0f}" y="{y}" width="{w:.0f}" height="{h:.0f}" rx="30" fill="#fff" stroke="{c}" stroke-width="6"/>'
            + ''.join(f'<text x="{x}" y="{y + 18 + size*(0.92 + i*1.2):.0f}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{t}</text>' for i, t in enumerate(lines)))


def room(wall_c, floor='#cfa06d'):
    return (f'<rect width="1200" height="800" fill="{F(wall_c, "vert")}"/><rect y="590" width="1200" height="210" fill="{F(floor, "vert")}"/><rect y="584" width="1200" height="12" fill="{_mix(floor, -.2)}"/>')


def snow_window(x, y, w=250, h=210):
    flakes = ''.join(f'<circle cx="{x + 30 + (i*47) % (w-50)}" cy="{y + 30 + (i*61) % (h-50)}" r="{4 + i % 3}" fill="#fff"/>' for i in range(14))
    return window(x, y, w, h, view='#a9cde6') + flakes + f'<rect x="{x+14}" y="{y+h-40}" width="{w-28}" height="26" fill="#f4f8fb"/>'


def snow_tree(x, base, s=1):
    return g(shadow(0, 2, 70) + '<rect x="-12" y="-60" width="24" height="60" fill="#7a5129"/>' + ''.join(
        f'<path d="M{-90 + i*16} {-50 - i*70} L 0 {-170 - i*70} L {90 - i*16} {-50 - i*70} Z" fill="{F("#2f7a4a")}"/><path d="M{-60 + i*12} {-110 - i*70} Q 0 {-140 - i*70} {60 - i*12} {-110 - i*70} L 0 {-170 - i*70} Z" fill="#ffffff" opacity=".9"/>' for i in range(3)), x, base, s)


def octopus(x, y, s=1, c='#e8742c', line=False):
    """A simple octopus: round head and eight wiggly arms. line=True draws it as lines pressed into snow."""
    arms = ''.join(f'<path d="M{-42 + i*12} 20 q {(-14 if i % 2 else 14)} 30 {-10 + i*3 - 8 + (i-3.5)*10} 62 q {(10 if i % 2 else -10)} 16 {(i-3.5)*6} 26" stroke="{c if line else _mix(c, -.05)}" stroke-width="{6 if line else 14}" fill="none" stroke-linecap="round"/>' for i in range(8))
    if line:
        body = f'<ellipse cx="0" cy="-10" rx="52" ry="46" fill="none" stroke="{c}" stroke-width="6"/><circle cx="-16" cy="-14" r="5" fill="{c}"/><circle cx="16" cy="-14" r="5" fill="{c}"/><path d="M-10 6 Q 0 14 10 6" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round"/>'
    else:
        body = f'<ellipse cx="0" cy="-10" rx="52" ry="46" fill="{F(c)}"/><circle cx="-16" cy="-14" r="6" fill="#3a2a20"/><circle cx="16" cy="-14" r="6" fill="#3a2a20"/><path d="M-10 6 Q 0 14 10 6" stroke="#3a2a20" stroke-width="4" fill="none" stroke-linecap="round"/>'
    return g(arms + body, x, y, s)




def bike(x, base, s=1, c='#d7263d', part='all', flip=False):
    """A side view kids' bike facing right. part: 'back' (rear wheel), 'front' (frame, front wheel, bars), 'all'."""
    def wheel(cx):
        spokes = ''.join(f'<path d="M{cx} -62 L {cx + 50*math.cos(a*math.pi/4):.1f} {-62 + 50*math.sin(a*math.pi/4):.1f}" stroke="#b8c0c8" stroke-width="3"/>' for a in range(8))
        return (f'<circle cx="{cx}" cy="-62" r="60" fill="none" stroke="#2b2b2b" stroke-width="13"/><circle cx="{cx}" cy="-62" r="51" fill="none" stroke="#9aa4ad" stroke-width="3"/>'
                + spokes + f'<circle cx="{cx}" cy="-62" r="9" fill="{F("#cfd6dc")}"/>')
    dk = _mix(c, -.25)
    back = wheel(-104)
    front = (f'<path d="M-104 -62 L -6 -62 L -46 -158 Z" fill="none" stroke="{c}" stroke-width="13" stroke-linejoin="round"/>'
             f'<path d="M-6 -62 L 84 -150 M-46 -158 L 84 -150" stroke="{c}" stroke-width="13" stroke-linecap="round"/>'
             f'<path d="M84 -150 L 104 -62" stroke="{dk}" stroke-width="11" stroke-linecap="round"/>'
             f'<circle cx="-6" cy="-62" r="16" fill="{F("#9aa4ad")}"/><path d="M-6 -62 L 14 -30" stroke="#5a636b" stroke-width="7" stroke-linecap="round"/><rect x="2" y="-32" width="30" height="9" rx="3" fill="#2b2b2b"/>'
             f'<path d="M-46 -158 L -50 -180" stroke="#9aa4ad" stroke-width="9"/><path d="M-80 -186 Q -48 -198 -20 -186 Q -46 -176 -80 -186 Z" fill="{F("#2b2b2b")}"/>'
             f'<path d="M84 -150 L 78 -198" stroke="#9aa4ad" stroke-width="9" stroke-linecap="round"/><path d="M60 -202 L 100 -198" stroke="#9aa4ad" stroke-width="9" stroke-linecap="round"/>'
             f'<rect x="92" y="-207" width="22" height="16" rx="7" fill="#2b2b2b"/><circle cx="68" cy="-212" r="9" fill="{F("#e3e8ec")}"/>'
             + wheel(104))
    inner = {'back': back, 'front': front, 'all': back + front}[part]
    if part != 'front': inner = shadow(0, -2, 150, 16, .22) + inner
    return f'<g transform="translate({x},{base}) scale({-s if flip else s},{s})">{inner}</g>'


def helmet(c):
    return (f'<path d="M-70 -270 C -74 -366 74 -366 70 -270 Q 0 -290 -70 -270 Z" fill="{F(c)}"/>'
            f'<path d="M-30 -340 Q -24 -312 -26 -290 M0 -348 V -290 M30 -340 Q 24 -312 26 -290" stroke="{_mix(c, -.25)}" stroke-width="5" fill="none" stroke-linecap="round"/>'
            f'<path d="M-62 -270 Q -56 -232 -24 -222 M62 -270 Q 56 -232 24 -222" stroke="#3a2a20" stroke-width="4" fill="none"/>')


def seated(out):
    """Turn a standing kid() into one sitting on a step: short bent legs."""
    out = re.sub(r'<rect x="-28" y="-92" width="24" height="80" rx="12" fill="([^"]*)"/><rect x="4" y="-92" width="24" height="80" rx="12" fill="[^"]*"/>',
                 r'<rect x="-30" y="-96" width="26" height="54" rx="13" fill="\1"/><rect x="4" y="-96" width="26" height="54" rx="13" fill="\1"/>', out)
    return out.replace('cy="-10" rx="22" ry="12"', 'cy="-40" rx="22" ry="12"')


def rider(x, base, s=1, c='#d7263d', hel='#2f7fc1', mouth='grin', **kw):
    """A child riding the bike: rear wheel, then the child, then the frame and front wheel over the legs."""
    kidsvg = child(x - 20*s, base - 92*s, s, left=(76, -110), right=(98, -114), mouth=mouth, holding=helmet(hel), **kw)
    return bike(x, base, s, c, 'back') + kidsvg + bike(x, base, s, c, 'front')


def sand_timer(x, y, s=1):
    return g(f'<rect x="-34" y="-74" width="68" height="12" rx="5" fill="{F("#b97a45", "vert")}"/><rect x="-34" y="62" width="68" height="12" rx="5" fill="{F("#b97a45", "vert")}"/>'
             '<path d="M-26 -62 L 26 -62 Q 26 -18 4 0 Q 26 18 26 62 L -26 62 Q -26 18 -4 0 Q -26 -18 -26 -62 Z" fill="#e8f4fb" stroke="#9fb6cf" stroke-width="3"/>'
             '<path d="M-14 -20 L 14 -20 Q 8 -8 2 -2 L -2 -2 Q -8 -8 -14 -20 Z" fill="#f2c25a"/><path d="M0 0 V 40" stroke="#f2c25a" stroke-width="3"/><path d="M-22 60 Q 0 30 22 60 Z" fill="#f2c25a"/>'
             '<path d="M-38 -62 V 62 M38 -62 V 62" stroke="#8d5a2b" stroke-width="6"/>', x, y, s)


def sign(x, y, word, c, s=1):
    return g(f'<path d="M0 0 V 120" stroke="#c99a63" stroke-width="10" stroke-linecap="round"/><circle cx="0" cy="-10" r="56" fill="{F(c)}" stroke="#fff" stroke-width="6"/>'
             f'<text x="0" y="2" text-anchor="middle" font-family="{FONT}" font-size="{30 if len(word) > 2 else 38}" font-weight="bold" fill="#fff">{word}</text>', x, y, s)


def house(x=0):
    return (f'<rect x="{x}" y="160" width="380" height="440" fill="{F("#f4d9a8", "vert")}"/><path d="M{x-30} 170 L {x+190} 40 L {x+410} 170 Z" fill="{F("#b5452c", "vert")}"/>'
            + window(x + 30, 230, 120, 120, view='#bfe3f5') + f'<rect x="{x+200}" y="300" width="130" height="250" rx="6" fill="{F("#2f7fc1", "vert")}"/><circle cx="{x+310}" cy="430" r="8" fill="#f2b134"/>')


def steps(x, top=550):
    return ''.join(f'<rect x="{x - i*20}" y="{top + i*30}" width="{170 + i*40}" height="32" fill="{F("#c9c2b4", "vert")}" stroke="#a9a294" stroke-width="2"/>' for i in range(2))


def street():
    return (f'<rect y="560" width="1200" height="240" fill="{F("#9ccf6e", "vert")}"/><rect y="640" width="1200" height="120" fill="{F("#d9d4cc", "vert")}"/>'
            + ''.join(f'<path d="M{i*150} 640 l -20 120" stroke="#bdb7ae" stroke-width="3"/>' for i in range(1, 9))
            + f'<rect y="760" width="1200" height="40" fill="#8a8f99"/>')


def ring(x, y):
    return (f'<path d="M{x} {y} q 14 -10 0 -22 M{x+12} {y+6} q 22 -16 0 -34" stroke="#f2b134" stroke-width="5" fill="none" stroke-linecap="round"/>'
            f'<text x="{x+30}" y="{y-10}" font-family="{FONT}" font-size="30" font-weight="bold" fill="#c2541b">Ring, ring!</text>')


# ---------- 1. Jonah rides; Lena waits on the steps ----------
s = Scene(sky='#cfe9f7')
s.add(sun(1080, 110, 56), cloud(640, 110, 1), cloud(300, 80, .7))
s.add(street(), house(0), steps(190, 550))
s.add(tree(1120, 600, .9, crown=('#7cb342', '#5c9e3a', '#8fc95a')))
s.add(g(seated(child(0, 0, .82, left=(-30, -210), right=(30, -210), mouth='flat', **LENA)), 265, 610, 1))
s.add(rider(720, 750, 1.05, mouth='grin', **JONAH))
s.add(ring(800, 300))
s.save(SLUG, 'boy-rides-new-red-bike-while-friend-waits',
       'Jonah rides his shiny new red bike down the sidewalk in a blue helmet while his neighbor Lena sits on the front steps with her chin in her hands')

# ---------- 2. Grandpa and the sand timer ----------
s = Scene(sky='#cfe9f7')
s.add(sun(1100, 100, 50), cloud(860, 120, .8))
s.add(street(), house(-120), steps(70, 550))
s.add(adult(330, 720, 1.05, right=(100, -380), mouth='smile', **GRANDPA))
s.add(sand_timer(437, 300, 1.0))
s.add(bike(760, 740, 1.0))
s.add(child(620, 760, 1.0, right=(130, -210), mouth='smile', holding=helmet(JONAH_HELMET), **JONAH))
s.add(child(960, 760, 1.0, left=(-120, -196), mouth='grin', holding=helmet('#f2b134'), **LENA))
s.add(bubble(640, 40, 'A turn is not keeping.', '#8d3a1e', 34, tip=(352, 296)))
s.save(SLUG, 'grandpa-holds-sand-timer-for-taking-turns',
       'Grandpa holds up a sand timer while Jonah hands the red bike to Lena, who is wearing a yellow helmet')

# ---------- 3. The Stop and Go game ----------
s = Scene(sky='#cfe9f7')
s.add(sun(660, 100, 50), cloud(250, 60, .6), cloud(1000, 120, .9))
s.add(street(), house(-250), steps(-60, 550))
s.add(adult(90, 550, .8, mouth='smile', **GRANDPA))
s.add(tree(1130, 600, .8, crown=('#7cb342', '#5c9e3a', '#8fc95a')))
s.add(child(400, 760, 1.05, left=(-80, -300), right=(80, -330), mouth='talk', holding=helmet(JONAH_HELMET), **JONAH))
s.add(sign(316, 410, 'STOP', '#d7263d', .9), sign(484, 380, 'GO', '#3c9a4a', .9))
s.add(rider(820, 750, 1.05, hel='#f2b134', mouth='grin', **LENA))
s.add(bubble(430, 30, 'Go!', '#3c9a4a', 40, tip=(420, 210)))
s.save(SLUG, 'kids-take-turns-with-stop-and-go-signs',
       'Lena rides the red bike while Jonah holds up a green GO sign and a red STOP sign on the sidewalk, and Grandpa smiles from the steps')
print('ok')
