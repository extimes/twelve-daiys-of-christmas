'use strict';
// Browser checks of the frozen Day 10 behavior. Each throws an AssertionError for a game failure;
// any other error means the check could not be completed and is recorded as blocked, never as a pass.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const STATIONS = ['make', 'wrap', 'load'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const work = id => `[data-station="${id}"] .work`;
const buy = (id, kind) => `[data-station="${id}"] .buy[data-kind="${kind}"]`;

// Shifts performance.now() so ten minutes can be played quickly. The game's own code is untouched;
// each step stays under its five-second suspend limit. Not used by clock-realtime.
const FAST_CLOCK = '(()=>{const real=performance.now.bind(performance);let skew=0;performance.now=()=>real()+skew;window.__d11Skip=ms=>{skew+=ms;};})()';

const read = page => page.evaluate(() => {
  const text = s => document.querySelector(s).textContent.trim();
  const seconds = t => { const [m, s] = t.split(':').map(Number); return m * 60 + s; };
  const station = id => {
    const q = s => document.querySelector(`[data-station="${id}"] ${s}`).textContent.trim();
    return { count: parseInt(q('.count'), 10) || 0, elves: q('.elves'), machine: q('.machine') };
  };
  return { loaded: +text('#loaded'), coins: +text('#coins'), left: text('#left'), leftSeconds: seconds(text('#left')), clock: text('#clock'),
    intro: document.querySelector('#intro').open, result: document.querySelector('#result').open,
    make: station('make'), wrap: station('wrap'), load: station('load') };
});
async function until(page, test, message, ms = 4000) {
  const end = Date.now() + ms;
  let state;
  do { state = await read(page); if (test(state)) return state; await sleep(50); } while (Date.now() < end);
  assert.fail(`${message}; observed ${JSON.stringify(state)}`);
}
/** Center of an element after scrolling to it, plus whether something else covers it. */
const locate = (page, selector) => page.evaluate(sel => {
  const el = document.querySelector(sel);
  el.scrollIntoView({ block: 'center' });
  const r = el.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
  const hit = document.elementFromPoint(x, y);
  return { x, y, width: r.width, height: r.height, reachable: !!hit && (hit === el || el.contains(hit)), hit: hit && (hit.id || hit.className || hit.tagName) };
}, selector);
async function press(page, selector, mobile) {
  const box = await locate(page, selector);
  assert.ok(box.reachable, `${selector} is covered or off screen: ${JSON.stringify(box)}`);
  if (mobile) await page.touchscreen.tap(box.x, box.y); else await page.mouse.click(box.x, box.y);
}
async function start(page, mobile) {
  await press(page, '#start', mobile);
  await until(page, s => !s.intro, 'Start did not close the introduction');
}
async function firstPresent(page, act) {
  await act('make'); await until(page, s => s.wrap.count === 1, 'Make did not produce one toy'); await sleep(800);
  await act('wrap'); await until(page, s => s.wrap.count === 0 && s.load.count === 1, 'Wrap did not move the toy'); await sleep(800);
  await act('load'); return until(page, s => s.loaded === 1 && s.load.count === 0, 'Load did not put the present on the sleigh');
}
const HUD = s => JSON.stringify([s.loaded, s.coins, s.left, s.clock, s.make, s.wrap, s.load]);

