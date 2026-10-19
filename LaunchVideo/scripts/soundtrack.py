#!/usr/bin/env python3
"""
Foldset launch film: soundtrack and sound design, synthesized from oscillators and noise.

Reads out/cues.json (exported from the same timeline the picture uses) and writes
public/audio/soundtrack.wav (48 kHz stereo). Deterministic (seeded).

The DSP helpers, instruments, limiter and mix chain are adapted from
github.com/Leonxlnx/claude-launchvideo (MIT License, Copyright (c) 2026 Leonxlnx).
The arrangement and every cue are Foldset's own.
"""
import json
import os
import sys

import numpy as np
from scipy import signal

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUES = json.load(open(os.path.join(ROOT, 'out', 'cues.json')))
FPS = CUES['fps']
DUR = CUES["total"] / FPS + 1.2
N = int(DUR * SR)
BPM = CUES['bpm']
BEAT = 60.0 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(7)


def fr(frame):
    """frame → seconds"""
    return frame / FPS


def bar(n, beat=0.0):
    """1-indexed bar, beat offset → seconds"""
    return (n - 1) * BAR + beat * BEAT


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------------------------------
# buffers
# ---------------------------------------------------------------------------------------
def buf():
    return np.zeros((N, 2), dtype=np.float64)


def place(dst, x, t, gain=1.0, pan=0.0):
    """Add mono or stereo signal x into dst at time t (seconds) with constant-power pan."""
    i = int(round(t * SR))
    if i >= N:
        return
    if x.ndim == 1:
        a = (pan + 1) * np.pi / 4
        x = np.stack([x * np.cos(a), x * np.sin(a)], axis=1)
    x = x.copy()
    nf = min(len(x), int(0.006 * SR))
    w = np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
    x[-nf:] *= w[:, None]
    if i < 0:
        x = x[-i:]
        i = 0
    n = min(len(x), N - i)
    dst[i:i + n] += x[:n] * gain


def tt(d):
    return np.arange(int(d * SR)) / SR


# ---------------------------------------------------------------------------------------
# DSP helpers
# ---------------------------------------------------------------------------------------
def sos_lp(f, order=2):
    return signal.butter(order, min(f, SR * 0.45), 'low', fs=SR, output='sos')


def sos_hp(f, order=2):
    return signal.butter(order, max(f, 10), 'high', fs=SR, output='sos')


def sos_bp(lo, hi, order=2):
    return signal.butter(order, [max(lo, 10), min(hi, SR * 0.45)], 'band', fs=SR, output='sos')


def filt(x, sos):
    return signal.sosfilt(sos, x, axis=0)


def sweep_filter(x, cutoffs, kind='low', q_order=2, block=256):
    """Time-varying filter: cutoffs is an array (per sample) of cutoff Hz. Processed in blocks."""
    y = np.zeros_like(x)
    zi = None
    for s in range(0, len(x), block):
        c = float(np.mean(cutoffs[s:s + block]))
        if kind == 'low':
            sos = sos_lp(c, q_order)
        elif kind == 'high':
            sos = sos_hp(c, q_order)
        else:
            sos = sos_bp(c / 1.35, c * 1.35, q_order)
        if zi is None:
            zi = np.zeros((sos.shape[0], 2) + x.shape[1:])
        seg, zi = signal.sosfilt(sos, x[s:s + block], axis=0, zi=zi)
        y[s:s + block] = seg
    return y


def noise(d):
    return rng.standard_normal(int(d * SR))


def expdec(d, tau):
    return np.exp(-tt(d) / tau)


