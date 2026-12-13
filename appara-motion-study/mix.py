from pathlib import Path
import subprocess

import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, gaussian_filter1d
from scipy.signal import butter, resample_poly, sosfilt

rate = 48000
samples = 1384 * 1024
seconds = np.arange(samples) / rate
music = np.zeros((samples, 2))
effects = np.zeros_like(music)
clips = {}
for path in Path("audio").glob("*.mp3"):
    x, sr = sf.read(path, always_2d=True)
    clips[path.stem] = resample_poly(x, rate, sr)


def level(db):
    return 10 ** (db / 20)


def layer(name, points, cutoff=30):
    x = np.resize(clips[name], music.shape)
    x = sosfilt(butter(2, cutoff, "highpass", fs=rate, output="sos"), x, axis=0)
    times, gains = zip(*points)
    music[:] += x * np.interp(seconds, times, level(np.array(gains)))[:, None]


def cue(name, at, db, speed=1, pan=0, length=None, reverse=False, bus=effects):
    x = clips[name][int(rate * {"click": .342, "flip": .278}.get(name, 0)):]
    if reverse:
        x = x[::-1]
    if speed != 1:
        x = resample_poly(x, 1000, round(1000 * speed))
    start = round(at * rate)
    size = min(samples - start, len(x), round(length * rate) if length else samples)
    x = x[:size].copy()
    x *= level(db) / np.max(np.abs(x))
    fade = min(size // 3, 2700)
    x[:24] *= np.linspace(0, 1, 24)[:, None]
    x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    bus[start:start+size] += x * np.sqrt([1-pan, 1+pan])


layer("lumina", [(0,-7),(3,-7),(4,-10),(8,-9),(11.8,-13),(14,-12),
                  (16,-13),(18,-10),(23,-10),(24,-5),(28,-6),(29.4,-85)], 120)
layer("silk", [(0,-48),(.32,5),(2,11),(4,9),(6.35,10),(7,12),(10,9),
               (14.25,8),(14.4,3),(16.7,4),(17.6,12),(22,11),(24,9),
               (25.2,12),(28,10),(28.5,7),(29.48,-70)], 140)
layer("pulse", [(0,-90),(2.4,-90),(2.49,-12),(4,-10),(6.42,-7),(6.5,0),
                (9.8,0),(10.18,-4),(12.9,-5),(13.3,-9),(14.38,-12),
                (14.49,-90),(17.4,-90),(17.49,-5),(17.98,1),(23.68,1),
                (24.15,-2),(24.42,-75),(29.5,-90)])
layer("glint", [(0,-90),(.61,-90),(.72,5),(2.36,3),(2.6,-45),(6.4,-48),
                (6.5,1),(8.6,3),(10,-6),(10.5,-90),(17.9,-90),(18,2),
                (19.9,3),(20,5),(23.46,3),(24,-8),(24.7,-90),(27.8,-90)], 360)

for bar, root in [(4,1), (6,.794), (8,1), (10,.89), (12,.794), (17.5,.75),
                  (18,1), (20,.794), (22,.89), (24,1), (26,.794), (28,1)]:
    pattern = [(0,.36),(.75,.2),(1,.34),(1.625,.18)]
    if bar in (17.5, 24, 26, 28):
        pattern = [(0,.46)]
    for offset, length in pattern:
        cue("velvet", bar + offset, -15 if offset else -12, root*.5,
            length=length, bus=music)

cue("bloom", .76, -14, .60, -.18)
cue("flip", 1.89, -17, .85)
cue("swish", 2.34, -8, 1.36)
cue("data", 2.64, -17, .75, -.17)
for i, at in enumerate([3, 3.48, 3.8]):
    cue("click", at, -11, 1+i*.13, -.27+i*.27)
cue("thump", 4.67, -12, 1.16, length=.57)
for i, at in enumerate([4.78, 4.97, 5.2, 5.38, 5.6]):
    cue("flip", at, -12, .7+i*.075, .28*(-1)**i)
cue("lift", 5.18, -13, 1.03)
cue("swish", 6.32, -8, 1.3)
cue("bloom", 7.05, -14, .30, .18)
cue("swish", 8.49, -7, 1.34)
cue("flip", 9.98, -11, .59)
cue("type", 10.15, -11, .83)
cue("type", 12.47, -11, 1.12, length=.57)
cue("click", 13.11, -6)
cue("swish", 13.86, -8, 1.22)
cue("data", 14.03, -16, 1.4, .24)
cue("flip", 14.98, -12, .54)
for i, at in enumerate([15.16, 15.52, 15.84, 16.16]):
    cue("step", at, -10, [.836, .994, 1.252, 1.672][i], -.24+i*.16)
    cue("click", at, -16, 1.52)
cue("data", 16.77, -15, .97, -.25)
cue("data", 17.11, -17, 1.04, .32)
cue("swish", 17.49, -7, 1.13)
cue("bloom", 17.76, -14, .30)
for i, frame in enumerate([453,460,470,477,483,490,502,510,514,520,526,535,
                           539,543,547,550,553,559,563,567,571,574,577,580,585]):
    cue("flip", frame/25, -13-(i%4), .53+.079*(i%6), .43*np.sin(i*.68))
cue("swish", 20.59, -11, 1.58)
cue("swish", 21.90, -10, 1.23)
cue("swish", 23.18, -9, 1.43)
cue("lift", 22.92, -15, 1.03)
cue("chord", 24.45, -14, .794)
for i, at in enumerate([25.13,25.56,26.11]):
    cue("step", at, -16, [.836,.994,1.252][i], .18*(i-1))
cue("flip", 28.12, -10, .74)
cue("swish", 28.02, -8, 1.33)
cue("bloom", 28.61, -12, .30)
cue("step", 28.62, -14, .836)

for frame, db, speed, pan in [
    (13,-16,1.16,-.12), (49,-15,.85,.18), (64,-12,1,-.29),
    (117,-11,.84,0), (124,-14,1.08,-.15), (133,-13,1.23,.16),
    (216,-11,.76,0), (251,-12,1.18,-.24), (267,-14,.87,0),
    (316,-13,1.22,.22), (329,-10,.73,.28), (375,-12,.93,-.29),
    (419,-13,1.2,0), (553,-13,1.06,.3), (586,-11,.84,0),
    (626,-14,1,-.2), (640,-14,1.21,.18), (703,-12,.83,0),
    (715,-10,1,0),
]:
    cue("snap",frame/25-.037/speed,db,speed,pan)

for frame, speed, pan in [
    (46,.71,.32), (95,.85,-.22), (163,.54,.06), (216,.77,0),
    (267,.68,-.22), (300,.96,.32), (316,.81,.22), (352,.6,-.36),
    (375,.73,-.35), (444,.63,.1), (514,.85,.15), (538,.56,-.32),
    (568,.78,-.2), (611,.49,.1), (708,.6,.25),
]:
    cue("air",frame/25-.151/speed,-13,speed,pan)

for i,frame in enumerate([443,470,502,526,553,585]):
    speed = [.91,1.16,1.03,1.27,1.09,.88][i]
    cue("shutter",frame/25-.061/speed,-13 if i in (0,5) else -16,speed,.18*(-1)**i)

cue("ripple",2.55,-17,1.38,-.12)
cue("ripple",13.91,-17,1.8,.14)
cue("ripple",16.81,-16,1.05,-.18)
cue("ripple",21.3,-18,1.22,.15)
for frame, speed, pan in [(357,.91,0),(379,1,-.28),(388,1.13,-.18),(396,1.26,-.1),
                          (404,1.41,.05),(650,1.04,.23),(719,1.3,-.36),(723,1.58,.36)]:
    cue("bubble",frame/25-.015/speed,-17,speed,pan)

music += .24*sosfilt(butter(1, 1600, "highpass", fs=rate, output="sos"),music,axis=0)
master = level(-1.7)*music + level(1.4)*effects
master *= np.interp(seconds, [0,.012,29.29,29.51],[0,1,1,0])[:,None]
peak = maximum_filter1d(abs(master).max(axis=1), 2401)
gain = gaussian_filter1d(np.minimum(1, .81/np.maximum(.001,peak[::48])), 5)
master *= np.interp(seconds,np.arange(len(gain))/1000,gain)[:,None]
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(rate),"-ac","2",
                "-i","pipe:0","-c:a","aac","-b:a","256k","-movie_timescale",str(rate),
                "soundtrack.m4a"],input=master.astype("<f4").tobytes(),check=True)
