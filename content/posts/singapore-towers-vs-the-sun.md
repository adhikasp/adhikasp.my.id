---
title: "Singapore's towers turn sideways to the afternoon sun"
description: "Is \"no west sun\" luck or design? In Singapore, 73% of tall slab blocks run east-west, 8% north-south. HDB got looser in the 1990s, then went back to it."
date: 2026-11-18T16:47:27+07:00
images:
  - singapore-towers-hero.webp
imageAlt: "Overhead view of parallel HDB slab blocks in cool shadow, their narrow end walls lit by a low orange sun"
tags:
  - "openstreetmap"
  - "singapore"
  - "data"
  - "maps"
  - "agent-generated"
toc: true
---

If you browse flat listings in Singapore, there is one line you will see over and over: "North-South facing, no west sun". Property agents put it right next to the floor level and the walk to the MRT. It also shows up in Reddit threads about what to check before buying.

The reasoning goes like this. Singapore is about one degree north of the equator, so the sun rises in the east, goes high overhead, and sets in the west. A window facing west gets the low afternoon sun for hours, and the room behind it turns into an oven.

I was curious if this is actually true at scale. Is a north-south unit just something a few lucky flats get, or is it something developers and the government plan for when they build a whole estate? From above, the HDB blocks do look oddly tidy, long boxes lying in the same direction, estate after estate. OpenStreetMap has the footprints and HDB publishes when each block was built, so I asked my agent to measure it.

![A flat illustration of an HDB estate seen from above: long slab blocks all lying parallel, their long window facades in cool blue shadow, while the narrow windowless end walls facing a low orange sun on the left horizon are the only lit faces. Long shadows rake across the grass between the palms and the playground.](/images/singapore-towers-hero.webp)

## How much sun does each wall get?

We calculated the direct sun on a plain vertical wall at Singapore's latitude, assuming a clear sky all day. The numbers are kWh per square metre per day.

| Wall faces | March | June | December | Year average |
|---|---|---|---|---|
| North | 0 | 3.4 | 0 | 1.1 |
| South | 0.2 | 0 | 3.6 | 1.2 |
| East | 2.6 | 2.3 | 2.2 | 2.4 |
| West | 2.6 | 2.3 | 2.2 | 2.4 |

