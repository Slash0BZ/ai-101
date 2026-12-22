# AI 101

An interactive course on how modern AI systems work, for computer science undergraduates who can program a little and have never studied AI. Coding agents will write most of the code, so the course teaches readers to judge whether it is right and to choose what to do next.

The course has 50 lessons in ten parts. Part 1 (lessons 1 to 5) and lesson 23, "RAG end to end", are ready.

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
| `src/content/docs/lessons/` | One MDX file per lesson |
| `src/components/` | The interactive figures |
| `src/data/` | Recorded model output that the figures show |
| `src/styles/` | The look of the site |
| `recordings/` | The scripts that produced `src/data/` |

## How a lesson is built

A lesson opens with a question to answer before reading on, explains the topic around one or more interactive figures, and ends with "Words to know", the standard terms in plain words. Blue panels are for experimenting. Yellow panels ask the reader to commit to an answer.

- Use the standard term first, then explain it.
- Add a quiz (`Judge` or `NextStep`) only when it teaches something the figures do not. Vary which answer is right.
- Include current products and frontier models as examples, with a date and a source.
- Name other lessons by topic, not by number, because numbers change.

Numbers and answers in the figures come from real model runs. See [recordings/README.md](recordings/README.md).
