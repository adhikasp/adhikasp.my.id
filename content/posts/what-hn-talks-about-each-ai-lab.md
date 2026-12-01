---
title: "What Hacker News talks about, lab by lab"
date: 2026-11-29T10:00:00+08:00
description: "I read 200k Hacker News comments that name one AI lab. Qwen and Meta get local setups, Anthropic gets coding and limits, OpenAI gets students and search."
tags:
  - "llm"
  - "data"
  - "hackernews"
  - "agent-generated"
toc: true
images:
  - "/images/lab-topics-hero.webp"
imageAlt: "Illustration of ten workbenches in a row, blank cards falling onto them in colour-coded streams, piling up high on the middle benches and staying thin at the ends"
---

After the [last post](/posts/ai-shift-on-hacker-news/) I had every Hacker News comment since 2022 annotated by an LLM judge (17.9M of them). Then I asked a few questions of that data. One of them was how people talk about each model.

I was curious about something else too. When a new model comes out, does it change what the community talks about? Or does the conversation follow the same few themes, and the model name is just swapped in?

So I pulled out every comment that names an AI lab's model and counted what else is in the comment.

![An illustration of ten workbenches in a row, each with a different set of objects on it, blank comment cards falling onto them in blue, orange and green streams and piling up high on the middle benches.](/images/lab-topics-hero.webp)

## How I picked the models

