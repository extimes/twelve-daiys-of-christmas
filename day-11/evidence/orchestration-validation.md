# D11-002 orchestration validation

This revision implemented a parent-session CLI launcher, not a real agent execution. John reported successful parent PowerShell subscription authentication and standalone read-only Codex READY, plus GitHub authentication/origin verification. Those observations were supplied by John, not rerun by this Lead. No GitHub write was authorized or attempted.

The validation command was `powershell.exe -NoProfile -File day-11/orchestration/run-delivery.ps1 -ValidateOnly`. It launched installed CLI help commands and local Node fixtures only. Authentication checks: zero. Model inference requests: zero. Real delivery stages: zero. Gameplay tests: not run. Independent reviewer approval: pending.

Actual local validation history (UTC directory timestamps):

| Attempt | Passed | Failed |
| --- | --- | --- |
| 20261223T031532732Z | 5 | 6 |
| 20261223T031551133Z | 8 | 3 |
| 20261223T031607083Z | 11 | 0 |
| 20261223T031742974Z | 14 | 0 |
| 20261223T032007444Z | 14 | 0 |

Final result: 14 passed, 0 failed. Exact evidence: validation/20261223T032007444Z/results.json.

Failures were preserved and corrected: Windows PowerShell 5.1 lacks ProcessStartInfo.StandardInputEncoding, so the runner now writes UTF-8 bytes asynchronously to stdin; an async task completion result leaked into the PowerShell output pipeline, so it is now explicitly suppressed. These were launcher validation iterations, not gameplay remediation cycles. Earlier successful 11-check runs were expanded to 14 checks before final validation.

Checks cover syntax, role/schema parsing, installed Codex and Claude permission controls, native quoting including spaces/quotes/metacharacters/trailing slashes, a large UTF-8 stdin payload, nonzero exit/stderr capture, parent-and-descendant timeout cleanup, normal-exit descendant cleanup, expired shared deadlines, invalid/missing/outside evidence rejection, candidate hash changes, filesystem add/change/delete detection, response severity validation and complete QA gates.

The installed Codex npm shim was inspected to locate its normal node_modules/@openai/codex/bin/codex.js entry point. The launcher calls it with node.exe directly; it does not interpolate shell commands. Claude runs through its installed executable. Native help and invocation logs are retained locally beside fixture results.

Codex flags: top-level -a on-request; exec --sandbox workspace-write (read-only for Reviewer), --approvals-reviewer auto-review, --no-subagents, --web-search disabled, --cd, --output-schema, --output-last-message and --json. Claude flags: --print --restricted --tools Read,Edit,Write,Glob,Grep --permission-mode acceptEdits --permission-prompts none --strict-mcp-config with an empty MCP file, --no-chrome --no-session-persistence --output-format json --json-schema. These are supported by observed installed help. No bypass/trust flag was used. No existing user or managed permission configuration was edited.

Windows kill-on-close jobs were actually tested to reap background descendants after both timeout and normal parent exit. No live-agent Ctrl+C interruption, model output protocol, browser engine availability, subscription limit handling or full workflow run was tested. Such runtime failures must halt dispatch and preserve evidence. Help/fixture success is not a provider billing guarantee or independent code approval.

No Day 10, main README or older tracked files were changed. The final candidate copy integrity check is in launcher-integrity.json. No dependency installation, package publication, GitHub write, push, deployment or billing change occurred. All changes are associated with D11-002; independent review is still required before that task is marked verified.
