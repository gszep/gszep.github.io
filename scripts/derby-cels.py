"""Make the four contact sheets from the supplied photographs, in order.

uv run --with pillow --with scipy --with numpy scripts/derby-cels.py RAW public/horses

RAW contains horse1.jpg ... horse4.jpg, as shot (1568 x 1177). Only the
isolated drawings go on the site. Positions below are on the upright notes.
"""
import sys
from pathlib import Path
from math import sin, cos, pi
from random import Random

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

src, dest = map(Path, sys.argv[1:])
dest.mkdir(exist_ok=True, parents=True)
paper = (255, 249, 231)
graphite = (45, 42, 42)
colours = [(187, 59, 41), (49, 96, 139), (195, 121, 26), (47, 116, 88)]

# Outline masks leave the strokes *inside* the photo intact, including the
# almost invisible first horse, erasures, crossed-out lines and retracing.
# Each rig has a rear and a front socket, ground height and a tail pivot.
rigs = [
    dict(crop=(128, 480, 980, 1236), back=(184, 430), front=(511, 437), foot=737,
         tail=(122, 293), lock=[(154, 267), (24, 334), (0, 616), (85, 637), (111, 455), (108, 395), (155, 305)],
         shape=[(90, 382), (108, 305), (144, 279), (194, 266), (420, 268), (456, 279),
                (495, 265), (556, 193), (557, 178), (597, 128), (599, 43), (614, 42),
                (642, 93), (672, 107), (757, 180), (781, 192), (814, 249), (823, 286),
                (809, 306), (778, 306), (702, 282), (652, 254), (585, 435), (564, 449),
                (454, 452), (417, 477), (329, 482), (242, 456), (102, 452)]),
    dict(crop=(80, 492, 990, 1300), back=(216, 431), front=(615, 436), foot=796,
         tail=(148, 268), lock=[(171, 262), (112, 153), (0, 184), (0, 490), (45, 471),
                               (67, 283), (94, 250), (147, 294)],
         shape=[(125, 325), (135, 281), (210, 245), (338, 272), (466, 265), (516, 256),
                (483, 224), (544, 209), (544, 181), (591, 191), (601, 142), (628, 141),
                (619, 101), (662, 119), (664, 80), (705, 101), (727, 83), (748, 40),
                (767, 33), (754, 98), (784, 153), (852, 240), (884, 278), (886, 296),
                (873, 315), (838, 309), (795, 269), (726, 230), (683, 333), (668, 395),
                (672, 431), (553, 455), (325, 414), (298, 411), (294, 440), (155, 447)]),
    dict(crop=(126, 325, 935, 1110), back=(114, 432), front=(409, 436), foot=748,
         tail=(60, 267), lock=[(115, 243), (0, 240), (0, 587), (73, 571), (94, 438),
                              (60, 371), (73, 311), (105, 281)],
         shape=[(49, 337), (64, 260), (117, 253), (168, 270), (242, 262), (319, 231),
                (406, 148), (464, 123), (527, 114), (576, 128), (608, 128), (650, 100),
                (666, 62), (663, 132), (711, 113), (696, 129), (698, 151), (681, 160),
                (705, 211), (716, 277), (757, 347), (792, 370), (801, 402), (784, 432),
                (785, 447), (758, 455), (701, 441), (669, 366), (646, 353), (580, 334),
                (541, 286), (499, 306), (459, 367), (471, 414), (469, 447), (341, 470),
                (263, 461), (165, 465), (75, 449)]),
    dict(crop=(188, 410, 1020, 1090), back=(280, 433), front=(568, 429), foot=649,
         tail=(238, 247), lock=[(258, 243), (168, 155), (40, 180), (40, 277),
                               (114, 286), (138, 227), (230, 269)],
         shape=[(181, 367), (198, 335), (242, 303), (231, 242), (275, 228), (282, 216),
                (355, 225), (409, 212), (488, 229), (502, 217), (583, 218), (598, 198),
                (614, 133), (675, 109), (671, 53), (698, 100), (715, 55), (726, 53),
                (730, 107), (768, 155), (808, 213), (807, 259), (792, 274), (760, 266),
                (702, 221), (682, 334), (650, 392), (565, 453), (492, 452), (418, 446),
                (328, 475), (227, 461), (196, 403)])
]

# The drawings don't all have four complete, separable legs. Re-pencil them
# on each exposure. Knee/hock and hoof relative to the socket, in leg lengths.
# A small positive y overrun means the foot is planted, even as the back tilts.
hind = [(-.55,.27,-1.06,.55), (-.50,.39,-.82,.73), (-.32,.47,-.49,.88),
        (-.18,.49,.19,.76), (.08,.49,.56,.70), (.22,.48,.55,1.04),
        (-.12,.56,.05,1.12), (-.41,.47,-.55,1.08)]
