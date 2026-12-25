/* Local completion records. Storage is supplied by the UI so access failures are harmless. */
(function (root) {
  "use strict";
  const KEY = "santas-workshop.day11-2.leaderboard.v1";
  const LIMIT = 10;
  const MAX_TIME = 600000;

  function normalizeInitials(value) {
    return typeof value === "string" ? value.trim().toUpperCase() : "";
  }

  function valid(record) {
    return record && typeof record === "object" &&
      typeof record.initials === "string" && /^[A-Z0-9]{3}$/.test(record.initials) &&
      Number.isInteger(record.elapsedMs) && record.elapsedMs >= 0 && record.elapsedMs <= MAX_TIME;
  }

  function clean(records) {
    if (!Array.isArray(records)) return [];
    return records.filter(valid).map(r => ({ initials: r.initials, elapsedMs: r.elapsedMs }))
      .sort((a, b) => a.elapsedMs - b.elapsedMs).slice(0, LIMIT);
  }

  function read(storage) {
    try { return clean(JSON.parse(storage.getItem(KEY))); }
    catch (_) { return []; }
  }

  function qualifies(entries, elapsedMs) {
    if (!valid({ initials: "AAA", elapsedMs })) return false;
    return clean(entries).filter(r => r.elapsedMs <= elapsedMs).length < LIMIT;
  }

  /** Returns the updated list even when persistence is blocked or full. Invalid input is refused. */
  function add(storage, initials, elapsedMs, fallbackEntries) {
    const record = { initials: normalizeInitials(initials), elapsedMs };
    const scores = read(storage);
    // Preserve visit-only records after quota errors. Merge by multiplicity, as equal records
    // can represent separate completions, while rereading must not duplicate the current list.
    const seen = new Map();
    for (const r of scores) {
      const key = JSON.stringify(r);
      seen.set(key, (seen.get(key) || 0) + 1);
    }
    for (const r of clean(fallbackEntries)) {
      const key = JSON.stringify(r), count = seen.get(key) || 0;
      if (count) seen.set(key, count - 1);
      else scores.push(r);
    }
    const entries = clean(scores);
    if (!valid(record)) return { entries, rank: null, saved: false, valid: false };
    const position = entries.filter(r => r.elapsedMs <= elapsedMs).length + 1;
    const rank = position <= LIMIT ? position : null;
    const next = clean(entries.concat(record));
    try {
      storage.setItem(KEY, JSON.stringify(next));
      return { entries: next, rank, saved: true, valid: true };
    } catch (_) { return { entries: next, rank, saved: false, valid: true }; }
  }

  function formatTime(ms) {
    const tenths = Math.floor(ms / 100);
    return Math.floor(tenths / 600) + ":" + String(Math.floor(tenths / 10) % 60).padStart(2, "0") + "." + tenths % 10;
  }

  const api = { KEY, LIMIT, normalizeInitials, read, add, qualifies, formatTime };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WorkshopLeaderboard = api;
})(typeof window !== "undefined" ? window : globalThis);
