# Appara — Motion Study

[![Appara on the studio display](preview.jpg)](appara-motion-study.mp4)

[Open the film](appara-motion-study.mp4) · 1920 × 1080 · 25 fps · 29.53 seconds

A frame-timed reconstruction of the supplied launch film. A thermal silhouette gives way to a studio, a cloud-print desktop and a typed request. The prompt becomes a stack of photographs, then a 3D fashion gallery and a closing product card.

## Render

Install Node.js 22 or newer, FFmpeg with libx264, and a WebGL 2 capable Chromium or Chrome. Run these commands in this directory:

```sh
npm ci
export CHROME=/path/to/chromium
node render.mjs
```

The last command writes `appara-motion-study.mp4`. To inspect individual frames without replacing the film, pass zero-based frame numbers, for example `node render.mjs 216 292 555 708`. JPEG previews go in `proof/`.

`film.js` draws the text, controls, cursor and 3D card choreography. `plates.js` animates the opening silhouette, thermal room and end gradients with Three.js shaders. The generated images in `assets/` include three contact sheets for the gallery. None of the reference video frames are needed to render the film.

The only audio is `reference.m4a`, the supplied stereo AAC track. FFmpeg copies it without decoding, remixing or changing its speed. The reference has 737 video frames (29.48 seconds) and 1,384 audio packets (29.525333 seconds). The render preserves both streams' original lengths, including the short audio tail.

## Timing

| Frames | Scene |
| --- | --- |
| 0–74 | Thermal silhouette, sliced profile and pixel wipe |
| 75–158 | Expanding selection handles and thumbnail title |
| 159–249 | Studio reveal and desktop close-up |
| 250–356 | Appara prompt, caret tracking and submit |
| 357–418 | Image-building stages |
| 419–442 | Dot field resolving into the first portrait |
| 443–622 | Fashion photos stacking, fanning out and receding |
| 604–702 | Overlapping color wash and tagline |
| 703–736 | Perspective transition into the final card |
