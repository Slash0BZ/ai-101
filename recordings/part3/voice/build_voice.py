"""Turns the speech recordings into the files the figures load."""
import json, re, subprocess, sys
import numpy as np, soundfile as sf
from PIL import Image
from scipy.signal import stft
OUT = sys.argv[1]; MED = OUT + '/media'
def mp3(src, name, kb=40): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'out/{src}.wav', '-ar', '24000', '-b:a', f'{kb}k', f'{MED}/{name}.mp3'], check=True)
DIG = dict(zero='0', oh='0', one='1', two='2', three='3', four='4', five='5', six='6', seven='7', eight='8', nine='9')
def norm(t):
    """Same meaning, same form: 'fifty percent', '50%' and '50' all become '50'."""
    t = t.lower().replace('$', ' dollar ').replace('one ten', '110').replace('fifty', '50').replace('fifteenth', '15').replace('fifteen', '15').replace('ninth', '9').replace('percent', '').replace('%', '')
    t = re.sub(r'\b(\d+)(st|nd|rd|th)\b', r'\1', t); t = re.sub(r"[^\w' ]", ' ', t)
    w = [DIG.get(x, x) for x in t.split()]; o = []
    for x in w: # join spelled-out digits and digit groups into one number
        if x.isdigit() and o and o[-1].isdigit() and x != '15': o[-1] += x
        else: o.append(x)
    return o
def align(ref, hyp):
    n, m = len(ref), len(hyp); D = np.zeros((n + 1, m + 1), int); D[:, 0] = range(n + 1); D[0] = range(m + 1)
    for i in range(n):
        for j in range(m): D[i + 1, j + 1] = min(D[i, j] + (ref[i] != hyp[j]), D[i, j + 1] + 1, D[i + 1, j] + 1)
    bad = [False] * m; i, j = n, m
    while i or j:
        if i and j and D[i, j] == D[i - 1, j - 1] + (ref[i - 1] != hyp[j - 1]): bad[j - 1] = ref[i - 1] != hyp[j - 1]; i -= 1; j -= 1
        elif j and D[i, j] == D[i, j - 1] + 1: bad[j - 1] = True; j -= 1
        else: i -= 1
    return int(D[n, m]), bad
def score(said, heard):
    """Word error rate, and each heard word with a flag."""
    ref, h = norm(said), heard.split(); toks = [norm(w) for w in h]
    flat = norm(heard); err, bad = align(ref, flat); out = []; k = 0
    # map the normalized words back to the written ones
    buf = ''
    for w, t in zip(h, toks):
        flag = False
        for x in t:
            if x.isdigit() and buf and k < len(flat) and flat[k] != x and flat[k].startswith(buf + x): buf += x; flag |= bad[k]; k += buf == flat[k]; buf = '' if k and flat[k - 1] == buf else buf; continue
            if k < len(flat) and flat[k] != x and flat[k].startswith(x): buf = x; flag |= bad[k]; continue
            if k < len(bad): flag |= bad[k]
            k += 1; buf = ''
        out.append([w, int(flag)])
    return dict(words=out, wer=round(100 * err / len(ref)))
def spec(src, name):
    x, sr = sf.read(f'out/{src}.wav'); _, _, Z = stft(x, sr, nperseg=512, noverlap=400); P = 20 * np.log10(np.abs(Z[:200]) + 1e-5)
    P = np.clip((P + 75) / 55, 0, 1)[::-1]; a, b, c = np.array([31, 75, 209.]), np.array([223, 231, 255.]), np.array([255, 216, 74.])
    q = P[..., None]; rgb = np.where(q < .55, a * .75 + (b - a * .75) * (q / .55), b + (c - b) * ((q - .55) / .45)); Image.fromarray(rgb.astype(np.uint8)).resize((1200, 240), Image.LANCZOS).save(f'{MED}/{name}.webp', quality=60)
A = json.load(open('out/asr.json')); LV = [None, 15, 10, 5, -5]
SAID = dict(refund=('A refund', 'Hi, I dropped Biology 110 on October 15th. Do I get 50% back, or 15%?'), name=('A name', 'My name is Siobhan Nguyen, and my student number is 447 091.'), deposit=('A deposit', 'Please don’t cancel my housing deposit. I can’t move out before the 9th.'))
hear = []
for id, (label, said) in SAID.items():
    runs = []
    for n, s in enumerate(LV):
        r = next(a for a in A if a['id'] == id and a.get('snr') == s); spec(f'{id}-{s}', f'hear-{id}-{n}'); mp3(f'{id}-{s}', f'hear-{id}-{n}')
        runs.append({k: score(said.replace('’', "'"), r[k]) for k in ('small', 'large')}); print(id, n, [(runs[-1][k]['wer'], ' '.join(('*' if b else '') + w for w, b in runs[-1][k]['words'])) for k in ('small', 'large')])
    x, sr = sf.read(f'out/{id}-None.wav'); hear.append(dict(id=id, label=label, said=said, secs=round(len(x) / sr, 2), runs=runs))
json.dump(hear, open(f'{OUT}/hear.json', 'w'), ensure_ascii=False)
T = json.load(open('out/turns.json'))
for t in T: mp3(f"turn-{t['id']}", f"turn-{t['id']}"); t['pauses'] = [p for p in t['pauses'] if p['len'] is None or p['len'] >= .2]
json.dump(T, open(f'{OUT}/turns.json', 'w'))
S = json.load(open('out/sounds.json')); json.dump(S, open(f'{OUT}/sounds.json', 'w'))
for k in ('mm', 'wait', 'side', 'cough', 'long'): mp3(f'snd-{k}', f'snd-{k}')
C = json.load(open('out/calls.json')); json.dump(C, open(f'{OUT}/calls.json', 'w'), ensure_ascii=False)
for k in C: mp3(f'call-{k}', f'call-{k}', 64)
c = json.load(open('out/clone.json')); json.dump(c, open(f'{OUT}/clone.json', 'w'))
for a, b in (('ref', 'ref'), ('same', 'same'), ('other', 'other'), ('zip', 'clone')): mp3(f'clone-{a}', f'clone-{b}', 48)
