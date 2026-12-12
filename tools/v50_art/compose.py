"""Alternate card appearances, commander portraits, frames, emblems, effect previews, banners."""
import math
import numpy as np, cv2
from paint import *
from scenes import scene, THEMES
from regrade import backdrop
from figures import scaled
from cardbacks import METALS, metal_grad
from sigils import SIGILS

def grade(rgba, theme, amount=.38):
    """Shift a figure toward a theme's palette while keeping its identity."""
    T = THEMES[theme]; rgb = rgba[..., :3]
    light, shadow = hexc(T['light']), hexc(T['sil'][2])
    lum = rgb.mean(2, keepdims=True)
    toned = shadow * (1 - lum) * 1.2 + light * lum
    out = rgb * (1 - amount) + np.clip(rgb * .55 + toned * .55, 0, 1) * amount
    return np.dstack([np.clip(out, 0, 1), rgba[..., 3]])

def place(canvas, fig, x, y, theme, rim=True, shadow=True, aura=True):
    """Composite a graded figure with aura, rim light and contact shadow."""
    h, w = canvas.shape[:2]; fh, fw = fig.shape[:2]; T = THEMES[theme]
    a = np.zeros((h, w), np.float32); layer = np.zeros((h, w, 3), np.float32)
    x0, y0 = int(x), int(y); xs0, ys0 = max(0, -x0), max(0, -y0); xe, ye = min(fw, w - x0), min(fh, h - y0)
    if xe <= xs0 or ye <= ys0: return canvas
    a[y0 + ys0:y0 + ye, x0 + xs0:x0 + xe] = fig[ys0:ye, xs0:xe, 3]
    layer[y0 + ys0:y0 + ye, x0 + xs0:x0 + xe] = fig[ys0:ye, xs0:xe, :3]
    if aura: canvas = screen(canvas, hexc(T['light']), np.clip(blur(a, max(4, fh * .06)) * .65, 0, 1))
    if shadow:
        sh = np.zeros((h, w), np.float32); cy = min(h - 2, y0 + fh - 3)
        cv2.ellipse(sh, (int(x0 + fw / 2), int(cy)), (int(fw * .38), max(2, int(fh * .04))), 0, 0, 360, 1, -1, cv2.LINE_AA)
        canvas = canvas * (1 - blur(sh, 3)[..., None] * .55)
    canvas = blend(canvas, layer, a)
    if rim:
        k = max(1, int(fh * .012)); edge = np.clip(a - np.roll(np.roll(a, k, 1), k, 0), 0, 1)
        canvas = screen(canvas, hexc(T['light']), blur(edge, .8) * .85)
    return canvas

def card_art(card, theme, comp, seed, W=256, H=192):
    img = backdrop(theme, W, H, seed, depth_blur=1.6) * .92
    fig, hires = scaled(card, height=int(H * {'full': .98, 'close': 1.75, 'wide': .82}[comp]))
    if comp == 'wide': fig = fig[:, ::-1].copy()
    fig = grade(fig, theme)
    fh, fw = fig.shape[:2]
    if comp == 'full': x, y = (W - fw) / 2, H - fh - 2
    elif comp == 'wide': x, y = W * .06, H - fh - 4   # mirrored, off-centre, more of the world visible
    else: x, y = (W - fw) / 2 + W * .05, -fh * .05  # heroic close-up: head and torso
    img = place(img, fig, x, y, theme, aura=True)
    T = THEMES[theme]; kind, pc, pn = T['parts']
    img = particles(img, seed + 5, 22, hexc(pc), size=(1, 2.6), kind=kind if kind != 'streak' else 'dot', area=(0, 0, W, H * .9), glow=2)
    img = painterly(img, .35, seed, grain=.02)
    return vignette(img, .35)

def portrait(card, theme, seed, S=256):
    img = backdrop(theme, S, S, seed, depth_blur=2.0) * .9
    img = screen(img, hexc(THEMES[theme]['light']), radial(S, S, S / 2, S * .42, S * .55) ** 2 * .45)
    fig, hires = scaled(card, height=int(S * 1.55))
    fig = grade(fig, theme, .25); fh, fw = fig.shape[:2]
    img = place(img, fig, (S - fw) / 2, S * .1, theme, shadow=False)
    img = painterly(img, .3, seed, grain=.018)
    m = radial(S, S, S / 2, S / 2, S / 2) > 0
    alpha = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8)
    return np.dstack([vignette(img, .4), alpha])

