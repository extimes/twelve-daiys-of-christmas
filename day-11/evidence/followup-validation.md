# D11-004 follow-up workflow: diagnosis and validation

No model inference, dependency installation, push or deployment was performed for this revision. Independent review is pending.

## Diagnosis of run 20261223T040317458Z-174683c8

**Reviewer.** Stage 06 was told to write notes to its stage directory while its sandbox was read-only, and to cite a host log that does not exist until it exits. It correctly returned blocked. Stage 03 had the same settings but did write files (notes.txt, candidate-audit.json, logs). The log does not show how; the likely route is an escalation approved by auto-review. So read-only was not reliably enforced.

**Chromium.** Two separate causes:

1. browser.cjs stopped Chrome on any stderr line containing ERROR. The line it saw (a usage-statistics registry key, result 5) is harmless. Chrome prints similar ERROR lines when it works.
2. In the earlier run 20261223T033957911Z-3e94b370, Chrome continued past that line, then CDP timed out and Chrome exited with 0x80000003. The same Chrome, flags and command sequence outside the Codex sandbox answered Page.enable in 259 ms and exited 0. Running Chrome inside the Codex sandbox is therefore the likely cause.

Firefox, WebKit and Playwright were simply not installed.

## Validation

| Attempt | Passed | Failed | Cause |
| --- | --- | --- | --- |
| 20261223T134808482Z | 38 | 3 | Fixture bug: three misbehavior scenarios were not applied |
| 20261223T135232512Z | 41 | 0 | Final |

The browser checks ran in installed Chrome 159 through a temporary CDP stand-in for Playwright. Copies of the game with injected faults (wrong income, missing image, no focus outline, broken pointercancel, incomplete restart, overflow) each failed the matching checks. The launcher was also run with -BrowserCheckOnly on a copy of this repository, using the real recorded run.

## Preliminary finding on the unchanged candidate

Escape closes the introduction without starting the game, and closes the result dialog, removing Play again. Either way only a page reload recovers. Both reproduced on repeat. A copy of the game that blocks Escape passed both checks. This was a harness test, not a recorded QA result: no backlog issue was filed. The follow-up run must find and record it itself.

## Not yet verified

- The real Playwright package, Firefox, WebKit and the axe accessibility scan have not run.
- Real Codex and Claude behavior under the new prompts, and Codex with approvals set to never.
