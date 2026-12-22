# Day 10 experiment record

## Starting conditions

- Started 2026-12-22 00:42 EST on local branch `staging/day-10`. `day-10/` held only `CLAUDE.md`.
- Agent: Claude Code, model Opus 5.6, on Windows 11.
- Node and Python were not installed. VS Code's bundled runtime (Node 24.21) and Chrome 159 were used instead. Nothing was installed.
- All six approved Day 6 assets were found in `day-06/assets/`.

## Timeline

| Time (EST) | Event |
| :--- | :--- |
| 00:42 | Repository and art inspected; rules engine and scripted players written; first balance run |
| Before 00:47 | Plan mode switched on; work paused, plan written and approved |
| 00:47 | Building resumed: art, UI, local server, balance change |
| 00:51 | Playable in Chrome; logic and browser checks running |
| 00:54 | Fixes made, checks rerun, documents started |
| 01:02 | Ten-minute real-time check finished |

## Human interventions

1. The initial instruction to execute `CLAUDE.md`.
2. Plan mode was switched on, which paused the work.
3. John approved the plan, with directions: UI and art first, no repeated tuning, keep the original simulation results.

4. After trying the first version, John reported a broken picture on the end screen, and asked for the workshop to run top to bottom with the generators on the right.

Automated messages also asked for slow checks to run in parallel. No code, art or balance values were supplied by a person.

## Decisions

- Plain scripts instead of modules, so the game also opens straight from disk.
- One shared pair of hands with a 0.7 s action, plus hold to work, so fast tapping gives no advantage.
- Machines multiply both elf speed and hand output, so a machine is never a wasted purchase at an unstaffed station.
- A hidden tab pauses the game.
- Transparent copies of the Day 6 art were made by script. Nothing was redrawn.

## Balance: original and final

The first run won too quickly for the five-to-ten-minute goal. It was changed once: target 500 to 600, slower elves, dearer machines. No further tuning was done.

| Simulated player | Original | Final |
| :--- | :--- | :--- |
| Attentive | Won 4:10 | Won 5:20 |
| Impulse buyer | Won 4:58 | Won 6:20 |
| Relaxed first-timer | Won 6:00 | Won 7:31 |
| Hands only | Lost, 248 of 500 | Lost, 248 of 600 |
| Toy hoarder | Lost, 366 of 500 | Lost, 364 of 600 |
| One elf per station | Lost, 162 of 500 | Lost, 132 of 600 |

Full logs, with every purchase and its time: [original](evidence/balance-1-original.txt), [final](evidence/balance-2-final.txt).

## Checks and observed results

| Check | Type | Result |
| :--- | :--- | :--- |
| `tests/run.js` in the VS Code runtime | Automated logic | 27 passed, 0 failed ([log](evidence/logic-tests.txt)) |
| `tests/index.html` in Chrome | Automated logic | 27 passed, 0 failed |
| Win at 360 px, script clicking the real buttons | Browser, clock ×20 | Won with 600 loaded, about 5:25 used |
| Win at 1280 px, same method | Browser, clock ×20 | Won with 600 loaded |
| Loss at 1280 px, spending only on Make | Browser, clock ×20 | Lost; pile-up at Wrap shown |
| End state ignores further clicks; Play again resets | Browser | Passed after both a win and a loss |
| Touch tap, touch hold, Enter key | Browser, real time | Passed |
| Hidden tab for 3 s | Browser, simulated event | Clock did not move, then resumed |
| 360 px layout | Browser | No sideways overflow, clipped labels, distorted images or buttons under 44 px |
| Opened from disk, and under a `/day-10/` subpath | Browser | Both worked with no broken images |
| Idle game to departure | Browser, real time | Lost after 600.021 s of wall-clock time, target 600 s. This page loaded before defect fixes 2 to 5; the clock code did not change |
| Game console errors, failed or external requests | Browser | None seen |

Browser log: [browser-checks.txt](evidence/browser-checks.txt). Screenshots were inspected by the agent: [mobile win in progress](evidence/mobile-360-midgame.png), [desktop win in progress](evidence/desktop-midgame.png), [desktop defeat](evidence/desktop-defeat.png). Overlapping "+2" labels in them come from the ×20 clock.

The Chrome driver script was temporary and is not in the repository. The logic and balance runs can be repeated from `tests/`.

## Defects found and fixed

1. On phones, the three work buttons were about 650 px of scrolling apart. They are now docked at the bottom.
2. Releasing a held button added one extra action.
3. Time used plus time left could add up to 10:01.
4. A visible band appeared in the page background below the cards.
5. "Load 2 presents" wrapped on small screens, and cards changed height as counts grew.
6. Cream patches were left between the legs in the character cutouts.

## Not captured

Token usage and cost were not captured.

## Remaining work

- John's acceptance playthrough, and first-time players to confirm the difficulty.
- A real phone, plus Safari and Firefox.
- A screen reader check.
- Hosting on GitHub Pages, once authorised.
- Optional: move the loading crew so it does not cover the sleigh.

## Revision after John's feedback

- **Broken end picture: reproduced and fixed.** The agent had stopped its test server at 01:02. Some pictures were only requested when first needed, so they failed. Cutting the connection right after Start broke four pictures. All pictures are now in the page from the start. Repeating the test for wins at 360, 1000 and 1280 px and a loss at 1280 px gave no broken pictures.
- **Layout.** From 1000 px wide, the stations stack top to bottom (Manufacture, Wrap, Load), with the workshop floor on the left and elves and machines on the right. Narrower screens keep the stacked cards with docked work buttons.
- Rules and balance did not change. All 27 logic tests passed again, along with the touch, keyboard, pause and layout checks. The ten-minute real-time run was not repeated, because the clock code did not change.
