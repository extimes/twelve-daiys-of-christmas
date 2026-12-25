# Package verification

Does this folder contain exactly what John accepted? **Yes.** Checked on December 24, 2026, by Claude Code while preparing the release.

| Check | Result |
| :--- | :--- |
| Files in `day-11.2/` at commit `85eaf3f`, compared with `day-12/` by SHA-256 | 33 of 33 identical |
| Game digest | `91de44baf93a61effadf23101a26085128946e8168e66fe71bfa3389cc0b347b`, as accepted |
| Extra files in `game/` | None: 22 in the candidate, 22 here |
| Logic tests on a copy of this folder | [44 of 44 passed](logic.txt) |
| Browser checks on a copy of this folder | 111 of 111 passed: [Chromium](chromium.json), [Firefox](firefox.json), [WebKit](webkit.json) |

**What changed in the move:** the folder name, and one file name. The candidate's `README.md` is here as [`RELEASE-README.md`](../../RELEASE-README.md), so its commands still say `day-11.2/`. Read that as `day-12/`.

**Added around the candidate:** the Day 12 README, the acceptance record, this folder and the experiment record. The experiment report, transcript and observer evidence are unedited.

**Commit numbers:** `85eaf3f` and the other commits named in these records are in a separate local repository, not this one. To check the files without it, use [`candidate-sha256.txt`](candidate-sha256.txt). From `day-12/`:

```text
sha256sum -c experiment/package/candidate-sha256.txt
```

The game digest is the SHA-256 of the sorted lines "path, space, file SHA-256", with paths relative to `game/`, joined by LF with no final LF. Day 11 used the same rule.
