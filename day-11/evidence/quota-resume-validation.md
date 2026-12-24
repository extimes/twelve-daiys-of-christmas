# D11-002 event-log integrity fix, quota handling and resume

No model inference, push or deployment was performed for this revision. Independent review is still pending.

## Root cause of the 20261223T033957911Z-3e94b370 stop

Confirmed: the launcher detected its own logging. Invoke-Role took its pre-agent snapshot, then appended agent-start to events.jsonl, then started the agent. The append was at 03:39:59.472Z; the agent process started at 03:39:59.480Z. The agent's log contains no reference to events.jsonl and its recorded file changes do not include it. Every other changed path was permitted. Any stage of any run would have failed the same way.

Correction: the snapshot is now taken after the launcher's last write before dispatch. Nothing is excluded, so a later change to events.jsonl or checkpoint.json is still attributed to the agent and stops the run. The failed run directory is preserved unmodified.

## Changes

- orchestration/run-delivery.ps1: snapshot order; checkpoint, wait, rollback and -Resume; Claude output changed from json to stream-json --verbose to obtain structured limit events.
- orchestration/quota.ps1: provider limit detection and wait/stop decision.
- orchestration/validate-quota.ps1, fake-cli.js: offline tests, included in -ValidateOnly.
- The authentication/limit text scan now reads only provider-authored errors. It previously scanned tool output too, so an agent merely reading the launcher source would have stopped the run.

Permissions, sandbox flags, timeouts, three-cycle limit, spending rules and path allowlists are unchanged.

## Results

| Attempt | Passed | Failed | Cause |
| --- | --- | --- | --- |
| 20261223T035200450Z | 17 | 8 | Test fixture placed its locked console log inside the monitored tree |
| 20261223T035222574Z | 23 | 2 | Checkpoint written after agent-start; test harness lost a refusal exit code |
| 20261223T035311305Z | 25 | 0 | Final |

All 14 earlier checks still pass. The simulations run the real launcher in disposable repositories with fake CLIs and a PATH that cannot reach the real ones. They cover a full run, waits for both providers, weekly/late/unknown/overage stops, resume, refused resumes, and agent tampering with the event log, checkpoint and Day 10. One simulation restores the old snapshot order and reproduces the failure; the unmodified original launcher was also run separately in the simulator with the same result.

## Limitations

- No real provider limit was triggered. Codex wording follows its published source; Claude event fields follow strings in the installed CLI and secondary documentation. Unrecognized formats stop the run instead of waiting.
- The stream-json output change has not been exercised against the real Claude CLI.
- Codex does not name the exhausted window. A reset over 5h15m away is treated as weekly. A weekly limit that happens to reset sooner is indistinguishable and would be awaited, still within the deadline.
- Paid Claude overage is detected only after the stage that used it. Codex exec output does not reveal use of purchased credits. Extra usage and credits must be off in both accounts to guarantee zero spend.
- Partial devops-setup files under orchestration/runtime and ci are not rolled back; the repeated stage sees them.
- If the launcher dies while an agent is active, that run cannot be resumed. The computer must stay awake during a wait.

## Follow-up: browser coverage gaps and response format

Requested by John after the same failed run. That run's DevOps response reported Chromium's connection timeout as a blocker, used the task reference D11-004 as an issue ID and put prose in evidence paths. Any one of these would have stopped the run after the snapshot fix.

- Prompt and role instructions now define coverage gaps, valid issue IDs and evidence paths with an example. agents/result.schema.json and the launcher's response validation are unchanged; violations still stop the run.
- accessibility is a new required QA coverage area.
- The recommendation is HOLD unless every mandatory area has an explicit pass in final regression QA. A UI pass claimed with no passing browser area is treated as unverified. Blocked tests also count as gaps. The logic and balance suites must still actually pass.
- With gaps, D11-003 and D11-004 are recorded as completed_with_coverage_gaps instead of verified.

Validation 20261223T040139547Z: 30 passed, 0 failed (the previous 25 plus five new checks). No model inference.

Limitations: whether real agents follow the revised instructions is untested. A false pass that names a working browser cannot be detected mechanically and relies on independent review of the evidence. Without a working browser the best possible outcome is HOLD.
