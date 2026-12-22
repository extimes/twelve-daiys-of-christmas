# 📄 Day 8: 8 Maids a-Scanning

**The Twelve dAIys of Christmas | December 21, 2026 | John Zak**

**AI got Santa's invoice total right. It still got the payment date wrong.**

Santa's inbox contains eight images: a harness quote, receipts, an expense claim, supplier bills, a payment reminder and an elf enjoying the beach.

We use pretrained document classification, optical character recognition (OCR), and LLM interpretation to process them. Then we inspect what each stage actually produced.

## Option A: Explore the experiment

**Time:** 3–5 minutes. **Technical experience:** None. **Cost:** $0 to examine the saved results.

### Three technologies, three jobs

| Technology | Tool | Job |
| :--- | :--- | :--- |
| Specialized machine learning | Microsoft DiT, pretrained and fine-tuned on RVL-CDIP | Assign a document category from a fixed set of labels. |
| OCR | EasyOCR pretrained English models | Read text and retain its location and recognition score. |
| Generative AI | Gemini 3.5 Flash-Lite | Interpret OCR text, structure records and recommend follow-up actions. |

DiT is a deep-learning classifier. We use existing trained models; no training dataset is needed for this demonstration.

Classification and OCR both receive the images. **The LLM receives only OCR text and neutral document IDs.** It gets no images, original filenames, classifier predictions or reference answers. All eight images pass through OCR regardless of their classification.

This lets us inspect the classifier separately and trace errors from OCR into interpretation. It does not measure whether classification improves the LLM's work.

### What worked

The LLM identified the **$400 harness document as a quotation**, recognized paid documents, and linked the two coal documents to the **same $237.82 obligation**. It also separated the restaurant receipt's **$114.14 printed total**, **$50 handwritten tip**, and **$164.14 final charge**.

The headline totals matched the source images. That did not make every extracted field correct.

### What went wrong

| Stage | Actual result | Why it matters |
| :--- | :--- | :--- |
| Classification | The beach photo became **advertisement**, with an **88.5% model score**. | A fixed-label model can confidently assign an unhelpful category. |
| OCR | The coal invoice's **$8.75 fee became `58.75`**. | Recognition errors can change amounts before interpretation begins. |
| LLM interpretation | It retained **58.75** as the fee on the original invoice, without an arithmetic warning. | A correct total can conceal incorrect line items. |
| LLM interpretation | **Deliver by December 20** became the requested payment date on both coal documents. | Reading a date and understanding its role are different tasks. |
| LLM interpretation | It omitted **January 8, 2027** from the reminder's due-date field, although OCR captured the sentence. | Available evidence did not reach the structured record. |
| Review judgment | It questioned the elf claim's business purpose despite its explanation, while leaving the restaurant receipt unflagged. | Review recommendations can miss context and create unnecessary work. |

The reminder requests payment **before December 24**, while acknowledging the January 8 due date. Its delivery deadline is neither of those dates.

The LLM also described the beach photo as a blank document. OCR found no text; that does not establish that an image is blank.

### Did the evidence checks catch this?

**13 of 14 citation checks passed in the saved run.** The remaining check concerns the image with no OCR text. This counts text-reference checks, not document accuracy.

The checks verify whether cited line IDs exist and quoted text appears there. They do not validate every amount, date, omission or conclusion. The wrong payment dates and line amount were not exposed by these checks.

**Valid evidence references can accompany incorrect structured data.**

### Inspect the evidence

* [All eight source images](./inputs/)
* [Classifier scores](./results/classification.csv)
* [Raw OCR text and box previews](./results/ocr/)
* [Actual LLM interpretation](./results/interpretation.json) and [CSV export](./results/interpreted-documents.csv)
* [Exact interpretation prompt](./results/interpretation-prompt.txt)
* [Citation checks](./results/evidence-checks.json)
* [Review findings](./review/review-findings.md) and [field checks](./review/field-checks.csv)

Raw outputs are preserved as produced. Review corrections are separate. No expense policy or external payment ledger is supplied, and no payments are authorized.

## Option B: Run it yourself

