# 🐦 Day 3: 3 French Agents (The 3-Elf Sleigh Swarm)

**The Twelve dAIys of Christmas | Day 3 of 12**

**Theme:** Multi-Agent Workflows and Automated Quality Control  
**Date:** Wednesday, December 16, 2026  
**Tools:** Google Colab, LangGraph and Gemini

---

## The Takeaway

Papa Elf rejected the Reindeer Prep Elf's work twice before approving it.

Nobody asked him to revise it. Nobody forwarded an email. Nobody scheduled a follow-up meeting.

The AI agents handled the review, feedback, and revisions themselves.

On [Day 1](../day-01/README.md), we explored how to evaluate AI-generated work.

On [Day 2](../day-02/README.md), we explored how to improve that work through better instructions and business context.

In both experiments, you were responsible for quality control.

Today, we're going to delegate some of that responsibility to another AI agent.

**What happens when AI begins managing the work of other AI agents?**

---

## Option A: Explore the Experiment

**Time:** 3–5 minutes  
**Technical experience required:** None  
**Cost:** $0

You don't need to install anything, create an account, or write code to understand today's experiment.

### Meet the Three French Agents

Santa has assigned Christmas Eve preparations to three specialized elves:

| Agent | Responsibility |
| :--- | :--- |
| 🎁 **Toy Loader Elf** | Prepares the cargo manifest and ensures the sleigh's load is balanced. |
| 🦌 **Reindeer Prep Elf** | Reports on sleigh maintenance and reindeer readiness. |
| 🎅 **Papa Elf** | Reviews both reports against Santa's requirements and requests corrections when necessary. |

### What Makes an AI Agent?

Here's something interesting about our three elves.

They're all powered by the same underlying Gemini model.

What makes them different?

* The responsibilities they've been assigned.
* The instructions they've been given.
* The information available to them.
* The actions they're permitted to take.
* Their position within the workflow.

Think back to Day 2 and the CRAFT-e framework.

We're now using many of those same principles to define specialized roles within a coordinated business process.

In this experiment, an AI agent combines a language model with instructions, access to shared information, and a defined responsibility within a workflow.

LangGraph coordinates when each agent performs its work and what happens next.

**One AI model. Three specialized agents. One coordinated workflow.**

Each elf uses a shared digital clipboard to record its work, read relevant information, and receive feedback.

### How They Work Together

![3 French Agents Sleigh Swarm Architecture](./day-03-french-agents-diagram.png)

The process is straightforward:

1. The Toy Loader Elf prepares the cargo manifest.
2. The Reindeer Prep Elf reports on flight readiness.
3. Papa Elf reviews both reports.
4. If something is missing or incorrect, Papa Elf sends the work back to the responsible elf.
5. The elf revises its work and submits it for another review.

The workflow includes a revision limit intended to prevent the agents from continuing indefinitely.

This is an example of an **agentic workflow**: AI agents performing specialized tasks, exchanging information, and responding to feedback within a defined process.

### Watch the Agents Work

In an actual execution of this experiment, Papa Elf rejected the Reindeer Prep Elf's work twice before approving the final report.

| Review | What Happened |
| :--- | :--- |
| First | Papa Elf identified that the report did not explicitly account for all nine reindeer. |
| Second | Papa Elf flagged the outstanding harness quote. |
| Third | Papa Elf approved the revised report. |

No human had to intervene between these reviews.

<details>
<summary><strong>📋 View the actual AI-generated execution output</strong></summary>

<br>

```text
🎁 [Agent 1: Toy Loader Elf] Packing the sleigh (Pass #1)...
Nice gifts and First-Time Naughty coal are secured, while repeat offenders cost zero dollars for hauling. The starboard weight balance is locked, so the sleigh is cleared for Christmas Eve departure.

🦌 [Agent 2: Reindeer Prep Elf] Checking sleigh & team (Pass #1)...
Turtle Wax has been successfully applied to all four sleigh runners for optimal glide. Rudolph and the flight team are otherwise ready, though we are still awaiting the vendor quote for his frayed harness replacement.

🎅 [Agent 3: Papa Elf (QC)] Inspecting cargo and reindeer readiness...
Papa Elf Verdict: REVISE_REINDEER: Sleigh has eight reindeer plus Rudolph

🦌 [Agent 2: Reindeer Prep Elf] Checking sleigh & team (Pass #1)...
All four sleigh runners have been Turtle Waxed to perfection for maximum glide. Rudolph and the other eight reindeer are prepped for flight, though we are still awaiting the replacement quote for the frayed harness.

🎅 [Agent 3: Papa Elf (QC)] Inspecting cargo and reindeer readiness...
Papa Elf Verdict: REVISE_REINDEER: awaiting harness quote

🦌 [Agent 2: Reindeer Prep Elf] Checking sleigh & team (Pass #1)...
All four sleigh runners are fully buffed with Turtle Wax for maximum velocity. We are awaiting the final price quote to replace Rudolph's frayed harness before the team launches.

🎅 [Agent 3: Papa Elf (QC)] Inspecting cargo and reindeer readiness...
Papa Elf Verdict: APPROVED

✅ PAPA ELF APPROVED LAUNCH MANIFEST:
Cargo: Nice gifts and First-Time Naughty coal are secured, while repeat offenders cost zero dollars for hauling. The starboard weight balance is locked, so the sleigh is cleared for Christmas Eve departure.
Team:  All four sleigh runners are fully buffed with Turtle Wax for maximum velocity. We are awaiting the final price quote to replace Rudolph's frayed harness before the team launches.
```