fore = [(.59,.26,1.02,.57), (.42,.49,.65,1.05), (.06,.58,.01,1.12),
        (-.22,.44,-.59,1.04), (.09,.50,-.44,.58), (.41,.32,-.11,.44),
        (.56,.07,.25,.48), (.57,.04,.82,.49)]
# Three jump cels and one little face plant.
extra = [((-.32,.55,-.56,1.1),(.6,-.02,.36,.42)),
         ((-.53,.1,-.92,.34),(.57,.16,.06,.35)),
         ((-.48,.23,-.88,.12),(.40,.49,.68,1.07)),
         ((-.35,.37,-.69,.47),(.33,.47,-.08,.69))]


def isolate(i, rig):
    photo = Image.open(src/f'horse{i+1}.jpg').transpose(Image.Transpose.TRANSPOSE)
    if i == 2:
        photo = photo.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    photo = photo.crop(rig['crop'])
    a = np.asarray(photo, np.float32)
    g = .72*a[:, :, 0]+.28*a[:, :, 1]
    ink = nd.gaussian_filter(g, 6)-nd.gaussian_filter(g, .64)
    labels, _ = nd.label(ink > (4.3 if i == 0 else 7))
    strokes = np.bincount(labels.ravel()) > (56 if i == 0 else 36)
    strokes[0] = False
    ink *= nd.maximum_filter(strokes[labels], 5)
    ink = np.clip((ink-2)/(21 if i == 0 else 42), 0, 1)**.69
    # Keep the little islands of bare paper in the original lines at game size.
    ink = .76*nd.maximum_filter(ink, 6 if i == 0 else 5)+.24*ink
    rgb = np.array(paper)+(np.array(graphite)-paper)*ink[:, :, None]
    rgb += np.clip(g-nd.gaussian_filter(g, 2), -10, 6)[:, :, None]

    def cut(poly, hair=False):
        mask = Image.new('L', photo.size)
        ImageDraw.Draw(mask).polygon(poly, 255)
        area = np.array(mask)/255
        alpha = nd.maximum_filter(area, 17)*ink
        if not hair:
            alpha = np.maximum(area, alpha)
        image = Image.fromarray(np.uint8(np.clip(rgb, 0, 255)))
        image.putalpha(Image.fromarray(np.uint8(np.clip(255*alpha, 0, 255))))
        return image

    return cut(rig['shape']), cut(rig['lock'], True)


def pencil(d, points, width, rng, ink=graphite):
    for j in range(3):
        line = []
        for a, b in zip(points, points[1:]):
            length = max(2, int(np.hypot(*(b-a))/7))
            for k in range(length):
                line.append(tuple(a+(b-a)*k/length+[rng.gauss(0, 1), rng.gauss(0, 1)]))
        line.append(tuple(points[-1]))
        d.line(line, (*ink, 248 if not j else 210), width if not j else 2, joint='curve')


def leg(canvas, i, root, length, pose, near, rear, rng, angle):
    d = ImageDraw.Draw(canvas, 'RGBA')
    hip = np.array(root)
    knee, foot = hip+np.array(pose).reshape(2, 2)*length
    foot[1] = min(foot[1], 949 if near else 934)
    knee[0] += [0, -12, 6, 10][i] * (-1 if rear else 1)
    if not rear and i == 1 and pose[2] > .2:
        knee += [38, -47]  # the original, very high, goose step
    top = np.array([cos(angle), sin(angle)])
    v = foot-knee
    v /= max(1, np.linalg.norm(v))
    low = np.array([v[1], -v[0]])
    mid = np.array([foot[1]-hip[1], hip[0]-foot[0]])
    mid /= max(1, np.linalg.norm(mid))
    mid = mid*.8+low*.2
    radius = [34, 54, 44, 39][i]
    ankle = [12, 19, 17, 17][i]
    sides = []
    for sign in [-1, 1]:
        join = hip+sign*top*radius
        joint = knee+sign*mid*(ankle+8)
        side = [join-top[::-1]*18, join, .58*join+.42*joint+sign*top*4,
                .18*join+.82*joint, joint, knee+.17*(foot-knee)+sign*low*ankle,
                foot-v*39+sign*low*(ankle-1), foot-v*11+sign*low*(ankle+5),
                foot+sign*low*(ankle+6)+low*6]
        sides.append(side)
    outline = sides[0]+sides[1][::-1]
    d.polygon([tuple(p) for p in outline], paper if near else (219, 212, 194))
    for k in range(5 if near else 12):
        u = rng.random()*.87
        a = hip*(1-u)+knee*u if near else hip*(1-u)+foot*u
        d.line([tuple(a-top*(20-u*9)), tuple(a+top*(9-u*8)-[0, 14])], (*graphite, 53), 2)
    pencil(d, outline[1:-1], [6, 8, 7, 7][i], rng)
    pencil(d, [foot-24*v-ankle*low, foot-28*v+(ankle+2)*low], 4, rng)
    if i == 2:
        pencil(d, [foot-31*low-25*v, foot+31*low, foot+16*low-23*v, foot-24*low], 5, rng)


