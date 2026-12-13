# How I built Launch 2

The starting point was a silent 3836 × 2158 MP4. I used it to measure motion and guide image generation. The renderer never samples that movie. All 697 frames are built from text, paths, generated images, transforms and editor-marker coordinates. The original upload and temporary frames are not included.

## 1. Reproduce the film

Run these commands in `motion-graphics-1/` with Node 22+ and FFmpeg with libx264. The production environment used Node 24 on Linux and FFmpeg 6.1.1. `npm ci` installs Three.js, the native canvas backend and font files for Inter, DM Sans and Bodoni Moda.

```sh
npm ci
node render.mjs 1440 0 155 175 325 577 680
node render.mjs
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration,nb_frames launch-3836.mp4
```

The first render writes six JPGs for spot checks. The second writes the whole MP4. The expected video stream is H.264 at 25 fps, 697 frames, 27.88 seconds; audio is stereo AAC. For a silent edit, remove the audio without recompressing the video:

```sh
ffmpeg -i launch-3836.mp4 -c:v copy -an -movflags +faststart launch-silent.mp4
```

## 2. Find the cuts and motion

I inspected contact sheets, then measured changes between successive frames. I used a 1440 × 810 layout grid so a pixel on a reference still maps directly to a drawing coordinate. I sampled image edges, text extents, scroll positions and pointer locations. The [shot list](README.md#shot-list) records the resulting timing.

In [render.mjs](render.mjs), `shots` holds **exclusive** frame ends. Frame 154 still shows the prompt; frame 155 switches to floating photographs. `key()` takes alternating frame numbers and values. By default it holds values between keys, matching the repeated frames in the source. Its second argument enables linear interpolation. `range()` returns clamped progress. The scene is built from the frame number, so you can render one frame without playing the previous ones.

## 3. Rebuild the artwork

I cropped related pieces of artwork from representative frames and arranged them in equal-size grids. Image generation restored each grid while removing editor handles. It also produced a clean street plate, isolated runners, a coffee photograph and fashion variations. See [the prompts and source map](artwork/PROMPTS.md). The actual generated files are included because rerunning a prompt will not reproduce identical pixels.

`pic()` samples the atlas cell by row and column and trims its border to avoid bleeding. `photo()` routes the first 12 images to `portfolio.jpg` and the rest to `fashion.jpg`. To replace a photo, keep its grid position and change only its cell.

The optional Python steps below were tested on Python 3.12. Install their dependencies once:

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

[tools/prepare.py](tools/prepare.py) regenerates the derived transparent PNGs from the included artwork. It masks the horses against blue, isolates merchandise against white, and crops the eight runners from `artwork/runners.png`. It blurs premultiplied color and alpha along a diagonal, then restores straight alpha to avoid dark edges.

```sh
python tools/prepare.py
```

## 4. Animate and composite

Three.js groups hold each layer's translation, rotation, scale and children. An orthographic camera projects the world matrices into output pixels. `render()` applies those matrices to the canvas, respecting clipping and opacity. Canvas draws the photographs, typography and interface graphics in layer order. No browser, WebGL context, GPU or API key is needed.

| Frames | Code to edit | Construction |
|---|---|---|
| 0–73 | `community`, `exhibitions`, `shop` | Clip the page, shift the gallop strip and reveal rows and product cards in steps. |
| 74–239 | `promptUI`, `portfolio` | Type into a fixed prompt, drag a stack, resolve thumbnails and swap the grid layouts. |
| 240–334 | `components`, `productCard` | Dim the portfolio, scroll a clipped gallery and rotate separate book cover and spine planes around the Y axis. |
| 335–441 | `merch` | Animate product positions relative to a single zooming group. Sample the pointer curve at earlier frames to make the portrait trail. |
| 442–614 | `promptUI`, `generator`, `reveal` | Step through six coffee images, expand to a wide crop, then shrink the hand-drawn `wordmark` as the catalog scrolls in. |
| 615–696 | `loader`, `checks`, `race` | Spin a status arc, advance the checklist, then move and deform runner sprites at different speeds behind the search bar. |

The editor overlays are intentional. `handles()` draws the center anchor procedurally and reads per-frame `[x, y, paletteIndex]` triples from `assets/handles.json`. `GUIDES=0 node render.mjs 1440 175` hides those controls for a preview. The final running sequence uses eight generated poses, not the original live footage, so motion there differs most.

## 5. Make the sound

[sounds.py](sounds.py) records the ElevenLabs Sound Effects prompts and durations. Nine MP3s are included: one 12-second beat, typing, mouse tap, page flip, shutter, swipe, notification, riser and crowd. [mix.py](mix.py) loops the beat with a time offset, varies its level across shots, places effects by frame number, changes pitch and stereo position, then fades and limits the mix. At 44,100 Hz, one frame is exactly 1,764 samples. The finished AAC measured −16 LUFS integrated and −1.2 dB true peak.

```sh
python mix.py
node render.mjs
ffmpeg -i launch-3836.mp4 -vn -af ebur128=peak=true -f null -
```

`python sounds.py` is **optional and consumes credits for missing files**. Provide `elevenlabs_key` in your local environment, never in the repository. Existing MP3s are skipped. If replacing a sound, move that MP3 aside first, generate or supply its replacement and rerun `mix.py`. The included audio was generated on the free plan: it is noncommercial and requires attribution to elevenlabs.io. See the [publishing terms](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform).

## 6. Optional: repeat the reference analysis

Only this step needs the original 697-frame movie. Place it locally at `work/reference.mp4`. The `work/` directory is ignored. Run the following from `motion-graphics-1/` with the Python environment activated and a full render present:

```sh
mkdir -p work/ref work/big work/out
cd work
ffmpeg -v error -i reference.mp4 -vf scale=1440:810 -q:v 2 -start_number 0 ref/%03d.jpg
ffmpeg -v error -i reference.mp4 -vf "select='eq(n,0)+eq(n,50)+eq(n,70)+eq(n,175)+eq(n,225)+eq(n,240)+eq(n,286)+eq(n,300)+eq(n,325)+eq(n,350)+eq(n,425)+eq(n,512)+eq(n,522)+eq(n,532)+eq(n,540)+eq(n,547)+eq(n,555)+eq(n,577)+eq(n,680)'" -fps_mode passthrough -frame_pts 1 -q:v 1 big/%d.jpg
python ../tools/guide.py
python ../tools/track.py
ffmpeg -v error -i ../launch-3836.mp4 -vf scale=1440:810 -q:v 2 -start_number 0 out/%03d.jpg
python ../tools/verify.py
cd ..
```

`guide.py` writes seven atlas references and a fashion contact sheet into `work/`, not over the generated production images. `track.py` finds small saturated square components in HSV color space and writes a candidate `work/handles.json`. Compare it with `assets/handles.json` before replacing anything. `verify.py` compares all 697 pairs at 720 × 405, reports absolute channel differences and large frame changes, and writes `work/reference-vs-render.jpg` with the reference on the left. The comparison is a diagnostic, not a claim of pixel identity.
