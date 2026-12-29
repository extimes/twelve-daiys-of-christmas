---
layout: default
title: The Twelve dAIys of Christmas - Unwrapped
---

# The Twelve dAIys of Christmas - Unwrapped

*The errors, the issues, and the effort behind twelve AI experiments.*

It's the week between Christmas and January. Santa's Workshop is open, the game works, and the twelve daily experiments are out in the world.

Time to look at what was left on the workshop floor.

If you followed The Twelve dAIys of Christmas, you saw the prompts, the outputs and, eventually, a playable browser game. What a daily post struggles to convey is the work between an interesting output and something ready to share.

The checking. The revisions. The failed runs. The handoffs. The business decisions that still needed an owner.

So, before the synthesis, here's the unwrapping.

## Even the quality reviewer needed reviewing

Early in the series, I gave AI agents responsibility for preparing and reviewing Santa's flight readiness.

Papa Elf requested corrections. Another elf revised its report. The workflow looked convincing.

Then I compared the versions.

A revision that explicitly accounted for all nine reindeer lost that detail in the next pass. An outstanding harness quote remained outstanding. Papa Elf approved it anyway.

The following day, a weather agent retrieved temperature and wind speed for four cities. Eight measurements came back from the weather service. Every numeric wind speed disappeared from the summary.

Papa Elf approved that too.

The experiment ran. The agents performed their assigned roles. The final approval still needed scrutiny.

There was also a problem in the notebook itself: it printed an approval heading at the end even if the last verdict requested a revision. Its retry counter advanced only when one particular agent ran.

Some of the issues came from the models. Some came from the system around them. I needed to inspect both.

