# Santa’s Workshop creative direction: Gingerbread Clockwork

Dec 16, 2026 · @John Zak

## Creative vision

**The workshop is the greatest toy Santa ever built.** Picture a giant hand-carved wind-up music box come to life: painted wood, soft felt, polished brass gears and candy-stripe cranks. Elves are rosy peg dolls in floppy felt hats. Warm lantern light glows against a blue snowy night. As players upgrade, humble workbenches swell into gloriously ridiculous contraptions, yet everything stays chunky, handmade and touchable, like ornaments you want to pick up.

## Palette

Six colors cover everything; Midnight Ink doubles as the universal outline so sprites pop on any background.

| Name | Hex | Role |
| --- | --- | --- |
| Lantern Gold | `#F5B841` | Key light, coins, glow on interactive or valuable items |
| Holly Red | `#C8342F` | Santa, elf hats, ribbons, primary buttons |
| Pine Green | `#2F7D5B` | Elf clothing, trees, garlands, success states |
| Gingerbread Brown | `#A0613A` | Wood: walls, benches, floors, crates |
| Midnight Ink | `#1F2A44` | Outlines, night sky, shadows, UI panels |
| Cream Frost | `#FFF4E2` | Snow, beard, trim, highlights, text on dark |

Rule: any single object uses at most three palette colors plus the Midnight Ink outline. Tints and shades of these six are fine; new hues are not.

## Style guidelines

| Area | Rule |
| --- | --- |
| Shapes | Chunky, rounded, carved-wood forms with soft bevels. Circles for characters, rounded rectangles for stations and furniture, triangles only for trees, roofs and stars. No thin spikes or fussy filigree. |
| Lighting | One warm Lantern Gold key light from upper left. Cool blue moonlight rim from the right (windows). Two-tone cel shading plus one soft gradient highlight. Glow reserved for clickable or valuable things. |
| Perspective | Stations, props and environment: three-quarter top-down at a 30 degree camera tilt, same angle for every station so they tile and swap. Characters: three-quarter front view. Icons: straight-on front view. |
| Textures | Low-contrast hints only: faint wood grain, felt fuzz on fabric, brushed brass, sugar-sparkle snow. Textures vanish at small sizes; color and silhouette carry the read. No photoreal noise, grime or rust. |
| Elf proportions | Peg-doll body, 2.5 heads tall, no visible neck, oversized floppy felt hat (about 1 head tall), mitten hands, stubby legs. |
| Santa proportions | Bean-shaped peg-doll body, 3 heads tall, about 1.6x elf height, wide cloud-shaped beard covering the chest, wide stance. |
| Faces | Simple dark oval eyes with one white highlight, rosy cheek dots, small curved smile. Same eye style on every character. |
| Mobile readability | Thick even Midnight Ink outline (heavier on silhouette, lighter inside). Every sprite must read by silhouette alone at 64 px. Plain or transparent backgrounds for sprites. Busy detail goes to environment edges, never the play area. |

## Master prompt

Paste this first, then append any asset prompt below.

```
Cozy Christmas idle game art in a "wind-up wonderland" style: modern cartoon game art blended with warm storybook charm, as if everything were a chunky hand-carved wooden toy. Rounded, simplified shapes with bold clean silhouettes and thick even outlines in deep midnight navy (#1F2A44). Soft two-tone cel shading with one gentle gradient highlight. Materials read as painted wood with faint grain, soft felt fabric, polished brass gears and red-and-cream candy-stripe accents. Warm lantern-gold key light from the upper left, cool blue moonlight rim light from the right. Strict limited palette: lantern gold #F5B841, holly red #C8342F, pine green #2F7D5B, gingerbread brown #A0613A, midnight ink #1F2A44, cream frost #FFF4E2. Characters have peg-doll proportions, simple dark oval eyes with a single white highlight and rosy cheek dots. Clean, uncluttered, high contrast between subject and background, instantly readable at small mobile sizes. Original design, family friendly, charming for children and adults.
```

Negative prompt (where supported, otherwise append as “Avoid: ...”):

```
photorealism, 3D render plastic look, gritty or dirty textures, rust, chrome, sci-fi, neon, thin sketchy lines, black outlines, cluttered background, text, letters, logos, watermark, signature, extra fingers, realistic human anatomy, creepy faces, existing characters or brands
```

