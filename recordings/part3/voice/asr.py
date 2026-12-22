import json
from speech import *
LINES = [('refund', "Hi, I dropped Biology one ten on October fifteenth. Do I get fifty percent back, or fifteen?", 'am_michael'),
         ('name', "My name is Siobhan Nguyen, and my student number is four four seven, oh nine one.", 'bf_emma'),
         ('deposit', "Please don't cancel my housing deposit. I can't move out before the ninth.", 'af_bella')]
os.makedirs('out', exist_ok=True)
crowd = ["I told him the exam was moved, but he never reads anything we send.", "The soup is better than yesterday, honestly, you should try it.", "So then she took the train to the coast and forgot her laptop.", "We have practice at six and then the group project after that.", "Is anyone sitting here? No? Great, I will grab a chair.", "They said the printer on the third floor is broken again."]
vs = ['am_adam', 'af_sky', 'bm_lewis', 'bf_isabella', 'af_nicole', 'bm_george']
n = 16000 * 12; bab = np.zeros(n, np.float32)
for i, (c, v) in enumerate(zip(crowd, vs)):
    x = say(c, v); 
    for k in range(4): 
        o = (i * 9000 + k * (len(x) + 6000)) % n; seg = x[:n - o]; bab[o:o + len(seg)] += seg
bab /= np.sqrt((bab ** 2).mean()); sf.write('out/crowd.wav', bab * .1, 16000)
W, P = whisper(), parakeet(); out = []
for id, text, v in LINES:
    x = say(text, v); r = np.sqrt((x[np.abs(x) > .02] ** 2).mean())
    for snr in (None, 15, 10, 5, 0, -5):
        y = x if snr is None else x + bab[:len(x)] * r / 10 ** (snr / 20); y = y / np.abs(y).max() * .8
        sf.write(f'out/{id}-{snr}.wav', y, 16000)
        out.append(dict(id=id, text=text, snr=snr, small=hear(W, y), large=hear(P, y))); print(snr, '|', out[-1]['small'], '|', out[-1]['large'], flush=True)
for nm, y in (('silence', sil(6)), ('crowd', bab[:16000 * 6] * .02), ('hum', (np.sin(np.arange(96000) * 2 * np.pi * 60 / 16000) * .05 + sil(6)).astype(np.float32))):
    out.append(dict(id=nm, small=hear(W, y), large=hear(P, y))); print(out[-1])
json.dump(out, open('out/asr.json', 'w'), indent=1)
