import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-kindness-jar'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
CALEB = dict(skin='#c68a5e', hair='#2b1a14', shirt='#2f6fd1', pants='#3a3a52', shoes='#3a2a20', pony=False)
JUNE = dict(skin='#c68a5e', hair='#2b1a14', shirt='#f28bb0', pants='#6a4c93', shoes='#d7263d', pony=True)
MOM = dict(skin='#c68a5e', hair='#2b1a14', top='#2f8f83', skirt='#3b3550', glasses=False, bun=True)
HADDAD = dict(skin='#d9a077', hair='#d8d4cf', top='#8a5a3c', skirt='#4a4a4a', glasses=True, bun=False)
POMS = ('#d7263d', '#f2b134', '#3d8fd1', '#3f9d6b', '#8e6bbf', '#e8742c')
SHINE = r'<path d="M[^"]*" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>'
SNOW = '#f4f8fc'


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


def adult(x, base, s=1, left=None, right=None, extra='', **kw):
    out = _repose(re.sub(SHINE, '', grown_up(x, base, s, **kw)), kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)
    return _extra(out, extra) if extra else out


MOUTHS = {'oh': '<ellipse cx="0" cy="-236" rx="9" ry="12" fill="#8a3a2a"/>',
          'grin': '<path d="M-15 -243 Q 0 -218 15 -243 Z" fill="#8a3a2a"/>',
          'sad': '<path d="M-12 -234 Q 0 -244 12 -234" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>'}


