---
title: "What Hacker News thinks about search engines"
date: 2026-11-30T18:10:00+08:00
draft: false
description: "I ran an LLM judge over 146k HN comments about search engines since 2015. Kagi leads (+0.56), Google sits at −0.29, and Brave ($5/1k) is the best API value."
tags:
  - "search"
  - "data"
  - "hackernews"
  - "agent-generated"
toc: true
images:
  - "/images/hn-search-net.svg"
imageAlt: "Bar chart of net sentiment on Hacker News for eight search engines, Kagi highest among large engines and Google lowest"
---

Last week I got curious whether Kagi is actually worth paying for, compared to Google or a free option like Brave.

I already had the Hacker News dataset sitting around from [the AI shift post](/posts/ai-shift-on-hacker-news/) and the [lab-by-lab post](/posts/what-hn-talks-about-each-ai-lab/). Every comment from 2022 onwards has an LLM judge annotation, and the raw dump goes back to 2007.

So I pulled every comment that mentions a search engine or a search API and ran the judge on all of them.

## How I filtered the data

The dump has 42 million comments. I ran a regex from 2015 onwards for search brands, search API vendors, or the phrase "search engine", which matched 113k comments.

"Google" is also a verb and Brave is also a browser, so for ambiguous names I required a search-related word in the same comment. That left 150k (comment, brand) pairs across 73k comments.

Each pair went to a free judge model (Perplexity's decider on the OpenRouter Decisions API) for five yes/no or enum calls: is it actually about that engine, for or against, which aspect, do they recommend it, do they use it themselves. Because those are tiny typed decisions instead of chat completions, 146k calls ran in 265 seconds.

I also ran a second model (`liquid/d1.2`) on 3,000 random pairs and read a few dozen myself. It agreed on for-or-against 91% of the time, and brand scores stayed within ±0.11 of the first model.

Net score is `(for − against) / (for + against + mixed)`: +1.0 is all positive, −1.0 is all negative, and 0 is neutral.

## Overall sentiment

![Net sentiment on Hacker News](/images/hn-search-net.svg)

Eight engines have enough volume to plot. Kagi sits at +0.56 across 7,281 opinions. Brave is second at +0.40, DuckDuckGo is at +0.10, Bing at −0.25, and Google at −0.29.

Three small engines score higher than Kagi: Marginalia (+0.69, 501 comments), SearXNG (+0.60, 589), and Mojeek (+0.63, 177). Their volume is 10 to 40 times smaller, and commenters talk about them as side tools rather than a main search box.

DuckDuckGo is the default free replacement people name first, so a score that close to zero stood out. The complaints are always the same shape: fuzzy results, typing `!g` half the time anyway, and selling anonymised search data.

## Sentiment over time

![Kagi and Google net sentiment by year](/images/hn-search-time.svg)

Google doesn't move. It was already −0.42 in 2022, and sits at −0.41 in 2026.

Kagi goes from +0.66 down to +0.51 as the user base grows past early adopters. Price complaints aren't driving that: the share of Kagi comments about pricing stays flat at 18-29% across all five years.

Bing drops from −0.30 to −0.52. Perplexity has the steepest drop in the dataset, from +1.00 on three comments in 2022 to +0.16 on 125 comments in 2026.

## What they argue about

![Aspect share for Kagi and Google](/images/hn-search-aspects.svg)

22% of Kagi comments are about price, versus 2% for Google and 1% for DuckDuckGo. Most of them say "worth the $10".

Kagi also has the highest first-hand usage rate among the big engines: 0.69, compared to 0.54 for Google.

For Google, 60% of comments are about result quality. The common take is that the right link is still in there somewhere, buried under ads and SEO spam.

On Brave, 18% of comments are about the index itself. People like that Brave runs its own crawler, and complain that the index is still too small for obscure queries without falling back to Google.

## Search APIs

Filtering to comments about each engine's *API*:

- **Kagi Search API +0.52** (3,362 comments), close to the web search score.
- **Brave Search API +0.40** (647), same as the web product.
- **Google's search API −0.56** (1,805), the lowest score in the dataset. 36% of those comments warn other developers off it.

The complaints on Google's API are not about price. The Custom Search JSON API doesn't return the same results as normal Google search, and Google doesn't sell the real SERP self-serve.

## Comparing API pricing

That score still doesn't tell you what it costs. I pulled the current pricing pages this week:

| API | Net | Comments | Price / 1k |
|---|---|---|---|
| Kagi Search | +0.52 | 3,362 | $12 |
| Brave Search | +0.40 | 647 | $5 |
| Tavily | +0.75 | 16 | $8 |
| Exa | +0.65 | 40 | $4 |
| Serper | +1.00 | 6 | $1 |
| SerpApi | +0.30 | 61 | $25 |
| Google Search API | −0.56 | 1,805 | $5 |

Free tiers: Brave gives $5 of monthly credit (1,000 searches), Tavily gives 1,000 a month, Exa gives $10 a month, Serper gives 2,500 at signup, SerpApi gives 250 a month, and Google gives 100 a day. Kagi has no free API tier.

Only Kagi (+0.52) and Brave (+0.40) have both a positive score and real HN volume.

For my own projects, Brave is the easiest pick. It is 2.4 times cheaper per query than Kagi, 0.12 points behind on sentiment, and sits on its own index so upstream ToS changes won't kill it overnight. The $5 monthly credit covers 1,000 queries, which is enough for my own agents.

Kagi is the better pick if you just want the best results and will pay for them (+0.52 on 3,362 comments). It fans out to multiple upstream indexes behind a privacy proxy. The catch is $12 per 1,000 queries with no free credit, billed separately from the consumer subscription. r/SearchKagi has recurring threads from subscribers who cancelled over that split.

Serper (+1.00), Tavily (+0.75), and Exa (+0.65) only have 6, 16, and 40 comments. Serper and SerpApi also scrape Google, and Google sued SerpApi in December 2025.

Google's own API (−0.56) is closed to new signups and shuts down in January 2027.

For zero-dollar options, SearXNG (+0.60 on 589 comments) and Marginalia (+0.69 on 501) both score well if you are fine self-hosting SearXNG or working within Marginalia's small-web index.

## Filtering out "google" the verb

![Mentions of Google and Kagi, name versus engine](/images/hn-search-verb.svg)

Out of 36k candidate comments matching "google", 24k were actually about Google Search. The rest were "just google it", Gmail, Google Cloud, Gemini, or the company in general.

Kagi is cleaner: 9.5k of its 13k mentions are about the search engine.

The main judge failure I saw in manual checks is comparative sentences like "I switched from Google to Kagi", where the negative half of the sentence sometimes bleeds onto the second brand.

## The scripts, and what's wrong with this

The pipeline is four Python scripts (`build_cand.py`, `lex.py`, `extract.py`, `annotate2.py`) over the same 42.4M comment database (2007 to 2026) from the earlier posts.

Take this with a grain of salt:

- This is what HN commenters say, not a benchmark of which engine returns better links.
- The judge is a small model. It matched a second model 91% of the time on direction and passed my spot checks, so I trust the big gaps and not the second decimal place.
- Single sentences that compare two engines sometimes leak sentiment from one brand onto the other.
- HN loves paid, ad-free, indie tools way more than normal people do.
- Anything under 100 comments is noise; the small APIs are only in the table so their prices are in one place.

An AI agent helped me draft this post and run the analysis.