def adsr(d, a=0.005, dcy=0.1, s=0.7, r=0.2):
    n = int(d * SR)
    env = np.ones(n) * s
    na, nd, nr = int(a * SR), int(dcy * SR), int(r * SR)
    na = max(1, min(na, n))
    env[:na] = np.linspace(0, 1, na)
    if na + nd < n:
        env[na:na + nd] = np.linspace(1, s, nd)
    if nr > 0 and nr < n:
        env[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return env


def saw_blep(freq, d, phase0=0.0):
    """PolyBLEP band-limited saw with (optionally) time-varying frequency array."""
    n = int(d * SR)
    f = np.full(n, freq) if np.isscalar(freq) else freq[:n]
    dt = f / SR
    ph = (phase0 + np.cumsum(dt)) % 1.0
    y = 2 * ph - 1
    # polyBLEP
    m1 = ph < dt
    t1 = ph[m1] / dt[m1]
    y[m1] -= t1 + t1 - t1 * t1 - 1
    m2 = ph > 1 - dt
    t2 = (ph[m2] - 1) / dt[m2]
    y[m2] -= t2 * t2 + t2 + t2 + 1
    return y


def sine(freq, d, phase0=0.0):
    n = int(d * SR)
    f = np.full(n, freq) if np.isscalar(freq) else freq[:n]
    return np.sin(2 * np.pi * (phase0 + np.cumsum(f) / SR))


def sat(x, drive=1.5):
    return np.tanh(x * drive) / np.tanh(drive)


def make_ir(rt60=2.4, pre=0.02, lp=6500, width=1.0, seed=3):
    r = np.random.default_rng(seed)
    d = rt60 * 1.2
    n = int(d * SR)
    t = np.arange(n) / SR
    env = np.exp(-6.9 * t / rt60)
    ir = np.stack([r.standard_normal(n), r.standard_normal(n)], axis=1) * env[:, None]
    # darken the tail over time (air absorption)
    ir = filt(ir, sos_lp(lp, 1))
    mid = ir.mean(axis=1, keepdims=True)
    ir = mid + (ir - mid) * width
    ir = np.concatenate([np.zeros((int(pre * SR), 2)), ir])
    return ir / np.sqrt(np.sum(ir ** 2))


IR_HALL = make_ir(2.8, 0.025, 5500, 1.0, 3)
IR_ROOM = make_ir(0.7, 0.008, 7000, 0.8, 5)


def reverb(x, ir):
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    y = np.stack([signal.fftconvolve(x[:, 0], ir[:, 0])[:len(x)], signal.fftconvolve(x[:, 1], ir[:, 1])[:len(x)]], axis=1)
    return y


def pingpong(x, delay_s, fb=0.35, mix=0.3, lp=4000):
    d = int(delay_s * SR)
    y = np.zeros_like(x)
    tap = x.copy()
    for k in range(1, 7):
        tap = filt(tap, sos_lp(lp, 1)) * fb
        sh = d * k
        if sh >= len(x):
            break
        side = 0 if k % 2 else 1
        y[sh:, side] += tap[:len(x) - sh, side] + tap[:len(x) - sh, 1 - side] * 0.3
    return x + y * mix / fb


# ---------------------------------------------------------------------------------------
# instruments
# ---------------------------------------------------------------------------------------
def kick(d=0.9, hard=1.0):
    t = tt(d)
    f = mtof(32) + 110 * np.exp(-t / 0.035) + 40 * np.exp(-t / 0.006)  # settles on Ab1: in key with every bass root
    body = sine(f, d) * np.exp(-t / (0.26 * hard + 0.05))
    click = filt(noise(d), sos_hp(2500)) * np.exp(-t / 0.0025) * 0.35
    return sat(body * 1.1 + click, 1.8) * 0.9


def sub_boom(d=2.5, f0=52, f1=36, glide=0.4):
    t = tt(d)
    f = f1 + (f0 - f1) * np.exp(-t / glide)
    x = sine(f, d) * np.exp(-t / 0.9)
    x += sine(f * 2, d) * np.exp(-t / 0.25) * 0.25
    x = sat(x, 1.4)
    thump = filt(noise(d), sos_lp(180, 2)) * np.exp(-t / 0.05) * 0.6
    return x * 0.9 + thump


def clap(d=0.45):
    t = tt(d)
    n = filt(noise(d), sos_bp(900, 5200, 2))
    env = np.zeros_like(t)
    for k, off in enumerate([0, 0.009, 0.019, 0.028]):
        env += (t >= off) * np.exp(-np.maximum(t - off, 0) / (0.006 if k < 3 else 0.11))
    return n * env * 0.8


def hat(d=0.12, tau=0.018, bright=7500):
    t = tt(d)
    x = filt(noise(d), sos_hp(bright, 2))
    # a bit of metallic ring
    ring = sum(np.sin(2 * np.pi * f * t) for f in (8100, 10900, 13300)) * 0.08
    return (x + ring) * np.exp(-t / tau) * 0.5


def tick(freq=3200, d=0.05, tau=0.006, body=0.6):
    t = tt(d)
    x = np.sin(2 * np.pi * freq * t) * np.exp(-t / tau) * body
    x += filt(noise(d), sos_hp(5000)) * np.exp(-t / 0.0015) * 0.5
    return x


def tock(freq=1100, d=0.12, tau=0.03, low=0.4):
    """Wooden landing sound: resonant band + little low thump."""
    t = tt(d)
    n = noise(d) * np.exp(-t / 0.004)
    res = filt(n, sos_bp(freq * 0.85, freq * 1.18, 2)) * 6
    res *= np.exp(-t / tau)
    th = np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.025) * low
    return res + th


def key_click(seed):
    r = np.random.default_rng(seed)
    d = 0.05
    t = tt(d)
    f = 2400 + r.random() * 2200
    x = filt(noise(d), sos_bp(f * 0.7, f * 1.3, 2)) * np.exp(-t / (0.004 + r.random() * 0.004))
    x += np.sin(2 * np.pi * (180 + r.random() * 60) * t) * np.exp(-t / 0.012) * 0.25
    return x * (0.55 + r.random() * 0.35)


def ui_click(d=0.25):
    t = tt(d)
    c = filt(noise(d), sos_hp(3000)) * np.exp(-t / 0.0012)
    ping = np.sin(2 * np.pi * 1850 * t) * np.exp(-t / 0.03) * 0.35
    low = np.sin(2 * np.pi * (95 + 40 * np.exp(-t / 0.01)) * t) * np.exp(-t / 0.05) * 0.8
    return c * 0.8 + ping + low


