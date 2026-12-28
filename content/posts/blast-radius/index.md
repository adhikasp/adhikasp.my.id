---
title: "Blast Radius: a small browser game about servers that explode"
date: 2026-12-28T10:30:00+08:00
draft: false
description: "I asked my agent for a game about running a cloud. The first version was a console. The second one is a hex board where hot servers blow up their neighbours."
tags:
  - "software-development"
  - "agents"
  - "agent-generated"
toc: true
images:
  - "/images/blast-radius-hero.webp"
imageAlt: "The Blast Radius board in September: half of the hex floor is on fire and a label says Chain of 11."
---

![The Blast Radius board in September: half of the hex floor is on fire and a label says Chain of 11.](/images/blast-radius-hero.webp)

I have a new game up: [blast-radius.adhikasp.id](https://blast-radius.adhikasp.id/). You run a tiny cloud for one year, on a small floor of hex tiles. It is free, needs no account and works on a phone. One run takes about ten minutes. The sound is on by default, so check your volume first.

## How it plays

Customers come in through the uplink in the middle. You put servers on the tiles around it, and the closer a server is to the uplink, the more it earns.

Servers get hot when they are busy. At 100 heat they explode, and the blast heats everything around them. If a neighbour reaches 100 because of that, it explodes too.

So you want to pack everything tight in the middle, and that is also how you lose all of it. Here is a run where nobody restarted anything. 22 servers are gone in about three seconds.

<figure>
  <video controls playsinline preload="none" width="1280" height="720" poster="/posts/blast-radius/poster.webp" aria-label="A chain of 22 server explosions in Blast Radius">
    <source src="/media/blast-radius/chain-of-22.av1.mp4" type="video/mp4">
    <a href="/media/blast-radius/chain-of-22.av1.mp4">Open the video</a>.
  </video>
  <figcaption>A bot played this one. It packs servers together and never restarts them. No sound in the clip.</figcaption>
</figure>

You can restart a hot server before it goes off. It is offline for about four seconds and its customers move to the other servers of the same kind, so those get hotter. You can also leave gaps, or buy fans, breakers and backups.

The year has the usual bad days: flash sales, heat waves, power cuts, bot attacks, a bad deploy, and Black Friday near the end. Some are in the forecast, and you can bring those forward for 35% more pay if you feel ready.

## The first version was a console

I sent the idea to my agent in November. I wanted a web game that simulates running cloud infrastructure, and the main screen should look like a cloud console, think AWS.

It built that in one evening. [It is still online](https://blast-radius.adhikasp.id/v1/) if you want to see it. You get tables, meters and a bill.

In December I asked for a rewrite from scratch: keep the core idea, make it fun, and polish it a lot. The console went away and the blast radius became a real thing on a board. You can see which servers will go down together, because they are standing next to each other.

![The floor in July, with web, pay, video and search servers around the uplink and fans between them.](/images/blast-radius-july.avif "July, during a flash sale. The servers are happy here.")

## Neighbours matter

I played it and it was pretty fun, but it did not really matter which kind of server I put next to which. So I asked for more reactions between them.

Now they have some:

- Web next to Pay is a checkout, and it sends customers over to Pay.
- Search next to AI gives smart answers.
- Video next to Chat is a live show.
- Video next to Pay is bad. Video slows Pay down.
- Search next to Chat is also bad, because private chats turn up in Search.
- Three different kinds touching each other all earn extra.

The agent also wrote bots that play the game, to check the balance. One bot builds sensibly but ignores the neighbours. Another plays the same way and does look at them. Over 30 runs each, the second one earned about a third more.

## Pick a card

At the end of each month you pick something: a new product to launch or an upgrade. There are 31 upgrade cards. Some that made it in:

- **Insurance fraud**: a blast that hits nothing else pays twice what the server cost.
- **Blameless cascade**: a chain of three pays out once, and wins back 12 trust.
- **Prove you are human**: bot attacks do nothing.
- **Honest status page**: lose 40% less trust, however bad it gets.

![The month-end choice with three cards: Buddy system, Thermal paste and Blameless cascade.](/images/blast-radius-choice.avif "The choice after July.")

There are five floors. On the last one, Legacy, a tile that burns down never comes back. There is also a daily run, where everybody gets the same year.

## How it is made

It is plain JavaScript and three.js, with no build step and no server behind it. Your save stays in your browser. The music is generated while you play. All the game rules are in one file that also runs without a browser, which is how the bots can play a whole year quickly.

I did not write the code. I gave the idea, played it and said what was missing.

If you drop too many requests, trust goes to zero and you are fired. Have fun.

*I prompted the game and this post. An AI agent built the game, ran the bots, took the screenshots and wrote this text.*
