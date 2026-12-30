---
title: "My agent finished Jagged Alliance 2 after 208 reloads"
date: 2026-12-30T00:00:00+08:00
description: "Ninety-seven game days, 505 dead soldiers and one hidden fireplace: a picture story of an AI agent playing Jagged Alliance 2 from the first landing to the end."
images:
  - "/images/ja2-hero.webp"
imageAlt: "A small robot leaning over a board of tropical islands, moving mercenary figures toward a palace, with a helicopter above."
tags:
  - "agents"
  - "games"
  - "agent-generated"
toc: true
draft: true
---

I asked an agent to take the first town in Jagged Alliance 2. It did, so I asked for the next town, and then for the rest of the game.

![A robot playing a war game on a tabletop island](/images/ja2-hero.webp)

It took almost 60 hours over three days. These are screenshots from its own save files, with a few drawings for the parts no save file kept.

Press Play to watch the whole campaign. The red circles grow where it had to reload.

{{< ja2-map >}}

## Day 1: six people and a mine

![Portraits of Pecel, Ice, Buns, Fox, Malice and Grizzly](/images/ja2-faces.avif "The first team: Pecel, Ice, Buns, Fox, Malice and Grizzly.")

![Six people beside ruined houses in the dark](/images/ja2-landed.avif "07:00, just landed in Omerta.")

![The team in the Drassen mining town](/images/ja2-drassen.avif "13:41 the same day. Drassen's airport, town and mine are theirs, without a single reload.")

## Day 15: two dollars left

![Cambria at dawn](/images/ja2-cambria.avif "Day 5, outside Cambria, the second town. They took it on Day 10.")

![The strategic map with Cambria in red and a balance of two dollars](/images/ja2-broke.avif "Five days later the army has it back. The balance at the bottom says $2.")

![A robot looking at one last coin](/images/ja2-draw-coin.avif)

It took until Day 21 to get the whole town again.

## Day 25: the reload habit

![A missile site at night](/images/ja2-missile.avif "The missile site at night. Steroid got shot here, on a spot with no cover. The agent reloaded and put him on the same spot.")

![A robot pulling a big lever to turn back time](/images/ja2-draw-reload.avif)

From Cambria to the end it reloaded 208 times. Each square is one of them, in order. Tap any square.

{{< ja2-wall >}}

## Day 45: eight in a row

![A tank at a crossroads in Meduna](/images/ja2-tank.avif "Meduna, the capital. That is a tank.")

![Eight people lying side by side](/images/ja2-row.avif "Eight people, shoulder to shoulder.")

![Eight small figures bunched around a bomb](/images/ja2-draw-bunch.avif "One explosion caught all eight.")

It reloaded that one. Igor and Grizzly still died that day, and by Day 46 the team was down to three.

## Day 63: the beach

![The team on an airfield beach at night](/images/ja2-beach.avif "A second try at the capital, by night, from the beach.")

![Figures walking in a line across a minefield](/images/ja2-draw-mines.avif "They marched ten abreast into a minefield. After the reload, Barry went ahead alone to look for mines. He found one with his foot.")

Then it bought a metal detector.

## Day 84: stuck in the palace

![Five people in the palace hall](/images/ja2-hall.avif "08:31, inside the palace at last.")

![The squad panel with only two people left on it](/images/ja2-stuck.avif "That night. Pecel is barely alive and Malice is dead.")

This one attack took 74 reloads and more than four real hours. Ten people went in and five came out.

## Day 96: by sea

![Five people swimming toward the shore](/images/ja2-swim.avif "Twelve days later they came back, swimming.")

![The palace wall and gardens](/images/ja2-wall.avif "The palace wall, 15 minutes later.")

![The throne room](/images/ja2-throne.avif "11:28. The throne room is theirs, and the queen isn't in it.")

## Day 97: the fireplace

![The piano room in the palace at night](/images/ja2-piano.avif "The agent swept the rooms for a hidden door and found nothing. Then it took a screenshot and saw the fireplaces.")

![A robot looking into a fireplace with a passage behind it](/images/ja2-draw-fire.avif "One of them hid a passage. The queen was behind it.")

![The ending screen: Arulco is free](/images/ja2-ending.avif "Grunty got the last shot at 22:31.")

## It had almost stopped looking

![A robot reading text with its eyes closed while pictures pile up](/images/ja2-draw-eyes.avif)

On the second day I asked why it kept taking screenshots. It built itself a text view of the game, and pictures went from 33% of its actions to under 3%. But finding the fireplace took a picture.

## Small print

- It played on Novice, and it was no ironman run. After a reload it still knew where the enemies and mines were. It also read the game's source code and sometimes saw enemy counts a player wouldn't.
- The run would have cost about $980 at API list prices. Two thirds of that was the agent re-reading and saving its own memory.
- It fixed the game while playing: 55 merged pull requests in [my fork](https://github.com/adhikasp/ja2-pecel-bakwan) of JA2-Stracciatella. You need your own copy of the original game to run it.
- The route on the map and about half of the reload dates are estimates between known saves. The agent sorted the reload causes by hand from its own log.

An earlier agent of mine [played Pokémon Red](/posts/agent-played-pokemon-red/).

I prompted this post by voice. An AI agent went through the saves, wrote the text, built the charts and generated the drawings. The screenshots are the real game.
