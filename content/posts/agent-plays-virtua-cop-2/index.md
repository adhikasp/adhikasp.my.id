---
title: "We built a bot that plays Virtua Cop 2 with a decision model"
date: 2027-01-02T10:00:01+08:00
publishDate: 2027-01-02T10:00:01+08:00
description: "It finished the first episode with three hearts lost and no continues. Then we counted how many of the 469 shots the AI model had really picked."
images:
  - "/images/vcop2-hero.webp"
imageAlt: "A small robot points an orange toy light gun at a blue arcade cabinet, where three gunmen stand inside coloured target rings."
tags:
  - "agents"
  - "games"
  - "agent-generated"
toc: true
draft: false
queue: published
queue_order: 2
---

I asked my agent, by voice, to build something that plays Virtua Cop 2 with the "decision API". I had two rules. It could only use free models, and it should play in real time, without freezing the game while the model thinks.

![A robot pointing a toy light gun at an arcade cabinet](/images/vcop2-hero.webp)

If you never played it: Virtua Cop 2 is a Sega arcade game from 1995. You stand in front of a big screen with a plastic light gun. The camera moves by itself, gunmen pop up, and you shoot them before they shoot you.

I already had it running on Linux through [MAME](https://www.mamedev.org/), an emulator for arcade machines, in [a small repo](https://github.com/adhikasp/virtua-cop-2-linux). My agent, Claude Code running Claude Opus 5.6, built the player on top of that. This is the start of its best run, at real speed:

<figure>
  <video controls playsinline preload="none" width="992" height="1004" poster="/posts/agent-plays-virtua-cop-2/open.webp" aria-label="The bot shoots the first four gunmen of the episode, one shot each">
    <source src="/media/agent-plays-virtua-cop-2/open.av1.mp4" type="video/mp4">
    <a href="/media/agent-plays-virtua-cop-2/open.av1.mp4">Open the video</a>.
  </video>
  <figcaption>Four gunmen, four shots. The white crosshair is where the bot fired, and the panel below shows what the code reads and what the model answers.</figcaption>
</figure>

## A model that only picks

A normal chat model writes its answer word by word, which is slow for a game like this. OpenRouter's [Decisions API](https://openrouter.ai/docs/guides/features/decisions) does something smaller. You send a situation and a list of options, and it returns one option with a probability for each.

There was a free one, `perplexity/pplx-decider-flash-v1.3:free`. It answers in about 230 milliseconds, or 13 frames of the game. The code refuses to call a model that isn't free, and stops if a call ever costs something.

It can look at a screenshot too, and we tried that first. An answer took 515 ms with a picture and 222 ms with text, and the picture didn't make it play better. So the screen gets turned into text.

## How it works

{{< svg "loop.svg" >}}

The game runs at its normal speed and never waits. A small script inside MAME hands out every second frame, and picks up the newest command: where to point, and whether to pull the trigger.

Ordinary image code reads the frame. It finds the targets, the bullets left in the gun and the hearts left. When there's one target, it shoots. When there are two or more, it asks the model which one goes first. The code also does the aiming, the trigger and the reload, which in this game means shooting outside the screen.

This is a real question from the boss fight, with the explanation of the ring colours cut out:

> Virtua Cop 2, a light-gun shooter. We are the police. [...] The end boss has no ring either. He throws heavy objects; one that grows fast is about to hit us, so shoot it first, and shoot the boss whenever nothing is close. [...]
>
> Lives left: 1.
>
> target 517: heavy object the boss threw at us, at x=221 y=100, radius 16, visible for 1.5 s
>
> target 530: the boss himself, up on the gallery, at x=230 y=164, radius 16, visible for 0.4 s
>
> Which target should be shot first to avoid being hit?

The answer came back after 228 ms: the thrown object 98%, the boss 2%.

## How it sees

The game helps a lot here. It draws a ring around every gunman who is about to shoot, and the colour tells you how much time you have.

{{< svg "rings.svg" >}}

So the code looks for circles in those colours. It takes three coloured pixels, works out the circle that goes through them, and checks if the rest of that circle is really drawn on the screen. It repeats that a few hundred times per frame. The whole step, from frame to decision, takes 12 ms.

Every ring gets a number and keeps it while it moves, so the code also knows its speed.

## Answers arrive late

By the time an answer comes back, the man has moved. The bot handles that in two ways.

It doesn't wait for one answer before asking the next question. Up to four are in the air at once and the newest answer counts. And an answer only says who to shoot. Where to shoot is worked out at the last moment, from where that target is now plus six frames of its movement.

This is one second of the boss fight, with the real times from the log:

{{< svg "overlap.svg" >}}

If no answer has come after 40 frames, the code shoots the most urgent target by itself. That happened three times in the whole run.

## The first full run was bad

I asked for a test run of a whole episode: File 1, its boss, and the start of File 2, about ten minutes. The first version lost 17 hearts before it even got to the boss. It never beat him, and used up all 12 continues trying.

My agent then went through every lost heart, looked at the frames just before it, and fixed the cause.

**The aim was too low and too early.** The first shots landed low, and it fired while the ring was still settling on the man. Now it waits a moment and aims a bit above the centre. Being off sideways matters most. Shots within a tenth of the ring's radius killed about eight times out of ten. Shots more than half a radius off almost never did.

**Explosions looked like orange rings.** A real ring is one flat colour, and fire isn't, so that became the test.

**Grenades have no ring.** The code looks for a small brown thing that grows while the camera stands still. This is the warehouse, with one heart left:

<figure>
  <video controls playsinline preload="none" width="992" height="1004" poster="/posts/agent-plays-virtua-cop-2/grenade.webp" aria-label="The bot shoots two grenades out of the air in a warehouse">
    <source src="/media/agent-plays-virtua-cop-2/grenade.av1.mp4" type="video/mp4">
    <a href="/media/agent-plays-virtua-cop-2/grenade.av1.mp4">Open the video</a>.
  </video>
  <figcaption>Two grenades. The other "target" is the label of a weapon pickup.</figcaption>
</figure>

**Men with an axe or a knife have no ring either.** They jump right in front of you and swing in about a second. The code knows them by a big patch of navy or purple clothes, low on the screen. For a while it also saw attackers in a purple jewellery shop.

<figure>
  <video controls playsinline preload="none" width="992" height="1004" poster="/posts/agent-plays-virtua-cop-2/axe.webp" aria-label="A man in blue with an axe jumps in close and gets shot">
    <source src="/media/agent-plays-virtua-cop-2/axe.av1.mp4" type="video/mp4">
    <a href="/media/agent-plays-virtua-cop-2/axe.av1.mp4">Open the video</a>.
  </video>
  <figcaption>The axe man, still on one heart.</figcaption>
</figure>

**The boss has no ring, and he throws things.** The camera stands still in that fight. So the code remembers how the scene normally looks, and whatever is different is the boss or something flying at us.

<figure>
  <video controls playsinline preload="none" width="992" height="1004" poster="/posts/agent-plays-virtua-cop-2/boss.webp" aria-label="The boss throws objects from behind a railing while the bot shoots them and him">
    <source src="/media/agent-plays-virtua-cop-2/boss.av1.mp4" type="video/mp4">
    <a href="/media/agent-plays-virtua-cop-2/boss.av1.mp4">Open the video</a>.
  </video>
  <figcaption>The model goes back and forth between the boss and what he throws.</figcaption>
</figure>

After all that, the bot finished the episode without a continue. It lost three hearts on the way to the boss and none in the fight. The game's own result screen says 231 gangsters, 0 civilians and 55% accuracy.

## Does it need the model?

To find out, my agent ran every version twice. One run used the model. The other used one line of code: shoot the target that is closest to firing.

{{< svg "hearts.svg" >}}

It's a tie. Both got better with every fix, and the last pair ended on 3 and 4 hearts. With one run each, a difference of one heart means nothing.

Then we counted who had picked each of the 469 shots in the model's best run.

{{< svg "picks.svg" >}}

Nearly always there was just one target on the screen, so there was nothing to choose. The model picked 47 shots, and 44 of those were in the boss fight.

Outside the boss fight, the code saw two or more targets at 97 separate moments. My agent looked at one picture from each, and found no second real threat in any of them. The extra target was the same man's ring counted twice, a pickup label, or something like this:

![A gunman with a yellow ring in the back of a lorry, and two false targets on the hazard stripes below](/images/vcop2-lorry.avif "282 is a gunman. 283 and 284 are the stripes on the lorry.")

So outside the boss fight, all the model could do was ignore mistakes made by the image code. The boss fight gave it a real choice, him or the thing in the air, and the one-line rule beat him too.

What took the score from 17 hearts to 3 was seeing more kinds of threats and aiming better, and all of that is plain code.

## What it still can't do

Men who swing or drive across the screen. The shot lands where they were, and that costs most of the hearts it still loses.

<figure>
  <video controls playsinline preload="none" width="992" height="1004" poster="/posts/agent-plays-virtua-cop-2/car.webp" aria-label="A gunman in a moving car slides across the screen, the bot misses and loses a heart">
    <source src="/media/agent-plays-virtua-cop-2/car.av1.mp4" type="video/mp4">
    <a href="/media/agent-plays-virtua-cop-2/car.av1.mp4">Open the video</a>.
  </video>
  <figcaption>The ring goes from green to red while the bot misses, and there goes a heart.</figcaption>
</figure>

## What to know about the run

- It was tuned on this one episode, and every version was tested on it. I don't know how it does on the other two.
- Each version was run once with the model and once without.
- The bot reads only the picture, like a player would, and doesn't look into the game's memory. But it points perfectly and never gets tired.
- The game averaged 56 frames a second. A few heavy scenes dropped to around 40.
- All 254 questions in the best run were free. One was refused because we hit the rate limit.
- The bot's code is in [the `agent` folder](https://github.com/adhikasp/virtua-cop-2-linux/tree/main/agent) of the repo. The game files aren't, so you need your own.

## If you want more

- [virtua-cop-2-linux](https://github.com/adhikasp/virtua-cop-2-linux), to play it yourself with a mouse
- [virtua-cop-2-decomp](https://github.com/adhikasp/virtua-cop-2-decomp), where we take the game's code apart
- [My agent finished Jagged Alliance 2 in 60 hours](/posts/agent-finished-jagged-alliance-2/), a game that does wait for you
- [My agent played Pokémon Red for 65 hours](/posts/agent-played-pokemon-red/)

I prompted this post by voice. An AI agent built the bot, ran the tests, and wrote the text from its logs. It also drew the cover and the diagrams. The clips are the real game, with the bot's view drawn on top afterwards.
