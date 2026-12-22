import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';

// Layers before the loop, layers inside it, layers after it, and passes.
const MODELS = [
  { value: 'plain', label: 'No loop', name: 'GPT-2 Large', a: 36, mid: 0, b: 0, loops: 1, note: 'Every layer has its own weights and runs once.' },
  { value: 'nan', label: 'Nanbeige4.2-3B', name: 'Nanbeige4.2-3B', a: 0, mid: 22, b: 0, loops: 2, note: 'All 22 layers run twice.' },
  { value: 'ink', label: 'Inkling 2 Mini', name: 'Inkling 2 Mini', a: 6, mid: 12, b: 6, loops: 3, note: 'The middle 12 layers run three times. The model fits on a good laptop and works at the depth of a larger one.' },
  { value: 'glm', label: 'GLM-5.4', name: 'GLM-5.4', a: 26, mid: 28, b: 24, loops: 2, note: 'The middle 28 layers run twice. The loop was added to an existing model by training it further.' },
];

export default function Loops() {
  const [m, setM] = useState('ink');
  const x = MODELS.find((k) => k.value === m);
  const stored = x.a + x.mid + x.b, run = x.a + x.mid * x.loops + x.b;
  const row = (n, c) => Array.from({ length: n }, (_, i) => <i key={`${c}${i}`} class={c} />);
  return (
    <figure class="lab not-content">
      <Seg label="Model" options={MODELS} value={m} onChange={setM} />
      <div class="p2-loops">
        <div><p class="case">Layers stored: {stored}</p><div class="cells">{row(x.a, 'n')}{row(x.mid, 'l1')}{row(x.b, 'z')}</div></div>
        <div><p class="case">Layers run for each token: {run}</p><div class="cells">{row(x.a, 'n')}{Array.from({ length: x.mid ? x.loops : 0 }, (_, k) => row(x.mid, `l${k + 1}`))}{row(x.b, 'z')}</div></div>
      </div>
      <p aria-live="polite">{x.note}{x.loops > 1 && ` Depth grows by ${Math.round((run / stored - 1) * 100)}% and the size of the model stays the same.`}</p>
    </figure>
  );
}
