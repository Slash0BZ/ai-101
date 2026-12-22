/** Circles in a square of side 1. The score is the sum of the radii, so bigger circles are better. */
export const COUNT = 26;

export function start(random) {
  const c = [];
  for (let i = 0; i < COUNT; i++) c.push([0.1 + 0.16 * (i % 6), 0.1 + 0.18 * Math.floor(i / 6), 0.02]);
  return c.map(([x, y, r]) => [x + (random() - 0.5) * 0.02, y + (random() - 0.5) * 0.02, r]);
}

/** The largest radius circle i may have. A careless grader forgets to look at the other circles. */
function room(c, i, careful) {
  const [x, y] = c[i];
  let r = Math.min(x, y, 1 - x, 1 - y);
  if (careful) for (let j = 0; j < c.length; j++) if (j !== i) r = Math.min(r, Math.hypot(x - c[j][0], y - c[j][1]) - c[j][2]);
  return r;
}

export const score = (c) => c.reduce((s, p) => s + p[2], 0);

/** One small random change to the best design so far. Returns null when the grader rejects it. */
export function propose(best, step, careful, random) {
  const c = best.map((p) => [...p]);
  const i = Math.floor(random() * c.length);
  if (random() < 0.12) { c[i][0] = random(); c[i][1] = random(); } else {
    c[i][0] = Math.min(0.999, Math.max(0.001, c[i][0] + (random() - 0.5) * step));
    c[i][1] = Math.min(0.999, Math.max(0.001, c[i][1] + (random() - 0.5) * step));
  }
  if (random() < 0.6) {
    // Shrink the nearest neighbor a little, so that the moved circle can take the space.
    let near = -1, d = 9;
    for (let j = 0; j < c.length; j++) if (j !== i) { const e = Math.hypot(c[i][0] - c[j][0], c[i][1] - c[j][1]) - c[j][2]; if (e < d) { d = e; near = j; } }
    c[near][2] *= 1 - random() * step;
  }
  c[i][2] = room(c, i, careful);
  if (c[i][2] <= 0) return null;
  for (let k = 0; k < 3; k++) { const j = Math.floor(random() * c.length); const r = room(c, j, careful); if (r > 0) c[j][2] = r; }
  return c;
}

export function search(best, tries, careful, random) {
  let s = score(best), kept = 0;
  for (let t = 0; t < tries; t++) {
    const c = propose(best, [0.3, 0.08, 0.02, 0.005][t % 4], careful, random);
    if (!c) continue;
    const n = score(c);
    if (n > s + 1e-9) { best = c; s = n; kept++; }
  }
  return { best, kept, score: s };
}
