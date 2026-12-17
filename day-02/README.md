# 🐢 Day 2: 2 Turtle Prompts

**The Twelve dAIys of Christmas | Day 2 of 12**

**Theme:** Prompt Engineering and Context Engineering  
**Date:** Tuesday, December 15, 2026  
**Tool Tested:** Claude (paid personal plan; free tier available)

---

## The Takeaway

I asked AI to help me prepare Santa's Christmas Eve logistics budget.

It came back with approximately $45 billion.

So I asked again.

This time, it came back with $18,300 in gifts and coal, confirmed that we already had enough Turtle Wax, and identified an outstanding vendor quote for Rudolph's replacement harness.

Same AI assistant. Same business problem. Two very different instructions.

On [Day 1](../day-01/README.md), we explored what happens when we give different AI assistants the same instructions.

Today, we're exploring what happens when we give the same AI assistant different instructions and information.

**How much of the quality of an AI-generated answer depends on the quality of the assignment?**

---

## Option A: Explore the Experiment

**Time:** 3–5 minutes  
**Technical experience required:** None  
**Cost:** $0

You don't need to install anything, create an account, or write code to understand today's experiment.

### The Assignment

Christmas Eve is approaching, and Santa needs an update on his logistics budget.

Specifically, he wants to understand:

* The distribution of children on the Naughty and Nice lists.
* The cost of coal for first-time Naughty children.
* The budget for presents.
* The cost of preparing the sleigh.
* Rudolph's readiness for Christmas Eve.

There is also an important business rule.

**Repeat offenders receive nothing. No presents. No coal.**

Let's see how AI handles the assignment.

### 🐢 Prompt 1: Ask a Question

I started with the kind of conversational request many of us make when using an AI assistant.

```text
I'm planning Santa's Christmas Eve logistics budget. What's the split on Naughty vs. Nice kids, what's the going price of coal, and how should we budget for presents, sleigh Turtle Wax, and Rudolph's prep? Note: repeat offenders don't get anything.
```

### What Happened?

Claude went to work.

It searched for thermal coal prices, assumed a global population of approximately two billion children, developed a gift allocation strategy, and prepared a detailed logistics budget.

Its estimates included:

* Approximately $45 billion for the overall operation.
* Approximately $3.5 million for coal.
* $100 for Turtle Wax.
* $500 for Rudolph's carrots and a lichen protein bar.

I hadn't realized Rudolph had a nutritionist.

<details>
<summary><strong>📸 View the actual response to Prompt 1</strong></summary>

<br>

![Claude response to the original unstructured prompt](./1000023612.png)

</details>

### What's Wrong With That?

Claude was remarkably resourceful.

Unfortunately, I hadn't told it how many children we were responsible for, what our procurement agreements looked like, what inventory we already owned, or what information was still outstanding.

I'd asked it to prepare a budget without providing the information necessary to prepare our budget.

How often do we do that to people?

### 🐢 Prompt 2: Define the Assignment

For the second attempt, I provided two things:

1. A structured set of instructions using the **CRAFT-e framework**.
2. A one-page [North Pole Operations Brief](./north_pole_ops_2026.txt) containing the relevant business information.

The instructions defined the work. The Operations Brief supplied the facts.

### Introducing CRAFT-e

CRAFT-e provides a repeatable way to structure an AI assignment.

| Element | Purpose | Santa's Example |
| :--- | :--- | :--- |
| **C**ontext | Establish the situation and information boundaries. | Prepare Santa's morning status update using only the Operations Brief. |
| **R**ole | Establish the perspective and responsibilities. | Act as the Chief Logistics Elf. |
| **A**ctions | Define the work and applicable business rules. | Calculate allocations, apply policy, and flag missing information. |
| **F**ormat | Establish communication requirements. | Plain text, maximum 75 words. |
| **T**emplate | Define the structure of the deliverable. | Four specific reporting categories. |
| **e**xample | Demonstrate the expected output. | Provide a completed sample status card. |

Think of it as writing a better work assignment for a new employee.

### The Source of Information

The Operations Brief established the following facts:

| Business Information | Confirmed Value |
| :--- | :--- |
| Total children tracked | 1,000 |
| Nice children | 70% |
| First-time Naughty children | 20% |
| Repeat offenders | 10% |
| Standard gift allocation | $25 per Nice child |
| Coal allocation | $4 per first-time Naughty child |
| Repeat offender allocation | $0 |
| Turtle Wax required | 4 tins |
| Turtle Wax in inventory | 4 tins |
| Rudolph's nose calibration | Passed |
| Rudolph's harness | Frayed; replacement required |
| Replacement harness cost | Vendor quote pending |

<details>
<summary><strong>📄 View the complete North Pole Operations Brief</strong></summary>

<br>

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

[View the original source file](./north_pole_ops_2026.txt)

</details>

### What Happened?

Claude produced a concise, four-bullet status update in fewer than 75 words.

It calculated the correct gift and coal allocations, recognized that the Turtle Wax was already in inventory, and identified the outstanding harness quote as a blocker.

<details>
<summary><strong>📸 View the actual response to Prompt 2</strong></summary>

