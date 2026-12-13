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

## Soundtrack

Audio: [elevenlabs.io](https://elevenlabs.io). **Noncommercial use only** (free plan). All musical elements and sound effects are ElevenLabs Sound Effects generations. No audio from the reference film is used.

`soundtrack.m4a` is the finished stereo mix. `mix.py` arranges the generated clips in `audio/` at 120 BPM. The glass melody, pads, bass and drums give way to individual chimes during image generation, then return for the fashion sequence. The renderer copies the finished mix without another encode.

To edit the mix, install `numpy`, `scipy` and `soundfile` in Python, then run `python mix.py`. To replace only the soundtrack in an existing render:

```sh
ffmpeg -i appara-motion-study.mp4 -i soundtrack.m4a -map 0:v -map 1:a -c copy -movie_timescale 48000 -movflags +faststart -metadata 'comment=Audio: elevenlabs.io | Noncommercial use only' remix.mp4
```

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
