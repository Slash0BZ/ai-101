/** A boat on a small map. plan() finds the route with the highest possible score, so the boat does exactly what the score asks for. */
export const MAP = [
  '#############',
  '#S....####..#',
  '####...##...#',
  '###.T.....#.#',
  '###.#T#####.#',
  '###T..#####.#',
  '###########F#',
];
export const TIME = 80, BACK = 6, TARGET = 10;
const cells = [], id = {};
MAP.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '#') { id[`${x},${y}`] = cells.length; cells.push({ x, y, c }); } }));
const find = (c) => cells.flatMap((q, i) => (q.c === c ? [i] : []));
export const START = find('S')[0], FINISH = find('F')[0], TARGETS = find('T');
const next = cells.map(({ x, y }) => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([dx, dy]) => id[`${x + dx},${y + dy}`]).filter((i) => i !== undefined));
const B = BACK + 1, WAITS = B ** 3;

// One move: arrive in cell j while the three targets have a, b and c moves left until they are back.
const arrive = (j, w) => {
  let hit = 0, out = 0, unit = 1;
  for (let k = 0; k < 3; k += 1) {
    let left = Math.floor(w / unit) % B;
    if (left > 0) left -= 1;
    if (TARGETS[k] === j && left === 0) { hit = 1; left = BACK; }
    out += left * unit; unit *= B;
  }
  return [hit, out];
};
const step = cells.map((_, j) => Array.from({ length: WAITS }, (_, w) => arrive(j, w)));

export function plan(bonus, cost) {
  const size = cells.length * WAITS;
  let later = new Float32Array(size);
  const choice = [];
  for (let t = TIME - 1; t >= 0; t -= 1) {
    const now = new Float32Array(size), pick = new Uint8Array(size);
    for (let i = 0; i < cells.length; i += 1) {
      if (i === FINISH) continue;
      for (let w = 0; w < WAITS; w += 1) {
        let best = -Infinity, which = 0;
        for (let n = 0; n < next[i].length; n += 1) {
          const j = next[i][n], [hit, w2] = step[j][w];
          const v = hit * TARGET - cost + (j === FINISH ? bonus : later[j * WAITS + w2]);
          if (v > best + 1e-4) { best = v; which = n; }
        }
        now[i * WAITS + w] = best; pick[i * WAITS + w] = which;
      }
    }
    choice[t] = pick; later = now;
  }
  let i = START, w = 0, score = 0, hits = 0;
  const path = [{ ...cells[i], score, hits, waits: [0, 0, 0] }];
  for (let t = 0; t < TIME && i !== FINISH; t += 1) {
    i = next[i][choice[t][i * WAITS + w]];
    const [hit, w2] = step[i][w];
    w = w2; hits += hit; score += hit * TARGET - cost + (i === FINISH ? bonus : 0);
    path.push({ ...cells[i], score, hits, waits: [w % B, Math.floor(w / B) % B, Math.floor(w / B / B)] });
  }
  return { path, finished: i === FINISH };
}
