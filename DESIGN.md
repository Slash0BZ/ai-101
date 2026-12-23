# Course design

Who this course is for, what it has to do, and why it is built the way it is. Read this before you add or change a lesson. [README.md](README.md) covers how to do it.

The first three sections are requirements from the course owner, [Slash0BZ](https://github.com/Slash0BZ), so ask before changing them. "How the lessons meet these requirements" lists design choices made while building the course. Those can change if something else meets the requirements better.

## Who it is for

Computer science undergraduates who can program to some extent and have no background in AI or language models. They study on their own, not in a taught class.

## What it is for

The course prepares these students to become great AI engineers. Coding agents will do most of the coding. People will need to understand a system well enough to tell right from wrong and to decide what to do next. The course teaches that understanding, both intuitive and technical.

## Requirements

1. **Do not start from machine learning basics or history.** Start from today's models.
2. **Keep actual coding to a minimum.** Teach how things work, not how to program them.
3. **Judging only, no labs.** All practice happens on the page, and there are no optional labs either.
4. **Go from the starting point to the frontier.** Cover all the advanced AI technology and tools that a full-stack AI engineer needs.
5. **Choose breadth over niche detail.** Cover the notions, concepts and terms of the field, including the newest. The owner's examples are Skydive (live computer use), full-duplex voice and robotics.
6. **Teach core knowledge only.** Cut anything an AI engineer may not need.
7. **Avoid anything over-engineered or that feels AI-written.** This applies to the lesson plan and to the lessons. Use the field's standard terms, and do not push every lesson through the same template. The text should be clear, easy to follow and sound like a person wrote it, in both languages.
8. **Make it look good and make it interactive.** Layouts and visualizations are there to build intuition and understanding.
9. **Publish it as static pages** from this repository. The course is free. (The xkcd comic in the agent security lesson may only be used on that condition.) Each part goes live when it is ready.
10. **Favor no single AI provider.** Take examples from several.
11. **Offer the whole course in Chinese too.** It is for Chinese American readers who are fluent in English and read faster in Chinese. Technical terms stay in English. The rest says the same thing in native Chinese and is not a plain translation.

## How the lessons meet these requirements

| Choice | Why |
| --- | --- |
| The first lessons put a working language model in front of the reader. How models are built comes in Part 2. | Theory is easier to follow once the reader has seen what it explains (requirement 1). |
| A lesson opens with a question to answer before reading on. | Readers have to think, not only watch. |
| When a figure shows a model's output, it was recorded from a real model, never invented. | Without labs, this is how readers get to judge real AI behavior, mistakes included (requirement 3). It also keeps the pages static, with no accounts or API keys. |
| Every verdict on a model's answer follows a written rule, shown next to it. | The owner asked for objective grading. A reader can check the verdict instead of agreeing with it. |
| Readers may see short traces, queries or configurations, but never write code. | These are things an engineer is asked to judge (requirement 2). |
| Each lesson gives the standard term first, then plain words, and ends with "Words to know". | Readers can follow the field's own vocabulary (requirements 5 and 7). |
| Quizzes appear only where they teach something the figures do not. | Fixed quizzes made the first lessons feel templated (requirement 7). |
| Each part has its own figure color, and yellow always means that the reader decides. | Fifty lessons in one color get monotonous, and the color shows where you are (requirement 8). |
| Some lessons hold one short true story or famous figure, next to the idea it proves. | It adds fun and a sense of history, while the course still starts from today's models (requirement 1). |
| "Know whether it works" comes before retrieval and agents. | Readers can tell better from worse before they meet larger systems. |
| Agent security comes right after "The harness". | Readers know the risks before they meet computer use and agents that run on their own. |
| Agent frameworks are explained by what they do, without tutorials. | Readers learn the names and the role, not one library's code (requirements 2 and 5). |
| Recorded prompts and model answers stay in English in the Chinese version. | They are evidence, and a translation would no longer show what the model wrote (requirement 11). |
| Products and frontier models are examples, with a date and a source. | The lesson still holds when the product changes. |

The 50 lessons, in order, are in [`src/course.mjs`](src/course.mjs).

## Check a lesson against this

- Could a student with no AI background follow it from the lessons before it?
- Does an AI engineer need everything in it?
- Does it name the terms a reader will meet elsewhere?
- Do the figures help the reader understand something that text alone would not?
- After reading it, what can the reader judge that they could not judge before?
