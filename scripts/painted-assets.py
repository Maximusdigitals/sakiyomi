#!/usr/bin/env python3
"""Sakiyomi Perps Phase 5 — painted-asset prep (re-runnable).

Crops every fighter image to ONE common frame per fighter so pose swaps
never jump in size or position, then resizes + compresses for phone.

Common frames (fractions of the 1184x2096 originals, measured by eye
from the generated art 2026-12-03):
  player   x 0.03-0.97, y 0.05-0.90  (contains idle + strike blade tip
            + guard's horizontal katana + red splatter)
  opponent x 0.00-1.00, y 0.06-0.94  (contains strike's blade tips at
            both frame edges + recoil's off-frame blade)
Feet fractions inside the cropped frame (for feet alignment in code):
  player   idle 0.976  strike 0.906  guard 0.882
  opponent idle 0.989  strike 0.977  recoil 0.955
Kanji (Saki-yomi back-print) top, fraction of cropped player frame:
  idle 0.30  strike 0.33  guard 0.37  (back centre x = 0.50 / 0.48)

Outputs: public/painted/*.jpg — originals in design-refs/art/ untouched.
Budget: total painted art < 1.5 MB.

Fix 2026-12-03 (light-box wash): the fighter images' pale parchment
ground showed as a pale box over the darker arena floor — multiply +
the CSS radial mask alone did not melt it. Fighter outputs now get
melt_edges(): the frame's periphery is pulled toward the arena floor
tone (sampled from arena-backdrop.jpg), weight 0 inside the central
figure (r < 0.55 of the frame) rising to 0.45 at the corners, so the
figure itself is untouched and only its ground melts into the arena.
Backdrops are NOT melted.
"""
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, "design-refs", "art")
OUT = os.path.join(ROOT, "public", "painted")
os.makedirs(OUT, exist_ok=True)

# Arena floor mid-tone, sampled from arena-backdrop.jpg (mid-floor).
ARENA_TONE = np.array([186, 170, 141], dtype=np.float32)

def melt_edges(im, strength=0.45, inner=0.55):
    """Pull a fighter image's peripheral ground toward the arena floor
    tone. Weight is 0 inside the central figure (elliptical radius <
    `inner`) and rises to `strength` at the frame corners."""
    a = np.asarray(im).astype(np.float32)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    rx = (xx / w - 0.5) * 2
    ry = (yy / h - 0.5) * 2
    r = np.sqrt(rx * rx + ry * ry * 1.25)
    wgt = np.clip((r - inner) / (1.5 - inner), 0, 1) ** 1.5 * strength
    wgt = wgt[..., None]
    out = a * (1 - wgt) + ARENA_TONE * wgt
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

# (source file, output name, crop fractions or None, max width, quality, melt?)
JOBS = [
    ("media-generation-arena-backdrop-0-cf7c37c1-3919-4c1c-bdfb-3f16721c9326.jpg",
     "arena-backdrop.jpg", None, 1000, 74, False),
    ("media-generation-menu-backdrop-0-00f5d94b-e255-42b8-aa9b-0f60fb730e8c.jpg",
     "menu-backdrop.jpg", None, 760, 74, False),
    ("media-generation-fighter-player-idle-0-80ba57ac-a03a-4dac-9efc-3c66581d13af.jpg",
     "fighter-player-idle.jpg", (0.03, 0.05, 0.97, 0.90), 560, 78, True),
    ("media-generation-player-strike-v2.jpg",
     "fighter-player-strike.jpg", (0.03, 0.05, 0.97, 0.90), 560, 78, True),
    ("media-generation-player-guard-0-b658d5d6-68aa-4f86-a257-23a59b462114.jpg",
     "fighter-player-guard.jpg", (0.03, 0.05, 0.97, 0.90), 560, 78, True),
    ("media-generation-fighter-opponent-idle-0-9e2d5175-323e-4c69-88b7-d8f068b0f1c7.jpg",
     "fighter-opponent-idle.jpg", (0.00, 0.06, 1.00, 0.94), 560, 78, True),
    ("media-generation-opponent-strike-0-b769868c-0a5e-4267-96e4-70d02d01fb73.jpg",
     "fighter-opponent-strike.jpg", (0.00, 0.06, 1.00, 0.94), 560, 78, True),
    ("media-generation-opponent-recoil-v2.jpg",
     "fighter-opponent-recoil.jpg", (0.00, 0.06, 1.00, 0.94), 560, 78, True),
]

total = 0
for src, name, crop, max_w, q, melt in JOBS:
    p = os.path.join(ART, src)
    assert os.path.exists(p), f"MISSING: {src}"
    im = Image.open(p).convert("RGB")
    if crop:
        w, h = im.size
        im = im.crop((int(w * crop[0]), int(h * crop[1]),
                      int(w * crop[2]), int(h * crop[3])))
    if im.size[0] > max_w:
        im = im.resize((max_w, int(im.size[1] * max_w / im.size[0])),
                       Image.LANCZOS)
    if melt:
        im = melt_edges(im)
    out = os.path.join(OUT, name)
    im.save(out, "JPEG", quality=q, optimize=True, progressive=True)
    kb = os.path.getsize(out) // 1024
    total += kb
    print(f"{name:32s} {im.size[0]}x{im.size[1]}  {kb} KB")

print(f"TOTAL painted art: {total} KB  (budget 1536 KB)")
