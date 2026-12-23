# Day 11 experiment record

## Question

Can separate AI agents take a finished game through testing, fixing, review and packaging, handing work to each other without a person relaying it, while a person keeps the release decision?

## Setup

- Starting point: the Day 10 game, unchanged.
- Roles: Codex CLI for infrastructure, QA, code review and packaging. Claude Code (Opus 5.6) for fixes. Each stage was a new process, and work passed between them as recorded files.
- A PowerShell launcher ran the stages, checked file hashes, and stopped on anything unexpected.
- Limits: existing subscriptions only, six hours per run, three fix cycles, no publishing. Only John could accept the release.

## Runs

Times are EST, December 22 and 23, 2026.

| Run | Started | Length | Result |
| :--- | :--- | ---: | :--- |
| 1 | Dec 22, 22:39 | 4:58 | Stopped. The launcher mistook its own log entry for an unauthorized change |
| 2 | Dec 22, 23:03 | 13:45 | Stopped in final review. The reviewer was read-only but had been told to write files. No browser coverage |
| 3 | Dec 23, 09:55 | 1:51 | Browser checks only: 52 of 60 passed |
| 4 | Dec 23, 10:26 | 20:27 | Defect found, fixed, retested and reviewed. Stopped because the launcher misread "before" evidence as new failures |
| 5 | Dec 23, 11:51 | 3:35 | Package built. Stopped because the launcher could not read the manifest's layout |
| 6 | Dec 23, 12:45 | 5:02 | Completed. Final review approved. Recommendation: **HOLD** |

Before run 1, a first attempt stopped at a sign-in check without running any agent.

## Actual agent usage

| | Executions | Active time | Input tokens | Output tokens |
| :--- | ---: | ---: | ---: | ---: |
| Codex CLI | 12 | 39 min 15 s | 6,669,324 (5,817,327 cached) | 84,458 |
| Claude Code | 1 | 24 s | 146,096 (104,065 read from cache) | 2,561 |
| Browser checks, no AI | 3 | 5 min 9 s | none | none |

- **Elapsed:** 14 h 11 min from the start of run 1 to the end of run 6, overnight gap included. The launcher was running for 49 min 37 s of that.
- **Cost:** existing subscriptions were used. Billing was not independently measured. Claude's tool estimated its one fix at $0.41 at list price, which is not a charge.
- **Not captured:** the interactive sessions that built and repaired the launcher, so the true totals are higher. The Codex model name is not in the logs. John's own time was not recorded.

## The defect

**D11-QA-001, high.** Pressing Escape repeatedly closed the introduction without starting the game, or removed Play again from the result screen. Only reloading the page helped. It failed in desktop Chromium, Firefox and WebKit.

Claude changed one file, `game/js/ui.js`. All six failing checks then passed. In run 2, without a working browser, baseline QA, review and regression QA had all missed this defect.

## Final checks on the accepted game

| Check | Result |
| :--- | :--- |
| Logic tests | 27 of 27 passed |
| Balance simulations | 6 of 6 as expected: three wins, three losses |
| Browser checks: 3 engines, desktop and mobile size | 60 of 60 passed |
| Package | 20 files, identical to the tested game |
| Final independent review | Approved |
| Automated accessibility scan | No violations, but some contrast could not be judged, so it was recorded as blocked |
| John's visual inspection | 8 of 9 checks passed, 1 unverified ("+1" pop-up) |

## Human involvement

John launched all six runs, installed the browsers, requested each launcher repair, inspected the game and made the release decision. Within a run, no person passed messages between agents.

## Outcome

- **Automated recommendation:** HOLD.
- **Product Owner decision:** [accepted with a documented exception](PRODUCT-OWNER-ACCEPTANCE.md).

## What we learned

1. **The process broke more often than the game.** One game defect was found. Four of the six runs stopped because of faults in the launcher or its instructions.
2. **Agents followed ambiguous instructions in reasonable but different ways.** Two packaging runs chose two manifest layouts, because none had been specified.
3. **Approval is not coverage.** An early review approved the game before any browser check had run, and the defect was still there.
4. **Stopping safely was useful.** Every fault left a record, and later runs reused finished work instead of paying for it again.

## Limitations

- Mobile means a 360 × 800 emulated screen, and WebKit is not Safari. John's inspection used Google Chrome on Windows, in desktop and mobile emulation modes. Nothing was checked on a real phone.
- Full browser games used an accelerated clock. Real-time checks lasted seconds, not ten minutes.
- No screen reader test was recorded, and full WCAG compliance is not claimed.
- Run 3 also had two failures in the full winning game, in mobile Chromium and Firefox. Both passed on repeat and in both later browser runs. A timing flaw in the check is likely, but not proven.
- The launcher has only its own offline tests. It has had no independent code review.
- This is one experiment on one small game. It does not show how the approach performs elsewhere.
