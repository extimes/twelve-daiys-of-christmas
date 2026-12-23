# D11-004: package manifest correction

No model inference, installation, push or deployment was performed. Independent review of this change is pending.

## Diagnosis of run 20261223T165154527Z-4b3e7593

Packaging itself succeeded: stage 07-devops-package-c1 is complete, bound and checkpointed. The host then stopped in Confirm-Package, at orchestration/run-delivery.ps1:533 as it stood then:

    foreach ($entry in $manifest) {
        if ($listed.ContainsKey($entry.path)) { throw 'Duplicate manifest path.' }

It expected manifest.json to be an array of {path, sha256}. Codex wrote an object: {candidate_sha256, algorithm, candidate_hash_rule, files: [{path, sha256}, ...]}. The loop therefore ran once, on the object itself, which has no path. The first package (run 20261223T040317458Z-174683c8) used the plain array. The role instructions never defined the layout, so both were reasonable.

The agent response, evidence binding and continuation state were not at fault.

## Correction

- Read-PackageManifest accepts exactly those two layouts. The object must also name the tested candidate hash and, if it names an algorithm, SHA-256. Every entry needs a path and a 64-digit hash; duplicates are rejected. The archive bytes and the manifest are still each compared with the full tested game tree.
- agents/roles.json now defines the manifest layout.
- A stopped run records blocker_location (script, line, statement, call path) in state.json and events.jsonl, and prints it.
- -ContinueFrom also accepts a run that stopped directly after packaging, including one that is itself a continuation. Inherited stages must equal their original records, and every run in the chain must be unchanged at the start and the end.

## Validation

- orchestration/fixture-manifest.json is a byte copy of the recorded manifest. Its entries rebuild candidate hash cff01656. Eleven malformed variants are rejected, and three that differ from the candidate are detected.
- A simulation repeats the real history: gate stop, continuation, the recorded error with the old reader and its reported line, then a continuation that reuses the package and dispatches only the final reviewer, across a usage-limit resume.
- 20261223T173423552Z: 49 passed, 1 failed. The failure was in the new test, whose copy of the old loop was incomplete. Kept as recorded.
- After correcting that test, the suite ran as two halves in parallel on copies: 20261223T173809144Z (31 passed) and 20261223T173809168Z (36 passed). They share 17 basic checks: 50 distinct checks, 0 failed.
- The corrected launcher continued a copy of the real recorded runs with fake CLIs: package verified, only reviewer dispatched, HOLD with accessibility as the gap.

Real Codex behavior in the final review has not been exercised.
