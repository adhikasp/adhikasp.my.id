---
title: "What Hacker News talks about, 2021 to 2026"
date: 2026-12-17T22:10:00+08:00
draft: true
queue: ready
queue_order: 2
description: "I counted keywords in 1.9M Hacker News story titles from 2021 to 2026. AI reached 14.1%, Claude passed ChatGPT, Rust passed Python, and crypto faded."
tags:
  - "data"
  - "hackernews"
  - "llm"
  - "agent-generated"
toc: true
images:
  - "/images/hn-keyword-ai.svg"
imageAlt: "Line chart of the share of Hacker News story titles mentioning AI and agents, 2021 to 2026"
---

I keep a copy of Hacker News on my laptop: every story and comment since 2007, about 50 million rows in Parquet, queried with DuckDB. Last month I used it to look at how much of the site is about AI.

This time I wanted to see the words themselves. I pulled every non-dead story title from January 2021 to November 2026, 1,918,873 titles, and counted which ones match a keyword. The list has 133 terms: languages, frameworks, databases, AI jargon, companies and a few old hype cycles. Every term is a case-insensitive regex, the same one for every year.

Some of it is obvious if you have been around here. Some of it surprised me.

## AI is the background now

In 2021, 1.24% of story titles mentioned AI. Through November this year it is 14.13%, roughly one in seven stories. The yearly numbers are 1.66% in 2022, 6.02% in 2023, 7.21% in 2024 and 10.86% in 2025. So it did not all arrive with ChatGPT in one jump. It kept climbing.

![Line chart of the share of Hacker News story titles mentioning AI and agent/agentic from 2021 to 2026](/images/hn-keyword-ai.svg)

"Agent" or "agentic" is the more recent story. It was 0.08% of titles in 2021, 2.16% in 2025 and 6.51% this year. The chart uses a three-month average to smooth the monthly noise; the last point, November, is 13.2% for AI and 6.7% for agents.

## Claude had a good year

ChatGPT peaked in 2023 at 1.94% of titles. It is down to 0.46% this year. Claude went the other way: 0.04% in 2023, 0.20% in 2024, 0.79% in 2025 and 2.42% in 2026. It passed ChatGPT in 2025 and is now more than five times its share. Anthropic, the company, is at 0.89% and OpenAI at 0.96%.

The smaller AI words move fast too. MCP went from almost nothing to 0.75% in 2025 and 0.81% in 2026, after first appearing in late 2024. "vibe coding" peaked in 2025 and sits at 0.36%. DeepSeek spiked to 1.27% in the first quarter of 2025 and is at 0.18% for this year. RAG peaked at 0.23% in 2024, now 0.13%.

## More Show HN, less Ask HN

Show HN titles went from 3.43% in 2021 to 13.70% in 2026. Ask HN fell from 3.45% to 2.05%. A lot of the title space is now project launches. That is a format change on its own, separate from the topics.

![Bar chart of the largest keyword share changes in Hacker News story titles, from the 2021-22 average to 2026](/images/hn-keyword-movers.svg)

## Rust passed Python

Rust went from 0.60% of titles in 2021 to 1.05% in 2026, up 75%. It passed Python in 2024, 0.76% against 0.72%, and the gap widened this year: 1.05% against 0.60%. Python was 0.91% in 2021.

JavaScript fell from 1.13% to 0.50%. Ruby went 0.14% to 0.08% and Go 0.23% to 0.18%. TypeScript (0.16% to 0.18%) and C++ (0.27% to 0.27%) are flat. Zig is still tiny but grew from 0.03% to 0.11%.

![Dumbbell chart of programming language keywords in Hacker News story titles, 2021 in grey and 2026 in orange for risers and blue for fallers](/images/hn-keyword-languages.svg)

## Databases up, frontend frameworks down

React is down 60%, from 0.47% to 0.19%. Kubernetes went 0.36% to 0.18%, Docker 0.18% to 0.13% and Next.js 0.08% to 0.06%, after peaking at 0.11% in 2025.

On the data side it goes the other way. Postgres is 0.22% to 0.40%, with a 0.50% peak in 2024. SQLite went 0.05% to 0.14%. DuckDB went 0.005% to 0.081%, about 18 times its 2021 share. WebAssembly is 0.11% to 0.18% and roughly flat since 2022.

![Small multiples of stack keywords in Hacker News story titles from 2021 to 2026: React, Kubernetes, Docker and Next.js falling; Postgres, SQLite, DuckDB and WebAssembly rising](/images/hn-keyword-stacks.svg)

## Things that stopped being the story

COVID is the biggest drop in points: 2.41% of titles in 2021, 0.06% in 2026. Most of that is 2021 being a bad baseline. Twitter/X fell from 0.57% to 0.07% after a 1.53% peak in 2022. Crypto went 1.02% to 0.36%, Bitcoin 0.85% to 0.13%, NFT 0.47% to 0.007% and metaverse 0.17% to 0.01%. Remote work is 0.25% to 0.04%, serverless 0.16% to 0.04% and Web3 0.07% to 0.007%.

Ukraine and Russia peaked at 1.81% in 2022 and are at 0.26% now. That is a base effect from the invasion year, not the topic disappearing.

## How I counted

These are story titles, not comments, and only stories that were not dead. I did not weight by score, so this shows what got submitted, not only what reached the front page. Each number is a simple regex match on the lowercased title. A story can match several keywords, so shares add up to more than 100%.

Words that also have normal meanings can pick up false matches, and rare terms have small counts. 2026 is January to November; December is left out. A share can also fall just because other things grew, especially this year with AI at 14% of the total.

The data is my copy of the [Hacker News dataset](/notebook/hn-data-exploration/), refreshed on 17 December 2026. I queried it with DuckDB and drew the charts with matplotlib. An AI agent helped me analyse this and draft the post.