[The Day 3 record](https://github.com/extimes/twelve-daiys-of-christmas/blob/main/day-03/README.md) · [Day 4's outputs and implementation limitations](https://github.com/extimes/twelve-daiys-of-christmas/blob/main/day-04/README.md)

## The laptop worked. The answers still needed work.

On Day 5, five open-weight models ran on my business laptop.

That was a useful result in itself. It also meant downloading the models, checking processor allocation, recording outputs and timings, and comparing the answers with the requirements.

The smallest model was fast and got the budget wrong. The largest got the budget right, then incorrectly claimed that a deficient weather report contained measurements it didn't contain.

The 4B model hit the output limit on both assignments. Those incomplete answers stayed in the results.

I could have changed the settings and presented a cleaner set of responses. Keeping the actual run made the limitations visible.

The offline demonstration also showed 90% system memory utilization. That was a whole-system snapshot, rather than a measurement of the model alone, but it belongs alongside the attractive claim that AI ran on an ordinary laptop.

[Day 5: prompts, responses, hardware and timings](https://github.com/extimes/twelve-daiys-of-christmas/blob/main/day-05/README.md)

## The creative work continued after Generate

For the artwork, I compared creative briefs and image outputs, chose a direction, and used references to build a consistent set of assets.

ChatGPT ranked its own workshop image first. I selected Canva's.

Two platforms returned square images against a portrait brief. The artwork later needed background removal, cropping and scaling to become usable game assets.

Then came the audio.

The first podcast sounded competent but flat after Santa's introduction. A stronger creative brief improved the delivery. The revised hosts then confidently described the correct $18,300 budget as a hallucination.

An AI podcast discussing AI mistakes had made one of its own.

I kept the generated audio and added a visible producer's correction. Other qualifications went into the documentation. Assembly also involved levels, a pause between sections, a cover, a waveform and captions whose alignment was approximate.

The video brought another round of decisions.

One generation waited and failed. A request to animate an illustrated Santa initially received a public-figure refusal. A bottleneck scene stopped communicating a problem when the elf began smiling. Another clip introduced an extra train.

We selected usable intervals, trimmed the footage and assembled the trailer. Repeating the opening audio interrupted its ticking rhythm, so the loop needed repair too.

The finished concept trailer was 23 seconds long. A duration tells you very little about the effort required to produce it.

[Day 6: artwork](https://github.com/extimes/twelve-daiys-of-christmas/blob/main/day-06/README.md) · [Day 7: audio and corrections](https://github.com/extimes/twelve-daiys-of-christmas/blob/main/day-07/README.md) · [Day 9: video production record](https://github.com/extimes/twelve-daiys-of-christmas/blob/main/day-09/README.md)

## A citation could match while the answer was wrong

Day 8 put eight synthetic images through document classification, OCR and interpretation.

There were useful results: handwriting extraction, recognition of paid markings and a link between an invoice and its reminder.

There was also an $8.75 fee that OCR read as $58.75. The language model carried that amount forward. The line items no longer matched the subtotal, and no discrepancy flag appeared.

A delivery date became a requested payment date. A stated due date disappeared. Description fragments became quantities.

A beach photo produced no OCR text. The text-only interpretation treated it as a blank document.

Finding those issues required comparing the structured output with both the extracted text and the source images.

Thirteen of fourteen evidence entries passed location and quote matching. That sounds reassuring until you ask what the check establishes. It doesn't reconcile the arithmetic, identify omitted fields or prove that a quotation supports the conclusion attached to it.

Writing up that distinction was part of the work too.

[Day 8: review findings](https://github.com/extimes/twelve-daiys-of-christmas/blob/main/day-08/review/review-findings.md)

## The pipeline became a project of its own

By Day 11, I had a game and wanted AI agents to test, fix, review and package it.

The confirmed game defect was straightforward: pressing Escape repeatedly could leave the player without a way to start or restart. Claude Code's recorded fix took about 24 seconds.

Getting through the delivery process took considerably longer.

Four of six recorded runs stopped because of faults in our own pipeline.

The launcher mistook its own log entry for an unauthorized change. A read-only reviewer had instructions to write files. Earlier failure evidence was misread as a new failure. A package manifest used a layout the launcher didn't understand.

Each stop needed investigation and repair.

The period from the first run to the last was 14 hours and 11 minutes, including overnight. The launcher ran for about 50 minutes. Recorded agent working time was about 40 minutes.

The sessions that built and repaired the launcher weren't included in those usage totals. Neither was my time.

Even after the game passed its automated checks, the release recommendation remained HOLD because accessibility verification was incomplete. I inspected it and accepted the release with a documented exception.

The recommendation, the evidence and my decision all stayed in the record.

[Day 11: all six runs, usage and human involvement](https://github.com/extimes/twelve-daiys-of-christmas/blob/main/day-11/EXPERIMENT.md)

## The 21½-minute finale had a history

For the finale, Claude Code and Codex received the same brief and worked as peers.

They divided the work in under a minute, negotiated a requirements disagreement, built three features and signed off the same commit in 21 minutes and 33 seconds.

That's a result worth reporting.

It followed the earlier game development, the artwork, the delivery experiments and a prepared collaboration environment.

The run also stopped when the dispatcher passed an option that wasn't accepted when resuming a session. Offline tests using scripted stand-ins had missed it. The observer repaired the dispatcher and restarted the run.

Testing found a keyboard defect that peer reviews had missed. One agent's run passed; another exposed the failure.

The test system needed scrutiny as well. An apparent unaffordable purchase was traced to timing in the check: coins could arrive between the last redraw and the click. The purchase was valid, but the test objected.

I played the candidate before accepting it. Publication then required packaging, deployment checks and confirmation that the public files matched the accepted version.

Even Git added some seasonal entertainment: Windows failed to remove directories during a branch switch, leaving files that needed checking and moving aside before the merge continued.

[The finale experiment record](https://github.com/extimes/twelve-daiys-of-christmas/blob/main/day-12/experiment/EXPERIMENT.md)

## The effort deserves to be visible

I don't have a defensible total for the hours spent on this series.

Human time wasn't recorded consistently. Some setup and repair sessions weren't metered. Existing subscriptions covered much of the work, and a tool's list-price estimate isn't a bill.

Inventing a precise total now would undermine the experiment.

What the record does show is substantial work around the generation: defining requirements, preparing inputs, checking claims, repairing infrastructure, choosing acceptable imperfections, preserving evidence and getting the result published.

AI contributed to much of that work, including the fixes and documentation.

I also remained the person deciding what was good enough to publish and what limitations readers needed to see.

If you're evaluating AI in your organization, ask the team to show you a failed run. Ask what happened between the first plausible output and the accepted result. Ask whose time is missing from the numbers.

That's a conversation I'd like to see more often.

The wrapping paper is off.

[Play Santa's Workshop](https://extimes.github.io/twelve-daiys-of-christmas/day-12/game/). [Explore the repository](https://github.com/extimes/twelve-daiys-of-christmas). [Download the published series, source files and evidence](https://extimes.github.io/twelve-daiys-of-christmas/downloads/).

[Download Markdown](https://raw.githubusercontent.com/extimes/twelve-daiys-of-christmas/main/unwrapped/article.md) · [Download plain text](./article.txt) · [All series downloads](../downloads/)
