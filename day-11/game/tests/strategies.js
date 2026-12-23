/*
 * Scripted players for balance evidence. They use only the actions a real player has
 * (work, buy, wait) at a human pace. These are SIMULATED results, not manual play.
 */
(function (root) {
  "use strict";
  const W = typeof require === "function" ? require("../js/game.js") : root.Workshop;

  // Where would a sensible person put their hands? Clear the station nearest the sleigh that has work.
  const sensibleHands = (s) => {
    const batch = (id) => Math.max(3, W.power(s, id));
    if (s.wrapped >= batch("load")) return "load";
    if (s.toys >= batch("wrap")) return "wrap";
    return "make";
  };
  const capacity = (s, id) => W.autoRate(s, id);
  const slowest = (s) => W.STATIONS.slice().sort((a, b) => capacity(s, a) - capacity(s, b))[0];
  const cheaper = (s, id) => {
    const o = ["elf", "machine"].map((k) => [k, W.quote(s, id, k)]).filter((x) => x[1]);
    o.sort((a, b) => a[1].cost - b[1].cost);
    return o.length ? [id, o[0][0]] : null;
  };

  const PLAYERS = {
    "Attentive: upgrades the slowest station": {
      expect: "won", handEveryMs: 800, shopEveryMs: 2000, hands: sensibleHands,
      shop: (s) => cheaper(s, slowest(s))
    },
    "Relaxed first-timer: works every 2 s, shops every 8 s": {
      expect: "won", handEveryMs: 2000, shopEveryMs: 8000, hands: sensibleHands,
      shop: (s) => cheaper(s, slowest(s))
    },
    "Impulse buyer: always takes the cheapest offer anywhere": {
      expect: "won", handEveryMs: 1200, shopEveryMs: 4000, hands: sensibleHands,
      shop: (s) => W.STATIONS.map((id) => cheaper(s, id)).filter(Boolean)
        .sort((a, b) => W.quote(s, a[0], a[1]).cost - W.quote(s, b[0], b[1]).cost)[0]
    },
    "Hands only: never buys anything": {
      expect: "lost", handEveryMs: 800, shopEveryMs: 0, hands: sensibleHands
    },
    "Toy hoarder: spends only on Manufacture": {
      expect: "lost", handEveryMs: 800, shopEveryMs: 2000, hands: sensibleHands,
      shop: (s) => cheaper(s, "make")
    },
    "Walks away after one elf per station": {
      expect: "lost", handEveryMs: 800, shopEveryMs: 2000,
      hands: (s) => W.STATIONS.every((id) => s.stations[id].elves) ? null : sensibleHands(s),
      shop: (s) => { const id = W.STATIONS.find((x) => !s.stations[x].elves); return id ? [id, "elf"] : null; }
    }
  };

  function play(player) {
    let s = W.createState();
    const log = [], samples = [];
    const tick = W.CONFIG.stepMs;
    while (s.status === "playing") {
      if (player.shop && s.elapsedMs % player.shopEveryMs === 0) {
        const pick = player.shop(s);
        const next = pick ? W.buy(s, pick[0], pick[1]) : s;
        if (next !== s) { log.push({ atMs: s.elapsedMs, station: pick[0], kind: pick[1], cost: s.coins - next.coins }); s = next; }
      }
      if (s.elapsedMs % player.handEveryMs === 0) {
        const id = player.hands(s);
        if (id) s = W.work(s, id);
      }
      if (s.elapsedMs % 60000 === 0) samples.push([s.elapsedMs / 60000, s.toys, s.wrapped, s.loaded, s.coins]);
      s = W.advance(s, tick);
    }
    return { state: s, log, samples };
  }

  const api = { PLAYERS, play };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Strategies = api;
})(typeof window !== "undefined" ? window : globalThis);
