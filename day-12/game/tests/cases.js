/* Logic tests, shared by tests/run.js and tests/index.html. No dependencies. */
(function (root) {
  "use strict";
  const inNode = typeof require === "function";
  const W = inNode ? require("../js/game.js") : root.Workshop;
  const S = inNode ? require("./strategies.js") : root.Strategies;
  const C = W.CONFIG;
  const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || "") + " expected " + JSON.stringify(b) + ", got " + JSON.stringify(a)); };
  const ok = (v, m) => { if (!v) throw new Error(m || "expected truth"); };
  const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, (m || "") + " expected about " + b + ", got " + a);
  const fresh = (over, stations) => {
    const s = Object.assign(W.createState(), over);
    for (const id in stations || {}) Object.assign(s.stations[id], stations[id]);
    return s;
  };
  const conserved = (s) => s.made === s.toys + s.wrapped + s.loaded;
  const SEC = 1000;

  const cases = {
    "start: empty workshop, no coins, clock at zero": () => {
      const s = W.createState();
      eq([s.status, s.elapsedMs, s.coins, s.toys, s.wrapped, s.loaded], ["playing", 0, 0, 0, 0, 0]);
    },
    "restart: a new state shares nothing with a finished game": () => {
      const before = JSON.stringify(W.createState());
      S.play(Object.values(S.PLAYERS)[0]);
      eq(JSON.stringify(W.createState()), before);
    },
    "first present can be made, wrapped and loaded by hand for free": () => {
      let s = W.createState();
      for (const id of W.STATIONS) { s = W.work(s, id); s = W.advance(s, C.handCooldownMs); }
      eq([s.loaded, s.coins, s.toys, s.wrapped], [1, C.coinsPerPresent, 0, 0]);
    },
    "starvation: no wrapping without toys, no loading without wrapped presents": () => {
      const s = W.createState();
      ok(W.work(s, "wrap") === s && W.work(s, "load") === s);
      ok(W.work(fresh({ toys: 5, made: 5 }), "load").loaded === 0);
      const a = W.advance(fresh({}, { wrap: { elves: 6, machine: 3 }, load: { elves: 6, machine: 3 } }), 60 * SEC);
      eq([a.wrapped, a.loaded, a.coins, a.toys], [0, 0, 0, 0]);
    },
    "starved elves do not bank work for later": () => {
      let s = W.advance(fresh({}, { wrap: { elves: 1 } }), 60 * SEC);
      s = W.advance(Object.assign({}, s, { toys: 50, made: 50 }), 100);
      eq(s.wrapped, 0);
    },
    "hand cooldown is shared by all stations": () => {
      const s = W.work(fresh({ toys: 5, made: 5 }), "make");
      ok(W.work(s, "wrap") === s, "second action must wait");
      ok(W.work(W.advance(s, C.handCooldownMs), "wrap").wrapped === 1);
    },
    "partial batch: a x5 hand action moves only what exists": () => {
      const s = W.work(fresh({ toys: 2, made: 2 }, { wrap: { machine: 3 } }), "wrap");
      eq([s.toys, s.wrapped], [0, 2]);
    },
    "automation runs at the documented rate at every station and machine level": () => {
      for (const id of W.STATIONS) for (let machine = 0; machine < C.machinePower.length; machine++) {
        const s = W.advance(fresh({ made: 9999, toys: id === "wrap" ? 9999 : 0, wrapped: id === "load" ? 9999 : 0 }, { [id]: { elves: 2, machine } }), 60 * SEC);
        const done = { make: s.made - 9999, wrap: s.wrapped, load: s.loaded }[id];
        near(done, 60 * 2 * C.stations[id].elfRate * C.machinePower[machine], 1, id + " machine " + machine);
      }
    },
    "machinery multiplies hand output": () => {
      C.machinePower.forEach((p, machine) => eq(W.work(fresh({}, { make: { machine } }), "make").toys, p));
    },
    "quotes match what a purchase really does": () => {
      for (const id of W.STATIONS) for (const kind of ["elf", "machine"]) {
        const s = fresh({ coins: 5000 }, { [id]: { elves: 1 } }), q = W.quote(s, id, kind), b = W.buy(s, id, kind);
        eq([b.coins, W.autoRate(b, id), W.power(b, id)], [5000 - q.cost, q.rateNext, q.handNext]);
        ok(q.rateNext > q.rateNow);
      }
    },
    "coins come only from loading": () => {
      const s = W.advance(fresh({}, { make: { elves: 6 }, wrap: { elves: 6 } }), 60 * SEC);
      ok(s.wrapped > 0); eq(s.coins, 0);
      eq(W.work(fresh({ wrapped: 1, made: 1 }), "load").coins, C.coinsPerPresent);
    },
    "overspending refused at one coin short, accepted at the exact price": () => {
      for (const id of W.STATIONS) for (const kind of ["elf", "machine"]) {
        const cost = W.quote(W.createState(), id, kind).cost, poor = fresh({ coins: cost - 1 });
        ok(W.buy(poor, id, kind) === poor);
        eq(W.buy(fresh({ coins: cost }), id, kind).coins, 0);
      }
    },
    "elf and machine limits hold": () => {
      const s = fresh({ coins: 1e6 }, { make: { elves: C.maxElves, machine: 3 } });
      ok(W.quote(s, "make", "elf") === null && W.buy(s, "make", "elf") === s && W.buy(s, "make", "machine") === s);
    },
    "bottleneck: fast Make and slow Wrap builds a backlog, upgrading Wrap moves it to Load": () => {
      let s = W.advance(fresh({}, { make: { elves: 6 }, wrap: { elves: 1 }, load: { elves: 1 } }), 60 * SEC);
      const backlog = s.toys;
      ok(backlog > 30, "toys pile up"); ok(s.wrapped < 5);
      s.stations.wrap = { elves: 6, machine: 2, progress: 0 };
      s = W.advance(s, 60 * SEC);
      ok(s.toys < 5 && s.wrapped > 30, "constraint moved to Load");
    },
    "conservation, whole numbers and no negatives over random play": () => {
      let seed = 7; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
      for (let game = 0; game < 20; game++) {
        let s = W.createState();
        while (s.status === "playing") {
          const id = W.STATIONS[rnd(3)];
          s = rnd(3) ? W.work(s, id) : W.buy(s, id, rnd(2) ? "elf" : "machine");
          s = W.advance(s, rnd(900));
          ok(conserved(s), "conserved");
          for (const k of ["coins", "toys", "wrapped", "loaded"]) ok(s[k] >= 0 && Number.isInteger(s[k]), k);
        }
        ok(s.loaded <= C.target);
      }
    },
    "time: result does not depend on how frames are sliced": () => {
      const start = fresh({}, { make: { elves: 3 }, wrap: { elves: 2, machine: 1 }, load: { elves: 3 } });
      const whole = W.advance(start, 90 * SEC);
      let sliced = start, t = 0, i = 0;
      while (t < 90 * SEC) { const d = Math.min([7, 16, 33, 250, 1111][i++ % 5], 90 * SEC - t); sliced = W.advance(sliced, d); t += d; }
      eq(sliced, whole);
    },
    "advance and actions never modify the state passed in": () => {
      const s = fresh({ coins: 500 }, { make: { elves: 1 } }), before = JSON.stringify(s);
      W.advance(s, 5000); W.work(s, "make"); W.buy(s, "make", "elf");
      eq(JSON.stringify(s), before);
    },
    "boundary: still playing just before departure, lost exactly at ten minutes": () => {
      const s = W.advance(W.createState(), C.durationMs - 1);
      eq(s.status, "playing");
      const e = W.advance(s, 1);
      eq([e.status, e.elapsedMs], ["lost", 600000]);
    },
    "boundary: a present loaded in the final step wins": () => {
      const s = fresh({ elapsedMs: C.durationMs - C.stepMs, wrapped: 1, made: C.target, loaded: C.target - 1 }, { load: { elves: 1, progress: 0.99 } });
      const e = W.advance(s, C.stepMs);
      eq([e.status, e.elapsedMs, e.loaded], ["won", C.durationMs, C.target]);
    },
    "overshoot: loading stops exactly at the target": () => {
      const s = W.work(fresh({ wrapped: 9, made: C.target + 7, loaded: C.target - 2 }, { load: { machine: 3 } }), "load");
      eq([s.status, s.loaded, s.wrapped], ["won", C.target, 7]); ok(conserved(s));
    },
    "completion time: null until the target, then fixed for good": () => {
      const s = fresh({ elapsedMs: 400 * SEC, wrapped: 1, made: C.target, loaded: C.target - 1 });
      eq(s.completedMs, null);
      const won = W.work(s, "load");
      eq([won.status, won.completedMs], ["won", 400 * SEC]);
      let on = W.keepPlaying(won);
      for (const id of W.STATIONS) on = Object.assign({}, on, { stations: Object.assign({}, on.stations, { [id]: { elves: 6, machine: 3, progress: 0 } }) });
      on = W.advance(on, 30 * 60 * SEC);
      eq([on.status, on.completedMs, on.elapsedMs], ["playing", 400 * SEC, 2200 * SEC], "no second win and no midnight");
      ok(on.loaded > 2 * C.target, "production goes on past the target"); ok(conserved(on));
    },
    "completion time: automatic loading records the step that reached the target": () => {
      const s = W.advance(fresh({ wrapped: 50, made: C.target + 48, loaded: C.target - 2 }, { load: { elves: 5 } }), 60 * SEC);
      eq(s.status, "won"); eq(s.completedMs, s.elapsedMs); near(s.completedMs, 2 / 1.5 * SEC, 100);
    },
    "keep playing: everything is kept and work goes on": () => {
      const won = W.work(fresh({ elapsedMs: 300 * SEC, coins: 200, toys: 4, wrapped: 9, made: C.target + 11, loaded: C.target - 2 }, { make: { elves: 2 }, load: { machine: 2 } }), "load");
      const on = W.keepPlaying(won);
      eq(on, Object.assign({}, won, { status: "playing", carryMs: 0 }));
      eq(won.status, "won", "input state untouched");
      const more = W.work(W.advance(on, C.handCooldownMs), "load");
      eq([more.loaded, more.status], [C.target + 3, "playing"], "the target no longer caps loading");
      eq(W.buy(on, "make", "elf").stations.make.elves, 3);
    },
    "keep playing: time left over from the winning frame is not charged": () => {
      const s = W.advance(fresh({ wrapped: 1, made: C.target, loaded: C.target - 1 }, { load: { elves: 1, progress: 0.99 } }), 5 * SEC);
      ok(s.status === "won" && s.carryMs > 0);
      eq(W.advance(W.keepPlaying(s), C.stepMs).elapsedMs, s.elapsedMs + C.stepMs);
    },
    "keep playing: only a win can be continued": () => {
      for (const status of ["playing", "lost"]) { const s = fresh({ status }); ok(W.keepPlaying(s) === s, status); }
      const on = W.keepPlaying(fresh({ status: "won", completedMs: 5 }));
      ok(W.keepPlaying(on) === on, "twice");
    },
    "keep playing: winning in the final step can still be continued": () => {
      const s = W.advance(fresh({ elapsedMs: C.durationMs - C.stepMs, wrapped: 1, made: C.target, loaded: C.target - 1 }, { load: { elves: 1, progress: 0.99 } }), C.stepMs);
      const on = W.advance(W.keepPlaying(s), 60 * SEC);
      eq([on.status, on.completedMs], ["playing", C.durationMs]);
    },
    "terminal states are frozen": () => {
      for (const status of ["won", "lost"]) {
        const s = fresh({ status, coins: 9999, toys: 9, wrapped: 9 }, { make: { elves: 6 } });
        ok(W.advance(s, 60 * SEC) === s, "time");
        for (const id of W.STATIONS) ok(W.work(s, id) === s && W.buy(s, id, "elf") === s && W.buy(s, id, "machine") === s, "actions");
        ok(!W.quote(s, "make", "machine").affordable);
      }
    }
  };
  for (const [name, p] of Object.entries(S.PLAYERS))
    cases["balance (simulated): " + name + " -> " + p.expect] = () => {
      const { state } = S.play(p);
      eq(state.status, p.expect); ok(conserved(state));
      if (p.expect === "won") ok(state.elapsedMs >= 5 * 60 * SEC, "won before five minutes");
    };

  const run = () => Object.entries(cases).map(([name, fn]) => {
    try { fn(); return { name, pass: true }; } catch (e) { return { name, pass: false, error: e.message }; }
  });
  if (inNode) module.exports = run; else root.runTests = run;
})(typeof window !== "undefined" ? window : globalThis);
