---
title: "Public services"
type: "page"
sitemap:
  changefreq: daily
  priority: 0.8
---

I run a few open source projects, feel free to use them. They are provided on a best-effort basis and may change or become unavailable without notice.

## Running

- <a href="https://brainmax.adhikasp.id/">BrainMax</a> - a TikTok-style feed for browsing research papers (arXiv, medRxiv, bioRxiv, PubMed, Hacker News) with simplified abstracts and daily visual explainers. Started as a fork of <a href="https://github.com/Miguel07Alm/arxivtok">ArxivTok</a>.
- <a href="https://bayang.adhikasp.id/">Bayang</a> - a real Linux VM with a coding agent running entirely in your browser tab, no server. Bring your own OpenRouter key, or use the optional on-device model. Write-up: [Bayang: a discardable agent runtime in your browser](/posts/bayang-discardable-agent-runtime-in-your-browser/). Source on <a href="https://github.com/adhikasp/bayang">GitHub</a>.
- <a href="https://hn-discover.adhikasp.id/">hn-discover</a> - browse Hacker News by taste. Rate a few stories and it learns what you like, across 350k+ past stories plus new ones every hour. It runs entirely in your browser, no account needed.
- <a href="https://blast-radius.adhikasp.id/">Blast Radius</a> - a small browser game about running a cloud. Pack servers close together to earn more, but a hot one explodes and takes its neighbours with it. Write-up: [Blast Radius: a small browser game about servers that explode](/posts/blast-radius/).
- <a href="https://adhikasp.github.io/llm-token-calculator/">LLM Token Calculator</a> - count tokens and estimate cost for a given text across LLM models.

## Open data

- <a href="https://hacker-news.adhikasp.id/year=2026/month=10/data.parquet">Hacker News dataset</a> - every Hacker News item since 2007 as monthly Parquet files, updated daily. Files follow the pattern <code>/year=YYYY/month=M/data.parquet</code> at <a href="https://hacker-news.adhikasp.id/">hacker-news.adhikasp.id</a>, so you can query them directly with DuckDB.
- <a href="https://huggingface.co/datasets/adhikasp/hackernews">hackernews on Hugging Face</a> - the same Hacker News dataset mirrored on the Hub, monthly Parquet files, updated daily.
- <a href="https://huggingface.co/datasets/adhikasp/hackernews-annotation">hackernews-annotation</a> - 42M Hacker News comments, each answered by an LLM judge on 34 questions (hostility, sarcasm, substance, topic, stance and more). Labels only, keyed by item id, so join it to the dataset above for the text.
- <a href="https://huggingface.co/datasets/adhikasp/data-go-id-catalog">data-go-id-catalog</a> - catalogue metadata for 651k datasets on Indonesia's data.go.id (Satu Data Indonesia), snapshot 2026-12-05. Metadata and links only, no data files.

## Open source tools

- <a href="https://github.com/adhikasp/hn-data-fetcher">hn-data-fetcher</a> - a fast async tool that fetches Hacker News items into a local SQLite database. I used it for [the AI shift on Hacker News](/posts/ai-shift-on-hacker-news/).
- <a href="https://github.com/adhikasp/mcp-client-cli">MCP Client CLI</a> - a command line client for talking to LLMs through Model Context Protocol servers.
- <a href="https://github.com/adhikasp/kodepos">Kodepos</a> - visualizes Indonesia's postal code regions hierarchically.
- MCP servers: <a href="https://github.com/adhikasp/mcp-twikit">mcp-twikit</a> (Twitter/X), <a href="https://github.com/adhikasp/mcp-git-ingest">mcp-git-ingest</a> (read a GitHub repo), <a href="https://github.com/adhikasp/mcp-reddit">mcp-reddit</a> and <a href="https://github.com/adhikasp/mcp-youtube">mcp-youtube</a>.

[Uptime](https://stats.uptimerobot.com/mjOjwhp3V5)
