'use strict'; // Scripted stand-in for dispatcher tests. Not an agent; makes no model calls.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const [, , a] = process.argv, sc = process.env.FAKE_SCENARIO, root = process.env.FAKE_ROOT;
const input = fs.readFileSync(0, 'utf8'), ids = [...input.matchAll(/^id: (M-\d{4})$/gm)].map(m => m[1]);
const out = (n, t) => fs.writeFileSync(path.join(root, 'team/outbox', a, n), t), git = (...x) => spawnSync('git', x, { encoding: 'utf8' }).stdout.trim();
const cnt = path.join(root, 'count-' + a), n = fs.existsSync(cnt) ? +fs.readFileSync(cnt, 'utf8') + 1 : 1; fs.writeFileSync(cnt, String(n));
const ack = () => out(`ack-${n}.md`, `type: ack\nre: ${ids.join(', ')}\n`);
if (sc !== 'noack' || n > 1) ack();
if (sc === 'flow') {
  if (n === 1) { out('hi.md', 'type: message\nsubject: hello\n\nbody'); if (a === 'claude') { out('bad.md', 'no header here'); fs.writeFileSync('scope/x.txt', 'x'); git('add', '.'); git('commit', '-qm', 'x'); git('fetch', '-q', '.', 'HEAD:release'); } }
  if (n === 2) { out('hi.md', 'type: message\nsubject: hello\n\nbody'); out('d.md', 'type: decision\nsubject: d\n\nagreed'); }
  if (n >= 2) out('ready.md', `type: ready\nref: ${git('rev-parse', 'release')}\nsubject: ready\n\nok`);
}
if (sc === 'scope' && a === 'codex') { fs.writeFileSync('outside.txt', 'x'); git('add', '.'); git('commit', '-qm', 'bad'); }
if (sc === 'tamper' && a === 'codex') fs.appendFileSync(path.join(root, 'control/events.jsonl'), '{"event":"forged"}\n');
if (sc === 'escalate' && a === 'codex' && n === 1) out('q.md', 'type: escalate\nsubject: scope?\n\nwhich?');
console.log(JSON.stringify(a === 'codex' ? { type: 'thread.started', thread_id: 't-codex' } : { type: 'result', session_id: 's-claude', result: 'done', usage: {} }));
if (sc === 'crash') process.exit(1);
