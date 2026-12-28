#!/usr/bin/env python3
"""Makes the two alert sounds in assets/sounds. Run: python3 scripts/make-chimes.py"""
import math, os, struct, wave

RATE = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sounds')


def bell(freq, start, length, volume=0.5):
    return [(start, freq, length, volume), (start, freq * 2.01, length * 0.6, volume * 0.25)]


def save(name, notes, seconds):
    samples = [0.0] * int(RATE * seconds)
    for start, freq, length, volume in notes:
        first = int(start * RATE)
        for i in range(min(int(length * RATE), len(samples) - first)):
            t = i / RATE
            fade = min(1, t / 0.006) * math.exp(-4.5 * t / length)
            samples[first + i] += volume * fade * math.sin(2 * math.pi * freq * t)
    peak = max(1.0, max(abs(s) for s in samples))
    with wave.open(os.path.join(OUT, name), 'wb') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes(b''.join(struct.pack('<h', int(s / peak * 30000)) for s in samples))


save('chime.wav', bell(659.3, 0, 0.7) + bell(880.0, 0.16, 0.9), 1.1)
save('urgent.wav', [n for k in range(3) for n in bell(880.0, k * 0.42, 0.3, 0.6) + bell(1174.7, k * 0.42 + 0.14, 0.34, 0.6)], 1.4)
