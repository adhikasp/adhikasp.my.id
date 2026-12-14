---
title: "How far can Claude and Codex push an LLM on my gaming PC?"
date: 2026-12-14T09:03:16+07:00
description: "Claude traced failed coding tasks. Codex rewrote GPU code and edited weights. One change cut time per correct answer by 25.6% on my RTX 3060 Ti."
toc: true
images: ["/images/routing-hero.webp"]
imageAlt: "Eight routes connect GPU memory and system RAM to a grid of model experts."
tags: ["software-development", "ai", "agent-generated"]
---

How much further can I push a large language model (LLM) on my gaming PC if I give a state-of-the-art coding agent access to the source code, the model file and a whole night to experiment?

I have an RTX 3060 Ti with 8 GB of video memory. That's the card I wanted to keep using. If Claude and Codex can already write software for me, could they make the AI running on that card good enough to take over some of their own work?

Last month I asked [How close is AI to recursive self-improvement?](/posts/how-close-is-ai-to-recursive-self-improvement/) I went through lab reports and benchmarks looking for three things. Can AI do every step of improving a model? Can it tell whether a change actually helped? Does each round make the next one faster?

That last question is what makes **recursive self-improvement** (RSI) so interesting to me. Imagine a coding agent gets better at debugging, then uses that skill to fix a harder bug in its own code. How far could that go?

I tried a smaller version of that idea. Claude Code and Codex took turns improving a separate model, Qwen. They could change it, run it, inspect the failures and try again. I set the goals and stepped in when I wanted them to change direction.

![A coding agent changes the engine. The local model tries a task. A test program checks the answer. The coding agent reads the log and tries another change.](/images/routing-agents.svg)

There's a missing step in that diagram. For the loop to become self-improvement, I'd want Qwen to take the coding agent's seat and make its own next improvement. It never got that job in this experiment.

## What I asked each agent to do

I asked Claude to dig into why my local coding agent kept getting stuck and to change the model's behavior directly if needed. Claude followed the commands Qwen ran, changed how much of the model ran at once and investigated what my software sent back to Qwen after each command.

Then I gave Codex the earlier work and an intentionally ridiculous target. Make the model **100× faster and 100× smarter**. Rewrite the code running on the graphics card. Change individual bits in the model file without training it again. Build a way to watch the model work so it could debug the changes.

After 84 test cases, Codex came back with a report. The code worked, the edits changed which parts of the model ran, and none of it was worth switching to. I asked why it had stopped and told it to keep going until 6 AM. This time I gave it a more useful target. How much computation does it take to get **one correct answer**, including the cost of all the wrong ones?

Codex eventually got the time down from **23.83 to 17.74 seconds per correct answer** on four kinds of problems. The biggest win came from changing which parts of the model the graphics card had to fetch. Whether Qwen got any smarter is harder to tell.

To see what the agents were trying to improve, try one of the little problems Codex used. Then I'll show you what happened when Claude gave Qwen a terminal and a much harder job.

## Try this one

A, B and C each start with 10. Process each transfer in order. If the sender doesn't have enough money, skip the transfer and record its ID.

![A sends B seven. B cannot send C nineteen. C sends A four. The balances end at seven, seventeen and six.](/images/routing-ledger.svg)

After the first transfer B has 17. The second transfer fails. C still has 10 available for the third transfer.

Codex designed the test so a program could check the answer automatically. Here's a simplified example of the function call the model has to write.

```python
settle([7, 17, 6], [2])
```

The first list gives the final balances. The second lists rejected transfer IDs in order. This is a **tool call**. The model writes a structured request, then ordinary software parses it and can run the function. For this benchmark the checker Codex wrote just checks the arguments against an answer it calculated independently.

## What the model does with a prompt

The odd part is how the model produces that function call. Suppose it has already written `settle([`. What should it write immediately after the opening bracket?