</details>

---

## What This Means for Your Business

The North Pole is fictional, but the operating model is applicable to real businesses.

| North Pole | Business Equivalent |
| :--- | :--- |
| Toy Loader Elf | Proposal development or operational delivery |
| Reindeer Prep Elf | Financial estimation or operational readiness |
| Papa Elf | Quality assurance or compliance review |
| Shared clipboard | Shared business information |
| Revision loop | Automated correction and rework |
| Revision limit | Cost and execution guardrail |
| Santa | Accountable business owner |

Imagine applying this approach to:

- **Customer service:** Drafting responses, reviewing them against policies, and correcting deficiencies before sending.
- **Procurement:** Evaluating supplier proposals against established requirements.
- **Financial reporting:** Reviewing reports for missing information and inconsistencies.
- **Software delivery:** Reviewing requirements, code, and test results against defined acceptance criteria.
- **Regulatory compliance:** Checking documentation against established controls.

Instead of simply automating individual tasks, we can begin to automate the interactions between them.

**Agentic AI is as much about operating model design as it is about technology.**

### What Santa Still Needs to Worry About

Let's take a closer look at what happened during those three quality reviews.

| Review | Observation | Decision |
| :--- | :--- | :--- |
| First | The report didn't explicitly account for all nine reindeer. | Rejected |
| Second | All nine reindeer were accounted for, but Papa Elf flagged the pending harness quote. | Rejected |
| Third | The harness quote was still pending, and the explicit confirmation of all nine reindeer had disappeared. | Approved |

Wait a minute.

Didn't we fix the reindeer problem in the second revision?

And wasn't the harness quote already identified as outstanding in the first report?

Papa Elf's application of the quality criteria changed between reviews.

We've also encountered something familiar to anyone who has worked in software delivery.

**A regression.**

A requirement that was satisfied in an earlier version was no longer satisfied in a subsequent version.

Now consider four questions:

* **Consistency:** Will Papa Elf apply the same acceptance criteria every time?
* **Regression:** Will a correction preserve previously satisfied requirements?
* **Authority:** Does a passing quality review authorize Santa to launch?
* **Accountability:** Who is responsible if the approved report is wrong?

There's another subtle distinction here.

The Reindeer Prep Elf was instructed to identify the outstanding harness quote without inventing a price. It did exactly that in its first report.

An unresolved business issue can be accurately represented in a perfectly acceptable status report.

Organizations need to distinguish between the quality of the information, the status of the work, and the authority to proceed.

**Automating governance without designing governance can simply make bad decisions happen faster.**

---

## Option B: Run the Experiment Yourself

Ready to go beyond reading about AI agents and actually run some?

<details>
<summary><strong>🚀 Expand the beginner-friendly, hands-on walkthrough</strong></summary>

<br>

**Estimated time:** 10–20 minutes  
**Technical experience required:** No programming experience expected  
**Cost:** $0, subject to Google free-tier eligibility and usage limits

### What You'll Need

- A Google account.
- A web browser.
- A Gemini API key.

You do not need to install software on your computer.

### Step 1: Get Your Gemini API Key

An API key is like a password that allows one application to communicate with another service. In this experiment, it allows our elves to communicate with Google's Gemini AI.

1. Visit [Google AI Studio](https://aistudio.google.com/).
2. Sign in with your Google account.
3. Select **Get API key**.
4. Create an API key using an eligible free-tier project.
5. Copy the generated key.

> **Important:** Treat your API key like a password. Never share it publicly, include it in screenshots, or commit it to GitHub.

### Step 2: Open the Experiment

Google Colab is a browser-based environment that allows you to run Python code without installing anything on your computer.

All the code for today's experiment has already been written for you.

Click the button below to open it:

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/extimes/twelve-daiys-of-christmas/blob/main/day-03/day_03.ipynb)

### Step 3: Connect Gemini to the Experiment

In Google Colab:

1. Locate the key-shaped **Secrets** icon in the left sidebar.
2. Select **Add new secret**.
3. Enter the following name exactly as shown:

   ```text
   GOOGLE_API_KEY
   ```

4. Paste your Gemini API key into the **Value** field.
5. Enable **Notebook access** for the secret.

This allows the experiment to access your API key without exposing it directly in the code.

### Step 4: Run the Experiment

The notebook is divided into five steps.

Each section of executable code has a play button (▶) beside it.

