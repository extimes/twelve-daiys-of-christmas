# Day 10: 10 Lords a-Coding | Santa's Workshop

## Mission

You are the autonomous implementation agent for an original family-friendly Christmas browser game, the culminating product of John's Twelve dAIys of Christmas series. Build, integrate, balance, and test a functional MVP. John is the product owner and final acceptance authority. ChatGPT will independently review the result afterward.

The experiment is whether a coding agent can turn a clear product specification and existing creative assets into working software. Document what actually happens; never fabricate results, time, cost, test passes, or token usage.

## Operating boundaries

- Work autonomously. Decide architecture, implement, test, and correct defects without requesting routine approvals. Ask John only for a genuine blocker, material scope change, or access/permission decision.
- Initial implementation timebox: 60 minutes of elapsed time. This is a target, not permission to claim completion or bypass tests. At the checkpoint preserve the working version and report remaining defects; do not launch another unbounded round.
- Work in day-10 on a local staging/day-10 branch of extimes/twelve-daiys-of-christmas. Inspect the repository and existing changes before touching files. Do not overwrite unrelated work, modify earlier experiments, push, publish, or enable hosting without explicit authorization.
- Prefer static vanilla HTML, CSS, and JavaScript. No backend, paid APIs, CDN dependencies, accounts, analytics, external services, or build tooling unless strictly essential. Use relative paths so the game works on GitHub Pages under a repository subpath.
- Keep the first playable version small, maintainable, and easy for another agent to inspect. No speculative features, extensive abstractions, or wholesale rewrites.
- Do not create material from proprietary games or seek substitute copyrighted game assets.

## Product specification (scope frozen)

**Objective:** Save Christmas by loading a target number of presents onto Santa's sleigh before departure. A playthrough lasts up to ten real minutes, represented as an accelerated Christmas Eve clock. Aim for a credible successful first playthrough in five to ten minutes, rather than an endless clicker.

**Production chain:** Manufacture -> Wrap -> Load. Three stations with buffers in between. A present may advance only if its preceding step has completed. The loaded total is cumulative and is distinct from intermediate inventory.

**Interaction:** The player can manually work each station, including before hiring its first elf. Hire elves at individual stations to automate their tasks. Buy increasingly capable machinery at each station to increase its production rate. Present the price and observable impact of upgrades before purchasing. No worker reassignment in MVP.

**Economy:** Loaded presents earn upgrade currency; intermediate work does not earn currency. Start with enough manual capability to complete and load the first present without spending anything. Prevent negative currency, negative inventory, double counting, and upgrades the player cannot afford. Do not require spending real money.

**Bottlenecks:** Different station capacities and upgrade choices cause constraints to shift. Faster upstream production should produce visible inventory buildup when downstream processing cannot keep up. Make the throughput consequence intuitive rather than requiring a tutorial on operations management.

**End states:** Win when the loading target is reached before departure; lose if departure arrives first. End the simulation on either result. Clearly explain progress or shortfall and provide a fresh restart. No ranking or score beyond the result, loaded total and elapsed/remaining time is required.

**Balance:** Choose and document initial target, per-click output, elf rates, machinery effects, costs, and income per loaded present. These constants are implementation decisions, not fixed product requirements. Use a single readable configuration. Demonstrate at least one realistic winning strategy using ordinary player actions, without debug cheats, and a plausible losing strategy. Avoid requiring rapid repetitive tapping or a perfect predetermined sequence. Aim for meaningful spending choices; loading should not generate unlimited currency independent of actual production.

**Out of scope:** Multiplayer, server integration, account system, leaderboards, save states, offline idle rewards, procedural generation, complex finances, worker reassignment, new art commissions, elaborate levels. Audio and video may be deferred to Day 11/12; no autoplay audio or artificial blockers if media assets are missing.

## Creative direction: Gingerbread Clockwork

The workshop is a giant handmade wind-up wooden toy/music box brought to life. Warm, cozy storybook cartoon art, chunky painted wood, felt, polished brass gears, red/cream candy-stripe accents, warm lantern light from the upper left and cool blue moonlight from the right. Original peg-doll Santa and elves. Maintain the selected art direction; do not redesign it.