**Time:** Allow 20–30 minutes including setup and downloads; CPU OCR can take longer. **Coding required:** None for the normal route.

[Open the notebook in Google Colab](https://colab.research.google.com/github/extimes/twelve-daiys-of-christmas/blob/main/day-08/day_08.ipynb)

1. Open the notebook and choose **File → Save a copy in Drive**. Alternatively, download [day_08.ipynb](./day_08.ipynb) and upload it at [Google Colab](https://colab.research.google.com/).
2. Select a T4 GPU under **Runtime → Change runtime type** if available. CPU also works.
3. Run each code cell using its ▶ button. Upload [day-08-inputs.zip](./day-08-inputs.zip) when Step 2 asks for it.
4. For automatic interpretation, enable your existing **GOOGLE_API_KEY** secret from Days 3/4 in Colab's 🔑 Secrets sidebar. A manual prompt route is also provided.
5. Compare the source images and outputs, then download your results in Step 8.

**Classification and OCR require no API key.** Gemini access, quota and possible charges depend on your Google project. You can use the manual route with a chatbot you already have access to. The notebook does not enable billing.

You do not need Colab's optional **Generate code with…** buttons. The missing `HF_TOKEN` warning can be ignored for this public classifier. The processor's ignored `reduce_labels` setting did not prevent this run from completing.

<details>
<summary><strong>Technical details, limitations and troubleshooting</strong></summary>

### Classifier limitations

DiT has 16 fixed labels. It has no dedicated receipt, quotation, payment-reminder or beach-photo class. The actual top predictions were:

| Image | Top label | Model score |
| :--- | :--- | ---: |
| Harness quotation | budget | 72.2% |
| Sleigh supplies receipt | budget | 50.4% |
| Expense claim | form | 85.3% |
| Toy invoice | form | 35.1% |
| Coal invoice | invoice | 82.7% |
| Coal reminder | invoice | 89.9% |
| Beach photo | advertisement | 88.5% |
| Restaurant receipt | invoice | 75.1% |

Scores are softmax outputs, not calibrated probabilities of correctness. Eight synthetic images do not establish performance on a business's real intake.

### OCR and interpretation

OCR saves text regions, bounding boxes and recognition scores. Its approximate reading order can make mistakes with columns, stamps and handwriting. Several outputs use `S` as the currency after OCR misread dollar signs.

Missing numeric values may display as `NaN` in the notebook; they are not zero. Payment status does not establish business purpose. An invoice alone does not verify the current balance against an external ledger.

### Schema fix and files

The notebook includes the fix for the Gemini `additional_properties` error encountered in the experiment, plus redacted error details. Use this corrected notebook for new sessions.

| Path | Purpose |
| :--- | :--- |
| `day_08.ipynb`, `experiment.py` | Guided notebook and its embedded source |
| `inputs/`, `day-08-inputs.zip` | Eight images with neutral filenames |
| `source-manifest.json` | Original names and input digests; excluded from model inputs |
| `results/` | Actual Colab run, raw responses, prompt, usage and software versions |
| `review/` | Separate review findings and field checks |
| `VALIDATION.md` | Testing, execution evidence and limitations |

Documents are fictional, AI-generated test material. The raw `human-review.csv` under `results/` is the blank worksheet exported by the notebook, not a completed human approval.

</details>

## The business implication

Classification, extraction and interpretation solve different problems. Automating all three still leaves decisions about evidence, exceptions and approval.

For the Christmas Day game, verified supplier prices and quantities could inform resource and upgrade data. They need review before becoming game configuration.

Which checks would you require before extracted data could trigger a downstream action?

## Sources

* [Microsoft DiT model](https://huggingface.co/microsoft/dit-base-finetuned-rvlcdip) and [label configuration](https://huggingface.co/microsoft/dit-base-finetuned-rvlcdip/blob/main/config.json)
* [EasyOCR](https://github.com/JaidedAI/EasyOCR)
* [Google Gen AI Python SDK](https://github.com/googleapis/python-genai)

[← Return to The Twelve dAIys of Christmas](../README.md)