def child(x, base, s=1, left=None, right=None, mouth='smile', hat=None, extra='', **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        out = _extra(out, MOUTHS[mouth])
    out = _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    if hat:
        out = _extra(out, f'<path d="M-64 -284 C -64 -356 64 -356 64 -284 Z" fill="{F(hat)}"/><rect x="-68" y="-300" width="136" height="26" rx="13" fill="{F("#f4f4f4", "vert")}"/><circle cx="0" cy="-352" r="20" fill="{F("#f4f4f4")}"/>')
    return _extra(out, extra) if extra else out


def pom(x, y, c, r=15):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{F(c)}"/><circle cx="{x-r*.35:.1f}" cy="{y-r*.4:.1f}" r="{r*.28:.1f}" fill="#fff" opacity=".45"/>'


def jar(x, bottom, n, label=True, ly=52):
    """Open glass kindness jar standing on a table; n pom-poms inside."""
    w, h = 130, 150
    inside = ''
    cols = 5
    for i in range(n):
        row, col = divmod(i, cols)
        px = x - 46 + col * 23 + (row % 2) * 6
        py = bottom - 18 - row * 19
        if py < bottom - h + 12: break
        inside += pom(px, py, POMS[(i * 7 + row) % len(POMS)], 13)
    body = (shadow(x, bottom + 4, 80, 12, .2) +
            f'<rect x="{x-w/2}" y="{bottom-h}" width="{w}" height="{h}" rx="22" fill="#e6f4fb" opacity=".55"/>' + inside +
            f'<rect x="{x-w/2}" y="{bottom-h}" width="{w}" height="{h}" rx="22" fill="#ffffff" opacity=".18" stroke="#8fc0dd" stroke-width="5"/>'
            f'<path d="M{x-w/2+16} {bottom-h+30} V {bottom-60}" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>'
            f'<ellipse cx="{x}" cy="{bottom-h+2}" rx="{w/2-4}" ry="10" fill="none" stroke="#8fc0dd" stroke-width="6"/>')
    if label:
        body += (f'<rect x="{x-50}" y="{bottom-ly}" width="100" height="40" rx="9" fill="#fffaf0" stroke="#e8742c" stroke-width="3"/>'
                 f'<text x="{x}" y="{bottom-ly+16}" text-anchor="middle" font-family="{FONT}" font-size="15" font-weight="bold" fill="#c2541b">Kindness</text>'
                 f'<text x="{x}" y="{bottom-ly+33}" text-anchor="middle" font-family="{FONT}" font-size="15" font-weight="bold" fill="#c2541b">Jar</text>')
    return body


def stool(x, top, h=110):
    return (shadow(x, top + h, 60, 10, .2) + f'<rect x="{x-46}" y="{top+10}" width="16" height="{h-10}" fill="{F("#a8743f", "cyl")}"/><rect x="{x+30}" y="{top+10}" width="16" height="{h-10}" fill="{F("#a8743f", "cyl")}"/>'
            f'<rect x="{x-40}" y="{top+h*0.55:.0f}" width="80" height="10" fill="#8d5a2b"/><rect x="{x-58}" y="{top}" width="116" height="20" rx="6" fill="{F("#c98b4b", "vert")}"/>')


def bowl(x, top):
    poms = ''.join(pom(x - 50 + i * 20, top - 6 - (i % 2) * 10, POMS[i % len(POMS)], 13) for i in range(6))
    return poms + f'<path d="M{x-72} {top} Q {x} {top+80} {x+72} {top} Z" fill="{F("#f2b134", "vert")}"/><ellipse cx="{x}" cy="{top}" rx="72" ry="10" fill="{_mix("#f2b134", -.15)}"/>'


def room(wall_c='#fbeedd', floor='#cfa06d'):
    return (f'<rect width="1200" height="800" fill="{F(wall_c, "vert")}"/><rect y="610" width="1200" height="190" fill="{F(floor, "vert")}"/><rect y="604" width="1200" height="12" fill="{_mix(floor, -.2)}"/>')


def cabinets(x, w):
    out = f'<rect x="{x}" y="70" width="{w}" height="150" rx="8" fill="{F("#e9d3b0", "vert")}"/>'
    n = int(w // 120)
    for i in range(n):
        cx = x + 10 + i * (w - 20) / n
        out += f'<rect x="{cx:.0f}" y="82" width="{(w-20)/n-10:.0f}" height="126" rx="6" fill="{F("#f3e2c6", "vert")}"/><circle cx="{cx + (w-20)/n - 28:.0f}" cy="150" r="5" fill="#8d5a2b"/>'
    return out


def stripes(y):
    return ''.join(f'<rect x="{i*80}" y="{y}" width="40" height="18" fill="#f6dcc0"/>' for i in range(16))


# 1. Caleb drops a pom-pom for himself while June looks sad
s = Scene()
s.add(room(), stripes(330), window(70, 90, 270, 220, '#ffffff', '#cfe9f7'), cabinets(820, 340))
s.add(table(540, 600, 400))
s.add(jar(660, 602, 5, ly=110), bowl(830, 588))
s.add(adult(200, 770, 1.02, right=(70, -196), **MOM))
s.add(child(440, 770, 1.0, arm_up=True, mouth='grin', extra=pom(68, -262, '#3d8fd1', 15), **CALEB))
s.add(child(1060, 770, .82, left=(-56, -110), mouth='sad', **JUNE))
s.save(SLUG, 'boy-holds-up-pom-pom-by-family-kindness-jar',
       'In a sunny kitchen Caleb grins and holds up a blue pom-pom beside a glass kindness jar with five pom-poms in it and a bowl of colorful pom-poms, while Mom watches and his little sister June looks sad')

# 2. Caleb spots Mom shoveling Mr. Haddad's walk
def house(x, base, s=1, wall_c='#e6c79c', door='#2e4a7a'):
    return g(f'<rect x="-150" y="-180" width="300" height="180" fill="{F(wall_c, "vert")}"/><path d="M-180 -170 L 0 -300 L 180 -170 Z" fill="{F("#7a4a3a", "vert")}"/>'
             f'<path d="M-180 -170 L 0 -300 L 180 -170 Q 0 -200 -180 -170 Z" fill="#ffffff" opacity=".9"/>'
             f'<rect x="-36" y="-104" width="72" height="104" rx="8" fill="{F(door, "vert")}"/><circle cx="22" cy="-52" r="5" fill="#f2b134"/>'
             + window(-134, -156, 76, 66, '#ffffff', '#ffe9a8') + window(58, -156, 76, 66, '#ffffff', '#ffe9a8'), x, base, s)


def shovel(x1, y1, x2, y2):
    a = math.atan2(y2 - y1, x2 - x1)
    bx, by = x2, y2
    blade = g(f'<path d="M-4 -40 L 30 -44 L 30 44 L -4 40 Z" fill="{F("#d7263d", "vert")}"/>', bx, by, 1, math.degrees(a))
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#8d5a2b" stroke-width="10" stroke-linecap="round"/>'
            f'<rect x="{x1-14}" y="{y1-8}" width="28" height="16" rx="6" fill="#3a2a20" transform="rotate({math.degrees(a):.0f} {x1} {y1})"/>' + blade)


def flakes(n=26, seed=3):
    out = ''
    for i in range(n):
        x = (i * 467 + seed * 131) % 1180 + 10; y = (i * 263 + seed * 71) % 420 + 20
        out += f'<circle cx="{x}" cy="{y}" r="{4 + i % 3}" fill="#fff" opacity=".9"/>'
    return out


s = Scene(sky='#b9d4ea')
s.add(house(300, 470, 1.0, '#f0d9b5', '#d7263d'), house(900, 470, 1.0, '#cfe0c8', '#2e4a7a'))
s.add(ground(SNOW, 470, wave=14))
s.add(f'<path d="M860 470 L 940 470 L 1010 800 L 760 800 Z" fill="{F("#b7b0a8", "vert")}"/>')
s.add(''.join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="16" fill="{SNOW}"/>' for x, y, rx in ((720, 600, 60), (1110, 620, 50))))
# Mr. Haddad at his door with a cane, waving
s.add(adult(900, 474, .62, right=(80, -330), left=(-60, -150), **HADDAD))
s.add(f'<line x1="860" y1="384" x2="852" y2="474" stroke="#5a3d26" stroke-width="7" stroke-linecap="round"/>')
# Mom shoveling the walk
s.add(adult(990, 760, .92, left=(-10, -170), right=(40, -100), extra='<path d="M-64 -344 C -64 -410 64 -410 64 -344 Z" fill="' + F('#8e6bbf') + '"/><rect x="-68" y="-360" width="136" height="24" rx="12" fill="#f4f4f4"/>', **dict(MOM, bun=False)))
s.add(shovel(981, 604, 1080, 742))
s.add(g(f'<ellipse cx="0" cy="0" rx="50" ry="18" fill="{F(SNOW)}"/>', 1150, 752))
# Caleb on his own walk, pointing
s.add(child(380, 760, 1.0, right=(118, -250), mouth='grin', hat='#d7263d', **CALEB))
s.add(child(250, 760, .8, left=(-50, -120), right=(50, -200), hat='#f2b134', **JUNE))
s.add(flakes())
s.save(SLUG, 'boy-sees-mom-shoveling-snow-for-older-neighbor',
       'On a snowy day Caleb in a red hat points and smiles as Mom shovels the snowy walk for their older neighbor Mr. Haddad, who waves from his door with his cane, while June stands beside Caleb')

# 3. June puts in the last pom-pom, for Caleb
s = Scene()
s.add(room('#fdf0e3'), stripes(330), window(70, 90, 270, 220, '#ffffff', '#f6c98a'), cabinets(820, 340))
s.add(f'<circle cx="205" cy="200" r="40" fill="{F("#ffd34d")}" opacity=".9"/>')
s.add(table(480, 600, 400))
s.add(jar(570, 602, 33), bowl(790, 588))
s.add(adult(1040, 770, 1.02, left=(-70, -196), right=(70, -196), **MOM))
s.add(stool(430, 660))
s.add(child(430, 662, .82, right=(134, -250), mouth='grin', extra=pom(134, -276, '#d7263d', 15), **JUNE))
s.add(child(200, 770, 1.0, left=(-80, -280), right=(80, -280), mouth='grin', **CALEB))
s.add(''.join(f'<path d="M{x} {y} l 0 -22 M{x-11} {y-11} l 22 0" stroke="#f2b134" stroke-width="5" stroke-linecap="round"/>' for x, y in ((560, 360), (690, 330), (640, 260))))
s.save(SLUG, 'little-sister-adds-last-pom-pom-to-full-kindness-jar',
       'In the kitchen at sunset June stands on a stool to drop a red pom-pom into a kindness jar that is full to the top, while Caleb cheers with both arms up and Mom smiles')
print('ok')
