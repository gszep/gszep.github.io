"""Derive what /tafoni/ needs from the reference photograph.

    uv run --with numpy --with pillow --with scipy scripts/tafoni-guide.py PHOTO public/tafoni/guide.png public/tafoni/rock.webp public/tafoni/grain.png [PREVIEW]

Three files come out.

guide.png is a small atlas of maps: the rock's outline, distance from that
outline and how the face rounds away toward it, where the hollows are and how
deep they look, where the dark coating sits, and which parts have weathered at all. Depth is read from shading,
so it is a likeness of the relief, not a measurement.

rock.webp holds two pictures of the rock side by side, with the sea and sky
painted over by the nearest rock. On the left, the rock as photographed. On
the right, the same rock as it may have looked before it weathered: wherever
there are hollows or coating, the clean face's colour is carried across.

grain.png holds a swatch of the clean face's sandy texture with its broad
shading taken out, so that only the grain is left, made to repeat without a
seam. It is wrapped over surfaces that the photograph, taken from the front,
cannot cover, and over the parts of the unweathered rock that had to be
made up.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

photo, out, pictures, swatches = sys.argv[1:5]
preview = sys.argv[5] if len(sys.argv) > 5 else None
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
# Each hollow deepens away from its ribs, like a bowl and not a punched hole.
bowl = np.clip(nd.distance_transform_edt((rib < 0.5) & (band > 0.5)) / 5, 0, 1) ** 0.6
depth = nd.gaussian_filter(band * (1 - rib) * (0.3 + 0.7 * dark) * (0.4 + 0.6 * bowl), 0.6)

# The coating: where the surface between the hollows, pale speckle and all,
# is darker on average than the clean face.
clean = np.median(lum[inside & (np.arange(W)[None, :] > 0.6 * W)])
ground = inside * (1 - smoothstep(0.2, 0.5, dark))
level = nd.gaussian_filter(lum * ground, 7) / np.maximum(nd.gaussian_filter(ground, 7), 1e-3)
film = nd.gaussian_filter(smoothstep(0.93, 0.62, level / clean), 2) * inside

# The two pictures, at the photograph's own size.
def large(a):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((fw, fh), Image.BICUBIC), dtype=np.float32) / 255

# Sea and sky are painted over with the nearest rock, so that nothing blue
# shows at the outline when the rock is seen from the side.
solid = nd.binary_erosion(rock, iterations=3)
nearest = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
after = rgb[nearest[0], nearest[1]]
after = np.where(solid[..., None], after, nd.gaussian_filter(after, (3, 3, 0)))

# Before weathering: the clean face's colour, spread smoothly across the band
# of hollows, the coating and the flank, with the photograph's own fine grain
# of the clean face left as it is everywhere else.
worn = np.clip(large(nd.gaussian_filter(np.maximum.reduce([band, film, smoothstep(0.02, 0.3, shape)]), 7)) * 2.2, 0, 1)
clean_weight = solid * (1 - worn) ** 4
def carried(reach):
    weight = nd.gaussian_filter(clean_weight, reach)
    return np.dstack([nd.gaussian_filter(after[..., c] * clean_weight, reach) for c in range(3)]) / np.maximum(weight, 1e-9)[..., None], weight
near, sure = carried(70)
far, _ = carried(320)
spread = np.where((sure > 0.02)[..., None], near, far)
spread = np.dstack([nd.gaussian_filter(spread[..., c], 25) for c in range(3)])
before = after * (1 - worn[..., None]) + spread * worn[..., None]
Image.fromarray((np.clip(np.concatenate([after, before], axis=1), 0, 1) * 255).astype(np.uint8)).save(pictures, 'WEBP', quality=90, method=6)

atlas = np.zeros((H, 2 * W, 3), dtype=np.float32)
atlas[:, :W] = np.dstack([depth, film, small(worn)])
# Distance from the outline is smoothed, so that the outline is a curve and
# not a staircase, and stored as its square root, which keeps it fine-grained
# close to the outline where the face turns away fastest.
signed = nd.gaussian_filter(away - nd.distance_transform_edt(np.pad(~inside, 60, constant_values=False))[60:-60, 60:-60], 1.2)
atlas[:, W:] = np.dstack([shape, np.sqrt(np.clip(signed / (0.75 * W), 0, 1)), np.clip(signed + 1, 0, 1)])
Image.fromarray((np.clip(atlas, 0, 1) * 255).astype(np.uint8)).save(out, optimize=True)
print('clean face luminance', round(float(clean), 3), 'hollow fraction', round(float((depth > 0.5).mean()), 3),
      'coated fraction', round(float((film > 0.5).mean()), 3), 'rock fraction', round(float(inside.mean()), 3))

# The grain swatch: a square of the clean face, divided by its own blur so
# that texture is left around a level of one half. To repeat without a seam it
# is blended with itself shifted by half its size, the shifted copy taking
# over toward the edges, and its contrast restored where the two overlap.
left, top, size = 620, 440, 256
patch = lum_full[top:top + size, left:left + size]
grain = patch / np.maximum(nd.gaussian_filter(patch, 5), 0.02) - 1
ramp = 1 - np.abs(np.arange(size) - size / 2 + 0.5) / (size / 2)
own = np.minimum.outer(ramp, ramp)
grain = (own * grain + (1 - own) * np.roll(grain, (size // 2, size // 2), (0, 1))) / np.sqrt(own ** 2 + (1 - own) ** 2)
Image.fromarray((np.clip(0.5 + 0.5 * grain, 0, 1) * 255).astype(np.uint8)).save(swatches, optimize=True)

if preview:
    sheet = np.concatenate([np.concatenate([lum, depth, film], axis=1), np.concatenate([rib * band, band, shape * mask], axis=1)], axis=0)
    Image.fromarray((np.clip(sheet, 0, 1) * 255).astype(np.uint8)).save(preview)
