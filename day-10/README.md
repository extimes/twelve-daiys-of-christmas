# 💻 Day 10: 10 Lords a-Coding

**Theme:** Autonomous coding agents  
**Built:** Tuesday, December 22, 2026  
**Tool:** Claude Code (Opus 5.6)

## The Takeaway

We gave a coding agent a product specification and the Day 6 artwork. It returned a playable browser game, **Santa's Workshop**, with tests and evidence.

![Santa's Workshop during a winning game](evidence/desktop-midgame.png)

Load **600 presents** before Santa leaves at midnight, ten real minutes away. Presents are made, wrapped, then loaded. Spend what you earn where the line is slowest. Speeding up the wrong station only grows the pile in front of the next one.

This is a tested first version, revised once after feedback from John. John has not yet accepted it.

## Play it

Open `index.html` in a browser. To use a local server on Windows, with nothing to install:

```powershell
cd day-10
powershell -ExecutionPolicy Bypass -File serve.ps1
```

Then open <http://localhost:8010/>. Any other static server works too.

**Hosting:** the game is static and uses only relative paths, so `day-10/` can be served from GitHub Pages under a repository subpath. Hosting has not been enabled or tested.

## How to play

- **Work:** tap Make, Wrap or Load, or hold the button to keep working. You have one pair of hands, so only one station at a time. With a keyboard, use Tab and Enter.
- **Earn:** each loaded present pays 5 star coins. Making and wrapping pay nothing.
- **Hire elves:** each one works its station automatically, up to six per station.
- **Buy machines:** each one speeds up that station's elves and your own hands there.
- **Win** by loading 600 before departure. **Lose** if midnight comes first. Either result stops the workshop, and Play again starts from zero.
- Switching to another tab pauses the clock.

## Balance

All values are in `CONFIG` at the top of [`js/game.js`](js/game.js).

| Setting | Make | Wrap | Load |
| :--- | ---: | ---: | ---: |
| Presents per second, per elf | 0.20 | 0.25 | 0.30 |
| First elf (each further elf costs 1.5×) | 25 | 30 | 35 |
| Machines: ×2, ×3, ×5 | 120, 350, 800 | 120, 350, 800 | 120, 350, 800 |

One hand action takes 0.7 seconds and moves 1 present, multiplied by the machine.

These are **simulated** players using ordinary actions at a human pace:

| Player | Result |
| :--- | :--- |
| Attentive: upgrades the slowest station | Won at 5:20 |
| Impulse buyer: always takes the cheapest offer | Won at 6:20 |
| Relaxed first-timer: works every 2 s, shops every 8 s | Won at 7:31 |
| Hands only: never buys anything | Lost with 248 loaded |
| Toy hoarder: spends only on Manufacture | Lost with 364 loaded, 1,146 toys stuck at Wrap |
| Stops after one elf per station | Lost with 132 loaded |

**A strategy that wins:** hire one elf at each station in the first minute. After that, buy for whichever station has the lowest speed, and use your hands on the biggest pile.

## Known limitations

- Real phones, Safari and Firefox are untested. Browser checks used Chrome, with a 360 px emulated touchscreen.
- Difficulty comes from simulated players. Real first-timers may be slower.
- No sound, and progress is not saved. Refreshing starts over.
- A loading crew partly covers the sleigh.
- If a visible page freezes for more than 5 seconds, that gap is treated as sleep and not charged to the clock.

<details>
<summary><strong>⚙️ Technical section</strong></summary>

| Path | Purpose |
| :--- | :--- |
| `js/game.js` | All rules and balance. Pure state transitions: no DOM, timers or randomness |
| `js/ui.js` | Drawing, input and the real-time clock |
| `tests/` | Logic tests, scripted players and balance report |
| `evidence/` | Saved results, including the original balance run |
| `tools/cutouts.html` | Makes the transparent art copies |
| `serve.ps1` | Local server for Windows |

**Time** comes from `performance.now()` differences, processed in fixed 100 ms steps, so the result does not depend on frame rate. A win is checked before a timeout: a present loaded in the final step counts.

**Tests:** `node tests/run.js` and `node tests/balance.js --log`. Without Node, open `tests/index.html` for the logic tests, or use VS Code's bundled runtime:

```powershell
$env:ELECTRON_RUN_AS_NODE='1'; & "C:\Program Files\Microsoft VS Code\Code.exe" tests/run.js | Out-String; Remove-Item Env:ELECTRON_RUN_AS_NODE
```

**Artwork** comes from `day-06/assets/`; the originals are unchanged.

| Game file | Source | Change |
| :--- | :--- | :--- |
| `workshop.webp` | `workshop.webp` | Exact copy, cropped by CSS to one floor per station |
| `santa.webp`, `elf.webp`, `workbench.webp` | Same names | Background removed, scaled down |
| `station.webp` | `automated-station.webp` | Background removed, scaled down |
| `icon-coin`, `icon-gears`, `icon-present`, `icon-wood` | `resources.webp` | Cut from the sheet, background removed, scaled down |
| `icon-toy.webp` | `workbench.webp` | Crop of the toy train, because the sheet has no unwrapped toy |

No Day 7 or Day 9 media is used.

</details>
