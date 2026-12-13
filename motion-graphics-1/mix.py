from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

sr = 44100
length = 697 * sr // 25
mix = np.zeros((length, 2))
samples = {}
for path in Path("audio").glob("*.mp3"):
    a, rate = sf.read(path, always_2d=True)
    assert rate == sr
    samples[path.stem] = a


def fx(name, frame, peak, rate=1, pan=0, duration=0, offset=0):
    wave = samples[name][int(offset * sr) :]
    if duration:
        wave = wave[: int(duration * sr)]
    wave = signal.resample_poly(wave, 100, round(100 * rate))
    start = round(frame * sr / 25)
    wave = wave[: length - start]
    wave *= peak / np.max(np.abs(wave))
    wave[:22] *= np.linspace(0, 1, 22)[:, None]
    fade = min(len(wave) // 3, 850)
    wave[-fade:] *= np.linspace(1, 0, fade)[:, None]
    mix[start : start + len(wave)] += wave * np.array([1 - pan, 1 + pan]) ** 0.5


beat = np.roll(samples["beat"], -int(sr * 0.296), axis=0)
bed = np.tile(beat, (3, 1))[:length]
bed = signal.sosfilt(signal.butter(2, 36, "highpass", fs=sr, output="sos"), bed, axis=0)
bed += 0.38 * signal.sosfilt(
    signal.butter(2, 180, "highpass", fs=sr, output="sos"), bed, axis=0
)
t = np.arange(length) / sr * 25
mix += (
    bed
    * np.interp(
        t,
        [
            0,
            3,
            65,
            74,
            132,
            155,
            233,
            240,
            273,
            333,
            341,
            435,
            442,
            499,
            506,
            547,
            559,
            606,
            615,
            641,
            651,
            689,
            697,
        ],
        [
            0.24,
            0.72,
            0.73,
            0.41,
            0.48,
            0.75,
            0.73,
            0.47,
            0.72,
            0.71,
            0.8,
            0.71,
            0.37,
            0.38,
            0.5,
            0.65,
            0.82,
            0.74,
            0.38,
            0.42,
            0.74,
            0.78,
            0,
        ],
    )[:, None]
)
for frame in [16, 20, 73, 137, 184, 239, 271, 313, 503, 615]:
    fx("tap", frame, 0.25, 1 + frame % 5 * 0.055)
for frame in [
    27,
    47,
    69,
    128,
    151,
    182,
    204,
    232,
    267,
    287,
    311,
    331,
    368,
    399,
    431,
    500,
    555,
    589,
    612,
    639,
    663,
]:
    fx("swipe", frame, 0.13, 0.87 + frame % 7 * 0.067, (frame % 9 - 4) / 10)
for frame in [30, 51, 138, 162, 187, 209, 276, 292, 382, 416, 596]:
    fx("flip", frame, 0.23, 1.05 + (frame % 4) * 0.12, 0, offset=0.22)
for frame in [155, 315, 506, 518, 527, 536, 545, 550, 559]:
    fx(
        "snap",
        frame,
        0.29 if frame in [506, 559, 155] else 0.18,
        1 + frame % 7 * 0.055,
        (frame % 8 - 4) / 13,
    )
for frame in [
    30,
    34,
    38,
    41,
    44,
    51,
    55,
    58,
    62,
    138,
    142,
    146,
    149,
    152,
    164,
    167,
    240,
    273,
    277,
    281,
    335,
    559,
    634,
]:
    fx("pop", frame, 0.086, 0.78 + frame % 7 * 0.105)
for i, frame in enumerate([643, 646, 651, 655]):
    fx("pop", frame, 0.15, [0.84, 1, 1.26, 1.5][i], -0.3 + i * 0.18)
fx("type", 74, 0.22, 1.15, 0, 0.38)
fx("type", 441, 0.29, 1.23, 0, 1.89)
fx("type", 666, 0.25, 1.18, 0, 1.21, 0.24)
fx("lift", 123, 0.074, 1.3)
fx("lift", 508, 0.12, 0.87)
fx("lift", 611, 0.069, 1.25)
fx("crowd", 665, 0.15, 1.12)
fx("crowd", 668, 0.105, 1.36, -0.3)
mix[-6500:] *= np.linspace(1, 0, 6500)[:, None]
mix = np.tanh(mix * 1.8)
mix *= 0.88 / np.max(np.abs(mix))
sf.write("audio/mix.wav", mix, sr, subtype="PCM_24")
