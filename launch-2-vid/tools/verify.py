import cv2 as cv
import numpy as np

errs = []
previous = None
cuts = []
assembled = []
for i in range(697):
    ref, out = [
        cv.imread(f"{d}/{i:03}.jpg", cv.IMREAD_REDUCED_COLOR_2) for d in ["ref", "out"]
    ]
    assert ref.shape == out.shape == (405, 720, 3)
    errs.append(cv.absdiff(ref, out).mean())
    if previous is not None and cv.absdiff(out, previous).mean() > 35:
        cuts.append(i)
    previous = out
    if i in (0, 175, 300, 350, 577, 680):
        assembled.append(cv.hconcat([ref, out]))
print(
    "Frames checked:",
    len(errs),
    "mean absolute channel difference:",
    np.mean(errs),
    "largest:",
    np.argmax(errs),
    max(errs),
)
print("Large transitions:", cuts)
cv.imwrite("reference-vs-render.jpg", cv.vconcat(assembled))
