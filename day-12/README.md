# 🥁 Day 12: 12 Drummers Drumming

**Theme:** Self-organizing AI agents from two vendors  
**Built:** December 23, 2026, as "Day 11.2"  
**Tools:** Claude Code (Opus 5.6) and Codex CLI (GPT-6.1 Sol), on existing paid subscriptions

## 🎮 [Play Santa's Workshop](https://extimes.github.io/twelve-daiys-of-christmas/day-12/game/)

Free, in your browser, with nothing to install. **Merry Christmas!** 🎄

<img src="experiment/observer/4-bonus.png" alt="Santa's Workshop on a phone-sized screen, in the bonus shift after loading 600 presents" width="300">

## The Takeaway

On Day 11, we told each AI agent what its job was. This time we gave Claude Code and Codex the same brief, made them equals, and let them work out the rest.

- **They split the work in under a minute** and delivered three features in 21 and a half minutes.
- **They disagreed once and settled it themselves.** Codex held to the wording of the brief, and Claude Code changed its code.
- **Testing found a real defect that their reviews had missed.** The accepted Day 11 game has it too.
- **The run stopped once,** because of a fault in our message dispatcher, not in their work.
- **A person made the call.** John played the game and [accepted it](PRODUCT-OWNER-ACCEPTANCE.md).

This was one small game, one run and a clear brief. It does not show how the approach scales.

## How to play

Load **600 presents** before midnight, ten real minutes away. Make, wrap, then load. Loaded presents earn coins, which hire elves and buy machines. Spend them where the line is slowest.

New since Day 11:

| Feature | What it does |
| :--- | :--- |
| **Keep playing** | After 600, carry on for as long as you like. Finish shift ends it |
| **Transitions** | Gingerbread doors open and close, and parcels travel between stations |
| **Leaderboard** | Your ten fastest times to 600, with three-character initials |

Scores stay in your browser on your device. Nothing is sent anywhere, and there is no shared leaderboard.

## Who checked what

| Check | By | Result |
| :--- | :--- | :--- |
| Playing the game | John | Good enough to ship |
| Public site in Chrome, on Android and Windows | John | Tested after release |
| Logic tests | Scripts | 44 of 44 passed |
| Browser checks: 3 engines, desktop and phone size | Scripts | 111 of 111 passed |
| Published files match the accepted ones | Script | [33 of 33 identical](experiment/package/README.md) |

## What it means for business

- **Agents from different vendors can work as peers** when the brief is clear and the rules for sign-off are strict.
- **Peer review is not testing.** Six reviews reported no blocking defects. Running the game found the real one.
- **A pass can be luck.** The same keyboard check passed for one agent and failed for the other. The failure was the one worth following.
- **The plumbing still needs watching.** For the second day running, our own infrastructure stopped the run.

## Known limitations

- **Not tested:** Safari, iPhones, or a screen reader. Automated phone checks used emulated screens.
- **No WCAG compliance claim.** Some text contrast could not be judged automatically.
- **The "+1" pop-up is still hard to read on mobile** ([D11-005](../day-11/issues/D11-005.md)).
- Clearing your browser data clears your scores. Anyone can edit their own scores in browser tools.

The [acceptance record](PRODUCT-OWNER-ACCEPTANCE.md) has the full list.

## 🎬 AI-Produced Launch Trailer

The final publication asset extended the experiment beyond software delivery into autonomous browser interaction and media production.

ChatGPT was given the public game URL and instructed to play Santa's Workshop, capture actual gameplay and assemble a LinkedIn-ready promotional video.

Without human assistance during gameplay, ChatGPT:

- Manufactured, wrapped and loaded presents.
- Hired elves and upgraded production equipment.
- Responded to operational bottlenecks.
- Reached 600 presents in **6 minutes, 35.3 seconds**.
- Recorded its leaderboard entry using the initials `GPT`.
- Continued into bonus gameplay, finishing with 618 presents.
- Captured 34 screenshots and assembled a 20-second promotional video.

### Results and Evidence

| Metric | Result |
| :--- | :--- |
| Presents required | 600 |
| Time to completion | 6:35.3 |
| Final production | 618 presents |
| Screenshots captured | 34 |
| Trailer duration | 20 seconds |
| Video format | MP4, 1080 × 1350 |

![ChatGPT's winning leaderboard entry](./media/030-leaderboard.jpg)

- [Watch the launch trailer](./media/day-12-santas-workshop-trailer.mp4)
- [Download the original gameplay screenshots](./media/day-12-gameplay-screenshots.zip)

The trailer is an edited montage of authentic screenshots captured during a successful playthrough, rather than continuous screen-recorded footage. No gameplay results were fabricated.

### Enterprise Implications

This final experiment demonstrates how AI can interact with a deployed application, observe its behavior and transform those observations into a publication-ready asset.

Potential enterprise applications include product demonstrations, training materials, release communications, workflow documentation and customer onboarding.

The experiment also illustrates the importance of preserving source evidence and distinguishing observed behavior from generated content.

<details>
<summary><strong>⚙️ Technical section</strong></summary>

| Path | Purpose |
| :--- | :--- |
| `game/` | The accepted game and its logic tests |
| `browser/` | Browser checks, a local server, and the delivery team's saved results |
| [`RELEASE-README.md`](RELEASE-README.md) | The agents' own README, unedited. Where it says `day-11.2/`, read `day-12/` |
| [`PRODUCT-OWNER-ACCEPTANCE.md`](PRODUCT-OWNER-ACCEPTANCE.md) | John's decision, and what it rests on |
| [`experiment/EXPERIMENT.md`](experiment/EXPERIMENT.md) | The full report: decisions, defects, time and token use |
| [`experiment/TRANSCRIPT.md`](experiment/TRANSCRIPT.md) | Every message between the agents, word for word |
| `experiment/orchestration/` | The brief, the protocol and the message dispatcher |
| `experiment/observer/` | Independent test runs, including the ones that did not pass |
| `experiment/package/` | Proof that this folder matches the accepted candidate |
| `manifest-sha256.txt` | Hashes of the published files |

**Play locally** (needs Node), from the repository root, then open <http://127.0.0.1:8000>:

```text
node day-12/browser/serve.cjs
```

**Test:**

```text
node day-12/game/tests/run.js
node day-12/browser/run.cjs
```

The browser checks need `playwright`, its three browsers and `axe-core`, which are not included.

`observer-purchases.cjs` and `observer-stale.cjs` are kept as they were run. They expect the original `day-11.2/` folder name.

The raw event log stays on John's computer. The transcript is generated from it.

</details>
