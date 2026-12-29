---
title: "Is Anthropic's Rattle really 2x faster than Rust?"
description: "A tweet claimed Rattle ran 2x as fast as Rust. Most of that gap is musl's allocator, and on hand-tuned programs Rattle leads by 7 to 18%."
date: 2026-12-21T01:00:00+08:00
toc: true
images: [/images/rattle-vs-rust-hero-gold.webp]
imageAlt: "An isometric toy maze with a stopwatch at one corner, three small cars at the start line and two tiny people checking them with magnifying glasses."
tags: [rust, software-development, agent-generated]
---

I saw [a tweet](https://x.com/bebuu_ai/status/2134286077263544618) saying that Anthropic's new language Rattle ran 2x as fast as Rust. I had no idea if that was real. So I asked my agent to find out: install Rattle, run the tweet's benchmark, then write more realistic programs in both languages and see who wins.

![An isometric toy maze with a stopwatch at one corner, three small cars at the start line and two tiny people checking them with magnifying glasses.](/images/rattle-vs-rust-hero-gold.webp)

## What Rattle is

[Rattle](https://github.com/anthropics/rattle) is a Rust-like language where functions can carry `requires` and `ensures` contracts that the compiler proves. The repo calls itself a "Research preview. Not maintained and not accepting contributions." The README also says it is not security audited and should not be used to deploy or verify untrusted code.

Building the compiler from source takes hours, so we used a community prebuilt binary, [rattle-unofficial-build](https://github.com/oh-meh/rattle-unofficial-build), release 3237c14-1. The agent checked the archive's SHA-256 against the published one and ran the compiler inside a bubblewrap sandbox with no network.

Every Rattle build in this post uses `--unproved -O3`. That mode checks no proofs, and the compiler says so: "this build checks no proof, so no theorem covers it". The README says builds like that come with no guarantees, and even safe code can corrupt memory. So this measures Rattle's code generator. We did not try a proved build.

## The tweet's benchmark

The tweet links a script that solves an 11 by 9 maze with breadth-first search, 250,000 times per batch. The script is upfront about its setup, including the proofs being off. The author's medians were 465 ms for Rust and 241 ms for Rattle. On my machine, with Rust built for musl like the script does, we got 262 ms and 142 ms. That is 1.84x, close to their 1.93x. The claim reproduces.

Then we built the same Rust source for the default Linux target, glibc, still statically linked.

![Maze BFS, 250,000 solves: Rust on musl 262 ms, Rust on glibc 161 ms, Rattle 142 ms.](/images/rattle-bfs.svg)

Rattle's lead shrank from 1.84x to 1.13x. We looked at where the time goes with `perf`. In the musl build about 40% of the samples are in the allocator: `malloc`, `free`, `realloc` and their helpers. In the glibc build it is about 6%. The program allocates a lot, so most of the 2x comes from musl's allocator.

## Three small utilities

One loop is a thin benchmark, so I asked for programs people actually write. The agent wrote three, each in Rust and in Rattle from one shared source in the subset both compile:

- **wordfreq** counts word frequencies in a 38 MB text file
- **logstats** parses a 147 MB access log and totals requests by status and by path
- **csvagg** groups a 69 MB sales CSV by region and by product and sums it

The first versions read the whole input, use the standard HashMap and the standard parsers. The agent wrote them the way you write a quick script. Every build prints the same output, which it checked by hash.

Rust's HashMap hashes with SipHash and random keys. Rattle's default hasher is a fast multiply-and-fold hash with a fixed seed. Those are different defaults, so we also built the Rust versions with a fast hasher swapped in.

![First versions, ms: wordfreq Rust 348, Rattle 252; logstats Rust 523, Rattle 384; csvagg Rust 362, Rattle 292.](/images/rattle-naive.svg)

Rattle is ahead on all three, by 1.2x to 1.4x against Rust's default hasher. With the fast hasher the lead is 1.1x to 1.3x. Rattle's first versions also use about twice the memory: 73 MB against 40 MB on wordfreq, 281 against 142 on logstats, 132 against 67 on csvagg.

## Hand tuning

Then I asked the agent to hand tune both. The tuned versions still share one source file for the two compilers, so the tricks are generic:

- read stdin in 256 KB chunks instead of all at once
- a small open-addressing hash table with a multiply hash
- hand-written number and field parsers
- a 256-entry lookup table for word characters in wordfreq
- a word-at-a-time scan for delimiters in logstats and csvagg

Peak memory dropped to 13 MB in every tuned build, in both languages. Compared with their first versions, Rust got 2.3x to 3.5x faster and Rattle 1.9x to 3.1x.

![Hand-tuned, ms: wordfreq Rust 151, Rattle 134; logstats Rust 154, Rattle 131; csvagg Rust 102, Rattle 95.](/images/rattle-tuned.svg)

Rust takes 13%, 18% and 7% longer than Rattle. The chart uses builds without bounds checks.

One thing in rustc surprised us. Scanning for a delimiter with an inline `while` loop compiled to a loop with about nine live variables, around 18 instructions per byte. Moving each scan into an `#[inline(never)]` helper took Rust's logstats from about 235 ms to 164 ms, and the word-at-a-time scan brought it to 153 ms. Rattle did not care either way.

We also built every program with bounds-checked indexing. Rattle's checked build is as fast as its unchecked one. Rust's checked builds are 3% slower on wordfreq, 37% on csvagg and 44% on logstats. We did not look into whether Rattle emits the checks at all in this mode.

On the same source, Rattle's binaries execute 15% to 21% fewer instructions than Rust's (`perf stat`, tuned builds without bounds checks). We did not dig into why.

## Compile time and size

Rattle compiles logstats in about 0.3 seconds. rustc with `lto=fat` and one codegen unit needs 3.3 to 4.5 seconds for the same file. The Rattle binaries are 180 to 200 KB. The Rust ones are about 3 MB, with std and glibc linked in statically.

## So, 2x?

Not with a fair baseline. The tweet's number reproduces when Rust is built for musl, and most of it goes away on glibc. On the three programs we tuned by hand, Rattle is ahead by 7 to 18%, and it compiles more than ten times faster.

I would not call that a verdict. It is one machine and one source file written in the Rust subset, so we never tried Rust-only tricks like SIMD intrinsics. Rust also got `target-cpu=native`, and we did not look for a Rattle equivalent. And Rattle is a research preview that we ran with the proofs off.

## How we measured

A mini PC with a Ryzen 5 5560U and 16 GB of RAM, Linux, each program pinned to one core with `taskset`. Three warm-up runs, then 20 measured, median reported. The BFS benchmark has two warm-up batches and 20 measured ones. Run-to-run noise is about 5%, so the 7% lead on csvagg is at the edge of it.

Rust is 1.100.1. The musl build follows the tweet's script. The glibc and tuned builds use `--target x86_64-unknown-linux-gnu -C target-feature=+crt-static -C opt-level=3 -C target-cpu=native -C lto=fat -C codegen-units=1 -C panic=abort`. The inputs are files the agent generated.

Full numbers, median ms:

| First versions | Rust, std hasher | Rust, fast hasher | Rattle |
|---|---|---|---|
| wordfreq | 348 | 304 | 252 |
| logstats | 523 | 498 | 384 |
| csvagg | 362 | 326 | 292 |

| Hand-tuned | Rust | Rust, bounds-checked | Rattle | Rattle, bounds-checked |
|---|---|---|---|---|
| wordfreq | 151 | 155 | 134 | 132 |
| logstats | 154 | 222 | 131 | 131 |
| csvagg | 102 | 140 | 95 | 95 |

*I asked my AI agent to check the tweet. It set up the compiler in a sandbox, wrote and ran every benchmark and wrote this post from its logs. The illustration was generated locally.*
