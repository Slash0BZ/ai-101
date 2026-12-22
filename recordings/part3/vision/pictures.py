"""Draws the test pictures for lesson 12: a timetable, small vision tasks, a scanned form and a short film."""
import json, math, random, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'
f = lambda s, b=False: ImageFont.truetype(F % ('-Bold' if b else ''), s)
O = 'out/'; INK = (22, 24, 29)
def timetable():
    im = Image.new('RGB', (1344, 960), (250, 247, 240)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 1344, 130), fill=(31, 75, 209)); d.text((48, 34), 'Fernbrook University', font=f(52, True), fill='white'); d.text((900, 48), 'Spring timetable', font=f(36), fill='white')
    rows = [('Course', 'Day', 'Time', 'Room'), ('Biology 110', 'Monday', '9:30', 'Hale 214'), ('Chemistry 120', 'Tuesday', '13:15', 'Orton 306'), ('Statistics 201', 'Wednesday', '11:45', 'Hale 241'), ('History 105', 'Thursday', '8:30', 'Mercer 118'), ('Physics 130', 'Friday', '14:45', 'Orton 360')]
    for r, row in enumerate(rows):
        y = 170 + r * 100
        if r % 2: d.rectangle((40, y - 14, 1304, y + 78), fill=(238, 232, 218))
        for c, t in enumerate(row): d.text((64 + [0, 420, 720, 960][c], y + 6), t, font=f(38, r == 0), fill=INK)
    d.text((64, 800), 'Biology labs meet in the basement from week 3.', font=f(28), fill=INK)
    d.text((64, 880), 'Changes after 14 January are posted only at the registry desk, room 12.', font=f(17), fill=(70, 70, 70)); im.save(O + 'timetable.png')
def blank(): im = Image.new('RGB', (512, 512), 'white'); return im, ImageDraw.Draw(im)
def tasks():
    R = random.Random(7); T = {k: [] for k in ('sign', 'chart', 'count', 'cross', 'clock', 'grid', 'path')}
    def add(k, im, truth, **e): n = f'{k}-{len(T[k])}'; im.save(f'{O}{n}.png'); T[k].append(dict(img=n, truth=truth, **e))
    for w, bg in (('EXIT', (10, 120, 60)), ('LIBRARY', (31, 75, 209)), ('QUIET PLEASE', (90, 40, 110)), ('ROOM 214', (30, 30, 30)), ('CLOSED TODAY', (170, 30, 40)), ('PARKING B', (20, 80, 140)), ('WET FLOOR', (240, 200, 30)), ('CAFETERIA', (200, 90, 20))):
        im, d = blank(); d.rectangle((0, 0, 512, 512), fill=(205, 208, 212)); d.rounded_rectangle((40, 150, 472, 360), 18, fill=bg); s = 80
        while d.textlength(w, font=f(s, True)) > 390: s -= 2
        d.text((256, 255), w, font=f(s, True), fill='white' if sum(bg) < 420 else INK, anchor='mm'); add('sign', im, w)
    names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    for _ in range(8):
        im, d = blank(); v = [R.randrange(4, 38) for _ in names]; k = R.randrange(5)
        for g in range(0, 41, 10): y = 440 - g * 9; d.line((60, y, 490, y), fill=(210, 214, 222), width=2); d.text((48, y), str(g), font=f(20), fill=INK, anchor='rm')
        for i, x in enumerate(v): d.rectangle((80 + i * 84, 440 - x * 9, 136 + i * 84, 440), fill=(31, 75, 209)); d.text((108 + i * 84, 462), names[i], font=f(22), fill=INK, anchor='mm')
        d.text((256, 34), 'Visitors per day', font=f(26, True), fill=INK, anchor='mm'); add('chart', im, v[k], day=names[k])
    for n in (4, 6, 7, 8, 9, 11, 13, 14):
        im, d = blank(); P = []
        while len(P) < n:
            x, y = R.randrange(50, 462), R.randrange(50, 462)
            if all((x - a) ** 2 + (y - b) ** 2 > 78 ** 2 for a, b in P): P.append((x, y))
        for x, y in P: d.ellipse((x - 30, y - 30, x + 30, y + 30), fill=(200, 55, 45))
        add('count', im, n)
    def inter(p, q):
        n = 0
        for a, b in zip(p, p[1:]):
            for c, e in zip(q, q[1:]):
                D = lambda u, v, w: (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0])
                n += D(a, b, c) * D(a, b, e) < 0 and D(c, e, a) * D(c, e, b) < 0
        return n
    want = [0, 1, 2, 1, 0, 2, 1, 2]
    for w in want:
        while True:
            p, q = [[(60 + i * 196, R.randrange(70, 442)) for i in range(3)] for _ in 'ab']
            if inter(p, q) == w and all(abs(a[1] - b[1]) > 45 for a, b in zip(p, q)): break
        im, d = blank(); d.line(p, fill=(31, 75, 209), width=6, joint='curve'); d.line(q, fill=(200, 55, 45), width=6, joint='curve'); add('cross', im, w)
    for h, m in ((3, 0), (7, 25), (10, 10), (1, 50), (4, 35), (8, 5), (11, 40), (5, 55)):
        im, d = blank(); d.ellipse((40, 40, 472, 472), outline=INK, width=8)
        for i in range(12):
            a = math.radians(i * 30 - 90); d.line([(256 + math.cos(a) * r, 256 + math.sin(a) * r) for r in (190, 208)], fill=INK, width=5); d.text((256 + math.cos(a) * 160, 256 + math.sin(a) * 160), str(i or 12), font=f(34), fill=INK, anchor='mm')
        for ang, r, w in (((h % 12 + m / 60) * 30, 95, 14), (m * 6, 140, 8)): a = math.radians(ang - 90); d.line((256, 256, 256 + math.cos(a) * r, 256 + math.sin(a) * r), fill=INK, width=w)
        d.ellipse((246, 246, 266, 266), fill=INK); add('clock', im, f'{h}:{m:02d}')
    for r, c in ((4, 5), (5, 6), (6, 7), (7, 6), (8, 7), (6, 9), (9, 8), (7, 10)):
        im, d = blank()
        for i in range(r + 1): y = 60 + i * 392 / r; d.line((60, y, 452, y), fill=INK, width=4)
        for i in range(c + 1): x = 60 + i * 392 / c; d.line((x, 60, x, 452), fill=INK, width=4)
        add('grid', im, f'{r} rows, {c} columns')
    for _ in range(8):
        im, d = blank(); to = [0, 1, 2, 3]; R.shuffle(to); k = R.randrange(4)
        for i in range(4):
            y0, y1 = 80 + i * 117, 80 + to[i] * 117; m = [R.randrange(70, 442) for _ in 'ab']; q = []
            for j in range(61):
                t = j / 60; b = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3]; q.append((70 + 372 * t, b[0] * y0 + b[1] * m[0] + b[2] * m[1] + b[3] * y1))
            d.line(q, fill=INK, width=5, joint='curve'); d.text((38, y0), str(i + 1), font=f(34, True), fill=(31, 75, 209), anchor='mm'); d.text((476, 80 + i * 117), 'ABCD'[i], font=f(34, True), fill=(200, 55, 45), anchor='mm')
        add('path', im, 'ABCD'[to[k]], start=k + 1)
    json.dump(T, open(O + 'tasks.json', 'w'))
