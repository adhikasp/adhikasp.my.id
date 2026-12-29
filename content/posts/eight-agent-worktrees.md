---
title: "What actually makes eight agent worktrees fast?"
date: 2026-12-19T09:00:00+08:00
description: "Eight Slint previews kept their state at 74 ms per edit. The experiment changed how I think about build caches, hot reload, and parallel agents."
draft: true
queue: ready
queue_order: 4
toc: true
tags: ["agents", "software-development", "rust", "agent-generated"]
images:
  - "/images/eight-agent-worktrees-hero-red.webp"
imageAlt: "Eight small preview windows branch from one red build artifact. A blue marker shows the same selected row in every window."
---

I was collecting [examples](https://github.com/adhikasp/awesome-rust-rewrite#desktop-apps) of software rewritten in [Rust](https://rust-lang.org/) and ran into a question from my own setup. A fast native binary is nice to use. But what happens when eight agents need to change the app at the same time, each in a fresh [Git worktree](https://git-scm.com/docs/git-worktree)?

![Eight preview windows branch from one build artifact, with each window retaining its own selected row.](/images/eight-agent-worktrees-hero-red.webp)

On [Kelir](https://github.com/adhikasp/kelir), a warm test rebuild took about **6 seconds**. A fresh worktree took about **116 seconds** and left 1.2 GB of build output. Both are from the same project. The fresh run is closer to what an agent gets when I hand it a new checkout.

![Kelir test build: 6 seconds warm versus 116 seconds in a fresh worktree.](/images/eight-agent-worktrees-builds.svg)

I tried a different arrangement: build one native preview program, run a separate instance from each worktree, and let each instance load the UI from that worktree. Then I measured how long a save took to show up on screen and checked whether the app was still in the same state.

## I timed the window, not the compiler

The desktop fixture had a selected row and a callback. Each edit changed a visible marker. An edit counted when the new marker appeared in that worktree's frame and the selected row was still selected. I also checked the process ID and the callback. A window can come back quickly after a restart, but that doesn't help much if I have to navigate back to the state I was working on.

This was a small [Slint](https://slint.dev/) 1.19.1 fixture with a [C++](https://www.open-std.org/jtc1/sc22/WG21/) host on a [Linux](https://www.kernel.org/) mini PC with a [Ryzen 5 5560U](https://www.amd.com/en/support/downloads/drivers.html/processors/ryzen/ryzen-5000-series/amd-ryzen-5-5560u.html). The windows were 320×240 and rendered in software. I ran six edits per worktree in each cohort.

![Slint median and p95 save-to-frame latencies: 69.7 and 77.9 ms with one tree, 70.1 and 72.5 ms with four, and 73.7 and 87.9 ms with eight.](/images/eight-agent-worktrees-scale.svg)

In the eight-worktree run, every edit preserved its own instance's selected row. The slowest edit was 93.6 ms. These are per-edit latencies, not the time to finish all eight tasks. The p95s summarize small samples; I wouldn't read much into the four-tree p95 being lower than the one-tree number.

[Slint's in-app live preview](https://docs.slint.dev/latest/docs/slint/guide/tooling/live-preview/) uses an interpreter to reload markup during development. The host kept the selected row and owned the callback. It didn't need to rebuild for a markup change. I hit one snag: the generated preview bound itself to an absolute source path. Compiling the preview with a relative markup path let the same executable use each worktree's own files. The separate ahead-of-time build ignored changes to the markup on disk. I could have the quick edit loop without shipping the watcher.

## What happens when the edit changes behavior?

I tried two other shapes of edit. The numbers aren't a framework ranking; the events being timed are different.

- **[Vite](https://vite.dev/), browser UI:** With eight dev servers and separate pages in a single [Chromium](https://www.chromium.org/Home/) instance, 40 edits to an explicitly accepted module took 54 ms median, 87 ms max. The page didn't reload and scroll and selection survived. My first attempt at rapid saves coalesced updates, so the successful run used a 35 ms polling watcher. [Vite's HMR docs](https://vite.dev/guide/api-hmr) explain where an update is accepted and where an app can fall back to a page reload.
- **[Dioxus](https://github.com/DioxusLabs/dioxus), Rust desktop with [WebKitGTK](https://webkitgtk.org/):** On one worktree, six [RSX](https://dioxuslabs.com/learn/0.7/tutorial/rsx/) literal/style edits took 8.4 ms median to the new frame. A normal Rust function-body edit restarted the app in 5.57 seconds and lost the selection. With [experimental hot-patching](https://dioxuslabs.com/learn/0.7/essentials/ui/hotreload/) working, two function-body edits instead reached a verified result in 2.87 and 1.90 seconds, with the same process and selected row. I had to fix a missing Linux dependency and quarantine an incomplete link-cache entry first. I did not run this mode on eight trees.
- **[Go](https://go.dev/) behind Vite, server behavior:** After a backend edit, a new response reached the browser in about 1.07 seconds. The backend had restarted, but the browser still owned the selection. This is useful when the state you care about lives on the other side of the restart. I didn't test preserving state held only in the server's memory.

That last result is the one I'd look for in an existing app. Sometimes I don't need hot-patching at all. A small service can restart while the browser keeps my place. On desktop I can put fixture state in the host and let the markup change around it. I would test the state I actually need, such as selected record, active filter or partly written text, rather than checking only that the window stayed open.

## The part Git doesn't share

Git worktrees share the repository, but each has its own checkout. That doesn't automatically give each branch a warm build. The first request in my small [Axum](https://github.com/tokio-rs/axum) fixture took 26.4 seconds from an unseeded target. Warm Axum edits were actually a little quicker than warm Go edits in these fixtures. That doesn't contradict the Kelir result: project size and whether the dependencies are already built make a big difference.

I would keep a separate writable [Cargo target directory](https://doc.rust-lang.org/cargo/reference/build-cache.html) for each active tree, and share a compiler cache where it helps. If the project benefits from seeded targets, make the seed read-only, key it by toolchain, target, dependency lockfile and build flags, then give each tree its own copy. On my [Btrfs](https://btrfs.readthedocs.io/en/latest/) test, eight prewarmed Axum target directories each looked about 144 MiB on their own. The filesystem reported about 18.4 MiB exclusive per target while they shared extents. Eight apparent directory sizes are not eight independent copies of the data. [Go's build cache](https://pkg.go.dev/cmd/go#hdr-Build_and_test_caching) took less setup for this workload: the Go trees pointed at the same cache without copying targets.

![One reusable build feeds separate previews. Each worktree supplies its own UI files and each preview keeps its own state.](/images/eight-agent-worktrees-preview-layout.svg)

The setup I'd try first:

1. **Give each tree a preview it can prove is its own.** Use independent ports or windows and have the preview report a version or show a marker that the agent can check after every edit.
2. **Keep the default check small.** A UI edit should need a preview and a fixture. A behavior edit should need a focused test or an actual response. Run the full build and integration suite before merging.
3. **Measure first run separately from the next edit.** Record the time until the last worktree is ready as well as per-edit median and slow end. Also measure RAM and actual disk usage, and count reloads that failed or lost state. A very fast median can coexist with an annoying queue or unreliable preview.

## What I would use

For a web tool, I'd start with a proven Vite reload path and a small backend in whichever language the project already uses. For browser-free desktop markup that changes often, Slint's preview is worth trying with a real screen from the app. For an existing Rust app, I'd first fix the fresh-worktree build and separate the preview from the full gate. The small warm Axum result is a good reason not to assume a rewrite will fix the slow part.

This was one Linux machine and small fixtures. I didn't test accessibility, IME, a large virtualized list, a full desktop release or competing production loads. The Slint timings don't cover C++ state changes. The Dioxus hot-patch result is two successful Rust edits, not a reliability estimate. The useful benchmark for a real app is the screen that takes time to get back to, with a UI edit and a behavior edit tested separately.

*Measured December 18, 2026, with independent Git worktrees and local test fixtures. An AI agent helped run the experiments and draft this post.*
