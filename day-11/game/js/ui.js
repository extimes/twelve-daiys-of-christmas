/* Rendering, input and real-time clock. All rules live in game.js. */
(function () {
  "use strict";
  const W = window.Workshop, C = W.CONFIG;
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
    render();
  }
  function frame() {
    if (!running) return;
    hands();
    if (state.status !== "playing") return finish();
    requestAnimationFrame(frame);
  }
  // A hidden tab pauses the shift; time away is never charged to the player.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { catchUp(); release(); want = null; running = false; }
    else if (!$("intro").open && !$("result").open) resume();
  });
  function resume() {
    if (running) return;
    running = true; last = performance.now(); requestAnimationFrame(frame);
  }

  function newGame() {
    started = true; state = W.createState(); want = null; held = false; noteAt = -Infinity;
    $("intro").close(); $("result").close();
    render(); window.scrollTo(0, 0); resume();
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
    const rate = (id) => W.autoRate(s, id);
    if (s.loaded === 0) {
      if (s.wrapped) return "Now load it onto the sleigh to earn star coins.";
      if (s.toys) return "Lovely toy. Now wrap it.";
      return "Make a toy, wrap it, then load it.";
    }
    const late = C.durationMs - s.elapsedMs < 60000 ? "Last minute! " : "";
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
    const left = C.durationMs - s.elapsedMs;
    put($("clock"), "text", workshopTime(s.elapsedMs));
    put($("left"), "text", mmss(left));
    put(document.body, "data-late", left < 60000 ? "yes" : null);
    put($("loaded"), "text", String(s.loaded));
    put($("target"), "text", String(C.target));
    put($("coins"), "text", String(s.coins));
    put($("bar"), "aria-valuemax", String(C.target));
    put($("bar"), "aria-valuenow", String(s.loaded));
    put($("barFill"), "style", "width:" + (100 * s.loaded / C.target) + "%");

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
    $("result").showModal();
  }

  $("introTarget").textContent = C.target;
  $("start").addEventListener("click", newGame);
  $("restart").addEventListener("click", newGame);
  // Start and Play again live only in these dialogs. Browsers may close one on a repeated Escape or Back even
  // when cancel is prevented, so any close that did not come from newGame puts the dialog straight back.
  function keepOpen(d, needed) {
    d.addEventListener("cancel", (e) => e.preventDefault());
    d.addEventListener("close", () => { if (needed() && !d.open) d.showModal(); });
  }
  keepOpen($("intro"), () => !started);
  keepOpen($("result"), () => state.status !== "playing");
  render();
  $("intro").showModal();
})();
