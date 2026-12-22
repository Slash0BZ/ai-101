"""Callers who pause. Speech is synthetic; the pauses are inserted; voice activity and end-of-turn scores are model output."""
import json
from speech import *
os.makedirs('out', exist_ok=True)
# '|' marks where a pause of the given length goes: the sentence is spoken whole, then widened at the quietest point nearby
CALLS = [('drop', "I'd like to know, | whether I can still drop a class.", [.9], 'am_michael'),
         ('number', "My student number is four four seven, | oh nine one.", [1.4], 'bf_emma'),
         ('library', "When does the library close tonight?", [], 'af_bella'),
         ('lab', "Um, so I was wondering, | if the lab fee, | is refunded too?", [.8, .6], 'am_adam'),
         ('yes', "Yes, please.", [], 'af_sarah'),
         ('change', "I want to pay the fee today. | Actually no, make it tomorrow.", [1.1], 'bm_george'),
         ('uh', "The course is called, uh, | Introduction to Statistics.", [1.2], 'af_nova'),
         ('because', "I missed the deadline because, | my flight was cancelled.", [.7], 'am_eric'),
         ('email', "Could you send that to my email?", [], 'bf_isabella'),
         ('two', "I need two things. A transcript, | and, um, | a parking permit.", [.8, 1.0], 'am_puck')]
vad, turn = Vad(), Turn(); out = []
for id, text, gaps, v in CALLS:
    parts = [p.strip() for p in text.split('|')]
    x = say(text.replace('|', ' ').replace('  ', ' '), v)
    e = np.convolve(np.abs(x), np.ones(1600) / 1600, 'same')
    total = sum(map(len, parts)); pos = 0; cuts = []
    for p in parts[:-1]:
        pos += len(p); c = int(len(x) * pos / total); w = int(.55 * 16000); lo, hi = max(0, c - w), min(len(x), c + w); cuts.append(lo + int(np.argmin(e[lo:hi])))
    segs = np.split(x, cuts); y = [sil(.25)]
    for i, s in enumerate(segs):
        y.append(s)
        if i < len(gaps): y.append(sil(gaps[i]))
    y = np.concatenate(y + [sil(3.2)]).astype(np.float32)
    pr = vad(y); on = [p > .5 for p in pr]
    # speech runs, joined across gaps under 100 ms
    runs = []
    for i, o in enumerate(on):
        t0, t1 = i * .032, (i + 1) * .032
        if o: runs = runs[:-1] + [[runs[-1][0], t1]] if runs and t0 - runs[-1][1] < .1 else runs + [[t0, t1]]
    pauses = []
    for i, (a, b) in enumerate(runs):
        n = runs[i + 1][0] if i + 1 < len(runs) else None
        k = int((b + .2) * 16000); pauses.append(dict(at=round(b, 2), len=None if n is None else round(n - b, 2), p=round(turn(y[:k]), 3)))
    out.append(dict(id=id, parts=parts, secs=round(len(y) / 16000, 2), runs=[[round(a, 2), round(b, 2)] for a, b in runs], pauses=pauses, wave=[round(float(np.abs(s).max()), 2) for s in np.array_split(y, int(len(y) / 16000 * 25))]))
    sf.write(f'out/turn-{id}.wav', y, 16000); print(id, out[-1]['runs'], pauses, flush=True)
json.dump(out, open('out/turns.json', 'w'))
