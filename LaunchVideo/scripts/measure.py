#!/usr/bin/env python3
"""Decide motion-blur samples per frame from the sharp render: 1 for still frames, N when anything moves.

Usage: python3 scripts/measure.py <sharp.mp4> <out/samples.json> [N]
"""
import json
import subprocess
import sys

import numpy as np

src, out = sys.argv[1:3]
n_moving = int(sys.argv[3]) if len(sys.argv) > 3 else 8
W, H = 480, 270
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE)
frames = []
while True:
    b = p.stdout.read(W * H)
    if len(b) < W * H:
        break
    frames.append(np.frombuffer(b, np.uint8).astype(np.float32))
p.wait()
diff = [0.0] + [float(np.percentile(np.abs(frames[i] - frames[i - 1]), 99.7)) for i in range(1, len(frames))]
groups = []
for i in range(len(frames)):
    near = max(diff[i], diff[i + 1] if i + 1 < len(frames) else 0)
    groups.append(1 if near < 1.0 else n_moving)
json.dump({'groups': groups}, open(out, 'w'))
print(f'{len(groups)} frames, {sum(groups)} sub-frames, {groups.count(1)} still')
