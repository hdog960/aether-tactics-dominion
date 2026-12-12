"""Card backs: textured field + metal border + corner scrollwork + pattern + sigil medallion."""
import math
import numpy as np
from paint import *
from sigils import SIGILS

W, H = 240, 336
METALS = {
 'gold':     ['#fff6cc', '#f0c65a', '#a8701c', '#5a3608', '#f7da8a'],
 'silver':   ['#ffffff', '#cfd8e6', '#8392ab', '#3b4458', '#e6edf7'],
 'bronze':   ['#ffe2bf', '#d29254', '#8a4e22', '#3e200b', '#f0b37a'],
 'obsidian': ['#9aa3c6', '#4c5578', '#20253a', '#07080f', '#6d7699'],
 'frost':    ['#ffffff', '#bfeeff', '#5aa8d6', '#1b4a72', '#e2f8ff'],
 'rose':     ['#fff0f2', '#f2a7b6', '#b04a67', '#4e1022', '#f8c8d2'],
 'jade':     ['#effff4', '#8fe0b0', '#2f8f61', '#0d3a26', '#bff0d3'],
 'ember':    ['#fff1cf', '#ffb35a', '#c4501b', '#4a1205', '#ffd08a'],
 'amethyst': ['#f8eeff', '#c9a1f2', '#7a46b8', '#2a0f4e', '#e2c9ff'],
}

def metal_grad(gid, m, x1=0, y1=0, x2=0, y2=1):
    c = METALS[m]
    return (f'<linearGradient id="{gid}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'
            f'<stop offset="0" stop-color="{c[0]}"/><stop offset=".28" stop-color="{c[1]}"/><stop offset=".55" stop-color="{c[2]}"/>'
            f'<stop offset=".78" stop-color="{c[4]}"/><stop offset="1" stop-color="{c[3]}"/></linearGradient>')

def scroll(m):
    """One corner flourish (top-left), mirrored by the caller."""
    return (f'<path d="M22 70 C22 40 30 28 46 24 C34 34 32 46 40 54 C46 60 56 56 54 48 C52 42 44 44 46 50" fill="none" stroke="url(#mg)" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M70 22 C40 22 28 30 24 46 C34 34 46 32 54 40 C60 46 56 56 48 54 C42 52 44 44 50 46" fill="none" stroke="url(#mg)" stroke-width="4" stroke-linecap="round"/>'
            f'<circle cx="26" cy="26" r="6" fill="url(#gem)" stroke="url(#mg)" stroke-width="2.5"/>'
            f'<path d="M30 84 Q24 96 30 108 M84 30 Q96 24 108 30" stroke="url(#mg)" stroke-width="2" fill="none" opacity=".8"/>')

