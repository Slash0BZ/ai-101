import Cases from '../Cases.jsx';

const KINDS = [
  { id: 'api', label: 'Hosted API', hint: 'Pay per token, run nothing' },
  { id: 'own', label: 'Your own GPUs', hint: 'Rented or bought, busy or idle' },
  { id: 'device', label: 'On the device', hint: 'Phone, laptop, car or camera' },
  { id: 'hybrid', label: 'Hybrid', hint: 'Device first, cloud for the rest' },
];
const text = (lines) => <div class="p8-brief">{lines.map((l) => <p key={l}>{l}</p>)}</div>;
const CASES = [
  { kind: 'api', body: text(['Two students are launching a tutoring app next month.', 'They expect somewhere between 50 and 5,000 questions a day, and the quality of the explanations is the product.']),
    why: 'Traffic is unknown and may be tiny, and quality comes first. Paying per token costs almost nothing while nobody shows up, and they can switch models in an afternoon.' },
  { kind: 'device', body: text(['A keyboard suggests the next few words as you type.', 'It runs on every key press, has to work on a plane, and sees everything you write.']),
    why: 'A round trip to a server is too slow for every key press and fails without a connection. The task is small, so a small model is enough, and private messages never leave the phone.' },
  { kind: 'own', body: text(['A hospital group turns recorded visits into draft notes in 40 clinics, all day long.', 'Its contracts say that patient recordings may not leave its own network.']),
    why: 'The rule about data decides it, and steady traffic makes it affordable: the GPUs are busy all day. An open-weight model on the hospital\u2019s own machines fits. A hosted service with the right contract could be an option elsewhere, but not under this rule.' },
  { kind: 'hybrid', body: text(['A phone assistant gets mostly small requests, such as setting timers and summarizing a message.', 'About one in ten is hard, such as planning a five-day trip.']),
    why: 'The small requests can be handled on the phone, fast and free. The hard ones need a model that does not fit there. The difficult part is the router that decides which is which, and it needs its own tests.' },
];
export default () => <Cases kinds={KINDS} cases={CASES} ask="Where should the model run?" label="Where to run it" />;
