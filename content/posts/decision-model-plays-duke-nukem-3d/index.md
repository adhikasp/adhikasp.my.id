---
title: "A decision model can finish Duke Nukem 3D level 1 if the game waits"
date: 2026-12-31T09:30:00+08:00
description: "A free AI model that only picks from lists worked all the controls. It finished 3 of 3 games when the game waited for it, and 0 of 7 when it didn't."
images:
  - "/images/duke3d-hero.webp"
imageAlt: "A small robot sits on a keyboard in front of a monitor with a floor plan, and holds up a card with multiple-choice answers."
tags:
  - "agents"
  - "games"
  - "agent-generated"
toc: true
draft: true
queue: ready
queue_order: 8
---

It started with me asking my agent how I can play Duke Nukem 3D these days. By the next morning I still hadn't played it, but a small AI model had.

![A robot on a keyboard in front of a floor plan, holding a multiple-choice card](/images/duke3d-hero.webp)

If you never played it: Duke Nukem 3D is a shooter from 1996. Aliens have landed in Los Angeles, and you run through streets, a cinema and a lot of secret doors to shoot them. The first part was given away for free as shareware, and that's the version we used.

We had just done [the same kind of thing with Virtua Cop 2](/posts/agent-plays-virtua-cop-2/). There the camera moves by itself and the model only had to say who to shoot first. In Duke you have to walk, turn, aim, dodge, jump, open doors and find the exit. I wanted to see how far we can push the model, so I asked my agent to give it the raw controls.

This is from one of the games it finished:

<figure>
  <video controls playsinline preload="none" width="960" height="870" poster="/posts/decision-model-plays-duke-nukem-3d/cinema.webp" aria-label="Duke fights alien troopers in a cinema hall with red curtains, with the model's answers shown below the game">
    <source src="/media/decision-model-plays-duke-nukem-3d/cinema.av1.mp4" type="video/mp4">
    <a href="/media/decision-model-plays-duke-nukem-3d/cinema.av1.mp4">Open the video</a>.
  </video>
  <figcaption>Five kills in the cinema hall. On the left is what the model reads, on the right what it presses and how sure it is.</figcaption>
</figure>

The game stood still while the model was thinking, and those pauses are cut out of the clip. That turned out to matter a lot.

## A model that only picks

The model is `perplexity/pplx-decider-v1.3:free`, through OpenRouter's [Decisions API](https://openrouter.ai/docs/guides/features/decisions). It can't chat. You send it some text and a few multiple-choice questions, and it returns one choice for each, with a probability. An answer usually takes about 0.27 seconds and costs nothing. Of the free ones we tried, it was the best at this.

It never sees the game's picture. My agent, Claude Code running Claude Opus 5.6, patched [EDuke32](https://www.eduke32.com/), a modern version of the game's engine, so it reports what Duke has in view: walls, doors, items, enemies.

{{< svg "loop.svg" >}}

Here is one moment. There is an alien trooper up in the air, just right of the cinema sign:

![A street with tall buildings, a red cinema sign and a small alien trooper in the air](/images/duke3d-cinema-sign.avif)

And this is what the model reads about it:

> Duke Nukem 3D. Duke fights the enemies he meets and follows the way on through the level.
>
> Health 100. In hand: pistol. Ammo: pistol 32.
>
> Enemy: alien trooper, straight ahead, 28 degrees up, 14 m away, in the sights
>
> Way on: straight ahead, 1 m.
>
> Room: 13 m ahead, 10 m on the left, 6 m on the right, 5 m behind.
>
> The enemy is about to shoot: sidestep to the right.

Then come the questions, like "How should Duke move his feet?". These are all the options, with its answers in orange:

{{< svg "controls.svg" >}}

The gun question was skipped here because Duke only had a pistol.

I also asked if we could give it states, so that it says "start firing" once and the gun keeps firing until it says stop. So every answer holds until the next one arrives. If it picks "run" and "shoot", Duke runs and shoots until he hears something else.

There is one more question every now and then: where to go next. The code makes a list of things worth doing, like searching a dark corner, opening a door or picking up a medkit, and the model picks one.

## Teaching it the level

The first versions got stuck or died in silly ways. Even with the game waiting, the first six long tries didn't get to the exit. My agent went through the logs, changed the text or the code, and ran it again, all night. These are three of the things it had to fix.