def pattern_svg(kind, col, op):
    if kind == 'damask':
        return (f'<pattern id="pt" width="32" height="40" patternUnits="userSpaceOnUse"><path d="M16 2 Q24 12 16 20 Q8 12 16 2 Z M16 20 Q24 30 16 38 Q8 30 16 20 Z M0 20 Q8 10 0 0 M32 20 Q24 10 32 0 M0 20 Q8 30 0 40 M32 20 Q24 30 32 40" fill="none" stroke="{col}" stroke-width="1.4" opacity="{op}"/>'
                f'<circle cx="16" cy="20" r="2" fill="{col}" opacity="{op}"/></pattern>')
    if kind == 'diamonds':
        return f'<pattern id="pt" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M12 0 L24 12 L12 24 L0 12 Z" fill="none" stroke="{col}" stroke-width="1.2" opacity="{op}"/><circle cx="12" cy="12" r="1.6" fill="{col}" opacity="{op}"/></pattern>'
    if kind == 'scales':
        return f'<pattern id="pt" width="20" height="14" patternUnits="userSpaceOnUse"><path d="M0 14 A10 10 0 0 1 20 14 M-10 7 A10 10 0 0 1 10 7 M10 7 A10 10 0 0 1 30 7" fill="none" stroke="{col}" stroke-width="1.2" opacity="{op}"/></pattern>'
    if kind == 'stars':
        return f'<pattern id="pt" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M8 4 L9.5 8.5 L14 10 L9.5 11.5 L8 16 L6.5 11.5 L2 10 L6.5 8.5 Z" fill="{col}" opacity="{op}"/><circle cx="23" cy="22" r="1.4" fill="{col}" opacity="{op}"/><circle cx="20" cy="6" r=".9" fill="{col}" opacity="{op}"/></pattern>'
    if kind == 'vines':
        return f'<pattern id="pt" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 20 Q10 4 20 20 T40 20" fill="none" stroke="{col}" stroke-width="1.4" opacity="{op}"/><ellipse cx="10" cy="10" rx="4" ry="2" transform="rotate(-30 10 10)" fill="{col}" opacity="{op}"/><ellipse cx="30" cy="30" rx="4" ry="2" transform="rotate(30 30 30)" fill="{col}" opacity="{op}"/></pattern>'
    if kind == 'waves':
        return f'<pattern id="pt" width="32" height="16" patternUnits="userSpaceOnUse"><path d="M0 8 Q8 0 16 8 T32 8 M0 16 Q8 8 16 16 T32 16" fill="none" stroke="{col}" stroke-width="1.3" opacity="{op}"/></pattern>'
    if kind == 'runes':
        return f'<pattern id="pt" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M6 4 L6 14 L10 10 M18 16 L22 24 L18 24 M20 4 L24 8 L20 12" fill="none" stroke="{col}" stroke-width="1.3" opacity="{op}"/></pattern>'
    if kind == 'rays':
        lines = ''.join(f'<line x1="120" y1="168" x2="{120+400*math.cos(math.radians(a)):.0f}" y2="{168+400*math.sin(math.radians(a)):.0f}" stroke="{col}" stroke-width="2" opacity="{op}"/>' for a in range(0, 360, 10))
        return lines  # drawn directly, not a pattern
    if kind == 'hex':
        return f'<pattern id="pt" width="24" height="41.6" patternUnits="userSpaceOnUse"><path d="M12 0 L24 6.9 L24 20.8 L12 27.7 L0 20.8 L0 6.9 Z M12 27.7 L12 41.6" fill="none" stroke="{col}" stroke-width="1.1" opacity="{op}"/></pattern>'
    return ''

