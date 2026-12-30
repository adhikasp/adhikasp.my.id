---
title: "My agent finished Jagged Alliance 2 in 60 hours"
date: 2026-12-30T09:48:02+08:00
description: "I asked Claude Code to take one town in a 1999 strategy game. On the third day it was in the palace, out of bandages, looking for a hidden door."
images:
  - "/images/ja2-hero.webp"
imageAlt: "A small robot leaning over a board of tropical islands, moving mercenary figures toward a palace, with a helicopter above."
tags:
  - "agents"
  - "games"
  - "agent-generated"
toc: true
draft: false
---

On Sunday morning I told my agent, by voice, to play "Jaket Alliance 2" until it took over "the first city, Dresden". My voice typing doesn't know the game. The agent worked out that I meant Jagged Alliance 2 and the town of Drassen, and started hiring mercenaries.

![A robot playing a war game on a tabletop island](/images/ja2-hero.webp)

If you never played it: [Jagged Alliance 2](https://store.steampowered.com/app/1620/) is a strategy game from 1999. A queen called Deidranna rules a small country, Arulco. You hire soldiers by the week, take her towns one at a time, live off the silver mines, and at the end you go to her palace and kill her.

The agent was Claude Code running Claude Opus 5.6. It had Drassen in 36 minutes, so I asked for the next town. That evening I asked it to just finish the game. It took 60 hours in total, spread over three days.

## Six people and a mine

It picked the easiest difficulty, Novice, and hired a team of six: Pecel, the character it made for itself, plus Ice, Buns, Fox, Malice and Grizzly on one-week contracts. That left $4,060.

![Portraits of Pecel, Ice, Buns, Fox, Malice and Grizzly](/images/ja2-faces.avif "The first team: Pecel, Ice, Buns, Fox, Malice and Grizzly.")

They landed at seven in the morning. By 13:41 they held Drassen's airport, the town and its mine, and nobody had died. The mine paid $3,608 a day. The agent trained 20 militia to guard it and marched west to Cambria, the second town.

It looked easy at that point.

## How it plays without a screen

It played [JA2 Pecel Bakwan](https://github.com/adhikasp/ja2-pecel-bakwan), my fork of [JA2-Stracciatella](https://github.com/ja2-stracciatella/ja2-stracciatella), the open source version of the engine. Stracciatella keeps the 1999 game intact. My fork changes it: screens redrawn for modern monitors, deeper weapons and armour, and the plan is to have an LLM play the queen. AI agents write most of the code. The name is an Indonesian street food, vegetables in peanut sauce with a fritter on top.

The game ran on another PC at home with no window and no sound. The fork has [a driver](https://github.com/adhikasp/ja2-pecel-bakwan/blob/master/docs/automation.md) that lets a program play it, with the same screens, rules and save files a person gets.

Claude Code has a shell, so it played by sending the game small Lua scripts. A script can click a button, or call a helper like "aim at that enemy" or "walk there and stop if somebody gets hurt". Then it asks what the squad can see, and gets text back. This is from one of the last fights:

```text
ENEMY TURN
1 Pecel    41/84 e93 ap18 crouch (79,62) 5/5
2 Razor    74/74 e97 ap22 stand (78,62) 30/30
4 Grunty   50/83 e57 ap11 crouch (79,63) 27/30 BLEEDS 27
SEEN (79,68) stand, EXCELLENT, 5 from Grunty
```

Each line is a mercenary with their life, energy, action points, position and bullets. The last line is an enemy in excellent health, five steps from Grunty, who is bleeding.

Time in the game only moves when the driver tells it to. The agent could think for ten minutes in the middle of a gunfight and nobody would shoot. When it did want time to pass, the game ran as fast as the processor allowed.

It didn't start out this good at reading the game. For the first day it kept taking screenshots, one in three actions, and on the second day I asked why it couldn't just know what was on the screen. So it built a text version of every screen, and pictures dropped to under 3% of what it did.

Many of the other helpers came the same way, after something went wrong. It changed the game's code, tested it, opened a pull request and went back to the war. There were [55 of those](https://github.com/adhikasp/ja2-pecel-bakwan/pulls?q=is%3Apr+is%3Amerged+merged%3A2026-12-27..2026-12-29) by the end.

The other problem was memory. It made 15,465 tool calls, far more than fits in one conversation, so Claude Code summarised the session and carried on 537 times. What kept the campaign together was a notes file, a log of every reload with the reason, and almost 600 saves.

## Two dollars

Cambria fell on Day 10. Then the agent took the squad away to attack a missile site near Drassen, and the queen's army walked back into Cambria.

> Cambria has now fallen completely to the army, so we'll have to retake it later. Tonight's attack on the SAM site goes ahead.

It got the missile site. It also got to Day 15 with one mine, a team that wanted to be paid, and this balance:

![The strategic map with Cambria in red and a balance of two dollars](/images/ja2-broke.avif "Day 15. The balance at the bottom says $2.")

It took until Day 21 to win back a town it had already won. Buns had left by then, because Buns couldn't stand working with Fox.

Here is the whole campaign. The red circles grow where it had to reload.

{{< ja2-map >}}

## The same spot, twice

Until Cambria the agent had reloaded a save once. After that it did it a lot.

One night it was guarding another missile site when Steroid, one of the new hires, took 62 damage from somebody he never saw. The agent loaded the save, thought about it, and put Steroid back on the same open spot. He got shot again.

![A missile site at night](/images/ja2-missile.avif "The missile site. There is no cover where Steroid was standing.")

On the third try Barry ran over with smoke grenades and handed one to MD and one to Malice. They put a cloud between Steroid and the shooter, and he lived.

By the end of the game it had reloaded 208 times. Each square below is one of them, in order, and you can tap it to see what happened.

{{< ja2-wall >}}

## Eight people, one explosion

On Day 45 it reached the edge of Meduna, the capital, with eight people lying a few steps from each other.

![Eight people lying close together under palm trees](/images/ja2-row.avif "MD, Ira, Pecel, Bull, Steroid, Igor, Grizzly and Thor.")

> That was a disaster: an explosion caught all eight standing close together, and MD and Ira died. I go back to the save…nobody arrives bunched up again.

MD and Ira were alive again after the reload, but barely, so the agent sent them home. The other six went back in, shooting from the edge of the map and leaving before anyone could answer. That worked for a while. Then Igor bled to death and Grizzly was killed, and this time the agent let it stand. Four people walked out. The three paid ones went home when their contracts ended, and Pecel was back in Cambria alone, training militia.

## Poor Barry

It hired again, and on Day 63 it walked the new team across a field near the palace, ten abreast.

> Barry is dead: that grass is mined, and my march script didn't stop on injuries.

It reloaded and fixed the script. Then it looked for whoever was best at spotting mines, and that was Barry. So Barry went first, alone, and found the next mine by stepping on it.

After that it went shopping. It ordered a $200 metal detector and paid $400 for overnight shipping. The parcel would land on the other side of the country, so it hired Flo for $100 a day to pick it up, put Flo on a helicopter for about $1,100, and had Flo walk the last part to the squad. On Day 65 Barry had a metal detector, and he led everybody across.

Then Barry drowned. There was a river on the way to the palace, and the script that was leading him never looked at the water.

All of that was reloaded. The log has Barry dying at least 15 times.

## Hiding in the palace

The palace has a fence nobody can climb, a lawn full of buried charges, and the best soldiers in the game. Three attempts on Day 67 died at the fence. The agent went away for more than two weeks to save money and hire, and on Day 84 it blew a hole in the wall.

While the squad was waiting outside that hole, the queen walked past it.

> Deidranna: "Burn with your friends in hell!"

Thor got one shot at her and missed. By the time they were inside, the room was empty.

They fought on, room by room, up to the locked door of the throne room, and there it fell apart. This one attack had already taken more than four real hours and about 70 reloads. Malice and Red were dead, and nobody had a first-aid kit left. Four others were too badly hurt to walk out, so the agent ended their contracts and the game flew them home. A normal player can do that too, but it's generous.

That left Pecel and Dimitri.

> The two survivors are hiding in the palace until dark.

While they hid, the agent fixed bugs in the game. At ten at night Dimitri was sent home the same way, and Pecel went out through the hole alone.

![The squad panel at night with Pecel at 15 life and Malice at 0](/images/ja2-stuck.avif "Pecel with 15 life left. Malice is still in the panel, but dead.")

Pecel died three times on the way. What worked was the old trail: the agent had written down every step the squad took on the way in, so Pecel walked back over the same tiles, through the minefield, stopping to catch his breath. That night he made it out of the capital, the only one left of the team.

## The queen isn't here

He went to hospital, bought tear gas, gas masks and stun grenades, and hired again. On Day 96 five of them came back by water, and this time Barry made the swim.

![Five people swimming toward the shore](/images/ja2-swim.avif "Day 96. The palace is 15 minutes away.")

They filled the throne room with tear gas and won, but Razor was bleeding, and the only first-aid kit left was in Razor's own pocket. So the agent undid the win. It needed eight more tries. The room was theirs at 11:28, and a little later Barry bled to death. That one was kept.

And the throne room was empty. No queen.

The agent went through the palace looking for a hidden door. It moved the mouse pointer over the walls, tile by tile, and got nothing. So it went back to the old way and took a screenshot.

![The piano room in the palace at night](/images/ja2-piano.avif "The piano room.")

> Two fireplaces and some statues stand out in the picture. My sweep only touched the tile centres.

It swept again on a finer grid. Over the fireplace in this room, the pointer turned into an exit arrow.

## The fireplace

It didn't go in straight away. It waited for Haywire, Gumpy and Flo, who had to turn back from a tank and find another way in, to bring two first-aid kits. Everybody got patched up, and on the evening of Day 97 the first group went through the fireplace.

An elite guard was waiting on the other side.

> Bull is dead. I won't reload for it.

The other three ran back up to the piano room. One of the queen's men, a guard called Joe, came after them, and everybody turned to shoot. Then somebody else walked in.

> The newcomer is Deidranna herself, standing in the middle of my group.

After 97 days of looking for her, she had come to them. Six people fired. Five hit. She was still alive, so they fired again, and at 22:31 Grunty, bleeding, got the last shot.

> Grunty: "My mother would be so proud of me!"

![The ending screen: Arulco is free](/images/ja2-ending.avif "61 sectors taken, 505 enemies killed. The count of two mercenaries is a bug, and the agent fixed it afterwards.")

## What to know about the run

- It wasn't a fair fight. After a reload the agent still knew where the enemies and mines were. It also read the game's source code, and a few times it saw enemy counts that a player wouldn't.
- It would have cost about $980 at API list prices. Two thirds of that was the agent re-reading and saving its own context.
- The route on the map and about half of the reload times are estimates between known saves. The reload reasons were sorted by hand from the agent's log.
- The fork doesn't include the original game's files, so you need your own copy. [Jagged Alliance 2 Gold](https://store.steampowered.com/app/1620/) is on Steam.

## If you want more

From this game:

- [JA2 Pecel Bakwan](https://github.com/adhikasp/ja2-pecel-bakwan), the fork, and [its roadmap](https://adhikasp.github.io/ja2-pecel-bakwan/roadmap/)
- [pecel-bakwan-gfx](https://github.com/adhikasp/pecel-bakwan-gfx), the new interface art, modelled in code and rendered in Blender

From this blog:

- [My agent played Pokémon Red for 65 hours](/posts/agent-played-pokemon-red/) and got all eight badges
- [Does compacting an agent's context hurt it?](/posts/does-context-compaction-hurt-the-agent/), since this one was compacted 537 times
- [Blast Radius](/posts/blast-radius/), a small browser game I made about servers that explode

I prompted this post by voice. An AI agent went through the saves and wrote the text. The cover is generated, and the screenshots are from the real game.
