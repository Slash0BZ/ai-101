# AI 101

An interactive course on how modern AI systems work, for computer science undergraduates who can program a little and have never studied AI. Coding agents will write most of the code, so the course teaches readers to judge whether it is right and to choose what to do next.

[DESIGN.md](DESIGN.md) explains who the course is for, what it has to do and why it is designed this way. Read it before you add or change a lesson.

The course has 50 lessons in ten parts. All of them are on the [course map](https://slash0bz.github.io/ai-101/), in English and in [Chinese](https://slash0bz.github.io/ai-101/zh/).

## Run it locally

You need Node 22.23.4 or later.

```
npm install
npm run dev
```

`npm run build` writes the static site to `dist/`.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/course.mjs` | The course: every part and lesson, in order, with its title and slug |
| `src/content/docs/lessons/` | One MDX file per lesson |
| `src/components/` | The interactive figures |
| `src/data/` | Recorded model output that the figures show |
| `src/styles/` | The look of the site |
| `src/content/docs/zh/` | The Chinese lessons, one MDX file for each English one |
| `src/i18n/` | The Chinese text of the figures, and the code that merges it in |
| `scripts/` | Tools for the Chinese version |
| `recordings/` | The scripts that produced `src/data/` |

## How a lesson is built

A lesson opens with a question to answer before reading on, explains the topic around one or more interactive figures, and ends with "Words to know", the standard terms in plain words. Colored panels are for experimenting, and each part has its own color: set `--hue` for the part in `src/styles/theme.css`, and use `--lab`, `--lab-raise`, `--lab-line`, `--lab-soft` and `--lab-dark` in styles, never a fixed blue. Yellow panels ask the reader to commit to an answer.

Every verdict on a model's answer needs a written rule that two people would apply the same way. Show the rule next to the verdict, and keep it in the recording script. For the help assistant, use the three checks in `recordings/part5/rules.py`.

Vary the exercise at the end of a lesson. Do not use the same kind of quiz in neighboring lessons.

- Write the way you would explain it to a colleague. Use contractions and let sentences vary in length. Leave out sentences that only announce what comes next ("Three things are worth noticing") and closing lines that sound like a slogan ("X is a request, Y is a wall"). The Chinese version has its own rules in `src/i18n/zh/STYLE.md`.
- Use the standard term first, then explain it.
- Add a quiz (`Judge` or `NextStep`) only when it teaches something the figures do not. Vary which answer is right.
- Include current products and frontier models as examples, with a date and a source.
- Name other lessons by title, not by number, because numbers change.

- To name another lesson, use `<Lesson to="its-slug" />` from `src/components/Lesson.astro`. It turns into a link when that lesson is published.

Numbers and answers in the figures come from real model runs. See [recordings/README.md](recordings/README.md).

### Stories and famous figures

A true story or a famous figure goes in `<Story year="1907" title="…">` from `src/components/Story.astro`.

- Use at most one per lesson, about 100 words long.
- Put it next to the idea it proves, and never before the reader's own guess.
- Give the year and link the source. End with what it means for the lesson.
- Check every fact and number at the source.
- Reuse a picture only if its license allows it, and credit it under "Where these numbers come from".

## Add a lesson

Add `src/content/docs/lessons/<slug>.mdx`, with the slug and title from `src/course.mjs`. The front matter needs `title`, `description` and `question`. The course map, the sidebar and the lesson number update by themselves. Restart `npm run dev` to see a new lesson in the sidebar.

Shared building blocks are in `src/components/ui.jsx` (`Predict`, `Judge`, `NextStep`, `Terms`, `Seg`, `Slider`) and `src/styles/figures.css`. The Part 1 lessons and "RAG end to end" show how they are used.

Then add the Chinese lesson, as described in "The Chinese version".

### Working on several parts at once

Each part keeps its files to itself, so that parts can be built side by side. For part 7:

| What | Where |
| --- | --- |
| Figures | `src/components/part7/` |
| Recorded data | `src/data/part7/` |
| Styles | `src/styles/part7.css`, loaded automatically. Styles apply to the whole site, so start every class name with `p7-` |
| Recording scripts and how to run them | `recordings/part7/`, with its own `README.md` |

Leave the shared files alone: `src/course.mjs`, `ui.jsx`, `figures.css`, `theme.css`, `package.json` and the files of other parts. If a part needs a variation of a shared component, make a copy in its own folder. Part 1 and "RAG end to end" are older than this rule, so their figures and data sit directly in `src/components/` and `src/data/`.

Every push to `main` publishes the site. Work on a branch named after the part, such as `part7`. Before merging, rebase on `main` and run `npm run build`.

## The Chinese version

Every lesson also exists in Chinese under `/zh/`, and the language picker in the header switches between the two. [src/i18n/zh/STYLE.md](src/i18n/zh/STYLE.md) says who it is for and how to write it. Read it first: technical terms stay in English, and the text is rewritten in Chinese, not translated sentence by sentence.

| What | Where |
| --- | --- |
| Lesson text | `src/content/docs/zh/lessons/<slug>.mdx`. Import figures from `src/zh/components/` instead of `src/components/`. |
| Lesson and part titles | `src/i18n/zh/course.mjs` |
| Text inside figures | `src/i18n/zh/components/` and `src/i18n/zh/data/`: the English line, then the Chinese line |

A figure has one source, in `src/components/`. The build copies it to `src/zh/` with the Chinese text put in. That folder is generated and not in git, so never edit it.

When an English lesson changes, make the same change in its Chinese file. When the text in a figure changes, the build warns about each Chinese line that no longer matches and shows the English until you fix it:

```
node scripts/zh.mjs check              # which translations no longer match the English
node scripts/zh.mjs list part3/Turns   # every text in a figure, numbered, with its Chinese
node scripts/zh.mjs fill               # reads "@part3/Turns", then lines such as "3|中文"
node scripts/zh.mjs missing            # text without Chinese; most of it is meant to stay English
node scripts/check-pages.mjs           # compares each Chinese lesson with the English one
```

Keep every `{…}` and `${…}` exactly as it is in the English.
