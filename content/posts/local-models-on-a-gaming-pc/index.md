---
title: "Two weeks of local AI on an 8 GB gaming GPU"
description: "Two weeks of fitting Hugging Face models onto a gaming PC with 8 GB of VRAM: text, images, voice and music. What ran, what failed, with numbers."
date: 2026-12-19
toc: true
images: [/images/local-ai-generated-hero.webp]
imageAlt: "An illustrated gaming PC surrounded by media symbols"
tags: [local-llm, llm, agent-generated]
---

<picture><source srcset="hero.avif" type="image/avif"><img src="hero.jpg" fetchpriority="high" alt="A gaming PC tower with four small helpers floating around it" width="1376" height="768"></picture>

My gaming PC has a Ryzen 5 5600, 32 GB of RAM and an RTX 3060 Ti with 8 GB of VRAM. It sits in Jakarta and mostly streams games to me over the network. The host is [Rubylight](https://github.com/RamazanKara/Rubylight), and I connect with [Nightjar](https://github.com/RamazanKara/nightjar), both in the [Moonlight](https://moonlight-stream.org) family of game-streaming tools. It is not a good AI machine. I still wanted to know how much of the Hugging Face catalogue I could make useful on it.

The answer turned out to be: text, images, speech-to-text and music, all four, with some work. My agent and I did it over about two weeks in December 2026: text first, images and music in the last week. This post is the journey, with the numbers I measured and samples you can look at and listen to. All the illustrations here were made on that same machine.

## The one rule: games first

The PC is a gaming PC first. Every model server sits behind a small gate. The gate asks the game-streaming host whether anyone is playing. If someone is, it returns a 503 with `Retry-After: 60`. If not, it starts the model on demand and unloads it after ten idle minutes.

<picture><source srcset="gate.avif" type="image/avif"><img src="gate.jpg" alt="A robot waiting behind a barrier arm while a game controller passes through" width="1376" height="768" loading="lazy"></picture>

This also fixed my biggest worry, which was VRAM fights. Only one thing owns the GPU at a time, so I never debug two models stepping on each other.

## Text: the model that drives my agent

I use the local model to drive [kelir](https://github.com/adhikasp/kelir), my coding agent. kelir has a bench of 18 tasks with hidden graders, so I can compare models on work instead of vibes.

### Start small: a 1.7B model

The first model was [LFM3-1.7B](https://huggingface.co/LiquidAI/LFM3-1.7B) from Liquid AI, in Q4 on llama.cpp with Vulkan. It was fast, 130 to 186 tokens per second in about 3 GB of VRAM. I gave it the same todo-app job as DeepSeek V4.1 Flash, with a 12-check browser test my agent wrote. DeepSeek scored 12/12 three times. The small model scored 4 to 9. Two runs shipped JavaScript that does not parse, and one had an XSS hole. When I added "verify your work" to the prompt, it got worse: four times the wall clock, same score. Checking your own work is a property of the model, not something a prompt gives you.

So a small model is a worker for small, mechanical jobs. It is not a colleague.

### The 90 tokens per second claim

Then I saw [a Hugging Face discussion](https://huggingface.co/ISTA-DASLab/Qwen4-35B-A3B-GSQ-RCO-GGUF/discussions/32) saying a 35B mixture-of-experts model runs at 90+ tokens per second with 8 GB of VRAM and 32 GB of RAM. On stock llama.cpp we measured about 50 at a short prompt and 24 at 32k. The claim was real, but it came from a different engine. [A fork](https://github.com/adhikasp/qwen4-35b-flash2) that streams the experts through RAM got 80 to 95. Two build lessons on the way: an older llama.cpp died with `unknown pre-tokenizer type 'qwen4'`, and the CUDA build was 2 to 3 times faster than Vulkan.

What I settled on: [Qwen4-35B-A3B](https://huggingface.co/ISTA-DASLab/Qwen4-35B-A3B-GSQ-RCO-GGUF) in a 3-bit quantisation (about IQ3_XXS), with a small draft model, 32k context and a q4_0 KV cache, reasoning effort set to low. Cold start is about 54 seconds.

<picture><source srcset="stream.avif" type="image/avif"><img src="stream.jpg" alt="A conveyor belt carrying boxes from a big warehouse to a small workbench with a robot arm" width="1376" height="768" loading="lazy"></picture>

Where does the time go? In a 32k run, 84% was decoding and 12% was reading the prompt. Only about 30% of the experts fit in VRAM, so decoding is limited by cache misses. The levers are more VRAM or fewer tokens, not faster kernels. We tried nudging the router toward experts already on the GPU. It solved 29 cases instead of 25 and was faster per solve, but it changes the answers, so we serve the stock model.

### Context was the whole story

My first runs scored 0.85 with 8k context. At 32k they scored 0.97 to 1.00. The cause was dull: at 8k the prompt hit about 8,080 of 8,192 tokens, the model's tool call got cut off mid-way, and the agent read the half call as a final answer.

<picture><source srcset="squeeze.avif" type="image/avif"><img src="squeeze.jpg" alt="A pile of books being squeezed through a pipe into a small suitcase" width="1376" height="768" loading="lazy"></picture>

### Things that did not help

- Temperature 0.6, a 1k reasoning budget, an automatic expert cache, 16k context: no real change.
- Thinking off: 2.6x slower overall, because the model needed more turns.
- Reasoning effort high: hard-tier score dropped from 0.73 to 0.50.
- Using 12 experts per token instead of the default: 11% lower perplexity, the same 7/10 on a Terminal-Bench screen, and 50 instead of 65 tokens per second.
- A steering vector: 0/10. It broke the tool-call format.
- Pruning experts: not possible. 200 tokens touch 160 to 246 of the 256 experts in each layer.
- Mellum2.1-12B scored 0.48. Qwen3.6-35B at Q4 on [llama.cpp](https://github.com/ggml-org/llama.cpp) ran at 24 to 29 tokens per second. Qwen4 on llama.cpp was 5 to 7 times slower than the streaming engine.

### The thinking collapse

The agent noticed that 407 of 532 replies had no reasoning at all. The cause was in my own code: kelir did not send the model's earlier reasoning back on the next turn, so the model lost its thread. It added a `send_reasoning` option in kelir v0.2.0. Replaying 47 decision points, 12 replies thought as before, and 25 thought once the past reasoning was restored.

### A quick check on what the internet had

On the last day I asked my agent to read three months of local-LLM threads on Hacker News and tell me if anything beats this setup on 8 GB. It found nothing. The top thread wanted 64 GB of RAM. It then ran a few engine flags, three runs each. The differences were inside the noise of about 15%, and the first run is always the slowest. One setting, a draft confidence of 0.5, looked slightly better (112 against 102 tokens per second on fresh code). I said to apply it, and it did. Nobody reran the full suite for it.

### How close to an API

On the full suite, [DeepSeek](https://www.deepseek.com) V4.1 Flash through its API scored 0.983. The local model matched it on the first 13 tasks and scored 0.73 against 0.75 on the four hard ones. It was 1.5 to 2.5 times slower per task. On a 10-task [Terminal-Bench](https://www.tbench.ai) 2.1 screen the local model got 7/10, level with the API models I tried.

<picture><source srcset="bench.avif" type="image/avif"><img src="bench.jpg" alt="Five trophies of descending height, the tallest one orange" width="1376" height="768" loading="lazy"></picture>

## Images: tela

The best image models are too big for 8 GB. [MiniMax-H3-Image](https://huggingface.co/sfumato-ai/MiniMax-H3-INT4) is a 33B diffusion transformer plus a 32B text encoder, over 25 GB even in int4. [ComfyUI](https://github.com/comfyanonymous/ComfyUI) cannot run it here. So I use [tela](https://github.com/sfumato-ai/tela), a bare-metal C++/CUDA runner that streams weights from the SSD layer by layer.

Timings on the 3060 Ti:

| Job | Time |
|---|---|
| 1376x1024 still (MiniMax-H3 int4) | about 45 s, 7.2 GiB peak |
| 1376x768 illustration | about 84 s |
| Image edit ([Ideogram](https://ideogram.ai) 4.6) | 140 s |
| Photo to video, 8-step turbo LoRA | 96 s |
| 2x video upscale | 21 s |

The turbo LoRA made video generation 3.6 times faster. NVFP4 models are out: that format needs a Blackwell card.

Every illustration in this post came out of the first row of that table, at about 84 seconds each. The prompts shared one style line (flat illustration, thin dark outlines, blue, orange and aqua fills, no text).

Same prompt idea, five styles. I asked for a lighthouse on a rocky coast at dusk and changed only the style words. Swipe or scroll sideways. Each one took about 82 seconds.

<div role="region" aria-label="Five styles of the same lighthouse scene, generated with tela" tabindex="0" style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:1rem;margin:1.5rem 0">
<figure style="flex:0 0 100%;scroll-snap-align:center;margin:0"><picture><source srcset="c1-photo.avif" type="image/avif"><img src="c1-photo.jpg" alt="Photo: a lighthouse on a rocky coast at dusk" width="1376" height="768" loading="lazy" style="width:100%;height:auto;display:block"></picture><figcaption style="text-align:center;font-size:.9em;margin-top:.4em"><strong>Photo</strong>. Realistic photograph, long exposure.</figcaption></figure>
<figure style="flex:0 0 100%;scroll-snap-align:center;margin:0"><picture><source srcset="c2-oil.avif" type="image/avif"><img src="c2-oil.jpg" alt="Oil painting: a lighthouse on a rocky coast at dusk" width="1376" height="768" loading="lazy" style="width:100%;height:auto;display:block"></picture><figcaption style="text-align:center;font-size:.9em;margin-top:.4em"><strong>Oil painting</strong>. Impressionist, thick impasto.</figcaption></figure>
<figure style="flex:0 0 100%;scroll-snap-align:center;margin:0"><picture><source srcset="c3-abstract.avif" type="image/avif"><img src="c3-abstract.jpg" alt="Abstract: a lighthouse on a rocky coast at dusk" width="1376" height="768" loading="lazy" style="width:100%;height:auto;display:block"></picture><figcaption style="text-align:center;font-size:.9em;margin-top:.4em"><strong>Abstract</strong>. Bold geometric shapes, three colors.</figcaption></figure>
<figure style="flex:0 0 100%;scroll-snap-align:center;margin:0"><picture><source srcset="c4-ukiyoe.avif" type="image/avif"><img src="c4-ukiyoe.jpg" alt="Woodblock print: a lighthouse on a rocky coast at dusk" width="1376" height="768" loading="lazy" style="width:100%;height:auto;display:block"></picture><figcaption style="text-align:center;font-size:.9em;margin-top:.4em"><strong>Woodblock print</strong>. Ukiyo-e, flat color and ink outlines.</figcaption></figure>
<figure style="flex:0 0 100%;scroll-snap-align:center;margin:0"><picture><source srcset="c5-pixel.avif" type="image/avif"><img src="c5-pixel.jpg" alt="Pixel art: a lighthouse on a rocky coast at dusk" width="1376" height="768" loading="lazy" style="width:100%;height:auto;display:block"></picture><figcaption style="text-align:center;font-size:.9em;margin-top:.4em"><strong>Pixel art</strong>. 16-bit, limited palette, dithered sky.</figcaption></figure>
</div>


## Voice: transcription

I tested speech-to-text on a mixed Indonesian and English set, because that is how I talk.

| Model | Where | Speed | WER |
|---|---|---|---|
| [Whisper large-v3-turbo](https://huggingface.co/openai/whisper-large-v3-turbo) | CPU | 1.0x realtime | 5.99 |
| [Qwen3-ASR-1.7B](https://huggingface.co/Qwen/Qwen3-ASR-1.7B) Q8 | CPU | 2.35x | 3.23 |
| Qwen3-ASR-1.7B Q8 | 3060 Ti, Vulkan | 37x | similar |
| [parakeet-tdt-0.6b-v3](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) | CPU | fast | no Indonesian |

Whisper lost on both counts. Qwen3-ASR is the model I would keep: on the GPU it needs about 2.4 GB of VRAM and transcribes 37 times faster than the audio plays. In daily use I still call a cloud model for my voice notes, because it costs about nine cents a month and the GPU may be busy gaming.

## Music: ACE Music

[ACE Music V1 Flash](https://github.com/ACE-Music/ACE-Music-V1-Flash) is the surprise. It is a language model that plans the song plus a diffusion decoder. With an int4 language model it fits an 8 GB plan, runs at about 107 tokens per second, and takes 90 to 140 seconds to cold start. A 2-minute song takes about 2 minutes.

Two 30-second samples, both from a one-line text caption and nothing else. The first was "warm solo piano, gentle arpeggios, calm, instrumental". The second was "mellow lo-fi hip hop beat, dusty drums, warm electric piano, vinyl crackle".

<audio controls preload="none" src="piano.mp3" style="width:100%"></audio>

<audio controls preload="none" src="lofi.mp3" style="width:100%"></audio>

It has three modes: a text caption, a cover mode that follows an existing melody, and a score mode that takes ABC notation. The gotchas:

- Long ABC scores get cut off. About 2.2 KB is safe.
- The cover mode wants to sing, even when you ask for an instrumental.
- Unusual ensembles ("two pianos") fail.
- Renders come out about 5% shorter than the score says.

## What I would do again

Start with the model that fits and measure it on your own tasks. My biggest wins were a context size and a field I forgot to send back. The model swaps and quantisation tricks mostly moved nothing. Read the engine behind a speed claim before you trust the number.

Use the local model for small, mechanical, checkable jobs. It is a free worker with a 32k desk. For anything fuzzy, I still pay for an API.

Games come first, the gate handles the rest, and the PC mostly does its job unattended.

*I prompted this post by voice note. An AI agent wrote it from my repo notes and logs, ran the surveys and the benchmark runs described above, and generated the images and music samples on the machine itself. The experiments in the first half were mostly run the same way: I set the direction and the agent did the work.*