def snap(d=0.6, weight=1.0, root=51.91):
    """Logo-lock snap: tight click + body + short tail, tuned to the chord root under it."""
    t = tt(d)
    c = filt(noise(d), sos_bp(1800, 9000, 2)) * np.exp(-t / 0.003) * 1.2
    body = sine(4 * root * (1 + 0.8 * np.exp(-t / 0.008)), d) * np.exp(-t / 0.045) * 0.7
    low = sine(root * (1 + 0.5 * np.exp(-t / 0.02)), d) * np.exp(-t / 0.16) * weight
    return sat(c + body + low, 1.3)


def fm_bell(midi, d=3.0, idx=2.2, ratio=3.5, tau=1.2):
    d = max(d, 5 * tau)
    t = tt(d)
    fc = mtof(midi)
    mod = np.sin(2 * np.pi * fc * ratio * t) * idx * np.exp(-t / 0.35)
    x = np.sin(2 * np.pi * fc * t + mod) * np.exp(-t / tau)
    x += np.sin(2 * np.pi * fc * 2.0 * t) * np.exp(-t / (tau * 0.35)) * 0.15
    att = np.minimum(1, t / 0.003)
    return x * att


def whoosh(d=0.8, f0=180, f1=1400, f2=300, peak=0.55, width=1.0, air=0.12):
    """Camera-move whoosh: brown+pink-ish noise through a moving band; peak = max camera velocity."""
    n = int(d * SR)
    t = np.arange(n) / SR
    u = t / d
    cut = np.where(u < peak, f0 * (f1 / f0) ** (u / peak), f1 * (f2 / f1) ** ((u - peak) / (1 - peak)))
    def colored():
        w = noise(d)
        brown = np.cumsum(w)
        brown = filt(brown, sos_hp(30, 2))
        brown /= np.max(np.abs(brown)) + 1e-9
        return brown * 0.7 + filt(w, sos_lp(4000, 1)) * 0.3
    x = np.stack([colored(), colored()], axis=1)
    y = sweep_filter(x, cut, 'band') * 2.2
    a = filt(np.stack([noise(d), noise(d)], axis=1), sos_hp(4000, 2)) * air
    env = np.where(u < peak, (u / peak) ** 2, np.exp(-(u - peak) * d / 0.18))
    y = (y + a) * env[:, None]
    pan = np.linspace(-0.6 * width, 0.6 * width, n)
    ang = (pan + 1) * np.pi / 4
    y[:, 0] *= np.cos(ang) * 1.4
    y[:, 1] *= np.sin(ang) * 1.4
    return y


def blip(f0=587.33, up=True, d=0.12):
    """Word-reveal blip: a short sine with an upward (or downward) glide and one slap echo."""
    t = tt(d)
    if up:
        f = f0 * 1.5 ** (1 - np.exp(-t / 0.01))
    else:
        f = f0 * 0.53 ** (1 - np.exp(-t / 0.012))
    x = sine(f, d) + sine(2 * f, d) * 0.1
    x *= np.minimum(1, t / 0.001) * np.exp(-t / 0.012)
    out = np.zeros(int((d + 0.06) * SR))
    out[: len(x)] += x
    e = int(0.055 * SR)
    out[e: e + len(x)] += x * 0.35
    return out


def riser(d=2.0, f0=250, f1=7000, tone=True, midi=56):
    n = int(d * SR)
    t = np.arange(n) / SR
    u = t / d
    cut = f0 * (f1 / f0) ** (u ** 1.3)
    x = np.stack([noise(d), noise(d)], axis=1)
    y = sweep_filter(x, cut, 'band') * (u ** 2.2)[:, None] * 0.9
    if tone:
        f = mtof(midi) * 2 ** (u ** 2 * 1.0)
        s = (saw_blep(f, d) * 0.5 + saw_blep(f * 1.005, d) * 0.5)
        s = sweep_filter(s, 400 + 5000 * u ** 2, 'low') * (u ** 2.5) * 0.35
        y += np.stack([s, s], axis=1)
    return y


def reverse_suck(d=0.5):
    x = whoosh(d, 6000, 900, 200, peak=0.85)
    return x


def supersaw_note(midi, d, voices=5, detune=0.10, cutoff=1800, a=0.25, r=0.8, bright_env=None):
    tot = np.zeros((int(d * SR), 2))
    for v in range(voices):
        off = (v - (voices - 1) / 2) / ((voices - 1) / 2 + 1e-9) * detune
        f = mtof(midi + off)
        s = saw_blep(f, d, phase0=rng.random())
        pan = (v / (voices - 1) - 0.5) * 1.4
        ang = (pan + 1) * np.pi / 4
        tot[:, 0] += s * np.cos(ang)
        tot[:, 1] += s * np.sin(ang)
    tot /= voices
    if bright_env is not None:
        tot = sweep_filter(tot, bright_env[:len(tot)], 'low')
    else:
        tot = filt(tot, sos_lp(cutoff, 2))
    env = adsr(d, a, 0.3, 0.85, r)
    return tot * env[:, None]


