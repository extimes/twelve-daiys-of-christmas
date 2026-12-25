# Product Owner acceptance record: Day 11.2, published as Day 12

## Decision

**ACCEPT**

| | |
| :--- | :--- |
| Decided by | John Zak, Product Owner |
| Recorded | December 24, 2026, by Claude Code from John's written decision |
| Release candidate | `85eaf3f04f98623603cdec13b02b1a914ea185ad2521780d7b953c36f8560c0c` |
| Game SHA-256 | `91de44baf93a61effadf23101a26085128946e8168e66fe71bfa3389cc0b347b` |
| Fallback | Accepted [Day 11 game](../day-11/), `cff01656…`, unchanged |

In John's words:

> I have personally played through the Day 11.2 release candidate and consider it good enough to ship.

> The indefinite bonus gameplay after reaching 600 presents is accepted.

John named no exceptions and asked that the documented testing limitations be preserved. They are listed below.

## Two kinds of evidence

They are kept apart because neither replaces the other.

### 1. John's gameplay validation

John played through the candidate and judged it good enough to ship. That is a person's judgment of the game as played.

**Not recorded:** the device, the browser, the number of games, and which individual features were checked. This record does not assume any of them. In particular, it is not evidence of a real-phone, Safari or screen reader test.

**After release:** on December 24, 2026, John reported testing the public GitHub Pages site in Chrome on Android and Chrome on Windows. The phone model, software versions and features checked were not recorded. This came after the acceptance decision and was not part of its basis.

### 2. Automated test results

Run by AI agents and scripts, with no human judgment. Full games used an accelerated clock.

| Run by | Tested | Logic | Browser |
| :--- | :--- | :--- | :--- |
| Claude Code, delivery team | Commit `cbe2348`, same game files | 44 of 44 | 111 of 111 |
| Codex, delivery team | Commit `cbe2348`, keyboard and accessibility only | 44 of 44 | 12 of 12 |
| Claude Code, observer | Commit `85eaf3f` | 44 of 44 | 111 of 111 |
| Claude Code, release packaging | This `day-12/` folder | 44 of 44 | 111 of 111 |

Browser runs cover Chromium, Firefox and WebKit at desktop and phone size. Earlier runs did not all pass; the failures are kept and explained in the [experiment record](experiment/EXPERIMENT.md).

## Acceptance criteria

The results below come from the automated checks and the observer's review, not from John's play-through.

| Backlog item | Evidence | Result |
| :--- | :--- | :--- |
| **F01** Option to continue after 600 | Keep playing button on the victory screen | Met |
| Progress kept | Logic tests, and browser checks | Met |
| No repeated victory screens | Logic test runs 30 more minutes with no second win | Met |
| **F02** Brief, thematic animations | Gingerbread doors (0.75 s) and travelling parcels (0.45 s) | Met |
| Play stays responsive | Animations ignore input and never delay the game | Met |
| Reduced motion | Doors and parcels are switched off | Met |
| **F03** Time to first reach 600 | Stored once, shown to a tenth of a second | Met |
| Three-character initials | Exactly three letters or digits | Met |
| Top 10 saved in the browser | Blocked, full and invalid storage also tested | Met |
| Shown on start and victory screens | Browser checks and screenshots | Met |
| Extra play does not change the time | Logic and browser checks | Met |

## Choices the agents made

| Choice | John's decision |
| :--- | :--- |
| Continued play never ends. Midnight no longer applies after 600, and the player leaves with Finish shift | **Explicitly accepted** |
| "Stages" covers both the three stations and the phases of the game | Accepted with the release, not commented on separately |
| Every win asks for initials, even outside the top 10, where the time is not kept | Accepted with the release, not commented on separately |
| Result buttons ignore the first half second, to prevent accidental taps | Accepted with the release, not commented on separately |

## Documented limitations

- **Not verified:** Safari, iPhones, a screen reader, and some text contrast. Automated phone checks used emulated screens, and Playwright WebKit is not Safari. At acceptance, no real-phone test was recorded; John has since tested on Android, as noted above.
- **No WCAG compliance claim is made.**
- **The "+1" pop-up is still hard to read on mobile** ([D11-005](../day-11/issues/D11-005.md)). It was not in this scope.
- **One browser check can fail by chance.** The observer traced it to a timing flaw in the check, not the game.
- **One Firefox page crash is unexplained.** It happened once in an interrupted run and did not recur.
- **The Day 11 fallback has a keyboard defect.** In WebKit, Tab can leave the page after a dialog closes. It is fixed in this release only.
- Scores can be edited in browser tools and exist only in one browser on one device.

## What this does not authorize

This record accepts the release. Pushing and deploying need John's separate approval.

Evidence: [experiment record](experiment/EXPERIMENT.md) · [collaboration transcript](experiment/TRANSCRIPT.md) · [package verification](experiment/package/README.md) · [release README](RELEASE-README.md)