def frame_svg(spec, S=256):
    m = spec['metal']; c = METALS[m]; motif = spec['motif']; cx = cy = S / 2; R = S / 2 - 38
    parts = [f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="url(#mg)" stroke-width="16"/>',
             f'<circle cx="{cx}" cy="{cy}" r="{R-10}" fill="none" stroke="{c[3]}" stroke-width="2" opacity=".8"/>',
             f'<circle cx="{cx}" cy="{cy}" r="{R+9}" fill="none" stroke="url(#mg2)" stroke-width="2.4"/>']
    def around(n, el, r=R, off=0):
        return ''.join(f'<g transform="rotate({off + k * 360 / n} {cx} {cy}) translate({cx} {cy - r})">{el}</g>' for k in range(n))
    gem = f'<circle r="7" fill="url(#gem)" stroke="url(#mg)" stroke-width="2"/>'
    if motif == 'plain': parts.append(around(4, gem))
    elif motif == 'laurel':
        leaf = '<ellipse rx="5" ry="11" fill="url(#mg2)" stroke="{0}" stroke-width=".8" transform="rotate(35)"/>'.format(c[3])
        parts.append(''.join(f'<g transform="rotate({a} {cx} {cy}) translate({cx} {cy - R - 4})">{leaf}</g>' for a in list(range(-150, -20, 13)) + list(range(20, 150, 13))))
        parts.append(f'<g transform="translate({cx} {cy + R + 2})">{gem}</g>')
    elif motif == 'vines':
        parts.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="url(#mg2)" stroke-width="4" stroke-dasharray="18 10"/>')
        parts.append(around(10, '<path d="M0 -6 Q8 -14 14 -4 Q6 -2 0 -6 Z" fill="url(#mg2)"/>', R + 6, 9))
        parts.append(around(5, '<circle r="4.5" fill="url(#gem)"/>', R, 36))
    elif motif == 'runes':
        parts.append(around(12, f'<path d="M-3 -6 L3 0 L-3 6 M3 -6 L3 6" stroke="{c[3]}" stroke-width="2.2" fill="none"/>'))
        parts.append(around(4, gem, R, 45))
    elif motif == 'stars':
        star = '<path d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 Z" fill="url(#mg2)" stroke="{0}" stroke-width=".8"/>'.format(c[3])
        parts.append(around(8, star, R + 12)); parts.append(around(8, '<circle r="3" fill="url(#gem)"/>', R, 22.5))
    elif motif == 'crown':
        parts.append(f'<g transform="translate({cx-28} {cy-R-40}) scale(.56)">{SIGILS["crown"]("url(#mg)", c[3])}</g>')
        parts.append(around(6, gem, R, 30))
    elif motif == 'sigil':
        mini = f'<g transform="translate(-13 -13) scale(.26)">{SIGILS[spec["sigil"]]("url(#gem)", c[3])}</g>'
        parts.append(around(8, mini, R, 22.5))
        parts.append(f'<circle cx="{cx}" cy="{cy-R-6}" r="24" fill="#1a1426" stroke="url(#mg)" stroke-width="4"/>')
        parts.append(f'<g transform="translate({cx-18} {cy-R-24}) scale(.36)">{SIGILS[spec["sigil"]]("url(#gem)", "url(#mg2)")}</g>')
        parts.append(f'<path d="M{cx-30} {cy+R+4} Q{cx} {cy+R+26} {cx+30} {cy+R+4}" fill="none" stroke="url(#mg)" stroke-width="5"/>')
    elif motif == 'scales':
        parts.append(around(28, '<path d="M-7 0 A7 7 0 0 0 7 0 L0 -8 Z" fill="url(#mg2)" stroke="{0}" stroke-width=".8"/>'.format(c[3]), R + 2))
        parts.append(f'<g transform="translate({cx} {cy-R-14})"><path d="M-12 8 L0 -18 L12 8 Z" fill="url(#gem)" stroke="url(#mg)" stroke-width="2"/></g>')
    elif motif == 'thorns':
        parts.append(around(18, f'<path d="M-4 4 L0 -14 L4 4 Z" fill="url(#mg2)" stroke="{c[3]}" stroke-width=".8"/>', R + 10))
        parts.append(f'<g transform="translate({cx} {cy-R})">{gem}</g>')
    elif motif == 'wings':
        wing = ''.join(f'<path d="M0 0 Q{-14-i*7} {-8-i*7} {-30-i*5} {-4-i*12}" stroke="url(#mg2)" stroke-width="{6-i}" fill="none" stroke-linecap="round"/>' for i in range(4))
        parts.append(f'<g transform="translate({cx-R+10} {cy-R*.3})">{wing}</g><g transform="translate({cx+R-10} {cy-R*.3}) scale(-1 1)">{wing}</g>')
        parts.append(f'<g transform="translate({cx} {cy-R})">{gem}</g>')
    elif motif == 'founder':
        parts.append(f'<g transform="translate({cx-32} {cy-R-44}) scale(.64)">{SIGILS["crown"]("url(#mg)", c[3])}</g>')
        parts.append(around(12, '<circle r="5" fill="url(#gem)" stroke="url(#mg)" stroke-width="1.5"/>', R, 15))
        leaf = '<ellipse rx="5" ry="12" fill="url(#mg2)" transform="rotate(35)"/>'
        parts.append(''.join(f'<g transform="rotate({a} {cx} {cy}) translate({cx} {cy - R - 6})">{leaf}</g>' for a in list(range(110, 250, 14))))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}"><defs>{metal_grad('mg', m)}{metal_grad('mg2', m, 0, 0, 1, 1)}