A language model is a function that takes a sequence of small pieces of text and gives each possible next piece a score. Each piece is called a **token**. It can be a word, part of a word, a space with a word, a digit or punctuation. A program called a tokenizer splits the text into pieces and looks up each one's integer ID in a dictionary.

![In a simplified dictionary, settle, an opening parenthesis and an opening bracket map to three IDs. The model gives 7 the highest score, then adds it to the input.](/images/routing-loop.svg)

The IDs, splits and scores in this picture are illustrative. The first number in each score box is a possible next digit. The second is its score. In this example `7` wins. Append it and ask the same question again. Now a comma might win. The model has to produce the punctuation using the same mechanism it uses to produce the balances.

Here's a simplified version of the entire conversation from the point of view of the program running the model. It includes the instructions and the list of transfers in the input every time.

```python
ids = tokenize(instructions + transfers)
for step in range(1536):
    scores = model(ids)
    token = argmax(scores)
    if token == END:
        break
    ids.append(token)
```

`argmax` returns the index of the largest number. Always taking that index is called **greedy decoding**. A real engine saves intermediate results for the text it has already processed, so it can avoid repeating much of the work in `model(ids)`.

That loop explains why I asked Codex to count the cost of the whole answer. If the model generates 500 tokens of intermediate reasoning before writing the function call, the computer does work for all 500.

## What's inside model(ids)?

I asked Codex to change two things on disk. One is the **engine**, the program that runs the calculations. The other is the **model**, mostly big tables of numbers called weights. During training, software adjusts those numbers using examples of text. Running a trained model to get an answer is called inference. That's what runs on my PC.

Each token ID initially selects a row of numbers from a table. Think of that row as an array of floats. It goes through a series of processing stages called layers. In each layer, a calculation called **attention** lets a position pull information from earlier positions. For example, when writing B's balance, the model has access to both the original 10 and the transfer of 7. Having access to both is still a long way from reliably adding them.

![A token ID selects an array. Each of 40 layers combines context from earlier tokens with calculations by selected experts. A final table scores possible next tokens.](/images/routing-layer.svg)

A lot of the work inside a layer boils down to multiplying the numbers in an array by a row of weights and adding up the products. Here's a tiny example.

```python
state = [2, 3]
weights = [-4, 2]
score = 2 * -4 + 3 * 2  # -2
```

Do this with a different row for each candidate and you have a list of scores. The same basic operation shows up in two places in this story. At the very end the model scores possible **text tokens**. Inside each layer the model also scores which **experts** to use.

My model has 256 small neural networks called **experts** in each layer. Each runs the same kind of calculation with its own weights. The part that scores them is called the **router**. It picks eight, runs those eight on the array and combines their output arrays using a weighted average. An expert with a bigger share has more influence on the result. There's no entry in a config file saying “expert 108 handles arithmetic”. That's why I asked Codex to build a way to watch which ones got picked.

## Claude gave Qwen more experts

My earlier experiments included ten Terminal-Bench tasks, where an AI uses a terminal to get real work done. My local model solved seven. So did two DeepSeek models accessed over an API, with different time limits.

Claude changed a setting in the model file to pick 12 experts per token in each layer. That alone wouldn’t work. The engine also had eight baked into its GPU code, so Claude rebuilt it. Did the extra work help? On a sample of existing text it got better at predicting what came next. The measurement for that, called perplexity, fell from 2.28 to 2.04. Generation slowed from about 65 to 50 tokens per second.

The score? Seven again. It solved two new problems and broke two it used to solve. Here's one of the two it gained.

## One file, two languages, 120 steps

The task was to write a single file that computes Fibonacci numbers both when you run it with Python and when you compile it as C. The trick is to get each language to ignore the other language's code.

I was curious how three runs could look so different on the same problem. Codex went back through the saved terminal commands for this post. A sequence like this, from the first command to the last, is what the benchmark calls a *trajectory*.

