# Day 8 validation

Prepared for December 21, 2026. Review performed December 20, 2026 (America/New_York).

## Execution evidence

The published `results/` files come from the user's completed Colab run, `run-20261221T021609093765Z.zip`. Classification and OCR cover all eight images, followed by one recorded Gemini interpretation of OCR text. Raw archive members are preserved byte for byte. The prompt matches the separately uploaded `interpretation-prompt.txt`.

The run records Python 3.13.18, Transformers 4.57.6, EasyOCR 1.7.2 and Google Gen AI SDK 2.34.0. Full versions are in `results/environment.json`. The model is `gemini-3.5-flash-lite`; recorded usage is 4,457 prompt tokens and 4,540 candidate tokens (8,997 total). No dollar cost is inferred.

The notebook has cleared outputs. The saved run is execution evidence, not an accuracy guarantee. Its human-review worksheet is blank. Separate `review/` findings identify errors rather than recording user approval.

## Code checks during preparation

* Validated notebook schema and compiled every code cell.
* Ran classification and OCR on all eight images locally during preparation.
* Exercised ZIP upload, prompt isolation, missing-key handling, response parsing, evidence checks, invalid-ID rejection and export using local stand-ins for Colab and the API client.
* Verified input image bytes against supplied sources.
* Removed Pydantic's `extra="forbid"` after Gemini rejected its generated `additionalProperties` field. Checked the corrected serialized request using a mock HTTP transport.
* Confirmed the packaged notebook contains this fix; the actual Colab run used the equivalent session patch.

## Publication checks

* Compared archived raw result members against the uploaded run.
* Checked result counts, input digests, error examples, the 13/14 citation count and archive integrity.
* Checked Day 8 README relative links and agreement with the standalone copy.
* Updated only Day 8's lineup entry in the root README fetched from GitHub.

No representative benchmark, independent settlement verification or production accounts-payable validation was performed. Scores and citation matches must not be presented as document accuracy.
