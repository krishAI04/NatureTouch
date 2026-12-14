"""Ken Burns films from stills: slow zoom/pan per photo, 1 s dissolves, muted, 1280x720 H.264 + poster.

Usage: python tools/make_films.py [slug ...]
Outputs: site/public/films/<slug>.mp4 and <slug>.jpg (poster = first frame of the first photo).
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "site", "src", "assets", "projects")
OUT = os.path.join(ROOT, "site", "public", "films")
os.makedirs(OUT, exist_ok=True)

FPS, SEC, FADE = 30, 5.0, 1.0
W, H = 1280, 720
# v2: films only from sharp sources (camera originals or the 14 Dec 2026 set), encoded at CRF 29 (checked crisp, about 5 MB) so they stay crisp.
# The old films cut from small WhatsApp photos were dropped; their pages simply show no film.
CRF = {}
QUALITY = "29"

FILMS = {
    "khanuj-khanna": [("khanuj-khanna", n) for n in ("01", "04", "05", "06", "08")],
    "godrej-greenvale-estate": [("godrej-greenvale-estate", n) for n in ("01", "04", "08", "09", "12")],
    "courtyard-farmhouse": [("courtyard-farmhouse", n) for n in ("01", "06", "11", "13", "19")],
    "avenue-gardens": [("avenue-gardens", n) for n in ("01", "07", "09", "11", "12")],
    "riverside-woods": [("riverside-woods", n) for n in ("01", "02", "05", "06", "08")],
}

# alternate the move so consecutive shots don't feel identical
MOVES = [
    "z='1.0+0.06*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'",                    # push in, for the whole shot
    "z='1.06':x='(iw-iw/zoom)*on/{n}':y='ih/2-(ih/zoom/2)'",                             # pan left→right
    "z='1.06-0.06*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'",                    # pull out, for the whole shot
    "z='1.06':x='(iw-iw/zoom)*(1-on/{n})':y='ih/2-(ih/zoom/2)'",                         # pan right→left
]
# every move runs the full length of its shot (the old push/pull stopped after 50 frames, which read as a pause),
# and each still is scaled 4x before zoompan so its whole-pixel steps are a quarter of an output pixel: no judder
SUPER = 4


def film(name, shots):
    frames = int(FPS * SEC)
    inputs, chains = [], []
    for i, (slug, n) in enumerate(shots):
        inputs += ["-loop", "1", "-framerate", str(FPS), "-t", str(SEC), "-i", os.path.join(SRC, slug, f"{n}.jpg")]  # same rate in and out: no dropped or doubled frames
        move = MOVES[i % len(MOVES)].format(n=frames)
        chains.append(
            f"[{i}]scale={W*SUPER}:{H*SUPER}:force_original_aspect_ratio=increase,crop={W*SUPER}:{H*SUPER},format=yuv444p,"  # full-res chroma: zoompan can move 1 px, not snap to even px (a stall every ~30 frames)
            f"zoompan={move}:d={frames}:s={W}x{H}:fps={FPS},trim=duration={SEC},setpts=PTS-STARTPTS,fps={FPS},setsar=1,format=yuv420p[s{i}]"
        )
    last, offset = "s0", SEC - FADE
    for i in range(1, len(shots)):
        out = f"x{i}"
        chains.append(f"[{last}][s{i}]xfade=transition=fade:duration={FADE}:offset={offset:.2f}[{out}]")
        last, offset = out, offset + SEC - FADE
    mp4 = os.path.join(OUT, f"{name}.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(chains),
                    "-map", f"[{last}]", "-an", "-c:v", "libx264", "-preset", "slow", "-tune", "film", "-crf", CRF.get(name, QUALITY),
                    "-movflags", "+faststart", "-pix_fmt", "yuv420p", mp4], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp4, "-frames:v", "1", "-q:v", "4",
                    os.path.join(OUT, f"{name}.jpg")], check=True)
    return os.path.getsize(mp4)


if __name__ == "__main__":
    wanted = sys.argv[1:] or list(FILMS)
    for name in wanted:
        print(f"{name}: {film(name, FILMS[name]) / 1e6:.2f} MB")
