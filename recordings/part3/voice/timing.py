"""How long each stage of a cascaded voice pipeline takes on this machine (four CPU cores, nothing else running)."""
import json, time, subprocess, urllib.request
from speech import *
srv = subprocess.Popen(['llama-server', '-m', '../../models/gemma3-4b.gguf', '-c', '2048', '-t', '4', '--port', '8099', '--no-webui'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for _ in range(60):
    try: urllib.request.urlopen('http://127.0.0.1:8099/health'); break
    except Exception: time.sleep(1)
q = say('Hi, can I still drop Biology, and how much would I get back?', 'am_michael'); r = {}
rec = whisper(); hear(rec, q)
t = time.time(); txt = hear(rec, q); r['asr'] = time.time() - t
SYS = 'You answer the phone at a university help desk. Answer in two short sentences. Facts: Biology can be dropped until Friday. Half of the tuition is refunded. The lab fee is not refunded.'
for rep in range(2):
    body = json.dumps(dict(messages=[dict(role='system', content=SYS), dict(role='user', content=txt)], temperature=0, stream=True, max_tokens=80, cache_prompt=False)).encode()
    t = time.time(); first = sent = None; out = ''
    for l in urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8099/v1/chat/completions', body, {'Content-Type': 'application/json'})):
        l = l.decode().strip()
        if l.startswith('data: {'):
            d = json.loads(l[6:])['choices'][0]['delta'].get('content') or ''
            if d and first is None: first = time.time() - t
            out += d
            if sent is None and '. ' in out + ' ' and '.' in out: sent = time.time() - t; s1 = out[:out.index('.') + 1]
    r.update(llm_first=first, llm_sentence=sent, llm_all=time.time() - t, answer=out, sentence=s1)
srv.terminate(); tts(); say('Hello there.')
t = time.time(); say(r['sentence']); r['tts_sentence'] = time.time() - t
t = time.time(); say(out); r['tts_all'] = time.time() - t; r['heard'] = txt
print(r); json.dump(r, open('out/timing.json', 'w'))
