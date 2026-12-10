"""Derive the guide maps for /tafoni/ from the reference photograph.

    uv run --with numpy --with pillow --with scipy scripts/tafoni-guide.py PHOTO public/tafoni/guide.png [PREVIEW]

The photograph itself is not published. What is published is a small atlas of
maps read from it: the rock's outline, distance from that outline and how the
face rounds away toward it, where the hollows are and how deep they look, and
where the dark coating sits. Depth is read from shading, so it is a likeness of the
relief, not a measurement.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

photo, out = sys.argv[1], sys.argv[2]
preview = sys.argv[3] if len(sys.argv) > 3 else None
W, H = 288, 384

def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

full = Image.open(photo).convert('RGB')
fw, fh = full.size
rgb = np.asarray(full, dtype=np.float32) / 255
lum_full = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)

# Outline. Sea and sky lie left of the rock on every row, so each row is
# walked from the left edge for as long as it stays blue or cloud-white,
# stepping over short gaps. The rock platform at the lower left is the same
# colour as the rock and is traced by hand in photograph pixels.
sky = (rgb[..., 2] - rgb[..., 0] > 0.12) | ((rgb.min(2) > 0.78) & (rgb[..., 2] >= rgb[..., 0]))
edge = np.zeros(fh, dtype=int)
for y in range(fh):
    x = miss = 0
    while x < fw and miss < 5:
        miss = 0 if sky[y, x] else miss + 1
        x += 1
    edge[y] = x - miss
edge[740:830] = np.maximum(edge[740:830], int(np.median(edge[700:740])))  # a rock out in the surf
edge = nd.median_filter(edge, size=31, mode='nearest')
rock = np.arange(fw)[None, :] >= edge[:, None]
rock = nd.median_filter(rock.astype(np.uint8), size=9).astype(bool)
ground = Image.new('L', (fw, fh), 0)
ImageDraw.Draw(ground).polygon([(0, 895), (150, 905), (125, 950), (130, 985), (165, 1045), (225, 1080),
                                (280, 1115), (320, 1150), (345, 1195), (0, 1195)], fill=255)
rock &= np.asarray(ground) == 0
rock = nd.binary_opening(rock, iterations=2)
labels, count = nd.label(rock)
rock = labels == 1 + np.argmax(nd.sum(rock, labels, range(1, count + 1)))

def small(a):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS), dtype=np.float32) / 255

mask = small(rock.astype(np.float32))
lum = small(lum_full)
inside = mask > 0.5

# The face rounds away toward the outline. Other edges of the photograph are
# not edges of the rock, so the distance is measured as if rock continued there.
away = nd.distance_transform_edt(np.pad(inside, 60, constant_values=True))[60:-60, 60:-60]
shape = (1 - smoothstep(0, 46, away)) ** 2

# Hollows are darker than the surface around them. The surface brightness is
# the local bright level, which also follows the dark coating, so a coated
# surface is not mistaken for a hollow. Pale speckle on the coating is blurred
# away first so that it does not pass for the surface level.
soft = nd.gaussian_filter(lum, 1.0)
bright = nd.gaussian_filter(nd.percentile_filter(nd.gaussian_filter(lum, 2.5), 80, size=31), 5)
dark = smoothstep(0.10, 0.50, (bright - soft) / np.maximum(bright, 0.05))

# The band of hollows is wherever such darkness is common. Inside it the rock
# is all hollow except for the ribs: thin bright lines, found as ridges of
# brightness at two widths.
band = smoothstep(0.07, 0.2, nd.gaussian_filter(dark, 7)) * inside * (1 - smoothstep(0.15, 0.6, shape))
parts, count = nd.label(band > 0.3)
band *= parts == 1 + np.argmax(nd.sum(band, parts, range(1, count + 1)))  # stray specks are not part of it
rib = np.zeros_like(lum)
for width in (1.4, 2.4):
    xx = nd.gaussian_filter(lum, width, order=(0, 2))
    yy = nd.gaussian_filter(lum, width, order=(2, 0))
    xy = nd.gaussian_filter(lum, width, order=(1, 1))
    rib = np.maximum(rib, (np.sqrt(0.25 * (xx - yy) ** 2 + xy ** 2) - 0.5 * (xx + yy)) * width ** 2)
rib = smoothstep(*np.percentile(rib[band > 0.5], [55, 88]), rib)
depth = nd.gaussian_filter(band * (1 - rib) * (0.3 + 0.7 * dark), 0.6)

# The coating: where the surface between the hollows, pale speckle and all,
# is darker on average than the clean face.
clean = np.median(lum[inside & (np.arange(W)[None, :] > 0.6 * W)])
ground = inside * (1 - smoothstep(0.2, 0.5, dark))
level = nd.gaussian_filter(lum * ground, 7) / np.maximum(nd.gaussian_filter(ground, 7), 1e-3)
film = nd.gaussian_filter(smoothstep(0.93, 0.62, level / clean), 2) * inside

atlas = np.zeros((H, 2 * W, 3), dtype=np.float32)
atlas[:, :W] = np.dstack([depth, film, mask])
atlas[:, W:] = np.dstack([shape, np.clip(away / (0.75 * W), 0, 1), mask])
Image.fromarray((np.clip(atlas, 0, 1) * 255).astype(np.uint8)).save(out, optimize=True)
print('clean face luminance', round(float(clean), 3), 'hollow fraction', round(float((depth > 0.5).mean()), 3),
      'coated fraction', round(float((film > 0.5).mean()), 3), 'rock fraction', round(float(inside.mean()), 3))

if preview:
    sheet = np.concatenate([np.concatenate([lum, depth, film], axis=1), np.concatenate([rib * band, band, shape * mask], axis=1)], axis=0)
    Image.fromarray((np.clip(sheet, 0, 1) * 255).astype(np.uint8)).save(preview)