I scraped the model list from [Artificial Analysis](https://artificialanalysis.ai/): about 540 entries, from GPT-3.5 to whatever shipped this month. I folded them into roughly 90 "model lines" (GPT-4, GPT-4o, Claude 3.5, Claude 4.5+, Gemini 2.5, Llama 3, Qwen3 and so on) and wrote loose regexes for each one, so `gpt4`, `gpt-4` and `GPT 4` all count, and so does "sonnet 3.5" or "3.5 sonnet". Words that are also normal English (Gemini, Grok, Phi, Bard, Llama) only count when the comment has some AI context around it.

That gave 570k candidate comments. For 322k (comment, model) pairs, a judge model said whether the comment is really about that model and whether the author is for or against it.

For this post I only kept comments that name models from **one** lab, so a comparison like "Claude vs GPT" doesn't count for both. That left about 200k comments:

| Lab | Comments |
|---|---|
| OpenAI | 127,977 |
| Google | 26,494 |
| Anthropic | 20,998 |
| Meta | 10,431 |
| Qwen | 5,217 |
| Kimi | 2,593 |
| DeepSeek | 2,369 |
| GLM | 2,010 |
| Mistral | 1,482 |
| xAI | 695 |

About 70% of the OpenAI pile is plain "ChatGPT".

## What each lab's comments are about

I made 20 topic groups with keywords (coding, price and limits, students, open weights and local, China, hallucination, copyright and so on) and checked how often each shows up in a lab's comments. Then I divided by how often it shows up in all comments from the same half-year, so a topic that was just hot in 2023 doesn't get credited to whoever was popular in 2023.

![Topic lift by lab](/images/lab-topics-lift.svg)

Some of the rates behind the colours:

- **Open weights and local** shows up in 42% of Qwen comments, 40% of Meta, 38% of Mistral. For OpenAI it is 4%, xAI 4.5%, Anthropic 6%.
- **Price and limits** is 30% of DeepSeek comments, 27% GLM, 26% Kimi, 22% Anthropic. OpenAI 9.5%, Meta 10%, Google 12%.
- **Coding** is 32% of Anthropic comments and **agents and dev tools** 22%. OpenAI is 20% and 14%, Google 18% and 10%, Meta 3% on agents.
- **Students and cheating** is 4.1% for OpenAI and between 0.7% and 1.6% for everyone else. OpenAI also has the most hallucination talk (8.5%).
- **Search** is 7.7% for Google and 7.8% for OpenAI, under 2.5% for most others. Google is also the one with the most images and video (7.7%).
- **Company and leadership** is 14.7% of xAI comments, almost all of it Elon Musk.
- **Copyright** is 8.9% of Meta comments, twice the average. Meta also has the most privacy talk.
- **China** is 12% of Kimi comments, 10% of DeepSeek, 8% of GLM.

The words that stand out most for each lab, after removing the model names themselves:

| Lab | Words |
|---|---|
| OpenAI | human, ask, answer(s), questions, write, language, learn |
| Anthropic | code, plan, max, tokens, coding, frontier, cost, agent, cheaper, usage |
| Google | pro, flash, cli, studio, android, workspace, gmail, nano, cloud |
| Meta | cpp, gpu, open source, weights, license, run, inference, cpu, ram |
| Qwen | local, coder, vram, huggingface, unsloth, quant, gguf, moe |
| DeepSeek | flash, pro, openrouter, cache, providers, ollama, chinese |
| Mistral | ollama, huggingface, thebloke, ram, moe, instruct |
| Kimi | chinese, open, frontier, minimax, distillation, openrouter |
| GLM | flash, opencode, coding plan, openrouter, chinese, open-weight |
| xAI | elon, musk, code fast, cursor, openrouter, heavy |

You can read the product off the word list. OpenAI comments are about humans, questions and answers. Claude comments are about code, plans and tokens. Qwen and Llama comments are about running them on your own GPU. Google comments are about its apps. Grok comments are about Musk.

## Is it the lab, or just the year?

This was the part I was most unsure about. OpenAI dominates early 2023 and Anthropic dominates 2026, so maybe the "lab" differences are just differences in what everybody was talking about at the time.

Two checks.

First, I shuffled the lab labels among comments from the same half-year, 200 times, and measured how spread out the labs' topic rates are. Real labs are about 6x more spread out than shuffled ones (0.385 against 0.066, and the highest shuffle was 0.074).

Second, I took lab-and-year cells with at least 300 comments (25 of them) and measured how different their topic profiles are.

![Distance between topic profiles](/images/lab-topics-distance.svg)

The same lab in a different year looks more like itself than a different lab in the same year. Anthropic 2024 is closer to Anthropic 2026 (0.69) than to OpenAI 2024 (1.11).

So the lab matters more than the year. I wouldn't say the model *causes* the topic though. Qwen and Meta get "run it locally" talk because you can download them. Nobody can run GPT on their laptop, so of course OpenAI doesn't get it. Anthropic gets coding and limits, and my guess is that is because people use Claude through coding tools on a paid plan, though I didn't test that. In every case the conversation seems to follow what you can do with the thing and how you pay for it.

## And how positive is it?

Same comments, the net sentiment from my earlier numbers (share positive minus share negative, among comments with an opinion):

![Net sentiment by lab](/images/lab-net-sentiment.svg)

The five labs at the top are all ones people run themselves or pay by the token. I would not read that as "Qwen is better than Google". The people who write about a self-hosted model have picked it and set it up, which is a friendlier crowd than the one complaining about the chatbot they were handed. OpenAI and Google are where the average user's frustrations (wrong answers, search, privacy) end up.

## Things to keep in mind

- **Topics are keyword groups.** "Chinese", "local" or "plan" can mean other things. I eyeballed the top terms and the lift numbers, not each match.
- **Stance comes from a free judge model** (`pplx-decider-v1.3`). I checked 8 comments by hand and 7 were right. Treat the sentiment numbers as relative.
- **One lab per comment** keeps the comparison clean but drops the comments that are the most interesting for "X vs Y".
- **Small labs have small samples.** xAI is 695 comments, Mistral 1,482. Look at the big gaps only.
- **"ChatGPT" is most of OpenAI.** It is a product and a model name, so OpenAI's profile includes a lot of general-purpose chatbot talk.
- **Era adjustment is by half-year**, which doesn't remove everything.
- 2026 is through November, and later model names (Fable, GPT-5.x and so on) have far fewer comments than the old ones.

Data is the [public HN Parquet dump](/public-service/) plus my own annotation pass. Model names come from Artificial Analysis. An AI agent helped me analyse this and draft the post.