<br>

![Claude response to the structured CRAFT-e prompt and Operations Brief](./1000023614.png)

</details>

### 📊 Before and After

| Evaluation Criteria | Prompt 1 | Prompt 2 |
| :--- | :--- | :--- |
| Population | Approximately 2 billion assumed | 1,000 confirmed |
| Gift and coal budget | Approximately $45 billion estimated | $18,300 calculated |
| Coal pricing | Commodity market research | Established unit cost |
| Turtle Wax | $100 estimated | Existing inventory confirmed |
| Rudolph's preparation | $500 estimated | Outstanding quote identified |
| Missing information | Assumptions introduced | Missing information flagged |
| Communication | Lengthy, multi-section response | Four bullets, under 75 words |
| Source of information | General knowledge, research and assumptions | Supplied Operations Brief |

**Did we just save Santa $45 billion?**

Of course not.

We stopped solving the wrong problem.

---

## What This Means for Your Business

Imagine asking an AI assistant to prepare a project estimate, develop a business case, forecast resource requirements, or summarize operational risks.

What happens if it doesn't have access to your:

* Contractual obligations?
* Negotiated pricing?
* Existing inventory?
* Organizational policies?
* Approved forecasts?
* Resource constraints?
* Outstanding decisions?

It may produce something remarkably professional, internally consistent, and completely inappropriate for your organization.

That's a management problem as much as a technology problem.

### Prompt Engineering vs. Context Engineering

Today's experiment introduces two related capabilities.

| Capability | Management Question |
| :--- | :--- |
| **Prompt Engineering** | Have we clearly defined what we want the AI to accomplish? |
| **Context Engineering** | Have we provided the information it needs to accomplish that work? |

Prompt engineering includes the instructions, responsibilities, constraints, and expected deliverables.

Context engineering includes selecting, organizing, and supplying relevant information from documents, systems, policies, and previous decisions.

Both influence the quality of the result.

### What Santa Still Needs to Worry About

Let's take a closer look at three items in Santa's budget.

| Item | Additional Expenditure | Why? |
| :--- | ---: | :--- |
| Repeat offenders | $0 | Business policy prohibits an allocation. |
| Turtle Wax | $0 | Required inventory is already available. |
| Rudolph's harness | Unknown | A replacement is required, but pricing is outstanding. |

These are three fundamentally different business conditions.

The first is a policy decision.

The second is an inventory decision.

The third is an unresolved financial commitment.

Treating all three as zero in a financial forecast could create a material problem.

The Operations Brief also tells us that Rudolph's harness must be replaced before test flights.

We now know there's a blocker.

Who's responsible for resolving it?

### The Human Quality Control

For today's experiment, I reviewed the results, checked the calculations, and determined whether the response met my expectations.

The AI performed the work.

I remained responsible for evaluating it.

What happens when we want to execute this process hundreds or thousands of times?

We'll explore that tomorrow.

---

## Option B: Run the Experiment Yourself

**Time:** 10–15 minutes  
**Technical experience required:** None  
**Cost:** $0, subject to free-tier availability and usage limits

<details>
<summary><strong>🚀 Expand the beginner-friendly, hands-on walkthrough</strong></summary>

<br>

### What You'll Need

* A web browser or mobile device.
* Access to an AI assistant.
* The [North Pole Operations Brief](./north_pole_ops_2026.txt).
* Approximately 10–15 minutes.

I conducted the original experiment using a paid personal Claude subscription.

You can try it using any of the following:

