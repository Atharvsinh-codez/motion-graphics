# Motion graphics

## [Appara — Motion Study](appara-motion-study/)

[![Appara studio and interface](appara-motion-study/preview.jpg)](appara-motion-study/appara-motion-study.mp4)

[Watch the film](appara-motion-study/appara-motion-study.mp4) · [Render from source](appara-motion-study/README.md)

A 29.53-second Three.js and Canvas recreation of a creative-tool launch. The film follows a prompt from the desktop to a 3D fashion gallery. All music and effects are generated with [elevenlabs.io](https://elevenlabs.io) and mixed to picture. **Noncommercial use only** (free plan).

## [Motion Graphics 1](motion-graphics-1/)

A 27.88-second motion study that rebuilds a site editor, a photography portfolio, a shop and a search sequence. The film uses Three.js for scene transforms, a CPU canvas for compositing, and FFmpeg for export.

[![Terrae coffee shop, frame 577](motion-graphics-1/artwork/preview.jpg)](motion-graphics-1/MAKING-OF.md)

With Node.js 22+ and FFmpeg with libx264 installed:

```sh
cd motion-graphics-1
npm ci
node render.mjs
```

The output is `launch-3836.mp4` (3836 × 2158, 25 fps, stereo). No API keys or reference video are needed. The included ElevenLabs free-plan soundtrack is **noncommercial**. Credit: elevenlabs.io.

[Render options and shot list](motion-graphics-1/README.md) · [How the film was made](motion-graphics-1/MAKING-OF.md) · [Image generation prompts](motion-graphics-1/artwork/PROMPTS.md)
