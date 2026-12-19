import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _cheeks
from animals import walker, bush
SLUG = 'how-the-camel-got-its-hump'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
CAMEL = '#d4a35c'                      # the Camel (same in every picture)
HORSE, MANE = '#9a5b34', '#4a2c1d'
OX = '#6e5444'
DOG, DOGBELLY = '#e0b07a', '#fbeedd'
DJINN = '#e9c88a'                      # the dust cloud Djinn
SAND, DUNE = '#f0d29a', '#e5bd78'
SADDLE = '#c0392b'
WOOD = '#9a6436'


def eye(x, y, r=9, smug=False):
    if smug:
        return f'<path d="M{x-r} {y} Q {x} {y+r*0.9} {x+r} {y}" stroke="{INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>'
    return f'<ellipse cx="{x}" cy="{y}" rx="{r*0.8:.1f}" ry="{r}" fill="{INK}"/><circle cx="{x+r*0.3:.1f}" cy="{y-r*0.4:.1f}" r="{r*0.35:.1f}" fill="#fff"/>'


def blush(x, y, r=10):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f28b8b" opacity=".5" filter="url(#blush)"/>'


def camel(x, base, s=1, hump=False, head='up', smug=False, bags=False, flip=False):
    """Our own friendly camel from the side, facing right. head: up (proud), level, down (looking into a pool)."""
    dk = _mix(CAMEL, -.18)
    def leg(lx, c):
        return (f'<rect x="{lx-14}" y="-250" width="28" height="240" rx="13" fill="{F(c, "cyl")}"/>'
                f'<circle cx="{lx}" cy="-120" r="17" fill="{F(c)}"/>'
                f'<ellipse cx="{lx+6}" cy="-8" rx="30" ry="12" fill="{F(_mix(c, -.15))}"/>')
    tail = f'<path d="M-128 -300 Q -150 -270 -142 -222" stroke="{dk}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-142 -226 l -6 16 M-142 -226 l 6 16" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
    hump_svg = (f'<path d="M-100 -320 Q -70 -470 10 -462 Q 80 -455 92 -320 Z" fill="{F(CAMEL)}"/>'
                '<path d="M-60 -420 Q -20 -462 30 -446" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".3"/>') if hump else ''
    if head == 'down':
        neck = 'M96 -300 Q 220 -300 236 -200'
        hx, hy, hr = 250, -170, 62
    elif head == 'level':
        neck = 'M96 -300 Q 196 -300 206 -400'
        hx, hy, hr = 236, -420, 8
    else:
        neck = 'M96 -300 Q 196 -300 196 -420'
        hx, hy, hr = 228, -448, -14
    headg = g(f'<ellipse cx="0" cy="0" rx="58" ry="32" fill="{F(CAMEL)}"/>'
              f'<ellipse cx="40" cy="8" rx="26" ry="22" fill="{F(_mix(CAMEL, .12))}"/>'
              f'<ellipse cx="-28" cy="-30" rx="10" ry="16" fill="{F(dk)}" transform="rotate(-20 -28 -30)"/>'
              + eye(4, -8, 9, smug)
              + f'<path d="M-8 -22 q 12 -8 26 0" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>'
              + f'<path d="M52 -2 q 6 3 10 0" stroke="{INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
              + f'<path d="M36 20 Q 50 28 62 18" stroke="{INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
              + blush(18, 12, 9), hx, hy, 1, hr)
    bag = ''
    if bags:
        bag = (f'<path d="M-90 -330 Q -60 -300 -40 -250 L -100 -230 Q -120 -290 -90 -330 Z" fill="{F("#c0392b")}"/>'
               f'<path d="M20 -330 Q 50 -300 60 -250 L 0 -232 Q -14 -290 20 -330 Z" fill="{F("#3d8fd1")}"/>'
               f'<rect x="-104" y="-336" width="140" height="18" rx="9" fill="{F("#f2b134", "vert")}"/>')
    inner = (shadow(0, -2, 170) + tail + leg(-84, dk) + leg(64, dk) + hump_svg
             + f'<ellipse cx="-10" cy="-290" rx="130" ry="62" fill="{F(CAMEL)}"/>'
             + f'<path d="{neck}" stroke="{F(CAMEL, "cyl")}" stroke-width="54" fill="none" stroke-linecap="round"/>'
             + leg(-56, CAMEL) + leg(90, CAMEL) + bag + headg)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


def horse(x, base, s=1, saddle=True, flip=False):
    """Our own friendly horse from the side, facing right, with a saddle and reins. About 450 px tall at s=1."""
    dk = _mix(HORSE, -.2)
    def leg(lx, c):
        return f'<rect x="{lx-13}" y="-220" width="26" height="210" rx="12" fill="{F(c, "cyl")}"/><rect x="{lx-15}" y="-22" width="30" height="20" rx="5" fill="{INK}"/>'
    tail = f'<path d="M-118 -270 Q -170 -230 -156 -140" stroke="{MANE}" stroke-width="28" fill="none" stroke-linecap="round"/>'
    sad = ''
    if saddle:
        sad = (f'<path d="M-50 -318 Q 0 -300 44 -318 L 50 -270 Q 0 -256 -56 -270 Z" fill="{F(SADDLE)}"/>'
               f'<path d="M-66 -320 Q -60 -336 -44 -330 M32 -330 Q 52 -340 58 -322" stroke="{_mix(SADDLE, -.3)}" stroke-width="8" fill="none" stroke-linecap="round"/>'
               f'<path d="M0 -262 V -200" stroke="{INK}" stroke-width="4"/><path d="M-12 -200 H 12" stroke="#bbb" stroke-width="6" stroke-linecap="round"/>')
    headg = g(f'<ellipse cx="0" cy="0" rx="62" ry="34" fill="{F(HORSE)}"/>'
              f'<ellipse cx="44" cy="6" rx="26" ry="26" fill="{F(_mix(HORSE, .15))}"/>'
              f'<path d="M-36 -26 L -30 -66 L -14 -30 Z" fill="{F(HORSE)}"/>'
              + eye(-4, -8, 9)
              + f'<ellipse cx="58" cy="0" rx="4" ry="6" fill="{INK}"/>'
              + f'<path d="M40 22 Q 52 30 64 20" stroke="{INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
              + blush(14, 12, 9)
              + f'<circle cx="46" cy="26" r="6" fill="none" stroke="#bbb" stroke-width="4"/>', 190, -410, 1, 40)
    inner = (shadow(0, -2, 150) + tail + leg(-80, dk) + leg(70, dk)
             + f'<ellipse cx="0" cy="-260" rx="124" ry="62" fill="{F(HORSE)}"/>'
             + f'<path d="M80 -280 Q 140 -330 170 -400" stroke="{F(HORSE, "cyl")}" stroke-width="70" fill="none" stroke-linecap="round"/>'
             + f'<path d="M64 -320 Q 110 -380 140 -440" stroke="{MANE}" stroke-width="24" fill="none" stroke-linecap="round"/>'
             + leg(-56, HORSE) + leg(94, HORSE) + sad + headg)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


def ox(x, base, s=1, yoke=True, flip=False):
    """Our own friendly ox from the side, facing right, with a wooden yoke. About 330 px tall at s=1."""
    dk = _mix(OX, -.2)
    def leg(lx, c):
        return f'<rect x="{lx-18}" y="-170" width="36" height="160" rx="15" fill="{F(c, "cyl")}"/><rect x="{lx-19}" y="-22" width="38" height="20" rx="6" fill="{INK}"/>'
    tail = f'<path d="M-140 -220 Q -160 -170 -150 -120" stroke="{dk}" stroke-width="10" fill="none" stroke-linecap="round"/><ellipse cx="-150" cy="-112" rx="10" ry="16" fill="{INK}"/>'
    headg = g(f'<path d="M-30 -40 Q -70 -70 -50 -108" stroke="#f7f0e0" stroke-width="16" fill="none" stroke-linecap="round"/>'
              f'<path d="M22 -44 Q 40 -84 74 -96" stroke="#f7f0e0" stroke-width="16" fill="none" stroke-linecap="round"/>'
              f'<ellipse cx="-44" cy="-22" rx="28" ry="14" fill="{F(OX)}" transform="rotate(-20 -44 -22)"/>'
              f'<ellipse cx="0" cy="0" rx="54" ry="50" fill="{F(OX)}"/>'
              f'<ellipse cx="22" cy="30" rx="40" ry="28" fill="{F("#d9b8a0")}"/>'
              f'<ellipse cx="10" cy="28" rx="5" ry="7" fill="{INK}"/><ellipse cx="38" cy="28" rx="5" ry="7" fill="{INK}"/>'
              + eye(-6, -14, 9) + eye(26, -14, 9)
              + f'<path d="M14 44 Q 24 52 34 44" stroke="{INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
              + blush(-26, 10, 9) + blush(52, 10, 9), 170, -230)
    yk = ''
    if yoke:
        yk = (f'<rect x="56" y="-324" width="120" height="24" rx="10" fill="{F(WOOD, "vert")}"/>'
              f'<path d="M84 -304 Q 92 -230 120 -226 Q 150 -230 150 -304" stroke="{_mix(WOOD, -.2)}" stroke-width="10" fill="none"/>')
    inner = (shadow(0, -2, 170) + tail + leg(-90, dk) + leg(76, dk)
             + f'<ellipse cx="-6" cy="-214" rx="146" ry="80" fill="{F(OX)}"/>'
             + f'<path d="M90 -230 Q 140 -260 160 -230" stroke="{F(OX, "cyl")}" stroke-width="70" fill="none" stroke-linecap="round"/>'
             + leg(-66, OX) + leg(100, OX) + yk + headg)
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


def dog(x, base, s=1, stick=True, flip=False):
    d = walker(0, 0, 1, DOG, DOGBELLY, ears='round', snout=False)
    st = f'<rect x="26" y="-180" width="160" height="14" rx="7" fill="{F(WOOD, "vert")}" transform="rotate(-6 104 -172)"/>' if stick else ''
    inner = d + st
    if flip: inner = f'<g transform="scale(-1,1)">{inner}</g>'
    return g(inner, x, base, s)


def djinn(x, base, s=1):
    """Our own friendly desert spirit: a swirling dust cloud with a kind face and two arms."""
    rings = ''
    for i in range(7):
        y = -40 - i * 52
        rx = 30 + i * 22
        c = _mix(DJINN, -.05 + (i % 2) * .1)
        rings += f'<ellipse cx="{(i % 3 - 1) * 10}" cy="{y}" rx="{rx}" ry="{26 + i * 3}" fill="{F(c)}"/>'
    swirl = ''.join(f'<path d="M{-rx} {y} Q 0 {y+22} {rx} {y-6}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".45"/>'
                    for rx, y in ((40, -110), (70, -190), (96, -270), (120, -350)))
    top = f'<ellipse cx="0" cy="-400" rx="170" ry="80" fill="{F(DJINN)}"/><circle cx="-100" cy="-440" r="60" fill="{F(DJINN)}"/><circle cx="90" cy="-450" r="66" fill="{F(DJINN)}"/><circle cx="0" cy="-480" r="70" fill="{F(DJINN)}"/>'
    arms = (f'<path d="M-140 -300 Q -210 -280 -214 -196" stroke="{F(_mix(DJINN, -.08), "cyl")}" stroke-width="30" fill="none" stroke-linecap="round"/><circle cx="-214" cy="-192" r="20" fill="{F(DJINN)}"/>'
            f'<path d="M140 -300 Q 226 -300 236 -384" stroke="{F(_mix(DJINN, -.08), "cyl")}" stroke-width="30" fill="none" stroke-linecap="round"/><circle cx="236" cy="-388" r="20" fill="{F(DJINN)}"/>')
    facesvg = (eye(-34, -420, 12) + eye(34, -420, 12)
               + f'<path d="M-24 -384 Q 0 -364 24 -384" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round"/>'
               + blush(-62, -392, 12) + blush(62, -392, 12))
    puffs = ''.join(f'<circle cx="{px}" cy="{py}" r="{pr}" fill="{DJINN}" opacity=".6"/>' for px, py, pr in ((-70, -14, 22), (60, -10, 26), (-130, -40, 14), (130, -60, 16), (0, 0, 18)))
    return g(shadow(0, 0, 90, 16, .2) + puffs + rings + swirl + top + arms + facesvg, x, base, s)


def bubble(x, y, text, c, size=40, w=None):
    w = w or len(text) * size * 0.56 + 50
    return (f'<rect x="{x - w/2:.0f}" y="{y-38}" width="{w:.0f}" height="{size+34}" rx="30" fill="#ffffff" stroke="{c}" stroke-width="6"/>'
            f'<text x="{x}" y="{y + size*0.32:.0f}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{text}</text>')


def palm(x, base, s=1):
    fronds = ''.join(f'<path d="M0 -300 Q {dx*0.6} {-340+dy*0.3} {dx} {-300+dy}" stroke="{F("#4f9a3a", "cyl")}" stroke-width="22" fill="none" stroke-linecap="round"/>'
                     for dx, dy in ((-130, 40), (-110, -20), (-40, -70), (60, -60), (130, -10), (120, 50)))
    return g(shadow(0, 0, 60, 10, .2) + f'<path d="M-14 0 Q -6 -150 -8 -300 L 8 -300 Q 12 -150 14 0 Z" fill="{F("#a0703f", "cyl")}"/>' + fronds
             + ''.join(f'<circle cx="{cx}" cy="-292" r="12" fill="{F("#8d5a2b")}"/>' for cx in (-10, 10)), x, base, s)


def desert(sky_sun=(1080, 110)):
    out = sun(*sky_sun, 56) + cloud(160, 110, .6) + cloud(620, 80, .5)
    out += f'<path d="M0 480 Q 250 400 520 470 T 1200 430 V 800 H 0 Z" fill="{F(DUNE, "vert")}"/>'
    out += ground(SAND, 560, wave=24)
    out += ''.join(f'<circle cx="{(i*137) % 1200}" cy="{600 + (i*61) % 180}" r="3" fill="#d9b067"/>' for i in range(24))
    return out


def cactus(x, base, s=1):
    c = '#5f9e45'
    return g(shadow(0, 0, 40, 8, .2) + f'<rect x="-18" y="-150" width="36" height="150" rx="18" fill="{F(c, "cyl")}"/>'
             f'<path d="M-18 -70 H -44 V -110" stroke="{F(c, "cyl")}" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
             f'<path d="M18 -90 H 42 V -126" stroke="{F(c, "cyl")}" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', x, base, s)


# 1. The Horse, the Dog and the Ox ask the flat-backed Camel to help; he says Humph!
s = Scene(sky='#bfe3f5')
s.add(desert())
s.add(cactus(60, 600, .8), cactus(1150, 560, .6))
s.add(horse(230, 690, .82))
s.add(ox(470, 740, .78))
s.add(dog(620, 760, .5))
s.add(camel(960, 740, .92, hump=False, head='up', smug=True, flip=True))
s.add(bubble(290, 150, 'Come and help!', '#9a5b34', 36))
s.add(bubble(860, 150, 'Humph!', '#c2541b', 48))
s.save(SLUG, 'lazy-camel-says-humph-to-horse-dog-and-ox-in-desert',
       'In a sandy desert a horse with a saddle, an ox with a wooden yoke and a dog with a stick ask a flat backed camel to come and help, and the camel turns up his nose and says Humph')

# 2. The Djinn in his dust cloud finds the Camel admiring himself in a pool
s = Scene(sky='#bfe3f5')
s.add(desert((140, 110)))
s.add(palm(1110, 560, .8), palm(1010, 540, .6))
s.add(f'<ellipse cx="760" cy="700" rx="230" ry="50" fill="{F("#5fb3d9", "vert")}"/><ellipse cx="760" cy="700" rx="200" ry="38" fill="#7fc6e6"/>')
s.add(g(f'<ellipse cx="0" cy="0" rx="50" ry="22" fill="{CAMEL}" opacity=".45"/>' + eye(4, 4, 7) .replace(INK, '#7a5a30'), 800, 708))
s.add(camel(600, 700, .85, hump=False, head='down'))
s.add(djinn(230, 720, .95))
s.add(bubble(640, 250, 'I want you to work!', '#c2541b', 36))
s.save(SLUG, 'dust-cloud-djinn-finds-camel-admiring-reflection-in-desert-pool',
       'A friendly swirling dust cloud spirit with a smiling face rolls up to the camel, who bends his long neck to admire his reflection in a blue desert pool under palm trees')

# 3. The Camel, now with a hump, carries bags and walks with the Horse, the Dog and the Ox
s = Scene(sky='#bfe3f5')
s.add(desert())
s.add(palm(90, 560, .7), cactus(1130, 590, .7))
s.add(ox(160, 720, .7, yoke=False))
s.add(horse(500, 700, .75, saddle=False))
s.add(camel(860, 740, .9, hump=True, head='level', bags=True))
s.add(dog(1080, 770, .45))
s.add(bubble(760, 230, 'I will do my share!', '#c2541b', 36))
s.save(SLUG, 'camel-with-new-hump-carries-bags-with-horse-ox-and-dog',
       'The camel now has a big round hump and carries a red bag and a blue bag across the desert, walking happily beside the horse, the ox and the dog')
print('ok')
