'use strict';
// Host-side browser verification. Local only: no model, no external network, browser sandboxes left on.
// Exit 0 means the evidence was recorded, not that the game passed; read response.json.
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const crypto = require('node:crypto'), assert = require('node:assert/strict');
const arg = name => { const i = process.argv.indexOf('--' + name); if (i < 0) throw Error('Missing --' + name); return process.argv[i + 1]; };
const game = arg('game'), stage = arg('stage'), prefix = arg('evidence-prefix'), candidate = arg('candidate');
const deadline = Date.parse(arg('deadline'));
const { CHECKS, FAST_CLOCK } = require('./checks.cjs');
const BASE = '/twelve-daiys-of-christmas/day-11/game/';   // served under a repository subpath, like GitHub Pages
const UI = ['keyboard', 'touch', 'accessibility', 'subpath-assets', 'console-network'];
const RULES = ['mechanics', 'economy', 'win-loss', 'restart', 'timer'];
const PROJECTS = ['chromium', 'firefox', 'webkit'].flatMap(engine => ['desktop', 'mobile'].map(mode => ({ engine, mode, id: `${engine}-${mode}` })));

// Hash the exact bytes that will be served, so the evidence cannot describe other files.
const expected = JSON.parse(fs.readFileSync(arg('files'), 'utf8').replace(/^\uFEFF/, ''));
const files = {}, actual = {};
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { walk(full); continue; }
    const rel = path.relative(game, full).replace(/\\/g, '/');
    files[rel] = fs.readFileSync(full);
    actual[rel] = crypto.createHash('sha256').update(files[rel]).digest('hex');
  }
})(game);
assert.deepEqual(actual, expected, 'game/ differs from the recorded candidate file list');

for (const dir of ['checks', 'screenshots']) fs.mkdirSync(path.join(stage, dir));
const report = { candidate_sha256: candidate, started_at: new Date().toISOString(), projects: [], limits: [
  'Mobile is a 360x800 touch viewport, not a real phone. Firefox has no mobile page mode, so firefox-mobile is touch and viewport only.',
  'Playwright WebKit is not Safari. Full games use an accelerated clock; clock-realtime measures the normal one.',
  'axe needsHumanReview entries are unresolved, not passes.'] };