<radialGradient id="gem" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="{spec['gem']}"/><stop offset="1" stop-color="#05030a"/></radialGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="2.4"/><feOffset dx="1" dy="2.5"/><feComponentTransfer><feFuncA type="linear" slope=".75"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs><g filter="url(#sh)">{''.join(parts)}</g></svg>'''

def frame(spec, S=256): return svg_render(frame_svg(spec, S), S, S)

def emblem(spec, S=128):
    m = spec['metal']; c = METALS[m]
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 100 100"><defs>{metal_grad('mg', m)}{metal_grad('mg2', m, 0, 0, 1, 1)}
<radialGradient id="gem" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="{spec['gem']}"/><stop offset="1" stop-color="#05030a"/></radialGradient>
<radialGradient id="bg" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#2a2244"/><stop offset="1" stop-color="#0b0814"/></radialGradient></defs>
<path d="M50 3 L92 20 L88 62 Q80 86 50 97 Q20 86 12 62 L8 20 Z" fill="url(#bg)" stroke="url(#mg)" stroke-width="5"/>
<path d="M50 11 L84 25 L81 60 Q74 80 50 89 Q26 80 19 60 L16 25 Z" fill="none" stroke="url(#mg2)" stroke-width="1.4"/>
<g transform="translate(22 20) scale(.56)">{SIGILS[spec['sigil']]('url(#gem)', 'url(#mg2)')}</g></svg>'''
    return svg_render(svg, S, S)