1. Click the play button beside **Step 1** to install the required software within Google's temporary environment.
2. If prompted to restart the session, select **Restart session**.
3. Run **Steps 2 through 5** in order.
4. Watch the elves perform their assigned tasks and Papa Elf review their work.

You don't need to understand or modify the code to run the experiment.

### Step 5: Observe the Results

As the experiment runs, look for:

- Each elf completing its assigned task.
- Papa Elf reviewing the results.
- Feedback being sent to an elf when a problem is identified.
- Revised work being submitted for another review.
- The final approval decision.

Your results may differ from the example above. Generative AI does not always produce identical responses, even when given the same instructions.

### Bonus Challenge

Run the experiment more than once and compare the results.

Ask yourself:

- Did Papa Elf identify the same problems?
- Did the agents require the same number of revisions?
- Would you trust the final result without a human review?
- Which parts of this workflow would benefit from fixed, non-AI validation rules?

These are the same questions organizations should be asking when evaluating agentic AI solutions.

### Troubleshooting

| Problem | What to Check |
| :--- | :--- |
| Colab asks you to sign in | Sign in with your Google account. |
| API key error | Confirm the secret is named `GOOGLE_API_KEY` and Notebook access is enabled. |
| Package installation error | Restart the session if prompted and retry Step 1. |
| Usage limit or quota error | Check your Gemini API free-tier eligibility and usage limits. |
| Model unavailable | Check whether the configured Gemini model is available to your API project. |
| Different results | This is normal. Compare the outputs and review decisions. |

</details>

---

## Under the Hood: Technical Architecture

<details>
<summary><strong>⚙️ Expand the technical implementation details</strong></summary>

<br>

### Technology Stack

| Technology | Purpose |
| :--- | :--- |
| [LangGraph](https://github.com/langchain-ai/langgraph) | Coordinates agents, workflow transitions, and feedback loops. |
| [Gemini](https://aistudio.google.com/) | Provides the language model used by the agents. |
| [Google Colab](https://colab.research.google.com/) | Provides a browser-based Python execution environment. |
| Python | Defines the agents, shared state, and workflow logic. |

**Configured model:** `gemini-3.5-flash-lite`

### Shared State

The agents communicate through a shared state object called `SleighState`.

Think of this as a digital clipboard that travels through the workflow. Each agent reads the information it needs and updates the information for which it is responsible.

| Agent | Role | Reads from `SleighState` | Writes to `SleighState` |
| :--- | :--- | :--- | :--- |
| **Toy Loader Elf** | Packs Nice gifts, coal, and $0 repeat offenders; locks weight balance | `topic`, `papa_feedback` | `toy_manifest`, `revisions` |
| **Reindeer Prep Elf** | Logs 4 Turtle Waxed runners and Rudolph's pending harness quote | `topic`, `papa_feedback` | `reindeer_status` |
| **Papa Elf (QC)** | Audits both updates for accuracy, zero guessing, and format rules | `toy_manifest`, `reindeer_status` | `approved`, `papa_feedback` |

### Conditional Routing

Papa Elf's review determines where the workflow goes next.

| Verdict | Intended Workflow Action |
| :--- | :--- |
| `REVISE_TOYS` | Return the work to the Toy Loader Elf. |
| `REVISE_REINDEER` | Return the work to the Reindeer Prep Elf. |
| `APPROVED` | Complete the workflow. |

The design includes a three-pass revision limit to prevent indefinite execution.

### Production Considerations

This experiment demonstrates the concept of multi-agent orchestration. It is not a production-ready implementation.

A production implementation would also need:

- Deterministic validation of critical business rules.
- Reliable revision and execution counters.
- Explicit failure and escalation paths.
- Regression checks following revisions.
- Audit trails and execution monitoring.
- Cost and resource consumption limits.
- Separation of quality approval from business authorization.
- Security and data protection controls.

These are opportunities to extend the experiment beyond today's demonstration.

</details>

---

## Today's Executive Takeaway

We've delegated work to AI.

We've delegated quality review to AI.

We've even delegated the coordination of corrective action to AI.

Before scaling that capability, consider three questions:

1. **Which activities can we delegate?**
2. **Which controls must we independently enforce?**
3. **Which decisions require human accountability?**

The ability to automate a process creates an opportunity to reconsider how that process should operate.

**If you were designing your operating model today, knowing that AI agents could perform, review, and revise work, what would you design differently?**

---

## 🔜 Up Next: Day 4

Our elves can now perform work, exchange information, review deliverables, and request corrections.

There's still a significant limitation.

They depend on the information we've provided to them.

What happens when we give an AI agent the ability to retrieve current information directly from an external system?

Tomorrow, Santa hires a Flight Weather Elf.

[📡 Continue to Day 4: 4 Calling APIs →](../day-04/README.md)

© 2026 John Zak. All rights reserved.

---

🎄 **The Twelve dAIys of Christmas**  
Day 3 of 12 | Learning AI, one festive experiment at a time.

[Return to the Twelve dAIys of Christmas](../README.md)

© 2026 John Zak. All rights reserved.
