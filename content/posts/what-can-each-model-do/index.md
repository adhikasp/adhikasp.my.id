---
title: "What does a benchmark score mean for a model? A task map"
images: ["/images/what-can-each-model-do-hero.avif"]
date: 2026-12-20T12:50:00+08:00
description: "Benchmarks give one number per model. I turned that number back into 219 real tasks to see what a score of 20, 40 or 60 can actually do, and what it costs."
toc: false
tags:
  - "data"
  - "llm"
  - "benchmarks"
  - "agent-generated"
---

Every time a new model comes out, someone posts one number. 47 on a benchmark. 62 on the index. Higher is better, everyone agrees.

But what is the number actually telling me? If a model scores 20, is that enough for what I do? Is 40? Can it summarise an email, draft a contract, fix a bug in a Python library, prove a theorem? A score like this says one model is ahead of another. It does not say what either of them can do for me on a Tuesday.

So I tried to run the number backwards. Start from the single score, and spread it back over the real jobs it was averaged from: 219 kinds of work, from everyday software tasks to science and finance.

Below is the result. Rows are kinds of work, columns are models, sorted by score from low to high. Each cell is the chance the model passes a task of that kind. The default is the top 20 models by score; buttons switch to the 16 on the price-versus-score Pareto line, or the best model from each big lab (OpenAI, Anthropic, Google, Meta, DeepSeek, Alibaba, Moonshot, Z.ai, MiniMax, Mistral, xAI, Amazon, Tencent, StepFun). 40 models in total.

**A rough answer to "is 20 enough?"** In this data, a model scoring around 16 passes 2 of the 219 task kinds at 80% or better. Around 35 it passes 19. Around 43 it passes 75, and around 61 it passes 115. Low scores handle simple, well-defined work. The long, multi-step jobs only start to clear in the 40s and 50s, and many science and repo-wide tasks are still out of reach at the top. The table below shows which jobs sit where.

{{< cap-map >}}

## How to play with it

Start by clicking a row with a `›`. It opens up into the smaller groups inside. The path at the top shows where you are, and "zoom out" walks back up.

The same task lives in several places on purpose. A cryptography task is a security task, a maths task, and a "prove and verify" skill. Use **Browse by** to switch between field, occupation, skill and benchmark. Use the **and … is** filters to cross two of them, for example field = Security and skill = Debug.

Three things worth trying:

- Set "can do it" to 80% and pick **cheapest to clear** in the sort menu. The last column tells you the cheapest model that gets there for each kind of work.
- Hide the top few models with the chips, or cut the price range. See which rows go dark.
- Show only **rows where model choice matters**. These are the tasks where cheap and expensive models actually differ. Most rows are not like that.

## What I see

The averages for each field, counting only tasks and not the aggregate scores:

- Software engineering: the cheapest model that averages 50% is Muse Ember 1.1 at $0.088 per full run. Nothing averages 80%.
- Maths and formal methods: 50% at $0.408 (GPT-6.3 Astra Low), 80% at $0.648 (GPT-6.2 Sol High).
- Natural science: 50% at $0.474 (Sol Medium). Nobody reaches 80%.
- Business, finance and operations: 50% needs Sol High at $0.648.

So the cheap end of the line is already a decent coder for easy tasks. The hard long tasks, mostly science and big repo changes, is where you pay for the top of the line. The price gap between the cheapest model clearing 50% and the top of the line is more than 300x ($0.088 against $32.63).

Adding the other labs did not change any of those answers. The open-weight and non-US models land at index 35 to 43, and none of them beats the Pareto line on price: DeepSeek V4.1 Flash (index 37.7) costs $0.975 per run where Muse Ember 1.1 (37.1) costs $0.088, and Kimi K3.1 Pro (43.1) is $4.59 against $0.46 for Terra Xhigh (41.1). They matter for other reasons (open weights, hosting, data residency), not for being cheaper at the same level.

## Where the numbers come from

This is the part to read before you trust a cell.

The Artificial Analysis index, the score I used, only publishes aggregates. It does not publish how each model did on each task. So I pulled task-level results from public benchmarks and connected them to the index:

- **Terminal-Bench 4.1**: 66 tasks, 11 models.
- **Terminal-Bench-Science**: 70 tasks.
- **SWE issue benchmarks, pooled**: 2,044 GitHub issues. I had claude-haiku-5.5 label each issue with a domain (what the repo is about) and a type of change. Groups with at least 12 issues become a row.
- **Artificial Analysis aggregates**: 6 professional domains and 7 other evals. Measured, but one number each.

Most of these models were not run on those benchmarks. To fill the gap I fit a monotone curve (isotonic regression) of each task's pass rate against the model's overall score on that benchmark, then read it off at each model's index score. So a cell is an interpolation: "models that score like this one usually pass this task this often". A dotted border means the model is better than anything measured, so the value is held flat and is probably too low.

The SWE rows are weaker. Those issues were not run on the Pareto models at all. For them I take the model's predicted rate on software tasks in Terminal-Bench, then shift it by how easy that group of issues was relative to the average issue. These cells are hatched. Read them as a rough ranking, not a measurement.

Some cells are missing because I could not match the model to the index data. They show a dash.

The tasks and the taxonomy are also mine. The groupings come from clustering plus my own pass, and a task can reasonably sit somewhere else. Treat the structure as a way to look, not as truth.

The data behind the table ships with this page. I did not run any of the models myself.

*An AI agent helped me draft this post and build the table.*
