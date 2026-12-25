// Prints reproducible balance evidence. Usage: node tests/balance.js [--log]
const { PLAYERS, play } = require("./strategies.js");
const mmss = (ms) => Math.floor(ms / 60000) + ":" + String(Math.floor(ms / 1000) % 60).padStart(2, "0");
for (const [name, player] of Object.entries(PLAYERS)) {
  const { state: s, log, samples } = play(player);
  console.log(`${s.status.toUpperCase().padEnd(4)} at ${mmss(s.elapsedMs).padStart(5)}  loaded ${String(s.loaded).padStart(3)}  left over: ${s.toys} toys, ${s.wrapped} wrapped, ${s.coins} coins  purchases ${log.length}  | ${name}`);
  if (process.argv.includes("--log")) {
    console.log("     minute/toys/wrapped/loaded/coins: " + samples.map((x) => x.join("/")).join("  "));
    console.log("     buys: " + log.map((b) => `${mmss(b.atMs)} ${b.station} ${b.kind} (${b.cost})`).join(", "));
  }
}
