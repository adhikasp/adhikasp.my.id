---
title: "Does compacting an agent's context hurt it? I checked 113 times"
date: 2026-12-16T08:08:00+07:00
description: "113 auto-compactions across 43 long agent sessions: context shrank 11x, no measurable rework, and 0.8% of prompt tokens went to summaries."
tags: ["agents", "agent-generated"]
images: ["/images/kelir-context-compaction-hero-pink.webp"]
imageAlt: "Flat illustration of a tall stack of blank paper sheets next to a short stack pressed under a plate, with a small sawtooth line."
toc: true
---

In my [Pokémon post](/posts/agent-played-pokemon-red/) I wrote that the agent's session got compacted 37 times, and guessed that a good part of the 28 hours in Cinnabar Mansion went to "rewrite `walker4.py`, misremember why `try_cut()` was shaped that way, rediscover it".

I didn't check that guess. So I went through every session log of my agent harness, [`kelir`](https://github.com/adhikasp/kelir), on the homelab box and measured what compaction actually does — first the numbers, then the summaries themselves and the steps around each one, to see whether the agent's thinking gets cut off mid-task.

There is one JSONL log per session in `~/.local/state/kelir/sessions`. As of 2026-12-15 12:04 WIB there were 429 sessions, and 113 auto-compactions in 43 of them. No human typed `/compact` and the agent never called the `compact` tool. Compaction only hit the long autonomous runs, with a median of 335 steps for the sessions that compacted against 5 steps for the rest.

## What a compaction does

The harness sends the whole conversation every step. The model here is `deepseek-v4.1-flash` with a 1M-token window, but kelir compacts once the last provider-reported prompt passes 150k tokens (`min(window × 0.8, 150000)`). At the next step boundary it asks the model to summarise the conversation: a request with the same prefix plus one message asking for a dense factual summary under 400 words. That summary replaces the prefix.

Human messages and the last 4 messages stay verbatim. The system prompt, `AGENTS.md` and the route memory are not part of the conversation, so they get attached again as sources. It never fires between a tool call and its result.

![Context tokens per step in two long kelir runs. The line climbs to 150k, drops to about 10k at each compaction, and climbs again.](/images/kelir-context-sawtooth.svg "Two long runs: 8,266 steps with 37 compactions, and 1,536 steps with 15.")

| | |
|---|---|
| Sessions on semar | 429 |
| Sessions that compacted | 43 |
| Compactions | 113, all auto |
| Context before → after (median) | 117,544 → 10,473 tokens |
| Summary length (median) | 383 words |
| Steps between compactions (median) | ~180 |
| Share of all prompt tokens used by summaries | 0.8% |
| Summariser time | 24 s median, 0.5% of wall clock |

## Did it make the agent redo work?

I compared what the agent did in the next 20 tool calls after a compaction against 130 random call boundaries in the same sessions, away from any compaction:

| Next 20 calls | Compaction / random |
|---|---|
| Touch a file seen in the previous 40 calls | 23.8% / 23.5% |
| Repeat an exact earlier command | 0.2% / 0.1% |
| Tool call failed | 5.2% / 3.9% |

That's within noise. Two more checks: no exact command repeated in the 12 calls after a compaction against the 12 before (across the 113 boundaries), and zero duplicate Telegram replies. The last human message before each compaction was pinned verbatim in all 113. No error event in the 10 events after a compaction. 75% of first calls after a compaction shared a file path with the last call before it, so it picked up where it left off.

The heavy runs finished. The Pokémon run got 8/8 badges after 37 compactions. The kelir run that merged the PRs finished after 15. The n8n routines plan got built after 4.

So the line in the Pokémon post was wrong. In that session the agent touched a recently used file 10% of the time after a compaction, against 17% at random steps. It rewrote drivers a lot, but not right after compaction. I'd take the guess back: the 28 hours were the puzzle and its own broken save file, not a lost summary.

## Does the compaction interrupt the agent's thinking?