def particle_sprite(shape, col, S=48):
    h = S; img = np.zeros((h, h), np.float32); c = h / 2
    if shape in ('flake',):
        for k in range(3):
            a = k * math.pi / 3; cv2.line(img, (int(c - math.cos(a) * c * .8), int(c - math.sin(a) * c * .8)), (int(c + math.cos(a) * c * .8), int(c + math.sin(a) * c * .8)), 1, 2, cv2.LINE_AA)
    elif shape in ('ember', 'spark', 'wisp'): img = radial(h, h, c, c, c * (.9 if shape != 'wisp' else 1)) ** (2.5 if shape != 'wisp' else 1.4)
    elif shape == 'bubble':
        cv2.circle(img, (int(c), int(c)), int(c * .7), 1, 2, cv2.LINE_AA); cv2.circle(img, (int(c * .7), int(c * .7)), int(c * .14), 1, -1, cv2.LINE_AA)
    elif shape in ('star', 'crown'):
        pts = [(c + (c * .9 if i % 2 == 0 else c * .3) * math.cos(-math.pi / 2 + i * math.pi / 5), c + (c * .9 if i % 2 == 0 else c * .3) * math.sin(-math.pi / 2 + i * math.pi / 5)) for i in range(10)]
        cv2.fillPoly(img, [np.array(pts, np.int32)], 1, cv2.LINE_AA)
    elif shape == 'petal': cv2.ellipse(img, (int(c), int(c)), (int(c * .8), int(c * .35)), 30, 0, 360, 1, -1, cv2.LINE_AA)
    elif shape == 'shard': cv2.fillPoly(img, [np.array([(c, c * .1), (c * 1.4, c), (c, c * 1.9), (c * .6, c)], np.int32)], 1, cv2.LINE_AA)
    elif shape == 'rune':
        cv2.circle(img, (int(c), int(c)), int(c * .8), 1, 2, cv2.LINE_AA); cv2.line(img, (int(c), int(c * .35)), (int(c), int(c * 1.65)), 1, 2, cv2.LINE_AA)
        cv2.line(img, (int(c * .55), int(c * .7)), (int(c * 1.45), int(c * 1.3)), 1, 2, cv2.LINE_AA)
    elif shape == 'bolt': cv2.polylines(img, [np.array([(c * 1.2, 2), (c * .7, c), (c * 1.2, c), (c * .7, h - 2)], np.int32)], False, 1, 3, cv2.LINE_AA)
    elif shape == 'ray': img = np.clip(1 - np.abs(np.mgrid[0:h, 0:h][1] - c) / (c * .18), 0, 1) * np.clip(1 - np.abs(np.mgrid[0:h, 0:h][0] - c) / c, 0, 1)
    glow = blur(img, h * .08); a = np.clip(img + glow * .8, 0, 1)
    rgb = np.ones((h, h, 3), np.float32) * hexc(col)
    rgb = rgb * (1 - img[..., None] * .6) + img[..., None] * .6  # white-hot core
    return np.dstack([rgb, a])

def effect_preview(spec, seed, S=160):
    cols = spec['colors']; shape = spec['shape']
    img = vgrad(S, S, [(0, '#140f24'), (1, '#251b3c')])
    img = screen(img, hexc(cols[2]), radial(S, S, S / 2, S * .55, S * .5) ** 2 * .7)
    r = rng(seed); spr = particle_sprite(shape, cols[1], 32)
    for i in range(26):
        ang = r.uniform(0, 2 * math.pi); d = r.uniform(.1, .42) * S
        x, y = S / 2 + math.cos(ang) * d - 16, S * .55 + math.sin(ang) * d * .75 - 16 - (d * .4 if spec['slot'] in ('summon', 'victory') else 0)
        s = r.uniform(.4, 1.1); sp = cv2.resize(spr, (max(4, int(32 * s)), max(4, int(32 * s))))
        hh, ww = sp.shape[:2]; xi, yi = int(x), int(y)
        if 0 <= xi and 0 <= yi and xi + ww < S and yi + hh < S:
            reg = img[yi:yi + hh, xi:xi + ww]; img[yi:yi + hh, xi:xi + ww] = screen(reg, sp[..., :3], sp[..., 3])
    ring = np.zeros((S, S), np.float32); cv2.ellipse(ring, (S // 2, int(S * .72)), (int(S * .3), int(S * .08)), 0, 0, 360, 1, 2, cv2.LINE_AA)
    img = screen(img, hexc(cols[1]), blur(ring, 2) * 1.2); img = screen(img, hexc(cols[0]), ring)
    return vignette(img, .4)

def banner(theme, title, seed, W=720, H=220):
    img = backdrop(theme, W, H, seed)
    band = np.clip(1 - np.abs(np.linspace(0, 1, H)[:, None] - .5) / .38, 0, 1)
    return vignette(img * (1 - .4 * band)[..., None], .35)
