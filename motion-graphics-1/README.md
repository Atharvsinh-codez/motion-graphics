# Launch 2

[Making of: from reference to finished film](MAKING-OF.md) · [Image generation prompts](artwork/PROMPTS.md)

697 frames at 25 fps, 3836 × 2158. No input video is required to render. This is a shot reconstruction, not a recording of a functional website. Image-generation atlases are in `assets/`; `handles.json` is motion tracking data (x, y, palette index) for the editor markers. Set `GUIDES=0` to hide the tracked points and center control. The Three.js orthographic camera and scene graph use a CPU canvas projection for deterministic offline rendering, including the rotating textured book. The design space is 1440 × 810.

Use Node 22+, FFmpeg with libx264, and `npm ci`. Run `node render.mjs` for the full film, `node render.mjs 1920` for a smaller version, or `node render.mjs 1440 175 577` for individual frames. The included mix is ready to use. To remix the existing sound files, install Python packages `numpy scipy soundfile` and run `python mix.py`. `sounds.py` optionally generates missing MP3s using ElevenLabs, `requests` and the `elevenlabs_key` environment variable; this consumes credits.

The uploaded reference was silent. The included soundtrack was made with ElevenLabs Sound Effects on the free plan. It is for noncommercial use only; include “elevenlabs.io” or “11.ai” in the title if publishing it. See [ElevenLabs publishing terms](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform). To remove the soundtrack, run `ffmpeg -i launch-3836.mp4 -c:v copy -an -movflags +faststart launch-silent.mp4`.

## Shot list

| Element | Role | Start frame | Length | Motion | Relationship |
|---|---|---:|---:|---|---|
| RunPoint | Lead | 0 | 30 | Held edit, short scroll | Opens on selected layers |
| Exhibitions | Lead | 30 | 21 | Rows and thumbnails reveal | Cut on the scroll |
| Terrae | Lead | 51 | 23 | Product row builds | Carries the reveal rhythm |
| Portfolio prompt | Lead | 74 | 81 | Type, drag and upload | Drags precede thumbnails |
| Photographs | Lead | 155 | 85 | Assemble, rearrange and scroll | Carry into site layout |
| Component picker | Lead | 240 | 75 | Pointer, reveal, scroll | Layers over dimmed site |
| Forever | Lead | 315 | 20 | Cover turn | Selection cuts to detail |
| Merch | Lead | 335 | 107 | Zoom, scroll, cursor trail | Cards follow pointer |
| Coffee prompt | Lead | 442 | 64 | Type and click | Leads into generation |
| Generation | Lead | 506 | 53 | Stepped enlargement | Each swap widens crop |
| Coffee shop | Lead | 559 | 56 | Logo contracts on scroll | Cherry photo carries over |
| Search checks | Lead | 615 | 51 | Spin and track checks | Results replace loader |
| Runners | Support | 666 | 31 | Layered sprint | Behind fixed search bar |
| Search | Lead | 666 | 31 | Type location query | Ends on last input |

The main transform origin and page mattes stay fixed while the layouts change. Scrub frames 155–167 for the thumbnail handoff and 590–604 for the wordmark collapse.
