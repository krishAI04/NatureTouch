"""Gives the home film (site/public/home/film/garden-*.mp4) its sound. The picture is copied, never compressed again.
  python tools/make_film_sound.py "<folder with pillars.mp4 and trees.mp4>" "<folder of soil footsteps, CC0 by Fantozzi>" "<soft wind .wav>" "<work folder>"
The film is made of two clips that have their own sound (stone laid, beams clicking in, leaves, birds); they run in it at normal speed,
pillars.mp4 from 7.3 s and trees.mp4 from 12.1 s. Only the start and the end needed more: a light breeze, steps on soil, the same birds."""
import sys, glob, subprocess, os, shutil
import numpy as np
CLIPS, STEPS, WIND, WORK = sys.argv[1:5]; R = 48000; LEN = 25.25; OUT = 'site/public/home/film/'
run = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True, capture_output=True).stdout
load = lambda f: np.frombuffer(run('-i', f, '-vn', '-ac', '2', '-ar', str(R), '-f', 'f32le', '-'), 'f4').reshape(-1, 2).astype(float)
mix = np.zeros((int(LEN * R), 2)); rng = np.random.default_rng(3)
def put(s, at, a=0., b=None, gain=0., i=.05, o=.05, pan=0., low=None):
    s = s[int(a * R):None if b is None else int(b * R)].copy(); n = len(s)
    if low: k = np.exp(-2 * np.pi * low / R); from_ = __import__('scipy.signal', fromlist=['lfilter']); s = from_.lfilter([1 - k], [1, -k], s, axis=0)
    t = np.arange(n) / R; s *= (np.sin(np.clip(np.minimum(t / i, (n / R - t) / o), 0, 1) * np.pi / 2) * 10 ** (gain / 20))[:, None]
    s *= [min(1, 1 - pan), min(1, 1 + pan)]; p = int(at * R); m = min(n, len(mix) - p); mix[p:p + m] += s[:m]
pillars, trees, wind = load(CLIPS + '/pillars.mp4'), load(CLIPS + '/trees.mp4'), load(WIND)
from scipy.signal import butter, sosfilt
wind = sosfilt(butter(4, 240, 'hp', fs=R, output='sos'), wind, axis=0); wind *= .02 / wind.std()  # air only, no rumble
put(wind, 0, 0, 9, gain=-8, i=.6, o=2.5); put(wind, 17.5, 1, 8.75, gain=-7, i=2.5, o=1.8)
put(pillars, 2.6, 6, 8, gain=2, i=.3, o=.5)                                     # one far bird over the bare land
steps = [load(f) for f in sorted(glob.glob(STEPS + '/*.flac'))]
for n, t in enumerate(np.arange(.15, 3.3, .29)): put(steps[n % len(steps)], t + rng.uniform(-.04, .04), gain=-13 - t * 3 + rng.uniform(-2, 2), pan=[-.25, .3, 0][n % 3], low=5200)
put(pillars, 7.3, 0, 5.95, i=.4, o=.25)                                         # stone, posts, beams
put(trees, 12.1 + .75, .75, 8, gain=4, i=.5, o=1.2)                                    # leaves, then birds
put(trees, 17.6, 5.5, 8, gain=6, i=1.6, o=.8); put(pillars, 19.4, 5.9, 8, gain=5, i=.8, o=.8); put(trees, 21.6, 5.4, 8, gain=9, i=1, o=1.2)
for n, t in enumerate(np.arange(18.7, 21.6, .33)): put(steps[(n + 2) % len(steps)], t + rng.uniform(-.05, .05), gain=-22 - (t - 18.7) * 2 + rng.uniform(-2, 2), low=2600)
wav = os.path.join(WORK, 'film-sound.wav'); raw = (mix / max(1, abs(mix).max())).astype('f4').tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-', '-af', 'acompressor=threshold=-20dB:ratio=3:attack=4:release=160,loudnorm=I=-18:TP=-2:LRA=14,aresample=48000', wav], input=raw, check=True)
for f in glob.glob(OUT + 'garden-*.mp4'):
    tmp = os.path.join(WORK, os.path.basename(f)); run('-i', f, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-t', str(LEN), '-movflags', '+faststart', tmp); shutil.copyfile(tmp, f)
