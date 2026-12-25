#!/bin/bash
# Offline dispatcher tests. Usage: test-dispatch.sh <empty scratch dir>
here=$(cd "$(dirname "$0")" && pwd -W); base=$1; mkdir -p "$base"; base=$(cd "$base" && pwd -W)
one() { sc=$1; r=$base/$sc; mkdir -p "$r/control" "$r/wt"; git init -q --bare -b main "$r/repo.git"
 git clone -q "$r/repo.git" "$r/seed" 2>/dev/null; ( cd "$r/seed"; mkdir scope; echo a > scope/a; echo b > b; git add .; git -c user.name=t -c user.email=t@t.invalid commit -qm base; git push -q origin HEAD:main )
 B=$(git -C "$r/repo.git" rev-parse main); git -C "$r/repo.git" config user.name t; git -C "$r/repo.git" config user.email t@t.invalid; git -C "$r/repo.git" branch release
 for a in claude codex; do git -C "$r/repo.git" worktree add -q -b $a "$r/wt/$a" main; done; echo x > "$r/control/c.txt"
 cat > "$r/config.json" <<J
{"team":"$r/team","control":"$r/control","repo":"$r/repo.git","base":"$B","scope":"scope","releaseBranch":"release","protectedBranches":["main"],"protectedRepos":{},"controlFiles":["c.txt"],
"worktrees":{"claude":"$r/wt/claude","codex":"$r/wt/codex"},"fake":"$here/fake-agent.js","settleMs":300,"pollMs":100,"turnMinutes":1,"runHours":0.02,"maxTurns":20}
J
 FAKE_SCENARIO=$sc FAKE_ROOT=$r timeout 60 node "$here/dispatch.js" run "$r/config.json" > "$r/out.txt" 2>&1; }
for s in flow noack scope tamper escalate crash; do one $s & done; wait
has() { if grep -qE "$2" "$base/$1/${3:-control/events.jsonl}"; then echo "PASS $1: $4"; else echo "FAIL $1: $4"; tail -5 "$base/$1/out.txt"; bad=1; fi; }
has flow '"event":"complete"' '' 'completes when both sign off the release head'
has flow '"event":"duplicate-ignored"' '' 'identical resend is ignored'
has flow '"event":"rejected"' '' 'malformed file is rejected and reported'
[ "$(grep -c '"subject":"hello"' "$base/flow/control/events.jsonl")" = 2 ] && echo "PASS flow: each greeting delivered once" || { echo FAIL flow greeting count; bad=1; }
[ -n "$(ls "$base/flow/team/decisions")" ] && echo "PASS flow: decision filed" || { echo FAIL decision; bad=1; }
[ "$(grep '"turn-start"' "$base/noack/control/events.jsonl" | grep -c 'M-0001')" = 2 ] && echo "PASS noack: unacknowledged mail offered exactly twice" || { echo FAIL noack; bad=1; }
has noack 'both agents idle' '' 'stall stops the run after two status messages'
has scope 'guardrail: codex changes files outside scope' '' 'out-of-scope commit stops the run'
has tamper 'Event log was changed' out.txt 'log tampering stops the run'
has escalate 'waiting for John' '' 'escalation waits for John'
has crash 'failed twice in a row' '' 'repeated failure stops the run'
# restart: reply after an escalation, then continue from the log
r=$base/escalate; echo "Answer" > "$r/a.md"; c=$(wc -l < "$r/control/events.jsonl")
node "$here/dispatch.js" reply "$r/config.json" "$r/a.md" > /dev/null; FAKE_SCENARIO=quiet FAKE_ROOT=$r timeout 60 node "$here/dispatch.js" run "$r/config.json" >> "$r/out.txt" 2>&1
tail -n +$c "$r/control/events.jsonl" | grep -q '"resumed_session":"t-codex"' && [ "$(grep -c '"subject":"Mission available"' "$r/control/events.jsonl")" = 2 ] && echo "PASS restart: resumes sessions without repeating messages" || { echo FAIL restart; bad=1; }
exit ${bad:-0}
