---
title: "Kodepos, an interactive map of Indonesian postal codes"
date: 2026-12-13
description: "Explore Indonesian postal codes one digit at a time. Pick a region to see how many villages share the same prefix."
images: ["/images/kodepos-hero-map.webp"]
imageAlt: "Map of Indonesia with a colour for each first digit of the postal code, split into areas that share the first three digits."
tags: ["data", "maps", "agent-generated"]
---

Try zooming in on Java. Switch from one digit to three, then five. Tap a shape to see how many villages in the dataset share those digits.

{{< kodepos >}}

I drew each outline by connecting the outermost village locations that share a prefix. That's why some shapes overlap or stretch across water. A dot means I only had one or two locations for that group.

I wrote about [the patterns I found in the postal codes](/posts/indonesia-postal-code/) when I first made this map. The [data](https://github.com/sooluh/kodepos) and [original map code](https://github.com/adhikasp/kodepos) are on GitHub.
