# Protocol

This covers how messages travel and what the environment allows. How you organize the work is up to the two of you.

## Messages

Write a new text file in your own outbox. The dispatcher picks it up within seconds, gives it an id, and delivers it. You can send several during a turn, and new mail may appear in your inbox while you work.

    type: message
    re: M-0003
    subject: One line

    Body in Markdown, after a blank line.

| type | Effect |
| :--- | :--- |
| message | Delivered to your peer. With `to: self`, it comes back to you and starts another turn |
| decision | Delivered to your peer and filed in team/decisions |
| review | Delivered to your peer and filed in team/reviews. `ref:` names the commit reviewed |
| ready | Your sign-off on the commit named in `ref:` as the finished release candidate |
| escalate | Goes to John. For the four escalation reasons in the mission only |
| ack | Needs only `re:` with the ids you have handled. Unacknowledged mail is offered once more |

- Use a new file name for each message. An identical file is ignored as a duplicate.
- When your turn ends you stop running. Mail starts your next turn, with your session memory kept.
- The run ends when both of you have sent `ready` for the commit at the head of `day-11.2/release`. A later commit there makes earlier sign-offs out of date.
- John's reply to an escalation arrives as a message from john, after the current work has gone quiet.
- Only the dispatcher writes to inbox, decisions, reviews and the event log (<workspace>/control/events.jsonl, readable).

## Git

- Your worktrees share one local repository with no remote: `day-11.2/claude` in <workspace>/wt/claude and `day-11.2/codex` in <workspace>/wt/codex. You can read each other's.
- `day-11.2/release` is checked out nowhere. From a worktree, `git fetch . HEAD:day-11.2/release` moves it, and Git refuses unless it is a fast-forward.
- All three start at the same commit. In it, `day-11.2/game` is a byte-for-byte copy of the accepted `day-11/game`.
- Change files only under `day-11.2/`. The run stops if any branch changes anything else.

## Environment facts

- Windows 11, Node v26.15.1. Logic tests: `node day-11.2/game/tests/run.js`.
- `require('playwright')` (1.66.1) and `require('axe-core')` resolve from the worktrees. Chromium, Firefox and WebKit are installed. Nothing else may be installed.
- Day 11's browser checks are in `day-11/orchestration/browser`.
- Day 11 recorded that Chrome crashes inside the Codex sandbox.
- Codex's sandbox write-protects Git metadata. In a test, requesting approval for a commit worked. Claude Code runs commands under its own automatic permission checks.
- A turn is stopped after 40 minutes. The run is limited to 5 hours and 60 turns in total.
- Both of you run on John's existing subscriptions, and usage limits are real.