def pluck(midi, d=0.5, cutoff0=5200, cutoff1=500, tau_f=0.09, tau_a=0.22):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = mtof(midi)
    s = saw_blep(f, d) * 0.6 + np.sign(np.sin(2 * np.pi * f * 1.0 * t + 0.3)) * 0.18 + sine(f * 2, d) * 0.1
    cut = cutoff1 + (cutoff0 - cutoff1) * np.exp(-t / tau_f)
    y = sweep_filter(s, cut, 'low', 2, 128)
    return y * np.exp(-t / tau_a) * np.minimum(1, t / 0.002)


def bass_note(midi, d, drive=1.3):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = mtof(midi)
    x = sine(f, d) + sine(f * 2, d) * 0.22 + saw_blep(f, d) * 0.06
    x = filt(x, sos_lp(900, 2))
    x = sat(x, drive) * adsr(d, 0.006, 0.12, 0.8, 0.08)
    return x

# ---------------------------------------------------------------------------------------
# mix
# ---------------------------------------------------------------------------------------
def sidechain(kicks, depth=0.55, tau=0.14):
    g = np.ones(N)
    t = np.arange(N) / SR
    for (kt, kg) in kicks:
        i = int(kt * SR)
        seg = t[i:i + int(0.6 * SR)] - kt
        g[i:i + len(seg)] = np.minimum(g[i:i + len(seg)], 1 - depth * kg * np.exp(-seg / tau))
    return g[:, None]


