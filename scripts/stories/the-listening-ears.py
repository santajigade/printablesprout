import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-listening-ears'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
FINN = dict(skin='#f1c29b', hair='#b5651d', shirt='#43a047', pants='#3d5a80', shoes='#3a2a20', pony=False)
JUNE = dict(skin='#8d5a3b', hair='#2b1d14', shirt='#f2b134', pants='#8e6bbf', shoes='#3a2a20', pony=True, bun=True)
PABLO = dict(skin='#d9a073', hair='#2b1d14', shirt='#3d8fd1', pants='#4a4a5a', shoes='#3a2a20', pony=False)
ROSA = dict(skin='#c68b5e', hair='#4a2c1d', top='#e85d75', skirt='#5b4a7a', glasses=True, bun=True)
SHELL = '#f7b89a'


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
MOUTH = r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>'


def adult(x, base, s=1, left=None, right=None, **kw):
    return _repose(re.sub(SHINE, '', grown_up(x, base, s, **kw)), kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)


def child(x, base, s=1, left=None, right=None, frown=False, talk=False, quiet=False, **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if frown or talk or quiet:
        out = re.sub(MOUTH, '', out)
        if frown:
            mouth = '<path d="M-13 -234 Q 0 -246 13 -234" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>'
        elif talk:
            mouth = '<ellipse cx="0" cy="-238" rx="10" ry="12" fill="#8a3a2a"/>'
        else:
            mouth = '<path d="M-10 -238 H 10" stroke="#3a2a20" stroke-width="4.5" stroke-linecap="round"/>'
        out = out.replace('</g>', mouth + '</g>', 1)
    return _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)


def ears(x, base, s=1, **kw):
    """A child cupping both hands behind the ears (listening ears)."""
    return child(x, base, s, left=(-70, -262), right=(70, -262), **kw)


def shell(x, y, s=1, r=0):
    """A big swirly talking shell."""
    return g(f'<path d="M-70 10 Q -60 -60 10 -66 Q 80 -60 74 0 Q 60 50 0 60 Q -50 56 -70 10 Z" fill="{F(SHELL)}"/>'
             f'<path d="M-70 10 Q -100 30 -96 54 Q -60 50 -40 44" fill="{F(_mix(SHELL, -.1))}"/>'
             f'<path d="M4 -6 m -36 0 a 36 32 0 1 1 72 0 a 26 22 0 1 1 -52 0 a 16 14 0 1 1 32 0" stroke="{_mix(SHELL, -.35)}" stroke-width="5" fill="none" stroke-linecap="round"/>'
             + ''.join(f'<circle cx="{cx}" cy="{cy}" r="5" fill="#fff" opacity=".7"/>' for cx, cy in ((-40, -30), (50, -34), (30, 40))), x, y, s, r)


def jar(x, y, s=1):
    snail = (f'<ellipse cx="0" cy="40" rx="34" ry="10" fill="{F("#c9a27e")}"/><circle cx="-4" cy="22" r="22" fill="{F("#b5651d")}"/>'
             f'<path d="M-4 22 m -12 0 a 12 12 0 1 1 24 0 a 7 7 0 1 1 -14 0" stroke="#7a3f12" stroke-width="3" fill="none"/>'
             f'<path d="M28 34 L 36 12 M 34 36 L 46 16" stroke="#c9a27e" stroke-width="4" stroke-linecap="round"/><circle cx="36" cy="10" r="4" fill="{INK}"/><circle cx="46" cy="14" r="4" fill="{INK}"/>'
             f'<path d="M-30 48 Q 0 36 34 48" stroke="#7cb342" stroke-width="8" fill="none" stroke-linecap="round"/>')
    return g(f'<rect x="-60" y="-40" width="120" height="100" rx="22" fill="#dff1f7" opacity=".85" stroke="#9cc9d8" stroke-width="5"/>'
             + snail + f'<rect x="-50" y="-56" width="100" height="22" rx="8" fill="{F("#e8742c", "vert")}"/>'
             + '<path d="M-44 -24 V 30" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>', x, y, s)


def bubble(x, y, text, c, size=36, w=None):
    w = w or len(text) * size * 0.56 + 50
    return (f'<rect x="{x - w/2:.0f}" y="{y-38}" width="{w:.0f}" height="{size+34}" rx="30" fill="#ffffff" stroke="{c}" stroke-width="6"/>'
            f'<text x="{x}" y="{y + size*0.32:.0f}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="bold" fill="{c}">{text}</text>')


def classroom(rug='#8e6bbf'):
    out = f'<rect x="0" y="0" width="1200" height="800" fill="{F("#fdf1d6", "vert")}"/>'
    out += f'<rect x="0" y="560" width="1200" height="240" fill="{F("#d9a86a", "vert")}"/><rect x="0" y="552" width="1200" height="12" fill="#ffffff"/>'
    out += f'<ellipse cx="600" cy="720" rx="560" ry="80" fill="{F(rug, "vert")}" opacity=".85"/><ellipse cx="600" cy="720" rx="500" ry="62" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="18 14" opacity=".6"/>'
    out += window(930, 80, 230, 200, '#ffffff', '#bfe3f5')
    # bunting
    out += '<path d="M20 40 Q 450 110 880 40" stroke="#8d5a2b" stroke-width="4" fill="none"/>'
    cols = ('#e85d75', '#f2b134', '#43a047', '#3d8fd1', '#8e6bbf')
    for i in range(1, 12):
        t = i / 12; xx = 20 + 860 * t; yy = 40 + 4 * 70 * t * (1 - t) * 0.5 * 2
        out += f'<path d="M{xx-18:.0f} {yy:.0f} L {xx+18:.0f} {yy:.0f} L {xx:.0f} {yy+34:.0f} Z" fill="{cols[i % 5]}"/>'
    return out