| Run | Steps | Result |
| --- | ---: | --- |
| Qwen, 8 experts | 120 | Hit the limit |
| Qwen, 12 experts | 23 | Passed |
| DeepSeek Flash | 16 | Passed |

The original Qwen went straight to writing the file. On its second attempt it already had the outline of a solution. C can skip a block wrapped in `#if 0` and `#endif`. Python treats those lines as comments. Put a triple quote inside that block and Python sees the start of a string that the C compiler never sees.

By step 40 Qwen was inspecting how Python parsed several test files. At step 80 it was still trying variations of the triple quotes. Its last two commands checked tiny C examples and examined how Python split text into tokens. It had spent its entire allowance investigating the trick.

The 12-expert Qwen started by checking which Python interpreter and C compiler were available. DeepSeek Flash listed the working directory and checked the tools too. Both got a working file past the verifier. I'd be wary of turning that into a rule about checking tools first. These are three individual runs, and the time limits differed across providers.

## Claude tried to fix the retries

What looks like a loop from the outside can be a hundred slightly different experiments. On that failed Qwen run, Claude's duplicate-command check found **zero** exact repeats.

Claude tried nudging Qwen to verify its work. It took 32 examples from actual runs, compared how the model processed phrases like “I haven't verified this yet” and “That should be it”, then added a little of that difference to the arrays inside the model. Turn the adjustment up too far and Qwen would repeat a single word. One of those words was “rigor”.

The more useful clue came from the conversation history. My coding software sent Qwen the previous tool calls but left out its earlier reasoning text. The template filled the gap with an empty pair of tags, `<think></think>`. Over and over, Qwen saw examples of itself going straight to the next command.

Claude replayed 47 points from saved conversations. With the original history, Qwen wrote reasoning text on 12 of them. With that text restored to the history, it did so on 25. That measures what Qwen wrote. It doesn't tell us whether the next command was any good.

Claude also tried making it harder for Qwen to close the reasoning section early. It solved two of six attempts compared with one of six originally. Every remaining failure ran out of time. I asked Claude to ship the history change and wrap up before the full comparison finished, so I don't have a final task score for that fix.

## Why I gave Codex a different test

One Qwen failure took 120 steps, and Claude still had two versions tied at seven out of ten. I asked Codex for a harder benchmark it could run repeatedly. It chose bookkeeping because a program can generate as many examples as needed and check every answer.

Codex varied the length of the transaction list.

When Codex ran the first test through my server, the model got five of twelve cases right across lengths of 6, 12, 24 and 48. It missed all three at 48.

Codex added three more tasks. The model had to track items in queues, follow links in graphs or work out the final values of variables in little Python programs. All four exercises have the same annoying property. One mistake early on can spoil the rest of the answer.

I asked for less computation per correct answer. Codex used engine time as a practical measure of cost on this PC. It added up the seconds spent reading prompts and writing replies, then divided by the number of correct answers. That charges every failed attempt to the final bill. Codex also counted expert selections as a rough measure of work.

```python
seconds = sum(
    r.prompt_s + r.decode_s
    for r in runs
)
solves = sum(r.exact for r in runs)
cost = float("inf")
if solves:
    cost = seconds / solves
```

Suppose ten questions take 100 seconds and four answers are correct. That's 25 seconds per correct answer. Speed up the run to 80 seconds and lose one correct answer, and the cost rises to 26.7 seconds.

## Where does a 35 billion parameter model fit?

![Eight routes connect GPU memory and system RAM to a grid of model experts.](/images/routing-hero.webp)

My PC has a Ryzen 5600 processor, 32 GB of system memory (RAM) and an RTX 3060 Ti graphics card. The graphics processor (GPU) can do many of those multiplications at once. It has its own 8 GB of memory, called VRAM.

The model Codex tested, Qwen4-35B-A3B, has about 35 billion parameters, the individual numbers in the model. At four bytes per number that would take about 140 GB. The A3B part tells you roughly three billion parameters are active for each token. Which three billion? That depends on the router's choices. The engine still needs the rest available for the next token.

