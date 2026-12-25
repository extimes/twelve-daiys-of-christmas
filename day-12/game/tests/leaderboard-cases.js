/* Storage and ranking edge cases, shared by Node and the browser test page. */
(function (root) {
  "use strict";
  const inNode = typeof require === "function";
  const L = inNode ? require("../js/leaderboard.js") : root.WorkshopLeaderboard;
  const eq = (a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw Error("expected " + JSON.stringify(b) + ", got " + JSON.stringify(a)); };
  const memory = (initial) => {
    let value = initial;
    return { getItem: () => value, setItem: (key, next) => { eq(key, L.KEY); value = next; } };
  };
  const cases = {
    "leaderboard: absent, malformed and non-array data are empty": () => {
      for (const data of [null, "", "{", "null", "{}", "1", '"ABC"']) eq(L.read(memory(data)), []);
    },
    "leaderboard: invalid records are discarded, extra properties are removed": () => {
      const bad = [null, {}, { initials: "<b>", elapsedMs: 100 }, { initials: "abc", elapsedMs: 100 },
        { initials: "ABCD", elapsedMs: 100 }, { initials: "ABC", elapsedMs: -1 },
        { initials: "ABC", elapsedMs: 600001 }, { initials: "ABC", elapsedMs: "100" },
        { initials: "ABC", elapsedMs: 1.5 }];
      const good = { initials: "A1B", elapsedMs: 123400 };
      eq(L.read(memory(JSON.stringify(bad.concat({ ...good, html: "unsafe" })))), [good]);
    },
    "leaderboard: ranks fastest ten, keeps ties in insertion order": () => {
      const storage = memory(null);
      for (let i = 12; i >= 1; i--) L.add(storage, "AAA", i * 100);
      eq(L.read(storage).map(r => r.elapsedMs), [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]);
      const ties = memory(null);
      L.add(ties, "ONE", 100); L.add(ties, "TWO", 100);
      eq(L.read(ties).map(r => r.initials), ["ONE", "TWO"]);
    },
    "leaderboard: initials require exactly three letters or digits": () => {
      const storage = memory(null);
      eq(L.add(storage, " a1b ", 100).entries, [{ initials: "A1B", elapsedMs: 100 }]);
      for (const initials of ["", "AB", "ABCD", "A B", "<x>", "ééé", null, 123]) eq(L.add(storage, initials, 100).valid, false);
      eq(L.read(storage).length, 1);
    },
    "leaderboard: invalid completion times never write": () => {
      const storage = { getItem: () => null, setItem: () => { throw Error("must not write"); } };
      for (const ms of [NaN, Infinity, -1, 600001, 0.1, "100", null]) eq(L.add(storage, "ABC", ms).valid, false);
      eq(L.add(memory(null), "ABC", 600000).valid, true);
      eq(L.add(memory(null), "ABC", 0).valid, true);
    },
    "leaderboard: unavailable storage and throwing getters are harmless": () => {
      const throwing = { get getItem() { throw Error("blocked"); }, get setItem() { throw Error("blocked"); } };
      for (const storage of [undefined, null, throwing]) {
        eq(L.read(storage), []);
        eq(L.add(storage, "ABC", 123400), { entries: [{ initials: "ABC", elapsedMs: 123400 }], rank: 1, saved: false, valid: true });
      }
    },
    "leaderboard: quota failure preserves previous records and returns unsaved result": () => {
      const storage = { getItem: () => '[{"initials":"OLD","elapsedMs":200}]', setItem: () => { throw Error("quota"); } };
      eq(L.add(storage, "NEW", 100), { entries: [{ initials: "NEW", elapsedMs: 100 }, { initials: "OLD", elapsedMs: 200 }], rank: 1, saved: false, valid: true });
      eq(L.read(storage), [{ initials: "OLD", elapsedMs: 200 }]);
    },
    "leaderboard: persistence survives new reader and time displays simulation precision": () => {
      const storage = memory(null);
      L.add(storage, "ABC", 123400);
      eq(L.read(storage), [{ initials: "ABC", elapsedMs: 123400 }]);
      eq([L.formatTime(0), L.formatTime(123400), L.formatTime(600000)], ["0:00.0", "2:03.4", "10:00.0"]);
    },
    "leaderboard: qualification uses earlier-first ties and exact tenth place": () => {
      const entries = Array.from({ length: 10 }, (_, i) => ({ initials: "AAA", elapsedMs: (i + 1) * 100 }));
      eq(L.qualifies(entries, 999), true);
      eq(L.qualifies(entries, 1000), false);
      eq(L.qualifies([], NaN), false);
      const store = memory(JSON.stringify(entries));
      eq(L.add(store, "BBB", 1000).rank, null);
      eq(L.add(store, "BBB", 999).rank, 10);
    },
    "leaderboard: visit fallback merges without duplicating persisted records": () => {
      const storage = memory(null);
      const first = L.add(storage, "ONE", 200).entries;
      eq(L.add(storage, "TWO", 100, first).entries.length, 2);
      const blocked = { getItem: () => null, setItem: () => { throw Error("quota"); } };
      const visit = L.add(blocked, "ONE", 200).entries;
      const second = L.add(blocked, "ONE", 200, visit).entries;
      eq(second.length, 2);
      eq(L.add(blocked, "TWO", 100, second).entries.length, 3);
    },
    "leaderboard: rereads new records from another tab before inserting": () => {
      const storage = memory(null);
      const old = L.read(storage);
      L.add(storage, "TAB", 100);
      eq(L.add(storage, "NEW", 200, old).entries.map(r => r.initials), ["TAB", "NEW"]);
    }
  };
  const run = () => Object.entries(cases).map(([name, fn]) => {
    try { fn(); return { name, pass: true }; } catch (e) { return { name, pass: false, error: e.message }; }
  });
  if (inNode) module.exports = run; else root.runLeaderboardTests = run;
})(typeof window !== "undefined" ? window : globalThis);

