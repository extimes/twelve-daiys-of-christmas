# Review of the saved Day 8 run

Source: `run-20261221T021609093765Z.zip`, uploaded by John Zak. Review judgments are separate from raw model outputs. This is not payment approval or a representative benchmark.

## What worked

The interpretation recovered headline totals for the seven monetary documents, linked the coal reminder to the original invoice, distinguished a quotation, and recognized paid markings. The restaurant tip and final charge were separately extracted.

## Issues requiring review

1. **OCR amount error propagated.** Doc-05's source image shows $8.75 for the coal dust mitigation fee. OCR L025 reads `58.75 | 58.75`; the LLM records 58.75. Its line amounts total 314.25 while the document's subtotal is 264.25. No discrepancy flag was produced. The reminder doc-06 records that fee as 8.75, creating a cross-document inconsistency.
2. **Delivery became payment.** Both coal documents have a Dec 20 requested payment date in the structured output. The cited source context says `Deliver by`. Doc-06 L031 instead asks `Kindly remit before December 24`.
3. **Due date omitted.** Doc-06 L027 says payment is not technically due until January 8, 2027. The structured `due_date` is null.
4. **Descriptions became quantities.** Doc-01 uses `Custom Harness`, `Reinforced Hardware` and `Fitting and` as quantities. Those are description fragments. Missing quantities should remain unknown.
5. **Business-purpose review was inconsistent.** Doc-03 includes a reason for the claim at L020–L021 and purpose descriptions in its lines, yet the model questions unspecified items. Doc-08 is marked `record_paid` without a missing-business-purpose flag. No expense eligibility policy was supplied.
6. **Blank OCR became a blank document.** Doc-07 is a beach photo. Text-only interpretation can report insufficient evidence, but cannot conclude the image is blank.
7. **Currency recognition remains unresolved.** Several outputs use `S` after OCR misread a dollar sign. This is a transcription issue, not a currency code.

## Citation checks

There are 14 evidence entries: 13 pass location and quote matching; the no-text entry for doc-07 fails both. The restaurant's citations pass in this saved run, unlike an earlier output pasted in chat.

These checks do not cover every structured field, reconcile arithmetic, test whether a quote supports a conclusion, or identify omissions. They must not be presented as 13/14 document accuracy.

`PAID` markings are documentary evidence. The files do not independently verify settlement against a payment processor or ledger. `Total Due` describes the supplier invoice and does not establish today's outstanding balance.

## Publication treatment

Preserve the actual run. Show duplicate detection and handwriting extraction alongside mistakes. Report scores as model scores, explain the classifier's missing categories, and avoid general accuracy or production-readiness claims from eight synthetic images.