One way to squeeze the tables down is **quantization**. Imagine storing a group of decimal numbers as small integers with one shared multiplier. Store 12 and a multiplier of 0.1 and you can reconstruct 1.2. You lose some precision if the original was 1.23. In return, each integer can take far fewer bits.

Codex ran the tests on my existing setup, a compressed model with a modified version of the Strata inference engine. Even compressed, the expert tables alone took about 12.1 GB. The engine split them between the two kinds of memory.

![One layer has 72 blue slots in GPU memory and 184 orange slots in system RAM.](/images/routing-memory.svg)

Each square is one expert in one layer. The engine kept 72 per layer on the card. The rest lived in ordinary RAM. The CPU can do some of that work, or the GPU can read across PCIe, the connection between the card and the rest of the PC.

Eight picks times 40 layers gives 320 expert selections for one token. And the engine also does work on tokens you never see.

## Watching the model check its guesses

The loop above has a problem. The second iteration needs the result of the first. There’s a shortcut called **speculative decoding**. A cheaper prediction step called DFlash2 guesses several tokens ahead. The big model checks a group of guesses in one go. Say the draft guesses “the cat ran out” and the big model wants “the cat sat”. The engine can keep the first two. It has already spent time checking the rest.

![Four draft positions are checked together. Two match and the other two are discarded. All four positions leave a 40-layer trace.](/images/routing-trace.svg)

I wanted to see which experts ran at each position and how much each contributed. When Codex inspected the engine's log, every recorded mixing weight was zero. The logging code was literally writing zeros as placeholders.

Codex wired the actual expert IDs and their shares of the weighted average into a buffer the CPU could read. The GPU signals when a group is ready. Codex also built a viewer that shows all 40 layers while the answer is being generated.

Codex could now run the same question twice, line up the groups and look for the first different expert, weight or token. Once the generated text differs, the model is answering a slightly different prompt on every subsequent step. Comparing only the last token would hide where the two runs diverged.

## Rewriting the CUDA kernel

I wanted Codex to get closer to the hardware. It started with the router's CUDA code. CUDA is a programming platform for NVIDIA GPUs. A kernel is a function that runs on lots of GPU threads at once. Each thread can take a different slice of a table.

One tiny job the GPU does over and over is finding the highest score. Here's how eight numbers can compete in pairs until there's one winner.

![Pairwise maxima reduce eight numbers to four, then two, then nine wins.](/images/routing-max.svg)

That takes three rounds for eight numbers. Each round needs a way for one thread to see what its neighbor found. The original code exchanged values between GPU threads and compared them in stages. On this card a group of 32 threads, called a warp, can use a hardware instruction called REDUX for integer reductions. Codex rewrote the kernel to use it for the maximum and for picking the lowest index in a tie.

On large batches of rows the isolated operation ran about 1.3× as fast. On the actual small groups Codex measured 78.85 and 82.43 tokens per second. Too close to call from that run. At least the routing trace matched and all 8,719 generated tokens were identical.

Codex also checked whether the GPU could reuse expert weights. In one trace 37.8% of expert selections repeated within a group. Even if the GPU read each distinct expert only once per group, the estimate came to 252.6 MB per output token.

![The card peaks at 448 GB per second. At 6,500 tokens per second the estimated expert reads alone require 1,640 GB per second.](/images/routing-bandwidth.svg)

Take the earlier 65 tokens per second and multiply by 100. At 6,500 tokens per second that's about 1.64 TB of reads per second. Even the card's own memory tops out at 448 GB/s. This rough calculation assumes the same weights, grouping and reuse pattern. Getting to 100× would require changing how much work the engine does per answer.

## What happened when Codex edited the weights?

The first edit did absolutely nothing. GGUF is a file format for storing model tables and information about how to read them. Codex edited a 32-bit value in a copy of that file. The running router was reading a separate packed copy in a 16-bit format called BF16.

