---
title: "A football stadium with 10 million seats"
date: 2026-12-30T14:30:00+08:00
description: "I asked my agent to design a football stadium for 10 million people and film it, so I could see the match from the front rows, the middle and the last row."
images:
  - "/images/ten-million-stadium-hero.webp"
imageAlt: "A huge round stadium with red and blue stands and a cube of screens hanging over a small football pitch."
tags:
  - "agents"
  - "visualization"
  - "agent-generated"
toc: false
draft: true
queue: ready
queue_order: 7
---

<figure>
  <video controls playsinline preload="none" width="1920" height="1080" poster="/posts/ten-million-seat-stadium/poster.webp" aria-label="A film of 2 minutes 40 seconds about a football stadium with 10 million seats">
    <source src="/media/ten-million-seat-stadium/tour.av1.mp4" type="video/mp4">
    <a href="/media/ten-million-seat-stadium/tour.av1.mp4">Open the video</a>.
  </video>
  <figcaption>The whole tour, 2 minutes 40 seconds. Turn the sound on.</figcaption>
</figure>

I asked my agent to model a football stadium with 10 million seats, and to make a short film about it with a voiceover. I also wanted to see the match from a seat, like an actual human watching the game.

The biggest stadium today, [Narendra Modi Stadium](https://en.wikipedia.org/wiki/Narendra_Modi_Stadium) in Ahmedabad, seats 132,000. You need about 76 of those. Everybody in Singapore could come and almost 4 million seats would still be empty.

The agent is Claude Code running Claude Opus 5.6.

## Finding the shape

A normal stadium with more rows doesn't work. Everybody has to see over the person in front, so every row goes up a bit more than the row before it. For 10 million people you need 1,445 rows, and the last one is 724 metres up in the air.

{{< svg "sightline.svg" >}}

So the agent cut the bowl into balconies and stacked them. Its first version had 26 balconies, all the same size. It built that one and filmed it, and only later noticed that even the front row was 542 metres from the pitch, behind a big ring of empty grass.

![The first stadium from inside, with a wide ring of empty grass between the small pitch and the stands](/images/stadium-first.avif "The first stadium.")

I told it to forget that version and search for a better one, maybe with a genetic algorithm. It starts with 720 random stadiums, the good ones have children, and then again with the children. The score is half the average seat and half the worst seat.

{{< svg "evolution.svg" >}}

It scored 626,760 stadiums in 78 seconds. They were split into 12 groups, and all 12 ended up at almost the same shape.

## The stadium

![The new stadium from inside, with the ground floor reaching much closer to the pitch](/images/stadium-winner.avif "The new stadium, from the same spot.")

The winner has one huge ground floor of 404 rows, where 2 million people sit, and 18 balconies above it. The front row is now 252 metres from the pitch. The average seat moved from 565 to 523 metres, and the last row from 589 to 576.

![Cut through the stand, with the long ground floor below and the stacked balconies above](/images/stadium-cutclose.avif "The stand, cut open.")

Every balcony needs its own floor and its own open air in front, and that pushes everybody further back. With a big ground floor you need fewer balconies.

{{< svg "two-shapes.svg" >}}

It is 1.3 km long and 327 metres high.

![The stadium from outside, next to an orange Eiffel Tower and a small orange bowl](/images/stadium-scale.avif "In orange, the Eiffel Tower and Narendra Modi Stadium at the same scale.")

## Take a seat

The 3D model uses the same row positions as the search, so if the camera sits in a seat, that is the view you would get there.

Let's start in the front rows. You are 254 metres from the pitch and your eyes are only 8 metres above the grass, so the whole match is a thin green strip.

![View from the front rows, over the heads of fans, with the pitch far away](/images/stadium-front.avif "Front rows, looking at the pitch.")

So you look up. There are four screens over the pitch, 160 by 90 metres each, about twice the area of the pitch itself.

![A huge screen showing the match, hanging from cables against the sky](/images/stadium-lookup.avif "Front rows, looking up.")

Halfway up is better. This is level 10 of 19, 531 metres away, and from here you look down on the pitch and see all of it.

![View from a middle balcony, over rows of fans, with the pitch below and the screen above it](/images/stadium-middle.avif "Halfway up.")

When you concentrate on the match, the players are still only dots. The film shows this part at true size, if you hold your phone sideways about 30 cm from your eyes.

![Closer view of the pitch from the middle balcony, with the players as tiny dots](/images/stadium-middle-zoom.avif "The same seat, zoomed in. There are 22 players on that pitch.")

Then Red scores, and everybody around you jumps up. The far side cheers at the same time, but you hear them 3.2 seconds later. The film does that too, so listen for the second cheer.

![Fans with their arms up while the big screen shows GOAL](/images/stadium-goal.avif "3-1.")

And this is the last row, 576 metres from the pitch and 296 metres up. A player can be as small as 9 mm seen from 3 metres away. The referee's whistle takes 1.7 seconds to reach you.

![View from the last row, with the big screen hanging over a small pitch](/images/stadium-last.avif "Last row. The real match is under the screen.")

So most people would be watching TV together. If they get bored and start a Mexican wave, it needs about 5 minutes for one lap.

The agent also checked every seat with a script. All of them can see the centre spot, but when the ball is 30 metres up over the centre, about 10% of the seats lose it behind the balcony above them.

## Filming from a seat

The 3D model is made in Blender, but nobody opened Blender. The agent wrote Python for everything, about 2,000 lines: the stands, the city, the fans, the match. There are no downloaded models and no AI-generated pictures in it.

The seat views were the hard part, because now there are people right in front of the camera.

![Four early test pictures: simple dolls in seats, a bald head with a strange shape, lumpy hands, and a steel cable across the view](/images/stadium-outtakes.avif "Earlier tries: the first dolls, a strange head, lumpy hands, and a steel cable in front of the screen.")

The biggest scene has 6,535 modelled people, and 1,264 of them move. Further away each person is just a coloured spot painted on the stand. The match is scripted, with 22 players and a ball following a plan, and it is drawn a second time as the TV picture on the screens.

The crowd sound is noise shaped by code, plus 900 fake voices going "oh" and "ah". The voiceover is Gemini text to speech.

My gaming PC with an RTX 3060 Ti rendered the 3D shots, 3,020 frames. To save time they are rendered at 720p with a bit of noise, then cleaned up and scaled to 1080p.

## What nobody checked

We don't know if it can really stand up, what it costs, or how 10 million people get there and go home. The seat sizes, the 60 mm above the next head, the steepest allowed stairs and the thickness of the floors are normal numbers as the model remembers them. It didn't look them up in a building code. And the search only finds the best stadium for these rules and this score, so with other rules you get another stadium.

I prompted this post by voice. An AI agent designed the stadium, made the video and wrote the text. The pictures are frames from the same Blender scenes.
