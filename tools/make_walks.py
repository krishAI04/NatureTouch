"""Depth maps for the photos you walk through on each project page (src/lib/gardens.ts lists them).

Usage: python tools/make_walks.py slug/NN ...   -> site/public/walk/<slug>-<NN>.webp
Photos outside assets/projects work too (services/irrigation), for the fall on the services page.
Red is how near each spot is, blue is where leaves may sway. Kept lossless: a lossy map tears the edges of trees.
Needs tools/models/depth/model.onnx (Depth Anything V2 small).
"""
import os
import sys

import numpy as np
import onnxruntime as ort
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
o = ort.SessionOptions()
o.intra_op_num_threads = 4
S = ort.InferenceSession(os.path.join(ROOT, "tools/models/depth/model.onnx"), o, providers=["CPUExecutionProvider"])
os.makedirs(os.path.join(ROOT, "site/public/walk"), exist_ok=True)
for key in sys.argv[1:]:
    slug, n = key.split("/")
    src = [os.path.join(ROOT, "site/src/assets", d, f"{slug}/{n}.jpg") for d in ("projects", "")]
    im = Image.open(next(f for f in src if os.path.exists(f))).convert("RGB")
    H = 518
    W = round(H * im.width / im.height / 14) * 14
    a = np.asarray(im.resize((W, H), Image.BICUBIC), np.float32) / 255
    x = ((a - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype(np.float32)
    d = S.run(None, {S.get_inputs()[0].name: x})[0].squeeze()
    lo, hi = np.percentile(d, 1), np.percentile(d, 99.5)
    d = np.clip((d - lo) / (hi - lo), 0, 1)
    d = nd.grey_dilation(d, 3)  # edges belong to the nearer thing
    l = a.mean(2)
    busy = np.sqrt(np.maximum(nd.uniform_filter(l * l, 9) - nd.uniform_filter(l, 9) ** 2, 0))
    leaf = (a[..., 1] > a[..., 0] * 0.98) & (a[..., 1] > a[..., 2] * 1.08)
    leaf = nd.gaussian_filter((leaf & (busy > 0.07)).astype(np.float32), 5) * np.linspace(1.25, 0.2, H)[:, None]
    out = np.dstack([d, d * 0, np.clip(leaf, 0, 1) * 0.8])
    p = os.path.join(ROOT, f"site/public/walk/{slug}-{n}.webp")
    Image.fromarray((np.round(out * 255 / 2) * 2).clip(0, 255).astype(np.uint8)).save(p, lossless=True, method=5)
    print(key, W, H, os.path.getsize(p) // 1024, "KB", flush=True)
