/*
 * Santa's Workshop: game rules.
 *
 * Pure and deterministic. No DOM, no timers, no randomness, no Date.
 * Every public transition takes a state and returns a new one.
 * Loaded as a plain script in the browser (window.Workshop) and with require() in tests.
 */
(function (root) {
  "use strict";

  // ---- All balance values live here -------------------------------------------------
  const CONFIG = {
    target: 600,              // presents that must be on the sleigh
    durationMs: 10 * 60000,   // ten real minutes of active play
    clockStartHour: 14,       // 2:00 PM; one real minute is one workshop hour
    clockEndHour: 24,         // departure at midnight
    stepMs: 100,              // simulation step
    handCooldownMs: 700,      // the player has one pair of hands, shared by all stations
    coinsPerPresent: 5,       // paid only when a present is loaded
    maxElves: 6,              // per station
    elfCostGrowth: 1.5,       // each further elf at a station costs 1.5x the last
    machinePower: [1, 2, 3, 5], // multiplies both elf speed and presents per hand action
    stations: {
      make: { elfRate: 0.20, elfCost: 25, machineCosts: [120, 350, 800],
              machines: ["Hand tools", "Treadle Lathe", "Cuckoo Press", "Grand Toy Engine"] },
      wrap: { elfRate: 0.25, elfCost: 30, machineCosts: [120, 350, 800],
              machines: ["Hand ribbons", "Ribbon Winder", "Bow-Tying Arm", "Grand Wrap Engine"] },
      load: { elfRate: 0.30, elfCost: 35, machineCosts: [120, 350, 800],
              machines: ["Hand carrying", "Rope Pulley", "Candy Conveyor", "Grand Sleigh Lift"] }
    }
  };

  const STATIONS = ["make", "wrap", "load"];
  const EPSILON = 1e-9;

  function createState() {
    const station = () => ({ elves: 0, machine: 0, progress: 0 });
    return {
      status: "playing",      // "playing" | "won" | "lost"
      elapsedMs: 0,
      completedMs: null,      // elapsed time when the target was first reached; set once, never changed
      carryMs: 0,             // real time not yet large enough to fill a step
      handReadyAtMs: 0,
      coins: 0,
      made: 0,                // cumulative, used to prove conservation
      toys: 0,                // buffer: made, waiting to be wrapped
      wrapped: 0,             // buffer: wrapped, waiting to be loaded
      loaded: 0,              // cumulative, on the sleigh
      stations: { make: station(), wrap: station(), load: station() }
    };
  }

  function copy(s) {
    return Object.assign({}, s, {
      stations: {
        make: Object.assign({}, s.stations.make),
        wrap: Object.assign({}, s.stations.wrap),
        load: Object.assign({}, s.stations.load)
      }
    });
  }

  // ---- Read-only questions ----------------------------------------------------------
  const power = (s, id) => CONFIG.machinePower[s.stations[id].machine];
  /** True once the target has been met, including all of continued play. */
  const reached = (s) => s.completedMs !== null;
  const autoRate = (s, id) => s.stations[id].elves * CONFIG.stations[id].elfRate * power(s, id);

  /** Presents this station could process right now. */
  function available(s, id) {
    if (id === "make") return Infinity;
    if (id === "wrap") return s.toys;
    return reached(s) ? s.wrapped : Math.min(s.wrapped, CONFIG.target - s.loaded);
  }

  /** Price and effect of the next upgrade, or null when the station is at its maximum. */
  function quote(s, id, kind) {
    const st = s.stations[id], cfg = CONFIG.stations[id];
    const next = copy(s);
    let cost, name;
    if (kind === "elf") {
      if (st.elves >= CONFIG.maxElves) return null;
      cost = Math.round(cfg.elfCost * Math.pow(CONFIG.elfCostGrowth, st.elves));
      name = "Elf " + (st.elves + 1);
      next.stations[id].elves++;
    } else if (kind === "machine") {
      if (st.machine >= cfg.machineCosts.length) return null;
      cost = cfg.machineCosts[st.machine];
      name = cfg.machines[st.machine + 1];
      next.stations[id].machine++;
    } else {
      throw new Error("Unknown upgrade: " + kind);
    }
    return {
      cost, name,
      affordable: s.status === "playing" && s.coins >= cost,
      rateNow: autoRate(s, id), rateNext: autoRate(next, id),
      handNow: power(s, id), handNext: power(next, id)
    };
  }

  const handReady = (s) => s.status === "playing" && s.elapsedMs >= s.handReadyAtMs;

  // ---- Internal mutation, only ever applied to a private copy -----------------------
  function process(s, id, wanted) {
    const n = Math.min(wanted, available(s, id));
    if (n <= 0) return 0;
    if (id === "make") { s.made += n; s.toys += n; }
    if (id === "wrap") { s.toys -= n; s.wrapped += n; }
    if (id === "load") {
      s.wrapped -= n;
      s.loaded += n;
      s.coins += n * CONFIG.coinsPerPresent;
      if (!reached(s) && s.loaded >= CONFIG.target) { s.status = "won"; s.completedMs = s.elapsedMs; }
    }
    return n;
  }

  function step(s) {
    s.elapsedMs += CONFIG.stepMs;
    // Downstream first, so a present never crosses two stations in one step.
    for (const id of ["load", "wrap", "make"]) {
      const st = s.stations[id];
      const rate = autoRate(s, id);
      if (rate === 0) continue;
      if (available(s, id) === 0) { st.progress = 0; continue; } // starved elves cannot bank work
      st.progress += rate * CONFIG.stepMs / 1000;
      const whole = Math.floor(st.progress + EPSILON);
      if (whole > 0) {
        process(s, id, whole);
        st.progress = Math.max(0, st.progress - whole);
      }
      if (s.status !== "playing") return;
    }
    // Win is checked first: a present loaded in the final step makes the sleigh.
    // Once the target is met there is no departure left to miss.
    if (!reached(s) && s.elapsedMs >= CONFIG.durationMs) s.status = "lost";
  }

  // ---- Transitions ------------------------------------------------------------------
  /** Let real time pass. Any call pattern adding up to the same time gives the same result. */
  function advance(state, ms) {
    if (state.status !== "playing" || !(ms > 0)) return state;
    const s = copy(state);
    s.carryMs += ms;
    while (s.carryMs + EPSILON >= CONFIG.stepMs && s.status === "playing") {
      s.carryMs = Math.max(0, s.carryMs - CONFIG.stepMs);
      step(s);
    }
    return s;
  }

  /** One manual action. Returns the same object when nothing could be done. */
  function work(state, id) {
    if (!handReady(state) || available(state, id) === 0) return state;
    const s = copy(state);
    process(s, id, power(s, id));
    s.handReadyAtMs = s.elapsedMs + CONFIG.handCooldownMs;
    return s;
  }

  /** Buy the next elf or machine. Returns the same object when refused. */
  function buy(state, id, kind) {
    const q = quote(state, id, kind);
    if (!q || !q.affordable) return state;
    const s = copy(state);
    s.coins -= q.cost;
    if (kind === "elf") s.stations[id].elves++;
    else s.stations[id].machine++;
    return s;
  }

  /** Carry on after a win with everything intact. No second win and no deadline. */
  function keepPlaying(state) {
    if (state.status !== "won") return state;
    const s = copy(state);
    s.status = "playing";
    s.carryMs = 0; // time left over from the winning frame passed while the shift was over
    if (!reached(s)) s.completedMs = s.elapsedMs;
    return s;
  }

  const api = { CONFIG, STATIONS, createState, advance, work, buy, keepPlaying, reached, quote, available, autoRate, power, handReady };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Workshop = api;
})(typeof window !== "undefined" ? window : globalThis);