Palette:
- Lantern Gold #F5B841 (interactive highlights, currency)
- Holly Red #C8342F (ribbons, primary controls)
- Pine Green #2F7D5B (success, elves)
- Gingerbread Brown #A0613A (wood)
- Midnight Ink #1F2A44 (outlines, dark panels)
- Cream Frost #FFF4E2 (highlights, light text)

Use approved Day 6 artwork from the repository where available: three-tier workshop environment, Santa, elf, basic workbench, presents/resource icon sheet, and overengineered automated station. Inspect filenames, actual assets, and README(s); do not assume filenames or paths. Reuse the existing visual assets, preserve proportions and original style, and avoid editing originals. Copy only necessary files into the deployable game if required. Treat existing Day 7/9 media as optional.

Use warm, clear interface controls and typography. On mobile, prioritize the countdown, target, station actions, inventory and upgrade controls. Artwork supports gameplay, not the reverse. If an asset is unavailable, use a simple CSS-styled fallback and record the omission; do not generate replacement art or block the build. Record actual asset provenance.

## Engineering and UX acceptance criteria

1. Game opens locally via a simple static server and uses only relative asset references. No required external network calls.
2. Three labeled stations support manual operation and all transfers respect upstream availability.
3. Hiring an elf causes its station to produce automatically at a documented rate when input exists.
4. Machinery purchases increase effective throughput; all purchases require sufficient earned currency.
5. Buffers, loaded/target progress, currency, costs and clock are visible and update accurately.
6. Constraints visibly shift or inventory accumulates when capacities are unbalanced.
7. Countdown reaches departure in ten minutes of active real elapsed play. Use elapsed-time accounting rather than assuming intervals fire precisely; document background-tab handling. Resolve win/timeout consistently at the boundary and stop production and purchasing after an end state.
8. Victory and defeat are reachable, clearly displayed, and restart resets all state, including clock and any automation.
9. Game works without hover or keyboard-only actions on small touchscreens (test 360px width) and desktop; no horizontal overflow or hidden essential controls. Buttons have clear labels and adequate touch targets; keyboard focus visible, color not the only status cue, motion restrained.
10. Relevant available approved art is integrated without distortion or broken links.
11. Deterministic logic tests cover start/restart, input starvation, conservation of presents, currency accrual and overspending, automation rates, machinery effects, bottleneck accumulation, win/lose boundary, and frozen terminal state. Use built-in tools or a minimal dependency-free runner.
12. Prove a normal winning path and losing path with reproducible action/timing evidence. Simulation is acceptable for balance tests but identify simulated versus manually played results. Attempt live desktop and mobile testing if a browser is available; report unverified visual criteria rather than claiming passes.

Prefer pure state transitions and an independently testable simulation, with rendering and timing separated. Actual architecture remains your decision.

## Deliverables and evidence

Place the static entry point at day-10/index.html, with supporting code, assets, and tests within day-10. Keep this file unchanged as the original experiment prompt.

- README.md: executive-accessible purpose and result, local launch instructions, controls, rules, deployment-ready path, architecture summary, balance parameters, tests and known limitations. Include an optional technical section.
- Source files and test runner.
- EXPERIMENT.md: starting conditions, actual commands/checks performed, decisions, observed results, number and nature of human interventions, defects, changes, and remaining work. Record available timing/token/cost evidence only if actually available; otherwise mark not captured. Do not infer provider billing from token estimates.
- Preserve an identifiable first working snapshot locally (commit only if John has authorized local commits, otherwise report its exact working-tree status). Do not push.
- Final concise handoff: playable location and command, acceptance checklist with PASS/FAIL/NOT TESTED and evidence, exact test results, balance strategy, known gaps, and recommendation for Day 11. Distinguish implemented from tested and environmental limitations from product defects.

## Start now

Inspect the local repository and approved assets; establish a minimal implementation plan; build a playable vertical slice of manufacture, wrap and load; add economy and upgrades; validate terminal states and balance; integrate the art and responsive controls; run tests; document results. Use judgment within constraints and stop at the checkpoint if unfinished. Do not ask product questions already answered here.
