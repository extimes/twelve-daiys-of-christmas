# D11-002/D11-003: final QA gate correction

No model inference, installation, push or deployment was performed. Independent review of this change is pending.

## Diagnosis of run 20261223T152650722Z-2cbf1535

The final QA gate exempted a failing record only if its name was exactly `<issue>-before`. Regression QA recorded six historical failures for D11-QA-001: one with that name and five with a suffix, such as `D11-QA-001-before-chromium-result`. The five were counted as current failures. All six are byte copies of host failures on the pre-fix candidate 01d0cd72, and the same six checks pass on cff01656.

The old rule was also too weak: it trusted the name and never looked at the evidence.

## New contract

A failing record is historical only if all of these hold. Otherwise it is a current failure, and the run stops with the reason.

1. Its name is `<issue>-before` or `<issue>-before-<case>`, the issue is known, and QA does not report it as still open.
2. Exactly one matching `-after` record exists, and it passed.
3. Both cite JSON records of the same check: failed before, passed after.
4. The failure's candidate hash belongs to a pre-fix snapshot assigned to that issue. The snapshot is re-hashed.
5. The pass covers the current candidate; the failure does not.
6. For a check the host ran, both files must be byte-identical to the host's own records, and the pass must come from its latest run.

Marking a defect verified now requires the same proof. For a check the host did not run, the record is written by QA, so the host can verify its candidate and snapshot hashes but not the observation itself.

## Continuation

`-ContinueFrom <run>` creates a new run that reads the stopped one in place. It checks every recorded file against its binding, checks game/ against the tested hash, and replays all gates. Then it can dispatch only packaging and final review. Anything else stops it. It inherits the used remediation cycle and quota waits, and has its own deadline of at most six hours.

## Validation

- -ValidateOnly 20261223T161628113Z: 47 passed, 0 failed. This includes 24 single-condition violations of the contract, each rejected for its own reason, and a disguised current failure that stops both the original run and its continuation.
- The corrected launcher continued a copy of the real recorded run with fake CLIs. All gates passed, only devops-package and reviewer were dispatched, and the result was HOLD with accessibility as the gap. The recorded run was unchanged.

Real Codex behavior in the two remaining stages has not been exercised.

## Separate observation: intermittent host check

The browser-only run 20261223T145544172Z-64a2ed0a recorded play-win as failed in Chromium and Firefox mobile ("Coins were taken for an unaffordable upgrade"). Both passed on immediate repeat and in both later host runs. The likely cause is the check: it reads the button as unaffordable, then the click first credits work already done, which can make the upgrade affordable. This is not proven, and the check was not changed.