def film():
    W, H = 384, 224; big = 2
    def frame(t):
        im = Image.new('RGB', (W * big, H * big), (178, 208, 232)); d = ImageDraw.Draw(im); s = big; r = lambda *b, **k: d.rectangle([v * s for v in b], **k)
        r(0, 120, W, H, fill=(98, 103, 112)); r(0, 112, W, 124, fill=(190, 186, 176)); r(250, 30, 370, 116, fill=(176, 98, 74)); r(290, 66, 326, 116, fill=(70, 48, 40))
        for i in range(2): r(262 + i * 84, 44, 282 + i * 84, 62, fill=(236, 226, 180))
        for i in range(8): r(i * 54 + 6, 168, i * 54 + 32, 172, fill=(235, 235, 235))
        def car(x, y, col):
            d.rounded_rectangle([v * s for v in (x, y, x + 84, y + 24)], 7 * s, fill=col); d.rounded_rectangle([v * s for v in (x + 18, y - 16, x + 64, y + 6)], 7 * s, fill=col); r(x + 24, y - 11, x + 40, y, fill=(220, 235, 245)); r(x + 43, y - 11, x + 58, y, fill=(220, 235, 245))
            for w in (18, 66): d.ellipse([v * s for v in (x + w - 9, y + 15, x + w + 9, y + 33)], fill=(25, 25, 28))
        def bike(x, y):
            for w in (0, 34): d.ellipse([v * s for v in (x + w, y, x + w + 24, y + 24)], outline=(25, 25, 28), width=3 * s)
            d.line([v * s for v in (x + 12, y + 12, x + 22, y - 8, x + 40, y - 8, x + 46, y + 12, x + 28, y + 12, x + 22, y - 8)], fill=(214, 40, 40), width=3 * s); d.line([v * s for v in (x + 28, y - 10, x + 30, y - 34)], fill=(40, 60, 120), width=9 * s); d.ellipse([v * s for v in (x + 24, y - 50, x + 38, y - 36)], fill=(214, 160, 120))
        go = lambda a, b: -100 + (W + 120) * (t - a) / (b - a)
        if .4 < t < 3.6: car(go(.4, 3.6), 176, (40, 130, 80))
        if 4.15 < t < 4.85: bike(go(4.15, 4.85), 180)
        if 6 < t < 8.8: car(go(6, 8.8), 140, (240, 190, 40))
        if 9.3 < t < 11.7: car(go(9.3, 11.7), 176, (235, 238, 242))
        return im.resize((W, H), Image.LANCZOS)
    os.makedirs(O + 'film', exist_ok=True)
    for i in range(12 * 8): frame(i / 8).save(f'{O}film/{i:03d}.png')
if __name__ == '__main__': timetable(); tasks(); film()
