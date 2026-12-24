# Contrast findings that need human review

Status: **unresolved**. Nothing here is a pass. Candidate cff01656515170dcd3c2679d3e23c3bc46bd107ef0b079fdf99af99e8ae488f6.

axe reported no violations in Chromium, Firefox or WebKit, but could not decide color contrast (WCAG 1.4.3 AA: 4.5:1 for normal text) for the elements below. The reason is the same each time: another element overlaps the text, so its background could not be determined. The introduction and result dialogs had no such findings. The results are identical in all three engines.

## Elements

| View | Element | Text and background in the stylesheet | Nominal ratio |
| --- | --- | --- | --- |
| Both | Santa's message (`#note`) | #1F2A44 on #FFF4E2 | 13.10 |
| Desktop | Manufacture status badge (`.status`), "By hand only" | #FFF4E2 on #1F2A44 | 13.10 |
| Mobile | Manufacture and Wrap: heading, waiting count, and the label and value for elves, speed and machine (8 each) | #1F2A44 on #FFF4E2 | 13.10 |
| Mobile | Load: heading | #1F2A44 on #FFF4E2 | 13.10 |

Desktop: 2 elements. Mobile: 18. **The run's check files list only 5 for mobile**, because the harness kept the first five of each finding. An extra local scan of the same candidate on 2026-12-23 gave the full list. That scan is not part of the run's evidence. The harness now records up to 40 elements and the total.

The ratios are calculated from the CSS colors, not measured on screen. They suggest a comfortable margin but do not prove what is behind the text when it is drawn.

## What a person should check

1. Desktop and 360 px mobile: the listed text sits on its plain cream or navy background, with no artwork, badge or dock behind or over it.
2. Mobile: scroll the page. Text passing under the fixed work-button dock and sticky header is hidden cleanly, not left half readable.
3. States the scan never saw, because it ran only at the start of a shift: green "Working" badge (nominal 6.02), red "Piling up" badge (nominal 5.86), last-minute clock, affordable Buy buttons, and the "+1" pop over the red button.

Record who checked, the date, the candidate hash, the browser and the result for each item. Until then accessibility stays blocked and the recommendation stays on HOLD.
