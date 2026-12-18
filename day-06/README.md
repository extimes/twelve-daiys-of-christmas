# 🪿 Day 6: 6 Geese a-Generating

**Theme:** Image Generation, Visual Context Engineering and Brand Consistency  
**Date:** Saturday, December 19, 2026  
**Tools:** ChatGPT, Claude, Gemini, Krea, Leonardo, Adobe Firefly and Canva

## The Takeaway

AI didn't replace the creative director. It gave the creative director an entire creative department.

Today, we're designing the visual identity for **Santa's Workshop**, an idle clicker browser game launching on Christmas Day. Players will manufacture presents, hire elves, upgrade equipment and prepare Santa's sleigh.

Rather than asking AI for a pretty picture, we ran three experiments: competing creative directions, competing image generation platforms and reference-guided asset production.

## Option A: Explore the Experiment

**Time:** 3–5 minutes | **Technical experience:** None | **Cost:** $0 to read

### Round 1: Three Creative Directors

ChatGPT, Claude and Gemini were each asked to develop a creative brief for the same game: a vision, six-color palette, style guidelines, reusable master prompt and six asset prompts. ChatGPT rendered the workshop concept from each brief.

| Clockwork Hearth & Whimsy | Gingerbread Clockwork | North Pole Wonderworks |
| :---: | :---: | :---: |
| ![Clockwork Hearth & Whimsy](round-1/clockwork-hearth-and-whimsy.webp) | ![Gingerbread Clockwork](round-1/gingerbread-clockwork.webp) | ![North Pole Wonderworks](round-1/north-pole-wonderworks.webp) |
| [Creative brief](briefs/clockwork-hearth-and-whimsy.md) | [Creative brief](briefs/gingerbread-clockwork.md) | [Creative brief](briefs/north-pole-wonderworks.md) |

**Selected direction: Gingerbread Clockwork.** A giant wind-up wooden music box, with brass gears, candy-striped pipes and warm lantern light. Its stacked floors offer a natural structure for progressive game upgrades.

### Round 2: Six Geese, One Creative Direction

We used the selected brief's master style prompt and workshop prompt across six image generation platforms, using their default model settings. The target was a 9:16 portrait workshop with three floors and room for interactive equipment.

| ChatGPT | Gemini | Krea |
| :---: | :---: | :---: |
| ![ChatGPT](round-2/chatgpt.webp) | ![Gemini](round-2/gemini.webp) | ![Krea](round-2/krea.webp) |

| Leonardo | Adobe Firefly | Canva |
| :---: | :---: | :---: |
| ![Leonardo](round-2/leonardo.webp) | ![Firefly](round-2/firefly.webp) | ![Canva](assets/workshop.webp) |

| Platform | Model or setting reported | Image dimensions | Portrait target | AI-assisted score /25 |
| :--- | :--- | :--- | :---: | ---: |
| ChatGPT | Default | 941 × 1672 | Pass | 25 |
| Gemini | Default | 1152 × 2048 | Pass | 20 |
| Krea | Krea3 | 1149 × 2048 | Pass | 20 |
| Leonardo | Canva Craft | 2048 × 2048 | Fail | 19 |
| Adobe Firefly | Nanobanana 2.1 | 1024 × 1024 | Fail | 16 |
| Canva | Standard | 944 × 1680 | Pass | 23 |

Scores were subjective ChatGPT assessments of visual appeal, brief adherence, mobile readability, visual identity and game suitability, each out of five. Dimensions are measured from the supplied files; minor rounding is accepted for 9:16.

**The human selected Canva, despite ChatGPT ranking its own output first.** Canva's warmth, open floors and handcrafted aesthetic better matched the desired game experience. The scores informed the decision rather than making it.

No incremental expenditure or usage restrictions were reported during these runs. Leonardo did make an enthusiastic sales pitch.

### Round 3: From Images to a Visual Identity

Canva supports reference-image uploads. We used the winning workshop as a visual reference for Santa, the workbench, resource icons and automated station. For the elf, we used Santa instead to explore character consistency.

| Santa | Workshop elf | Basic workbench |
| :---: | :---: | :---: |
| ![Santa](assets/santa.webp) | ![Elf](assets/elf.webp) | ![Workbench](assets/workbench.webp) |

| Presents and resources | Automated station |
| :---: | :---: |
| ![Resources](assets/resources.webp) | ![Automation](assets/automated-station.webp) |