def layout_svg(kind, sig, c):
    cx, cy = W / 2, H / 2
    if kind == 'arch':
        # tall arched window; the painted scene shows through (field supplies it)
        return (f'<path d="M{cx-58} {cy+92} L{cx-58} {cy-40} Q{cx-58} {cy-104} {cx} {cy-112} Q{cx+58} {cy-104} {cx+58} {cy-40} L{cx+58} {cy+92} Z" fill="none" stroke="url(#mg)" stroke-width="6"/>'
                f'<path d="M{cx-50} {cy+86} L{cx-50} {cy-38} Q{cx-50} {cy-96} {cx} {cy-103} Q{cx+50} {cy-96} {cx+50} {cy-38} L{cx+50} {cy+86} Z" fill="none" stroke="url(#mg2)" stroke-width="1.6"/>'
                f'<rect x="{cx-66}" y="{cy+88}" width="132" height="14" rx="3" fill="url(#mg)"/>'
                f'<circle cx="{cx}" cy="{cy-60}" r="34" fill="url(#med)" stroke="url(#mg)" stroke-width="4"/>'
                f'<g transform="translate({cx-26} {cy-86}) scale(.52)">{sig}</g>'
                + ''.join(f'<line x1="{cx+x}" y1="{cy-20}" x2="{cx+x}" y2="{cy+86}" stroke="url(#mg2)" stroke-width="1.2" opacity=".55"/>' for x in (-25, 0, 25)))
    if kind == 'shield':
        return (f'<path d="M{cx-62} {cy-78} L{cx+62} {cy-78} L{cx+62} {cy+6} Q{cx+62} {cy+66} {cx} {cy+100} Q{cx-62} {cy+66} {cx-62} {cy+6} Z" fill="url(#med)" stroke="url(#mg)" stroke-width="6"/>'
                f'<path d="M{cx-52} {cy-68} L{cx+52} {cy-68} L{cx+52} {cy+4} Q{cx+52} {cy+56} {cx} {cy+88} Q{cx-52} {cy+56} {cx-52} {cy+4} Z" fill="none" stroke="url(#mg2)" stroke-width="1.6"/>'
                f'<path d="M{cx-52} {cy-34} L{cx+52} {cy-34}" stroke="url(#mg2)" stroke-width="1.4"/>'
                + ''.join(f'<circle cx="{cx+x}" cy="{cy-51}" r="5" fill="url(#gem)" stroke="url(#mg)" stroke-width="1.5"/>' for x in (-30, 0, 30))
                + f'<g transform="translate({cx-38} {cy-26}) scale(.76)">{sig}</g>'
                f'<path d="M{cx-80} {cy-92} Q{cx} {cy-118} {cx+80} {cy-92}" fill="none" stroke="url(#mg)" stroke-width="4"/>')
    if kind == 'mandala':
        rings = ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="url(#mg{2 if i % 2 else ""})" stroke-width="{3.5 if i % 2 == 0 else 1.4}"/>' for i, r in enumerate((90, 82, 60, 54)))
        petals = ''.join(f'<path d="M{cx} {cy-58} Q{cx+12} {cy-74} {cx} {cy-88} Q{cx-12} {cy-74} {cx} {cy-58} Z" transform="rotate({a} {cx} {cy})" fill="url(#gem)" stroke="url(#mg)" stroke-width="1.6"/>' for a in range(0, 360, 30))
        mini = ''.join(f'<g transform="rotate({a} {cx} {cy}) translate({cx-7} {cy-77}) scale(.14)">{sig}</g>' for a in range(15, 360, 90))
        return f'<circle cx="{cx}" cy="{cy}" r="90" fill="url(#med)"/>' + rings + petals + mini + f'<g transform="translate({cx-34} {cy-34}) scale(.68)">{sig}</g>'
    return (f'<circle cx="{cx}" cy="{cy}" r="64" fill="url(#med)" stroke="url(#mg)" stroke-width="6"/>'
            f'<circle cx="{cx}" cy="{cy}" r="56" fill="none" stroke="url(#mg2)" stroke-width="1.6"/>'
            + ''.join(f'<circle cx="{cx+60*math.cos(math.radians(a)):.1f}" cy="{cy+60*math.sin(math.radians(a)):.1f}" r="2.6" fill="{c[0]}"/>' for a in range(0, 360, 30))
            + f'<g transform="translate({cx-38} {cy-38}) scale(.76)">{sig}</g>')

def build_svg(spec):
    m = spec['metal']; c = METALS[m]
    pat = pattern_svg(spec['pattern'], c[1], spec.get('pattern_op', .32))
    usepat = spec['pattern'] != 'rays'
    corners = ''.join(f'<g transform="{t}">{scroll(m)}</g>' for t in ['', f'translate({W} 0) scale(-1 1)', f'translate(0 {H}) scale(1 -1)', f'translate({W} {H}) scale(-1 -1)'])
    sig = SIGILS[spec['sigil']]('url(#sf)', 'url(#mg2)')
    gem = spec['gem']
    centre = layout_svg(spec.get('layout', 'medallion'), sig, c)
    cx, cy = W / 2, H / 2
    arch_hole = f'M{cx-50} {cy+86} L{cx-50} {cy-38} Q{cx-50} {cy-96} {cx} {cy-103} Q{cx+50} {cy-96} {cx+50} {cy-38} L{cx+50} {cy+86} Z'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<defs>{metal_grad('mg', m)}{metal_grad('mg2', m, 0, 0, 1, 1)}
