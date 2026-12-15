# 🐢 Day 2: 2 Turtle Prompts

**Theme:** Prompt Engineering & System Instructions  
**Date:** Tuesday, December 15, 2026  
**Tool Tested:** Claude ([claude.ai](https://claude.ai) free tier available; tested on a paid personal plan)

---

## The Takeaway

When you give an AI a broad, unstructured question, it rushes to be helpful by guessing missing numbers and padding the answer. Slowing the model down with a structured framework (**CRAFT-e**) and a single source file eliminates hallucinations and locks the output into a scannable format.

---

## Before vs. After Scorecard

| Metric | Prompt 1 (Broad Zero-Shot) | Prompt 2 (CRAFT-e + Ops Brief) |
| :--- | :--- | :--- |
| **Population Assumed** | ~2 billion kids (invented) | 1,000 tracked kids (from brief) |
| **Coal & Gift Budget** | ~\$45 Billion (estimated) | **\$18,300** (\$800 coal + \$17,500 gifts) |
| **Sleigh & Rudolph** | Invented \$500 for carrots & protein bars | Confirmed 4 tins in stock; flagged missing harness quote |
| **Length & Format** | Long multi-section breakdown | 4 crisp bullets, under 75 words |

---

## Prompt 1: Broad Zero-Shot (No Constraints, No File)

```text
I'm planning Santa's Christmas Eve logistics budget. What's the split on Naughty vs. Nice kids, what's the going price of coal, and how should we budget for presents, sleigh Turtle Wax, and Rudolph's prep? Note: repeat offenders don't get anything.
```

**What Happened:**  
With zero guardrails or source data, Claude searched the web for thermal coal futures (\$150/ton), assumed a global population of 2 billion kids, and built a **\$45 Billion** logistics budget (including \$3.5M for coal, \$100 for Turtle Wax, and \$500 for Rudolph's carrots and a lichen protein bar).

---

## Prompt 2: The CRAFT-e Framework + Source File

To fix the guessing, I used **CRAFT-e** paired with a 1-page operations brief ([`north_pole_ops_2026.txt`](./north_pole_ops_2026.txt)):

| Letter | Element | What It Does |
| :--- | :--- | :--- |
| **C** | **Context** | Sets the scene and restricts the model strictly to the attached brief. |
| **R** | **Role** | Assigns a clear persona (North Pole Chief Logistics Elf). |
| **A** | **Actions** | Lists the exact calculations, policies (\$0 for repeat offenders), and missing-data rules. |
| **F** | **Format** | Sets hard guardrails (plain text only, max 75 words, no intro/outro chatter). |
| **T** | **Template** | Defines the exact 4-line output layout. |
| **E** | **Example** | Provides one filled-in sample (1-shot) so the model mirrors the exact style. |

### The Prompt

```text
[CONTEXT]
It is Dec 15 at the North Pole. You are working strictly from the attached Ops Brief (north_pole_ops_2026.txt) to prepare a quick status card for Santa's morning standup.

[ROLE]
Act as the North Pole Chief Logistics Elf.

[ACTIONS]
1. Summarize the Naughty vs. Nice split, coal budget, and gift budget using ONLY the attached Ops Brief.
2. Apply the rule that repeat offenders get $0 (no gifts, no coal).
3. List sleigh (Turtle Wax) and Rudolph readiness items, and flag any missing data instead of guessing.

[FORMAT]
Plain text only. Maximum 75 words. No intro or outro chatter.

[TEMPLATE]
- Population Split: [Nice %] Nice / [Naughty %] Naughty / [Repeat %] Repeat ($0)
- Coal & Gift Budget: $[Coal] coal | $[Gifts] presents
- Sleigh & Rudolph: [Status + missing info]
- Blocker: [Anything unconfirmed]

[EXAMPLE]
- Population Split: 80% Nice / 15% Naughty / 5% Repeat ($0)
- Coal & Gift Budget: $300 coal | $4,000 presents
- Sleigh & Rudolph: Runners waxed (2 tins); Rudolph harness check pending.
- Blocker: Missing final elf overtime count.
```

<details>
<summary>📄 View the attached source file (north_pole_ops_2026.txt)</summary>

```text
NORTH POLE OPERATIONS BRIEF - DEC 15, 2026
Prepared for: Santa's Morning Standup
Prepared by: North Pole Logistics & Workshop Ops

1. POPULATION & LIST BREAKDOWN
- Total tracked kids: 1,000
- Nice List: 70% (eligible for standard gift allocation)
- First-Time Naughty List: 20% (eligible for coal allocation only)
- Repeat Offenders: 10%
- Policy Note: Repeat Offenders receive nothing ($0 gifts, $0 coal).

2. GIFT & COAL UNIT COSTS
- Standard Gift Allocation: $25 per Nice kid
- Coal Allocation: $4 per lump (1 lump per First-Time Naughty kid)

3. SLEIGH MAINTENANCE (TURTLE WAX)
- Sleigh inspection complete: 4 runners require 1 tin of Turtle Wax each before Dec 24.
- Unit cost: $12 per tin.
- Inventory status: All 4 tins are already in stock in the workshop supply closet (no additional purchase required).

4. REINDEER & RUDOLPH READINESS
- Rudolph nose brightness: Passed final calibration inspection.
- Rudolph flight harness: Strap is frayed and must be replaced before test flights.
- Replacement quote status: Pending vendor quote (no price confirmed yet).
```

</details>

**What Happened:**  
Claude stayed under 75 words, calculated the exact **\$18,300** total (\$800 coal and \$17,500 presents), confirmed the 4 Turtle Wax tins were already in stock, and flagged Rudolph's missing harness quote as a blocker instead of inventing a price.

---

## Screenshots

| Prompt 1 (Zero-Shot) | Prompt 2 (CRAFT-e + Ops Brief) |
| :--- | :--- |
| ![Zero-Shot Output](./1000023612.png) | ![CRAFT-e Output](./1000023614.png) |

---

## Try It Yourself

1. Open any free AI chat (Claude, ChatGPT, Gemini, or Grok).
2. Run **Prompt 1** in a fresh chat to see how the model fills in missing details.
3. Open a second fresh chat, paste **Prompt 2** alongside the text from `north_pole_ops_2026.txt`, and compare the outputs.

---

© 2026 [John Zak]. All rights reserved.