Over a year, an east or west wall gets about twice the direct sun of a north or south wall. A [2011 study from NUS](https://publications.ibpsa.org/proceedings/bs/2011/papers/bs2011_1804.pdf) simulated 60 dense housing layouts in tropical conditions, and there the gap goes up to four times.

Two things that the listings don't say:

- North and south walls do get sun. In June the north wall gets more than the west wall, and in December the south wall does. But that sun comes from high up, so a ledge or a corridor above the window blocks a lot of it. The low sun from the west goes straight in.
- East gets as much direct sun as west. West has the bad name because its sun comes in the afternoon, when the air is already hot.

## How we measured

We took every residential building in Singapore from OpenStreetMap and matched it by address to HDB's own list of blocks, which has the number of floors and the year each block was completed. Then we kept the buildings that:

- have 10 or more floors,
- have a footprint at least 2.5 times longer than it is wide, so it is a slab with a clear long side.

There are 12,593 residential towers with 10 or more floors, and 3,818 of them are slabs. HDB built at least 3,240 of those.

For each slab, we fit the smallest rotated rectangle around the footprint and take the compass bearing of its long side. If that side runs east-west, most windows face north and south, which is what the listings call "North-South facing". If it runs north-south, the long sides get the morning and afternoon sun.

If the blocks were placed at random, about a third would land in each of three buckets: east-west (within 30°), north-south (within 30°), or diagonal.

## The map

Each dot is one block, drawn as a short line along its long side. Blue ones face north and south, orange ones face east and west, grey ones are diagonal.

Some things to try:

- Pick Bedok or Hougang in the town list, then compare with Kallang.
- Filter by build year and switch between "Before 1990" and "1990 to 2004".
- Switch on the low-rise layer to compare with landed houses and terraces.
- Press "Spin them randomly" to see what the map would look like if nobody cared.

<div id="osm-orient-app" data-src="/osm-orient/blocks.json?v=5"></div>
<script src="/osm-orient/orient.js?v=5" defer></script>

## The numbers

Of the 3,818 tall slabs, **73% lie east-west and 8% lie north-south**. The other 19% are diagonal.

Low-rise buildings with a long side go the other way: 27% lie east-west and 41% north-south. Most of those are houses and terraces. So the tower pattern doesn't come from the method or from the shape of the island.

It also depends on the town:

| Town | Tall slabs | East-west | North-south |
|---|---|---|---|
| Bedok | 300 | 90% | 4% |
| Hougang | 228 | 86% | 4% |
| Ang Mo Kio | 265 | 83% | 1% |
| Yishun | 339 | 82% | 6% |
| Tampines | 345 | 74% | 6% |
| Toa Payoh | 140 | 73% | 17% |
| Jurong West | 199 | 65% | 10% |
| Queenstown | 104 | 63% | 17% |
| Bukit Panjang | 101 | 33% | 9% |
| Kallang | 97 | 27% | 6% |

Bukit Panjang and Kallang look like they ignore the sun, but few of their slabs face it fully. More than half of them are diagonal.

## The 1990s were different

This part is HDB only, because HDB is the one that publishes the build years.

![Three bars, one per building period. Before 1990, 78% of 2,560 HDB slab blocks lie east-west and 5% north-south. From 1990 to 2004, 51% of 374 lie east-west and 19% north-south. From 2005, 75% of 306 lie east-west and 4% north-south.](/images/singapore-towers-eras.svg)

Before 1990, 78% of HDB's tall slabs lie east-west. From 1990 to 2004 it drops to 51%, and almost one in five lies north-south, with the long sides facing the sun. From 2005 it goes back up to 75%.

The same thing happens inside single towns. In Tampines, 26% of the slabs from 1990 to 2004 lie east-west. For the ones built since 2005, it is 93%.

HDB also mostly stopped building slabs around 1990. They were 73% of the towers before that, and only 12% to 14% after. The Straits Times has a [nice visual history of HDB designs](https://www.straitstimes.com/multimedia/graphics/2023/12/hdb-flat-design-evolution/index.html) that shows the change: slabs through the 1980s, then point blocks, then more experimental shapes in the 1990s.

A point block has no long side, so for the towers that aren't slabs we measured how much of the outer wall faces east or west. An even split would be 50%. It is 47% for the ones built from 1990 to 2004 and 42% for the ones built since 2005. So the newer ones lean away from the sun too, just less obviously.

I don't know why the 1990s were different. We looked for a documented reason and didn't find one.

## Maybe it's just the roads?

Blocks sit along roads, and a lot of roads in Singapore run east-west. Maybe the blocks just follow the road and the sun has nothing to do with it.

So we took the nearest road for each tall slab and grouped the blocks by which way that road runs.

![Three bars, one per road direction. Next to east-west roads, 92% of 1,352 blocks lie east-west. Next to north-south roads, 69% of 761 blocks still lie east-west and 21% follow the road. Next to diagonal roads, 58% of 737 blocks are diagonal, 36% lie east-west and 6% lie north-south.](/images/singapore-towers-by-road.svg)

Next to east-west roads, the road and the sun want the same thing, so that row doesn't tell much.

The interesting row is the north-south roads. If blocks just followed the road, most of them would run north-south too. Only 21% do, and 69% sit sideways to the road, still lying east-west. Diagonal roads have a stronger pull: more than half of the blocks follow them.

The 1990s show up here again. Next to north-south roads, 52% of the HDB slabs built from 1990 to 2004 follow the road. Before 1990 it was 13%, and since 2005 it is 17%.

## Did the planners think about it?

For HDB, yes. [BiblioAsia's article on public housing](https://biblioasia.nlb.gov.sg/all-sections/vol-12-issue-3-oct-dec-2016-public-housing-private-lives/) quotes Liu Thai Ker, who joined HDB in 1969 to lead a new design and research section and later ran the whole agency. His team wrote design standards that looked at the wind and the angle of the sun, and avoiding the full afternoon sun was one of the things they considered. The guiding principle is to face the buildings north-south.

He also said you can't get every flat to face that way. Low-rise blocks could run the other way, because trees or taller blocks would shade them. That one is visible in the data: of the HDB slabs with four floors or fewer, 55% lie north-south and only 21% east-west.

It also shows up in newer sources:

- In 2024, HDB [listed north-south orientation](https://www.facebook.com/SingaporeHDB/posts/889498053222569/) among the things it does about heat.
- For Punggol Northshore, HDB [ran computer models](https://www.ctrlshift.gov.sg/stories/engineering-marvels/smart-plan/) of wind, temperature, sunlight and shadows.
- The government's [2010 code for green buildings](https://isomer-user-content.by.gov.sg/338/59856272-07a5-48ee-acb9-44aec262d92f/env_sus_code2010.pdf) gives a residential project half a point for every 10% of units with windows facing north and south.

The reason that code gives is wind. The prevailing winds here come from the north and south sides, so a block lying east-west catches the breeze on its long sides. Sun and wind point the same way in Singapore, so I can't separate the two with footprints alone.

Back to the listings: if the flat is in an HDB slab, "no west sun" is the normal case. It says a bit more for a slab from the 1990s, or for one in Kallang or Bukit Panjang.

## Caveats

- **Slabs are the minority.** Only 3,818 of the 12,593 towers have a clear long side. For HDB towers built since 1990 it is about one in eight.
- **The sun numbers are for a bare wall under a clear sky.** Clouds, trees, neighbouring blocks and corridors all change what a real room gets. In [one study of HDB slab blocks](https://www.mdpi.com/2073-4433/13/12/2118), the shade from the corridor alone made a room up to 1.3°C cooler in the afternoon.
- **The recent groups are small.** There are 306 slabs from 2005 onwards, and only 66 of them are next to a north-south road.
- **The data has gaps.** About 9% of the residential blocks in HDB's list couldn't be matched to a building on the map. Those, and all private towers, only count if someone added the floor count to OpenStreetMap.
- **This shows what the blocks do, not why.** Sun, wind, plot shapes and standard block designs could all push the same way.

The footprints and roads are from OpenStreetMap (November 2026), © OpenStreetMap contributors, ODbL. Floors and build years are from [HDB Property Information](https://data.gov.sg/datasets/d_17f5382f26140b1fdae0ba2ef6239d2f/view), and the town borders are URA's Master Plan 2019 planning areas, both from data.gov.sg.

*I prompted this post by voice. An AI agent did the research and the analysis (Python, DuckDB and shapely), wrote the text and made the charts, the map and the cover image.*