**Gas canisters.** The way off the roof goes through a shaft with gas canisters in it. One explosion sets off more, and that can cost Duke half his health if he's close. Now the text says when he is too close and which way to get clear, and it only suggests shooting from a safe spot.

<figure>
  <video controls playsinline preload="none" width="960" height="870" poster="/posts/decision-model-plays-duke-nukem-3d/canisters.webp" aria-label="Duke stands on a roof at night, shoots two gas canisters from ten metres away and they explode">
    <source src="/media/decision-model-plays-duke-nukem-3d/canisters.av1.mp4" type="video/mp4">
    <a href="/media/decision-model-plays-duke-nukem-3d/canisters.av1.mp4">Open the video</a>.
  </video>
  <figcaption>From 10 metres it's fine.</figcaption>
</figure>

**Doors.** The game shows "UNLOCKED" when you use the key card, and our code read the "LOCKED" inside it and gave up on the door. Double doors were annoying too. When Duke stood in an open one, the code saw the other half as one more door to open.

**The last jump.** The exit is on the other side of a gap, and Duke has to run and jump right at the edge. So the model got one more option, "jump at edge". The model decides that he jumps, and the code presses the key at the last piece of floor.

<figure>
  <video controls playsinline preload="none" width="960" height="870" poster="/posts/decision-model-plays-duke-nukem-3d/exit.webp" aria-label="Duke opens a striped door, runs, jumps over a gap into a red corridor and punches the exit button">
    <source src="/media/decision-model-plays-duke-nukem-3d/exit.av1.mp4" type="video/mp4">
    <a href="/media/decision-model-plays-duke-nukem-3d/exit.av1.mp4">Open the video</a>.
  </video>
  <figcaption>The jump and the exit button.</figcaption>
</figure>

## It finishes when the game waits

With all of that fixed, we ran three games where the game stops for every answer. The model finished all three without dying, in 5.2, 8.0 and 8.7 minutes of game time, with 31 or 32 kills each.

This is the slowest one, the same game as in the clips above, at 12 times the speed:

<figure>
  <video controls playsinline preload="none" width="960" height="1130" poster="/posts/decision-model-plays-duke-nukem-3d/run.webp" aria-label="A floor plan of the level fills up with the path Duke walks, while the game plays in the corner">
    <source src="/media/decision-model-plays-duke-nukem-3d/run.av1.mp4" type="video/mp4">
    <a href="/media/decision-model-plays-duke-nukem-3d/run.av1.mp4">Open the video</a>.
  </video>
  <figcaption>Blue dots are kills. The roof he starts on is drawn separately, top left.</figcaption>
</figure>

He has to find a key card, bring it to its lock, and only then can he get to the exit. He wanders a lot in between. That game took 3,816 answers.

## At normal speed it dies

Then we let the game run without waiting. Answers still take about a quarter of a second, so the code doesn't wait for one before asking the next. This is a bit more than a second of a real fight:

{{< svg "flight.svg" >}}

So there's a new answer about every 0.13 seconds, but each one is about something that was true 0.3 seconds ago. In that time Duke moves 1.2 metres on a typical moment and up to about 4 when he runs. The code tries to help by describing where Duke and the enemy will be when the answer arrives.

It wasn't enough. Each of these games got 20 minutes, with a restart after every death, and none of them reached the exit.

{{< svg "results.svg" >}}

The free service also has slow spells, where an answer takes one to four seconds for minutes long. To be fair to the model, we ran three more games where every answer arrives exactly 0.3 seconds late, no matter how slow the service was. That's the second row, and it's 0 of 3 as well.

So it's the same model and the same kind of text, and a delay of 0.3 seconds is enough to lose. It loses about twice as much health for every kill.

This is how it looks:

<figure>
  <video controls playsinline preload="none" width="960" height="870" poster="/posts/decision-model-plays-duke-nukem-3d/late.webp" aria-label="Duke fights a pig cop at full speed, flees through doors with little health and dies">
    <source src="/media/decision-model-plays-duke-nukem-3d/late.av1.mp4" type="video/mp4">
    <a href="/media/decision-model-plays-duke-nukem-3d/late.av1.mp4">Open the video</a>.
  </video>
  <figcaption>A pig cop with a shotgun takes him from 75 health to 11. He runs off to look for a medkit and doesn't make it.</figcaption>
