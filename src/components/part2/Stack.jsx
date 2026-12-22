import { useState } from 'preact/hooks';

const PARTS = [
  { t: 'Tokens', s: 'The capital of Australia is', d: 'The text arrives as tokens, each one a number from the vocabulary.' },
  { t: 'Embeddings', s: 'one vector per token', d: 'Each token is looked up in a table and becomes a vector. In GPT-2 Large that is 1,280 numbers. Its position is added here too.' },
  { t: 'Attention', s: 'words read each other', loop: true, d: 'Every token collects information from earlier tokens. GPT-2 Large has 20 heads in each layer, so 20 kinds of looking happen side by side.' },
  { t: 'Feed-forward', s: 'each word is worked on alone', loop: true, d: 'A small neural network processes each token by itself. Much of what the model knows about the world seems to be stored in these weights.' },
  { t: 'Scores', s: 'one per word in the vocabulary', d: 'The last vector is compared with every token in the vocabulary. Softmax turns the scores into chances, and one token is drawn.' },
];

export default function Stack() {
  const [i, setI] = useState(2);
  const b = (k) => <button type="button" aria-pressed={i === k} onClick={() => setI(k)}><strong>{PARTS[k].t}</strong><small>{PARTS[k].s}</small></button>;
  return (
    <figure class="lab not-content">
      <div class="p2-stack">
        {b(0)}{b(1)}
        <div class="loopbox">{b(2)}{b(3)}<span>One layer. GPT-2 Large repeats it 36 times.</span></div>
        {b(4)}
      </div>
      <p class="p2-say" aria-live="polite">{PARTS[i].d}</p>
    </figure>
  );
}
