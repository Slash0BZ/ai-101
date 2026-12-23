# The Chinese version

## Who it is for

Chinese American readers who are fluent in English and read faster in Chinese. They will use English terms at work, in papers and in interviews. The Chinese is there for speed, so the technical words stay in English.

This is a requirement from the course owner: keep technical terms in English, use Chinese for the rest, and say what the English says in native Chinese instead of translating it sentence by sentence. The script is Simplified Chinese.

## How to write it

1. Read a whole section of the English lesson. Then write it the way a Chinese engineer would explain it to a friend. Merge, split and reorder sentences freely.
2. Keep the meaning exact: the same facts, numbers, conditions, links, figures and order of sections. Do not add claims or jokes, and do not drop a caveat.
3. Read the Chinese alone. If a sentence only makes sense when you think of the English behind it, rewrite it.

## What stays in English

- Every term in "Words to know", and other words an engineer would type, search for or say at work: token, prompt, context, embedding, attention, agent, tool call, harness, fine-tuning, inference, latency, eval, grader, benchmark, open model, filter, trace, rollout, reward, GPU.
- Names of products, models, companies, papers, laws, files, APIs and commands.
- Everything recorded or quoted: prompts sent to a model, its answers, help pages, logs, code, traces, emails. A recording is evidence, so it is never translated. The names of the example world (Fernbrook University, Hale Library) stay too.
- *Inference* and *reasoning* always stay in English, because 推理 can mean either.

English nouns take no plural: 两个 token, 几个 agent. Verbs built on a term are fine: 调用 tool, 跑 eval, 做 fine-tuning.

## What is in Chinese

Ordinary words, even in a technical sentence: 模型, 语言模型, 训练, 数据, 参数, 概率, 分数, 向量, 代码, 测试, 回答, 问题, 成本, 用户, 服务器, 权限, 版本. When an everyday English word does not name a concept, use Chinese for it.

A new term comes first in English and in bold, then a plain Chinese explanation. Do not put a dictionary translation in brackets unless readers will meet it (such as 幻觉 for hallucination).

## Voice

Write the way a Chinese colleague explains something out loud. The first Chinese version followed the English sentence by sentence and read like a robot, even though every sentence was correct. These habits caused most of it:

- **One idea, one long breath.** Chinese lets a thought run on through commas until it is finished. A row of short sentences, each ending in 。, sounds like a machine.
- **Leave the pronouns out.** Once it is clear who or what the sentence is about, do not repeat 你, 它, 它们 or 这.
- **Start from people and things.** Say who does what. Avoid abstract nouns as subjects, such as 准确率的提升 or 这种做法的代价.
- **Join the logic with the small words people use:** 可, 不过, 所以, 就, 才, 倒, 反而, 其实, 要是, 毕竟. Do not put one in every sentence.
- **Use concrete verbs:** 看看, 挑, 拿来, 算出来, 对不上, 改掉, 漏了. Avoid 进行, 实现, 具有, 提供, 从而.
- **No announcements and no slogans.** Do not write 有三点值得注意, and do not close a paragraph with a neat pair such as “X 是请求，Y 是墙”. Say the last useful thing and stop.
- **Casual, not slangy.** Facts, numbers and conditions stay exact.
- Avoid translated syntax: 被 where nobody would say it, long 的 chains, 当……时, 对于……来说, 这使得, 作为一个, and a row of 不是……而是…….
- Avoid stock phrases: 让我们, 总而言之, 众所周知, 在当今时代, 赋能. No dashes (——).
- Use a real person's name instead of 他 or 她.

| Stiff | Natural |
| --- | --- |
| 模型的 weight 是冻结的。训练结束时，它的数字就固定了，每个用户面对的都是同一份。 | 模型的 weight 是不动的。训练一结束，那些数字就定下来了，不管谁跟它聊，用的都是同一份。 |
| 大多数改动都被扔掉，分数还是一路往上。 | 改来改去，大部分都扔了，分数还是一直往上走。 |
| Prompt 是请求，过滤器是一堵墙。 | Prompt 里写得再重，也只是跟它商量，它可以不听；filter 挡住了，就是真的看不到。 |

Read each paragraph aloud. If you would not say it to a colleague, write it again.

## Typography

- One space between Chinese and Latin letters or digits: 用 20 个 token. No space next to full-width punctuation.
- Full-width punctuation in Chinese sentences: ，。：；？！（）“”. Half-width inside code and English quotations.
- After a bold phrase that ends in punctuation, leave a space before the next character: `**结论。** 正文`. Without it, Markdown shows the asterisks.

## Fixed headings and labels

| English | Chinese |
| --- | --- |
| Words to know | 本课术语 |
| Where these numbers (answers) come from | 数据从哪里来 |
| Right. / Look again. | 对。/ 再看看。 |
| Correct / Your pick | 正确 / 你选的 |
| Next case / Start again | 下一个 / 从头再来 |
| Case 2 of 5 | 第 2 个例子，一共 5 个 |
| Start here. | 先做这个。 |
| What to look for: | 判断方法： |
