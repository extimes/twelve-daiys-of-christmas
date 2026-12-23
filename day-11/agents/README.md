# Agent execution definitions - D11-002

The machine-readable bounded roles are roles.json; final responses must match result.schema.json. No agent inference was launched during this revision. Validation fixtures are local process tests, not agents or independent review.

John starts orchestration/run-delivery.ps1 from his authenticated Windows PowerShell session. The script creates fresh separate CLI processes for DevOps setup, baseline QA, each bounded Claude fix, fresh read-only review, separate regression QA, DevOps packaging and fresh final review. No agent session resume, nested agents or human relay is used. After a usage limit, the launcher may repeat the interrupted stage as a fresh process; completed stages are never dispatched twice.

Each request identifies assigned issue IDs, current candidate hash, previous response files, pre-fix snapshots, stage directory and shared deadline. Each invocation logs timestamps/PID/arguments/stdout/stderr. Final JSON is validated before it can alter the backlog. The orchestrator owns backlog updates and status transitions; agents cannot approve themselves. Candidate hashes and before-failure/after-pass evidence bind verification to exact files.

Codex: on-request approvals, auto-review reviewer, explicit workspace-write sandbox; reviewers read-only with approvals never, returning evidence_records (review.schema.json) that the host writes after exit. Claude: restricted file tools within game/, acceptEdits only for authorized remediation, all remaining permission requests denied non-interactively, no shell, no browser tools, empty strict MCP configuration. Protected files are checked after every stage; unauthorized mutations halt dispatch and remain preserved for inspection. This is detection in addition to CLI protection, not a replacement sandbox.

Auth failures, weekly/unknown/late-reset limits, spending/permission needs, malformed results and timeouts stop the run. Missing or unconnectable browser engines must be recorded as blocked coverage, not as blockers, defects, failures or passes. Issue IDs must match D11-QA-NNN or D11-REV-NNN; DevOps and Developer roles return no issues. Each evidence value is one file path without prose. Violations still stop the run. No dependency installations, publication, pushes, GitHub writes or billing changes are permitted. No additional models or metered services are selected.

The current Delivery Lead implemented this launcher. Independent review of that implementation is pending the actual fresh reviewer execution; fixture validation does not constitute self approval.
