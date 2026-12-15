#!/usr/bin/env python3
"""ねこの散歩道 BGM生成: MIDI書き出し + 簡易シンセでWAV化（FluidSynth不在時の代替）。
曲: day「ひなたの散歩」Fメジャー / night「夜の路地」Dマイナー寄り。どちらも穏やかなループ。
"""
import math, struct, wave, os

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "audio")
os.makedirs(OUT, exist_ok=True)

def freq(midi): return 440.0 * 2 ** ((midi - 69) / 12)

# (開始拍, 長さ拍, MIDIノート, 強さ, 種類) 種類: piano / bass / pad
def day_song():
    bpm = 84; beat = 60 / bpm; bars = 8
    chords = [[53,57,60,64],[50,53,57,60],[46,50,53,57],[48,52,55,59],
              [53,57,60,64],[50,53,57,62],[46,50,53,57],[48,52,55,60]]
    melody = [69,72,70,69, 67,69,65,None, 69,72,74,72, 70,69,67,None,
              69,72,70,69, 74,72,70,69, 67,65,64,65, 65,None,None,None]
    notes = []
    for bar, ch in enumerate(chords):
        b = bar * 4
        notes.append((b, 4, ch[0] - 12, 0.5, "bass"))
        for i, n in enumerate(ch):
            notes.append((b + i * 0.5, 1.8, n + 12, 0.22, "pad"))
            notes.append((b + 2 + i * 0.5, 1.8, n + 12, 0.18, "pad"))
    for i, m in enumerate(melody):
        if m: notes.append((i * 1.0, 0.95, m, 0.55, "piano"))
    return notes, bars * 4 * beat, bpm

def night_song():
    bpm = 66; beat = 60 / bpm; bars = 8
    chords = [[50,53,57,60],[46,50,53,57],[48,52,55,59],[45,48,52,55],
              [50,53,57,60],[46,50,53,58],[48,51,55,58],[45,49,52,57]]
    melody = [69,None,65,None, 62,None,65,67, 69,None,None,65, 64,None,None,None,
              69,None,65,None, 70,69,65,None, 67,65,64,None, 62,None,None,None]
    notes = []
    for bar, ch in enumerate(chords):
        b = bar * 4
        notes.append((b, 4, ch[0] - 12, 0.42, "bass"))
        for n in ch:
            notes.append((b, 4.2, n + 12, 0.13, "pad"))
    for i, m in enumerate(melody):
        if m: notes.append((i * 1.0, 1.9, m, 0.45, "piano"))
    return notes, bars * 4 * beat, bpm

def render(notes, total_sec, bpm, path_wav):
    import numpy as np
    beat = 60 / bpm
    n = int(total_sec * SR)
    buf = np.zeros(n)
    for start, length, midi, vel, kind in notes:
        s = int(start * beat * SR); dur = min(int(length * beat * SR), n - s)
        if dur <= 0: continue
        t = np.arange(dur) / SR
        f = freq(midi)
        if kind == "piano":
            env = np.exp(-t * 2.2)
            v = np.sin(2*np.pi*f*t) + 0.35*np.sin(4*np.pi*f*t) + 0.12*np.sin(6*np.pi*f*t)
        elif kind == "bass":
            env = np.minimum(1.0, t * 8) * np.exp(-t * 0.7)
            v = np.sin(2*np.pi*f*t) + 0.2*np.sin(4*np.pi*f*t)
        else:
            env = np.minimum(1.0, t * 3) * np.minimum(1.0, np.maximum(0.0, (length*beat - t)) * 2)
            v = np.sin(2*np.pi*f*t) + 0.25*np.sin(2*np.pi*f*1.005*t)
        buf[s:s+dur] += v * env * vel
    fade = int(0.05 * SR)
    buf[:fade] *= np.linspace(0, 1, fade)
    buf[-fade:] *= np.linspace(1, 0, fade)
    peak = np.max(np.abs(buf)) or 1
    pcm = np.clip(buf * (0.72 / peak), -1, 1)
    stereo = np.repeat((pcm * 32767).astype("<i2"), 2)
    with wave.open(path_wav, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(stereo.tobytes())

def write_midi(notes, bpm, path):
    # SMF format 0, division 480
    def vlq(v):
        out = [v & 0x7f]; v >>= 7
        while v: out.append(0x80 | (v & 0x7f)); v >>= 7
        return bytes(reversed(out))
    events = []
    for start, length, midi, vel, kind in notes:
        ch = {"piano": 0, "bass": 1, "pad": 2}[kind]
        events.append((int(start*480), bytes([0x90|ch, midi, int(vel*110)])))
        events.append((int((start+length)*480), bytes([0x80|ch, midi, 0])))
    events.sort(key=lambda e: e[0])
    track = b""; last = 0
    tempo = int(60_000_000 / bpm)
    track += vlq(0) + b"\xff\x51\x03" + tempo.to_bytes(3, "big")
    for tick, data in events:
        track += vlq(tick - last) + data; last = tick
    track += vlq(0) + b"\xff\x2f\x00"
    with open(path, "wb") as f:
        f.write(b"MThd" + struct.pack(">IHHH", 6, 0, 1, 480))
        f.write(b"MTrk" + struct.pack(">I", len(track)) + track)

for name, fn in [("day", day_song), ("night", night_song)]:
    notes, total, bpm = fn()
    render(notes, total, bpm, os.path.join(OUT, name + ".wav"))
    write_midi(notes, bpm, os.path.join(OUT, name + ".mid"))
    print(name, f"{total:.1f}s", bpm, "bpm")
