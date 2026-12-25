# Mission: Day 11.2 of The Twelve dAIys of Christmas

The text between the lines is John Zak's brief, word for word. John is the Product Owner.

---

Create Day 11.2 of The Twelve dAIys of Christmas as an experiment in self-organizing, cross-vendor AI software delivery using Claude Code and Codex.

Preserve the accepted Day 11 release as a fallback.

## Product backlog

**F01 - Continue playing.** After reaching 600 presents, offer the player the option to continue playing without losing progress or triggering repeated victory screens.

**F02 - Stage transitions.** Introduce brief, thematic animations between existing game stages. Preserve gameplay responsiveness, mobile usability and reduced-motion accessibility.

**F03 - Local leaderboard.** Record the elapsed time to first reach 600 presents. Prompt for three-character initials. Persist the top 10 fastest completion times using browser local storage. Display scores on the start and victory screens. Continued gameplay must not change the completion time.

## Collaboration model

Claude Code and Codex are equal members of a self-organizing delivery team. Neither agent is permanently assigned as lead, developer, architect or reviewer.

Both agents must independently inspect the codebase, communicate directly, negotiate implementation approaches, claim work, coordinate dependencies, review each other's code and jointly integrate changes. Use separate Git worktrees to isolate concurrent work.

Agents should not manually modify the event log.

## Governance

Agents have authority over technical decisions, work allocation, implementation and peer review.

Escalate only:
- Product scope or acceptance criteria ambiguity
- Unresolved technical disagreements or blockers
- Guardrail violations
- Resource or subscription limitations

No incremental spending. No paid API calls. No automatic public deployment. No modifications to main or the accepted Day 11 baseline. Do not disable existing sandbox or permission protections.

Continue until acceptance criteria are satisfied or a legitimate blocker requires human intervention.

Do not manufacture collaboration events or findings.

## Deliverable

An integrated, tested release candidate, accompanied by a collaboration transcript, experiment report and Product Owner acceptance package.

---

Carried over from John's earlier brief for the same enhancements: keep the Gingerbread Clockwork creative direction and mobile-first design, keep all existing passing tests, add tests for each enhancement and its edge cases (including unavailable or invalid localStorage, reduced motion, restart and continued play), and add no unrelated features or external dependencies.

The transcript, experiment report and acceptance package are assembled outside the team from the event log and Git history. The team delivers the release candidate, its tests, and `day-11.2/README.md` describing the game, how to run and test it, and its known limitations.
