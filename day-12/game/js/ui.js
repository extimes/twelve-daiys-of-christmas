/* Rendering, input and real-time clock. All rules live in game.js, high scores in leaderboard.js. */
(function () {
  "use strict";
  const W = window.Workshop, C = W.CONFIG, L = window.WorkshopLeaderboard;
  const $ = (id) => document.getElementById(id);
  const TEXT = {
    make: { title: "1. Manufacture", action: "Make", item: ["toy", "toys"],
            pile: "icon-wood", waiting: () => "Wood always in stock", starved: "" },
    wrap: { title: "2. Wrap", action: "Wrap", item: ["toy", "toys"],
            pile: "icon-toy", waiting: (n) => n + (n === 1 ? " toy" : " toys") + " waiting to wrap", starved: "Waiting for toys" },
    load: { title: "3. Load", action: "Load", item: ["gift", "gifts"],
            pile: "icon-present", waiting: (n) => n + (n === 1 ? " present" : " presents") + " waiting to load", starved: "Waiting for wrapped presents" }
  };
  const PILE_MAX = 6;
  const SUSPEND_MS = 5000; // a longer frame gap means the device slept, so it is not play time

  let state = W.createState();
  let started = false, running = false, last = 0;
  let want = null, held = false, worked = false; // station the hands are asked to work at; worked = this press has already produced
  let noteAt = -Infinity;
  let raf = 0;
  let resultNeeded = false, resultAt = 0; // the result dialog stays until one of its buttons is used
  let pendingMs = null;                   // a completion time that has no initials yet
  const views = {};

  // Only touch the DOM when something changed.
  const cache = new WeakMap();
  function put(el, key, value) {
    let c = cache.get(el);
    if (!c) cache.set(el, (c = {}));
    if (c[key] === value) return;
    c[key] = value;
    if (key === "text") el.textContent = value;
    else if (key === "html") el.innerHTML = value; // only ever built from constants and numbers
    else if (value === null) el.removeAttribute(key);
    else el.setAttribute(key, value);
  }

  const mmss = (ms) => { const t = Math.ceil(ms / 1000); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
  const perSec = (r) => (Math.round(r * 100) / 100) + "/s";
  function workshopTime(ms) {
    const mins = Math.floor((C.clockStartHour + (C.clockEndHour - C.clockStartHour) * ms / C.durationMs) * 60);
    if (mins >= 1440) return "Midnight";
    const h = Math.floor(mins / 60);
    return (h % 12 || 12) + ":" + String(mins % 60).padStart(2, "0") + (h < 12 ? " AM" : " PM");
  }

  function fill(box, name, n) { box.innerHTML = ("<img src=\"assets/" + name + ".webp\" alt=\"\" hidden>").repeat(n); }
  function show(box, n) { [...box.children].forEach((img, i) => put(img, "hidden", i < n ? null : "")); }

  // ---- Transitions: decoration only, so play and input never wait for them ------------
  const HANDOFF_MS = 450, HANDOFF_GAP_MS = 900;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const NEXT = { make: "wrap", wrap: "load" };
  const CARGO = { make: "icon-toy", wrap: "icon-present", load: "icon-present" };
  const sent = {}; // per station: work already shown leaving, and when the last piece left

  /** Gingerbread doors open on the new scene, which is already live behind them. */
  function curtain(words) {
    const el = $("curtain");
    if (calm.matches || !el.showPopover) return;
    if (el.matches(":popover-open")) el.hidePopover(); // reopening restarts it, above any open dialog
    $("curtainText").textContent = words;
    el.showPopover();
  }
  $("curtain").addEventListener("animationend", (e) => { if (e.target === $("curtain")) $("curtain").hidePopover(); });

  /** One piece travels from a station to the next one, or from Load to the sleigh. */
  function handOff() {
    const done = { make: state.made, wrap: state.made - state.toys, load: state.loaded };
    const now = performance.now();
    for (const id of W.STATIONS) {
      const was = sent[id] || (sent[id] = { n: 0, at: -Infinity });
      const moved = done[id] > was.n;
      was.n = done[id];
      if (!moved || now - was.at < HANDOFF_GAP_MS || calm.matches || !Element.prototype.animate) continue;
      was.at = now;
      const a = views[id].work.getBoundingClientRect();
      const b = (NEXT[id] ? views[NEXT[id]].work : $("bar")).getBoundingClientRect();
      const img = document.createElement("img");
      img.src = "assets/" + CARGO[id] + ".webp"; img.alt = ""; img.className = "cargo";
      document.body.append(img);
      const at = (r, lift) => "translate(" + (r.left + r.width / 2 - 16) + "px," + (r.top - 30 - lift) + "px)";
      const mid = { left: (a.left + b.left) / 2, width: (a.width + b.width) / 2, top: (a.top + b.top) / 2 };
      const flight = img.animate([{ transform: at(a, 0) }, { transform: at(mid, 22) }, { transform: at(b, 0) }], { duration: HANDOFF_MS, easing: "ease-in-out" });
      flight.onfinish = flight.oncancel = () => img.remove();
    }
  }
  function clearCargo() {
    document.querySelectorAll(".cargo").forEach((el) => el.remove());
    for (const id in sent) delete sent[id];
  }

  // ---- Build stations ---------------------------------------------------------------
  for (const id of W.STATIONS) {
    const root = $("stationTemplate").content.firstElementChild.cloneNode(true);
    const q = (s) => root.querySelector(s);
    root.dataset.station = id;
    q("h2").textContent = TEXT[id].title;
    const v = views[id] = { root, crew: q(".crew"), status: q(".status"), pile: q(".pile"),
      count: q(".count"), elves: q(".elves"), rate: q(".rate"), machine: q(".machine"),
      work: q(".work"), workText: q(".work span"), queue: q(".queue"), cool: q(".cool"), buys: root.querySelectorAll(".buy") };

    // Press works at once, holding repeats. Keyboard and assistive clicks arrive without a pointer.
    let viaPointer = false;
    v.work.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      viaPointer = true; want = id; held = true; worked = false; hands();
    });
    v.work.addEventListener("click", () => {
      if (viaPointer) { viaPointer = false; return; }
      want = id; held = false; worked = false; hands();
    });
    v.work.addEventListener("pointerleave", release);
    v.work.addEventListener("contextmenu", (e) => e.preventDefault());
    v.buys.forEach((b) => b.addEventListener("click", () => { catchUp(); state = W.buy(state, id, b.dataset.kind); render(); }));
    // All pictures are in the page from the start, so losing the connection mid-game cannot break them.
    fill(v.crew, "elf", C.maxElves);
    fill(v.pile, TEXT[id].pile, PILE_MAX);
    $("stations").append(root);
  }
  function release() { held = false; if (worked) want = null; } // an early tap still counts, a finished hold adds nothing
  ["pointerup", "pointercancel", "blur"].forEach((t) => window.addEventListener(t, release));

  // ---- Time -------------------------------------------------------------------------
  function catchUp() {
    const now = performance.now();
    const gap = now - last;
    last = now;
    if (running && gap <= SUSPEND_MS) state = W.advance(state, gap);
  }
  function hands() {
    if (!running) return;
    catchUp();
    if (want && W.handReady(state)) {
      const next = W.work(state, want);
      if (next !== state) { worked = true; pop(want, W.power(state, want)); }
      state = next;
      if (!held) want = null;
    }
    handOff();
    render();
  }
  function frame() {
    if (!running) return;
    hands();
    if (state.status !== "playing") return finish();
    raf = requestAnimationFrame(frame);
  }
  // A hidden tab pauses the shift; time away is never charged to the player.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { catchUp(); release(); want = null; running = false; }
    else if (!$("intro").open && !$("result").open) resume();
  });
  function resume() {
    if (running) return;
    running = true; last = performance.now();
    cancelAnimationFrame(raf); // a frame left over from before a pause must not start a second loop
    raf = requestAnimationFrame(frame);
  }

  /** Without this, WebKit resumes Tab order from the closed dialog at the end of the page and leaves the page. */
  function enterWorkshop() { $("workshop").focus({ preventScroll: true }); }

  function newGame() {
    started = true; state = W.createState(); want = null; held = false; noteAt = -Infinity;
    resultNeeded = false; pendingMs = null; clearCargo();
    $("intro").close(); $("result").close();
    render(); window.scrollTo(0, 0); resume(); enterWorkshop();
    curtain("The shift begins");
  }
  function keepPlaying() {
    const first = state.status === "won";
    state = W.keepPlaying(state); want = null; held = false; noteAt = -Infinity;
    resultNeeded = false; $("result").close();
    render(); resume(); enterWorkshop();
    if (first) curtain("Bonus shift");
  }

  // ---- Draw -------------------------------------------------------------------------
  function pop(id, n) {
    const el = document.createElement("span");
    el.className = "pop"; el.textContent = "+" + n;
    el.addEventListener("animationend", () => el.remove());
    views[id].work.append(el);
  }

  /** Santa's reading of the line: names the constraint in plain words. */
  function advice(s) {
    const bonus = W.reached(s);
    const rate = (id) => W.autoRate(s, id);
    if (s.loaded === 0) {
      if (s.wrapped) return "Now load it onto the sleigh to earn star coins.";
      if (s.toys) return "Lovely toy. Now wrap it.";
      return "Make a toy, wrap it, then load it.";
    }
    const late = !bonus && C.durationMs - s.elapsedMs < 60000 ? "Last minute! " : "";
    if (s.toys >= 10 && s.toys >= s.wrapped) return late + "Toys are piling up. Wrapping can't keep pace, so add muscle at Wrap.";
    if (s.wrapped >= 10) return late + "Wrapped presents are piling up. Loading is holding us back.";
    const bare = W.STATIONS.filter((id) => !s.stations[id].elves);
    if (bare.length === 3) return late + "An elf keeps working while your hands are busy elsewhere.";
    if (bare.length) return late + "No elf yet at " + bare.map((id) => TEXT[id].action).join(" or ") + ". It only moves when you do.";
    const slow = W.STATIONS.slice().sort((a, b) => rate(a) - rate(b))[0];
    return late + TEXT[slow].action + " is our slowest station at " + perSec(rate(slow)) + ". The sleigh fills no faster than that.";
  }

  function stationStatus(s, id) {
    const n = W.available(s, id), idle = id !== "make" && n === 0;
    if (idle) return ["idle", "⏸ " + TEXT[id].starved];
    if (id !== "make" && n >= 10) return ["jam", "⚠ Piling up"];
    return s.stations[id].elves ? ["ok", "✓ Working"] : ["idle", "✋ By hand only"];
  }

  function render() {
    const s = state;
    const bonus = W.reached(s) && s.status === "playing"; // continued play has no departure to count down to
    const left = Math.max(0, C.durationMs - s.elapsedMs);
    put($("clockLabel"), "text", bonus ? "Bonus shift" : "Christmas Eve");
    put($("clock"), "text", bonus ? mmss(s.elapsedMs) : workshopTime(s.elapsedMs));
    put($("departure"), "hidden", bonus ? "" : null);
    put($("completed"), "hidden", bonus ? null : "");
    if (bonus) put($("completed"), "text", C.target + " in " + L.formatTime(s.completedMs));
    put($("finish"), "hidden", bonus ? null : "");
    put($("left"), "text", mmss(left));
    put(document.body, "data-late", !bonus && left < 60000 ? "yes" : null);
    put($("loaded"), "text", String(s.loaded));
    put($("target"), "text", String(C.target));
    put($("coins"), "text", String(s.coins));
    put($("bar"), "aria-valuemax", String(C.target));
    put($("bar"), "aria-valuenow", String(Math.min(s.loaded, C.target)));
    put($("barFill"), "style", "width:" + Math.min(100, 100 * s.loaded / C.target) + "%");

    // Hold each note long enough to read.
    const now = performance.now();
    if (now - noteAt > 2500 || s.loaded === 0) {
      const text = advice(s);
      if (text !== $("note").textContent) { put($("note"), "text", text); noteAt = now; }
    }

    const cooling = Math.max(0, s.handReadyAtMs - s.elapsedMs) / C.handCooldownMs;
    for (const id of W.STATIONS) {
      const v = views[id], st = s.stations[id], t = TEXT[id], n = W.available(s, id);
      const [kind, words] = stationStatus(s, id);
      put(v.root, "data-status", kind);
      put(v.status, "text", words);
      put(v.root, "data-machine", String(st.machine));
      show(v.crew, st.elves);

      const waiting = id === "make" ? 3 : id === "wrap" ? s.toys : s.wrapped;
      show(v.pile, waiting);
      put(v.count, "text", t.waiting(waiting));
      put(v.elves, "text", st.elves + " of " + C.maxElves);
      put(v.rate, "text", perSec(W.autoRate(s, id)));
      put(v.machine, "text", C.stations[id].machines[st.machine] + " (×" + W.power(s, id) + ")");

      const p = W.power(s, id);
      put(v.workText, "text", t.action + " " + p + " " + t.item[p === 1 ? 0 : 1]);
      put(v.queue, "text", id === "make" ? "wood ready" : waiting + " waiting");
      put(v.work, "aria-disabled", n === 0 ? "true" : null);
      put(v.cool, "style", "transform:scaleX(" + cooling.toFixed(2) + ")");

      v.buys.forEach((b) => {
        const kindOf = b.dataset.kind, o = W.quote(s, id, kindOf);
        put(b, "aria-disabled", o && o.affordable ? null : "true");
        if (!o) { put(b, "html", "<b>" + (kindOf === "elf" ? "Full crew" : "Top machine") + "</b><small>Nothing left to buy</small>"); return; }
        const speed = perSec(o.rateNow) + " → " + perSec(o.rateNext);
        const effect = kindOf === "elf" ? "Auto " + speed
          : (o.rateNext ? "Auto " + speed : "Elves work ×" + o.handNext) + "<br>Hand " + o.handNow + " → " + o.handNext;
        const short = o.cost - s.coins;
        put(b, "html", "<b>" + (kindOf === "elf" ? "Hire an elf" : o.name) + "</b><small>" + effect + "</small>" +
          '<span class="price"><img src="assets/icon-coin.webp" alt="">' + o.cost + "<span class='sr'> coins</span>" +
          (short > 0 ? " <em>need " + short + " more</em>" : " <em>Buy</em>") + "</span>");
      });
    }
  }

  function finish() {
    running = false; want = null; held = false;
    render();
    const s = state, won = s.status === "won", left = C.durationMs - s.elapsedMs;
    $("result").dataset.outcome = s.status;
    $("resultTitle").textContent = won ? "The sleigh is away!" : "Midnight. The sleigh had to go.";
    const stuck = s.toys + s.wrapped;
    const where = s.toys > s.wrapped ? "at Wrap" : "at Load";
    $("resultText").textContent = won
      ? "All " + C.target + " presents are aboard. Christmas is saved."
      : "You were " + (C.target - s.loaded) + " presents short." +
        (stuck >= 10 ? " " + stuck + " more were still in the workshop, mostly stuck " + where + "." : " The whole line needed more speed, so try spending coins sooner.");
    $("resultLoaded").textContent = s.loaded + " of " + C.target;
    $("resultUsed").textContent = mmss(C.durationMs - Math.ceil(left / 1000) * 1000); // used + left always reads 10:00
    $("resultLeft").textContent = mmss(left);
    $("resultUsedLabel").textContent = "Time used";
    $("resultLeftLabel").textContent = "Time left";
    pendingMs = won ? s.completedMs : null;
    openResult();
    curtain(won ? "The sleigh is away!" : "Midnight");
  }
  /** Leaving continued play is a summary, not another victory. Nothing is lost by looking. */
  function finishShift() {
    if (!running) return;
    catchUp();
    running = false; want = null; held = false;
    render();
    $("result").dataset.outcome = "bonus";
    $("resultTitle").textContent = "Bonus shift";
    $("resultText").textContent = "Your time to " + C.target + " is unchanged by extra play. Play again starts a new workshop.";
    $("resultLoaded").textContent = String(state.loaded);
    $("resultUsedLabel").textContent = "Time to " + C.target;
    $("resultUsed").textContent = L.formatTime(state.completedMs);
    $("resultLeftLabel").textContent = "Whole shift";
    $("resultLeft").textContent = mmss(state.elapsedMs);
    openResult();
  }
  function openResult() {
    $("scoreForm").hidden = pendingMs === null;
    if (pendingMs !== null) {
      $("scoreTime").textContent = L.formatTime(pendingMs);
      $("scoreRank").textContent = L.qualifies(board(), pendingMs) ? "A top 10 time!" : "Outside the top 10, which is all the board keeps.";
    }
    $("initials").value = ""; $("scoreError").textContent = ""; $("scoreStatus").textContent = "";
    $("initials").removeAttribute("aria-invalid");
    $("keep").hidden = !W.reached(state);
    drawScores(board());
    resultNeeded = true; resultAt = performance.now();
    $("result").showModal();
    $("result").scrollTop = 0;
  }
  // The dialog can appear under a finger that is still tapping, so its buttons ignore the first moment.
  const deliberate = (fn) => () => { if (performance.now() - resultAt > 500) fn(); };

  // ---- Leaderboard ------------------------------------------------------------------
  /** Even reading window.localStorage throws in some privacy modes. */
  function storage() { try { return window.localStorage; } catch (e) { return null; } }
  let unsaved = null; // the whole board, kept for this visit when the browser refused to store it
  const board = () => unsaved || L.read(storage());
  function drawScores(entries, mine) {
    document.querySelectorAll(".scores").forEach((box) => {
      const rows = entries.map((entry, i) => {
        const li = document.createElement("li");
        if (i + 1 === mine) li.className = "mine";
        for (const text of [i + 1 + ".", entry.initials, L.formatTime(entry.elapsedMs)]) {
          const span = document.createElement("span");
          span.textContent = text; li.append(span);
        }
        return li;
      });
      box.querySelector(".score-list").replaceChildren(...rows);
      box.querySelector(".score-list").hidden = !rows.length;
      box.querySelector(".score-empty").hidden = !!rows.length;
    });
  }
  $("scoreForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (pendingMs === null) return;
    const initials = L.normalizeInitials($("initials").value);
    const { entries, rank, saved, valid } = L.add(storage(), initials, pendingMs, unsaved);
    if (!valid) {
      $("scoreError").textContent = "Use exactly three letters or numbers.";
      $("initials").setAttribute("aria-invalid", "true"); $("initials").focus();
      return;
    }
    unsaved = saved ? null : entries;
    const time = pendingMs;
    pendingMs = null;
    $("scoreForm").hidden = true;
    drawScores(entries, rank);
    $("scoreStatus").textContent = (rank ? initials + " is number " + rank + "." : initials + ", " + L.formatTime(time) + " is outside the top 10.") +
      (saved || !rank ? "" : " This browser is not storing scores, so it lasts only until you leave the page.");
    $("scoreStatus").focus();
  });

  $("introTarget").textContent = C.target;
  $("start").addEventListener("click", newGame);
  $("restart").addEventListener("click", deliberate(newGame));
  $("keep").addEventListener("click", deliberate(keepPlaying));
  $("finish").addEventListener("click", finishShift);
  // Start and Play again live only in these dialogs. Browsers may close one on a repeated Escape or Back even
  // when cancel is prevented, so any close that did not come from a dialog button puts the dialog straight back.
  function keepOpen(d, needed) {
    d.addEventListener("cancel", (e) => e.preventDefault());
    d.addEventListener("close", () => { if (needed() && !d.open) d.showModal(); });
  }
  keepOpen($("intro"), () => !started);
  keepOpen($("result"), () => resultNeeded);
  render();
  drawScores(board());
  $("intro").showModal();
})();