The characters share rounded wooden forms, dark outlines, brass gear decorations and a consistent facial style. The automated station is visually appealing but much larger than the starter workbench, and its perspective and footprint need refinement.

The elf's resemblance to Santa is promising, but we did not generate a comparison elf using the workshop reference. We cannot isolate the effect of changing references.

## What This Means for Your Business

| North Pole | Business equivalent |
| :--- | :--- |
| Creative brief | Brand guidelines and business requirements |
| Competing directors | Concept development and alternative proposals |
| Competing geese | Supplier and tool evaluation |
| Master prompt and reference images | Reusable visual context |
| Human selection | Creative governance and accountability |
| Asset refinement | Production quality assurance |

Imagine applying this to marketing campaigns, product prototypes, training materials or customer-facing experiences. AI can expand the range of options without removing the need for a coherent brand or accountable decisions.

The lesson from [Day 2](../day-02/README.md) applies here too: better context helps guide the output, but does not guarantee compliance.

## Option B: Try It Yourself

<details>
<summary><strong>🎨 Expand the beginner-friendly experiment</strong></summary>

**Time:** 10–20 minutes for a small comparison | **Cost:** Subject to account and free-tier limits | **Equipment:** Browser or mobile app

1. Open an image-capable AI tool such as ChatGPT, Gemini or Canva.
2. Open the [Gingerbread Clockwork brief](briefs/gingerbread-clockwork.md). Copy its master prompt and append asset prompt 1. Request a 9:16 portrait image using the interface's aspect ratio setting if available.
3. Repeat in a second tool using the same text. Compare the floor layout, visual appeal and aspect ratio.
4. Select a workshop. Upload it as a reference image in a tool that supports reference-guided generation. Combine the master prompt with asset prompt 2 to generate Santa.
5. Use Santa as the reference for asset prompt 3 to generate an elf. Compare their faces, proportions, colors and outlines.

Do not upload confidential brand assets to an unapproved service. Free credits, account requirements and reference-image features may vary.

### Bonus challenge

Generate a second elf using the workshop instead of Santa as the reference. Keep other settings unchanged where possible. Which reference produces a more consistent character? Repeat to see whether the result holds.

Score each output from 1 to 5 on visual appeal, brief adherence, mobile readability, visual identity and suitability for its intended use. Decide which criteria matter most to you before selecting a winner.

</details>

## Under the Hood

<details>
<summary><strong>⚙️ Expand the technical and production considerations</strong></summary>

Text-to-image systems generate images conditioned on text; reference-guided systems additionally use image information to influence the output. Neither guarantees exact colors, geometry or consistent characters.

The reusable master prompt specifies materials, shapes, lighting, proportions and a six-color palette:

| Color | Hex |
| :--- | :--- |
| Lantern Gold | `#F5B841` |
| Holly Red | `#C8342F` |
| Pine Green | `#2F7D5B` |
| Gingerbread Brown | `#A0613A` |
| Midnight Ink | `#1F2A44` |
| Cream Frost | `#FFF4E2` |

The [selected creative brief](briefs/gingerbread-clockwork.md) contains the full master prompt, negative prompt and six asset prompts. Our actual reference workflow differed from its suggested workflow: workshop first, then workshop-guided assets, with Santa guiding the elf.

### Experimental limitations

- One output per platform in Round 2, default settings and no controlled seeds. Platform settings may explain aspect ratio differences.
- AI-assisted scoring is subjective and not independent; ChatGPT also participated in the comparison.
- No controlled reference/no-reference comparison, exact palette measurement, generation-time benchmark or licensing review.
- Reference-guided generation was demonstrated, not inpainting or a controlled style-transfer experiment.
- These are concept assets, not production-ready sprites. Background removal, icon separation, consistent station footprints, scaling and mobile readability checks remain for implementation.

</details>

## Today's Executive Takeaway

**The ability to generate an impressive image is not the same as the ability to deliver a coherent visual product.**

The value comes from defining the vision, evaluating alternatives, supplying reusable context and maintaining quality across outputs.

If AI gave your organization an entire creative department tomorrow, would your brand governance be ready for it?

---

🎄 **The Twelve dAIys of Christmas**  
Day 6 of 12 | Learning AI, one festive experiment at a time.

[Previous: Day 5](../day-05/README.md) | [Return to the series](../README.md)

© 2026 John Zak. All rights reserved.
