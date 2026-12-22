import Cases from '../Cases.jsx';

const KINDS = [
  { id: 'prompt', label: 'Prompt', hint: 'It can do this. Ask better.' },
  { id: 'retrieve', label: 'Retrieve', hint: 'It lacks a fact. Hand it over.' },
  { id: 'tune', label: 'Fine-tune', hint: 'It lacks a habit. Practice.' },
];
const text = (lines) => <div class="p8-brief">{lines.map((l) => <p key={l}>{l}</p>)}</div>;
const CASES = [
  { kind: 'retrieve', body: text(['The campus assistant does not know this week\u2019s dining menu.', 'Someone proposes to fine-tune the model on the menu every Monday.']),
    why: 'The menu is a set of facts that change. Look it up and put it in the prompt. A tuned model would still mix in last week\u2019s menu, could not say where an answer came from, and would need new training every Monday.' },
  { kind: 'prompt', body: text(['A large model writes event announcements for the campus calendar.', 'They are good, but twice as long as the calendar allows. Nobody has told the model about the limit.']),
    why: 'The model can write shorter text. It was never asked. Add the limit and one example of a good announcement, then look again.' },
  { kind: 'tune', body: text(['A small model sorts 200,000 messages a day into 40 categories.', 'With a long prompt full of rules it gets 81% right. You have 20,000 messages that staff sorted by hand.']),
    why: 'This is a narrow, stable task with many good examples and a lot of traffic. Tuning puts the rules into the model, so the prompt gets short and every one of the 200,000 calls gets cheaper.' },
  { kind: 'prompt', body: text(['You want a chatbot to answer in the voice of your museum.', 'You have a style guide of two pages, 12 sample answers and no users yet.']),
    why: 'Two pages and 12 samples fit easily in a prompt, and the style will change once real visitors use it. Tune later, if the prompt turns out to be too long, too slow or not reliable enough.' },
];
export default () => <Cases kinds={KINDS} cases={CASES} ask="What would you try first?" label="What to try first" />;
