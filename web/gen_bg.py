#!/usr/bin/env python3
"""Generate public/bg.jpg — glossy black 3D ribbons flowing diagonally with
electric blue and silver highlights.  Run:  python web/gen_bg.py <out.jpg>"""
import math
import sys

import numpy as np
from PIL import Image, ImageFilter

W, H = 1920, 1080
ANGLE = math.radians(30.0)          # ribbon direction
ca, sa = math.cos(ANGLE), math.sin(ANGLE)

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
u = xx * ca + yy * sa                # along the ribbon
v = -xx * sa + yy * ca               # across the ribbon
u -= u.min()
v -= v.min()

rng = np.random.default_rng(11)

def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)

# Ribbon lanes: (centre offset, half-width, phase, blue?)
lanes = [
    (-820, 105, 0.4, True),
    (-560, 62, 2.1, False),
    (-310, 130, 4.0, True),
    (-40, 70, 1.3, False),
    (210, 120, 5.2, True),
    (470, 78, 0.9, False),
    (700, 140, 3.3, True),
    (940, 80, 4.7, False),
]

img = np.zeros((H, W, 3), np.float32)
img[..., 0] = 0.018
img[..., 1] = 0.028
img[..., 2] = 0.050

# a cool glow behind the composition so the glass card has something to blur
gx = (xx - W * 0.5) / W
gy = (yy - H * 0.5) / H
glow = np.exp(-(gx * gx * 5.0 + gy * gy * 6.0)) * 0.09
img += glow[..., None] * np.array([0.10, 0.42, 0.78], np.float32)

for k, (c0, half, ph, blue) in enumerate(lanes):
    centre = c0 + 64.0 * np.sin(u * 0.0016 + ph) + 22.0 * np.sin(u * 0.0042 + ph * 1.7)
    width = half * (0.72 + 0.28 * np.sin(u * 0.0012 + ph * 0.6) ** 2)
    d = (v - centre) / width

    inside = smoothstep(1.04, 0.94, np.abs(d))
    tube = np.sqrt(np.clip(1.0 - d * d, 0.0, 1.0))

    # specular band runs along the strip; its position and width breathe
    sc = -0.22 + 0.20 * np.sin(u * 0.0019 + ph)
    sw = 0.17 + 0.09 * np.sin(u * 0.0029 + ph * 1.3) ** 2
    spec = np.exp(-((d - sc) / sw) ** 2)
    hot = np.exp(-((d - sc + 0.10) / (sw * 0.42)) ** 2)
    rim = np.exp(-((np.abs(d) - 0.90) / 0.09) ** 2)

    pulse = 0.62 + 0.38 * np.sin(u * (0.0011 + 0.0005 * (k % 3)) + ph * 2.0)

    tint = np.array([0.42, 0.80, 1.0], np.float32) if blue else np.array([0.90, 0.95, 1.0], np.float32)

    body = inside * (0.035 + 0.10 * tube)
    layer = tint * (body + spec * 0.52 * pulse + hot * 0.26 * pulse + rim * 0.24 * pulse)[..., None]

    # soft bloom just outside the strip edge
    bloom = np.exp(-((np.abs(d) - 1.0) / 0.55) ** 2) * 0.07
    img += (bloom * pulse)[..., None] * tint

    img = img * (1.0 - inside[..., None]) + layer * inside[..., None]

# sparse dust specks
specks = rng.random((H, W)) > 0.9996
img[specks] += 0.6

img = np.clip(img, 0.0, 1.0)
out = Image.fromarray((img * 255.0).astype(np.uint8))
out = out.filter(ImageFilter.GaussianBlur(0.5))
out.save(sys.argv[1] if len(sys.argv) > 1 else 'bg.jpg', quality=88, optimize=True)
print('wrote', sys.argv[1] if len(sys.argv) > 1 else 'bg.jpg')
