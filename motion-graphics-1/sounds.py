import os
from pathlib import Path

import requests

sounds = {
    "type": (
        2.1,
        "Fast typing on a premium mechanical keyboard, soft creamy thock sounds in a continuous fast burst, dry close mic, crisp editing room foley.",
    ),
    "tap": (
        0.5,
        "One isolated satisfying computer mouse click. Dry crisp click, tactile short spring release. No ambience.",
    ),
    "flip": (
        0.7,
        "Rapid smooth fluttering flip of a stack of heavy glossy photographs as a hand riffles through them. Close up dry sound, detailed and crisp.",
    ),
    "snap": (
        0.55,
        "A single sharp mechanical camera shutter snap on a high end film camera, close mic foley.",
    ),
    "swipe": (
        0.8,
        "Fast airy smooth stereo swoosh, paper sliding through air, crisp opening, super soft silky tail, no impact.",
    ),
    "pop": (
        0.5,
        "Single premium digital interface notification bubble sound. Round and soft glassy synth pluck, a clean high note with a short decay.",
    ),
    "beat": (
        12,
        "Instrumental 125 bpm minimal electronic runway music groove. Restrained tight punchy kick, crisp ticking garage hi hats, warm bouncy syncopated sub bass, bright soft marimba-like synth plucks. Stylish, confident, playful, modern, minimal. Dry clean studio mix. Steady groove throughout, no vocals, no intro or outro.",
    ),
    "lift": (
        2.3,
        "Elegant shimmering airy electronic synth riser building up smoothly, light sparkling glints, then gently resolving, high end sound design for a digital reveal. No voices or beat.",
    ),
    "crowd": (
        1.7,
        "A crowd of marathon runners passing fast, many layered quick soft running shoes footfalls hitting asphalt in a city, no voices.",
    ),
}
for name, (duration, prompt) in sounds.items():
    path = Path(f"audio/{name}.mp3")
    if path.exists():
        continue
    res = requests.post(
        "https://api.elevenlabs.io/v1/sound-generation",
        headers={"xi-api-key": os.environ["elevenlabs_key"]},
        json={
            "text": prompt,
            "duration_seconds": duration,
            "prompt_influence": 0.55,
            "loop": name == "beat",
            "model_id": "eleven_text_to_sound_v2",
        },
        timeout=100,
    )
    print(name, res.status_code, len(res.content), flush=True)
    if res.ok:
        path.write_bytes(res.content)
    else:
        print(res.json().get("detail", {}).get("status"))
        break
