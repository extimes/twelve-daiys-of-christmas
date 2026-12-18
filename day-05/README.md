# 🪙 Day 5: 5 Golden Weights

**Theme:** Open-Weight Models and Inference Economics  
**Date:** Friday, December 18, 2026  
**Tools:** Ollama, Qwen3, PowerShell and Google Colab

---

## The Takeaway

Yesterday, we gave AI access to the outside world. Today, we disconnected it.

Five AI models ran on my business laptop. The smallest generated text nearly 17 times faster than the largest, but got Santa's budget wrong. The largest got the budget right, but missed the very omissions it was supposed to audit.

**How much AI do you actually need for the job?**

## Option A: Explore the Experiment

**Time:** 3–5 minutes | **Technical experience:** None | **Cost:** $0

### Five Golden Weights

Model weights are learned numerical parameters. Open-weight models make those parameters available for download under applicable license terms. Quantization reduces their numerical precision to make inference more practical on ordinary hardware.

I downloaded five quantized Qwen3 models and ran two assignments based on [Day 2](../day-02/README.md) and [Day 4](../day-04/README.md): calculate Santa's budget and independently audit Papa Elf's weather report.

| Model | Download size | Budget tokens/sec | Audit tokens/sec |
| :--- | ---: | ---: | ---: |
| 0.6B | 522 MB | 79.16 | 71.79 |
| 1.7B | 1.4 GB | 38.11 | 36.61 |
| 4B | 2.5 GB | 13.90 | 13.66 |
| 8B | 5.2 GB | 9.05 | 8.79 |
| 14B | 9.3 GB | 4.71 | 4.93 |

B means billion parameters. All five ran on the CPU of a Dell Pro 14 Plus with an Intel Core Ultra 7 268V and 32 GB RAM. No per-request inference API charges were incurred.

### What happened?

| Model | Budget | Audit |
| :--- | :--- | :--- |
| 0.6B | Incorrect allocations and invented costs | Approved the deficient report |
| 1.7B | Correct main calculations; extraneous final zero | Rejected; recognized absent wind data but missed harness risk |
| 4B | Correct intermediate calculations, incomplete output | Rejected within a truncated response; missed key requirements |
| 8B | Correct | Rejected; caught all missing wind speeds and harness risk, but missed exact temperature omissions |
| 14B | Correct | Rejected, but incorrectly claimed all four cities' temperatures and wind speeds were included; missed harness risk |

The 4B model reached the 512-token output limit on both assignments, despite the request to disable thinking. We kept those results.

The 8B model caught more of the specified audit issues than the 14B model, while generating tokens nearly twice as fast. None delivered a fully correct audit.

<details>
<summary><strong>📋 Explore the evidence and expected answers</strong></summary>

* [Exact benchmark prompts](./prompts.json)
* [Complete model responses and timing](./results.json)
* [Benchmark CSV](./benchmark.csv)
* [Model inventory](./models.txt)
* [Processor allocation](./processor-allocation.txt)

Budget: 700 Nice, 200 First-Time Naughty, 100 Repeat Offenders; $17,500 gifts; $800 coal; $0 additional wax purchase; $18,300 confirmed gift and coal budget; harness replacement quote pending.

Audit: all four numeric wind speeds are absent. Exact city-specific temperatures for New York, London and Tokyo are missing. The safety conclusion lacks criteria. Reject the report and flag the frayed harness.

</details>

### Running AI offline

![14B model generating locally with airplane mode enabled and Windows Task Manager visible](./offline-inference.png)

During a separate demonstration rerun of the 14B model, airplane mode was enabled. Task Manager showed 70% CPU utilization, 90% system memory utilization, 1% GPU and 0% NPU utilization. These are whole-system snapshots, not model-only measurements. Ollama reported 100% CPU allocation for all five original benchmark runs.

## What This Means for Your Business

You don't necessarily need the largest available model, a dedicated AI server or a paid inference API to accomplish a useful task.

| Deployment | What to consider |
| :--- | :--- |
| Managed AI API | Convenience, service terms, usage charges and data handling |
| Self-managed cloud model | Infrastructure control, hosting costs and operational responsibility |
| On-device model | Offline capability, local data processing, hardware limits and support |

### What Santa Still Needs to Worry About

* **Quality:** A larger model can still miss obvious requirements.
* **Economics:** No API charge does not mean zero total cost. Hardware, electricity and support still matter.
* **Privacy:** Local inference can reduce data exposure, but does not automatically guarantee confidentiality. Applications, logs and device controls matter.
* **Governance:** A correct verdict is not enough if the reasoning fails to identify the actual problem.
* **Licensing:** Check the model license and distribution terms before deploying it.

## Option B: Run the Experiment Yourself

