# 9 Ladies Dancing

**A generated clip is only one step toward a usable video.**

For Day 9 of The Twelve dAIys of Christmas, we turned our approved Gingerbread Clockwork artwork into a 23-second concept trailer for Santa's Workshop, our planned Christmas Day browser game.

The results looked cohesive. Getting there still required creative direction, reference images, selective trimming, captions, assembly and an audio repair.

## Explore the result: 3–5 minutes

[Watch or download the completed trailer](./outputs/day-09-santas-workshop-trailer.mp4).

The story: make presents, encounter a wrapping bottleneck, improve production and invite the viewer to manage Santa's workshop. This is promotional concept animation, not captured gameplay.

## What we tried

| Approach | Tool/model | Observed outcome |
| --- | --- | --- |
| Reference-frame preparation | Gemini image generation / Nano Banana, as identified in our workflow | Prepared consistent story frames from the selected Day 6 artwork. Exact image-model version was not recorded. |
| Image-to-video | Gemini Omni, reported by the user | Five completed clips, each about 10 seconds at 1280 × 720 and 24 fps. |
| Code-based animation | Claude Opus 5.6 Medium, reported by the user | A four-second 1920 × 1080, 30 fps workshop animation. Original Claude-generated source code was not supplied; the rendered output is included. |
| Image-to-video attempt | Google Flow / Veo 3.1 Lite | The user's interface offered an eight-second output at a quoted 10 credits. Generation waited, then failed. Credit return was not confirmed. |
| Editing | Python, FFmpeg and SciPy | Built captions and a closing title, trimmed and assembled the shots, then repaired the ticking-audio loop. |

These are observations from this run, not general pricing, availability or performance claims. Total elapsed time and total tool cost were not measured. Existing account access should not be confused with a zero-cost workflow for every reader.

## What worked, and what needed human judgment

- Reference images helped preserve the elf, materials, colors and workshop style across shots.
- Gemini animated character gestures and toy movement beyond the subtle motion in the coded opening.
- The bottleneck elf began smiling later in the clip, undermining the problem. We used the first four seconds.
- The wrapping-station clip added a second train absent from its input still. A present moved across the bare workbench rather than exit rollers. We accepted a brief three-second section for this concept trailer.
- Santa animation initially received a public-figure refusal. After clarifying that the reference was a fictional illustrated Santa, a completed video was supplied. This sequence does not establish the cause of the refusal.
- Requested duration and delivered duration differed: Gemini outputs were about 10 seconds. We trimmed them in editing.
- Simply repeating the opening clip's audio interrupted the clock rhythm at loop boundaries. The final version repeats a rhythm-aligned section with short crossfades and a fade-out.

The visual review used sampled frames and selected intervals, not a frame-by-frame audit. The user approved the captions and the revised trailer. No formal audience test was conducted.

## Why this matters in an enterprise

A model's ability to generate an impressive sample does not establish reliable delivery of a finished asset. Evaluate the entire workflow: usable output rate, time to approval, correction effort, cost per accepted asset, reference fidelity and publishing rights.

This experiment illustrates those questions; it does not establish comparative model rankings. We tested different methods with different capabilities and did not run controlled repeated trials. Flow failed in this attempt; that is not evidence that it always fails.

Human decisions determined what counted as acceptable: which frames matched the brief, which motions supported the story and which flaws could remain in a concept trailer. Stricter product, brand or regulated-content requirements could lead to different acceptance decisions.

## Run it yourself

1. Use your own approved artwork, or review the included reference frames. Preserve an explicit style and character reference.
2. Use the prompts in [prompts.md](./prompts.md) to prepare frames and animate one action per shot. Generations will differ; account entitlements, credits and available models may differ too.
3. Review character identity, object counts, motion, duration and story meaning before accepting each clip.
4. Install Python 3, FFmpeg with libx264 and drawtext support, a DejaVu Sans Bold font, NumPy and SciPy.
5. From this directory, run:

```bash
python3 -m pip install numpy scipy
python3 scripts/build_trailer.py
```

The script rebuilds the edit from the supplied outputs. It does not reproduce the proprietary model generations. Set `TRAILER_FONT` to an installed bold TrueType font if automatic DejaVu discovery fails.

## Edit decisions

| Trailer time | Source | Source interval | Caption |
| --- | --- | --- | --- |
| 0–4 s | Gemini workshop opening | 0–4 s | Christmas doesn’t make itself. |
| 4–8 s | Elf making toys | 0–4 s | Make presents. |
| 8–12 s | Bottleneck | 0–4 s | Find the bottleneck. |
| 12–15 s | Wrapping station | 0–3 s | Keep Christmas moving. |
| 15–19 s | Santa invitation | 0–4 s | Santa needs a workshop manager. |
| 19–23 s | Claude workshop animation | 0–4 s | Santa’s Workshop / Play Christmas Day |

The soundtrack is derived from the first Gemini opening clip, not from a separate music library. The final video is 1280 × 720 at 24 fps, with AAC audio. Rights and platform terms should be assessed for your own intended use; this package does not grant rights beyond those the creator holds.

## Evidence included

- Six original rendered clips in `media/`.
- Four locally available generated reference frames in `inputs/`.
- The approved trailer in `outputs/`.
- An edit-reproduction script, prompt record and SHA-256 manifest.

The Santa reference still and original Day 6 source assets are not duplicated in this package. The Santa rendered clip is included. Original Claude animation code and a Flow error screenshot were not available for packaging.

[Back to the series](../README.md)
