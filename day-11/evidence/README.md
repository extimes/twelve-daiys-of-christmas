# Day 11 evidence

This is a curated public set. The complete raw evidence (six runs and all launcher validation attempts) stays on John's computer. Left out: raw agent logs and prompts, repeated copies of the game, dependency folders, the ZIP (same files as `game/`), and records containing local paths.

| Path | Contents |
| :--- | :--- |
| `public/runs-summary.json` | Every run and stage: time, outcome and token use, derived from the raw records |
| `public/browser/before-fix.json` | All 60 browser checks before the fix: 54 passed, 6 failed |
| `public/browser/accepted-candidate.json` | All 60 browser checks on the accepted game: 60 passed |
| `public/browser/*.png` | Three screenshots of the accepted game |
| `public/tests/` | Logic and balance output from regression QA |
| `public/reviews/` | Regression QA notes, final review notes and the final review response |
| `public/package/` | Package file list and verification result |
| `public/raw-evidence-index.json` | A digest of each local raw folder, so later changes to it can be detected |
| `accessibility-human-review.md` | Contrast findings as they stood before John's inspection |
| `observations.json` | The first attempt, which stopped at sign-in |
| `*-validation.md` | How each launcher fault was diagnosed, fixed and tested |

The validation notes and `accessibility-human-review.md` are historical and unedited. Where one says something is pending or unresolved, that was true when it was written. Paths under `evidence/runs/` and `evidence/validation/` point to the local raw evidence, so they do not open here.

The automated result is in [RELEASE-READINESS.md](../RELEASE-READINESS.md), and John's separate decision is in [PRODUCT-OWNER-ACCEPTANCE.md](../PRODUCT-OWNER-ACCEPTANCE.md).
