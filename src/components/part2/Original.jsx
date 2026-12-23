import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import diagram from '../../data/part2/transformer-2017.png';

const VIEWS = [
  { value: 'all', label: 'As published', d: 'This model translated from one language into another. The left column reads the sentence, and the right column writes the translation. “N×” means that the box is repeated. In the paper, N was 6.' },
  { value: 'gpt', label: 'What GPT keeps', d: 'GPT has only one text to read and continue, so it drops the faded parts. Read what is left from bottom to top: embedding, attention, feed-forward, scores. These are the parts you just tapped.' },
];

export default function Original() {
  const [v, setV] = useState('all');
  return (
    <figure class="p2-original not-content">
      <Seg label="Which parts to show" options={VIEWS} value={v} onChange={setV} />
      <div class="sheet" data-view={v}>
        <img src={diagram.src} width="1520" height="2239" alt="Diagram with two columns of stacked boxes. Left: input embedding, multi-head attention, feed forward. Right: output embedding, masked multi-head attention, multi-head attention fed by the left column, feed forward, linear, softmax." />
        <svg viewBox="0 0 1520 2239" aria-hidden="true"><path d="M0 0H796V2239H0ZM796 806H1322V1134H796Z" /></svg>
      </div>
      <figcaption aria-live="polite">{VIEWS.find((x) => x.value === v).d}</figcaption>
    </figure>
  );
}