<radialGradient id="gem" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="{gem}"/><stop offset="1" stop-color="#05030a"/></radialGradient>
<radialGradient id="sf" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".35" stop-color="{spec.get('sigil_fill', gem)}"/><stop offset="1" stop-color="{c[3]}"/></radialGradient>
<radialGradient id="med" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="{spec['field'][1]}" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
{pat if usepat else ''}
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="2.2"/><feOffset dx="1.5" dy="2.5"/><feComponentTransfer><feFuncA type="linear" slope=".7"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="inner"><path clip-rule="evenodd" d="M16 16 H{W-16} V{H-16} H16 Z {arch_hole if spec.get('layout')=='arch' else ''}"/></clipPath>
</defs>
<g clip-path="url(#inner)">{'<rect width="100%" height="100%" fill="url(#pt)"/>' if usepat else pat}</g>
<rect x="5" y="5" width="{W-10}" height="{H-10}" rx="16" fill="none" stroke="url(#mg)" stroke-width="7" filter="url(#sh)"/>
<rect x="15" y="15" width="{W-30}" height="{H-30}" rx="10" fill="none" stroke="url(#mg2)" stroke-width="2"/>
<rect x="21" y="21" width="{W-42}" height="{H-42}" rx="8" fill="none" stroke="{c[1]}" stroke-width=".8" stroke-dasharray="2 3" opacity=".7"/>
<g filter="url(#sh)">{corners}</g>
<g filter="url(#sh)">
 <path d="M{W/2} 30 L{W/2+10} 44 L{W/2} 58 L{W/2-10} 44 Z" fill="url(#gem)" stroke="url(#mg)" stroke-width="2.5"/>
 <path d="M{W/2} {H-30} L{W/2+10} {H-44} L{W/2} {H-58} L{W/2-10} {H-44} Z" fill="url(#gem)" stroke="url(#mg)" stroke-width="2.5"/>
{centre}
</g>
</svg>'''

def field(spec, seed):
    a, b = hexc(spec['field'][0]), hexc(spec['field'][1])
    n = fbm(H, W, 70, seed, 5); fine = fbm(H, W, 6, seed + 3, 3)
    t = np.clip(radial(H, W, W / 2, H / 2, H * .7) * .9 + (n - .5) * .6, 0, 1)[..., None]
    img = a * (1 - t) + b * t
    img *= (.85 + .3 * fine[..., None])
    if spec.get('scene'):
        from scenes import scene
        if spec.get('layout') == 'arch':
            from regrade import backdrop
            sc = backdrop(spec['scene'], 110, 200, seed)
            m = np.zeros((H, W), np.float32); cx, cy = W / 2, H / 2
            pts = [(cx - 50, cy + 86), (cx - 50, cy - 38)] + [(cx - 50 * math.cos(t), cy - 38 - 65 * math.sin(t)) for t in np.linspace(0, math.pi, 30)] + [(cx + 50, cy + 86)]
            cv2.fillPoly(m, [np.array(pts, np.int32)], 1, cv2.LINE_AA)
            full = np.zeros_like(img); y0, x0 = int(cy - 104), int(cx - 55)
            full[y0:y0 + 200, x0:x0 + 110] = sc
            img = blend(img, full, m)
        else:
            from regrade import backdrop
            sc = backdrop(spec['scene'], W, H, seed)
            img = img * .45 + sc * .55
    return img

def sheen(img, seed):
    h, w = img.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    band = np.clip(1 - np.abs((xx + yy * .55) - w * .55) / (w * .22), 0, 1) ** 2
    return screen(img, np.array([1, 1, .95], np.float32), band * .12)

def corner_mask(rad=18):
    m = np.zeros((H, W), np.uint8); cv2.rectangle(m, (rad, 0), (W - rad, H), 255, -1); cv2.rectangle(m, (0, rad), (W, H - rad), 255, -1)
    for cx, cy in [(rad, rad), (W - rad - 1, rad), (rad, H - rad - 1), (W - rad - 1, H - rad - 1)]: cv2.circle(m, (cx, cy), rad, 255, -1, cv2.LINE_AA)
    return m.astype(np.float32) / 255

def render(spec, seed):
    img = field(spec, seed)
    ov = svg_render(build_svg(spec), W, H)
    img = over(img, ov)
    img = sheen(img, seed)
    img = painterly(img, .25, seed, grain=.02)
    a = corner_mask()
    return np.dstack([img, a])
