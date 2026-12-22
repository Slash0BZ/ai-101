"""Shared speech helpers for lesson 14: text to speech, recognition, voice activity, end-of-turn model, speaker similarity."""
import sys, os, numpy as np, soundfile as sf, sherpa_onnx as so, onnxruntime as ort
from scipy.signal import resample_poly
S = os.environ.get('SPEECH', '../../models/speech')
T = int(os.environ.get('THREADS', '2'))
VOICES = 'af_alloy af_aoede af_bella af_heart af_jessica af_kore af_nicole af_nova af_river af_sarah af_sky am_adam am_echo am_eric am_fenrir am_liam am_michael am_onyx am_puck am_santa bf_alice bf_emma bf_isabella bf_lily bm_daniel bm_fable bm_george bm_lewis'.split()
_tts = None
def tts():
    global _tts
    if not _tts:
        k = f'{S}/kokoro-multi-lang-v1_0'
        _tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=f'{k}/model.onnx', voices=f'{k}/voices.bin', tokens=f'{k}/tokens.txt', data_dir=f'{k}/espeak-ng-data', dict_dir=f'{k}/dict', lexicon=f'{k}/lexicon-part3.txt'), num_threads=T)))
    return _tts
def say(text, voice='af_heart', speed=1.0, rate=16000):
    """Speech at 16 kHz unless told otherwise, edges trimmed."""
    a = tts().generate(text, sid=VOICES.index(voice), speed=speed)
    x = np.array(a.samples, dtype=np.float32)
    if rate == 16000: x = resample_poly(x, 2, 3)
    on = np.where(np.abs(x) > .01)[0]; x = x[max(0, on[0] - 800): on[-1] + 1200]
    return x / max(1e-6, np.abs(x).max()) * .7
def whisper():
    w = f'{S}/sherpa-onnx-whisper-tiny.en/tiny.en'
    return so.OfflineRecognizer.from_whisper(encoder=f'{w}-encoder.onnx', decoder=f'{w}-decoder.onnx', tokens=f'{w}-tokens.txt', num_threads=T)
def parakeet():
    w = f'{S}/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/'
    return so.OfflineRecognizer.from_transducer(encoder=w + 'encoder.int8.onnx', decoder=w + 'decoder.int8.onnx', joiner=w + 'joiner.int8.onnx', tokens=w + 'tokens.txt', num_threads=T, model_type='nemo_transducer')
def hear(rec, x):
    s = rec.create_stream(); s.accept_waveform(16000, x); rec.decode_stream(s); return s.result.text.strip()
class Vad:
    """Silero voice activity: one probability per 32 ms."""
    def __init__(self): self.s = ort.InferenceSession(f'{S}/pipecat/audio/vad/data/silero_vad.onnx')
    def __call__(self, x):
        st = np.zeros((2, 1, 128), np.float32); ctx = np.zeros(64, np.float32); out = []
        for i in range(0, len(x) - 511, 512):
            c = x[i:i + 512].astype(np.float32); p, st = self.s.run(None, {'input': np.concatenate([ctx, c])[None], 'state': st, 'sr': np.array(16000, np.int64)}); ctx = c[-64:]; out.append(float(p[0][0]))
        return out
class Turn:
    """Smart Turn v3.2: how likely is it that the speaker has finished?"""
    def __init__(self):
        import importlib.util
        d = f'{S}/pipecat/audio/turn/smart_turn/'
        sp = importlib.util.spec_from_file_location('wf', d + '_whisper_features.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); self.f = m.compute_whisper_log_mel_features
        self.s = ort.InferenceSession(d + 'data/smart-turn-v3.2-cpu.onnx')
    def __call__(self, x):
        n = 8 * 16000; x = x[-n:] if len(x) > n else np.pad(x, (n - len(x), 0))
        return float(self.s.run(None, {'input_features': self.f(x.astype(np.float32), do_normalize=True)[None]})[0].reshape(-1)[0])
def sil(t): return np.random.default_rng(1).normal(0, .0006, int(t * 16000)).astype(np.float32)
