# Motion graphics

## [Launch 2](launch-2-vid/)

A 27.88-second motion study that rebuilds a site editor, a photography portfolio, a shop and a search sequence. The film uses Three.js for scene transforms, a CPU canvas for compositing, and FFmpeg for export.

[![Terrae coffee shop, frame 577](launch-2-vid/artwork/preview.jpg)](launch-2-vid/MAKING-OF.md)

With Node.js 22+ and FFmpeg with libx264 installed:

```sh
cd launch-2-vid
npm ci
node render.mjs
```

The output is `launch-3836.mp4` (3836 × 2158, 25 fps, stereo). No API keys or reference video are needed. The included ElevenLabs free-plan soundtrack is **noncommercial**. Credit: elevenlabs.io.

[Render options and shot list](launch-2-vid/README.md) · [How the film was made](launch-2-vid/MAKING-OF.md) · [Image generation prompts](launch-2-vid/artwork/PROMPTS.md)
