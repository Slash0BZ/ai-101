"""Sounds that reach the microphone while the assistant is talking, and what a voice detector makes of them. Then one call, staged in three designs."""
import json
from speech import *
rng = np.random.default_rng(3)
vad = Vad(); out = {}
def cough():
    n = 5600; t = np.arange(n) / 16000; e = np.exp(-t * 14) * (1 - np.exp(-t * 400)); x = rng.normal(0, 1, n) * e; x[2600:] += (rng.normal(0, 1, n - 2600) * np.exp(-t[:n - 2600] * 18)) * .8
    x = np.convolve(x, np.hanning(9) / 4, 'same'); return (x / np.abs(x).max() * .6).astype(np.float32)
C = dict(mm=say('Mm-hmm.', 'am_michael'), wait=say('Wait, sorry, I meant chemistry, not biology.', 'am_michael'), side=say('Sam, can you close the door please?', 'am_michael') * .7, cough=cough())
for k, x in C.items():
    y = np.concatenate([sil(.3), x, sil(.6)]).astype(np.float32); p = vad(y); hit = next((i for i, q in enumerate(p) if q > .5), None)
    out[k] = dict(secs=round(len(x) / 16000, 2), vad=round(max(p), 2), at=None if hit is None else round((hit + 1) * .032 - .3, 2)); sf.write(f'out/snd-{k}.wav', y, 16000); print(k, out[k], flush=True)
bot = lambda t: say(t, 'af_heart')
B = dict(long=bot('You can drop Biology until Friday. After that, you would still owe the lab fee, and the course stays on your record.'))
sf.write('out/snd-long.wav', B['long'], 16000); out['long'] = round(len(B['long']) / 16000, 2)
json.dump(out, open('out/sounds.json', 'w'))
# One call, staged: we wrote the words and placed the clips. Times are the real lengths of the clips.
U = lambda t: say(t, 'am_michael')
q = U('Hi, can I still drop Biology, and how much would I get back?'); add = U("It's the one with the lab."); mm = C['mm']
a1 = bot('You can drop Biology until Friday. You would get back half of the tuition, and the lab fee is not refunded.'); a1b = bot('Sorry, go on.')
a2 = bot('Sure, let me look at your record. Which Biology course is it?'); a3 = bot('Got it, the lab course. One moment.'); a4 = bot('Okay. You can drop it until Friday. You would get back half of the tuition, but not the lab fee.')
half = bot('You can drop Biology until Friday.')
L = lambda x: len(x) / 16000
def mix(name, ev, extra=1.0):
    T_ = max(t + L(x) for _, t, x, _ in ev) + extra; y = np.zeros((int(T_ * 16000), 2), np.float32)
    for who, t, x, _ in ev:
        i = int(t * 16000); y[i:i + len(x), 0] += x * (.85 if who == 'user' else .55); y[i:i + len(x), 1] += x * (.55 if who == 'user' else .85)
    y = np.clip(y, -1, 1); sf.write(f'out/call-{name}.wav', y, 16000)
    return dict(secs=round(T_, 2), ev=[dict(who=w, t=round(t, 2), d=round(L(x), 2), s=s) for w, t, x, s in ev])
S0 = .4; LOOK = 4.5; calls = {}
e = S0 + L(q); st = e + .8 + LOOK
calls['turns'] = mix('turns', [('user', S0, q, 'Hi, can I still drop Biology, and how much would I get back?'), ('bot', st, a1[:int(2.6 * 16000)], 'You can drop Biology until Friday. You would'), ('user', st + 2.2, mm, 'Mm-hmm.'), ('bot', st + 2.2 + L(mm) + 1.0, a1b, 'Sorry, go on.')], 2.0) | dict(work=[round(e + .8, 2), LOOK], first=round(.8 + LOOK, 1))
st = e + .3; u2 = st + L(a2) + .3
calls['duplex'] = mix('duplex', [('user', S0, q, 'Hi, can I still drop Biology, and how much would I get back?'), ('bot', e + .3 + LOOK, a1, 'You can drop Biology until Friday. You would get back half of the tuition, and the lab fee is not refunded.'), ('user', e + .3 + LOOK + 2.2, mm, 'Mm-hmm.')]) | dict(work=[round(e + .3, 2), LOOK], first=round(.3 + LOOK, 1))
r = u2 + L(add) + .25; ans = max(st + LOOK, r + L(a3) + .5) 
calls['delegate'] = mix('delegate', [('user', S0, q, 'Hi, can I still drop Biology, and how much would I get back?'), ('bot', st, a2, 'Sure, let me look at your record. Which Biology course is it?'), ('user', u2, add, 'It’s the one with the lab.'), ('bot', r, a3, 'Got it, the lab course. One moment.'), ('bot', ans, a4, 'Okay. You can drop it until Friday. You would get back half of the tuition, but not the lab fee.'), ('user', ans + 2.0, mm, 'Mm-hmm.')]) | dict(work=[round(st, 2), LOOK], first=.3)
json.dump(calls, open('out/calls.json', 'w')); print(json.dumps(calls)[:1500])