**Time:** 10–20 minutes for the smallest model, subject to download and compute speed  
**Technical experience:** No programming experience expected  
**Cost:** $0 with available free Colab compute

<details>
<summary><strong>🚀 Expand the cloud-hosted walkthrough</strong></summary>

Open the notebook in Google Colab and sign in with your Google account.

[![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/extimes/twelve-daiys-of-christmas/blob/main/day-05/day_05.ipynb)

1. Run Step 1 to inspect the temporary cloud computer.
2. Run Step 2 to install and start Ollama.
3. Run Step 3 to download the default 0.6B model.
4. Run Step 4 to execute both assignments.
5. Compare your results with the expected answers in Step 5.

No inference API key or software installation on your phone is needed. Colab requires internet access and executes on Google's infrastructure, not on your device. Use fictional data only.

Try another model if you have sufficient memory and time. Free runtime availability varies; the largest model may not fit. If installation or inference fails, retry with a fresh CPU runtime and the smallest model. Save your results before the runtime expires.

</details>

## Advanced: Run on Your Own Hardware

<details>
<summary><strong>💻 Expand the local walkthrough</strong></summary>

Install [Ollama](https://ollama.com/download) on a device where you have permission to install software. In a terminal:

```powershell
ollama pull qwen3:0.6b
ollama run qwen3:0.6b
```

Paste an assignment from [prompts.json](./prompts.json). Try other model sizes if memory permits. For an exact settings comparison, use the notebook's API request parameters against your local Ollama service at `http://127.0.0.1:11434/api/generate`. The interactive CLI defaults may differ from the benchmark.

After downloading the weights, disconnect Wi-Fi and Ethernet and repeat the experiment. Use `ollama ps` to inspect processor allocation. Stop each model before loading another. The five downloads total approximately 18.9 GB.

</details>

## Under the Hood

<details>
<summary><strong>⚙️ Expand the experimental methodology</strong></summary>

Ollama 0.40.22, Qwen3 model tags listed above, one execution per model per task, temperature 0, seed 42, 4096-token context, 512-token generation cap, thinking requested off. The budget test ran first after model loading; the audit ran with the model still resident. Tokens/sec is generated tokens divided by evaluation duration, excluding loading and prompt processing. Wall-clock timings are in the raw results.

This is a small exploratory benchmark, not a controlled scientific ranking. Model tags, quantization, runtime versions, hardware, caching and instruction handling may affect results. The 4B model emitted reasoning in its response and hit the length limit. API success indicates a completed request, not a correct or complete answer. The hosted notebook is a reproduction path, not a measured cloud benchmark.

### 🍎 Using macOS or Linux?

My experiment was conducted on Windows, but you don't need the same operating system or hardware to participate.

Instead of maintaining separate instructions for every possible hardware and operating system combination, let's use AI to help you reproduce the experiment on your own computer.

Copy the following prompt into ChatGPT, Claude, Gemini or another AI assistant capable of reading GitHub repositories.

```text
I want to reproduce the Five Golden Weights experiment:

https://github.com/extimes/twelve-daiys-of-christmas/blob/main/day-05/README.md

Act as my technical guide and help me reproduce this experiment on my own computer.

Before providing instructions, ask me about:

- My operating system and version.
- My processor, available RAM and GPU, if applicable.
- My available disk space.
- My technical experience and ability to install software.

Then:

1. Recommend which of the five Qwen3 models my hardware can reasonably run.
2. Guide me through installing and configuring Ollama for my operating system.
3. Provide appropriate terminal commands and explain what each command does.
4. Retrieve and preserve the original benchmark prompts from prompts.json.
5. Use the same inference settings documented in the experiment: temperature 0, seed 42, context size 4096, generation limit 512 tokens, and thinking requested off.
6. Help me measure inference speed, response quality and hardware utilization.
7. Help me verify that inference continues to work after disconnecting from the internet.
8. Compare my actual results with the published benchmark and expected answers.

Do not assume I have administrator privileges or dedicated GPU hardware.

Do not modify the benchmark prompts, invent results or claim that my hardware supports something without verification.

Guide me through one step at a time. Wait for me to confirm each step before continuing.
```

If your AI assistant cannot access GitHub directly, provide it with this README and the accompanying `prompts.json` file.

Your results will vary depending on your hardware, operating system and runtime configuration. That's part of the experiment!

</details>

## Today's Executive Takeaway

The question isn't simply which model is best. It's which model meets your requirements at an acceptable cost, on infrastructure appropriate to your data and risk.

**Would you pay for more intelligence if a smaller model could reliably do the job? How would you know?**

[← Day 4: 4 Calling APIs](../day-04/README.md) | [Return to the Twelve dAIys of Christmas](../README.md)

© 2026 John Zak. All rights reserved.
