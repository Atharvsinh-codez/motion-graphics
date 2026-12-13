# Image generation recipe

I used Gemini Nano Banana 3 with reference images. The files in `../assets/` are the finished generations, except for the masked PNGs created by `../tools/prepare.py`. `runners.png` here is the original transparent generation. `preview.jpg` is a rendered still, not a source layer.

## Atlas restoration

For each of the seven sheets made by [guide.py](../tools/guide.py), I supplied the corresponding reference JPG and used this prompt, substituting its instruction below:

> Restore and regenerate this image atlas. Match the reference EXACTLY, including the grid layout. **[Instruction]** Remove ALL small colored editing squares, transform controls, crosshairs, selection rectangles, cursors and colored guide lines in every cell. Cleanly reconstruct photographic detail underneath. Cells exactly the same size, edge to edge with absolutely no white space or lines between them. No new text. Preserve all positions.

| File | Requested size | Instruction |
|---|---|---|
| `portfolio.jpg` | 2048 × 1920 | 4 columns by 3 rows, twelve luxury editorial photographs. Retain the precise framing even if distorted. Same models, poses, and colors. |
| `prints.jpg` | 1976 × 1368 | 3 columns by 3 rows, nine graphic design posters and fashion magazine spreads. Keep exact readable typography, style and colors, margins within each poster, and original designs. |
| `coffee.jpg` | 1890 × 1638 | 3 columns by 2 rows six documentary coffee process photographs. Photorealistic, same details, lighting and film grain. |
| `packs.jpg` | 2016 × 1064 | 4 columns by 2 rows, exact brown paper bags with terrae branding and labels on periwinkle blue above and four distinct artworks below. Keep the proportions exactly. |
| `strips.jpg` | 1920 × 936 | 3 equal-height horizontal bands. Top row THREE galloping white horse and rider silhouettes on periwinkle blue, different running poses just as seen, second extreme crop close up shoe photo, bottom macro green leaf texture only WITHOUT any text, remove terrae and MENU CART. |
| `covers.jpg` | 1280 × 840 | Book cover on the left and wide spine on the right as in reference, on pure black. Exact pink script Forever and small text, brown cloth cover. |
| `items.jpg` | 1536 × 1024 | 3 columns 2 rows, each product isolated on pure white. top row headphones, steel bottle, silver keychain. Bottom two black socks as a pair, whole black drawstring backpack, and a black jacket hanging from a hanger instead of the human. Keep every product separated and centered within its own cell. |

## Separate generations

### `berries.jpg` · 16:9, 2K · frames 577 and 555

> Precisely reconstruct the original full-bleed macro photograph UNDER the website in image one. Eliminate all typography, symbols, graphics and margins by inpainting, use the second photo of the same branch to see the hidden fruit. Exact composition is essential: the top red fruit at 38 percent x 20 percent y, the red fruit beneath it at 46 percent x 45 percent y, the single green fruit at 35 percent x 66 percent y. Same diagonal branch, red coffee cherries and bokeh. Full frame to the edges, NO text, UI or margins whatsoever. Photorealistic vintage soft warm sun, slightly grainy.

### `street.jpg` · 16:9, 2K · frame 680

> Clean plate for compositing. Preserve exactly the same framing, background street, perspective, colors, lighting, pavement and road markings. Completely remove all runners and people, all graphic overlays, search bar, blue dots and interface elements. Only the empty London street. No change in camera position.

### `runners.png` · 3:2, 2K, transparent · frame 680

> Extract and regenerate 8 separate full body marathon runners from the reference, in motion heading RIGHT and slightly down, same elevated aerial view. 4 evenly spaced columns by 2 rows, each person centered within their own equal quarter-width by half-height cell, fully isolated with generous space between people. No overlaps. Keep original motion blur, photographic realism and lighting. Vary poses. Top row: yellow athletic shirt, turquoise, neon green, black. Bottom row navy sports vest, white shirt, orange cap and peach tee, pink tank top. Only people, no road, no graphics.

### `fashion.jpg` · 4:5, 1K · portfolio guide and a contact sheet from the component and merchandise sequence

> Generate a 3 by 3 full-bleed contact sheet with nine separate high fashion photographs, three equal columns and three equal rows, absolutely no margins, no text, no interface elements. Center each subject, same model as the woman bottom right of photo one (black short hair black blazer). Top row: 1 her walking full length on white, 2 close up profile portrait blowing a bubble with gum, 3 dynamic high kick fashion photoshoot in black clothes studio white. Middle row: 4 close-up glossy lips silver dental jewellery, 5 beauty portrait with pink flowers, 6 extreme close up of her hand with silver rings over her face. Bottom row: 7 close cropped black and white photo of a handsome man's tailored tuxedo lapels white shirt bow tie, 8 sculptural red wood modernist table in a terracotta room, 9 person leaning over a workbench in creative studio. Natural analog film texture.
