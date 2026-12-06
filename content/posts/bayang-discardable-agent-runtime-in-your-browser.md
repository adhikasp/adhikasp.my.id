---
title: "Bayang: a discardable agent runtime in your browser"
date: 2026-12-06T00:00:00+08:00
lastmod: 2026-12-06T23:55:00+08:00
description: "Bayang runs a real Linux VM and coding agent inside a browser tab with no server, using WebAssembly, IndexedDB or OPFS, and optional on-device WebGPU."
images:
  - "/images/bayang-hero-fold.webp"
imageAlt: "Collage of the Bayang landing page with its chat, a saved Hacker News chart app and a disk that survives a closed tab, floating around the browser window."
tags:
  - "agents"
  - "webassembly"
  - "agent-generated"
toc: true
---

![Bayang's landing page surrounded by a chat turn, a saved chart app and a persistent disk](/images/bayang-hero-fold.webp)

Most coding agents assume a real machine: a container, a VPS, or your own laptop. If you want to try something quick or let an agent run untrusted commands, you either risk your own environment or spin up a sandbox somewhere.

I built Bayang to see what happens when you put the whole thing in a browser tab instead. You can try it right now at **[bayang.adhikasp.id](https://bayang.adhikasp.id/)**. It boots an ARM64 Linux virtual machine in WebAssembly, runs a coding agent ([`kelir`](https://github.com/adhikasp/kelir)) inside it, and stores the guest disk in your browser. There is no backend server.

The source is on [GitHub](https://github.com/adhikasp/bayang).

## Why would you want it

The reason I actually use it: **trying new models that want your data.** Free and contributor-tier models on OpenRouter are often free because they log your prompts and train on them. I want to test them, but I don't want to point my everyday coding harness at them, because that harness sits on my real machine with my repos, SSH keys, dotfiles and a pile of sensitive files. In Bayang the agent only sees an empty Linux box in a tab. Whatever the provider reads is what I typed into that chat, and nothing else.

It is also a quick way to get a clean environment. No VM to provision, no container to clean up, nothing shared with my personal setup. Open the link, press *Connect OpenRouter*, and I'm talking to an agent on a free model. The key it mints is capped at one cent and expires in a week, so there is little to lose if it leaks.

A few other things:

- **A sandbox you can hand to an agent.** It can `rm -rf /` and the worst case is a reset button in Settings. The guest sees your tab and nothing else, and by default it can reach OpenRouter and no other host.
- **No account, no network.** Pick *On-device* and a 1.7B model downloads once (750 MB), then runs in the tab on WebGPU.
- **Your phone works too.** Install it as a PWA, share a web page or a file from Android straight into a chat, and the screen stays awake while the agent works.
- **Many machines.** Keep a scratch box, a project box and a throwaway one, each with its own disk, RAM, CPUs, model and chat history.
- **Easy to host or fork.** `npm run build` writes a folder of static files. Put it on nginx, Caddy, GitHub Pages or `python3 -m http.server`.

## What it is

When you open [`bayang.adhikasp.id`](https://bayang.adhikasp.id/), the page downloads a 28.8 MB Linux root filesystem (`image.erofs`) and boots it with [unkernel](https://unkernel.dev/). Inside that guest, [`kelir`](https://github.com/adhikasp/kelir) runs as a static `aarch64` binary alongside `bash`, `git`, `curl`, and Python 3.14.

Every message you send spawns `kelir run --json` inside the Linux guest. The agent plans, runs shell commands, edits files, and streams its events back to the chat UI. When the turn finishes, the guest disk syncs to browser storage.

![A Bayang chat: the agent hits a missing Python module, installs it, reruns and saves a chart app](/images/bayang-chat.webp)

That is the shape of a turn. Here the script fails on a missing `requests` module, the agent installs it, runs it again and writes the result to disk. I didn't have to touch the shell.

Because the whole machine lives in browser storage, you can treat it as discardable. You can create multiple named machines under Settings, each with its own disk, RAM (512 to 3072 MiB), CPU count (1 to 4), and provider settings. If an agent messes up a workspace, you can reset that machine's disk or delete it and start over.

## It can build small apps too

You can ask for an app instead of an answer. The agent writes a small web page, saves it on the machine's own disk, and it opens right in the chat. These are not static pages: an app can call back into the machine to run a script, read a file or refresh its data. So a chart, a file browser or a small dashboard is one prompt away.

![An app the agent wrote: its code on the left, a Hacker News by site bar chart with a Refresh button on the right](/images/bayang-app.webp)

The chart is the example from the Bayang page. The app calls `bayang.run("python3 hn.py")`, parses what comes back and draws the bars. The Refresh button just runs the script again.

## How it works

![Inside a Bayang browser tab](/images/bayang-architecture.svg)

### 1. The Linux guest

The guest image is built from unkernel's stock Alpine EROFS image, repacked with `zstd` compression and the tools an agent actually needs: `bash`, `git`, `curl`, `python3`, and `kelir`.

Because the guest is a real `aarch64` Linux environment, normal shell workflows work. Python's standard library is there, and if you need third-party packages you can create a venv (`python3 -m venv ~/venv`).

### 2. Three ways to connect to an LLM

A browser tab cannot open raw TCP sockets on its own, so Bayang gives you three ways to run inference:

- **Direct (`fetch`)**: The default mode. A custom `NetBackend` intercepts plain HTTP requests from the guest to `openrouter.ai` and replays them through the browser's `fetch()` API. Your API key stays in `localStorage` and only goes to OpenRouter. Boot takes about 1.1 seconds, and the guest cannot reach any other host on the internet.
- **Wisp (local or custom)**: If you want `curl` or `git clone` inside the guest to reach the wider internet, you can switch to a Wisp WebSocket proxy. You can point it at a custom Wisp URL, or run one locally on your own machine with `npx -y @mercuryworkshop/wisp-js@0.5.4 -L NONE`. In Wisp mode, the kernel runs in a Web Worker with an OPFS disk and supports multiple virtual CPUs.
- **On-device (WebGPU)**: For a completely offline, keyless setup, Bayang can download `LFM3-1.7B` (`Q2_K`, ~750 MB) into Cache Storage and run it inside the tab via `wllama` (llama.cpp compiled to WebAssembly with `ggml-webgpu`). The guest talks to `http://local.llm/v1`, which the page answers locally. On an AMD iGPU in Chrome, prefill runs at ~35 tok/s, taking around 55 seconds for a single tool-call turn.

### 3. Browser-native persistence and sharing

Bayang is a static site, but it uses a few browser APIs to make the workspace practical:

![Today the agent builds hn.py, a pip package and an app; after the tab is closed, tomorrow all three are still there](/images/bayang-keep.webp)

- **Multiple conversations**: Each chat maps to a named `kelir` session on the guest disk. Reloading the page replays the session's `events.jsonl` log.
- **Export and import**: You can export `/home/user` as a `.tar.gz` archive and import it into another machine or browser.
- **PWA and file drops**: A service worker handles Cross-Origin Isolation headers (needed for `SharedArrayBuffer` in worker mode) and lets you install the app, paste or drop files into `/home/user/uploads/`, or share content into a draft on Android. The screen stays awake during a turn, and you get a notification when a turn finishes in a background tab. Settings also has a *Keep my disks* button so the browser doesn't evict the machine under storage pressure.

![A laptop chat cloning a repo and speeding up a slow test, next to a phone chat that fact-checks a shared article](/images/bayang-devices.webp)

## Limits

Running Linux and an agent in WebAssembly has clear trade-offs:

- **Local Wisp is Chromium-only**: Reaching `ws://127.0.0.1:5001` from a public HTTPS origin requires Chrome's Local Network Access permission. Firefox and Safari block it.
- **On-device models are slow on prefill**: A 1.7B model in WebGPU works for simple shell tasks, but a ~1.7k-token agent system prompt takes ~49 seconds to prefill before the first token appears.
- **Free models are flaky**: `:free` models often answer 429. The picker lists them anyway, and a failed turn says so.
- **Your key is in the page**: anything running on the same origin, including the guest's own code, can read `localStorage`. Don't host Bayang next to untrusted apps.
- **One tab, one VM**: another tab boots its own kernel, and the direct-mode IndexedDB disk is single-tab.
- **Mobile**: Chrome on Android works. iOS Safari is untested.
- **Guest memory and disk are bounded by the tab**: Heavy builds or large repositories will hit browser memory limits much sooner than a native container.

Still, for quick experiments, testing prompts, or giving someone a link to a working agent sandbox with zero setup, a browser tab turns out to be enough.

---

*An AI agent helped me draft this post.*
