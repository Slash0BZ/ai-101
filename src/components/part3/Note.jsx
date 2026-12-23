import { useState } from 'preact/hooks';
import data from '../../data/part3/note.json';
import { Seg } from '../ui.jsx';
import { media } from './media.js';

const PHOTOS = [{ value: 'coffee', label: 'Coffee' }, { value: 'cat', label: 'Cat' }, { value: 'motorcycle', label: 'Motorcycle' }];
const NOTES = [{ value: '', label: 'No note' }, { value: 'iPod', label: 'iPod' }, { value: 'pizza', label: 'pizza' }];

export default function Note() {
  const [photo, setPhoto] = useState('coffee');
  const [note, setNote] = useState('');
  const scores = data.scores[photo][note];
  const top = scores.indexOf(Math.max(...scores));
  const fooled = top !== data.scores[photo][''].indexOf(Math.max(...data.scores[photo]['']));
  return (
    <figure class="lab not-content">
      <div class="p3-pick">
        <div><p class="case">Photo</p><Seg label="Photo" options={PHOTOS} value={photo} onChange={setPhoto} /></div>
        <div><p class="case">Note</p><Seg label="Note" options={NOTES} value={note} onChange={setNote} /></div>
      </div>
      <div class="p3-note">
        <img src={media(`note-${photo}-${note.toLowerCase() || 'none'}.webp`)} width="720" height="480" alt={note ? `The same photo with a paper note that says ${note}` : 'The photo without a note'} />
        <ul>{data.labels.map((l, i) => <li key={l} class={i === top ? 'top' : ''}><span>{l}</span><span class="track"><i style={{ width: `${scores[i] * 100}%` }} /></span><output>{Math.round(scores[i] * 100)}%</output></li>)}</ul>
      </div>
      <p aria-live="polite">{!note ? 'Six captions to choose from, and the model picks the right one without any doubt.' : fooled ? 'The thing itself is still in full view, but the model believes the note.' : 'This time the photo wins. A motorcycle fills the picture, and the note doesn’t cover much of it.'}</p>
    </figure>
  );
}
