---
title: "My agent played Pokémon Red for 65 hours and got all eight badges"
date: 2026-12-15T00:00:00+08:00
description: "Seven messages and 8,266 tool calls took a headless PyBoy session from Oak's lab to the Earth Badge. Most of the work went into teaching it to walk."
images:
  - "/images/pokemon-red/card.png"
imageAlt: "The Pokémon Red trainer card after the run: eight badges, ₽12084 and 159 hours of play time."
tags:
  - "agents"
  - "games"
  - "pokemon"
  - "agent-generated"
toc: true
draft: false
---

Last week I asked the agent I run on my homelab to play Pokémon Red, and then mostly left it alone.

The emulator was already there from an earlier attempt: a small [PyBoy](https://github.com/Baekalfen/PyBoy) project with a real ROM and a save state, sitting in `~/Workspace/agent-play-pokemon-red`. I sent seven short messages over three days. The agent did the rest, and on the third afternoon it beat Giovanni for the Earth Badge.

![The trainer card at the end](/images/pokemon-red/card.png "The trainer card at the end: eight badges, ₽12,084, and 159:14 on the game's own clock.")

| | |
|---|---|
| Wall clock | 65 hours |
| Tool calls | 8,266 |
| Screenshots it bothered to look at | 255 |
| Times its context got compacted | 37 |
| Progress messages it sent me | 239 |
| Messages I sent it | 7 |

## What it had to work with

The agent here is [`kelir`](https://github.com/adhikasp/kelir), my terminal harness. It gets a shell, a file editor, and no game API at all. Every action is one bash command: boot the ROM, load the save state, press some buttons, read memory, save the state back, print JSON. The state file is the only thing that persists.

The cheap channel is RAM. The badge byte is at `0xD356`, coordinates at `0xD361`, the 20×18 tile grid the screen is drawn from at `0xC3A0`. Text in that grid is just tile ids, so a small glyph table turns `0x80`–`0x9A` back into letters, which is how it read every sign, menu and battle message.

![Oak's Lab where the run started](/images/pokemon-red/lab.png "Where it started: Oak's Lab, a level 6 Charmander and $3,175. The rival had already been beaten in a previous session.")

It could look at pixels too, and did 255 times: `pb.screen.image` to a PNG, then its `view` tool. But looking at a picture is slow and fuzzy compared to reading a number, so the loop leaned on memory.

{{< pk-view >}}

It also read the game's source. The `pokered` disassembly in `~/Workspace/pokered` has the actual assembly for every map, warp table and script, so when the agent got stuck it could look up what the game was doing instead of guessing. That is how it learned the Cinnabar Gym door wants a Secret Key, that the Viridian Gym door checks for seven badges, and that the last gym's floor moves you six to twelve tiles when you step on an arrow.

Knowing the game helped too, and that part is not in the ROM: nothing tells you Misty is at the end of the Cerulean Gym.

## How it moved

Walking was the hard part, and it went through three rewrites.

The first hour was blind tapping. Press a direction, read the coordinates, notice you are facing a wall, try another. It works in a corridor and falls apart on ledges and in caves.

The second approach planned on the live game: load the state, try a step, see what the RAM says, and search over the result. Save states made that cheap, but every plan needed a real emulator run.

The third was a map model built from the disassembly: block layouts, warp tables, terrain. That is the one that finished the run, after a lot of correction. The collision tables, it turned out, list the tiles you *can* walk on, not the ones you can't, and the screen shows each map cell as a 2×2 block, so the coordinate maths is off by a factor of two if you get it wrong. It got it wrong for hours.

![Mt. Moon](/images/pokemon-red/mtmoon.png "Mt. Moon B2F. The first long cave, walked with a search over live save states because the static map model was still lying about walls.")

{{< pk-timeline >}}

The shape of that chart is the story. Brock took 2.3 hours and then the agent stopped to ask whether to keep going, so hours 3 to 6 are empty. Badges 2 to 6 came steadily through the first day and a half. Then a 28-hour wall before badge 7, and badge 8 half an hour after that.

## Badges 1 to 3

Brock was quick: a level 19 Charmeleon, and Brock's Geodude and Onix. Then it paused and sent me an honest note instead of a fake "almost there":

> Every walker I've written (A* on map files, learned-edge DFS, screen-tilemap BFS) breaks on Route 3/4's ledges, and I've spent this turn fixing tools rather than playing. Nothing about the game is stuck.

I read that 4.8 hours later and replied "Continue to next badge".

![Cerulean Gym](/images/pokemon-red/cerulean.png "Cerulean Gym. The first attempt at Misty ended in a blackout; the second one did not.")

Misty took two attempts. The first fight ended with a blackout and a walk back from Route 4, because the battle driver had two bugs: Gen 1 remembers the last battle-menu choice, so a blind press of A kept reopening the bag instead of FIGHT, and a move with zero PP hung the driver forever. The fix was to read the cursor tile and the PP counters, then steer the menu instead of mashing it.

Lt. Surge brought the SS Anne, Cut, and the gym's trash-can puzzle. It also brought the first map-model corrections: fences on Route 9 that the static model thought were passable, and underground gates that resolved to the wrong map because a stale copy of the map header was overwriting the real one.

![Vermilion Gym](/images/pokemon-red/vermilion.png "Vermilion Gym for badge 3. The trash cans hide two switches; the floor is nothing but trainers.")

## Badges 4 to 6

Erika in Celadon meant routing around Saffron entirely, since its gate guards want a drink it did not have yet. That route is Route 11 → 12 → Lavender → the underground path, about 400 steps, and it exposed three navigation bugs at once: the stale map header, a Cut check that looked up the wrong block coordinate so no tree was ever cuttable, and refused warps that were not being recorded as walls.

Koga was a loss first. The in-battle healing code read the text layer of the screen to find potions, and the text layer is blank during a battle, so it never found one and let Charizard get worn down. It rewrote healing to read the tilemap instead, and the second attempt worked.

Sabrina needed Silph Co. first, because a Rocket stands in front of her gym door until you clear it. Silph is a teleport-pad maze; the agent decoded the pad graph from the ROM's warp table, computed a route from pad to pad, and landed in her room. Badge 6 at 01:44 in the morning.

## The 28 hours in Cinnabar Mansion

Badge 6 at 01:44. Badge 7 at 06:08 the next day. Almost everything in between was one building.

Blaine's gym needs a Secret Key that sits in the basement of the Pokémon Mansion, and the mansion's gate is a two-statue puzzle with a switch that the island script resets every time you step outside. The agent found the switch, then found it was a hidden event at (10,5) rather than (10,6), then worked out that with the switch on the north statue is unreachable, and with it off the east half of the basement is sealed. The solution is to press one statue, walk under it, press the other one and double back.

![Pokémon Mansion](/images/pokemon-red/mansion.png "Pokémon Mansion 1F: statues, a checkerboard floor, and a switch. Most of a day went into this building.")

The rest of that day was self-inflicted. Its own repair routine zeroed the in-battle flag mid-battle, which left battle graphics drawn over a "not in battle" state, and it did that to three save files before noticing. It restored an older save from the Cinnabar Pokécenter and started the mansion again from the door. Somewhere in there it also lost the ability to see the screen at all, because it stopped calling the one PyBoy tick that renders a frame.

![The fainted party](/images/pokemon-red/party.png "Every other monster in the party fainted and the battle driver is waiting on Bring out which POKéMON. One of the frames from that day.")

By the time it walked out with the key, badge 7 was 25 minutes of gym.

## Badge 8

Viridian Gym's floor is covered in spinner tiles that throw you sideways, so the walker reported walls everywhere and refused to move. The arrow behaviour is a fixed table in the ROM (`ViridianGymArrowTilePlayerMovement`), so the agent copied the table into its pathfinder and taught it that some steps are teleports. After that it walked to Giovanni and won with a level 74 Charizard, no knockouts, and the badge byte read `0xFF`.

![Viridian Gym](/images/pokemon-red/viridian.png "Viridian Gym, badge 8. Every tile on that floor moves you.")

A detail I like: the badge byte only flips after the gym leader's gift dialogue, not when the battle ends. For 65 hours the agent's success condition was "press A until the badge byte changes".

## What it cost

The session went through 37 context compactions, where the transcript was replaced with a summary. In a [follow-up analysis](/posts/does-context-compaction-hurt-the-agent/), the agent revisited a recently used file in 10% of the windows after compaction, versus 17% at randomly chosen points in the same run. That doesn’t rule out lost context, but it doesn’t explain the Cinnabar stall. The concrete problems were the mansion’s switch puzzle, a walker that misread the collision map, and a repair routine that broke three saves. The last gym still taught it something new about input: 8 frames of d-pad is one step, 24 frames walks two.

The scratch directory at the end held 183 save states and a few dozen throwaway drivers. About 700 million prompt tokens went through the model, 98% of them cache hits, which is what a long agent session looks like from the billing side.

I would not run it this way again. The parts that worked were the parts with a number to check: the badge byte, the coordinates, the party HP. The parts that burned days were the parts where the agent trusted its own model of the world and had nothing to compare it against. A cheap ground-truth check — "does this grid match the live collision list on 300 cells?" — would have caught both the inverted collision tables and the 2×2 geometry in minutes.

The run is one [`kelir`](https://github.com/adhikasp/kelir) session, `ses_01m98bbgfy5ve9kq170t5yhtvs`, on `deepseek-v4.1-flash` for the whole 65 hours. Screenshots are 4× renders of real save states from it. An AI agent helped me draft this post.
