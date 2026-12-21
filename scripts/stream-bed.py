"""Bake /stream/ from the Poly Haven scans. Run with numpy, scipy and Pillow.

    uv run --with numpy --with scipy --with pillow scripts/stream-bed.py RAW public/stream

In RAW: Ganges River Pebbles 4K (Diffuse4.jpg, AO4.jpg, nor_gl4.jpg,
Displacement4.png) and Monbachtal Riverbank 1K (monbachtal_riverbank.hdr).
Only static material preparation happens here; the water runs on the GPU.
"""
from pathlib import Path
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

raw, dest = map(Path, sys.argv[1:3])
dest.mkdir(parents=True, exist_ok=True)


def load(name, n):
    image = Image.open(raw/name)
    return np.asarray(image.resize((n, n), Image.Resampling.LANCZOS), np.float32)


def save(name, pixels, quality):
    Image.fromarray(np.clip(pixels*255+.5, 0, 255).astype(np.uint8)).save(
        dest/name, quality=quality, method=6)


def stones(z, ao):
    # Follow the steepest ascent to each stone's crown. Recolour a mineral
    # as a unit, retaining the scan's fine stripes and inclusions.
    n = len(z)
    relief = nd.gaussian_filter(z+.14*ao, 2, mode='wrap')
    order = relief.ravel().argsort().astype(np.int32)
    rank = np.empty_like(order)
    rank[order] = np.arange(order.size)
    summit = order[nd.maximum_filter(rank.reshape(z.shape), 5, mode='wrap').ravel()]
    for _ in range(9):
        summit = summit[summit]
    hues = np.array([
        [137, 63, 39], [194, 111, 46], [178, 83, 53], [163, 105, 84],
        [158, 130, 84], [183, 153, 117], [215, 195, 157], [184, 147, 119],
        [111, 66, 58], [146, 97, 91], [130, 78, 69], [84, 89, 89],
        [70, 76, 69], [97, 113, 104], [105, 101, 71], [98, 87, 77],
        [84, 74, 67], [84, 62, 58], [121, 115, 98], [71, 66, 62],
    ], np.float32)/255
    rng = np.random.default_rng(2649)
    pigment = hues[rng.integers(len(hues), size=order.size)]
    # Iron-rich stones through the middle, a pale quartz vein and green slate.
    for x, y, colour in [(351, 485, 2), (495, 660, 0), (522, 264, 1),
                         (392, 626, 1), (247, 375, 6), (269, 290, 0),
                         (460, 290, 13), (648, 187, 4), (550, 468, 14),
                         (571, 326, 12), (365, 406, 3), (425, 387, 7),
                         (533, 380, 11), (556, 681, 8), (327, 322, 9)]:
        pigment[summit[round(y*n/1024)*n+round(x*n/1024)]] = hues[colour]
    return nd.gaussian_filter(pigment[summit].reshape(n, n, 3), (1.8, 1.8, 0), mode='wrap')


def bake():
    n = 1536
    z = load('Displacement4.png', n)/65535
    ao = load('AO4.jpg', n)/255
    mineral = stones(z, ao)
    save('relief.webp', z, 98)
    # The same form is used at three scales: underwater intersections,
    # the depth grid, and broad shoulders around which the film turns.
    N = 2*n
    rgb = load('Diffuse4.jpg', N)/255
    normals = load('nor_gl4.jpg', N)/127.5-1
    facing = np.clip(normals @ np.array([-.45, .34, .826], np.float32), 0, 1)
    del normals
    colour = nd.zoom(mineral, (2, 2, 1), order=1)
    grey = rgb.mean(2)
    # Keep the striped local contrast on stones that changed colour.
    neutral = grey/(.11+nd.zoom(nd.gaussian_filter(grey[::2, ::2], 7), 2, order=1))
    rgb += .54*(rgb-grey[:, :, None])
    rgb = .49*rgb+.51*colour*(1.2*neutral)[:, :, None]
    occlusion = load('AO4.jpg', N)/255
    diffuse = (.64+.48*facing)*(.38+.64*occlusion)
    rgb *= diffuse[:, :, None]*np.array([1.10, 1.035, 1.01], np.float32)
    save('gravel.webp', rgb, 91)


def sky():
    # Decode planar RLE RGBE, then pack log radiance to retain small bright
    # gaps between the trees even in an ordinary 8-bit browser texture.
    with (raw/'monbachtal_riverbank.hdr').open('rb') as f:
        while f.readline().strip():
            pass
        axis, h, axis2, w = f.readline().split()
        assert (axis, axis2) == (b'-Y', b'+X')
        w, h = int(w), int(h)
        data = np.empty((h, 4, w), np.uint8)
        for row in data:
            assert f.read(4) == bytes((2, 2, w//256, w%256))
            for channel in row:
                x = 0
                while x < w:
                    count = f.read(1)[0]
                    if count > 128:
                        count -= 128
                        channel[x:x+count] = f.read(1)[0]
                    else:
                        channel[x:x+count] = np.frombuffer(f.read(count), np.uint8)
                    x += count
    pixels = data.transpose(0, 2, 1).astype(np.float32)
    light = pixels[:, :, :3]*np.exp2(pixels[:, :, 3:]-136)
    print('Canopy radiance', np.percentile(light[:h//2], [25, 50, 75, 90, 95, 99, 100]))
    save('canopy.webp', np.log2(1+light*32)/16, 94)


bake()
sky()