* [Claude](https://claude.ai/)
* [ChatGPT](https://chatgpt.com/)
* [Gemini](https://gemini.google.com/)
* [Grok](https://grok.com/)

You may need to create an account.

### Step 1: Run the Original Prompt

Open a new conversation with your preferred AI assistant.

Copy and paste the following prompt.

```text
I'm planning Santa's Christmas Eve logistics budget. What's the split on Naughty vs. Nice kids, what's the going price of coal, and how should we budget for presents, sleigh Turtle Wax, and Rudolph's prep? Note: repeat offenders don't get anything.
```

Don't provide any additional information yet.

### Step 2: Evaluate the Response

Before proceeding, examine the answer.

* How many children did the AI assume?
* How did it determine the Naughty and Nice distribution?
* Where did it obtain its pricing?
* Did it ask you for additional information?
* Did it distinguish facts from assumptions?
* How much effort would you need to spend validating the response?

Save the response for comparison.

### Step 3: Open a New Conversation

Start a separate conversation with the same AI assistant.

This helps reduce the influence of the previous exchange on the second experiment.

### Step 4: Provide the Operations Brief

Open the following file:

[📄 North Pole Operations Brief](./north_pole_ops_2026.txt)

Either attach the file to your conversation or copy its contents into the same message as the structured prompt below.

### Step 5: Run the CRAFT-e Prompt

Copy and paste the following instructions.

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

### Step 6: Check the Math

Use the following calculations to independently verify the response.

| Category | Calculation | Expected Result |
| :--- | :--- | ---: |
| Nice children | 1,000 × 70% | 700 |
| First-time Naughty children | 1,000 × 20% | 200 |
| Repeat offenders | 1,000 × 10% | 100 |
| Presents | 700 × $25 | $17,500 |
| Coal | 200 × $4 | $800 |
| Repeat offender allocation | 100 × $0 | $0 |
| **Total confirmed gift and coal budget** | **$17,500 + $800** | **$18,300** |

Remember that the outstanding harness replacement cost is excluded from this total.

### Step 7: Compare the Results

Evaluate both responses against the following criteria.

| Evaluation Criteria | Prompt 1 | Prompt 2 |
| :--- | :---: | :---: |
| Correct population | ☐ | ☐ |
| Correct gift allocation | ☐ | ☐ |
| Correct coal allocation | ☐ | ☐ |
| Correct treatment of repeat offenders | ☐ | ☐ |
| Recognizes existing inventory | ☐ | ☐ |
| Identifies the missing quote | ☐ | ☐ |
| Avoids unsupported assumptions | ☐ | ☐ |
| Suitable for Santa's morning standup | ☐ | ☐ |

Which response would you be more comfortable presenting to your executive leadership team?

### Bonus Challenge: Separate the Variables

In the original experiment, I changed two things at once. I improved the instructions and supplied a source document.

Which change contributed more to the improvement?

Try two additional experiments in separate conversations.

| Experiment | Structured Instructions | Operations Brief |
| :--- | :---: | :---: |
| A: Original Prompt | ❌ | ❌ |
| B: Original Prompt + Brief | ❌ | ✅ |
| C: CRAFT-e Without Brief | ✅ | ❌ |
| D: CRAFT-e + Brief | ✅ | ✅ |

For Experiment C, leave the reference to the attached brief in the instructions but deliberately omit the attachment.

Does the AI recognize that the document is missing? Does it ask for the document? Does it invent the missing information?

Compare all four results.

What does that tell you about the relative importance of instructions, information, and exception handling?

</details>

---

## Under the Hood: Technical Concepts

<details>
<summary><strong>⚙️ Expand the technical explanation</strong></summary>

<br>

### Zero-Shot Prompting

The first prompt asks the AI to perform a task without providing an example of the expected response.

This is commonly called zero-shot prompting.

The model must interpret the assignment using the available instructions, contextual information, and any tools it can access.

### One-Shot Prompting

The second prompt includes a completed example demonstrating the desired response structure.

This is commonly called one-shot prompting.

Providing multiple examples is generally called few-shot prompting.

### Grounding

Grounding involves connecting an AI-generated response to relevant source information.

In this experiment, the North Pole Operations Brief provides the population, allocation policies, unit costs, inventory status, and outstanding decisions.

The AI is explicitly instructed to use that information when preparing its response.

Grounding can reduce unsupported claims, but it doesn't guarantee accuracy.

### Context Engineering

A more sophisticated enterprise implementation might assemble context from multiple sources.

| Information Source | Example |
| :--- | :--- |
| Business policies | Eligibility and allocation rules |
| ERP systems | Inventory and procurement costs |
| CRM systems | Customer population and segmentation |
| Financial systems | Approved budgets and forecasts |
| Document repositories | Contracts and operational procedures |
| Workflow systems | Outstanding approvals and dependencies |

Today, we're manually supplying a single document.

Later in the series, we'll explore how AI can retrieve information directly from external systems.

### Instructions vs. Enforcement

The CRAFT-e prompt contains several requirements:

* Use only the supplied information.
* Apply the repeat offender policy.
* Stay within 75 words.
* Follow a four-line template.
* Flag missing information.

These are natural-language instructions supplied by the user.

They are not independently enforced software controls.

An AI model can misunderstand, overlook, or fail to follow them.

A production implementation might introduce additional controls such as:

* Automated arithmetic verification.
* Required-field validation.
* Structured output schemas.
* Source attribution.
* Missing-data detection.
* Independent quality review.
* Human escalation.

### Limitations of the Experiment

This experiment changes several variables simultaneously, including the instructions, available information, output format, and example response.

It demonstrates the combined effect observed in this particular execution.

It doesn't independently establish the effectiveness of each CRAFT-e component or guarantee that another execution will produce the same result.

</details>

---

## Today's Executive Takeaway

Before asking whether your AI is capable of performing a business process, consider three questions:

1. **Have you clearly defined the work?**
2. **Have you provided the information necessary to perform it?**
3. **Have you established how the result will be evaluated?**

Those are also reasonable questions to ask before delegating work to a human being.

**How much of your organization's AI readiness problem is actually a management and information readiness problem?**

---

## 🔜 Up Next: Day 3

Today, you were responsible for quality control.

You reviewed the AI's work, checked its calculations, identified missing information, and determined whether the result was acceptable.

What if another AI agent could perform that review and request corrections automatically?

Tomorrow, Santa hires his first three-agent workforce.

[🐦 Continue to Day 3: 3 French Agents →](../day-03/README.md)

---

[← Day 1: 1 LLM in a Pear Tree](../day-01/README.md) | [Return to The Twelve dAIys of Christmas](../README.md)

© 2026 John Zak. All rights reserved.