numbers = [[(-17,-22), (5,-37), (4,35), (-19,36), (23,36)],
           [(-23,-14), (-16,-31), (-2,-37), (15,-32), (21,-17), (16,-5),
            (-22,34), (23,34)],
           [(-22,-25), (-10,-36), (12,-34), (21,-22), (15,-8), (-6,-2),
            (14,2), (22,14), (18,29), (1,36), (-21,28)],
           [(10,-35), (-25,10), (26,9), (10,10), (10,-33), (10,35)]]


def cloth(canvas, i, x, y, rng):
    d = ImageDraw.Draw(canvas, 'RGBA')
    corners = np.array([[x-72,y+3], [x-20,y], [x+68,y+2], [x+60,y+121],
                        [x+26,y+134], [x-30,y+129], [x-75,y+117]])
    d.polygon([tuple(q) for q in corners], colours[i])
    for k in range(60):
        a = rng.uniform(x-61, x+53)
        b = rng.uniform(y+9, y+93)
        tint = tuple(round(c+(255-c)*rng.uniform(.04,.23)) for c in colours[i])
        d.line((a, b, a-12, b+25), tint, 3)
    pencil(d, [*corners, corners[0]], 4, rng)
    for k in range(10):
        a = x-62+12*k
        d.line((a,y+108,a+6,y+109),(*paper,150),3)
    digits = np.array(numbers[i])+[x-4,y+60]
    d.line([tuple(q) for q in digits], paper, 13, joint='curve')
    pencil(d, digits, 5, rng, paper)


def exposure(i, frame, body, tail, rig):
    rng = Random(517*i+frame)
    canvas = Image.new('RGBA', (1344, 1050))
    phase = frame*pi/4
    lift = [50, 5, -20, -4, 43, 14, -16, 12, 14, 55, 15, -64][frame]
    nod = [5, 29, 42, 21, -21, -43, -38, -22, -56, -2, 43, 80][frame]
    socket = (rig['back'][0]+rig['front'][0])//2
    dx, dy = 652-socket, 948-rig['foot']-lift
    length = rig['foot']-435
    # A sheared neck, a loose fluttering tail and a different pencil
    # registration on each cel. Nothing is interpolated by the player.
    lean = [.085, .14, .10, .06][i]+.034*cos(phase)
    shoulder = rig['front'][0]
    shear = nod/(rig['shape'][0][0]+700-shoulder)
    fall = int((socket-shoulder)*shear)
    roots = []
    for rear in [True, False]:
        x, y = rig['back' if rear else 'front']
        roots.append((dx+x, dy+y+(x-shoulder)*shear-fall))
    tilt = [52, 48, 62, -9][i]+14*sin(phase+i)+.2*nod
    pivot = rig['tail']
    offset = (dx, round(dy+(pivot[0]-shoulder)*shear-fall))
    wing = Image.new('RGBA', canvas.size)
    wing.alpha_composite(tail, offset)
    canvas.alpha_composite(wing.rotate(-tilt, center=(pivot[0]+dx,pivot[1]+offset[1]),
                                      resample=Image.Resampling.BICUBIC))

    def draw_legs(near):
        for j, poses in enumerate([hind, fore]):
            pose = (poses[(frame+(0 if near else 1))%8] if frame < 8 else extra[frame-8][j])
            x, y = roots[j]
            if not near and frame >= 8:
                pose = (pose[0]+.08,pose[1]-.10,pose[2]+.21,pose[3]-.11)
            x += (1 if j else -1)*(1 if near else -1)*[29, 21, 13, 31][i]
            leg(canvas, i, (x,y-10), length, pose, near, j == 0, rng, shear)

    draw_legs(False)
    torso = body.copy()
    tx = socket+[5, -15, 0, -6][i]
    ty = [268, 268, 233, 221][i]
    cloth(torso, i, tx, ty, rng)
    # Rotate about the shoulders while reaching the nose forward.
    matrix = np.array([[1, -lean, lean*435], [shear, 1, -shoulder*shear-fall], [0,0,1]])
    matrix[:2, 2] += (dx,dy)
    layer = torso.transform(canvas.size, Image.Transform.AFFINE,
                            np.linalg.inv(matrix)[:2].ravel(), Image.Resampling.BICUBIC)
    canvas.alpha_composite(layer)
    draw_legs(True)
    return canvas.resize((512,400), Image.Resampling.LANCZOS)


for i, rig in enumerate(rigs):
    body, tail = isolate(i, rig)
    sheet = Image.new('RGBA', (4*512, 3*400))
    for frame in range(12):
        cel = exposure(i, frame, body, tail, rig)
        sheet.paste(cel, (frame%4*512, frame//4*400))
    sheet.save(dest/f'{i+1}.webp', quality=94, method=6)