/** Plays from visible page text only: hands on the biggest pile, coins on the slowest station. */
const playToEnd = page => page.evaluate(async () => {
  const st = (id, s) => document.querySelector(`[data-station="${id}"] ${s}`);
  const ids = ['make', 'wrap', 'load'], num = t => parseFloat(t) || 0;
  const count = id => parseInt(st(id, '.count').textContent, 10) || 0;
  const batch = id => Math.max(3, +/×(\d+)/.exec(st(id, '.machine').textContent)[1]);
  let spent = 0, purchases = 0, overflow = 0, refused = 0, turn = 0;
  for (; turn < 1500 && !document.querySelector('#result').open; turn++) {
    window.__d11Skip(790);
    await new Promise(requestAnimationFrame);
    if (turn % 3 === 0) {
      const slow = ids.slice().sort((a, b) => num(st(a, '.rate').textContent) - num(st(b, '.rate').textContent))[0];
      const offers = [...document.querySelectorAll(`[data-station="${slow}"] .buy`)].map(b => ({ b, price: b.querySelector('.price') }))
        .filter(o => o.price).map(o => ({ b: o.b, cost: parseInt(o.price.textContent, 10) })).sort((a, b) => a.cost - b.cost);
      if (offers.length) {
        const coins = () => +document.querySelector('#coins').textContent, before = coins(), offered = !offers[0].b.hasAttribute('aria-disabled');
        offers[0].b.click();
        // Work done while the click catches up can add coins in fives, so check the cost, not exact equality.
        const change = before - coins();
        if (offered) { spent += offers[0].cost; purchases++; } else if (change > 0) refused++;
      }
    }
    const id = count('load') >= batch('load') ? 'load' : count('wrap') >= batch('wrap') ? 'wrap' : 'make';
    st(id, '.work').click();
    overflow = Math.max(overflow, document.documentElement.scrollWidth - innerWidth);
  }
  return { spent, purchases, overflow, chargedWhileUnaffordable: refused, turns: turn };
});
const waitOut = page => page.evaluate(async () => {
  let turns = 0;
  for (; turns < 400 && !document.querySelector('#result').open; turns++) { window.__d11Skip(4000); await new Promise(requestAnimationFrame); }
  return turns;
});
async function assertFrozen(page) {
  const before = HUD(await read(page));
  await page.evaluate(async () => {
    document.querySelectorAll('.work,.buy').forEach(b => b.click());
    for (let i = 0; i < 5; i++) { window.__d11Skip(4000); await new Promise(requestAnimationFrame); }
  });
  assert.equal(HUD(await read(page)), before, 'The workshop kept changing after the end state');
}
async function assertRestart(page, mobile) {
  await press(page, '#restart', mobile);
  const s = await until(page, x => !x.result && !x.intro, 'Play again did not start a new game');
  assert.ok(s.leftSeconds >= 598, `Clock was not reset: ${s.left}`);
  assert.deepEqual([s.loaded, s.coins, s.wrap.count, s.load.count], [0, 0, 0, 0], 'Counts were not reset');
  for (const id of STATIONS) assert.ok(s[id].elves.startsWith('0 of') && s[id].machine.endsWith('(×1)'), `${id} upgrades were not reset: ${JSON.stringify(s[id])}`);
  await page.evaluate(() => window.__d11Skip(3000));
  await until(page, x => x.leftSeconds < s.leftSeconds - 1, 'The clock does not run after restarting');
}
async function axe(page, label) {
  const source = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  await page.evaluate(source + ';0');
  const found = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] });
    const brief = list => list.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodeCount: v.nodes.length, nodes: v.nodes.slice(0, 40).map(n => ({ target: n.target.join(' '), summary: (n.failureSummary || '').slice(0, 400) })) }));
    return { violations: brief(r.violations), needsHumanReview: brief(r.incomplete), passes: r.passes.length };
  });
  assert.ok(found.passes > 0, 'axe ran no rules');
  return { label, ...found };
}

