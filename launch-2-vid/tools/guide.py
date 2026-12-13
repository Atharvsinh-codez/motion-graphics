from functools import lru_cache

import cv2 as cv
import numpy as np
from PIL import Image


@lru_cache(4)
def get(i):
    return Image.open(f"big/{i}.jpg")


def fashion_guide():
    frames = [
        245,
        269,
        273,
        277,
        281,
        285,
        290,
        294,
        315,
        333,
        335,
        343,
        370,
        381,
        388,
        402,
    ]
    tiles = []
    for frame in frames:
        image = cv.imread(f"ref/{frame:03}.jpg")
        tile = cv.resize(image, (448, 252), interpolation=cv.INTER_AREA)
        cv.putText(tile, str(frame), (4, 20), 0, 0.55, (0, 0, 255), 1)
        tiles.append(tile)
    rows = [np.hstack(tiles[i : i + 4]) for i in range(0, len(tiles), 4)]
    cv.imwrite("fashion-guide.jpg", np.vstack(rows))


fashion_guide()


def crop(i, x, y, w, h):
    return get(i).crop(tuple(round(a * 3836 / 1440) for a in [x, y, x + w, y + h]))


def atlas(name, w, h, n, boxes):
    out = Image.new("RGB", (w * n, h * (len(boxes) // n)))
    for i, b in enumerate(boxes):
        a = crop(*b)
        out.paste(a.resize((w, h)), (i % n * w, i // n * h))
    out.save(name + ".jpg", quality=96)


atlas(
    "portfolio",
    400,
    500,
    4,
    [
        (175, 243, 466, 164, 221),
        (175, 409, 328, 199, 137),
        (175, 610, 328, 269, 359),
        (175, 880, 451, 187, 235),
        (175, 1069, 328, 140, 122),
        (225, 902, 242, 102, 124),
        (225, 462, 406, 137, 139),
        (225, 682, 406, 126, 139),
        (225, 870, 406, 160, 139),
        (225, 1119, 406, 93, 139),
        (425, 640, 174, 97, 129),
        (425, 728, 179, 98, 135),
    ],
)
atlas(
    "prints",
    520,
    360,
    3,
    [
        (286, 184, 118, 365, 263),
        (286, 564, 118, 445, 263),
        (286, 1024, 119, 232, 262),
        (300, 184, 144, 365, 247),
        (300, 1024, 144, 232, 246),
        (300, 184, 409, 365, 265),
        (300, 568, 409, 220, 265),
        (300, 791, 409, 219, 265),
        (300, 1024, 409, 231, 265),
    ],
)
atlas(
    "coffee",
    420,
    546,
    3,
    [
        (i, 720 - w / 2, 405 - w * 0.65, w, w * 1.3)
        for i, w in zip([512, 522, 532, 540, 547, 555], [210, 223, 238, 267, 303, 333])
    ],
)
atlas(
    "packs",
    360,
    380,
    4,
    [(70, x, 427, 196, 208) for x in (332, 538, 744, 950)]
    + [(50, x, 510, 107, 107) for x in (417, 579, 741, 902)],
)
atlas(
    "strips",
    1600,
    260,
    1,
    [(0, 411, 356, 632, 169), (0, 262, 90, 917, 55), (70, 262, 91, 917, 154)],
)
atlas("covers", 640, 840, 2, [(325, 487, 258, 221, 309), (325, 410, 258, 63, 310)])
atlas(
    "items",
    390,
    390,
    3,
    [
        (350, 303, 191, 169, 166),
        (350, 266, 393, 105, 170),
        (350, 1040, 207, 125, 168),
        (350, 1023, 544, 115, 154),
        (350, 347, 605, 153, 86),
        (425, 641, 174, 94, 129),
    ],
)
