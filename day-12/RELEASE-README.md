# Day 11.2 — Santa's Workshop

Make, wrap and load 600 presents before midnight in this mobile-first Gingerbread Clockwork workshop. Hold a station's work button to repeat, or activate it with keyboard, mouse or touch. Hire elves and upgrade machines with the coins earned by loading presents.

This release is isolated under `day-11.2/`. The accepted `day-11/game` remains unchanged as the fallback.

## Play locally

From the repository root, with Node installed:

```text
node day-11.2/browser/serve.cjs
```

Open <http://127.0.0.1:8000>. Stop the server with Ctrl+C. No build, installation, paid service or network connection is needed. All artwork is included. Serving over HTTP gives local storage a consistent origin; opening `game/index.html` directly may have browser-specific storage behavior.

## Changes

- **F01: Continue playing.** First reaching 600 pauses for victory. Keep playing preserves every coin, elf, machine, queue and loaded present. The bonus shift has no target cap or midnight loss, and victory does not repeat. Finish shift opens a bonus summary; Keep playing resumes it. Play again resets the workshop.
- **F02: Stage transitions.** Stages are interpreted as both the existing production pipeline and game phases. Toys and presents briefly travel Make → Wrap → Load → sleigh; gingerbread doors mark start, victory/midnight and the first continuation. These decorations never capture input or delay state changes. Reduced motion suppresses travel and door animations, while retaining the existing reduced-motion treatment of work feedback.
- **F03: Local leaderboard.** The first time 600 is reached is recorded at the simulation's 100 ms precision, displayed in tenths. Enter exactly three letters or digits; lowercase is uppercased. Every first victory offers initials; saving is optional. A time outside the fastest ten is acknowledged without replacing faster records. The ten fastest times appear on the start and result screens. Ties retain insertion order. Continued play never changes the recorded time; an unsaved completion can still be entered from its bonus summary until Play again.

## Test

```text
node day-11.2/game/tests/run.js
node day-11.2/browser/run.cjs
```

The logic tests also run in `game/tests/index.html`. Browser checks require the environment-provided Playwright browsers and axe-core; no dependencies are added by this release. The browser runner serves a loopback-only site under a repository subpath, blocks external requests, leaves browser sandboxes enabled, writes `browser/results.json`, and exits nonzero on failure or a blocked check.

On PowerShell, select engines or checks and a separate report file with environment variables:

```powershell
$env:BROWSERS='firefox,webkit'
$env:CHECKS='continue-leaderboard,storage-blocked,storage-invalid,stage-motion'
$env:REPORT='focused-results.json'
node day-11.2/browser/run.cjs
```

Unset those variables for the full suite. Existing Day 11 browser checks are copied into this release, covering assets, layout, keyboard/touch, economy, win/loss, restart, timer, pause and accessibility. Additional checks cover continued production past midnight, immutable completion time, scores saved after continuation, reload persistence, blocked/invalid storage, animation cleanup and reduced motion. Full ordinary wins use visible UI controls with an accelerated clock. Boundary scenarios additionally seed the public state factory immediately below 600; they still use real core transitions and UI input.

Set `SCREENSHOTS=1` to capture the layout and end-state screenshots requested by checks into `browser/screenshots/`.

## Verification

Run on commit `cbe2348`. The release commit changes only this README and the reports in [`browser/evidence/`](browser/evidence/). Codex separately repeated the keyboard and accessibility checks on the same commit (`codex-keyboard-fix.json`).

| Tests | Result |
| :--- | :--- |
| Logic | 44 of 44 passed, including all 27 from Day 11 |
| Chromium, desktop and mobile | 37 of 37 passed |
| Firefox, desktop and mobile | 37 of 37 passed |
| WebKit, desktop and mobile | 37 of 37 passed |

An earlier full run on `a1f3498` failed one check, WebKit desktop keyboard, and it failed again when rerun alone. That rerun is kept as `before-fix-webkit-keyboard.json`. The cause was a real defect: after a dialog closed, the next Tab left the page. It is fixed, and `keyboard-after-dialogs` now covers it. The accepted Day 11 game has the same defect and was left unchanged.

## Limits

Scores live only in this browser and origin, with key `santas-workshop.day11-2.leaderboard.v1`. Clear that key in browser storage tools to reset them. Clearing site data, private browsing or changing the server's origin can remove or separate scores. Malformed records are ignored. When storage is blocked or full, scores remain in memory for the visit and the UI explains the limitation. This is a local casual-game leaderboard; it is editable in developer tools and has no remote identity or anti-cheat service. Storage is reread before saving, but simultaneous tab writes are not atomic.

Elapsed time counts active simulation play. Hidden tabs pause, and frame gaps over five seconds are treated as device suspension. Play again clears an unsubmitted time; saved leaderboard records persist. Only the fastest ten completions are retained.

Mobile tests emulate touch viewports; they do not replace a physical-device check. Playwright WebKit is not Safari. axe scans cannot establish complete accessibility; incomplete rules require human judgment. The Codex filesystem sandbox can crash browser tabs; verification may need an approved host-side invocation while preserving each browser's sandbox.
