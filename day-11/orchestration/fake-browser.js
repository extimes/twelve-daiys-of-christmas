// D11-004: offline stand-in for browser/verify.cjs. Test use only; starts no browser.
const fs = require('node:fs'), path = require('node:path');
const arg = n => process.argv[process.argv.indexOf('--' + n) + 1];
const stage = arg('stage'), prefix = arg('evidence-prefix'), sim = process.env.SIM_DIR;
fs.appendFileSync(path.join(sim, 'ledger.txt'), 'host-browser\n');
const mode = JSON.parse(fs.readFileSync(path.join(sim, 'scenario.json'), 'utf8')).browser || 'ok';
const fixed = fs.readFileSync(path.join(arg('game'), 'js', 'game.js'), 'utf8') === '// fixed';
const engines = ['chromium', 'firefox', 'webkit'], projects = engines.flatMap(e => ['desktop', 'mobile'].map(m => ({ id: `${e}-${m}`, launched: mode !== 'none' && !(mode === 'no-webkit' && e === 'webkit') })));
fs.mkdirSync(path.join(stage, 'checks'));
const tests = projects.map(p => {
  const result = !p.launched ? 'blocked' : (mode.startsWith('defect') && p.id === 'chromium-desktop' && !fixed) ? 'fail' : 'pass', name = p.id + '.keyboard';
  fs.writeFileSync(path.join(stage, 'checks', name + '.json'), JSON.stringify({ check: name, result, candidate_sha256: arg('candidate') }));
  return { name, command: 'simulated', result, evidence: `${prefix}/checks/${name}.json` };
});
const failed = tests.find(t => t.result === 'fail'), any = projects.some(p => p.launched);
fs.writeFileSync(path.join(stage, 'browser-report.json'), JSON.stringify({ projects }));
const coverage = tests.map((t, i) => ({ area: projects[i].id, result: t.result, evidence: t.evidence }));
for (const area of ['mechanics', 'economy', 'win-loss', 'restart', 'timer', 'keyboard', 'touch', 'accessibility', 'subpath-assets', 'console-network'])
  coverage.push({ area, result: !any ? 'blocked' : area === 'keyboard' && failed ? 'fail' : 'pass', evidence: `${prefix}/browser-report.json` });
if (mode === 'tamper') fs.appendFileSync(path.join(arg('game'), 'index.html'), 'x');
fs.writeFileSync(path.join(stage, 'response.json'), JSON.stringify({ status: 'complete', summary: 'Simulated', candidate_sha256: arg('candidate'), issues: [], resolved_issue_ids: [], tests, coverage, review_decision: 'not_applicable', blockers: [], artifacts: [`${prefix}/browser-report.json`] }));
