"""App icon: the Aether crystal in a gold medallion over the game's painted valley (1024x1024, opaque)."""
import os, sys
import numpy as np, cv2
from paint import *
from regrade import themed_source, crop
from cardbacks import metal_grad
from sigils import crystal
S = 1024
def render():
    bg = crop(themed_source('rift-valley-background.jpg', 'aether'), S, S, .5, .32, 1.15)
    bg = bg * .55 + blur(bg, 6) * .45
    bg = screen(bg, hexc('#7ff0d8'), radial(S, S, S / 2, S / 2, S * .48) ** 2 * .55)
    bg = vignette(bg, .55)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 100 100"><defs>{metal_grad('mg', 'gold')}{metal_grad('mg2', 'gold', 0, 0, 1, 1)}
<radialGradient id="gem" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#7ff6dc"/><stop offset=".75" stop-color="#1b9c8f"/><stop offset="1" stop-color="#05302f"/></radialGradient>
<radialGradient id="inner" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5ff0d0" stop-opacity=".45"/><stop offset="1" stop-color="#5ff0d0" stop-opacity="0"/></radialGradient><radialGradient id="med" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#0c2d3a" stop-opacity=".35"/><stop offset="1" stop-color="#020a10" stop-opacity=".8"/></radialGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation=".8"/><feOffset dx=".3" dy=".8"/><feComponentTransfer><feFuncA type="linear" slope=".8"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<g filter="url(#sh)"><circle cx="50" cy="50" r="38" fill="url(#med)" stroke="url(#mg)" stroke-width="3.2"/><circle cx="50" cy="50" r="34.5" fill="none" stroke="url(#mg2)" stroke-width=".7"/>
{''.join(f'<circle cx="{50+36.2*np.cos(np.radians(a)):.2f}" cy="{50+36.2*np.sin(np.radians(a)):.2f}" r=".9" fill="#fff3c0"/>' for a in range(0,360,30))}
<circle cx="50" cy="50" r="30" fill="url(#inner)"/><g transform="translate(17.5 15.5) scale(.66)">{crystal('url(#gem)','url(#mg2)')}</g></g></svg>'''
    ov = svg_render(svg, S, S)
    glow = blur(ov[..., 3], 18)
    img = screen(bg, hexc('#9ff8e4'), np.clip(glow * .55, 0, 1))
    img = over(img, ov)
    return np.clip(painterly(img, .2, 4, grain=.012), 0, 1)
if __name__ == '__main__':
    out = sys.argv[1]
    img = render(); save(img, out)
    root = os.path.dirname(out)
    for n, s in [('icon-512.png', 512), ('icon-192.png', 192), ('apple-touch-icon.png', 180)]:
        save(cv2.resize(to_u8(img), (s, s), interpolation=cv2.INTER_AREA), os.path.join(root, n))
