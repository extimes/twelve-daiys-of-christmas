# 🪈 Day 11: 11 Pipers a-Pipelining

**Theme:** AI agents as a software delivery pipeline  
**Run:** December 22–23, 2026  
**Tools:** Codex CLI and Claude Code (Opus 5.6), on existing paid subscriptions

## The Takeaway

We handed the Day 10 game to a team of AI agents: one tested it, another fixed it, others reviewed and packaged it. They found and fixed a real defect. But the pipeline itself needed more repair than the game did.

![Santa's Workshop at the start of a shift](evidence/public/browser/chromium-desktop.playing.png)

- **One game defect found and fixed.** Pressing Escape repeatedly could leave players with no way to start or restart.
- **Four of six runs stopped on faults in our own pipeline**, not the game.
- **The automated recommendation was HOLD.** It could not verify accessibility.
- **A person made the call.** John inspected the game and [accepted it with a documented exception](PRODUCT-OWNER-ACCEPTANCE.md).

## Play it

Open [`game/index.html`](game/index.html) in a browser. The rules are the same as [Day 10](../day-10/). To use a local server on Windows:

```powershell
cd day-11/game
powershell -ExecutionPolicy Bypass -File serve.ps1 -Port 8011
```

Then open <http://localhost:8011/>. Nothing has been deployed.

## How it worked

| Step | Who | What happens |
| :--- | :--- | :--- |
| Test | Script, then Codex | Real browsers run 60 checks, and QA turns failures into defect reports |
| Fix | Claude Code | Edits the game files only |
| Retest | Script | All 60 checks run again |
| Review | Codex, read-only | A fresh session judges the exact files |
| Regression | Codex | Proves each defect failed before and passes now |
| Package | Codex | Builds a ZIP, which the launcher compares with the tested game |
| Final review | Codex, read-only | Checks the package and the full record |
| Decide | John | Accepts or rejects |

Agents passed work through files, with no person relaying messages. The launcher stopped at anything it could not explain.

## Results

| | |
| :--- | :--- |
| Browser checks on the accepted game | 60 of 60 passed |
| Logic tests | 27 of 27 passed |
| Manual visual inspection | 8 of 9 checks passed, 1 unverified |
| Agent executions | 12 Codex, 1 Claude Code |
| Agent working time | About 40 minutes |
| First run to last | 14 h 11 min, including overnight |

Building and repairing the pipeline took further AI sessions whose usage was not captured. The [experiment record](EXPERIMENT.md) has every run, token counts and lessons.

## What it means for business

- **Agents can hand work to each other**, but the handoffs need precise rules. Our last failure was two reasonable ways of writing the same file list.
- **Approval is only as good as the evidence.** Agents approved the game before any browser had tested it. The defect was there all along.
- **"Not verified" is a useful answer.** The system reported its gap instead of guessing, and a person decided.

## Known limitations

- **The "+1" pop-up is hard to read on mobile.** It has low perceived contrast and fades quickly, so that check is unverified. John judged that it does not affect usability or function, and accepted it for this release. The improvement is deferred as [D11-005](issues/D11-005.md).
- **Full WCAG compliance is not claimed.** No screen reader test was recorded.
- All mobile checks, automated and manual, used emulated screens, not a real phone. WebKit is not Safari.
- The pipeline code has not been independently reviewed.
- The Day 10 copy of the game still has the Escape defect.

<details>
<summary><strong>⚙️ Technical section</strong></summary>

| Path | Purpose |
| :--- | :--- |
| `game/` | The accepted game |
| `orchestration/` | Launcher, browser checks and offline tests |
| `agents/` | Role instructions and response formats |
| `backlog.json`, `issues/` | Tasks, the defect and the deferred improvement |
| `evidence/` | [Curated evidence](evidence/README.md) |
| `RELEASE-READINESS.md` | The automated HOLD recommendation, unedited |
| `ci/` | A draft workflow, not enabled |
| `manifest-sha256.txt` | Hashes of the published files |

**Test the game** (needs Node), from the repository root:

```powershell
node day-11/game/tests/run.js
node day-11/game/tests/balance.js --log
```

**Test the launcher offline.** This needs Windows, Node, and the Codex and Claude Code command-line tools installed. It makes no model requests:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File day-11/orchestration/run-delivery.ps1 -ValidateOnly
```

**Run the pipeline.** This uses your Codex and Claude subscriptions. Install the browsers first (free):

```powershell
cd day-11/orchestration/browser
npm.cmd ci --ignore-scripts --no-audit --no-fund
node node_modules\playwright\cli.js install chromium firefox webkit
cd ../../..
powershell -NoProfile -ExecutionPolicy Bypass -File day-11/orchestration/run-delivery.ps1
```

| Option | Use |
| :--- | :--- |
| `-FollowUp <run>` | Browser checks, fixes and review for an earlier run |
| `-FollowUp <run> -BrowserCheckOnly` | Only the browser checks, with no model requests |
| `-ContinueFrom <run>` | Finish a follow-up that stopped after regression QA or packaging |
| `-Resume <run>` | Continue after a temporary usage limit, within the original deadline |

These options need the earlier run's raw evidence, which is not published. A plain run does not start the browser checks; `-FollowUp` does.

**Safeguards:** six hours per run, 20 minutes per agent, three fix cycles, no API keys, and no pushing or publishing. Reviewers are read-only. The fixing agent can edit only the game files. The launcher checks for unexpected file changes after every stage and stops if it finds any. The recommendation stays on HOLD unless every required area has an explicit pass.

</details>
