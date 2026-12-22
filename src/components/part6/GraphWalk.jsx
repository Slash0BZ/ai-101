import { useEffect, useMemo, useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';

const W = 640, H = 420, N = 400, K = 5;

/** A small random generator, so that every reader sees the same map. */
function dice(seed) { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function build() {
  const r = dice(11);
  const hubs = Array.from({ length: 13 }, () => [70 + r() * (W - 140), 60 + r() * (H - 120)]);
  const pts = Array.from({ length: N }, () => {
    const [x, y] = hubs[Math.floor(r() * hubs.length)];
    const d = Math.sqrt(-2 * Math.log(1 - r() * 0.999)) * 27, t = r() * 6.283;
    return [Math.min(W - 12, Math.max(12, x + d * Math.cos(t))), Math.min(H - 12, Math.max(12, y + d * Math.sin(t)))];
  });
  const links = pts.map(() => new Set());
  const join = (ids, m) => ids.forEach((i) => ids.filter((j) => j !== i).sort((a, b) => far(pts[i], pts[a]) - far(pts[i], pts[b])).slice(0, m).forEach((j) => { links[i].add(j); links[j].add(i); }));
  join(pts.map((_, i) => i), 4);
  // A few points also know distant ones, which lets the walk cross the map quickly.
  join(pts.map((_, i) => i).filter((i) => i % 25 === 0), 4);
  // Tie any separate island to its closest point, so that every point can be reached.
  for (;;) {
    const reached = new Set([0]);
    for (const i of reached) links[i].forEach((j) => reached.add(j));
    const lost = pts.map((_, i) => i).filter((i) => !reached.has(i));
    if (!lost.length) break;
    const [a, b] = lost.flatMap((i) => [...reached].map((j) => [i, j])).reduce((x, y) => (far(pts[x[0]], pts[x[1]]) < far(pts[y[0]], pts[y[1]]) ? x : y));
    links[a].add(b); links[b].add(a);
  }
  return { pts, links: links.map((s) => [...s]) };
}

/** The search that HNSW indexes use: always look at the neighbours of the closest point that has not been opened yet. */
function walk({ pts, links }, me, keep) {
  const seen = new Map([[0, null]]);
  let best = [0];
  const open = [0];
  const d = (i) => far(pts[i], me);
  while (open.length) {
    open.sort((a, b) => d(a) - d(b));
    const at = open.shift();
    if (best.length >= keep && d(at) > d(best.at(-1))) break;
    for (const j of links[at]) {
      if (seen.has(j)) continue;
      seen.set(j, at);
      if (best.length < keep || d(j) < d(best.at(-1))) { open.push(j); best = [...best, j].sort((a, b) => d(a) - d(b)).slice(0, keep); }
    }
  }
  return { seen: [...seen], found: best.slice(0, K) };
}
const SPOTS = [[500, 280], [440, 160], [170, 160], [320, 160], [290, 370], [350, 220]];

export default function GraphWalk() {
  const graph = useMemo(build, []);
  const [me, setMe] = useState(SPOTS[0]);
  const [keep, setKeep] = useState(5);
  const [shown, setShown] = useState(N);
  const run = useMemo(() => walk(graph, me, keep), [me, keep]);
  const truth = useMemo(() => graph.pts.map((_, i) => i).sort((a, b) => far(graph.pts[a], me) - far(graph.pts[b], me)).slice(0, K), [me]);
  const right = run.found.filter((i) => truth.includes(i)).length;
  const done = shown >= run.seen.length;

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(N); return undefined; }
    setShown(1);
    const t = setInterval(() => setShown((n) => { if (n >= run.seen.length) clearInterval(t); return n + 2; }), 45);
    return () => clearInterval(t);
  }, [run]);

  const place = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    setMe([((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H]);
  };
  const looked = run.seen.slice(0, shown);
  const lit = new Set(looked.map((x) => x[0]));
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Tap anywhere to ask from there</p>
        <button type="button" class="go" onClick={() => setMe(SPOTS[(SPOTS.findIndex((s) => s === me) + 1) % SPOTS.length])}>Another question</button></div>
      <svg class="p6-walk" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A map of ${N} passages. The search looked at ${run.seen.length} of them and found ${right} of the ${K} closest.`} onClick={place}>
        {looked.map(([i, from]) => from !== null && <line key={i} x1={graph.pts[from][0]} y1={graph.pts[from][1]} x2={graph.pts[i][0]} y2={graph.pts[i][1]} />)}
        {graph.pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={lit.has(i) ? 4.5 : 3} class={done && run.found.includes(i) ? 'found' : done && truth.includes(i) ? 'missed' : lit.has(i) ? 'seen' : ''} />)}
        <g class="start"><circle cx={graph.pts[0][0]} cy={graph.pts[0][1]} r="8" /></g>
        <g class="me"><path d={`M${me[0] - 9} ${me[1]}H${me[0] + 9}M${me[0]} ${me[1] - 9}V${me[1] + 9}`} /></g>
      </svg>
      <p class="p6-key"><span><i class="me">+</i>your question</span><span><i class="start" />start</span><span><i class="seen" />looked at</span><span><i class="found" />returned</span><span><i class="missed" />closer, but missed</span></p>
      <Slider label="How many candidates to keep while walking" min={5} max={30} step={1} value={keep} onInput={setKeep} />
      <div class="bill">
        <div><strong>{run.seen.length} of {N}</strong>passages looked at</div>
        <div><strong>{right} of {K}</strong>closest passages found</div>
      </div>
    </figure>
  );
}
