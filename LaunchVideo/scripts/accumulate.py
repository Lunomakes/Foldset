#!/usr/bin/env python3
"""Temporal motion blur by accumulation (adapted from github.com/Leonxlnx/claude-launchvideo, MIT).

Averages each output frame's sub-frames in floating point, adds a 1-LSB triangular dither and quantizes once.
Usage: python3 scripts/accumulate.py <sub.mp4> <samples.json> <out.mp4>
"""
import json
import subprocess
import sys

import numpy as np

W, H = 1920, 1080
FRAME = W * H * 3
src, groups_path, out = sys.argv[1:4]
groups = json.load(open(groups_path))['groups']

dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(
    [
        'ffmpeg', '-v', 'error', '-y',
        '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
        '-movflags', '+faststart', out,
    ],
    stdin=subprocess.PIPE,
)
buf = bytearray(FRAME * 2)
view = memoryview(buf)


def read_frame():
    got = 0
    while got < len(buf):
        n = dec.stdout.readinto(view[got:])
        if not n:
            raise SystemExit(f'sub-frame stream ended early ({got} of {len(buf)} bytes)')
        got += n
    return np.frombuffer(buf, dtype='<u2')


rng = np.random.default_rng(7)
DITHER = [((rng.random(FRAME, dtype=np.float32) + rng.random(FRAME, dtype=np.float32)) - 1.0) * 257.0 for _ in range(6)]
acc = np.zeros(FRAME, dtype=np.float32)
for i, n in enumerate(groups):
    acc[:] = 0
    for _ in range(n):
        acc += read_frame()
    acc /= n
    if n > 1:
        acc += DITHER[i % len(DITHER)]
    enc.stdin.write(np.clip(acc + 0.5, 0, 65535).astype('<u2').tobytes())
    if i % 150 == 0:
        print(f'  accumulated {i}/{len(groups)} frames', flush=True)
extra = dec.stdout.read(1)
enc.stdin.close()
enc.wait()
dec.wait()
if extra:
    raise SystemExit('sub-frame stream has more frames than samples.json expects')
print(f'wrote {out}: {len(groups)} frames from {sum(groups)} sub-frames')
