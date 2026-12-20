# 🦢 Day 7: 7 Swans a-Synthesizing

**Theme:** Audio Generation, Source Grounding and Creative Direction  
**Date:** Sunday, December 20, 2026  
**Tools:** NotebookLM, ElevenLabs, ChatGPT and FFmpeg

## The Takeaway

What happens when Santa introduces two AI-generated consultants to review six days of AI experiments?

The first podcast sounded polished, but fell flat after Santa's animated introduction. A more specific creative brief produced a livelier second attempt. Then the AI podcast about AI mistakes made an AI mistake of its own.

The ability to generate convincing speech is not the same as the ability to deliver an accurate, engaging message.

## Option A: Explore the Experiment

**Time:** 3–5 minutes | **Technical experience:** None | **Cost:** $0 to explore

### The North Pole Business Report

![Santa and two swan podcast hosts in the Gingerbread Clockwork radio studio](./cover.png)

**Final production: 1:55**

[Watch the subtitled video (MP4)](./north-pole-business-report.mp4) (click View raw to download) | [Listen to the audio (MP3)](./audio/north-pole-business-report.mp3) (click View raw to download) | [Read the caption transcript (SRT)](./transcript.srt)

The spoken content uses synthesized voices. Santa's introduction was generated with [ElevenLabs](https://elevenlabs.io/); the two-host discussion was generated with [Google NotebookLM](https://notebooklm.google/). ChatGPT created the cover using Day 6 art references and assembled the final production with FFmpeg. The opening uses an available voice-library voice, not a voice model cloned by me.

### Round 1: Give Santa a Voice

I used ElevenLabs' free tier to turn a short script into a festive Santa introduction using the voice labeled **Jacob L. - Merry Santa & Christmas**. The exported filename identifies Eleven v4, stability 50 and similarity 75.