const CHECKS = [
  { name: 'load-subpath', areas: ['subpath-assets'], async run({ page, requests, base }) {
    const images = await page.evaluate(async () => {
      await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
      return { total: document.images.length, broken: [...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute('src')) };
    });
    assert.ok(images.total > 5, 'Expected station artwork'); assert.deepEqual(images.broken, [], 'Broken images');
    assert.deepEqual(requests.filter(r => !r.url.startsWith(base) || r.status !== 200), [], 'Requests outside the repository subpath or not found');
    return { images: images.total, requests: requests.length, base };
  } },
  { name: 'layout', areas: [], async run({ page, mobile, shot }) {
    await shot('intro'); await start(page, mobile); await shot('playing');
    const minimum = mobile ? 44 : 24, seen = {};
    for (const id of STATIONS) for (const selector of [work(id), buy(id, 'elf'), buy(id, 'machine')]) {
      const box = await locate(page, selector);
      assert.ok(box.reachable, `${selector} is covered or off screen: ${JSON.stringify(box)}`);
      assert.ok(Math.min(box.width, box.height) >= minimum, `${selector} is smaller than ${minimum}px: ${JSON.stringify(box)}`);
      seen[selector] = [Math.round(box.width), Math.round(box.height)];
    }
    const view = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth - innerWidth,
      hidden: ['#clock', '#left', '#loaded', '#target', '#coins'].filter(s => { const r = document.querySelector(s).getBoundingClientRect(); return !r.width || r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight; }) }));
    assert.ok(view.overflow <= 0, `Horizontal overflow of ${view.overflow}px`); assert.deepEqual(view.hidden, [], 'Status values out of view');
    return { controls: seen, ...view };
  } },
  { name: 'first-present', areas: ['mechanics', 'economy'], async run({ page, mobile }) {
    await start(page, mobile);
    await press(page, work('load'), mobile); await press(page, work('wrap'), mobile); await sleep(300);
    let s = await read(page);
    assert.deepEqual([s.loaded, s.wrap.count, s.load.count, s.coins], [0, 0, 0, 0], 'Work was possible without input');
    s = await firstPresent(page, id => press(page, work(id), mobile));
    assert.equal(s.coins, 5, 'One loaded present must earn 5 coins');
    await press(page, buy('make', 'elf'), mobile); await sleep(300);
    s = await read(page);
    assert.ok(s.coins === 5 && s.make.elves.startsWith('0 of'), `An unaffordable elf was sold: ${JSON.stringify(s)}`);
    return { input: mobile ? 'touchscreen tap' : 'mouse', state: s };
  } },
  { name: 'keyboard', only: 'desktop', areas: ['keyboard'], async run({ page, engine }) {
    const focused = () => page.evaluate(() => {
      const el = document.activeElement, css = getComputedStyle(el), st = el.closest('[data-station]');
      return { key: el === document.body ? 'body' : (st ? st.dataset.station + ':' + (el.dataset.kind || 'work') : el.id || el.tagName), outline: css.outlineStyle !== 'none' && parseFloat(css.outlineWidth) >= 2 };
    });
    assert.equal((await focused()).key, 'start', 'Start is not focused when the introduction opens');
    await page.keyboard.press('Enter'); await until(page, s => !s.intro, 'Enter did not start the game');
    const wanted = STATIONS.flatMap(id => [`${id}:work`, `${id}:elf`, `${id}:machine`]);
    const walk = async key => { const order = []; for (let i = 0; i < 14; i++) { await page.keyboard.press(key); order.push(await focused()); } return order; };
    // Safari's default skips buttons on Tab and uses Option+Tab; that is a browser setting, not a game defect.
    let key = 'Tab', order = await walk(key);
    if (engine === 'webkit' && !order.some(o => wanted.includes(o.key))) { key = 'Alt+Tab'; order = await walk(key); }
    const reached = [...new Set(order.map(o => o.key))].filter(k => wanted.includes(k));
    assert.deepEqual(reached.slice().sort(), wanted.slice().sort(), 'Not every control is reachable by keyboard');
    const first = order.findIndex(o => o.key === wanted[0]);
    assert.deepEqual(order.slice(first, first + 5).map(o => o.key), wanted.slice(0, 5), 'Focus order does not follow the production line');
    assert.deepEqual(order.filter(o => wanted.includes(o.key) && !o.outline), [], 'Focus is not visible');
    const goTo = async target => { for (let i = 0; i < 16; i++) { if ((await focused()).key === target) return; await page.keyboard.press(key); } assert.fail(`Could not return focus to ${target}`); };
    const keys = { make: 'Enter', wrap: 'Space', load: 'Enter' };
    const s = await firstPresent(page, async id => { await goTo(`${id}:work`); await page.keyboard.press(keys[id]); });
    return { navigationKey: key, order: order.map(o => o.key), state: s };
  } },
  { name: 'dialog-escape', only: 'desktop', areas: ['keyboard'], async run({ page }) {
    for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape'); await sleep(150); }
    const s = await read(page);
    if (s.intro) return { outcome: 'introduction stays open' };
    await sleep(1500);
    const later = await read(page);
    assert.ok(later.leftSeconds < s.leftSeconds, `Escape closed the introduction but the shift never started and Start is gone: ${JSON.stringify(later)}`);
    return { outcome: 'game started' };
  } },
  { name: 'result-escape', only: 'desktop', fast: true, areas: ['keyboard'], async run({ page }) {
    await start(page, false); await waitOut(page);
    for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape'); await sleep(150); }
    assert.ok((await read(page)).result, 'Escape closed the result, removing Play again; only a page reload can restart');
    return { outcome: 'result stays open' };
  } },
  { name: 'touch', only: 'mobile', areas: ['touch'], async run({ page }) {
    await start(page, true);
    const s = await firstPresent(page, id => press(page, work(id), true));
    // Playwright has no cross-engine touch-and-hold, so hold and cancel use dispatched pointer events.
    const pointer = (type, onWindow) => page.evaluate(([t, w, sel]) => (w ? window : document.querySelector(sel)).dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerType: 'touch', isPrimary: true, button: 0 })), [type, onWindow, work('make')]);
    const held = {};
    for (const end of ['pointerup', 'pointercancel']) {
      await sleep(800);
      const before = (await read(page)).wrap.count;
      await pointer('pointerdown', false); await sleep(2300); await pointer(end, true);
      const during = (await read(page)).wrap.count; await sleep(1500);
      const after = (await read(page)).wrap.count;
      assert.ok(during - before >= 3, `Holding produced ${during - before} toys in 2.3 seconds`);
      assert.equal(after, during, `Production continued after ${end}`);
      held[end] = during - before;
    }
    return { tap: 'touchscreen', holdAndCancel: 'dispatched PointerEvents', held, first: s };
  } },
  { name: 'play-win', fast: true, areas: ['win-loss', 'economy', 'restart'], async run({ page, mobile, shot }) {
    await start(page, mobile);
    const played = await playToEnd(page);
    await shot('won');
    const s = await read(page);
    const result = await page.evaluate(() => ({ outcome: document.querySelector('#result').dataset.outcome, loaded: document.querySelector('#resultLoaded').textContent, used: document.querySelector('#resultUsed').textContent, left: document.querySelector('#resultLeft').textContent }));
    assert.ok(s.result && result.outcome === 'won', `Ordinary play did not win: ${JSON.stringify({ s, result, played })}`);
    assert.equal(s.loaded, 600); assert.equal(result.loaded, '600 of 600');
    const secs = t => t.split(':').reduce((m, x) => m * 60 + +x, 0);
    assert.equal(secs(result.used) + secs(result.left), 600, 'Time used and left do not add up to ten minutes');
    assert.equal(played.chargedWhileUnaffordable, 0, 'Coins were taken for an unaffordable upgrade');
    assert.equal(s.coins, 5 * s.loaded - played.spent, `Coins do not equal income minus spending: ${JSON.stringify({ s, played })}`);
    assert.ok(played.overflow <= 0, `Horizontal overflow of ${played.overflow}px during play`);
    await assertFrozen(page); await assertRestart(page, mobile);
    return { clock: 'accelerated', input: 'scripted clicks from visible text', played, result };
  } },
  { name: 'play-loss', fast: true, areas: ['win-loss', 'timer', 'restart'], async run({ page, mobile, shot }) {
    await start(page, mobile);
    const turns = await waitOut(page);
    await shot('lost');
    const s = await read(page), outcome = await page.evaluate(() => [document.querySelector('#result').dataset.outcome, document.querySelector('#resultText').textContent]);
    assert.ok(s.result && outcome[0] === 'lost', `Midnight did not end the game: ${JSON.stringify(s)}`);
    assert.equal(s.left, '0:00'); assert.equal(s.clock, 'Midnight'); assert.match(outcome[1], /600 presents short/);
    assert.ok(turns >= 140 && turns <= 151, `Departure came after ${turns} four-second steps, expected about 150`);
    await assertFrozen(page); await assertRestart(page, mobile);
    return { clock: 'accelerated', turns, text: outcome[1] };
  } },
  { name: 'clock-realtime', areas: ['timer'], async run({ page, mobile }) {
    await start(page, mobile);
    const drift = async ms => { const t = Date.now(), a = (await read(page)).leftSeconds; await sleep(ms); const b = (await read(page)).leftSeconds; return { real: (Date.now() - t) / 1000, game: a - b }; };
    const run = await drift(6000);
    assert.ok(Math.abs(run.real - run.game) <= 1.5, `Clock drift: ${JSON.stringify(run)}`);
    const hide = hidden => page.evaluate(h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
    await hide(true); const paused = await drift(3000); await hide(false); const resumed = await drift(3000);
    assert.ok(paused.game <= 1, `A hidden page kept running: ${JSON.stringify(paused)}`);
    assert.ok(resumed.game >= 1.5 && resumed.game <= 4.5, `The clock did not resume correctly: ${JSON.stringify(resumed)}`);
    return { run, paused, resumed, visibility: 'simulated visibilitychange, not a real background tab' };
  } },
  { name: 'accessibility', fast: true, areas: ['accessibility'], async run({ page, mobile, record }) {
    const scans = [await axe(page, 'introduction')];
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await start(page, mobile);
    await press(page, work('make'), mobile);
    const motion = await page.evaluate(() => { const pop = document.createElement('span'); pop.className = 'pop'; document.body.append(pop); const r = { pop: parseFloat(getComputedStyle(pop).animationDuration), cool: getComputedStyle(document.querySelector('.cool')).display }; pop.remove(); return r; });
    scans.push(await axe(page, 'playing'));
    await waitOut(page);
    const focusInside = await page.evaluate(() => document.querySelector('#result').contains(document.activeElement));
    scans.push(await axe(page, 'result'));
    record({ scans, motion, focusInside });
    assert.deepEqual(scans.flatMap(s => s.violations.map(v => `${s.label}: ${v.id} (${v.impact}) ${v.nodes.map(n => n.target).join(', ')}`)), [], 'axe found WCAG A/AA violations');
    assert.ok(motion.pop <= 0.05 && motion.cool === 'none', `Reduced motion is ignored: ${JSON.stringify(motion)}`);
    assert.ok(focusInside, 'Focus is not moved into the result dialog');
    return {};
  } }
];
module.exports = { CHECKS, FAST_CLOCK };
