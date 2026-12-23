import { useEffect, useState } from 'preact/hooks';
import { load, encode } from './bpe.js';
import { Seg } from './ui.jsx';

const SAMPLES = [
  { value: 'note', label: 'A sentence', text: 'The library closes at midnight on Thursday.' },
  { value: 'word', label: 'Rare words', text: 'The librarian photocopied antidisestablishmentarianism.' },
  { value: 'code', label: 'Code', text: 'def refund(week, paid):\n    return paid * 0.6 if week == 2 else 0' },
  { value: 'nums', label: 'Numbers', text: 'Call 5550148 before 11:45 and quote 20260914.' },
  { value: 'user', label: 'A username', text: 'Please repeat the name SolidGoldMagikarp.' },
  { value: 'hindi', label: 'Hindi', text: 'पुस्तकालय आधी रात तक खुला है।' },
];

export default function Tokenizer() {
  const [text, setText] = useState(SAMPLES[0].text);
  const [merges, setMerges] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { load().then((m) => setMerges(() => m), () => setFailed(true)); }, []);
  const tokens = merges ? encode(text, merges) : [];
  const chars = [...text].length;
  return (
    <figure class="lab not-content">
      <Seg label="Example text" options={SAMPLES} value={SAMPLES.find((s) => s.text === text)?.value} onChange={(v) => setText(SAMPLES.find((s) => s.value === v).text)} />
      <label class="field"><span>Type anything</span>
        <textarea rows="3" maxLength={600} spellcheck={false} value={text} onInput={(e) => setText(e.currentTarget.value)} />
      </label>
      <div class="toks" aria-label="The text cut into tokens">
        {tokens.map((t, i) => <span key={i} class={t.text === null ? 'part' : ''}>{t.text === null ? '\u25e6' : t.text.replace(/ /g, '\u00b7').replace(/\n/g, '\u21b5')}</span>)}
        {!merges && <span class="wait">{failed ? 'The tokenizer did not load. Refresh the page to try again.' : 'Loading the tokenizer'}</span>}
      </div>
      <figcaption aria-live="polite">{merges && <><strong>{tokens.length} {tokens.length === 1 ? 'token' : 'tokens'}</strong> for {chars} characters. A dot stands for a space.{tokens.some((t) => t.text === null) && ' A small circle is a token that holds only part of one character.'}</>}</figcaption>
    </figure>
  );
}
