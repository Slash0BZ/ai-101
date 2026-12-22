import { useState } from 'preact/hooks';
import data from '../../data/part2/photos.json';

const files = import.meta.glob('../../data/part2/photo-*.webp', { eager: true, import: 'default' });
const src = (n) => files[`../../data/part2/photo-${n}.webp`].src;
const ALT = { cat: 'A tabby cat', coffee: 'A cup of coffee', rocket: 'A rocket lifting off', coins: 'Rows of old coins', motorcycle: 'A motorcycle in a garage', galaxies: 'Galaxies in deep space', moon: 'Craters on the moon', grass: 'A lawn from above' };
const NOTE = { 'a dog': 'There is no dog here, so nothing scores well. The search still has a first place: something is always closest. The low score is the only warning.', money: 'Right, but only just. The lawn is close behind.', 'something warm to drink': 'The caption never says “coffee”.' };

export default function Photos() {
  const [c, setC] = useState(1);
  const cap = data.captions[c];
  const order = cap.scores.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
  return (
    <figure class="lab not-content">
      <div class="p2-chips" role="group" aria-label="Caption">{data.captions.map((x, i) => <button type="button" key={x.text} aria-pressed={i === c} onClick={() => setC(i)}>{x.text}</button>)}</div>
      <div class="p2-photos">{data.photos.map((n, i) => (
        <div key={n} class={order[0] === i ? 'top' : ''}>
          <img src={src(n)} alt={ALT[n]} width="400" height="300" loading="lazy" />
          <span class="track"><span style={{ width: `${Math.max(0, cap.scores[i]) / 0.34 * 100}%` }} /></span><b>{cap.scores[i].toFixed(2)}</b>
        </div>
      ))}</div>
      <p aria-live="polite">{NOTE[cap.text] ?? 'The words and the right photo point in nearly the same direction. The outlined photo is the best match.'}</p>
    </figure>
  );
}
