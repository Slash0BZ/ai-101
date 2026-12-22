// Count tokens per language and split words into tokens, for lesson 3.
// Usage: node count_tokens.mjs ../models/gemma3-1b.gguf out/tokens.json   (needs js-tiktoken for the GPT-2 counts)
import fs from 'node:fs';
import { getEncoding } from 'js-tiktoken';
import { getLlama } from 'node-llama-cpp';

const [, , modelPath, outPath] = process.argv;
const llama = await getLlama({ gpu: false });
const model = await llama.loadModel({ modelPath, vocabOnly: true });
const gpt2 = getEncoding('gpt2');

const sentences = {
  English: 'The library is open until midnight on Thursday.',
  Spanish: 'La biblioteca está abierta hasta la medianoche el jueves.',
  French: 'La bibliothèque est ouverte jusqu’à minuit le jeudi.',
  Chinese: '图书馆星期四开放到午夜。',
  Japanese: '図書館は木曜日の夜12時まで開いています。',
  Arabic: 'المكتبة مفتوحة حتى منتصف الليل يوم الخميس.',
  Hindi: 'पुस्तकालय गुरुवार को आधी रात तक खुला रहता है।',
};
const words = `strawberry raspberry banana mississippi bookkeeper committee parallel cinnamon occurrence assessment librarian
  dormitory registration enrollment accommodation scholarship semester professor curriculum dissertation undergraduate photocopier`.split(/\s+/);

// The words are split inside quotation marks, because that is how the question shows them to the model.
const split = (word) => model.tokenize(`"${word}"`).map((t) => model.detokenize([t]).replaceAll('"', '')).filter(Boolean);
fs.writeFileSync(outPath, JSON.stringify({
  languages: Object.entries(sentences).map(([lang, text]) => ({ lang, text, gpt2: gpt2.encode(text).length, gemma: model.tokenize(text).length })),
  words: Object.fromEntries(words.map((w) => [w, split(w)])),
}, null, 1));
process.exit(0);