def limiter(x, ceiling=0.89, look=0.004, release=0.08):
    # true-peak aware: detect on a 4x oversampled copy so inter-sample overs are caught too
    up = signal.resample_poly(x, 4, 1, axis=0)
    a4 = np.max(np.abs(up), axis=1)
    a = a4[: (len(a4) // 4) * 4].reshape(-1, 4).max(axis=1)
    a = np.pad(a, (0, max(0, len(x) - len(a))))[: len(x)]
    la = int(look * SR)
    peak = np.maximum.reduce([np.roll(a, -k) for k in range(0, la, 8)])
    gain = np.minimum(1.0, ceiling / np.maximum(peak, 1e-9))
    win = np.hanning(max(3, la))
    win /= win.sum()
    gain = np.minimum(gain, np.convolve(gain, win, mode='same'))
    rel = np.exp(-1 / (release * SR))
    out = np.empty_like(gain)
    g = 1.0
    for i in range(len(gain)):
        g = gain[i] if gain[i] < g else gain[i] + (g - gain[i]) * rel
        out[i] = g
    return x * out[:, None]


def envelope(points):
    """Piecewise-linear gain automation from (time, gain) points, smoothed."""
    t = np.arange(N) / SR
    ts, gs = zip(*points)
    g = np.interp(t, ts, gs)
    return filt(g, sos_lp(4, 1))[:, None]



# ---------------------------------------------------------------------------------------
# harmony: Ab major, 120 BPM, one chord per bar
# ---------------------------------------------------------------------------------------
CH = {
    'Db': dict(pad=[49, 53, 56, 60, 63], bass=37, arp=[65, 68, 72, 75]),
    'Ab/C': dict(pad=[48, 51, 56, 60, 63], bass=36, arp=[63, 68, 72, 75]),
    'Fm9': dict(pad=[53, 56, 60, 63, 67], bass=41, arp=[65, 72, 75, 79]),
    'Eb': dict(pad=[51, 55, 58, 63, 65], bass=39, arp=[63, 67, 70, 75]),
    'Ebsus': dict(pad=[51, 56, 58, 63, 68], bass=39, arp=[63, 68, 70, 75]),
    'Ab': dict(pad=[44, 51, 56, 60, 63, 70], bass=32, arp=[68, 72, 75, 80]),
    'Fm': dict(pad=[41, 48, 53, 56, 60], bass=29, arp=[65, 68, 72, 77]),
    'Gb': dict(pad=[42, 49, 54, 58, 65], bass=30, arp=[66, 70, 73, 78]),
}
PROG = {
    1: 'Fm', 2: 'Fm', 3: 'Gb',            # another pile of folders
    4: 'Db', 5: 'Ab/C',                   # the mark
    6: 'Fm9', 7: 'Eb',                    # the app
    8: 'Db', 9: 'Ab/C',                   # created
    10: 'Fm9', 11: 'Eb', 12: 'Db', 13: 'Eb',  # four features
    14: 'Ebsus',                          # the quilt pulls back
    15: 'Ab', 16: 'Ab', 17: 'Ab',         # the line, the lockup
}
C = CUES
T = lambda f: f / FPS  # frame -> seconds


def place_at_peak(dst, x, peak_frac, t_peak, gain=1.0, pan=0.0):
    """Place a swell so that its apex (at peak_frac of its length) lands on t_peak."""
    place(dst, x, t_peak - peak_frac * len(x) / SR, gain, pan)


def build_music():
    drums, bass, pad, arp, bells = buf(), buf(), buf(), buf(), buf()
    kicks = []

    # pad
    for b in range(1, 16):
        name = PROG[b]
        start = bar(b)
        d = BAR + 0.9
        if b <= 3:
            level, cut = 0.22 * (0.55 + 0.25 * (b - 1)), 700 + 250 * b
            if b == 3:
                d, cut = BAR - 0.25, 900
        elif b in (6, 7):
            level, cut = 0.26, 1100
        elif b in (8, 9):
            level, cut = 0.34, 3200
        elif b == 14:
            level, cut = 0.36, 2600
        elif b == 15:
            level, cut, d = 0.42, 2600, 2 * BAR + 2.2
        else:
            level, cut = 0.30, 2200
        if b in (7, 14):
            d = BAR + 0.08
        notes = CH[name]['pad']
        for m in notes:
            x = supersaw_note(m, d, voices=5, detune=0.11, cutoff=cut, a=0.12 if b != 4 else 0.02, r=1.5 if b == 15 else (0.3 if b in (7, 14) else 0.9))
            place(pad, x, start, gain=level / len(notes) * 2.2)
    pad = filt(pad, sos_hp(170, 2))

    # intro drone that swells under the pile and stops dead on the slam
    d = T(C['slam'])
    t = tt(d)
    drone = sine(mtof(32), d) * 0.5 + sine(mtof(39), d) * 0.3 + saw_blep(mtof(44), d) * 0.05
    drone = filt(drone, sos_lp(500, 2)) * np.minimum(1, t / 1.6) * (0.5 + 0.5 * (t / d) ** 2)
    drone[-int(0.06 * SR):] *= np.linspace(1, 0, int(0.06 * SR))
    place(pad, drone, 0.0, gain=0.16)

    def K(t, g=1.0, hard=1.0):
        place(drums, kick(0.9, hard), t, g)
        kicks.append((t, g))

    for b in range(3, 16):
        s = bar(b)
        if b == 3:
            K(s, 0.9, 1.1)  # the slam
        elif b in (4, 5):
            K(s, 1.0)
            K(s + 1.75 * BEAT, 0.55)
            K(s + 2 * BEAT, 0.85)
            place(drums, clap(), s + 2 * BEAT, 0.42)
            for k in range(8):
                place(drums, hat(0.08, 0.012), s + k * BEAT / 2, 0.10 if k % 2 else 0.05, pan=0.25)
        elif b in (6, 7):
            K(s, 0.55, 0.8)
            if b == 7:
                K(s + 2 * BEAT, 0.45, 0.8)
            for k in range(0, 16, 2):
                place(drums, hat(0.05, 0.008, 9000), s + k * BEAT / 4, 0.03, pan=-0.2 + 0.4 * ((k // 2) % 2))
        elif b in (8, 9):
            for q in range(4):
                K(s + q * BEAT, 1.0 if q == 0 else 0.85)
                place(drums, hat(0.25, 0.07, 6500), s + q * BEAT + BEAT / 2, 0.16, pan=0.2)
            place(drums, clap(), s + BEAT, 0.40)
            place(drums, clap(), s + 3 * BEAT, 0.44)
            for k in range(16):
                if k % 2:
                    place(drums, hat(0.05, 0.01, 9500), s + k * BEAT / 4, 0.06, pan=-0.3)
        elif b in (10, 11, 12, 13):
            K(s, 0.9)
            K(s + 2.5 * BEAT, 0.6)
            place(drums, clap(), s + 2 * BEAT, 0.34)
            for k in range(8):
                place(drums, hat(0.12, 0.03, 7000), s + k * BEAT / 2, 0.05, pan=0.15)
        elif b == 14:
            for k in range(8):
                place(drums, tick(3000 if k % 2 == 0 else 2300, 0.05, 0.005, 0.5), s + k * BEAT / 2, 0.10)
        elif b == 15:
            K(s + BEAT, 1.0, 1.1)  # lands with the full stop

    def bnote(m, d, drive=1.3, h2=0.22):
        f = mtof(m)
        x = sine(f, d) + sine(f * 2, d) * h2 + saw_blep(f, d) * 0.06
        x = filt(x, sos_lp(900, 2))
        return sat(x, drive) * adsr(d, 0.006, 0.12, 0.8, 0.08)

    for b in range(4, 16):
        m = CH[PROG[b]]['bass']
        s = bar(b)
        if b in (8, 9):
            for k in range(8):
                place(bass, bnote(m + (12 if k in (3, 7) else 0), BEAT / 2 * 0.95, 1.3, 0.35), s + k * BEAT / 2, 0.40)
        elif b in (6, 7, 14):
            place(bass, bnote(m, BAR * 0.98, 1.1), s, 0.22)
        elif b == 15:
            x = bnote(CH['Ab']['bass'], BAR * 1.8, 1.2)
            x *= np.concatenate([np.ones(len(x) - int(0.5 * SR)), np.linspace(1, 0, int(0.5 * SR))])
            place(bass, x, s + BEAT + 0.02, 0.34)
        else:
            place(bass, bnote(m, BEAT * 1.5), s, 0.36)
            place(bass, bnote(m, BEAT * 0.45), s + 1.75 * BEAT, 0.26)
            place(bass, bnote(m, BEAT * 1.9), s + 2 * BEAT, 0.34)

    pattern = [0, 2, 1, 3, 2, 1, 3, 2, 0, 2, 1, 3, 2, 3, 1, 2]
    for b in range(4, 15):
        notes = CH[PROG[b]]['arp']
        s = bar(b)
        if b in (6, 7):
            gain, step = 0.05, 2
        elif b in (8, 9):
            gain, step = 0.13, 1
        elif b == 14:
            gain, step = 0.09, 1
        else:
            gain, step = 0.07, 2
        for k in range(0, 16, step):
            m = notes[pattern[k]] + (12 if (b in (8, 9) and k in (6, 14)) else 0)
            place(arp, pluck(m, 0.45, 4200 if b in (8, 9) else 3000), s + k * BEAT / 4, gain * (1.0 if k % 4 == 0 else 0.75), pan=(-0.35 if k % 2 else 0.35))
    arp = pingpong(arp, BEAT * 0.75, fb=0.32, mix=0.28)

    # bells: the mark, the wordmark, the resolution on the full stop, the lockup
    for m, off, g in [(68, 0.0, 0.10), (75, 0.02, 0.07), (80, 0.04, 0.05)]:
        place(bells, fm_bell(m, 3.5, 1.8, 3.5, 1.4), T(C['pop']) + off, g)
    for m, off, g in [(72, 0.0, 0.07), (75, BEAT / 2, 0.06), (80, BEAT, 0.06)]:
        place(bells, fm_bell(m, 2.5, 1.6, 3.5, 1.0), T(C['wordmark']) + 0.05 + off, g, pan=0.2)
    for m, off, g in [(56, 0.0, 0.10), (68, 0.0, 0.10), (72, 0.03, 0.08), (75, 0.05, 0.07), (82, 0.08, 0.05)]:
        place(bells, fm_bell(m, 4.5, 2.0, 3.5, 1.8), T(C['hop'][1]) + off, g)
    for m, off, g in [(80, 0.0, 0.06), (84, BEAT / 2, 0.05)]:
        place(bells, fm_bell(m, 3.0, 1.4, 3.5, 1.1), T(C['lockup']) + off, g, pan=-0.15)
    # success chime when the result line appears
    for m, off, g in [(75, 0.0, 0.05), (80, 0.09, 0.05)]:
        place(bells, fm_bell(m, 2.0, 1.2, 3.5, 0.7), T(C['toast']) + off, g, pan=0.1)

    return dict(drums=drums, bass=bass, pad=pad, arp=arp, bells=bells, kicks=kicks)


TICK_HI, TICK_LO = mtof(92), mtof(87)  # Ab7 / Eb7: the clock tick-tock that opens and closes the film


def soft_drop(seed, pitch=1.0):
    """A folder landing on a desk: papery thump with a small resonant body."""
    r = np.random.default_rng(seed)
    d = 0.18
    t = tt(d)
    n = filt(noise(d), sos_bp(500 * pitch, 2600 * pitch, 2)) * np.exp(-t / 0.012)
    body = np.sin(2 * np.pi * (170 + 50 * r.random()) * pitch * t) * np.exp(-t / 0.03) * 0.5
    return (n * 0.8 + body) * (0.7 + 0.3 * r.random())


def build_sfx():
    fx = buf()
    fx_end = buf()

    # act 1: the dot, the clock, the pile
    place(fx, blip(mtof(80), True, 0.12), T(C['dotIn']), 0.22)
    for k, f in enumerate(C['beatTicks']):
        place(fx, tick(TICK_HI if k % 2 == 0 else TICK_LO, 0.06, 0.006, 0.7), T(f), 0.16)
    for i, r in enumerate(C['rain']):
        place(fx, soft_drop(i, 0.9 + 0.25 * ((i * 7) % 5) / 5), T(r['t']), 0.18 + 0.12 * i / len(C['rain']), pan=r['pan'] * 0.8)
    for k in range(2):
        place(fx, blip(mtof(75 + 5 * k), True, 0.12), T(C['line1'] + 5 * k), 0.12, pan=-0.1 + 0.2 * k)
    place(fx, snap(0.7, 1.4, mtof(29)), T(C['slam']), 0.55)
    place(fx, sub_boom(2.0, 50, 34, 0.3), T(C['slam']), 0.5)
    sk = reverse_suck(T(C['drop1'] - C['implode']))
    place(fx, sk, T(C['implode']), 0.35)

    # act 2: the mark
    place(fx, sub_boom(2.5), T(C['drop1']), 0.7)
    place(fx, whoosh(0.5, 120, 900, 200, 0.3, 0.6), T(C['drop1']), 0.35)
    place(fx, snap(0.6, 1.0, mtof(37)), T(C['pop']) + 0.03, 0.45)
    place(fx, whoosh(0.7, 300, 2400, 500, 0.4, 1.0, 0.18), T(C['wordmark']) - 0.15, 0.22, pan=0.3)
    for k, f in enumerate(C['desc']):
        place(fx, blip(mtof(77 + 3 * k), True, 0.12), T(f), 0.1)
    a, b2 = C['fly']
    w = whoosh(T(b2 - a) + 0.3, 200, 2200, 300, 0.55, 1.2)
    place_at_peak(fx, w, 0.55, T((a + b2) / 2), 0.4)

    # act 3: the app
    place(fx, ui_click(), T(C['select']), 0.5)
    for k, f in enumerate(C['rows']):
        place(fx, tick(2600 + 200 * k, 0.04, 0.004, 0.4), T(f), 0.08, pan=0.2)
    for k, f in enumerate(C['status']):
        place(fx, blip(mtof([68, 72, 75, 80, 84][k]), True, 0.12), T(f), 0.12, pan=0.3)
    a, b2 = C['whip']
    place_at_peak(fx, whoosh(0.6, 250, 2600, 400, 0.5, 0.8), 0.5, T((a + b2) / 2), 0.32)
    place(fx, ui_click(), T(C['add']), 0.4)
    for k, f in enumerate(C['keys']):
        place(fx, key_click(40 + k), T(f), 0.55)
    place(fx, blip(mtof(87), True, 0.12), T(C['resolve6']), 0.16)
    a, b2 = C['camToBar']
    place_at_peak(fx, whoosh(0.8, 200, 1600, 300, 0.5, -0.6), 0.5, T((a + b2) / 2), 0.25)
    place(fx, ui_click(), T(C['create']), 0.75)
    r = riser(T(C['drop2'] - C['create']) + 0.4, 300, 6000, True, 56)
    place(fx, r, T(C['create']) - 0.4, 0.28)

    # act 4: created
    place(fx, sub_boom(2.0), T(C['drop2']), 0.6)
    place(fx, reverse_suck(0.45)[::-1], T(C['drop2']), 0.25)
    for k, f in enumerate(C['landings']):
        place(fx, snap(0.5, 0.7, mtof([44, 48, 51, 56, 60, 63][k] - 24)), T(f), 0.32, pan=(-0.4, 0.0, 0.4)[k % 3])
        place(fx, soft_drop(100 + k, 0.8), T(f), 0.25)
    a, b2 = C['straighten']
    place_at_peak(fx, whoosh(1.0, 150, 1200, 250, 0.4, 0.5), 0.4, T(a + 8), 0.25)
    for k in range(2):
        place(fx, blip(mtof(80 + 4 * k), True, 0.12), T(C['head'] + 6 * k), 0.1)
    a, b2 = C['exit4']
    place_at_peak(fx, whoosh(0.6, 300, 2400, 400, 0.6, -1.0), 0.6, T(b2), 0.28)

    # act 5: features
    for k, f in enumerate(C['feats']):
        place(fx, blip(mtof(84), True, 0.12), T(f + 2), 0.10)
    for f in C['f1']:
        place(fx, ui_click(), T(f), 0.35)
        place(fx, blip(mtof(87), True, 0.12), T(f + 2), 0.09)
    for i, s in enumerate(C['f2']):
        place(fx, blip(mtof([75, 79, 75, 82, 84][i]), s['up'], 0.12), T(s['t']), 0.12, pan=0.3)
    f3 = C['f3']
    place(fx, ui_click(0.2), T(f3['open']), 0.3)
    for k in ('hover', 'sub', 'pick'):
        place(fx, tick(3400, 0.03, 0.003, 0.3), T(f3[k]), 0.10, pan=0.3)
    place(fx, ui_click(), T(f3['click']), 0.5)
    for k, f in enumerate(f3['kids']):
        place(fx, blip(mtof([68, 72, 75, 80, 84][k]), True, 0.12), T(f), 0.09, pan=0.35)
    f4 = C['f4']
    place(fx, ui_click(0.2), T(f4['menu']), 0.3)
    place(fx, ui_click(), T(f4['pick']), 0.5)
    for k, f in enumerate(f4['bins']):
        place(fx, tick(2400 + 250 * k, 0.04, 0.004, 0.4), T(f), 0.10, pan=-0.3)
    for k, f in enumerate(f4['chips']):
        place(fx, blip(mtof([80, 84, 87][k]), True, 0.12), T(f), 0.11, pan=0.35)

    # act 6: the quilt, the line, the full stop, the lockup
    a, b2 = C['pull']
    place_at_peak(fx, whoosh(1.8, 120, 900, 200, 0.35, 0.4, 0.2), 0.35, T(a + 14), 0.35)
    for ring in range(7):
        place(fx, tick(2200 + 180 * ring, 0.05, 0.005, 0.4), T(a + 2 + ring * 4 + 3), 0.05 + 0.01 * (6 - ring), pan=0.4 * ((-1) ** ring))
    for k in range(3):
        place(fx, blip(mtof(75 + 4 * k), True, 0.12), T(C['words'] + 5 * k), 0.08)
    h0, h1 = C['hop']
    place(fx, blip(mtof(87), True, 0.12), T(h0), 0.12)
    place(fx, snap(0.7, 1.2, mtof(44)), T(h1), 0.55)
    a, b2 = C['swap']
    place_at_peak(fx, whoosh(0.7, 300, 2000, 400, 0.5, 0.6), 0.5, T((a + b2) / 2), 0.25)
    place(fx, snap(0.5, 0.8, mtof(44)), T(C['lockup']), 0.35)
    for k in range(10):
        place(fx, key_click(200 + k), T(C['url'] + 5 + k * 1.6), 0.25, pan=0.1)
    # the clock closes the film; these sit after the fade so they ring clean
    for k, f in enumerate(C['ticks']):
        place(fx_end, tick(TICK_HI if k == 0 else TICK_LO, 0.08, 0.008, 0.7), T(f), 0.22)
        place(fx_end, tock(1100 if k == 0 else 820, 0.12, 0.03, 0.3), T(f), 0.08)
    return fx, fx_end


def main():
    os.makedirs(os.path.join(ROOT, 'public', 'audio'), exist_ok=True)
    m = build_music()
    fx, fx_end = build_sfx()
    t = np.arange(N) / SR
    end = CUES['total'] / FPS

    sc = sidechain(m['kicks'])
    music = m['drums'] * 0.8 + m['bass'] * sc * 0.55 + m['pad'] * (0.55 + 0.45 * sc) * 1.6 + m['arp'] * (0.7 + 0.3 * sc) * 1.7 + m['bells'] * 1.5
    send = filt(m['pad'] * 0.25 + m['arp'] * 0.35 + m['bells'] * 0.6 + m['drums'] * 0.06, sos_hp(250, 2))
    wet = reverb(send, IR_HALL)
    fxs = filt(fx, sos_hp(250, 2))
    fxwet = reverb(fxs * 0.18, IR_ROOM) + reverb(fxs * 0.08, IR_HALL)

    bus = envelope([
        (0, 1.0), (bar(6, 1), 1.0), (bar(6, 1.5), 0.8), (bar(8) - 0.02, 0.8), (bar(8), 1.0),
        (bar(10) - 0.1, 1.0), (bar(10), 0.75), (bar(14) - 0.1, 0.75), (bar(14), 0.9),
        (bar(15) - 0.3, 0.9), (bar(15, 1), 1.0), (DUR, 1.0),
    ])
    # near-silence before each drop
    suck = np.ones(N)
    for (a0, a1, depth) in [
        (T(C['implode']) + 0.35, T(C['drop1']), 0.95),
        (T(C['drop2']) - 0.2, T(C['drop2']), 0.85),
        (T(C['hop'][1]) - 0.2, T(C['hop'][1]), 0.85),
    ]:
        w = (t > a0) & (t < a1)
        ramp = np.clip((t - a0) / 0.04, 0, 1)
        suck = np.where(w, np.minimum(suck, 1 - depth * ramp), suck)
    suck = suck[:, None]

    fx_low = filt(fx, sos_lp(90, 2))
    fx = filt(fx - fx_low * 0.45, sos_hp(24, 2))
    mix = (music + wet * 0.6) * bus * suck + fx * 1.25 + fxwet
    mix = filt(mix, sos_hp(28, 2))
    mid = mix.mean(axis=1, keepdims=True)
    side = filt((mix[:, :1] - mix[:, 1:]) / 2, sos_hp(120, 2))
    mix = np.concatenate([mid + side, mid - side], axis=1)
    det = np.sqrt(filt(np.mean(mix ** 2, axis=1), sos_lp(1 / (2 * np.pi * 0.005), 1)).clip(1e-12))
    over = np.maximum(0, 20 * np.log10(det) + 14)
    gr_db = -over * 0.5
    att, rel = np.exp(-1 / (0.015 * SR)), np.exp(-1 / (0.12 * SR))
    g = np.empty_like(gr_db)
    cur = 0.0
    for i, x in enumerate(gr_db):
        cur = x + (cur - x) * (att if x < cur else rel)
        g[i] = cur
    mix *= (10 ** (g / 20))[:, None]
    mix = sat(mix * 0.9, 1.15)
    mix = mix + filt(mix, sos_hp(2500, 1)) * 0.25

    fade = np.clip((end - 0.03 - t) / 1.6, 0, 1) ** 2
    mix *= fade[:, None]
    mix += filt(fx_end, sos_hp(250, 2)) * 1.25 + reverb(filt(fx_end, sos_hp(250, 2)) * 0.18, IR_ROOM)

    import pyloudnorm as pyln
    meter = pyln.Meter(SR)
    body = mix[: int((end - 1.5) * SR)]
    for _ in range(3):
        lufs = meter.integrated_loudness(body)
        mix *= 10 ** ((-14.0 - lufs) / 20)
        mix = limiter(mix, ceiling=0.77)
        body = mix[: int((end - 1.5) * SR)]
    mix = mix[: int(end * SR)]
    mix[-480:] = 0

    import soundfile as sf
    out = os.path.join(ROOT, 'public', 'audio', 'soundtrack.wav')
    sf.write(out, mix.astype(np.float32), SR, subtype='PCM_24')
    print('wrote', os.path.relpath(out, ROOT), f'{len(mix) / SR:.2f}s', 'peak', float(np.max(np.abs(mix))), 'lufs', round(meter.integrated_loudness(mix[: int((end - 1.5) * SR)]), 2))


if __name__ == '__main__':
    main()
