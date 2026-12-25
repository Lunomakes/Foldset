#!/usr/bin/env python3
"""Foldset launch film: original score + UI sound design, 120 BPM, A-flat major, 15 bars (30 s).

Arc: intro (bars 1-2, clock ticks and a filtered pad), build (bars 3-4, four-on-the-floor, snare roll
accelerating beats -> 8ths -> 16ths -> 32nds, riser), drop on bar 5 (8.0 s, "创建文件夹"), groove A
(bars 5-8) with a lead motif, groove B (bars 9-12) with a new progression and counter-line, breakdown
with accelerating slams (bar 13), final drop on the logo (bar 14, 26.0 s), resolution and tail (bar 15).

Every UI sound is placed so its own measured peak lands on the cue the picture exported (out/cues.json).
Writes audio/score.wav (48 kHz stereo).
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *  # noqa: E402,F401,F403

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUES = json.load(open(os.path.join(ROOT, 'out', 'cues.json')))['cues']
END = 30.0


def put(dst, x, t, gain=1.0, pan=0.0):
    """Place x so that its peak sample lands exactly on t."""
    mono = x if x.ndim == 1 else x.mean(axis=1)
    pk = int(np.argmax(np.abs(mono[: int(0.25 * SR)]))) / SR
    place(dst, x, t - pk, gain, pan)


def at(b, beat=0.0):
    return bar(b, beat)


# ------------------------------------------------------------------ harmony
CH = {
    'Fm': dict(pad=[53, 56, 60, 63], bass=41, arp=[65, 68, 72, 77]),
    'Db': dict(pad=[49, 53, 56, 60], bass=37, arp=[65, 68, 72, 77]),
    'Ab/C': dict(pad=[48, 51, 56, 60], bass=36, arp=[63, 68, 72, 75]),
    'Fm9': dict(pad=[53, 56, 60, 67], bass=41, arp=[65, 72, 75, 79]),
    'Eb': dict(pad=[51, 55, 58, 63], bass=39, arp=[63, 67, 70, 75]),
    'Ebsus': dict(pad=[51, 56, 58, 63], bass=39, arp=[63, 68, 70, 75]),
    'Ab': dict(pad=[44, 51, 56, 60, 63], bass=32, arp=[68, 72, 75, 80]),
    'Gb': dict(pad=[42, 49, 54, 58], bass=30, arp=[66, 70, 73, 78]),
    'Bbm': dict(pad=[46, 53, 58, 61], bass=34, arp=[65, 70, 73, 77]),
}
PROG = {1: 'Fm', 2: 'Db', 3: 'Ab/C', 4: 'Ebsus',
        5: 'Db', 6: 'Ab/C', 7: 'Fm9', 8: 'Eb',
        9: 'Fm', 10: 'Db', 11: 'Bbm', 12: 'Eb',
        13: 'Gb', 14: 'Ab', 15: 'Ab'}
# lead motif, one eighth note per slot (None = rest); A for bars 5-8, B (answer) for bars 9-12
MOTIF_A = [[77, None, 75, 72, 75, None, 80, None], [75, None, 72, 68, 72, None, 75, 77],
           [72, None, 75, 77, 79, None, 77, 75], [75, None, None, 70, 72, 75, 79, None]]
MOTIF_B = [[80, None, 77, 75, 77, None, 72, None], [77, None, 75, 72, 68, None, 72, 75],
           [77, None, 73, 70, 73, None, 77, 80], [82, None, 79, 75, 79, None, 82, None]]


def build_music():
    drums, bass, pad, lead, bells = buf(), buf(), buf(), buf(), buf()
    kicks = []

    def K(t, g=1.0, hard=1.0):
        place(drums, kick(0.9, hard), t, g)
        kicks.append((t, g))

    # pad: filtered in the intro, opening up through the build, full from the drop
    for b in range(1, 16):
        name = PROG[b]
        d = BAR + 0.6
        cut = {1: 600, 2: 800, 3: 1100, 4: 1600}.get(b, 2600)
        lvl = {1: 0.16, 2: 0.2, 3: 0.24, 4: 0.28, 13: 0.22, 14: 0.42, 15: 0.3}.get(b, 0.32)
        if b == 4:
            d = BAR - 0.18  # gone before the drop: the suck
        if b == 13:
            d = BAR - 0.1
        if b == 14:
            d = 2 * BAR + 1.6
        if b == 15:
            continue
        for m in CH[name]['pad']:
            x = supersaw_note(m, d, voices=5, detune=0.11, cutoff=cut, a=0.08 if b in (5, 14) else 0.3, r=1.4 if b == 14 else 0.7)
            place(pad, x, at(b), gain=lvl / len(CH[name]['pad']) * 2.2)
    pad = filt(pad, sos_hp(160, 2))

    # drums
    for b in range(3, 16):
        s = at(b)
        if b == 3:
            for q in range(4):
                K(s + q * BEAT, 0.55, 0.8)
            for k in range(8):
                place(drums, hat(0.06, 0.01, 9000), s + k * BEAT / 2 + BEAT / 4 * 0, 0.05, pan=0.2)
        elif b == 4:
            for q in range(4):
                K(s + q * BEAT, 0.7, 0.9)
            # snare roll: beats -> 8ths -> 16ths -> 32nds, rising
            hits = [0, 0.5, 1.0, 1.25, 1.5, 1.75, 2.0, 2.125, 2.25, 2.375, 2.5, 2.625, 2.75, 2.875]
            hits += [3.0 + k * 0.0625 for k in range(12)]
            for i, h in enumerate(hits):
                place(drums, clap(0.25), s + h * BEAT, 0.12 + 0.3 * (i / len(hits)), pan=0.1 * ((-1) ** i))
        elif 5 <= b <= 12:
            for q in range(4):
                K(s + q * BEAT, 1.0 if q == 0 else 0.85)
            place(drums, clap(), s + BEAT, 0.42)
            place(drums, clap(), s + 3 * BEAT, 0.46)
            for k in range(8):
                place(drums, hat(0.14 if k % 2 else 0.06, 0.035 if k % 2 else 0.012, 7000), s + k * BEAT / 2, 0.13 if k % 2 else 0.06, pan=0.22)
            if b in (8, 12):  # fill into the next section
                for k in range(4):
                    place(drums, clap(0.2), s + 3 * BEAT + k * BEAT / 4, 0.18 + 0.05 * k)
        elif b == 13:
            pass  # breakdown: the slams carry it
        elif b == 14:
            K(s, 1.1, 1.2)
            K(s + 2 * BEAT, 0.7)
            place(drums, clap(), s + BEAT, 0.3)
            place(drums, clap(), s + 3 * BEAT, 0.3)
            for k in range(8):
                place(drums, hat(0.12, 0.03, 7000), s + k * BEAT / 2, 0.07, pan=0.2)
    # crash on the two drops
    for t0, g in [(at(5), 0.32), (at(14), 0.36)]:
        cr = filt(noise(2.4), sos_hp(4500, 2)) * expdec(2.4, 0.7)
        place(drums, np.stack([cr, np.roll(cr, 311)], axis=1), t0, g)

    # bass
    def bnote(m, d, drive=1.3):
        f = mtof(m)
        x = sine(f, d) + sine(f * 2, d) * 0.25 + saw_blep(f, d) * 0.07
        return sat(filt(x, sos_lp(900, 2)), drive) * adsr(d, 0.006, 0.12, 0.8, 0.07)

    for b in range(3, 15):
        m = CH[PROG[b]]['bass']
        s = at(b)
        if b in (3, 4):
            place(bass, bnote(m, BAR * 0.95, 1.1), s, 0.22 if b == 3 else 0.26)
        elif b == 13:
            place(bass, bnote(m, BAR * 0.9, 1.1), s, 0.2)
        elif b == 14:
            x = bnote(m, BAR * 1.9, 1.2)
            x[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))
            place(bass, x, s, 0.36)
        else:
            for k in range(8):
                oct = 12 if k in (3, 7) else 0
                place(bass, bnote(m + oct, BEAT / 2 * 0.92), s + k * BEAT / 2, 0.36 if k % 2 == 0 else 0.3)

    # lead motif (pluck + soft bell layer), and an arp in groove B
    for b in range(5, 13):
        motif = (MOTIF_A if b < 9 else MOTIF_B)[(b - 5) % 4]
        for k, m in enumerate(motif):
            if m is None:
                continue
            t0 = at(b) + k * BEAT / 2
            place(lead, pluck(m, 0.5, 4800, 700, 0.1, 0.26), t0, 0.16, pan=0.12)
            place(bells, fm_bell(m + 12, 1.0, 1.0, 3.5, 0.35), t0, 0.022, pan=-0.2)
        if b >= 9:
            notes = CH[PROG[b]]['arp']
            for k in range(16):
                place(lead, pluck(notes[k % 4] + 12, 0.25, 6000, 900, 0.05, 0.12), at(b) + k * BEAT / 4, 0.045, pan=(-0.4 if k % 2 else 0.4))
    lead = pingpong(lead, BEAT * 0.75, fb=0.3, mix=0.24)

    # intro motif hint on the build (bars 3-4), filtered
    for b in (3, 4):
        for k, m in enumerate(MOTIF_A[0 if b == 3 else 3]):
            if m is not None:
                place(lead, pluck(m, 0.4, 2200, 500, 0.08, 0.2), at(b) + k * BEAT / 2, 0.07, pan=-0.1)

    # riser into the drop, and into the logo
    place(pad, riser(3.6, 250, 7000, True, 56), at(5) - 3.6, 0.22)
    place(pad, riser(1.9, 400, 8000, False), at(14) - 1.9, 0.2)

    # the resolution on the logo: tonic bells
    for m, off, g in [(56, 0.0, 0.10), (68, 0.0, 0.10), (72, 0.03, 0.08), (75, 0.05, 0.07), (80, 0.08, 0.05)]:
        place(bells, fm_bell(m, 4.5, 2.0, 3.5, 1.8), at(14) + off, g)
    for m, off, g in [(80, 0.0, 0.05), (84, BEAT / 2, 0.045), (87, BEAT, 0.04)]:
        place(bells, fm_bell(m, 3.0, 1.4, 3.5, 1.1), 28.0 + off, g, pan=-0.15)
    return dict(drums=drums, bass=bass, pad=pad, lead=lead, bells=bells, kicks=kicks)


TICK_HI, TICK_LO = mtof(92), mtof(87)
PENTA = [68, 70, 72, 75, 77, 80, 82, 84]


def soft_drop(seed, pitch=1.0):
    r = np.random.default_rng(seed)
    d = 0.18
    t = tt(d)
    n = filt(noise(d), sos_bp(500 * pitch, 2600 * pitch, 2)) * np.exp(-t / 0.012)
    body = np.sin(2 * np.pi * (170 + 50 * r.random()) * pitch * t) * np.exp(-t / 0.03) * 0.5
    return (n * 0.8 + body) * (0.7 + 0.3 * r.random())


def build_sfx():
    fx = buf()
    slam_roots = [44, 46, 48, 51, 53, 56]
    for c in CUES:
        t, k = c['t'], c['k']
        if k == 'pop':
            put(fx, blip(mtof(80), True, 0.12), t, 0.22)
        elif k == 'tick':
            put(fx, tick(TICK_HI if c.get('hi') else TICK_LO, 0.05, 0.006, 0.6), t, 0.13)
        elif k == 'click':
            put(fx, ui_click(), t, 0.5)
        elif k == 'key':
            put(fx, key_click(10 + c['i']), t, 0.5, pan=0.15)
        elif k == 'enter':
            put(fx, ui_click(0.3), t, 0.6)
            put(fx, blip(mtof(84), True, 0.12), t + 0.02, 0.12)
        elif k == 'swish':
            place(fx, whoosh(0.35, 600, 3200, 900, 0.4, 0.6, 0.1), t - 0.12, 0.16)
        elif k == 'blip':
            put(fx, blip(mtof(PENTA[c['n'] % len(PENTA)]), not c.get('down'), 0.12), t, 0.12, pan=0.25)
        elif k == 'land':
            put(fx, snap(0.5, 0.7, mtof([44, 48, 51, 56, 60][c['n']] - 12)), t, 0.32, pan=(-0.5 + 0.25 * c['n']))
            put(fx, soft_drop(100 + c['n'], 0.8), t, 0.22)
        elif k == 'drop':
            put(fx, sub_boom(2.2), t, 0.6)
        elif k == 'odo':
            for i in range(14):
                put(fx, tick(2600 + 90 * i, 0.03, 0.003, 0.35), t + i * 0.055, 0.05)
        elif k == 'slam':
            i = c['i']
            put(fx, snap(0.6, 1.2, mtof(slam_roots[i] - 12)), t, 0.5)
            put(fx, kick(0.6, 1.1), t, 0.45)
            put(fx, fm_bell(slam_roots[i] + 24, 1.2, 1.4, 3.5, 0.4), t, 0.05)
        elif k == 'logo':
            put(fx, sub_boom(2.6), t, 0.7)
            put(fx, snap(0.7, 1.3, mtof(44)), t, 0.5)
        elif k == 'whoosh':
            place(fx, whoosh(0.7, 300, 2200, 400, 0.45, 0.8), t - 0.3, 0.24)
        elif k == 'morph':
            place(fx, whoosh(0.5, 220, 1800, 300, 0.5, 0.7, 0.08), t - 0.25, 0.14)
    return fx


def main():
    os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True)
    m = build_music()
    fx = build_sfx()
    t = np.arange(N) / SR
    sc = sidechain(m['kicks'])
    music = m['drums'] * 0.8 + m['bass'] * sc * 0.55 + m['pad'] * (0.55 + 0.45 * sc) * 1.5 + m['lead'] * (0.75 + 0.25 * sc) * 1.6 + m['bells'] * 1.4
    send = filt(m['pad'] * 0.25 + m['lead'] * 0.3 + m['bells'] * 0.6 + m['drums'] * 0.05, sos_hp(250, 2))
    wet = reverb(send, IR_HALL)
    fxs = filt(fx, sos_hp(250, 2))
    fxwet = reverb(fxs * 0.16, IR_ROOM)
    # near-silence right before each drop
    suck = np.ones(N)
    for a0, a1 in [(at(5) - 0.16, at(5)), (at(14) - 0.14, at(14))]:
        w = (t > a0) & (t < a1)
        suck = np.where(w, 1 - 0.85 * np.clip((t - a0) / 0.03, 0, 1), suck)
    mix = (music + wet * 0.55) * suck[:, None] * 0.5 / 0.5 + fx * 1.2 + fxwet
    mix = filt(mix, sos_hp(28, 2))
    mid = mix.mean(axis=1, keepdims=True)
    side = filt((mix[:, :1] - mix[:, 1:]) / 2, sos_hp(120, 2))
    mix = np.concatenate([mid + side, mid - side], axis=1)
    mix = sat(mix * 0.9, 1.15)
    fade = np.clip((END - 0.02 - t) / 1.4, 0, 1) ** 1.5
    mix *= fade[:, None]
    import pyloudnorm as pyln
    meter = pyln.Meter(SR)
    for _ in range(3):
        lufs = meter.integrated_loudness(mix[: int((END - 1) * SR)])
        mix *= 10 ** ((-14.0 - lufs) / 20)
        mix = limiter(mix, ceiling=0.8)
    mix = mix[: int(END * SR)]
    mix[-240:] = 0
    import soundfile as sf
    out = os.path.join(ROOT, 'audio', 'score.wav')
    sf.write(out, mix.astype(np.float32), SR, subtype='PCM_24')
    print('wrote audio/score.wav', f'{len(mix) / SR:.2f}s', 'peak', round(float(np.max(np.abs(mix))), 3), 'lufs', round(meter.integrated_loudness(mix[: int((END - 1) * SR)]), 2))


if __name__ == '__main__':
    main()