const tests = [];
function save(project, check, result, data) {
  const name = `${project.id}.${check}`, evidence = `${prefix}/checks/${name}.json`;
  fs.writeFileSync(path.join(stage, 'checks', name + '.json'), JSON.stringify({ check: name, result, candidate_sha256: candidate, browser: project.browser || null, at: new Date().toISOString(), ...data }, null, 2));
  tests.push({ name, command: `orchestration/browser/verify.cjs (${name})`, result, evidence });
  console.log(result.toUpperCase().padEnd(7), name);
}
function reason(e) { return String(e && e.message || e).replace(/\u001b\[[0-9;]*m/g, '').slice(0, 4000); }
async function launch(engine) {
  // chromiumSandbox defaults to false in Playwright; keep Chromium's own sandbox on.
  const attempts = engine === 'chromium' ? [{ chromiumSandbox: true }, { chromiumSandbox: true, channel: 'chrome' }] : [{}];
  const errors = [];
  for (const options of attempts) {
    try {
      const browser = await require('playwright')[engine].launch({ headless: true, timeout: 45000, ...options });
      return { browser, description: `${options.channel ? 'installed Google Chrome' : 'Playwright ' + engine} ${browser.version()}` };
    } catch (e) { errors.push(reason(e)); }
  }
  throw Error(errors.join('\n---\n'));
}
async function attempt(browser, origin, project, check, faults) {
  const mobile = project.mode === 'mobile', base = origin + BASE, requests = [];
  const context = await browser.newContext({ viewport: mobile ? { width: 360, height: 800 } : { width: 1280, height: 900 }, hasTouch: mobile,
    ...(mobile && project.engine !== 'firefox' ? { isMobile: true } : {}), serviceWorkers: 'block' });
  let closing = false, extra = {}, timer;
  try {
    await context.route('**/*', route => {
      const url = route.request().url();
      if (url.startsWith(origin + '/')) return route.continue();
      faults.push({ check: check.name, type: 'external request refused', url }); return route.abort();
    });
    const page = await context.newPage();
    page.on('pageerror', e => faults.push({ check: check.name, type: 'uncaught error', text: reason(e) }));
    page.on('console', m => { if (m.type() === 'error') faults.push({ check: check.name, type: 'console error', text: m.text() }); });
    page.on('requestfailed', r => { if (!closing) faults.push({ check: check.name, type: 'request failed', url: r.url() }); });
    page.on('response', r => { requests.push({ url: r.url(), status: r.status() }); if (r.status() >= 400) faults.push({ check: check.name, type: 'HTTP ' + r.status(), url: r.url() }); });
    if (check.fast) await page.addInitScript({ content: FAST_CLOCK });
    await page.goto(base, { waitUntil: 'load', timeout: 20000 });
    const shot = label => page.screenshot({ path: path.join(stage, 'screenshots', `${project.id}.${label}.png`) });
    const limit = new Promise((_, no) => { timer = setTimeout(() => no(Error('Check exceeded 100 seconds')), 100000); });
    const details = await Promise.race([check.run({ page, mobile, engine: project.engine, requests, base, shot, record: d => { extra = d; } }), limit]);
    return { result: 'pass', details: { ...extra, ...details } };
  } catch (e) {
    return { result: e.code === 'ERR_ASSERTION' ? 'fail' : 'blocked', reason: reason(e), details: extra };
  } finally { clearTimeout(timer); closing = true; await context.close().catch(() => {}); }
}
async function runProject(origin, project) {
  let session;
  try { session = await launch(project.engine); } catch (e) {
    project.launched = false; save(project, 'launch', 'blocked', { reason: reason(e) }); return;
  }
  project.launched = true; project.browser = session.description;
  const faults = [];
  try {
    for (const check of CHECKS.filter(c => !c.only || c.only === project.mode)) {
      if (Date.now() > deadline - 120000) { save(project, check.name, 'blocked', { reason: 'Shared deadline too close' }); continue; }
      const first = await attempt(session.browser, origin, project, check, faults);
      // Repeat a failure once to show whether it is reproducible. The recorded result stays "fail".
      const repeat = first.result === 'fail' ? await attempt(session.browser, origin, project, check, []) : undefined;
      save(project, check.name, first.result, { areas: check.areas, reason: first.reason, details: first.details, repeat: repeat && { result: repeat.result, reason: repeat.reason } });
    }
    save(project, 'console-network', faults.length ? 'fail' : 'pass', { areas: ['console-network'], reason: faults.length ? 'Console, page or network errors' : undefined, faults });
  } finally { await session.browser.close().catch(() => {}); }
}
function coverage() {
  const worst = list => list.find(t => t.result === 'fail') || list.find(t => t.result === 'blocked') || list[0];
  const areasOf = t => t.name.endsWith('.console-network') ? ['console-network'] : (CHECKS.find(c => t.name.endsWith('.' + c.name)) || { areas: [] }).areas;
  const ran = tests.filter(t => PROJECTS.find(p => t.name.startsWith(p.id + '.')).launched);
  const rows = PROJECTS.map(p => [p.id, tests.filter(t => t.name.startsWith(p.id + '.'))]);
  // Behavior areas cover the engines that started; each missing engine is a gap under its own area.
  for (const area of [...RULES, ...UI]) rows.push([area, ran.filter(t => areasOf(t).includes(area))]);
  return rows.map(([area, list]) => ({ area, result: list.length ? worst(list).result : 'blocked', evidence: list.length ? worst(list).evidence : `${prefix}/browser-report.json` }));
}
(async () => {
  const types = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', webp: 'image/webp' };
  const server = http.createServer((req, res) => {
    const name = new URL(req.url, 'http://localhost').pathname;
    const rel = name.startsWith(BASE) ? name.slice(BASE.length) || 'index.html' : null;
    if (rel === null || !Object.hasOwn(files, rel)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': types[rel.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(files[rel]);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  // Engines side by side; within an engine, one browser at a time.
  const engine = async name => { for (const project of PROJECTS.filter(p => p.engine === name)) await runProject(origin, project); };
  try { await Promise.all(['chromium', 'firefox', 'webkit'].map(engine)); } finally { server.closeAllConnections(); server.close(); }
  report.projects = PROJECTS; report.ended_at = new Date().toISOString();
  report.packages = Object.fromEntries(['playwright', 'axe-core'].map(p => { try { return [p, require(p + '/package.json').version]; } catch { return [p, null]; } }));
  const n = r => tests.filter(t => t.result === r).length;
  report.totals = { pass: n('pass'), fail: n('fail'), blocked: n('blocked') };
  fs.writeFileSync(path.join(stage, 'browser-report.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(stage, 'response.json'), JSON.stringify({ status: 'complete',
    summary: `Host browser run: ${n('pass')} pass, ${n('fail')} fail, ${n('blocked')} blocked. Engines started: ${PROJECTS.filter(p => p.launched).map(p => p.id).join(', ') || 'none'}.`,
    candidate_sha256: candidate, issues: [], resolved_issue_ids: [], tests, coverage: coverage(), review_decision: 'not_applicable', blockers: [], artifacts: [`${prefix}/browser-report.json`] }, null, 2));
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