## Asset prompts

Each prompt goes after the master prompt. Suggested aspect ratio in brackets.

### 1. Santa’s Workshop environment \[9:16 portrait\]

```
Interior cutaway of Santa's Workshop shaped like a giant wooden toy box or music box, three stacked floors like shelves, each floor a warm lantern-lit room with open empty floor space reserved for workstations. A huge slowly turning brass gear wall in the back, candy-stripe pipes and wooden chutes linking the floors, garlands and stockings along the beams. Tall arched windows on the right showing a deep blue snowy night with soft falling snow. A launch bay at the top floor with a red wooden sleigh waiting under a round skylight. Decorative detail pushed to the outer edges, central play area calm and low detail. No characters, no text.
```

### 2. Santa Claus \[1:1, plain background\]

```
Full-body original Santa Claus character, bean-shaped peg-doll body 3 heads tall, holly red felt coat with cream frost trim, a brass belt buckle shaped like a gear, big cloud-shaped cream beard swooping over his chest, round rosy cheeks, tiny round spectacles, pencil tucked behind his ear, holding a wooden clipboard checklist. Proud, warm, workshop-foreman energy, friendly confident stance, three-quarter front view, centered, isolated on a plain cream background, strong readable silhouette.
```

### 3. Workshop elf \[1:1, plain background\]

```
Full-body original workshop elf, peg-doll proportions 2.5 heads tall, rounded body in pine green with a cream frost collar, oversized floppy holly red felt hat ending in a small gold jingle bell, small pointed ears, rosy cheek dots, simple oval eyes, little brass goggles pushed up on the hat, mitten hands gripping a wooden mallet, tool belt with a ribbon spool and screwdriver. Cheerful, eager, mid-step pose, three-quarter front view, centered, isolated on a plain cream background. Simple enough to recolor for elf variants.
```

### 4. Basic toy workbench \[1:1, plain background\]

```
Game sprite of a humble starter toy-making workbench, chunky gingerbread brown wooden tabletop with soft carved edges and short sturdy legs, a small hand-crank vise, a wooden mallet, a half-built wooden toy train, a few loose red and green blocks, one brass gear, and a tiny oil lantern casting warm gold light. Tidy and simple. Three-quarter top-down view at a 30 degree tilt, centered, fits a square tile, isolated on a plain cream background, readable at 128 px.
```

### 5. Presents and resource icons \[1:1 sheet\]

```
Game icon sheet, a 3 by 3 grid of separate icons evenly spaced on a plain cream background, each centered in its own square, straight-on front view, bold distinct silhouettes: small red present with gold ribbon; medium green present with cream ribbon; large deluxe gold present with red bow and a sparkle; stack of wooden planks; coil of red ribbon; pile of brass gears; glowing snowflake crystal; gold coin stamped with a star; steaming mug of cocoa. Each icon uses at most three palette colors plus outline and is recognizable by silhouette alone at 48 px. No text or numbers.
```

### 6. Overengineered automated station \[1:1, plain background\]

```
Game sprite of an absurdly overengineered automated toy factory station, same 30 degree three-quarter top-down view and same base footprint as a simple wooden workbench, but towering upward: whirring brass gears, candy-stripe pipes, a wooden conveyor belt feeding a stamping press with chomping wooden jaws, a robot arm made of wooden spoons tying ribbon bows, bellows puffing sugar-snow steam, a little chimney blowing peppermint-swirl smoke, a cuckoo-clock bird popping out to ring a bell, three brass dials and one giant red lever, finished wrapped presents dropping by tiny parachute into a basket. Comically ridiculous yet cozy and handmade, only wood, felt and brass, no chrome or sci-fi. Clearly bigger and busier than the basic workbench but still reads at 128 px. Centered, isolated on a plain cream background.
```

## Consistency workflow

1. Generate the elf first, then Santa, then the basic workbench. Pick the best of each as the style anchors.
2. Feed those anchors back as reference or style images for every later asset, where the tool supports it.
3. Keep the seed fixed per asset family and change only the asset prompt.
4. Generate the overengineered station using the basic workbench as reference so the footprint and angle match.
5. Check every sprite at 64 px on a dark and a light background before approving it.
