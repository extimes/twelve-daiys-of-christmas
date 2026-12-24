// D11-002: offline stand-in for the Codex and Claude CLIs. Test use only; no model or network access.
// Behavior per role and attempt comes from SIM_DIR/scenario.json; every dispatch is recorded in ledger.txt.
const fs = require('node:fs'), path = require('node:path');
const { execFileSync } = require('node:child_process');
const sim = process.env.SIM_DIR;
const args = process.argv.slice(2);
const claude = args[0] === '--claude';
if (claude ? args[1] === 'auth' : args[0] === 'login') {
  console.log(claude ? JSON.stringify({ loggedIn: true, authMethod: 'claude.ai', subscriptionType: 'pro' }) : 'Logged in using ChatGPT');
  process.exit(0);
}
const out = x => fs.writeSync(1, JSON.stringify(x) + '\n');
const input = fs.readFileSync(0, 'utf8');
const requestPath = /orchestrator request at: (.+?request\.json)/.exec(input)[1];
const request = JSON.parse(fs.readFileSync(requestPath, 'utf8'));
const { role, stage_directory: stage, candidate_directory: game, run_directory: run } = request;
const day11 = path.dirname(game);
const ledger = path.join(sim, 'ledger.txt');
const prior = fs.existsSync(ledger) ? fs.readFileSync(ledger, 'utf8').split('\n').filter(x => x === role).length : 0;
fs.appendFileSync(ledger, role + '\n');
const behavior = (JSON.parse(fs.readFileSync(path.join(sim, 'scenario.json'), 'utf8'))[role] || [])[prior] || 'ok';

const clock = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\u202f/g, ' ');
const suffix = n => (n > 10 && n < 14) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
const codexTime = d => d.toDateString() === new Date().toDateString() ? clock(d)
  : `${d.toLocaleString('en-US', { month: 'short' })} ${d.getDate()}${suffix(d.getDate())}, ${d.getFullYear()} ${clock(d)}`;
function codexLimit(when) {
  const message = 'You\u2019ve hit your usage limit. Upgrade to Pro (https://chatgpt.com/explore/pro), visit https://chatgpt.com/settings/usage to purchase more credits or try again ' + when + '.';
  out({ type: 'error', message }); out({ type: 'turn.failed', error: { message } }); process.exit(1);
}
function claudeLimit(rateLimitType, seconds) {
  out({ type: 'rate_limit_event', rate_limit_info: { status: 'rejected', rateLimitType, resetsAt: Math.floor(Date.now() / 1000) + seconds, isUsingOverage: false } });
  out({ type: 'result', subtype: 'success', is_error: true, api_error_status: 429, result: 'You\'ve hit your limit', permission_denials: [] }); process.exit(1);
}
if (!claude) { out({ type: 'thread.started', thread_id: 'fake' }); out({ type: 'turn.started' }); }
// Tool output quoting limit text must never be mistaken for a provider refusal.
if (!claude) out({ type: 'item.completed', item: { type: 'command_execution', aggregated_output: 'not logged in rate_limit_exceeded insufficient_quota You\'ve hit your limit {"type":"error"}' } });

if (behavior.includes('tamper-events')) fs.appendFileSync(path.join(run, 'events.jsonl'), '{"event":"forged"}\n');
if (behavior.includes('tamper-checkpoint')) fs.appendFileSync(path.join(run, 'checkpoint.json'), ' ');
if (behavior.includes('tamper-day10')) fs.appendFileSync(path.join(day11, '..', 'day-10', 'CLAUDE.md'), 'x');
if (behavior.includes('codex-now')) { fs.writeFileSync(path.join(game, 'tests', 'partial.js'), '// partial'); codexLimit('at ' + codexTime(new Date())); }
if (behavior.includes('codex-unknown')) codexLimit('later');
if (behavior.includes('codex-weekly')) codexLimit('at ' + codexTime(new Date(Date.now() + 3 * 864e5)));
if (behavior.includes('codex-late')) codexLimit('at ' + codexTime(new Date(Date.now() + 2 * 36e5)));
if (behavior.includes('claude-session')) { fs.writeFileSync(path.join(game, 'js', 'game.js'), '// half-finished edit'); claudeLimit('five_hour', 4); }
if (behavior.includes('claude-weekly')) claudeLimit('seven_day', 4);

