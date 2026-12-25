# Day 11.2 experiment record

## Question

Can Claude Code and Codex deliver a release as equals, deciding between themselves who does what, with software that only carries their messages?

## Result

**Yes, for this small, well-specified release.** In 21 and a half minutes they split the work, built three features, settled one disagreement, fixed a keyboard defect and signed off the same commit. The run stopped once, because of a fault in the message dispatcher rather than in their work.

Both agents were told to negotiate, claim work and review each other. That they did so is compliance. What they chose, argued about and found is their own.

## Setup

- **Agents:** Claude Code 2.1.357 (`claude-opus-5-6`) and Codex CLI 0.180.0 (`gpt-6.1-sol`), on existing subscriptions.
- **Workspace:** a separate local clone with no remote and one Git worktree per agent. Day 11 and `main` were out of reach of normal Git commands.
- **Dispatcher:** one script, [`orchestration/dispatch.js`](orchestration/dispatch.js), with no dependencies. It delivers messages, starts an agent that has mail, and writes a hash-chained log.
- **Permissions:** both vendors' automatic approval checks stayed on. Claude Code had deny rules but no full sandbox.
- **Observer:** a separate Claude Code session, working with John, built the setup, tested the result and wrote this report. It shares a model with one of the agents, so it is not a neutral third party.

## What the agents decided themselves

| Topic | What happened | Messages |
| :--- | :--- | :--- |
| Work split | Codex proposed it 38 seconds in. Claude Code accepted 21 seconds later. Codex took the leaderboard module, browser checks and README. Claude Code took the game rules, animations and interface | M-0003, M-0004 |
| Shared interface | Claude Code asked for changes to the leaderboard's functions. Codex adapted a module it had already drafted | M-0004, M-0005 |
| Meaning of "stages" | Codex asked. Claude Code proposed covering both readings, production stations and game phases. Codex agreed | M-0003 to M-0005 |
| Browser testing | Firefox crashed inside Codex's sandbox. Codex got approval through its own reviewer to run the checks outside it | M-0007, M-0008 |
| Final evidence | Codex said its own long run mixed two versions, so Claude Code's clean run should count | M-0016, M-0018 |

## The disagreement

**Should a win outside the top 10 still ask for initials?**

- Codex: yes. The brief says to ask, with no exception (M-0005).
- Claude Code: no. It would collect initials and throw them away. It offered to switch if Codex still objected (M-0006).
- Codex held its position, citing the brief (M-0008).
- Claude Code switched in commit `5bf12aa` (M-0012).

Neither escalated to John.

## Problems found

| Problem | Found by | Outcome |
| :--- | :--- | :--- |
| Leaderboard overflowed at 320 px wide | Claude Code, in its own work | Fixed, check added |
| Travelling parcels covered button labels on phones | Claude Code, in its own work | Fixed |
| Tab could leave the page after a dialog closed in WebKit. **Accepted Day 11 has this too** | Claude Code's full run. Codex's run had passed | Fixed, check added, reviewed and retested by Codex |

Claude Code first blamed the WebKit failure on running three browsers at once. It later wrote that this guess was wrong (M-0020).

The six filed reviews reported no blocking defects in the other agent's code. The defects came from testing. Peer input did change the initials prompt and a misplaced comment.

## What the infrastructure prescribed

- Starting both agents at the same moment with the same message.
- Message types, and the rule that both must sign off the same commit.
- Starting a turn when mail arrives, and time and turn limits.
- One notice to both agents about the dispatcher fault.

It assigned no work and sent no "you are idle" prompts.

## The dispatcher fault

At 17:08 the run stopped. The dispatcher passed Codex an option that is not accepted when a session resumes, so Codex failed to start twice. Claude Code's turn was cut off during a test run. The observer corrected that option, added a way to send a labelled fault notice, tested a real resume and restarted. Offline tests had missed it because they use scripted stand-ins.

## Time and usage

| | |
| :--- | ---: |
| Elapsed, first start to joint sign-off | 21 min 33 s |
| Dispatcher running | 19 min 48 s |
| Stopped for the fault | 1 min 45 s |
| Claude Code active | 18 min 39 s |
| Codex active | 18 min 18 s |
| Both active at once | 17 min 9 s |

| | Turns | Input tokens | Output tokens |
| :--- | :--- | ---: | ---: |
| Claude Code | 3 completed, 1 cut off | 2,702,361 (2,585,665 read from cache) | 39,411 |
| Codex | 2 completed, 2 failed to start | 4,644,575 (4,542,922 cached) | 26,489 |

- Claude Code's tokens exclude the turn that was cut off, which was not reported.
- **Cost:** no paid usage was reported. Overage is disabled on the Claude account and the Codex account holds no credits. Claude Code estimated its work at $2.24 at list price, which is not a charge.
- **Messages:** 24 between the agents, no duplicates, none rejected, no escalations.
- **Not captured:** the observer session's usage, and John's time.

## Human involvement

- **John:** wrote the brief. During the run he sent no messages and made no decisions.
- **Observer (AI):** one intervention, for the dispatcher fault.

## Checks by the observer

Run on a fresh checkout of the signed-off commit `85eaf3f`:

| Check | Result |
| :--- | :--- |
| Logic tests | 44 of 44 passed, including all 27 from Day 11 |
| Browser checks: 3 engines, desktop and phone size | 111 of 111 passed |
| Day 11's browser checks | All carried over unchanged apart from one comment line |
| Own script of the new player flow, phone size, Chromium | Behaved as the brief asks |
| Files changed outside `day-11.2/` | None |

**An earlier run did not pass cleanly.** The observer set a time cap that was too short, which killed two of the three browser runs. The results also included:

- **"Coins were taken for an unaffordable upgrade", twice.** This is a timing flaw in the check, reproduced on demand in both Day 11 and Day 11.2. If coins arrive between the last redraw and the click, the purchase is valid but the check objects. In 644 instrumented purchases, none was made without enough coins. It probably explains the unexplained Day 11 failures in the same check.
- **Firefox page crash, once, with a second check blocked after it.** Cause not established. It did not recur in the full run.

Those results are kept in [`observer/`](observer/).

## Limitations

- One small game, one run, and a clear brief. This does not show how the approach scales.
- Nothing was tested on a real phone or in Safari. No screen reader test was done.
- Full games used an accelerated clock.
- The dispatcher has had no independent review.
- The clone blocks normal routes to the real repository, but Claude Code was not fully sandboxed. The protected repositories were checked after each turn and did not change.