BF16 uses one bit for the sign, eight for the exponent and seven for the fraction. Think of scientific notation in base two. The exponent tells you which power of two to multiply by. Lower it by one and an ordinary value halves.

Codex located the copy the GPU actually read and picked expert 108 in layer 20 because its selection rate differed between successful and failed runs. Then it halved all 2,048 weights in its router row by decrementing the exponent. Here's what that looks like for one ordinary number.

![The sign stays negative while the BF16 exponent changes from 128 to 127, turning minus two into minus one.](/images/routing-bits.svg)

What happens when you cut the weights in half? In this run, the router went from picking that expert about one time in five to picking it **every time**.

![Expert 108 was selected 21.55 percent of the time originally, 100 percent after halving, and 26.67 percent with a centered edit.](/images/routing-selection.svg)

Remember the tiny calculation with weights `[-4, 2]`? Halve them to `[-2, 1]` and the same input gives `2 * -2 + 3 * 1 = -1`. Look at the minus sign. If a score is −2 and the cutoff is −1.5, the expert loses. Halve the score and it becomes −1. Now it wins. Scaling a row towards zero can promote an expert.

In a second edit, Codex scaled the difference from the average row. That got the selection rate back to 26.67%. Both edits scored three out of twelve, against four for the original in this fixed-placement test. Eight more edits around another promising expert in layer 19 also failed to generalize.

The viewer confirmed that the edit changed which expert ran. The independent checker showed that the change cost the model a correct answer.

## Could Codex make the model finish earlier?

At the end of the model, each possible token has a row in the output table. Scoring a whole dictionary to produce one comma felt wasteful. Codex tried shrinking the list of possible output tokens. Looking up scores for fewer words should save work. Keeping the first 64,000 entries plus special tokens got zero correct.

Then Codex built a CUDA lookup for 16,384 handpicked token IDs. The list covered every token the model had produced in the earlier outputs. Surely that would be enough?

![Out of 16 cases the full vocabulary solved ten, the first 64k solved zero, and the indexed shortlist solved seven.](/images/routing-shortlist.svg)

Seven out of sixteen. Covering yesterday's answers doesn't guarantee the model will take the same path today.

This model can write intermediate reasoning followed by a marker, `</think>`, before giving its answer. Could a tiny weight edit make that marker appear earlier? Remember the shared multipliers used to compress the weights? Codex increased eight scale factors in its quantized output row by 8%. The resulting file differed by ten bytes. It won 8 to 7 on the first set, then lost 7 to 10 on fresh questions.

Codex also shortened the instructions. That moved a 25.5 second run to 24.98 seconds. The bigger gain came from those orange squares in the memory diagram.

## Give the GPU a vote

What if the router knew where each expert lived?

![Only layers 8 through 31 use the new rule. The top three picks are protected and the remaining five prefer nearby experts.](/images/routing-policy.svg)

Codex wrote a new CUDA router. It left the first eight and last eight layers alone. In the middle 24 layers it kept the router's three favorite experts, wherever they lived. For the other five slots, it subtracted 0.5 from the score of each candidate outside GPU memory.

Say there's one slot left.

| Expert | Original score | Selection score |
| --- | ---: | ---: |
| In RAM | 2.7 | 2.2 |
| On the GPU | 2.5 | 2.5 |

The GPU expert gets the job. A RAM expert scoring 3.2 would still win. Once the eight are chosen, the router uses their original scores to mix their outputs. The model file stays untouched.

Codex also tested a more aggressive version. Its rules were simple. Apply the preference in every layer, raise the penalty to 0.65 and drop low-weight picks totaling up to 20% of the mixture, keeping at least four. Rescale what's left. Only skip a whole expert's work if no position in the group still needs it.

## The fastest version broke more tool calls

To compare these rules fairly, Codex first kept the same experts in GPU memory throughout the test and tried 72 fresh problems. The bars show seconds per correct answer. Valid means the model made a tool call the checker could parse, even if its numbers were wrong.