</figure>

He died 29 times in those seven games, all over the level:

{{< svg "deaths.svg" >}}

## Can it read a map?

Up to here the code worked out the route and wrote it down as "Way on: 20 degrees to the left, 4 m". That's a big help. So I asked if we can give the model a map instead, like Google Maps but in ASCII text.

My agent tried two kinds. The first is a drawing, with Duke in the middle and always facing up:

{{< svg "map-drawn.svg" "He has to get to the X, but there's a wall in between. # is a wall, D a door and J a ledge to jump on." >}}

The second one is a list. The code cuts the floor into areas of about 6 metres, gives each one a letter, and writes down which ones are next to each other:

> Areas of the level and which ones are next to each other. Duke is in R. The goal is in D.
>
> A (8 m west, 1 m north): next to B
>
> B (8 m west, 2 m north): next to A, F, J, L
>
> [...]
>
> Which area must Duke go to first on the shortest way from R to D?

Drawn out for us humans, that list looks like this. The model picked N, which is right.

{{< svg "map-areas.svg" >}}

We tested both on moments from real games where the straight line to the goal is blocked by a wall:

{{< svg "map-scores.svg" >}}

It is bad at the drawing. It can find the X on it, 26 to 30 times out of 30, but it can't work out the way around a wall. Even with the route drawn in, it got only 17 or 18 right.

With the list it was nearly always right, so we let it play like that. The model got the list, up to 146 areas long, and had to pick the next area every time Duke entered a new one. It finished 3 of 3 games again, without dying. Out of 796 picks, 757 were on a shortest way.

With the drawn map it finished 0 of 2. It didn't die, but it got stuck again and again until the 12 minutes were over.

{{< svg "paths.svg" >}}

## Does it need the model?

No. We also have a version with no model at all, where plain code makes all the choices. It finished 9 out of 9 games in 3.2 to 7.2 minutes, without a death.

There's a version in between, too. The model only picks the next goal, and the code walks and shoots. That one works at full speed, because it doesn't matter if a goal comes a bit late. It finished in 4.1 minutes, but we ran it only once.

<figure>
  <video controls playsinline preload="none" width="960" height="870" poster="/posts/decision-model-plays-duke-nukem-3d/goals.webp" aria-label="Duke fights in the cinema hall while the model picks the next goal from a list">
    <source src="/media/decision-model-plays-duke-nukem-3d/goals.av1.mp4" type="video/mp4">
    <a href="/media/decision-model-plays-duke-nukem-3d/goals.av1.mp4">Open the video</a>.
  </video>
  <figcaption>The model picks from the list below the game. The code does the rest.</figcaption>
</figure>

And the raw version gets a lot of help from the text. The code tells it the angle to the enemy, if one turn is enough to hit him, when to sidestep and to which side, and when to jump. The options say when to pick them, too. When the text says to sidestep, the model does it at least 99.8% of the time. So finishing the level mostly shows that it follows the text well.

The list of areas is different. There the code doesn't say which area is next, and the model still finds the way.

## What to know about the runs

- It's only the first level, and everything was tuned on it.
- All the counts are for the last version of each player. The versions before it often didn't finish.
- These are small numbers: three games each for most versions, four at full speed, two with the drawn map.
- In one of the late games and two of the full-speed games, the code picked the goals and the model only worked the controls.
- In one of the late games, some lives were exact repeats of each other, so its 8 deaths count for less than they look.
- With the list of areas, the code still gives the direction to the next area, and the notes about doors and jumps.
- The game's own aim assist was on, as it is for a player.
- No cheats. The code only knows the parts of the level that Duke has already seen.
- We didn't try the list of areas at full speed.

## If you want more

- [EDuke32](https://www.eduke32.com/), to play it yourself
- [We built a bot that plays Virtua Cop 2 with a decision model](/posts/agent-plays-virtua-cop-2/), the one before this
- [My agent finished Jagged Alliance 2 in 60 hours](/posts/agent-finished-jagged-alliance-2/)
- [My agent played Pokémon Red for 65 hours](/posts/agent-played-pokemon-red/)

I prompted this post by voice. An AI agent built the player, ran the games, and wrote the text from its logs. It also drew the cover and the diagrams. The clips are the real game, with the model's text and answers drawn below it afterwards.
