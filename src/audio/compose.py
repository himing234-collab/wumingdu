"""Generate the original instrumental loop 回雁渡 for 十剑降神.

No samples or external music are used. Requires numpy and scipy. Run from the
repository root: python src/audio/compose.py
"""
from pathlib import Path
import numpy as np
from scipy.signal import lfilter
from scipy.io.wavfile import write

RATE = 44100
BPM = 96
BEAT = 60 / BPM
BARS = 24
LENGTH = int(BARS * 4 * BEAT * RATE)
left = np.zeros(LENGTH, np.float64)
right = np.zeros(LENGTH, np.float64)
rng = np.random.default_rng(9317)

notes = {'D3': 146.83, 'F3': 174.61, 'G3': 196.00, 'A3': 220.00,
         'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
         'G4': 392.00, 'A4': 440.00, 'C5': 523.25, 'D5': 587.33,
         'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00}


def put(start, wave, gain=1, pan=0):
    idx = int(start * RATE)
    end = min(idx + len(wave), LENGTH)
    if idx >= LENGTH or end <= idx:
        return
    wave = wave[:end-idx] * gain
    left[idx:end] += wave * np.sqrt((1-pan)/2)
    right[idx:end] += wave * np.sqrt((1+pan)/2)


def qin(name, sec, bright=1):
    n = int(sec * RATE)
    t = np.arange(n) / RATE
    f = notes[name]
    # Excited string: fast pick, decaying upper partials and a wooden resonance.
    phase = 2 * np.pi * f * t
    wave = sum((1/k**1.35) * np.sin(k*phase + .11*k) *
               np.exp(-t*(1.6+.75*k)) for k in range(1, 8))
    wave += .12 * np.sin(phase*.5) * np.exp(-t*2.7)
    wave += rng.normal(0, .018, n) * np.exp(-t*82)
    return wave * (1-np.exp(-t*260)) * np.exp(-t*.58) * bright


def dizi(name, sec):
    n = int(sec * RATE)
    t = np.arange(n) / RATE
    f = notes[name]
    vibrato = .0028*np.sin(2*np.pi*5.1*t) * (1-np.exp(-t*6))
    phase = 2*np.pi*f*(t+vibrato)
    wave = np.sin(phase) + .19*np.sin(2*phase+.32) + .075*np.sin(3*phase)
    breath = lfilter([.008], [1, -.97], rng.normal(0, 1, n))
    wave += breath * .065
    attack = 1-np.exp(-t*16)
    release = np.minimum(1, np.maximum(0, (sec-t)/.22))
    return wave * attack * release * .53


def erhu(name, sec):
    n = int(sec * RATE)
    t = np.arange(n) / RATE
    f = notes[name]
    phase = 2*np.pi*f*(t+.0035*np.sin(2*np.pi*4.7*t))
    wave = sum(np.sin(k*phase+.2*k)/k**1.15 for k in range(1, 8))
    env = (1-np.exp(-t*7))*np.minimum(1, np.maximum(0, (sec-t)/.4))
    return wave * env * .30


def drum(sec, low=False):
    n = int(sec*RATE)
    t = np.arange(n)/RATE
    f = 88 if low else 155
    phase = 2*np.pi*(f*t + 26*(1-np.exp(-t*45))/45)
    body = np.sin(phase)*np.exp(-t*(10 if low else 18))
    noise = rng.normal(0, 1, n)*np.exp(-t*60)
    return body*.75 + noise*.14


def gong(sec):
    n = int(sec*RATE)
    t = np.arange(n)/RATE
    f = 73.42
    w = sum(np.sin(2*np.pi*f*k*t+.3*k)/k**1.3 for k in (1, 1.51, 2.07, 2.89))
    return w*(1-np.exp(-t*19))*np.exp(-t*.95)*.18


# Eight-bar melody: a river crossing opens into a duel, then returns home.
melody = [
    [(0,'D5',1),(1,'A4',.5),(1.5,'C5',.5),(2,'D5',2)],
    [(0,'F5',1),(1,'E5',.5),(1.5,'D5',.5),(2,'C5',1),(3,'A4',1)],
    [(0,'C5',1),(1,'D5',.5),(1.5,'F5',.5),(2,'G5',1),(3,'F5',1)],
    [(0,'D5',2),(2,'C5',1),(3,'A4',1)],
    [(0,'A4',1),(1,'C5',.5),(1.5,'D5',.5),(2,'F5',1),(3,'D5',1)],
    [(0,'G5',1),(1,'F5',.5),(1.5,'D5',.5),(2,'C5',2)],
    [(0,'A4',1),(1,'C5',1),(2,'D5',1),(3,'F5',1)],
    [(0,'E5',.5),(.5,'D5',.5),(1,'C5',1),(2,'A4',1),(3,'D5',1)],
]
chords = [('D3','A3','D4','F4'), ('C4','G3','C5','E4'),
          ('F3','C4','F4','A4'), ('G3','D4','G4','C5')]

for bar in range(BARS):
    at = bar*4*BEAT
    section = bar//8
    chord = chords[(bar//2) % 4]
    for step, name in enumerate(chord):
        put(at + step*BEAT, qin(name, 1.65 if step<3 else 2),
            (.18 if section==0 else .21), -.38 if step%2 else .36)
    put(at, qin(chord[0], 2.3), .19, -.1)
    if bar >= 4:
        for beat, name, dur in melody[bar % 8]:
            # Last statement settles on D; upper octave briefly rises in the duel.
            if section == 2 and name == 'D5' and beat == 2:
                name = 'A5'
            put(at+beat*BEAT, dizi(name, dur*BEAT+.16), .23 if section==0 else .29, .19)
    if bar >= 8:
        put(at, erhu(chord[0], 3.5*BEAT), .21, -.2)
        put(at+2*BEAT, erhu(chord[2], 2*BEAT), .15, -.2)
        put(at, drum(.55, True), .17 if section==1 else .26, 0)
        put(at+2*BEAT, drum(.38), .11 if section==1 else .20, .05)
    if bar >= 16:
        for beat in (1, 3, 3.5):
            put(at+beat*BEAT, drum(.28), .09 if beat!=3 else .13, .08)
        for beat in (.5, 1.5, 2.5):
            put(at+beat*BEAT, qin(chord[(int(beat*2)+1)%4], .9), .08, -.3)
    if bar in (0, 8, 16):
        put(at, gong(2.8), .2 if bar else .10)

# Circular room reflections; the last echoes wrap to the opening without a seam.
dry_l, dry_r = left.copy(), right.copy()
for delay, amount in ((.071,.11),(.137,.075),(.223,.055),(.337,.033)):
    shift = int(delay*RATE)
    left += np.roll(dry_r, shift)*amount
    right += np.roll(dry_l, shift)*amount

# Keep the musical bed below combat transients; avoid brickwall clipping.
mix = np.column_stack((left, right))
mix -= np.mean(mix, axis=0)
mix *= .84 / max(np.max(np.abs(mix)), .001)
out = Path(__file__).resolve().parents[2] / 'docs' / 'ten' / 'huiyandu.wav'
write(out, RATE, (mix*32767).astype(np.int16))
print(out, 'seconds', LENGTH/RATE)
