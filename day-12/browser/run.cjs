'use strict';
// Local-only browser regression runner. No network services or sandbox overrides.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { CHECKS, FAST_CLOCK } = require('./checks.cjs');
const playwright = require('playwright');
const game = path.resolve(__dirname, '../game');
const BASE = '/twelve-daiys-of-christmas/day-11.2/game/';
const engines = (process.env.BROWSERS || 'chromium,firefox,webkit').split(',');
const selected = process.env.CHECKS ? process.env.CHECKS.split(',') : null;
const reportPath = path.resolve(__dirname, process.env.REPORT || 'results.json');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith(BASE)) { res.writeHead(404).end(); return; }
  const relative = decodeURIComponent(url.pathname.slice(BASE.length)) || 'index.html';
  const file = path.resolve(game, relative);
  if (!file.startsWith(game + path.sep)) { res.writeHead(403).end(); return; }
  try { res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }); res.end(fs.readFileSync(file)); }
  catch (_) { res.writeHead(404).end(); }
});
const report = { startedAt: new Date().toISOString(), checks: [], limitations: [
  'Mobile checks emulate a 360x800 touch viewport, not physical devices.',
  'Full games use an accelerated performance clock; clock-realtime uses normal time.',
  'axe incomplete rules require human judgment; no automated scan proves accessibility.',
  'Storage is local to this browser and origin. Read-before-write does not provide atomic cross-tab transactions.'
] };
const reason = e => String(e.stack || e).slice(0, 5000);
async function main() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  for (const engine of engines) {
    let browser;
    try { browser = await playwright[engine].launch({ headless: true, ...(engine === 'chromium' ? { chromiumSandbox: true } : {}) }); }
    catch (e) {
      report.checks.push({ name: engine + '-launch', status: 'blocked', error: reason(e) });
      console.log('BLOCKED', engine, String(e.message).split('\n')[0]); continue;
    }
    try {
      for (const mobile of [false, true]) for (const check of CHECKS) {
        if (selected && !selected.includes(check.name)) continue;
        if (check.only && check.only !== (mobile ? 'mobile' : 'desktop')) continue;
        const name = `${engine}-${mobile ? 'mobile' : 'desktop'}.${check.name}`;
        const context = await browser.newContext({ viewport: mobile ? { width: 360, height: 800 } : { width: 1280, height: 900 },
          hasTouch: mobile, ...(mobile && engine !== 'firefox' ? { isMobile: true } : {}), serviceWorkers: 'block' });
        const faults = [], requests = [], records = [];
        let closing = false;
        try {
          await context.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
          const page = await context.newPage();
          page.on('pageerror', e => faults.push(String(e)));
          page.on('console', m => { if (m.type() === 'error') faults.push(m.text()); });
          page.on('requestfailed', r => { if (!closing) faults.push(r.url() + ': request failed'); });
          page.on('response', r => requests.push({ url: r.url(), status: r.status() }));
          if (check.fast) await page.addInitScript({ content: FAST_CLOCK });
          if (check.init) await page.addInitScript({ content: check.init });
          await page.goto(origin + BASE);
          const data = await check.run({ page, engine, mobile, requests, base: origin + BASE,
            shot: async label => {
              if (!process.env.SCREENSHOTS) return;
              const directory = path.join(__dirname, 'screenshots');
              fs.mkdirSync(directory, { recursive: true });
              await page.screenshot({ path: path.join(directory, name + '.' + label + '.png'), fullPage: true });
            }, record: data => records.push(data) });
          if (faults.length) throw Error('Console/network faults: ' + JSON.stringify(faults));
          report.checks.push({ name, status: 'pass', data, records }); console.log('PASS', name);
        } catch (e) {
          const status = /Target crashed|browserType.launch|Browser closed|browser has been closed/i.test(String(e.message)) ? 'blocked' : 'fail';
          report.checks.push({ name, status, error: reason(e), records, faults }); console.log(status.toUpperCase(), name, String(e.message).slice(0, 250));
        } finally { closing = true; await context.close(); }
      }
    } finally { await browser.close(); }
  }
}
main().catch(e => { report.error = reason(e); }).finally(() => {
  server.close();
  report.finishedAt = new Date().toISOString();
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
  const failed = report.checks.filter(r => r.status !== 'pass');
  console.log(`${report.checks.length - failed.length} passed; ${failed.length} failed or blocked. Report: ${reportPath}`);
  process.exitCode = failed.length || report.error ? 1 : 0;
});
