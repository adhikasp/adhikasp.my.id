---
title: "I fine-tuned a speech-to-text model on my own voice notes"
description: "A 1.7B speech model, 426 of my voice notes and a gaming PC. Word errors dropped from 9.9% to 4.4%, about the same as the cloud service I was using."
date: 2026-12-23
toc: true
images: [/images/fine-tuning-speech-to-text-on-my-voice-hero-pink.webp]
imageAlt: "A small robot in headphones at a school desk, listening to a phone next to a PC tower"
tags: [local-llm, llm, agent-generated]
---

![A small robot in headphones at a school desk, listening to a phone next to a PC tower](/images/fine-tuning-speech-to-text-on-my-voice-hero-pink.webp)

I talk to my AI agent mostly through Telegram voice notes, about 1,100 of them a month. I speak English with my own accent, sometimes Indonesian, and I keep saying names that no speech model has heard of. One day I said "Okay, publish to production" and the local model wrote "Okay, please to protection".

A few days ago [I wrote](/posts/local-models-on-a-gaming-pc/) that I tested a local speech model and still used a cloud one every day. This week I asked my agent if we could fine-tune the local one on my voice. We could, and it now transcribes all my voice notes.

## Did it get better?

Yes, on my voice. We kept 100 voice notes away from the training and ran every version on them. We trained twice: the first round only touched the part of the model that writes text, and the second round also trained the part that listens.

![Word errors for the original model and both rounds of fine-tuning, on my voice notes and on public recordings](/images/stt-finetune-errors.svg)

Out of 2,617 words, the original got 259 wrong. The first round brought that to 158 and the second to 116. Comparing the original with the second round, 49 notes got better, 12 got worse and 39 stayed the same.

The second group is a check that we did not break the model for everyone else. It is 40 clips from [FLEURS](https://huggingface.co/datasets/google/fleurs), a public set of people reading sentences. The original made 25 errors there, the first round 29 and the second 27. That is too small to say if anything really changed.

## Where it helps

Some short commands used to come out as nonsense. The version I use now got these right, apart from one extra "s" in the last one:

| What I said | What the original heard |
|---|---|
| What is your current model? | Buat isyarat karen motel. |
| Okay, publish to production. | Okay, please to protection. |
| What is the change log between the old and the new n8n version? Give me the gist of the change. | What is the change lock between the old and the new NFT version? Give me the keys of the change. |

In the first one it took my English for Indonesian and wrote something about making a signal.

The other big win is names. [kelir](https://github.com/adhikasp/kelir) is my coding agent, and bagong and semar are my computers.

![How often each name was transcribed correctly, before and after](/images/stt-finetune-names.svg)

Over all the names and tools in the test, it went from 16 right to 49 right, out of 55. Almost all of that came from the first round. The second round mostly fixed ordinary words.

I had tried the cheap fix before, which is to put a list of my names in the prompt. It helped the original model only a little, and it also made the model write names I never said. After the first round of fine-tuning, the same list made things slightly worse, so we removed it.

## Is it better than the cloud model?

It is about the same. We ran 62 of the 100 notes through both, 1,607 words in total:

| Model | Wrong words | Names right |
|---|---|---|
| Cloud | 66 (4.1%) | 22 of 26 |
| Fine-tuned, on the gaming PC | 68 (4.2%) | 22 of 26 |
| Fine-tuned, on the mini PC | 60 (3.7%) | 24 of 26 |
| Original local model | 128 (8.0%) | 9 of 26 |

The cloud service here is Microsoft's MAI Transcribe 2.5, plus a small language model that repairs names using a list I gave it. The two fine-tuned rows are the same model in two different programs. A gap of a few words could go either way on other notes, so I call it a tie. After the first round the cloud was still slightly ahead, 66 wrong words against 82.

They fail in different places. The fine-tuned model wrote "transplace" when I said "trash place". The cloud one heard "And I don't want separate account" and wrote "And I turn on the lights", then added the names of two of my servers.

The local one is my default now. It does not save real money, since the cloud costs me about $0.60 a month.

## How we did it

### The data

We had 583 old voice notes and no correct transcripts for them. Nobody was going to type them out.

Each note already had transcripts from up to three models: the local Qwen, Gemini and ElevenLabs. They disagreed noticeably on more than half of the notes. So my agent read all the versions together with the chat around them, and worked out what I must have said. If I say something unclear about "clear" and the next ten messages are about kelir, the answer is kelir.

Notes it was unsure about stayed out of the test. We ended up with 426 notes for training, about two hours of audio, 40 for choosing the best version and 100 for the final test.

### The training

The model is [Qwen3-ASR-1.7B](https://huggingface.co/Qwen/Qwen3-ASR-1.7B). It has two parts: a smaller one that turns sound into something like notes, and a bigger one that reads those notes and writes the text. We trained a LoRA, a small set of extra weights on top of the frozen model.

In the first round we trained only the writing part. That taught it my words and names, but if the listening part mishears me, the writer can only guess. So in the second round we started again from the original model and trained both parts.

To check that the listening part was the reason, and not just a lucky run, we trained four times: twice with it and twice without. The two runs with it made 122 and 112 errors on the test notes. The two without made 178 and 173.

Everything ran on my gaming PC, an RTX 3060 Ti with 8 GB of VRAM. The first round took 69 minutes and the second 72, including the scoring after each pass. The result is a 99 MB file.

The settings, if you want to try it:

- LoRA rank 16, alpha 32, dropout 0.05, on the attention and MLP layers of both the text decoder and the audio encoder
- AdamW at 1e-4, with warm-up and cosine decay, five passes over the data
- Batch size 1, gradient accumulation 4, bf16, gradient checkpointing

Two things went wrong. The first run died because it was tied to an SSH session from my other computer, which ran out of memory. And on Windows, going over 8 GB does not crash the training. It quietly spills into normal RAM and becomes several times slower, so watch the memory number.

### Running it

We merged the LoRA back into the model and converted it to an 8-bit GGUF for [llama.cpp](https://github.com/ggml-org/llama.cpp). The gaming PC answers in 1 to 2 seconds, or 6 to 8 if the model has to load first. When I am gaming, a mini PC with only integrated graphics takes over. It takes 11 to 25 seconds for a short note, because I don't keep the model in its memory. The cloud is the last fallback.

## What it still gets wrong

- It learned my favourite words a bit too well. In the voice note where I asked for this post, I said "cloud model" and it wrote "Claude model". The original model got that right.
- The note where I approved this version says "do it and make it the default voice model". The first round heard "delete and make it the default base model". The new one gets "do it" right, but still writes "vice model".
- "I think this will be Sonnet 5.5 and Haiku 5.5" became "I think it is also based on that 5.5 and Haiku 5.5".
- I can't say much about my Indonesian. There were only 6 Indonesian notes in the test. It went from 5 wrong words to 3, which means nothing at that size.

## How far to trust the numbers

Nobody typed the correct transcripts by hand. The agent inferred them from other models and the chat, without hearing the audio, so some of the "errors" may be mistakes in the answer key. Two of the three models it read were cloud ones, which probably helps the cloud service in the comparison.

We also scored many versions on the same 100 notes before settling on this one, so its number may be a little flattering. The fair test is new voice notes, and I have not scored those yet.

We ignored filler words, punctuation, capital letters and number formatting when counting. With 100 notes, the improvement over the original is somewhere between 3.4 and 7.9 points. My notes were scored with the 8-bit versions I actually run. The public clips and the four-run comparison used the full-size weights.

*I prompted this post by voice note. An AI agent labelled the notes, ran the training and the tests, wrote this text and generated the cover image on the same gaming PC.*
