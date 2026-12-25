// Usage: node tests/run.js
const results = require("./cases.js")().concat(require("./leaderboard-cases.js")());
for (const r of results) console.log((r.pass ? "PASS  " : "FAIL  ") + r.name + (r.pass ? "" : "\n      " + r.error));
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
