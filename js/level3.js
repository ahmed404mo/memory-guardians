/* Level 3 – مهمة ترتيب كهف لومي (Visual Classification).
   Intro (2 videos) -> stage cards (exactly 3) -> drag-and-drop sorting into reusable magical chests.
   All game data lives in MGA.SORT (js/config.js). Public interface kept: Level3.start(). */
(function () {
  const { $, el, sleep, pick, shuffle } = UI;
  const C = MGA.SORT, P = rel => C.D + rel;
  const ar = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
  let root, main, lumi, starsChip, st = null, token = 0, run = { mistakes: 0 }, lastPt = { x: 0, y: 0 }, tracking = false, vid = null;
  const missing = new Set();                       // assets that failed to load (reported in the console, never shown broken)

  /* ---------- progress (isolated field: Store.progress.sorting) ---------- */
  const sp = () => {
    const p = Store.progress, s = p.sorting;
    if (!s || !Array.isArray(s.stages) || s.stages.length !== C.STAGES.length) p.sorting = { stages: C.STAGES.map(() => false), intro: !!(s && s.intro) };
    return p.sorting;
  };
  const stageDone = i => !!sp().stages[i], stageOpen = i => i === 0 || stageDone(i - 1);
  const refreshStars = () => { if (starsChip) starsChip.textContent = UI.starsText(Store.totalStars()); };
  const stageObjects = s => s.chests.flatMap(c => C.CHESTS[c].items.map(id => ({ id, cat: c })));

  function reportMissing(src) { if (!missing.has(src)) { missing.add(src); console.warn("[Level 3] missing asset:", src); } }
  function img(src, cls, alt) {
    const i = new Image(); i.src = src; i.alt = alt || ""; i.draggable = false; if (cls) i.className = cls;
    i.addEventListener("error", () => { reportMissing(src); i.style.visibility = "hidden"; });
    return i;
  }

  /* ---------- shell: header + cave background (messy photo with the clean photo fading in on top) ---------- */
  function buildShell() {
    root = $("#screen-l3"); root.innerHTML = "";
    root.appendChild(el("div", "bg-img sort-bg", "")); root.lastChild.style.backgroundImage = `url(${P(C.BG_MESSY)})`;
    root.appendChild(el("div", "bg-img sort-bg sort-bg-clean", "")); root.lastChild.style.backgroundImage = `url(${P(C.BG_CLEAN)})`;
    root.appendChild(el("div", "splash-shade sort-shade"));
    const hdr = UI.levelHeader(window.innerWidth < 520 ? "٣ · كهف لومي" : "٣ · مهمة ترتيب كهف لومي"); root.appendChild(hdr);
    starsChip = hdr.querySelector("[data-role=stars]"); hdr.querySelector(".top-title").classList.add("sem-title");
    main = el("main", "level-main sort-main"); root.appendChild(main);
    lumi = UI.lumiCorner("encouraging", ""); root.appendChild(lumi.root); refreshStars();
    setClean(0, true);
  }
  const cleanEl = () => $(".sort-bg-clean", root);
  function setClean(p, instant) { const c = cleanEl(); if (!c) return; if (instant) c.style.transition = "none"; c.style.opacity = String(p); if (instant) { void c.offsetWidth; c.style.transition = ""; } }
  const setView = cls => { main.className = "level-main sort-main " + (cls || ""); main.innerHTML = ""; if (lumi.root.parentNode !== root) root.appendChild(lumi.root); lumi.root.style.display = ""; };

  function trackOn() { if (tracking) return; tracking = true; window.addEventListener("pointermove", trackPt, true); window.addEventListener("pointerup", trackPt, true); }
  function trackOff() { tracking = false; window.removeEventListener("pointermove", trackPt, true); window.removeEventListener("pointerup", trackPt, true); }
  function trackPt(e) { lastPt = { x: e.clientX, y: e.clientY }; }

  function start(skipIntro) {
    token++; UI.stopSpeech(); run = { mistakes: 0 }; st = null; buildShell(); UI.Nav.show("l3"); Sound.sfx("click"); trackOn();
    skipIntro === true ? renderStages() : renderIntro();
  }

  /* ============================================================
     Intro: video 1 (Lumi finds the mess) -> video 2 (the sorting mission) -> start button
     ============================================================ */
  function renderIntro() {
    setView("sort-intro"); const my = token; lumi.root.style.display = "none"; setClean(0, true);
    const seen = !!sp().intro;
    main.innerHTML = `<div class="sort-intro-grid">
        <div class="sort-video-wrap"><video class="sort-video" playsinline preload="auto" aria-label="مقدمة مهمة ترتيب الكهف"></video>
          <button class="sort-vplay" hidden aria-label="شغّل الفيديو">▶</button><span class="sort-vtag"></span></div>
        <div class="sort-intro-side">
          <div class="sem-panel sort-panel"><img src="assets/lumi/lumi_surprised.png" alt=""><p>${C.INTRO_TEXT}</p><button class="sem-say" data-say aria-label="أعد الصوت">🔊</button></div>
          <div class="btn-row"><button class="btn btn-small btn-soft" id="sort-replay" hidden>↻ شاهد الفيديو من جديد</button>${seen ? `<button class="btn btn-small btn-soft" id="sort-skip">تخطي المقدمة ⏭</button>` : ""}</div>
          <button class="btn btn-big btn-gold pulse" id="sort-go" hidden>ابدأ ترتيب الكهف ✨</button>
        </div></div>`;
    const wrap = $(".sort-video-wrap", main), v = $(".sort-video", main), tag = $(".sort-vtag", main), pbtn = $(".sort-vplay", main);
    const go = $("#sort-go"), rep = $("#sort-replay"); vid = v;
    let idx = 0, failed = 0, finished = false, spoke = false;

    const showTag = () => { tag.textContent = `الجزء ${ar(idx + 1)} من ${ar(C.VIDEOS.length)}`; };
    async function play() {
      if (my !== token) return;
      pbtn.hidden = true; Sound.duck(true);
      try { await v.play(); } catch (e) { if (my === token && !finished) pbtn.hidden = false; }   // autoplay blocked -> clear play button
    }
    function load(i) { idx = i; showTag(); v.src = P(C.VIDEOS[i]); v.load(); play(); }
    function finish() {
      if (my !== token || finished) return; finished = true; Sound.duck(false); pbtn.hidden = true; Sound.sfx("vend");
      if (failed >= C.VIDEOS.length) wrap.hidden = true;                      // nothing playable: never show a broken player
      else rep.hidden = false;
      go.hidden = false; sp().intro = true; Store.saveProgress();
      lumi.say("يلا نرتّب الكهف!", "encouraging");
      setTimeout(() => { if (my === token && !spoke) { spoke = true; UI.speak(C.INTRO_TEXT, "L3-intro"); } }, 500);
    }
    v.addEventListener("ended", () => { if (my !== token) return; idx < C.VIDEOS.length - 1 ? load(idx + 1) : finish(); });
    v.addEventListener("error", () => {
      if (my !== token || !v.getAttribute("src")) return; reportMissing(v.getAttribute("src")); failed++;
      idx < C.VIDEOS.length - 1 ? load(idx + 1) : finish();
    });
    pbtn.addEventListener("click", () => { Sound.sfx("click"); play(); });
    rep.addEventListener("click", () => { Sound.sfx("click"); UI.stopSpeech(); failed = 0; finished = false; go.hidden = true; rep.hidden = true; load(0); });
    $("[data-say]", main).addEventListener("click", () => UI.speak(C.INTRO_TEXT, "L3-intro"));
    go.addEventListener("click", () => { Sound.sfx("click"); UI.stopSpeech(); stopVideo(); renderStages(); });
    const sk = $("#sort-skip"); if (sk) sk.addEventListener("click", () => { Sound.sfx("click"); UI.stopSpeech(); stopVideo(); renderStages(); });
    load(0);
  }
  function stopVideo() { if (vid) { try { vid.pause(); vid.removeAttribute("src"); vid.load(); } catch (e) {} vid = null; } Sound.duck(false); }

  /* ============================================================
     Stage cards (exactly three)
     ============================================================ */
  function renderStages() {
    stopVideo(); st = null; token++; setView("sort-stages"); setClean(0, true);
    main.appendChild(el("div", "instr", "اختر مرحلة لترتيب الكهف"));
    const grid = el("div", "sort-stage-grid"); main.appendChild(grid);
    C.STAGES.forEach((s, i) => {
      const open = stageOpen(i), done = stageDone(i), n = s.chests.length * 4;
      const b = el("button", "sort-stage-card" + (open ? "" : " locked")); b.dataset.stage = i;
      b.setAttribute("aria-label", `المرحلة ${ar(i + 1)}: ${s.name}` + (open ? "" : " (مقفلة)"));
      b.innerHTML = `<div class="sort-poster">${s.chests.map(c => `<img src="${P(C.CHESTS[c].img)}" alt="">`).join("")}</div>
        <div class="nm">${ar(i + 1)}. ${s.name}<br><small>المستوى: ${s.diff} · ${ar(s.chests.length)} صناديق · ${ar(n)} أغراض</small></div>
        ${done ? `<span class="done-badge">⭐</span>` : ""}${open ? "" : `<span class="lock-badge">🔒</span>`}`;
      $$$(b);
      b.addEventListener("click", () => { if (!stageOpen(i)) { Sound.sfx("wrong"); UI.toast("🔒 أكمل المرحلة السابقة أولًا!"); return; } Sound.sfx("click"); startStage(i); });
      grid.appendChild(b);
    });
    lumi.say(stageDone(2) ? "الكهف كله منظم! العب أي مرحلة تاني." : "اختر مرحلة وخلّينا نرتّب الكهف!", "encouraging");
  }
  function $$$(card) { card.querySelectorAll("img").forEach(i => i.addEventListener("error", () => { reportMissing(i.getAttribute("src")); i.style.visibility = "hidden"; })); }

  /* ============================================================
     A stage: drag every object into its chest
     ============================================================ */
  function startStage(i) {
    token++; UI.stopSpeech(); const s = C.STAGES[i];
    st = { i, stage: s, objs: stageObjects(s), placed: 0, miss: {}, sel: null, busy: new Set(), total: s.chests.length * 4, over: false };
    renderPlay();
  }

  function renderPlay() {
    const s = st.stage, my = token; setView("sort-play-view " + s.size); lumi.root.style.display = "";
    const hud = el("div", "sort-hud"); main.appendChild(hud); hud.appendChild(lumi.root);
    const side = el("div", "sort-hud-side"); hud.appendChild(side);
    side.innerHTML = `<div class="sort-title">${ar(s.id)} · ${s.name}</div>
      <div class="sort-prog"><span class="sort-count">${ar(0)} / ${ar(st.total)}</span><div class="sort-bar"><i></i></div></div>`;
    const play = el("div", "sort-play"); main.appendChild(play);
    const tray = el("div", "sort-tray"); tray.setAttribute("role", "group"); tray.setAttribute("aria-label", "الأغراض المتبعترة"); play.appendChild(tray);
    const chestBox = el("div", "sort-chests"); chestBox.style.setProperty("--n", s.chests.length); chestBox.dataset.n = s.chests.length; play.appendChild(chestBox);

    const chestEls = s.chests.map(c => {
      const d = C.CHESTS[c], b = el("button", "sort-chest"); b.dataset.cat = c; b.setAttribute("aria-label", d.name);
      b.appendChild(img(P(d.img), "sort-chest-img", d.name));
      b.insertAdjacentHTML("beforeend", `<span class="sort-chest-nm">${d.short}</span><span class="sort-dots">${"<i></i>".repeat(4)}</span>`);
      b.addEventListener("click", () => { if (st.sel) place(st.sel, b); });
      chestBox.appendChild(b); return b;
    });
    st.chestEls = chestEls;

    // objects: mixed order, small deterministic jitter so they look scattered but never overlap (flex layout)
    shuffle(st.objs).forEach((o, k) => {
      const d = C.OBJECTS[o.id], n = el("button", "sort-obj"); n.dataset.id = o.id; n.dataset.cat = o.cat;
      n.style.setProperty("--rot", ((k * 37) % 11 - 5) + "deg"); n.style.setProperty("--dy", ((k * 53) % 9 - 4) + "px");
      n.setAttribute("aria-label", d.name); n.title = d.name; n.appendChild(img(P(d.img), "", d.name));
      n.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(n); } });
      UI.makeDraggable(n, {
        targets: () => chestEls,
        onStart: () => { select(null); },
        onClick: nd => select(st.sel === nd ? null : nd),
        onDrop: (nd, t) => { Sound.sfx("drop"); if (t) place(nd, t, { ...lastPt }); else sendBack(nd, { ...lastPt }); }
      });
      tray.appendChild(n);
    });
    setClean(0, true); updateProgress();
    lumi.say(s.start, "encouraging"); UI.speak(s.start, `L3-s${s.id}-start`);
    setTimeout(() => { if (my === token && st && !st.over && st.placed === 0) lumi.say(C.INSTR, "thinking"); }, 3800);
  }

  function select(node) {
    if (!st) return; st.sel = null;
    main.querySelectorAll(".sort-obj.sel").forEach(x => x.classList.remove("sel"));
    if (node && node.isConnected && !node.dataset.done) {
      st.sel = node; node.classList.add("sel"); Sound.sfx("pick");
      lumi.say(`${C.OBJECTS[node.dataset.id].name}! دوس على الصندوق المناسب.`, "thinking");
    }
    main.classList.toggle("sort-armed", !!st.sel);
  }

  const center = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  function fly(src, size, from, to, opts = {}) {
    const g = document.createElement("img"); g.src = src; g.className = "sort-fly"; g.alt = "";
    g.style.cssText = `width:${size}px;height:${size}px;left:${from.x}px;top:${from.y}px`; document.body.appendChild(g);
    const dx = to.x - from.x, dy = to.y - from.y, end = opts.scale == null ? 1 : opts.scale;
    let a;
    try {
      a = g.animate([{ transform: "translate(-50%,-50%) scale(1.12)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${end})`, opacity: opts.fade ? 0.05 : 1 }],
        { duration: opts.ms || 480, easing: "cubic-bezier(.3,.8,.3,1)", fill: "forwards" });
    } catch (e) { g.remove(); return Promise.resolve(); }
    return a.finished.catch(() => {}).then(() => g.remove());
  }

  /* ---------- the check ---------- */
  async function place(node, chestEl, pt) {
    if (!st || st.over || !node || !node.isConnected || node.dataset.done || st.busy.has(node.dataset.id)) return;
    const id = node.dataset.id, o = C.OBJECTS[id], my = token, cat = node.dataset.cat;
    const nodeRect = node.getBoundingClientRect(), size = Math.min(nodeRect.width, nodeRect.height) || 80, from = pt || center(nodeRect);
    select(null);
    if (chestEl.dataset.cat === cat) {                                              // ----- correct -----
      st.busy.add(id); node.dataset.done = "1"; st.placed++;
      const cr = chestEl.getBoundingClientRect(), to = { x: cr.left + cr.width / 2, y: cr.top + cr.height * 0.38 };
      node.remove(); updateProgress();
      Sound.sfx("chest"); chestEl.classList.add("open");
      await fly(P(o.img), size, from, to, { scale: 0.35, fade: true, ms: 520 });
      if (my !== token) return;
      chestEl.classList.remove("open"); chestEl.classList.add("glow"); setTimeout(() => chestEl.classList.remove("glow"), 1000);
      const dots = chestEl.querySelectorAll(".sort-dots i"), put = st.objs.filter(x => x.cat === cat).length - main.querySelectorAll(`.sort-obj[data-cat="${cat}"]`).length;
      dots.forEach((d, k) => d.classList.toggle("on", k < put));
      Sound.sfx("correct"); setTimeout(() => Sound.sfx("sparkle"), 180); UI.sparkleOn(chestEl, 12);
      const msg = `${pick(["برافو يا بطل!", "أحسنت!", "رائع!", "ممتاز يا بطل!"])} حطيت ${o.name} في ${C.CHESTS[cat].name} الصحيح!`;
      lumi.say(msg, "happy"); UI.speak(msg);
      if (st.placed >= st.total) { st.over = true; await sleep(1100); if (my === token) finishStage(); }
    } else {                                                                         // ----- not this chest: gentle, never punishing -----
      run.mistakes++; st.miss[id] = (st.miss[id] || 0) + 1; Sound.sfx("wrong");
      chestEl.classList.remove("nope"); void chestEl.offsetWidth; chestEl.classList.add("nope"); setTimeout(() => chestEl.classList.remove("nope"), 700);
      const rightChest = st.chestEls.find(c => c.dataset.cat === cat);
      const msg = `قريب جدًا! بص على الصندوق كويس، دي ${C.CHESTS[cat].single} ولا ${C.CHESTS[chestEl.dataset.cat].single}؟`;
      lumi.say(msg, "encouraging"); UI.speak(msg);
      if (st.miss[id] >= 2 && rightChest) { rightChest.classList.add("hint"); setTimeout(() => rightChest.classList.remove("hint"), 2600); }
      sendBack(node, from);
    }
  }
  async function sendBack(node, from) {
    if (!node || !node.isConnected) return; const r = node.getBoundingClientRect(), size = Math.min(r.width, r.height) || 80, my = token;
    node.style.visibility = "hidden";
    await fly(P(C.OBJECTS[node.dataset.id].img), size, from, center(r), { ms: 420 });
    if (node.isConnected) node.style.visibility = "";
    if (my !== token) return;
  }

  function updateProgress() {
    const c = $(".sort-count", main), bar = $(".sort-bar i", main); if (!st) return;
    if (c) c.textContent = `${ar(st.placed)} / ${ar(st.total)}`; if (bar) bar.style.width = (st.placed / st.total * 100) + "%";
    setClean(st.placed / st.total);                                               // the cave tidies up as the child works
  }

  /* ---------- stage complete ---------- */
  function finishStage() {
    const i = st.i, s = st.stage, first = !stageDone(i); sp().stages[i] = true; Store.saveProgress();
    UI.confetti(34); Sound.sfx("celebrate"); setTimeout(() => Sound.sfx("star"), 700);
    setView("sort-done"); lumi.root.style.display = "none"; setClean(1); refreshStars(); const my = token;
    const last = i === C.STAGES.length - 1;
    main.innerHTML = `<div class="sort-done-box"><img class="sort-done-lumi" src="assets/lumi/lumi_happy.png" alt="لومي سعيد">
        <div class="sem-panel big sort-panel"><p>${s.done}</p></div><div class="sem-star pop">⭐</div>
        <div class="chip">${first ? "كسبت نجمة جديدة!" : "سبق وكسبت نجمة المرحلة دي"}</div>
        ${last ? `<button class="btn btn-big btn-gold pulse" id="sort-fin">متابعة ▶</button>`
               : `<div class="btn-row"><button class="btn btn-gold" id="sort-next">المرحلة التالية ▶</button><button class="btn btn-purple" id="sort-back">اختيار المراحل</button></div>`}</div>`;
    UI.speak(s.done, `L3-s${s.id}-done`);
    if (last) {
      $("#sort-fin").addEventListener("click", () => { UI.stopSpeech(); UI.completeLevel(3, UI.starsFor(run.mistakes, 5, 14), () => start(true)); });
    } else {
      $("#sort-next").addEventListener("click", () => { Sound.sfx("click"); UI.stopSpeech(); startStage(i + 1); });
      $("#sort-back").addEventListener("click", () => { Sound.sfx("click"); UI.stopSpeech(); renderStages(); });
    }
  }

  UI.Nav.onLeave("l3", () => { token++; UI.stopSpeech(); stopVideo(); trackOff(); document.querySelectorAll(".sort-fly").forEach(x => x.remove()); });
  window.Level3 = { start, stages: C.STAGES, get state() { return st; }, get missing() { return [...missing]; } };
})();
