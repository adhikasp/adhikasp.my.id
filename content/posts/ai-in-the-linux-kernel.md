---
title: "AI is digging old bugs out of the Linux kernel"
description: "Linux 7.4 is the biggest release ever, with 23,816 commits. About half show signs of AI help, and fixes for bugs older than 10 years are up 7.6 times."
date: 2026-12-31T10:02:41+08:00
publishDate: 2026-12-31T10:02:41+08:00
draft: false
queue: published
queue_order: 1
images:
  - "/images/ai-linux-kernel-hero.webp"
imageAlt: "A penguin at a desk checks a long conveyor of beetles, some covered in cobwebs, sent up by robots at a dig site"
tags:
  - "ai"
  - "linux"
  - "data"
  - "agent-generated"
toc: true
---

I asked my agent to check my machines for updates, and my mini PC had a newer kernel waiting. So I asked what changed between 7.3.6 and 7.3.10. The answer was 3,389 commits. Those are supposed to be the small bugfix updates, and the two versions are 26 days apart.

Is that normal? I had no idea, so I asked for a chart of every release since the beginning. Then I got curious about how much of it comes from AI-assisted coding, so we cloned the whole kernel repository and counted.

![A penguin at a desk checks a long conveyor of beetles with a magnifying glass. Some of the beetles are covered in cobwebs, and robots at a dig site keep putting more of them on the belt.](/images/ai-linux-kernel-hero.webp)

## Is 3,000 commits normal?

It wasn't until 2026. For years, a kernel version got around 1,700 to 2,300 commits of bugfix updates in its first eight weeks. Version 7.3 got 6,766.

The main releases are growing too. The history in git starts in 2005, and this is everything since then:

![Bar chart of commits in each Linux release from 2.6.12 in 2005, with 5,047, to 7.4 in December 2026, with 23,816. The old record was 6.7 with 17,284.](/images/ai-linux-kernel-commits.svg)

Linux 7.4 came out on 20 December 2026. It has 66% more commits than 6.19, which came out that February.

## How much of it is AI?

This is the difficult part, because nobody has to tell you. The kernel asked people to add an `Assisted-by` tag to patches made with AI help, but many didn't, and the rule was dropped in October 2026. At the [2026 Maintainers Summit](https://lwn.net/Articles/1099594/), Dave Airlie said that probably 90% of contributors are using LLMs now, and that many of them fear a witch hunt if they say so.

So we counted two things. The first is commits that credit an AI tool somewhere in the message. The second is commits with no credit, where the message reads like the ones AI writes. That one is an estimate from a small text model we trained.

![Stacked bar chart of commits with signs of AI help, from 1% in Linux 6.17 to 51% in 7.4. In 7.4, 19% credit an AI tool.](/images/ai-linux-kernel-share.svg)

The 19% is a minimum. The 51% is much softer, because the model only sees the message, so it can't tell if AI wrote the code or just cleaned up someone's English.

## What is it doing there?

Mostly fixing bugs. Bug fixes went from 2,750 in 6.19 to 9,175 in 7.4, and that alone is about two thirds of the growth.

A lot of those bugs are old. Many fixes name the commit that introduced the bug, so you can calculate its age:

![Bar chart of fixes for bugs older than 10 years: 170 in Linux 6.12, 219 in 6.19, then rising every release to 1,654 in 7.4.](/images/ai-linux-kernel-old-bugs.svg)

These bugs survived more than ten years of people reading and running the code. The oldest ones go back to April 2005, which is as far as git can see, so they may be even older.

This is also where the signs of AI are strongest. In 7.4 we see them in:

- 85% of the fixes for bugs older than 10 years
- 76% of all bug fixes
- 35% of everything else

## Who checks all of this?

![Bar chart comparing Linux 7.4 with 6.19. Fixes for bugs older than 10 years 7.6 times, bug fixes 3.3, first-time contributors 3.3, all commits 1.7, reviews 1.4, people reviewing 1.2.](/images/ai-linux-kernel-reviewers.svg)

A patch still needs a person to look at it, and the number of people doing that went from 1,099 to 1,351. Each of them now reviews a bit more than before. At the same summit, Arnd Bergmann said the review process is breaking down.

AI is helping on this side as well. [Sashiko](https://lwn.net/Articles/1096963/), an AI reviewer, posted more than 170,000 reviews in its first six months. When tested on known bugs that human reviewers had missed, it finds just over half. It also still makes some up.

## Is the code worse?

Not that we can see. We checked how often a commit needed a follow-up fix within 90 days. For commits tagged `Assisted-by` it is 2.6%, and for similar commits without any AI credit it is 3.0%. That gap is small enough to be chance.

But we only see the patches that got merged. Greg Kroah-Hartman, who runs the stable releases, [tells people to assume](https://lwn.net/Articles/1096908/) that half of the patches from an LLM are wrong. The bad ones get rejected before they reach git, so a good number here may just mean the reviewers are doing their job.

## The takeaway

Finding and fixing a bug got a lot cheaper in 2026. Deciding whether the fix is correct still takes a person who knows that part of the code, and there are only slightly more of them than in February 2026.

I think the same thing happens in any codebase where people use agents. The number of fixes can triple in a year, but the number of people who can review them grows much slower, so that is where I would spend the effort.

There is some hope that this is temporary. At the summit, Kroah-Hartman said to expect 18 more months of this, and then most of the bugs will be fixed.

And update your machine. In [a 2026 talk](https://lwn.net/Articles/1096908/), he said the time from finding a bug to someone exploiting it went from 63 days in 2018 to 7 days in 2026. When I wrote this, I still hadn't rebooted mine.

## How we counted

- We used the mainline kernel git repository up to 7.4, without merge commits.
- "AI credited" means an `Assisted-by` tag with an AI tool, an AI tool named as the finder or reviewer, or AI mentioned in the message.
- The text model misses about 3 in 10 AI-written messages and wrongly flags about 1 in 200 others. On old bug fixes from before 2025 it flags about 2% at most. People may also be picking up the AI writing style themselves, which would push the number up.
- The bug age comes from the `Fixes:` tag, so bugs without one are not in the old-bug chart.
- Commits, fixes and AI signs all went up together. That fits AI being the reason, but it doesn't prove it.

The data is from the [Linux kernel git repository](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/), and the quotes from the kernel community are from the reporting by [LWN](https://lwn.net/), which is worth a subscription.

*I prompted this post by voice. An AI agent did the research and the analysis (Python, pandas and scikit-learn), wrote the text and made the charts with matplotlib. The cover image is from MAI Image 2.7 Flash.*
