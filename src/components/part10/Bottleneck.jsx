import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';

// Rough times in hours, for illustration.
const FIELDS = [
  { value: 'code', label: 'Speeding up code', think: 6, test: 0.1, unit: 'the benchmark runs' },
  { value: 'train', label: 'Training a model', think: 24, test: 48, unit: 'the training run finishes' },
  { value: 'lab', label: 'Chemistry', think: 40, test: 160, unit: 'the samples are made and measured' },
  { value: 'clinic', label: 'A new medicine', think: 700, test: 17500, unit: 'patients are treated and followed' },
];
const UP = [1, 2, 5, 10, 20, 50, 100, 1000];
const long = (h) => (h < 1 ? `${Math.max(1, Math.round(h * 60))} min` : h < 48 ? `${+h.toFixed(1)} h` : h < 24 * 60 ? `${Math.round(h / 24)} days` : `${(h / 8760).toFixed(1)} years`);

export default function Bottleneck() {
  const [id, setId] = useState('code');
  const [a, setA] = useState(0);
  const [b, setB] = useState(1);
  const f = FIELDS.find((x) => x.value === id);
  const before = f.think + f.test, think = f.think / UP[a], test = f.test / b, after = think + test, gain = before / after;
  const Row = ({ label, t, e }) => (
    <div><b>{label}</b><span class="bar2"><i class="think" style={{ width: `${(t / before) * 100}%` }} /><i class="test" style={{ width: `${(e / before) * 100}%` }} /></span><output>{long(t + e)}</output></div>
  );
  return (
    <figure class="lab not-content">
      <Seg label="Field" value={id} onChange={setId} options={FIELDS} />
      <div class="p10-cycle">
        <Row label="Before" t={f.think} e={f.test} />
        <Row label="Now" t={think} e={test} />
      </div>
      <p class="legend"><span><i class="p10-k-goal2" />Thinking, coding and writing</span><span><i class="p10-k-main" />Waiting until {f.unit}</span></p>
      <div class="sliders">
        <Slider label="AI does the thinking and coding faster" min={0} max={UP.length - 1} step={1} value={a} onInput={setA} format={(v) => `${UP[v]}×`} />
        <Slider label="Tests run faster" min={1} max={10} step={1} value={b} onInput={setB} format={(v) => `${v}×`} />
      </div>
      <p class="p10-result" aria-live="polite"><strong>Progress is {gain < 10 ? gain.toFixed(1) : Math.round(gain)}× faster.</strong> {UP[a] === 1 && b === 1 ? 'Move the first slider and compare the four fields.' : `However good the AI gets, this field cannot go past ${(before / test) < 10 ? (before / test).toFixed(1) : Math.round(before / test)}× while a test takes ${long(test)}.`}</p>
    </figure>
  );
}