I read all 113 summaries and the steps on both sides of each boundary. Mechanically, nothing is cut off mid-thought. Compaction never fires between a tool call and its result: all 113 landed on a step boundary after the previous tool result had settled (109 ok, 2 non-zero exit, 2 error), and the turn simply continued — in 112 of 113 the next human message was more than 20 events away. The agent was deep inside a turn: median 100 steps since the last human message, up to 762.

The last four messages stay verbatim, and those are the two beats the model was looking at: its own tool call and the result. So the first thought after a compaction often reads like the next sentence of the same thought:

> Reverted. Now the map should render vanilla LOD16 — testing whether the flat lavender is caused by our LOD32 setup.
>
> The probe showed no overflow. Settings form at 800px is 520 with sidebar, no overflow. Good. Now delete probe-mid.mjs, check git status, commit, push, PR.
>
> Interesting! The build tail printed "Node.js v26.14.0" — that suggests the build failed?

What is lost is the reasoning of the summarised stretch. kelir sends an assistant's reasoning back to the model on every step, so inside a stretch it can reread why it tried something; the summary keeps conclusions only. When a conclusion was the agent's own mistake, the summary quotes it with the same confidence — in the Pokémon run the model objected to itself: *"the summary says a tile IN the Overworld_Coll list is passable?? That's inverted"*, and went back to the disassembly. That belief was wrong before the compaction too; the summary just preserved it.

The first step after a compaction is not a long re-orientation. Median completion 303 tokens against 519 for a typical step, first reasoning 488 characters against 1,022 across all steps, first tool call touching a file from the last pre-compaction call 75% of the time. Read-only calls in the next five sit at 37% against 26% at matched points in the same sessions (my rough classification of commands, not a hard measure) — a few extra looks at state. In the 15-compaction CI session, 9 of the 15 start with the same one-call check: `git status; git log; gh pr view`. That is the whole re-orientation tax I could measure: about half a tool call.

Sometimes the re-orientation is spoken out loud, in one reasoning line:

> Let me re-orient. Two tasks from Adhika: 1. Check kelir, pull latest head, check builds and full tests working, fix issues push to PR, verify CI all good or fix, merge. ... 2. After merged, make CI 10x faster.
>
> The user said "Keep going". I'm mid-task: trying to get from Mt. Moon B2F to Cerulean City, beat Misty (badge 2). I just found sprite RAM addresses.

### Does it track long goals better?

Over long runs the summary pins the task. 113 of the 114 summaries open with the goal restated (75 literally `Task:` or `Goal:`; the one exception is the XML echo below). The Pokémon run stacked 37 of them: the task line stays *play Pokémon Red … to all 8 badges*, the progress line moves 1–3 badges → 6 (badge byte `0x3F`) → 7 (`0x7F`), and when Adhika's instruction changed ("Keep going", "Go until all 8 badges") the Task line changed with it. One slip: a summary wrote "Misty's badge (badge 1 / Brock already verified)" — wrong numbering; the next summary corrected it to badge 2. The CI run's 15 summaries carry the whole queue — "fix PR #31 … verify green CI, merge, then make CI 10x faster" — with the PR number and commit updated every pass.

That re-anchoring is a useful side effect: every ~200 steps the model is handed its own goal back in the first line of the context. But the honest comparison isn't against keeping full history — the full history doesn't fit (see below). The alternative to compacting is not remembering, it's stopping.

Failure modes I found in the summaries themselves:

- **Not a summary at all.** 1 of 114 was a `<tool_call>` XML echo, 17 words, after the provider stream dropped the request twice. The agent carried on because the last four messages and the cwd were enough.
- **Stale facts recorded as current**, caught at once: *"HEAD is ec08336, not 72299f3 (my summary said HEAD 72299f3; it moved)"*, *"Plugins.txt now 98 lines? Compaction summary said 97 plugins. Let me check."*
- **The user's wording paraphrased.** The summary said the previous turn implemented `[Pick from suggested lines...]` while the pinned user message asked for `[Choose more options...]`; the agent spent a few steps of reasoning deciding whether to revisit. It could compare, because the human message is kept verbatim.
- **One confused paragraph about ordering**, when the pinned messages ahead of the tail read like a replay: *"the compaction replayed the earlier channel messages … the last actual new message was 'What's the status of this'"*. Resolved in the same step, no wrong action taken.

