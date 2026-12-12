"""Painted figure cutouts from the game's own artwork (no new external sources).

High-resolution figures come from the creator-supplied source sheets via the same
grab-cut matte removal used by tools/v45x_build_art.py. Older units come from the
shipped transparent battlefield sprites."""
import os, functools
import numpy as np, cv2
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = {'v454': ['Q', 'R', 'S', 'T'], 'v456': ['Y', 'Z', 'aa', 'ab'], 'v458': ['ag', 'ah', 'ai', 'aj']}
SPRITES = {'art/units-creatures-v453.png': (96, 120, ['M', 'N', 'O', 'P'], 0),
           'art/units-feet.png': (128, 148, ['v', 'r', 'b', 's', 'f', 'g'], 30)}  # last: pedestal rows to drop

def _matte(rgb):
    h, w = rgb.shape[:2]; gray = rgb.mean(2); spread = rgb.max(2) - rgb.min(2)
    matte = ((spread < 14) & (gray > 171) & (gray < 231)).astype(np.uint8)
    _, labels, stats, centers = cv2.connectedComponentsWithStats(matte, 8)
    edges = set(np.unique(np.r_[labels[0], labels[-1], labels[:, 0], labels[:, -1]])) - {0}
    mask = np.full((h, w), cv2.GC_PR_FGD, dtype=np.uint8)
    mask[matte > 0] = cv2.GC_PR_BGD; mask[np.isin(labels, list(edges))] = cv2.GC_BGD
    mask[:3] = 0; mask[-3:] = 0; mask[:, :3] = 0; mask[:, -3:] = 0
    seed = (((spread > 75) & (gray < 245)) | ((gray < 90) & (spread > 18))).astype(np.uint8)
    mask[cv2.erode(seed, np.ones((3, 3), np.uint8)).astype(bool)] = cv2.GC_FGD
    bg = np.zeros((1, 65), np.float64); fg = np.zeros((1, 65), np.float64)
    cv2.grabCut(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), mask, None, bg, fg, 5, cv2.GC_INIT_WITH_MASK)
    alpha = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    total, lbl, areas, loc = cv2.connectedComponentsWithStats((alpha > 0).astype(np.uint8), 8)
    main = 1 + areas[1:, cv2.CC_STAT_AREA].argmax(); keep = (lbl == main)
    for j in range(1, total):
        if j != main and areas[j, cv2.CC_STAT_AREA] >= 95 and np.linalg.norm(loc[j] - loc[main]) < w * .66: keep |= (lbl == j)
    return cv2.GaussianBlur(keep.astype(np.uint8) * 255, (3, 3), .55)

@functools.lru_cache(None)
def figure(card):
    """RGBA uint8 cutout cropped to its bounding box, plus a 'hires' flag."""
    cache = f'/tmp/dominion_fig_{card}.png'
    for sheet, keys in SHEETS.items():
        if card in keys:
            if os.path.exists(cache): return np.asarray(Image.open(cache)), True
            src = Image.open(os.path.join(ROOT, f'art/sources/{sheet}-original-characters.png')).convert('RGB')
            W, H = src.size; i = keys.index(card); sx, sy = [(0, 0), (W // 2, 0), (0, H // 2), (W // 2, H // 2)][i]
            rgb = np.asarray(src.crop((sx + 4, sy + 4, sx + W // 2 - 4, sy + H // 2 - 4)))
            a = _matte(rgb); im = Image.fromarray(np.dstack((rgb, a)), 'RGBA'); im = im.crop(im.getbbox()); im.save(cache)
            return np.asarray(im), True
    for path, (cw, ch, keys, drop) in SPRITES.items():
        if card in keys:
            im = Image.open(os.path.join(ROOT, path)).convert('RGBA'); i = keys.index(card)
            tile = im.crop((i * cw, 0, i * cw + cw, ch - drop))
            arr = np.asarray(tile).copy()
            if drop:  # fade the cut where the stand base was removed
                fade = np.clip(np.linspace(1.6, 0, 14), 0, 1); arr[-14:, :, 3] = (arr[-14:, :, 3] * fade[:, None]).astype(np.uint8)
            t = Image.fromarray(arr); t = t.crop(t.getbbox()); return np.asarray(t), False
    raise KeyError(card)

def scaled(card, height=None, width=None):
    arr, hires = figure(card); im = Image.fromarray(arr)
    s = (height / im.height) if height else (width / im.width)
    method = Image.Resampling.LANCZOS if hires or s < 1 else Image.Resampling.BICUBIC
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), method)
    return np.asarray(im).astype(np.float32) / 255, hires
