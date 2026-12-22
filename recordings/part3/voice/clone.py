"""Clones a synthetic voice from a few seconds of it, and measures how alike the voices are."""
import json
from speech import *
REF = "Hello, this is the student services office. We are open from nine until five, and closed on Sundays. If you have a question about your fees, please bring your student card with you."
NEW = "This is an urgent call. Please send me the code from the text message you just received."
def clone(model, ref, reftext, text, rate=24000):
    if model == 'pocket':
        d = f'{S}/sherpa-onnx-pocket-tts-int8-2026-01-26/'
        c = so.OfflineTtsModelConfig(pocket=so.OfflineTtsPocketModelConfig(lm_flow=d+'lm_flow.int8.onnx', lm_main=d+'lm_main.int8.onnx', encoder=d+'encoder.onnx', decoder=d+'decoder.int8.onnx', text_conditioner=d+'text_conditioner.onnx', vocab_json=d+'vocab.json', token_scores_json=d+'token_scores.json'), num_threads=T)
    else:
        d = f'{S}/sherpa-onnx-zipvoice-distill-int8-zh-en-emilia/'
        c = so.OfflineTtsModelConfig(zipvoice=so.OfflineTtsZipvoiceModelConfig(tokens=d+'tokens.txt', encoder=d+'encoder.int8.onnx', decoder=d+'decoder.int8.onnx', lexicon=d+'lexicon.txt,'+S+'/lexicon-en-us.txt', vocoder=f'{S}/vocos_24khz.onnx'), num_threads=T)
    t = so.OfflineTts(so.OfflineTtsConfig(model=c)); g = so.GenerationConfig(); g.reference_audio = ref; g.reference_sample_rate = rate; g.reference_text = reftext; g.num_steps = 5
    a = t.generate(text, g); return resample_poly(np.array(a.samples, dtype=np.float32), 16000, a.sample_rate)
ex = so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model=f'{S}/wespeaker_en_voxceleb_resnet34_LM.onnx', num_threads=T))
def emb(x):
    s = ex.create_stream(); s.accept_waveform(16000, x); s.input_finished(); v = np.array(ex.compute(s)); return v / np.linalg.norm(v)
ref = say(REF, 'bf_emma'); same = say(NEW, 'bf_emma'); other = say(NEW, 'bf_isabella'); ref24 = say(REF, 'bf_emma', rate=24000)
for m in ('pocket','zip'):
    cl = clone(m, ref24, REF, NEW); cl = cl / np.abs(cl).max() * .7; print(m, float(emb(ref) @ emb(cl)), hear(whisper(), cl.astype(np.float32))); sf.write(f'out/clone-{m}.wav', cl, 16000)
E0 = emb(ref); r = {k: round(float(E0 @ emb(x)), 3) for k, x in (('same', same), ('clone', cl), ('other', other))}
r['others'] = {v: round(float(E0 @ emb(say(NEW, v))), 3) for v in ('bf_isabella', 'af_bella', 'af_sarah', 'am_michael', 'bm_george')}
r['ref_secs'] = round(len(ref) / 16000, 1); r['heard'] = hear(whisper(), cl); print(r)
for k, x in (('ref', ref), ('same', same), ('clone', cl), ('other', other)): sf.write(f'out/clone-{k}.wav', x, 16000)
json.dump(r, open('out/clone.json', 'w'))
