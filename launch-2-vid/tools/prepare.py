from pathlib import Path

import cv2 as cv
import numpy as np

base = Path(__file__).resolve().parents[1]
dest = base / "assets"


def save(name, im):
    cv.imwrite(str(dest / (name + ".png")), im)


src = cv.imread(str(dest / "strips.jpg"))
mask = np.uint8(np.clip((src[:310, :, 2].astype(float) - 151) * 2.55, 0, 255))
save("gallop", np.dstack((np.full_like(src[:310], (253, 250, 252)), mask)))
src = cv.imread(str(dest / "items.jpg"))
for i in range(5):
    y, x = divmod(i, 3)
    im = src[y * 512 : y * 512 + 512, x * 512 : x * 512 + 512]
    mask = np.uint8(np.clip((248 - im.min(2).astype(float)) * 5, 0, 255))
    x, y, w, h = cv.boundingRect(np.uint8(mask > 55))
    save("merch" + str(i), np.dstack((im, mask))[y : y + h, x : x + w])
src = cv.imread(str(base / "artwork" / "runners.png"), -1)
for i in range(8):
    y, x = divmod(i, 4)
    im = src[y * 832 : y * 832 + 832, x * 624 : x * 624 + 624]
    x, y, w, h = cv.boundingRect(np.uint8(im[:, :, 3] > 100))
    im = im[y : y + h, x : x + w].astype(float) / 255
    im[:, :, :3] *= im[:, :, 3, None]
    im = cv.copyMakeBorder(im, 20, 20, 60, 60, cv.BORDER_CONSTANT)
    kernel = np.zeros((31, 81))
    cv.line(kernel, (0, 4), (80, 26), 1, 5)
    im = cv.filter2D(im, -1, kernel / kernel.sum()) * 0.66 + im * 0.34
    im[:, :, :3] /= np.maximum(im[:, :, 3, None], 0.01)
    save("runner" + str(i), np.uint8(np.clip(im, 0, 1) * 255))
