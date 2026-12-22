import { useState } from 'preact/hooks';
import data from '../data/languages.json';
import { Seg } from './ui.jsx';

const MODELS = [{ value: 'gpt2', label: 'GPT-2, 2019' }, { value: 'gemma', label: 'Gemma 3, 2025' }];
const most = Math.max(...data.map((d) => d.gpt2));

export default function Languages() {
  const [m, setM] = useState('gpt2');
  return (
    <figure class="lab not-content">
      <Seg label="Tokenizer" options={MODELS} value={m} onChange={setM} />
      <div class="langs">
        {data.map((d) => (
          <div class="lang" key={d.lang}>
            <b>{d.lang}</b>
            <p lang={d.code} dir={d.code === 'ar' ? 'rtl' : 'ltr'}>{d.text}</p>
            <span class="track"><span style={{ width: `${(d[m] / most) * 100}%` }} /></span>
            <output>{d[m]}</output>
          </div>
        ))}
      </div>
      <figcaption>{m === 'gpt2' ? 'Tokens needed for the same sentence. This tokenizer learned its pieces mostly from English pages.' : 'A newer tokenizer with a vocabulary five times as large, built for many languages. The gap nearly closes.'}</figcaption>
    </figure>
  );
}
