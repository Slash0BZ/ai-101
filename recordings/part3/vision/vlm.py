"""Asks a vision-language model about the test pictures, through llama-server. Usage: vlm.py model name set..."""
import sys, json, time, base64, io, subprocess, urllib.request, os
from PIL import Image
SIDE = 384 # at exactly 512 pixels llama.cpp (22 December 2026) misread large signs that it read at 256, 384 and 640
M = '../../models/'; name, sets = sys.argv[1], sys.argv[2:]; P = 8101
srv = subprocess.Popen(['llama-server', '-m', f'{M}{name}.gguf', '--mmproj', f'{M}{name}-mmproj.gguf', '-c', '6144', '-t', '4', '--port', str(P), '--image-min-tokens', '1', '--jinja', '--reasoning-budget', '0', '-np', '1'], stdout=open(f'out/{name}.log', 'w'), stderr=subprocess.STDOUT)
for _ in range(90):
    try: urllib.request.urlopen(f'http://127.0.0.1:{P}/health'); break
    except Exception: time.sleep(1)
def ask(q, ims, n=60, t=0, seed=1):
    c = []
    for im in ims:
        if isinstance(im, str): c.append(dict(type='text', text=im)); continue
        b = io.BytesIO(); im.convert('RGB').save(b, 'PNG'); c.append(dict(type='image_url', image_url=dict(url='data:image/png;base64,' + base64.b64encode(b.getvalue()).decode())))
    c.append(dict(type='text', text=q)); s = time.time()
    r = json.load(urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{P}/v1/chat/completions', json.dumps(dict(messages=[dict(role='user', content=c)], temperature=t, seed=seed, max_tokens=n, chat_template_kwargs=dict(enable_thinking=False))).encode(), {'Content-Type': 'application/json'})))
    return r['choices'][0]['message']['content'].strip(), r['usage']['prompt_tokens'], round(time.time() - s, 1)
f = f'out/{name}.json'; R = json.load(open(f)) if os.path.exists(f) else {}
base = ask('Hi', [])[1]
def save(): json.dump(R, open(f, 'w'), indent=1, ensure_ascii=False)
O = lambda n: Image.open(f'out/{n}.png').convert('RGB')
if 'size' in sets:
    R['size'] = []; tt = O('timetable')
    for w in (128, 192, 256, 320, 448, 640, 896, 1344):
        im = tt.resize((w, w * 960 // 1344 // 32 * 32 or 32), Image.LANCZOS) if w < 1344 else tt; row = dict(w=im.width, h=im.height)
        for k, q in (('room', 'Which room is Chemistry 120 in? Answer with the room only.'), ('time', 'What time does Statistics 201 start? Answer with the time only.'), ('note', 'What does the smallest note at the bottom say? Copy it exactly.')):
            a, tok, s = ask(q, [im]); row[k] = a; row['tok'] = tok
        R['size'].append(row); print(row, flush=True); save()
if 'tasks' in sets:
    Q = dict(sign='What does the sign say? Answer with the words only.', count='How many red circles are in the picture? Answer with a number only.', cross='How many times do the blue line and the red line cross? Answer with a number only.', grid='How many rows and how many columns of cells does this grid have? Reply with one line only, in the form: 3 rows, 4 columns', clock='What time does the clock show? Answer in the form hour:minutes.')
    T = json.load(open('out/tasks.json')); R.setdefault('tasks', {})
    for k, items in T.items():
        if k in R['tasks']: continue
        R['tasks'][k] = [dict(i, a=ask(Q.get(k) or (f"How many visitors came on {i['day']}? Answer with a number only." if k == 'chart' else f"Follow the line that starts at {i['start']}. Which letter does it end at? Answer with the letter only."), [O(i['img']).resize((SIDE, SIDE), Image.LANCZOS)], 40)[0]) for i in items]; print(k, [(i['truth'], i['a']) for i in R['tasks'][k]], flush=True); save()
if 'doc' in sets:
    fm = O('form'); im = fm.resize((896, 1088))
    R['doc'], _, s = ask('Read this form. Return JSON with the keys student, student_number, pay_by, lab_fee_due, library_fine_due, total_due, payment_plan, handwritten_notes (a list) and stamp_date. Use the final values after any handwritten corrections.', [im], 400); print(R['doc'], s, flush=True)
    R['doc_md'], _, s = ask('Copy this form as Markdown.', [im], 700); print(R['doc_md'], s, flush=True); save()
if 'box' in sets:
    R['box'] = []; im = O('desk')
    for q in ('the laptop', 'the glasses with clear lenses', 'the yellow cup', 'the smallest plant', 'the pencil lying on the notebook', 'the scissors', 'every white cup that holds milk'):
        a = ask(f'Locate {q} in the picture. Report bounding boxes as JSON with bbox_2d and label.', [im.resize((768, 768))], 200)[0]; R['box'].append(dict(q=q, a=a)); print(q, a, flush=True); save()
    R['count_cups'] = ask('How many cups are on the desk?', [im.resize((768, 768))], 80)[0]; R['read_note'] = ask('What is written in the open notebook?', [im.resize((768, 768))], 80)[0]; print(R['count_cups'], R['read_note'], flush=True); save()
if 'film' in sets:
    R['film'] = []
    for step in (32, 16, 8, 4):
        ids = list(range(step // 2, 96, step)); row = dict(fps=8 / step, frames=ids); c = []
        for i in ids: c += [f'<{i / 8:.1f} seconds>', Image.open(f'out/film/{i:03d}.png').resize((256, 160))]
        for k, q in (('who', 'These are frames from one video. List every vehicle that passes, with its color, in order. Answer in one short line.'), ('bike', 'These are frames from one video. Does a cyclist appear? Answer yes or no, and at what second.')): row[k], row['tok'], s = ask(q, c, 80)
        R['film'].append(row); print(row, s, flush=True); save()
if 'signs' in sets:
    T = json.load(open('out/tasks.json'))['sign']; R['signs'] = {}
    for w in (640, 448): R['signs'][w] = [(i['truth'], ask('What does the sign say? Answer with the words only.', [O(i['img']).resize((w, w), Image.LANCZOS)], 20)[0]) for i in T]; print(w, R['signs'][w], flush=True); save()
srv.terminate()