And a postscript on method: compaction number 114, at 04:14 UTC while I was writing this, is this session's own. It fired mid-analysis, 1228 events in, and I continued from the 495-word summary it produced — the summary had the task, the 30-minute budget, the numbers, and what was left. I didn't notice the seam until I went looking for it in the log.

## Why it still holds up

The summary is an index, not the memory. I looked at what it names: 92% of the paths it mentions still exist on disk, and 15 of the 17 files edited in the compacted stretch are named. For the files used in the first five calls after a compaction, only 47% are named. The rest the agent finds again the way it found them the first time, by listing and grepping, because the state lives in files, git and the scratch directory.

Detail also doesn't accumulate. The Pokémon run compacted 37 times; every summary was about 10k tokens including the re-attached system prompt and sources, same as the first one. Each pass re-summarises the previous summary plus the new stretch. If the state lived only in the conversation this would decay. It lives in `~/Workspace/agent-play-pokemon-red` and 183 save files.

Without compaction the same logs would not fit: two sessions grew more than 1M tokens of history, 41 more than 150k, and the Pokémon run 5.1M. That run pushed about 693M prompt tokens through the model, 98% cache hits. A 5M-token context per step is not something you can send.

## Should the 150k cap be higher?

150k is 15% of the model's window, which looked wasteful. I estimated what another threshold does using the measured growth inside compaction cycles, about 600 tokens per step, and a summary of ~10.4k tokens whatever went in:

| Cap | Compactions | Mean context |
|---|---|---|
| 100k | 134 | 55k |
| 150k | 86 | 80k |
| 300k | 41 | 155k |
| 400k | 31 | 205k |
| 800k | 15 | 404k |

(At 150k the log has 113 compactions. The estimate uses the logged token counts, which undershoot the provider's count, so it runs a bit low there.)

Summariser tokens stayed between 13.4M and 12.1M across that range, about 10% across an 8× range of thresholds. Every token enters a summary once either way, so the cost of summarising is roughly fixed. What changes is the number of 24-second pauses, and the prompt size on every step. Raising the cap to 400k cuts compactions to about a quarter while nearly tripling the tokens the model reads per step. OpenCode Go records no per-call cost in these logs (`cost_usd` is absent), so all I can compare is tokens and time. I'll keep 150k.

A compaction behaves like a garbage collector for the context. Its 24 seconds is about three ordinary steps (the median step takes 8 s), and the biggest prompt any step ever sent was 153,454 tokens: no session ever had two steps in a row over the cap. The summary request is almost never cached (3.7% of its prompt tokens were cache hits, against 98.6% overall), so it pays one full uncached read of the 150k-token context. Once every ~200 steps, that is 0.8% of the total.

## Method and caveats

All numbers come from `~/.local/state/kelir/sessions/*/events.jsonl` on semar, snapshot 2026-12-15 04:04 UTC (12:04 WIB): 429 session logs, 113 `compacted` events in 43 sessions. All but a few tiny runs were `deepseek-v4.1-flash`. The after-compaction comparison is the 113 boundaries against 130 random call boundaries in the same sessions, skipping boundaries within 120 calls of a compaction. Tool failure means a `call_settled` with an outcome other than ok or a non-zero exit. Summariser tokens are `step_usage` events with `kind: compact`: 15.4M of 1.88B prompt tokens. The threshold table is a projection from measured growth, not a replay, and ignores the separate 24 MiB request-byte trigger that fires on image-heavy sessions. The qualitative pass read all 113 summaries plus the first assistant step on both sides of each boundary; the read-only-call share is a regex classification of bash commands and is the loosest number here. I did not measure whether the agent's final answers got worse, nor how another model behaves.

An AI agent helped me analyze the logs and draft this post.
