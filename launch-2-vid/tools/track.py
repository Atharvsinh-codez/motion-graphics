import json
from bisect import bisect_right
from pathlib import Path

import cv2 as cv


def handles(frame):
    if 442 <= frame < 615:
        return []
    path = Path(f"ref/{frame:03}.jpg")
    image = cv.imread(str(path))
    if image is None:
        raise FileNotFoundError(path)
    hue, saturation, value = cv.split(cv.cvtColor(image, cv.COLOR_BGR2HSV))
    mask = (saturation > 120) & (value > 110)
    boxes = cv.connectedComponentsWithStats(mask.astype("uint8"))[2]
    points = []
    for x, y, w, h, area in boxes:
        if not (4 <= w <= 10 and 4 <= h <= 10 and area >= 18 and area >= w * h * 0.61):
            continue
        cx, cy = int(x + w / 2), int(y + h / 2)
        if 680 <= cx <= 762 and 364 <= cy <= 447 and frame >= 442:
            continue
        index = bisect_right([6, 17, 36, 47, 73, 97, 133, 156], int(hue[cy, cx])) % 8
        points.append([cx, cy, index])
    return points


tracks = [handles(frame) for frame in range(697)]
Path("handles.json").write_text(json.dumps(tracks, separators=(",", ":")))
