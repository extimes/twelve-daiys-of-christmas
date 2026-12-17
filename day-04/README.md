# 📡 Day 4: 4 Calling APIs (Live Weather + Papa Elf's QC Checklist)

**Theme:** AI Tool Calling and System Integration  
**Date:** Thursday, December 17, 2026  
**Tools:** Google Colab, LangGraph, Gemini and Open-Meteo

---

## The Takeaway

Santa asked for the temperature and wind speed in four cities. The elves retrieved all eight readings. By the time the report reached Papa Elf, every wind speed had disappeared.

**Papa Elf approved it on the first pass.**

On [Day 3](../day-03/README.md), we gave Santa an AI quality reviewer. Today, we give a fourth elf access to live weather data. See if you can spot where the reviewer lost sight of the evidence.

---

## Option A: Explore the Experiment

**Time:** 3–5 minutes  
**Technical experience required:** None  
**Cost:** $0

### Meet the Flight Weather Elf

Santa has a test flight coming up. Yesterday's team can prepare the cargo manifest and report on Rudolph's harness. Who's going to check the weather?

The new Flight Weather Elf can ask the notebook to look up current conditions. The notebook makes four requests to one weather service, [Open-Meteo](https://open-meteo.com/), and gives the results to the elf to summarize.

That's **tool calling**. The application defines which actions the AI can request and executes those requests on its behalf.

### How They Work Together

| Elf | Business function | What Papa Elf receives |
| :--- | :--- | :--- |
| 🎁 Toy Loader | Fulfillment | Cargo manifest and weight balance update |
| 🦌 Reindeer Prep | Fleet maintenance | Equipment status and outstanding harness quote |
| 🌦️ Flight Weather | Operations planning | Two-sentence weather summary |

🎅 **Papa Elf** reviews the three reports against Santa's checklist and can approve them or request a correction.

```mermaid
flowchart LR
    A[Open-Meteo] -->|Four city readings| B[Flight Weather Elf]
    B -->|Summary only| C[Papa Elf]
    D[Toy Loader Elf] -->|Cargo report| C
    E[Reindeer Prep Elf] -->|Readiness report| C
    C --> F{Review}
    F --> G[Approve reports]
    F --> H[Request a correction]
```

### Watch the Agents Work

Santa's checklist requires **a temperature and wind speed for each city**. Here's what the weather service returned in the saved run.

| Flight hub | Temperature | Wind speed |
| :--- | ---: | ---: |
| Fairbanks | -17.6°C | 2.9 km/h |
| New York | 1.4°C | 21.3 km/h |
| London | 6.7°C | 8.6 km/h |
| Tokyo | 4.9°C | 5.7 km/h |

Here's the entire weather report Papa Elf received.

> Fairbanks is freezing at -17.6 degrees Celsius with light winds, while New York, London, and Tokyo range from 1.4 to 6.7 degrees Celsius with moderate breezes. All four hubs currently offer stable atmospheric conditions for safe sleigh navigation.

**If you had only that summary, could you tell that New York's wind speed was nearly four times Tokyo's?**

<details>
<summary><strong>📋 View the actual AI-generated execution output</strong></summary>

```text
🎁 [Agent 1: Toy Loader Elf] Packing the sleigh (Pass #1)...
Nice gifts and first-time naughty coal are fully secured for the four-city global test route, maintaining strict weight balance. Repeat offender cargo incurred zero dollars in fees, so the sleigh is cleared for takeoff.

🦌 [Agent 2: Reindeer Prep Elf] Checking sleigh & team...
All four sleigh runners are waxed and ready, while the full nine reindeer team awaits departure. A replacement quote for Rudolph's frayed harness is still pending.

🌦️ [Agent 3: Flight Weather Elf] Calling 4 live weather APIs...
   📡 API Result -> Fairbanks: -17.6°C, wind 2.9 km/h
   📡 API Result -> New York: 1.4°C, wind 21.3 km/h
   📡 API Result -> London: 6.7°C, wind 8.6 km/h
   📡 API Result -> Tokyo: 4.9°C, wind 5.7 km/h
Summary: Fairbanks is freezing at -17.6 degrees Celsius with light winds, while New York, London, and Tokyo range from 1.4 to 6.7 degrees Celsius with moderate breezes. All four hubs currently offer stable atmospheric conditions for safe sleigh navigation.

🎅 [Agent 4: Papa Elf (QC)] Inspecting Cargo, Reindeer, and Live Weather...
Papa Elf Verdict: APPROVED

✅ PAPA ELF APPROVED PRE-FLIGHT CHECKLIST:
Cargo:   Nice gifts and first-time naughty coal are fully secured for the four-city global test route, maintaining strict weight balance. Repeat offender cargo incurred zero dollars in fees, so the sleigh is cleared for takeoff.
Team:    All four sleigh runners are waxed and ready, while the full nine reindeer team awaits departure. A replacement quote for Rudolph's frayed harness is still pending.
Weather: Fairbanks is freezing at -17.6 degrees Celsius with light winds, while New York, London, and Tokyo range from 1.4 to 6.7 degrees Celsius with moderate breezes. All four hubs currently offer stable atmospheric conditions for safe sleigh navigation.
```

</details>

---

## What This Means for Your Business

Imagine a service desk reporting that response times across four regions ranged from 15 minutes to six hours. Your largest customer has a two-hour service commitment. Can you tell whether their region met it?

An agent could retrieve the records, calculate the range and write an accurate summary. You'd still need the regional breakdown to answer the customer's question.

### What Santa Still Needs to Worry About

Papa Elf approved the pre-flight checklist on the first pass.

**Would you have?**

* **Authority.** The Toy Loader Elf cleared the sleigh for takeoff. Who gave him that authority?
* **Compliance.** The Reindeer Prep Elf confirmed the runners were waxed. Did anyone verify that Turtle Wax was used?
* **Risk.** The replacement quote for Rudolph's frayed harness is still pending. Who checked whether the harness was fit for use?
* **Data integrity.** The Flight Weather Elf retrieved eight measurements. Why did every wind speed disappear from the summary?
* **Decision-making.** The Weather Elf declared conditions safe. What criteria supported that conclusion?

Papa Elf could see the omissions, but he received only the summary. He couldn't compare the reported figures with the source readings.

The workflow finished with a green status and five unanswered questions.

Sound familiar?

---

## Option B: Run the Experiment Yourself

**Time:** 10–20 minutes  
**Technical experience required:** No programming experience expected  
**Cost:** $0 if your Google project has eligible free-tier access and available quota

<details>
<summary><strong>🚀 Expand the beginner-friendly, hands-on walkthrough</strong></summary>

### What You'll Need

A Google account, a web browser and a Gemini API key. The weather lookup requires no additional key.

### Step 1: Get Your Gemini API Key

If you completed Day 3, reuse your existing key. Otherwise, sign in to [Google AI Studio](https://aistudio.google.com/), select **Get API key** and create a key in an eligible project. Keep it private.

### Step 2: Open the Experiment

[![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/extimes/twelve-daiys-of-christmas/blob/main/day-04/day_04.ipynb)

### Step 3: Connect Gemini to the Experiment

Open **Secrets** (🔑) in the left sidebar. Find or add `GOOGLE_API_KEY`, enter your key if needed and enable **Notebook access** for Day 4.

### Step 4: Run the Experiment

Click ▶ beside each code cell in Steps 1–5, waiting for each to finish. If Colab asks you to restart after Step 1, restart the session and continue with Step 2. Steps 3 and 4 may finish without displaying anything.

### Step 5: Observe the Results

In Step 5, compare the four `API Result` lines with the `Summary`. Then read the last `Papa Elf Verdict`. Which details survived? Would you have made the same decision?

**Watch the verdict line.** The current notebook always prints an approval heading at the end, even if the last verdict requested a revision.

### Bonus Challenge

Write a two-sentence report that preserves all eight readings. What would you put in a table if you were briefing Santa?

### Troubleshooting

* **Missing key?** Check the spelling of `GOOGLE_API_KEY` and this notebook's access toggle.
* **Quota or model error?** Check the project's available quota and model access in Google AI Studio.
* **Repeated corrections?** Click ■ to stop the cell. The retry counter advances only when the Toy Loader runs.

</details>

---

## Under the Hood: Technical Architecture

<details>
<summary><strong>⚙️ Expand the technical implementation details</strong></summary>

### Technology Stack

LangGraph coordinates four roles powered by Gemini (`gemini-3.5-flash-lite`). Only the weather role has the `get_live_weather` tool. Gemini proposes calls using the supplied cities and coordinates. Python sends the requests and extracts temperature and wind speed from each Open-Meteo response.

### Shared State

The notebook prints the readings and returns them to Gemini. Only the generated summary enters `SleighState` as `weather_report`. Papa Elf receives that summary alongside `toy_manifest` and `reindeer_status`.

### Conditional Routing

The initial sequence is Toy Loader → Reindeer Prep → Flight Weather → Papa Elf. A revision resumes at the selected elf and repeats the remaining steps. For example, a reindeer revision also triggers fresh weather requests.

### Production Considerations

Keep the source readings with their locations, units and timestamps. Check for all four cities and both measurements in code. Generate the table directly from those records and give the reviewer access to it. Define who can authorize action when a required check fails or evidence is missing.

</details>

---

## Today's Executive Takeaway

Connecting AI to enterprise systems gives it access to current information. Connecting agents to one another lets them coordinate work.

Neither guarantees that the resulting decisions are correct, authorized, or supported by sufficient evidence.

**If your AI agents were reporting green across the board, how would you know whether they were right?**

[← Day 3: 3 French Agents](../day-03/README.md) | [Return to the Twelve dAIys of Christmas](../README.md)

© 2026 John Zak. All rights reserved.