def poster(x, y):
    rows = (('Eyes look', '#3d8fd1'), ('Mouth quiet', '#e85d75'), ('Ears open', '#43a047'), ('Body still', '#8e6bbf'))
    out = f'<rect x="{x}" y="{y}" width="300" height="270" rx="16" fill="#ffffff" stroke="#f2b134" stroke-width="8"/>'
    out += f'<text x="{x+150}" y="{y+48}" text-anchor="middle" font-family="{FONT}" font-size="32" font-weight="bold" fill="#c2541b">Listening Ears</text>'
    for i, (t, c) in enumerate(rows):
        yy = y + 96 + i * 46
        out += f'<circle cx="{x+40}" cy="{yy-10}" r="15" fill="{c}"/><text x="{x+40}" y="{yy-3}" text-anchor="middle" font-family="{FONT}" font-size="20" font-weight="bold" fill="#fff">{i+1}</text>'
        out += f'<text x="{x+70}" y="{yy}" font-family="{FONT}" font-size="28" font-weight="bold" fill="#3a2a20">{t}</text>'
    return out


def sparkle(x, y, r=14, c='#f2b134'):
    return f'<path d="M{x} {y-r} Q {x+3} {y-3} {x+r} {y} Q {x+3} {y+3} {x} {y+r} Q {x-3} {y+3} {x-r} {y} Q {x-3} {y-3} {x} {y-r} Z" fill="{c}"/>'


# 1. Show and tell gets noisy: June shows her snail, Finn and Pablo call out at the same time
s = Scene(sky='#fdf1d6')
s.add(classroom())
s.add(adult(1060, 760, .82, left=(-70, -330), right=(70, -330), **ROSA))
s.add(child(300, 770, .92, talk=True, right=(64, -250), **FINN))
s.add(child(580, 760, .92, frown=True, left=(-40, -150), right=(40, -150), **JUNE))
s.add(jar(580, 610, .9))
s.add(child(850, 770, .92, talk=True, left=(-64, -250), **PABLO))
s.add(bubble(300, 250, 'I have a puppy!', '#43a047', 34))
s.add(bubble(900, 330, 'My cat can jump!', '#3d8fd1', 34))
s.add(bubble(520, 390, 'This is Speedy...', '#c98b2b', 28))
s.save(SLUG, 'noisy-show-and-tell-boy-talks-over-girl-with-snail-jar',
       'At show and tell June holds up a jar with her snail Speedy, but Finn shouts about his puppy and Pablo shouts about his cat at the same time, while their teacher covers her ears')

# 2. Ms. Rosa holds up the talking shell; the children cup their hands behind their ears
s = Scene(sky='#fdf1d6')
s.add(classroom('#3d8fd1'))
s.add(poster(870, 300))
s.add(adult(600, 760, 1.0, right=(96, -400), **ROSA))
s.add(shell(600 + 120, 760 - 400 - 58, 1.0, -10))
s.add(ears(230, 780, .86, **FINN))
s.add(ears(410, 790, .8, **JUNE))
s.add(ears(800, 790, .8, **PABLO))
s.add(sparkle(760, 200, 16), sparkle(640, 150, 12, '#e85d75'), sparkle(800, 290, 12, '#43a047'))
s.add(bubble(330, 160, 'This is our talking shell!', '#c2541b', 34))
s.save(SLUG, 'teacher-holds-up-talking-shell-and-kids-use-listening-ears',
       'Ms. Rosa holds up a big swirly pink talking shell while Finn, June and Pablo cup their hands behind their ears, next to a poster that says eyes look, mouth quiet, ears open, body still')

# 3. Finn holds the shell and tells about his puppy while his friends listen
s = Scene(sky='#fdf1d6')
s.add(classroom('#43a047'))
s.add(adult(1060, 760, .82, left=(-60, -180), **ROSA))
s.add(child(540, 770, .98, talk=True, left=(-70, -150), right=(120, -200), **FINN))
s.add(shell(540 + 120 * .98 + 40, 770 - 200 * .98 - 30, .7, -20))
s.add(ears(260, 790, .82, **JUNE))
s.add(ears(830, 790, .82, **PABLO))
s.add(bubble(560, 270, 'My puppy Biscuit can catch a ball!', '#43a047', 32))
s.add(sparkle(380, 370, 14), sparkle(760, 380, 16, '#e85d75'), sparkle(880, 330, 12, '#3d8fd1'))
s.save(SLUG, 'boy-holds-talking-shell-and-friends-listen-to-puppy-story',
       'Finn holds the talking shell and smiles as he tells about his puppy Biscuit, while June and Pablo listen with their hands cupped behind their ears and Ms. Rosa smiles')
print('ok')