[Listen to Santa's introduction (0:18)](./audio/santa-intro.mp3) | [View the script](./prompts.md#santas-introduction)

The result establishes a tone: warm, playful and just a little exasperated about Rudolph's harness.

### Round 2: Give the Sources a Conversation

I used NotebookLM's free tier to generate an Audio Overview informed by the READMEs for Days 1–6 and other material already in my notebook. The additional inputs and original generation settings were not individually logged, so this is not a controlled or fully reproducible first run.

| Version | Duration | What happened |
| :--- | :---: | :--- |
| [Original Audio Overview](./audio/notebooklm-original.m4a) | 1:45 | A competent overview, but the tone felt flat after Santa's introduction. |
| [Revised Audio Overview](./audio/notebooklm-revised.m4a) | 1:36 | A more pointed North Pole business discussion, using a more explicit creative brief. It still contained inaccuracies. |

The revised instructions asked the hosts to act like North Pole AI consultants, use dry workplace humor and focus on meaningful executive implications. Listen to both versions and decide which communicates more effectively.

### Round 3: Produce the Audiogram

The revised discussion and Santa introduction were assembled by ChatGPT into a square 1080 × 1080 video with:

- A single cover illustration inspired by the selected [Day 6](../day-06/README.md) workshop and Santa assets.
- An animated, audio-reactive waveform.
- Captions and visible labels for the AI tools.
- A producer's correction addressing a factual error.

The captions were aligned approximately using a transcript and detected audio pauses, not verified word-by-word recognition. Human review is still required before distribution.

### The AI Made a Mistake Discussing AI Mistakes

The revised hosts say the small model hallucinated an $18,300 budget. In fact, **$18,300 was the correct confirmed gift and coal budget** in Day 5. Qwen3 0.6B produced incorrect calculations and invented costs.

The podcast also overstates what Day 4 omitted: all four exact wind speeds and three city-specific temperatures were missing, not all temperatures. Its account of approving a launch is stronger than the documented weather-report approval.

I kept the generated audio intact and added a visible correction about the $18,300 figure. The other qualifications are documented here. Review the actual [Day 4](../day-04/README.md) and [Day 5](../day-05/README.md) evidence before drawing conclusions.

## What This Means for Your Business

| North Pole | Business equivalent |
| :--- | :--- |
| Sources in NotebookLM | A curated knowledge base |
| Two AI hosts | Conversational knowledge synthesis |
| Santa's consistent synthetic voice | Branded narration and communication |
| Revised creative brief | Context engineering and communication requirements |
| Captioned audiogram | Accessible multimodal publishing |
| Producer's correction | Editorial governance and factual accountability |

Potential applications include onboarding, leadership briefings, training, internal communications and customer education. Source selection, usage rights, consent, data sensitivity, disclosure and quality assurance remain important.

Using realistic voices makes information easier to consume. It does not automatically make it accurate.

## Option B: Try It Yourself

<details>
<summary><strong>🎙️ Expand the beginner-friendly audio experiment</strong></summary>

**Time:** Approximately 10–20 minutes, plus generation time | **Experience:** No coding required | **Equipment:** Browser or supported mobile app

1. Open [NotebookLM](https://notebooklm.google/) and create a notebook.
2. Add several sources. For a public reproduction of this experiment, use the README pages for [Day 1](../day-01/README.md), [Day 2](../day-02/README.md), [Day 3](../day-03/README.md), [Day 4](../day-04/README.md), [Day 5](../day-05/README.md) and [Day 6](../day-06/README.md). My actual notebook also contained other material; results may differ.
3. Request an Audio Overview. Listen to the first output and assess its tone, factual accuracy and audience relevance.
4. Use the [revised customization prompt](./prompts.md#notebooklm-revised-customization-prompt) to request another Audio Overview. Compare the two.
5. Open [ElevenLabs](https://elevenlabs.io/) and choose an available, authorized voice. Paste the [Santa script](./prompts.md#santas-introduction), generate speech, and listen to the result.
6. Combine the introduction and podcast in an audio or video editor, or use the advanced approach below. Verify the output before sharing.

Free generation limits and voice availability may vary. Do not upload sensitive source documents or use another person's voice without appropriate permission.

</details>

## Advanced: Assemble an Audiogram

<details>
<summary><strong>⚙️ Expand the production workflow</strong></summary>

ChatGPT prepared the square cover using the selected Day 6 workshop and Santa as image references. FFmpeg combined the Santa recording and revised podcast, using separate loudness normalization and a 0.4-second pause. The resulting MP3 is mono at 44.1 kHz and 128 kbps.

For the video, scale the cover to 1080 × 1080, create an audio-reactive waveform, overlay it in the lower navy band, add subtitles and encode H.264 video with AAC audio. The final file uses 24 fps. The actual producer correction and tool labels are burned into the video but omitted from the transcript of the spoken audio.

The [cover prompt](./prompts.md#cover-art-direction) describes the intended composition and visual style.

### Experimental limitations

- An initial and revised Audio Overview are illustrative examples, not a controlled study.
- The full underlying NotebookLM source inventory and first-run settings were not recorded.
- Audio is generated speech, not interviews with real analysts.
- Accuracy, creative quality and caption alignment were evaluated informally.
- No dedicated voice-cloning experiment or controlled audio-quality benchmark was performed.

</details>

## Cost, Attribution and Usage Rights

NotebookLM and ElevenLabs were both used on their free tiers; there were no reported incremental charges for their generation runs. ChatGPT was used under an existing Plus subscription and FFmpeg for local assembly. Free allowances and license terms may change.

Santa narration generated with [ElevenLabs](https://elevenlabs.io/); AI hosts generated by [NotebookLM](https://notebooklm.google/); artwork and assembly assisted by ChatGPT.

ElevenLabs' [billing documentation](https://elevenlabs.io/docs/overview/administration/billing) and [terms](https://elevenlabs.io/terms-of-use) distinguish non-commercial, attributed free-tier output from commercial-use rights on paid plans. Confirm that the intended personal educational use, public distribution and selected voice are permitted before sharing or republishing these audio or video files. Do not use free-tier audio for commercial purposes. The fact that an experiment costs $0 does not by itself mean the output is licensed for every use.

## Today's Executive Takeaway

**If AI can communicate at scale, can your organization review and govern what it communicates at scale?**

Rudolph's harness is still waiting on a quote. Some operational problems require action, not another podcast.

[Previous: Day 6](../day-06/README.md) | [Return to the series](../README.md)

© 2026 John Zak. All rights reserved, subject to the rights and terms of the underlying tools and assets.
