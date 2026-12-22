/** The ball world of recordings/part10/world_model.py, and the small network that learned to imitate it. */
export const N = 16;
export const WALL = [6, 11];
export const WARM = 3;
const DIR = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function draw([x, y]) {
  const f = new Float32Array(N * N);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (c < WALL[0] || c >= WALL[1]) f[r * N + c] = clamp(1.6 - Math.hypot(c - x, r - y), 0, 1);
  return f;
}

/** Both worlds begin with the same three true frames. */
export function start(net) {
  let s = { p: [3, 7], v: [-1, 0], h: null, n: 1 };
  s.dream = s.before = s.truth = draw(s.p);
  for (; s.n < WARM;) { s = next(real(s, 0), net, 0); s.dream = s.truth; }
  return { ...s, gap: 0 };
}

export function real(s, k) {
  const p = [], v = [];
  for (let i = 0; i < 2; i++) {
    let w = (k ? DIR[k] : s.v)[i], q = s.p[i] + w;
    if (q < 1) { q = 2 - q; w = -w; } else if (q > N - 2) { q = 2 * (N - 2) - q; w = -w; }
    p.push(q); v.push(w);
  }
  return { ...s, p, v, truth: draw(p) };
}

export function load(file) {
  const raw = atob(file.data), bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0)), q = new Int16Array(bytes.buffer);
  const net = { memory: file.memory, c: file.c }; let at = 0;
  for (const [name, shape] of file.shapes) {
    const size = shape.reduce((a, b) => a * b, 1);
    net[name] = Float32Array.from(q.subarray(at, at + size), (v) => v * file.scale); at += size;
  }
  return net;
}

/** A plain convolution over the grid, with zeros outside it. */
function conv(x, w, bias, size) {
  const out = bias.length, inn = x.length / (N * N), y = new Float32Array(out * N * N);
  for (let o = 0; o < out; o++) {
    const yo = o * N * N; y.fill(bias[o], yo, yo + N * N);
    for (let i = 0; i < inn; i++) for (let a = 0; a < size; a++) for (let b = 0; b < size; b++) {
      const k = w[((o * inn + i) * size + a) * size + b], dy = a - (size >> 1), dx = b - (size >> 1);
      for (let r = Math.max(0, -dy); r < Math.min(N, N - dy); r++) {
        const ys = yo + r * N, xs = i * N * N + (r + dy) * N + dx;
        for (let c = Math.max(0, -dx); c < Math.min(N, N - dx); c++) y[ys + c] += k * x[xs + c];
      }
    }
  }
  return y;
}
const relu = (x) => { for (let i = 0; i < x.length; i++) if (x[i] < 0) x[i] = 0; return x; };

function center(f) {
  let m = 0, x = 0, y = 0;
  for (let i = 0; i < f.length; i++) if (f[i] > 0.3) { m += f[i]; x += f[i] * (i % N); y += f[i] * Math.floor(i / N); }
  return m > 1 ? [x / m, y / m] : null;
}

/** One guess of the next frame: from the network's notes if it keeps them, and otherwise from its own last two frames. */
export function next(s, net, k) {
  const G = N * N, x = new Float32Array((6 + (net.memory ? net.c : 0)) * G);
  if (!net.memory || s.n <= WARM) { x.set(s.before, 0); x.set(s.dream, G); }
  x.fill(DIR[k][0], 2 * G, 3 * G); x.fill(DIR[k][1], 3 * G, 4 * G);
  for (let i = 0; i < G; i++) {
    const c = i % N, r = Math.floor(i / N);
    x[4 * G + i] = c >= WALL[0] && c < WALL[1] ? 1 : 0;
    x[5 * G + i] = c === 0 || r === 0 || c === N - 1 || r === N - 1 ? 1 : 0;
  }
  if (net.memory && s.h) x.set(s.h, 6 * G);
  const y = relu(conv(x, net['a.weight'], net['a.bias'], 3)), z = relu(conv(y, net['b.weight'], net['b.bias'], 3).map((v, i) => v + y[i]));
  const h = net.memory ? conv(z, net['h.weight'], net['h.bias'], 3).map(Math.tanh) : null;
  const dream = conv(z, net['o.weight'], net['o.bias'], 3).map((v) => 1 / (1 + Math.exp(-v)));
  const a = center(s.truth), b = center(dream);
  return { ...s, before: s.dream, dream, h, n: s.n + 1, gap: a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : a ? 'lost' : b ? 'extra' : 'hidden' };
}