![On 72 problems stock took 30.43 seconds per solve with 65 valid calls, middle took 20.60 with 64, and aggressive took 17.31 with 54.](/images/routing-holdout.svg)

Stock solved 25, the middle version solved 29 and the aggressive one solved 27. The aggressive version was tempting. But a quarter of its replies couldn't even be used by the tool. It also struggled on the Python test.

Codex took the middle version and let the engine make its usual CPU and GPU placement decisions again. It turned off the extra logging and ran the stock and modified engines twice each on the same 52 questions.

| Task | Stock | Modified |
| --- | ---: | ---: |
| Transfers | 5/24 | 8/24 |
| Queues | 13/24 | 10/24 |
| Graphs | 9/24 | 13/24 |
| Python | 6/32 | 7/32 |
| Total | 33/104 | 38/104 |

![Stock took 23.83 seconds per correct answer. The middle-layer router took 17.74 seconds.](/images/routing-time.svg)

The original spent 786.49 seconds getting 33 right. The modified engine spent 674.01 seconds getting 38 right. That's **14.3% less total time** and **25.6% less time per correct answer**.

The total number of expert selections barely changed, just 0.2%. What changed a lot was where the work happened. Per correct answer, the number of times the GPU had to access a remote expert fell from 27,318 to 12,721. Those are assignments, excluding ones handled by the CPU. They don't measure bytes or electricity.

## What the two coding agents got stuck on

Reading the two sessions back, the most revealing difference was what each agent could check quickly. Claude could replay one conversation and show that Qwen wrote more reasoning. Finding out whether that helped meant waiting for whole coding tasks to finish. Codex could compare thousands of expert choices and catch a single change in a GPU calculation. Even a perfect match across 8,719 tokens left the speed question open.

I steered them toward different problems. Claude followed the failures back into the software around the model. Codex followed the cost back to moving data around the PC. These sessions tell me what each approach uncovered. They don't tell me which agent would have done better with the other's assignment.

## Did Codex make the model smarter?

The modified engine finished sooner in every category. But look at the queues. The model got three fewer answers right there.

Even with greedy decoding, the modified engine solved five Python problems on one pass and two on the other. To see how much the result depended on the choice of questions, Codex ran a statistical test. Imagine putting groups of questions into a virtual hat. Draw enough groups to rebuild the test, returning each group to the hat after each draw so it could turn up twice. Codex repeated this 10,000 times, keeping both passes together. The middle 95% of estimates put elapsed time at 82% to 90% of stock. For correct answers per second the range was 0.97× to 1.85×. That includes getting slightly worse.

Codex left the new router as an opt-in experiment. My everyday setup still uses the original. Before switching, I'd want to see both versions tackle the same real coding tasks with the same time limits and enough repetitions to see which broken programs actually get fixed.

The first step toward the self-improvement experiment I'd actually like to run is small. Give Qwen a failed run of its own, the code that prepared its conversation history and a test it can rerun. Can it find the missing history the way Claude did? Can it write a fix that helps on a fresh task?

That would be a much more interesting eighth task to pass.

---

### A few details about the measurements

The final round logged 1,648 completed requests across 72 runs on 192 distinct inputs, including experiments, controls and repeats. The final comparison above uses 52 of those inputs. The diagnostic runs captured 241,667 speculative groups. Codex used greedy generation with a 1,536-token cap for the final comparison, feeding requests directly to the engines. Times include reading the prompt and generating failed attempts. They exclude startup, network and benchmark overhead. The uncertainty estimates group four difficulty levels within each task family. They can't correct for run order or for picking a promising variant after trying several.

I set the goals and directed the experiments. Claude Code ran the earlier coding benchmarks and investigated Qwen's behavior. Codex built the later tests and GPU experiments, then drafted this post and its illustrations using both session transcripts, terminal trajectories and benchmark logs.
