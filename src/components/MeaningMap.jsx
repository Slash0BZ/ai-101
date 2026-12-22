import { useState } from 'preact/hooks';
import rag from '../data/rag.json';

const W = 640, H = 400, P = 46;
const X = (p) => P + p[0] * (W - 2 * P);
const Y = (p) => P + p[1] * (H - 2 * P);
const doc = Object.fromEntries(rag.docs.map((d) => [d.id, d]));
const set = rag.sizes.medium;

// One label per topic, placed where it does not cover a dot or another label.
const tags = [];
{
  const taken = rag.map.chunks.map((p) => [X(p) - 9, Y(p) - 9, X(p) + 9, Y(p) + 9]);
  rag.docs.forEach((d) => {
    const label = d.id === 'refund' ? 'Refunds, both years' : d.short;
    const w = label.length * 7 + 6;
    for (const i of set.chunks.keys()) {
      // The two refund pages start in almost the same spot, so they share one label.
      if (set.chunks[i].d !== d.id || d.id === 'refund24') continue;
      const [x, y] = [X(rag.map.chunks[i]), Y(rag.map.chunks[i])];
      const spot = [[x + 13, y + 5], [x - 13 - w, y + 5], [x - w / 2, y - 14], [x - w / 2, y + 24]].find(([a, b]) => {
        const r = [a, b - 13, a + w, b + 4];
        return r[0] > 4 && r[2] < W - 4 && r[1] > 4 && r[3] < H - 4 && !taken.some((t) => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]);
      });
      if (spot) { taken.push([spot[0], spot[1] - 13, spot[0] + w, spot[1] + 4]); tags.push({ label, w, x: spot[0], y: spot[1] }); }
      break;
    }
  });
}

export default function MeaningMap() {
  const [qid, setQid] = useState('week6');
  const [hot, setHot] = useState(null);
  const pts = rag.map.chunks;
  const me = rag.map.questions[qid];
  const top = set.scores[qid].map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => x[1]);
  const shown = hot ?? top[0];
  const c = set.chunks[shown];
  return (
    <figure class="lab not-content">
      <label class="pick">Student question
        <select value={qid} onChange={(e) => { setQid(e.currentTarget.value); setHot(null); }}>{rag.questions.map((x) => <option value={x.id} key={x.id}>{x.q}</option>)}</select>
      </label>
      <svg class="map" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Passages placed by meaning, with the question and its three closest passages">
        {top.map((i) => <line key={i} x1={X(me)} y1={Y(me)} x2={X(pts[i])} y2={Y(pts[i])} />)}
        {pts.map((p, i) => (
          <g key={i} class={`dot ${top.includes(i) ? 'near' : ''} ${shown === i ? 'hot' : ''}`} tabIndex={0} role="button" aria-label={doc[set.chunks[i].d].short}
            onPointerEnter={() => setHot(i)} onFocus={() => setHot(i)} onClick={() => setHot(i)}>
            <circle class="hit" cx={X(p)} cy={Y(p)} r="17" /><circle cx={X(p)} cy={Y(p)} r="7" />
          </g>
        ))}
        {tags.filter((g) => g.x > X(me) + 62 || g.x + g.w < X(me) - 62 || g.y < Y(me) - 36 || g.y > Y(me) + 24).map((g) => <text class="tag" key={g.label} x={g.x} y={g.y}>{g.label}</text>)}
        <g class="you"><circle cx={X(me)} cy={Y(me)} r="10" /><text x={X(me)} y={Y(me) - 18} text-anchor="middle">Your question</text></g>
      </svg>
      <div class="lab-foot"><p class="passage"><strong>{doc[c.d].title}</strong>, score {set.scores[qid][shown].toFixed(2)}<br />{c.t}</p></div>
    </figure>
  );
}
