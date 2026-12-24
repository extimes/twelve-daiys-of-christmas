// D11-002: local process-control fixtures; no model/network access.
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const mode = process.argv[2];
if (mode === 'echo') {
  let input = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', x => input += x);
  process.stdin.on('end', () => console.log(JSON.stringify({ args: process.argv.slice(3), input })));
} else if (mode === 'exit7') {
  console.error('fixture expected failure');
  process.exitCode = 7;
} else if (mode === 'tree' || mode === 'orphan') {
  const child = spawn(process.execPath, ['-e', 'setInterval(()=>{},1000)'], { stdio: 'inherit' });
  fs.writeFileSync(process.argv[3], String(child.pid));
  if (mode === 'orphan') setTimeout(() => process.exit(0), 200);
  else setInterval(() => {}, 1000);
} else throw new Error('Unknown fixture');