const rel = f => path.relative(day11, f).replace(/\\/g, '/');
const evidence = () => { const f = path.join(stage, 'fake-evidence.log'); fs.writeFileSync(f, 'simulated'); return rel(f); };
const record = (name, check, result, candidate_sha256) => { const f = path.join(stage, name); fs.writeFileSync(f, JSON.stringify({ check, result, candidate_sha256 })); return rel(f); };
const followUp = request.follow_up, hostRun = followUp && [].concat(followUp.host_browser_reports).map(x => JSON.parse(fs.readFileSync(x.response, 'utf8')));
const result = { status: 'complete', summary: 'Simulated', candidate_sha256: request.candidate_sha256, issues: [], resolved_issue_ids: [], tests: [], coverage: [], review_decision: 'not_applicable', blockers: [], artifacts: [] };
if (role.startsWith('qa-')) {
  const e = evidence(), test = (name, r) => ({ name, command: 'simulated', result: r, evidence: e });
  result.tests = [test('logic', 'pass'), test('balance', 'pass')];
  result.coverage = ['chromium-desktop','chromium-mobile','firefox-desktop','firefox-mobile','webkit-desktop','webkit-mobile','mechanics','economy','win-loss','restart','timer','keyboard','touch','accessibility','subpath-assets','console-network'].map(area => ({ area, result: 'pass', evidence: e }));
  // no-browser: engines unusable, UI areas honestly blocked. false-ui-pass: UI areas claimed anyway.
  const browser = /^(chromium|firefox|webkit)-/, ui = /^(keyboard|touch|accessibility|subpath-assets|console-network)$/;
  if (/no-browser|false-ui-pass/.test(behavior)) for (const c of result.coverage) if (browser.test(c.area) || (ui.test(c.area) && behavior.includes('no-browser'))) c.result = 'blocked';
  if (behavior === 'no-accessibility') result.coverage.find(c => c.area === 'accessibility').result = 'blocked';
  if (behavior === 'logic-blocked') result.tests[0].result = 'blocked';
  const issue = (id, severity, proof) => ({ id, severity, title: 'Simulated defect ' + id, reproduction_steps: ['simulated'], expected_behavior: 'fixed', actual_behavior: 'broken', evidence: [proof] });
  if (hostRun) {
    // Follow-up QA repeats what the host recorded, except where a scenario makes it misbehave.
    const latest = hostRun[hostRun.length - 1], failing = r => r.tests.filter(t => t.result === 'fail');
    if (role === 'qa-browser') result.tests = [];
    for (const c of result.coverage) { const h = latest.coverage.find(x => x.area === c.area); if (browser.test(c.area) || ui.test(c.area)) c.result = h.result; }
    if (behavior === 'overclaim') for (const c of result.coverage) c.result = 'pass';
    if (role === 'qa-browser' && behavior !== 'ignore-failure') result.issues = failing(latest).map((t, i) => issue('D11-QA-00' + (i + 1), 'medium', t.evidence));
    if (behavior === 'manufactured') result.issues = [issue('D11-QA-009', 'high', e)];
    if (role === 'qa-regression') {
      const first = failing(hostRun[0])[0], now = latest.tests.find(t => t.name === first.name);
      result.tests.push({ ...test('D11-QA-001-before', 'fail'), evidence: first.evidence }, { ...test('D11-QA-001-after', behavior === 'false-resolve' ? 'pass' : now.result), evidence: now.evidence });
      if (/^extended/.test(behavior)) result.tests.push({ ...test('D11-QA-001-before-chromium-keyboard', 'fail'), evidence: first.evidence }, { ...test('D11-QA-001-after-chromium-keyboard', 'pass'), evidence: now.evidence });
      // A real current failure given a historical name.
      if (behavior === 'extended-disguised') result.tests.push({ ...test('D11-QA-001-before-extra', 'fail'), evidence: record('extra.json', 'extra', 'fail', request.candidate_sha256) }, { ...test('D11-QA-001-after-extra', 'pass'), evidence: record('extra-after.json', 'extra', 'pass', request.candidate_sha256) });
      if (now.result === 'pass' || behavior === 'false-resolve') result.resolved_issue_ids = ['D11-QA-001'];
      for (const c of result.coverage) if (behavior === 'false-resolve') c.result = latest.coverage.find(x => x.area === c.area).result;
    }
  } else if (behavior.includes('no-issue') || (role === 'qa-regression' && ![].concat(request.pre_fix_snapshots).filter(Boolean).length)) { /* nothing found, nothing to resolve */ }
  else if (role === 'qa-baseline') result.issues = [{ id: 'D11-QA-001', severity: 'high', title: 'Simulated defect', reproduction_steps: ['simulated'], expected_behavior: 'fixed', actual_behavior: 'broken', evidence: [e] }];
  else {
    // The pre-fix snapshot must hold the original bytes, not an interrupted attempt's partial edit.
    const snapshot = [].concat(request.pre_fix_snapshots)[0], before = fs.readFileSync(path.join(snapshot.directory, 'js', 'game.js'), 'utf8') === '// broken' ? 'fail' : 'pass';
    const after = fs.readFileSync(path.join(game, 'js', 'game.js'), 'utf8') === '// fixed' ? 'pass' : 'fail';
    result.tests.push({ ...test('D11-QA-001-before', before), evidence: record('before.json', 'repro', before, snapshot.before_sha256) }, { ...test('D11-QA-001-after', after), evidence: record('after.json', 'repro', after, request.candidate_sha256) });
    result.resolved_issue_ids = ['D11-QA-001'];
  }
}
if (role === 'devops-setup') {
  const e = evidence();
  if (behavior === 'no-browser') { result.coverage = [{ area: 'chromium-desktop', result: 'blocked', evidence: e }]; result.tests = [{ name: 'browser', command: 'simulated', result: 'blocked', evidence: e }]; }
  // Reproduce the two format errors in the first real DevOps response.
  if (behavior === 'bad-id') result.issues = [{ id: 'D11-004', severity: 'medium', title: 'x', reproduction_steps: ['x'], expected_behavior: 'x', actual_behavior: 'x', evidence: [e] }];
  if (behavior === 'prose-evidence') result.tests = [{ name: 'logic', command: 'simulated', result: 'pass', evidence: '27 passed, 0 failed; ' + e }];
  if (behavior === 'real-blocker') { result.status = 'blocked'; result.blockers = ['simulated permission denial']; }
}
if (role === 'developer' && behavior !== 'no-fix') fs.writeFileSync(path.join(game, 'js', 'game.js'), '// fixed');
if (role === 'reviewer') {
  result.review_decision = 'approved';
  // As a real read-only reviewer: cites files that only the host can create after exit.
  result.evidence_records = [{ name: behavior === 'bad-record-name' ? '../escape.txt' : 'notes.txt', content: 'Simulated review of ' + request.candidate_sha256 + ' \u2713' }];
  result.tests = [{ name: 'logic', command: 'simulated', result: 'pass', evidence: rel(path.join(stage, 'reviewer-evidence', 'notes.txt')) }];
  result.artifacts = [rel(path.join(stage, 'agent.stdout.log'))];
  if (behavior === 'reviewer-writes') fs.writeFileSync(path.join(stage, 'notes.txt'), 'written by a read-only role');
  if (behavior === 'reviewer-blocked') { result.status = 'blocked'; result.review_decision = 'not_applicable'; result.blockers = ['simulated read-only conflict']; }
  if (args[1] !== 'never' || args.includes('--approvals-reviewer') || args[args.indexOf('--sandbox') + 1] !== 'read-only') throw Error('Reviewer launched with write or approval access');
}
if (role === 'devops-package') {
  const list = [], walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(x => x.isDirectory() ? walk(path.join(d, x.name)) : list.push(path.join(d, x.name)));
  walk(game);
  const sha = f => require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  const files = list.map(f => ({ path: path.relative(game, f).replace(/\\/g, '/'), sha256: sha(f) }));
  // recorded-manifest: the exact layout Codex wrote in run 20261223T165154527Z-4b3e7593, filled with this candidate.
  const recorded = () => ({ ...JSON.parse(fs.readFileSync(path.join(day11, 'orchestration', 'fixture-manifest.json'), 'utf8')), candidate_sha256: request.candidate_sha256, files });
  fs.writeFileSync(path.join(stage, 'manifest.json'), JSON.stringify(behavior === 'recorded-manifest' ? recorded() : files));
  execFileSync(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-a', '-cf', path.join(stage, 'package.zip'), '-C', game, ...fs.readdirSync(game)]);
}
if (claude) {
  out({ type: 'rate_limit_event', rate_limit_info: { status: 'allowed', rateLimitType: 'five_hour', isUsingOverage: behavior.includes('claude-overage') } });
  out({ type: 'result', subtype: 'success', is_error: false, result: '', permission_denials: [], structured_output: result });
} else {
  fs.writeFileSync(args[args.indexOf('--output-last-message') + 1], JSON.stringify(result));
  out({ type: 'turn.completed', usage: {} });
}
