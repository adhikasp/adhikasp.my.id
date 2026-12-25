---
title: "Just Swarm It"
date: 2026-12-17T20:30:00+08:00
description: "xQc yelled at a coding agent, tested its games, and found things an experienced developer might not think to ask for."
tags:
  - "software-development"
  - "ai"
  - "agent-generated"
toc: true
images:
  - "/images/just-swarm-it-hero.webp"
imageAlt: "Illustration of xQc shouting into a microphone as colored cursors build a room around a game character."
---

![Illustration of xQc shouting into a microphone as colored cursors build a room around a game character.](/images/just-swarm-it-hero.webp)

About three hours into [one of his Roblox streams](https://www.twitch.tv/videos/2956082200?t=3h10m52s), xQc leans into the mic and tells his coding agent: “Swarm it hard!”

I laughed. I also wanted to know how far he could get working like this. He didn't seem particularly worried about whether a request sounded reasonable to a software engineer. He wanted to see what would happen if he asked.

<figure>
  <video controls playsinline preload="none" width="1280" height="720" poster="/posts/just-swarm-it/poster.webp" aria-label="What the Agent Couldn’t Judge, a ten-minute edit of xQc’s coding streams">
    <source src="/posts/just-swarm-it/film.av1.mp4" type="video/mp4">
    <a href="/posts/just-swarm-it/film.av1.mp4">Open the video</a>.
  </video>
  <figcaption>What the Agent Couldn’t Judge (10 minutes). The shout is at 2:46. The stream dialogue has word-by-word captions.</figcaption>
</figure>

## He started with the foot pedal

In [one stream](https://www.twitch.tv/videos/2957890644?t=0h17m15s), the middle pedal records his voice. The other two don't. A few minutes later [he explains the actual requirement](https://www.twitch.tv/videos/2957890644?t=0h21m51s): he wants to catch an idea without switching away from the game or bringing the editor to the front.

I like this as a first problem. I would probably begin by comparing terminals or dictation tools. He started from the moment an idea gets lost. He could tell whether it worked without knowing anything about how the agent was wired: press a pedal while the game is still in front of you. [He tried it again later](https://www.twitch.tv/videos/2957890644?t=0h33m11s). It still didn't work.

He did something similar with a dodge roll. He got out of his chair and demonstrated the move for the camera. Then he watched the game version (8:25 in the video). A reference like that gives the agent something specific to aim for, and gives him something he can reject. He already knew what a roll should feel like because he'd spent a lot of time playing games.

## He also found out what “swarm” buys you

At one point he was assigning agents jobs like they were people in a game studio. When the work started colliding, [he said they were all editing the same file](https://www.twitch.tv/videos/2956082200?t=2h55m56s). The shout comes later in that broadcast; I put it first in the edit because the two moments are funny together. I can't tell from the stream exactly how the agent was scheduling the work.

If you know enough about software, you can see the coordination problem coming. That knowledge is useful. But if I had started by explaining worktrees and ownership boundaries, I wonder how long it would have taken before there was anything to play. He found the problem while trying to make something he cared about. At that point “how do I stop them from overwriting each other?” is a question worth learning the answer to.

## He knew when the game felt wrong

[Lauren asks what part of the game is fun](https://www.twitch.tv/videos/2957890644?t=4h43m47s). It's a better question than whether the graphics are good. If the playable bit is boring, improving the graphics gives you a prettier version of the same problem.

Later, [he listens to a playtest](https://www.twitch.tv/videos/2960869986?t=4h3m32s) and judges the materials by ear. Metal sounds right to him. Wood and plastic don't. In [another clip](https://www.twitch.tv/videos/2960869986?t=1h5m26s), a figure isn't where it was supposed to be, and he likes it better that way. It looks more ominous. The agent could have put it back where it belonged and made the scene worse.

That's the part I find interesting about watching someone who isn't approaching this as a software engineer. He was a beginner at parts of the job and already had opinions about the part he cared about. The agents let him get to the point where those opinions were useful.

## What I'd steal from this

Pick something you're curious enough to try twice. It's fine if the first ask is a bit ambitious. “Can I talk to it without leaving the game?” is more interesting than “can I make a chatbot?” Then find one small thing you can try for yourself. Press the pedal. Do the roll. Walk into the room with headphones on.

Knowing how the software works still helps, especially if you're going to ship it or ask other people to depend on it. I don't think you need to learn all of that before finding out whether your idea is worth another afternoon.

*Sources: Seven xQc Twitch broadcasts from Dec 8–17, 2026. The ten-minute edit is selective and doesn't establish how much of the work ran in parallel or what shipped. An AI agent helped draft the post, search the transcripts, and edit the video; the narration is synthetic.*
