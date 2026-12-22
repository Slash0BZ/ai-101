"""Turns the vision recordings into the files the figures load."""
import json, re, subprocess, sys
from PIL import Image
OUT = sys.argv[1]; MED = OUT + '/media/'; q = json.load(open('out/qwen35-4b.json'))
O = lambda n: Image.open(f'out/{n}.png').convert('RGB')
low = lambda s: re.sub(r'[^a-z0-9: ]', '', s.lower()).strip()
size = []
TRUE = dict(room='orton 306', time='11:45', note='changes after 14 january are posted only at the registry desk room 12')
for r in q['size']:
    im = O('timetable') if r['w'] == 1344 else O('timetable').resize((r['w'], r['h']), Image.LANCZOS)
    im.save(f"{MED}size-{r['w']}.webp", **(dict(lossless=True) if r['w'] < 500 else dict(quality=80)))
    size.append(dict(w=r['w'], h=r['h'], tokens=r['w'] * r['h'] // 1024, **{k: dict(a=r[k], ok=low(r[k]) == TRUE[k]) for k in TRUE}))
json.dump(size, open(OUT + '/size.json', 'w'), ensure_ascii=False)
NAMES = dict(chart='Read a bar chart', clock='Read a clock', cross='Count crossings', path='Follow a line', count='Count circles', grid='Count rows and columns')
ASK = dict(clock='What time does the clock show?', cross='How many times do the two lines cross?', count='How many red circles are there?', grid='How many rows and columns are there?')
see = []
for k, name in NAMES.items():
    items = []
    for i in q['tasks'][k]:
        a = i['a'].split('\n')[0].replace('*', ''); m = re.search(r'\d+:\d\d', a); a = m.group() if k == 'clock' and m else a.strip(' .'); t = str(i['truth'])
        ask = ASK.get(k) or (f"How many visitors came on {i['day']}?" if k == 'chart' else f"Which letter does line {i['start']} end at?")
        O(i['img']).resize((400, 400), Image.LANCZOS).save(f"{MED}{i['img']}.webp", quality=70); items.append(dict(img=i['img'], q=ask, truth=t, a=a, ok=low(a) == low(t)))
    see.append(dict(id=k, name=name, items=items)); print(name, sum(i['ok'] for i in items), [(i['truth'], i['a']) for i in items if not i['ok']])
json.dump(see, open(OUT + '/see.json', 'w'), ensure_ascii=False)
O('form').crop((0, 0, 900, 960)).save(MED + 'form.webp', quality=72); O('desk').save(MED + 'desk.webp', quality=78)
sub = lambda i: subprocess.run(i, check=True)
sub(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '8', '-i', 'out/film/%03d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-movflags', '+faststart', MED + 'film.mp4'])
film = []
EV = {32: 'every 4 s', 16: 'every 2 s', 8: 'every 1 s', 4: 'every 0.5 s'}
for r in q['film']:
    step = round(8 / r['fps']); 
    for f in r['frames']: Image.open(f'out/film/{f:03d}.png').resize((192, 112), Image.LANCZOS).save(f'{MED}f-{f}.webp', quality=60)
    film.append(dict(every=EV[step], tok=r['tok'], frames=r['frames'], who=r['who'], bike=r['bike']))
# Verdicts by hand: green car, cyclist (4.2 to 4.8 s), yellow car, white car
OK = {32: (0, 0), 16: (0, 0), 8: (0, 1), 4: (1, 1)}
first = lambda t: t.strip()[0].upper() + t.strip()[1:].rstrip('.') + '.'
film = [dict(every=r['every'], tok=r['tok'], frames=r['frames'], qa=[dict(q='List every vehicle that passes, in order.', a=first(r['who']), ok=bool(o[0])), dict(q='Does a cyclist appear?', a=first(r['bike']), ok=bool(o[1]))]) for r, o in zip(film, OK.values())]
json.dump(film, open(OUT + '/film.json', 'w'), ensure_ascii=False)
NOTE = ['Right.', 'Right. It picked the clear pair and left the sunglasses alone.', 'Right.', 'Right. It compared three plants and chose the smallest.', 'Right.', 'There are no scissors in the picture. Asked to find some, the model put a box around the sunglasses.', 'It found one white cup with milk in it. Is it the only one? You have to look for yourself, because the model does not say what it left out.']
point = [dict(q=b['q'], boxes=[x['bbox_2d'] for x in json.loads(re.search(r'\[.*\]', b['a'], re.S).group())], note=n) for b, n in zip(q['box'], NOTE)]
json.dump(point, open(OUT + '/point.json', 'w'), ensure_ascii=False)
R = lambda v, ok=1, why=None, k=None: dict(v=v, ok=bool(ok), **({'why': why} if why else {}), **({'k': k} if k else {}))
form = dict(
 ocr=[R('Student: Maya Okafor Student number: 447 091'), R('Biology lab fee * 180.00 0.00 180.00'), R('L', 0, 'This was the library fine. The pen line made the row unreadable, so it is gone.'), R('L Total 6,192.50 3,200.00 20025', 0, 'The amount due was crossed out, and what is left is not a number anyone wrote.'), R('2,780.00', 0, 'The pen says 2,980.00. This is the dangerous one, because it looks like a perfectly good amount.'), R('How will you pay? Om full win three parts (C1By loan', 0, 'The three boxes became letters. You cannot tell which one is ticked.'), R('Plan approved, first part 10 Jan.')],
 md=[R('Student number: 447 091'), R('| Biology lab fee * | 180.00 | 0.00 | 180.00 |'), R('| Library fine | 12.50 | 0.00 | 12.50 |', 0, 'Copied neatly, but the row is crossed out, and nothing in the copy says so.'), R('| **Total** | **6,192.50** | **3,200.00** | **2,992.50** |', 0, 'The old total. The handwritten 2,980.00 does not appear anywhere in the copy.'), R('☐ In full ☑ In three parts ☐ By loan'), R('_Fine waived, see email 12 Dec. A.R._')],
 json=[R('447 091', k='student_number'), R('01/02/2027', k='pay_by', why='Copied correctly. The page does not say whether it means 1 February or 2 January, and neither does the model.'), R('180.00', k='lab_fee_due'), R('12.50', 0, 'The fine was crossed out and waived. The model copied “Fine waived” into its notes and did not connect the two.', 'library_fine_due'), R('2980.00', k='total_due'), R('In three parts', k='payment_plan'), R('14 DEC 2026', k='stamp_date')])
json.dump(form, open(OUT + '/form.json', 'w'), ensure_ascii=False)
