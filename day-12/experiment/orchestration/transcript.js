'use strict'; // Builds TRANSCRIPT.md from the event log. Nothing is summarized or reworded; only local paths are shortened.
// Usage: node transcript.js <events.jsonl> <output.md>
const fs = require('fs'), [, , log, out] = process.argv, raw = fs.readFileSync(log), e = raw.toString().trim().split('\n').map(l => JSON.parse(l));
const NAME = { claude: 'Claude Code', codex: 'Codex', dispatcher: 'Dispatcher', john: 'John' };
const t = at => new Date(at).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour12: false });
const L = ['# Collaboration transcript', '', 'Generated from the dispatcher\'s event log by `orchestration/transcript.js`. Messages are word for word. Local paths are shortened to `<workspace>`. Times are EST, December 23, 2026.', '',
  `Source log: ${e.length} events, SHA-256 \`${require('crypto').createHash('sha256').update(raw).digest('hex')}\`, kept on John's computer.`, '', 'Entries marked **[infrastructure]** come from the dispatcher, not from an agent\'s own decision.', ''];
for (const x of e) {
  if (x.event === 'message') { const m = x.from === 'dispatcher' ? ' **[infrastructure]**' : '';
    L.push(`## ${x.id} · ${t(x.at)} · ${NAME[x.from]} to ${x.from === x.to ? 'itself' : NAME[x.to]} · ${x.type}${m}`, '', `**${x.subject}**`, ''); if (x.re?.length) L.push(`Replies to: ${x.re.join(', ')}`, ''); if (x.ref) L.push(`Commit: \`${x.ref.slice(0, 7)}\``, ''); L.push(...x.body.split('\n').map(l => ('> ' + l).trimEnd()), ''); }
  else if (x.event === 'turn-start') L.push(`*${t(x.at)} [infrastructure] ${NAME[x.agent]} turn ${x.turn} started with ${x.delivered.join(', ')}.*`, '');
  else if (x.event === 'turn-end') L.push(`*${t(x.at)} [infrastructure] ${NAME[x.agent]} turn ${x.turn} ended: ${x.outcome}, ${x.seconds} s.*`, '');
  else if (x.event === 'ack') L.push(`*${t(x.at)} ${NAME[x.agent]} acknowledged ${x.ids.join(', ')}.*`, '');
  else if (x.event === 'branch-moved') for (const c of x.commits) { const [h, a, , s] = c.split('|'); L.push(`*${t(x.at)} ${x.branch} now includes \`${h}\` by ${a.replace(' (Day 11.2)', '')}: ${s}*`, ''); }
  else if (/^run-|complete/.test(x.event)) L.push(`*${t(x.at)} [infrastructure] ${x.event}${x.reason ? ': ' + x.reason : ''}${x.commit ? ': ' + x.commit.slice(0, 7) : ''}*`, '');
}
fs.writeFileSync(out, L.join('\n').replace(/(C:)?[\/\\]+(c\/)?Users[\/\\]+john\.zak[\/\\]+Documents[\/\\]+GitHub[\/\\]+twelve-daiys-day11-2/gi, '<workspace>') );
