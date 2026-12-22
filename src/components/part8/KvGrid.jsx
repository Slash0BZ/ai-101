import { useState } from 'preact/hooks';
import speed from '../../data/part8/speed.json';
import { Seg, Slider } from '../ui.jsx';

const PROMPT = ['The', 'library', 'closes', 'at'];
const OUT = ['8', 'pm', 'on', 'Saturday', 'and', 'Sunday', '.'];
const ALL = [...PROMPT, ...OUT];

export default function KvGrid() {
  const [on, setOn] = useState(true);
  const [step, setStep] = useState(3);
  // Step 1 reads the prompt. Every later step reads what is new, or everything again.
  const row = (s) => Array.from({ length: PROMPT.length + s - 1 }, (_, i) => (s > 1 && on && i < PROMPT.length + s - 2 ? 'kept' : 'work'));
  const total = (useCache) => { const n = PROMPT.length; return useCache ? n + step - 1 : Array.from({ length: step }, (_, i) => n + i).reduce((a, b) => a + b, 0); };
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="KV cache" options={[{ value: true, label: 'With a KV cache' }, { value: false, label: 'Without' }]} value={on} onChange={setOn} /></div>
      <Slider label="Tokens written" min={1} max={OUT.length} step={1} value={step} onInput={setStep} />
      <div class="p8-kv" role="img" aria-label={`${total(on)} tokens processed after ${step} steps`}>
        {OUT.map((w, s) => (
          <div key={w} class={s < step ? '' : 'later'}>
            <span class="cells">{ALL.slice(0, -1).map((t, i) => <i key={i} class={s < step ? row(s + 1)[i] ?? '' : ''}>{i < PROMPT.length + s ? t : ''}</i>)}</span>
            <b>{s < step ? w : ''}</b>
          </div>
        ))}
      </div>
      <p class="legend"><span><i class="new" />processed in this step</span><span><i class="p8-kept" />read from the cache</span></p>
      <p aria-live="polite"><strong>{total(on)} tokens processed</strong> to write {step}. {on ? `Without the cache it would be ${total(false)}.` : `With the cache it would be ${total(true)}.`} We timed the real thing with a {speed.kv.prompt}-token prompt and {speed.kv.write} tokens written: {speed.kv.on} seconds with the cache and {speed.kv.off} without.</p>
    </figure>
  );
}
