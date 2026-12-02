/* Level 4 – حكايات العالم السحري (Sequential Memory): strictly linear: story video -> hidden -> shuffled event cards -> child orders them -> check -> next story. */
(function () {
  const { $, el, shuffle, sleep, pick, makeDraggable } = UI;
  let root, main, st = null, lumi, token = 0, starsChip, replayOverlay = null;
  const vids = new Set();   // every <video> we create, so we can stop them when leaving

  function buildShell() {
    root = $("#screen-l4"); root.innerHTML = "";
    const hdr = UI.levelHeader("٤ · حكايات العالم السحري"); root.appendChild(hdr); starsChip = hdr.querySelector("[data-role=stars]");
    main = el("main", "level-main"); root.appendChild(main);
    lumi = UI.lumiCorner("encouraging", ""); root.appendChild(lumi.root);
    starsChip.textContent = UI.starsText(Store.totalStars());
  }

  function start() { token++; stopAll(); buildShell(); UI.Nav.show("l4"); Sound.sfx("click"); begin(); }

  /* ---------- flow: one story after the other. Resumes at the first unfinished story (all finished -> replay from story 1) ---------- */
  function begin() {
    const list = MGA.STORIES.filter(x => x.available);
    let i = list.findIndex(x => !Store.progress.stories[x.id]); if (i < 0) i = 0;
    startStory(list[i], i);
  }

  /* ---------- watching ---------- */
  function startStory(story, idx) {
    token++; const n = story.cards.length;
    st = { story, idx, total: MGA.STORIES.filter(x => x.available).length, attempts: 0, slots: Array(n).fill(null), locked: Array(n).fill(false), selected: null, order: [], watched: false };
    renderWatch();
  }

  function frameHTML() {
    return `<div class="video-frame"><video playsinline preload="auto" class="fade" poster="${st.story.poster || ""}"></video>
      <div class="video-cover"><button class="btn btn-big btn-gold pulse" data-role="play">▶ شاهد الحكاية</button></div></div>
      <div class="clip-dots"></div>`;
  }
  function renderWatch() {
    main.innerHTML = "";
    main.appendChild(el("div", "instr", `الحكاية ${st.idx + 1} من ${st.total}: ${st.story.title}`));
    const wrap = el("div", "watch"); wrap.innerHTML = frameHTML(); main.appendChild(wrap);
    lumi.say("شاهد الحكاية بانتباه، ثم سأطلب منك ترتيب الصور!", "thinking");
    wrap.querySelector("[data-role=play]").addEventListener("click", () => runVideo(wrap, false));
  }

  function setClipDots(wrap, n, active) {
    const d = wrap.querySelector(".clip-dots"); d.innerHTML = "";
    for (let i = 0; i < n; i++) d.appendChild(el("div", "dot" + (i <= active ? " on" : "")));
  }
  function applyAudio(v) { const s = Store.settings; v.muted = !(s.musicOn || s.sfxOn); v.volume = 1; }

  async function playSequence(v, clips, my, onClip) {
    for (let i = 0; i < clips.length; i++) {
      v.classList.add("fade"); if (i) await sleep(380);
      if (my !== token) return "aborted";
      v.src = clips[i]; applyAudio(v);
      const ended = new Promise(res => { v.onended = () => res("ended"); v.onerror = () => res("error"); });
      try { await v.play(); } catch (e) { return e && e.name === "NotAllowedError" ? "blocked" : "error"; }
      v.classList.remove("fade"); onClip(i);
      const r = await ended; if (my !== token) return "aborted";
      if (r === "error") return "error";
    }
    return "done";
  }

  async function runVideo(wrap, isReplay) {
    const my = token, v = wrap.querySelector("video"), cover = wrap.querySelector(".video-cover"), clips = st.story.clips;
    vids.add(v); cover.hidden = true;
    Sound.duck(true); Sound.sfx("vstart");
    setClipDots(wrap, clips.length, -1);
    const res = await playSequence(v, clips, my, i => setClipDots(wrap, clips.length, i));
    if (my !== token || res === "aborted") { return; }
    if (res !== "done") {
      Sound.duck(false); cover.hidden = false;
      cover.querySelector("[data-role=play]").textContent = res === "blocked" ? "▶ اضغط للمشاهدة" : "⚠️ تعذّر تشغيل الفيديو – حاول مرة أخرى";
      return;
    }
    Sound.duck(false); Sound.sfx("vend");
    st.watched = true;
    if (isReplay) { closeReplay(); return; }
    lumi.say("رائع! الآن رتّب الصور بحسب ما حدث في الحكاية.", "happy");
    await sleep(1300); if (my !== token) return;
    renderArrange();
  }

  /* ---------- arranging ---------- */
  function renderArrange() {
    const correct = st.story.cards.map(c => c.id);
    let order; do { order = shuffle(correct); } while (order.join() === correct.join());
    st.order = order;
    main.innerHTML = "";
    main.appendChild(el("div", "instr", MGA.ORDER_QUESTION));
    const box = el("div", "arrange"); main.appendChild(box);
    box.innerHTML = `<div class="slots" id="l4-slots"></div><div class="tray" id="l4-tray"></div>
      <div class="arrange-actions"><button class="btn btn-purple btn-small" id="l4-replay">🔁 شاهد الحكاية مرة أخرى</button>
      <button class="btn btn-green" id="l4-check" disabled>✔ تحقّق من إجابتي</button></div>`;
    $("#l4-replay").addEventListener("click", openReplay);
    $("#l4-check").addEventListener("click", check);
    lumi.say(`اسحب الصور إلى الأماكن من ١ إلى ${st.story.cards.length} — أو اضغط على الصورة ثم على المكان.`, "encouraging");
    render();
  }

  const cardById = id => st.story.cards.find(c => c.id === id);
  function cardEl(id, inSlot) {
    const c = cardById(id), d = el("div", "card"); d.dataset.id = id; d.setAttribute("role", "button"); d.setAttribute("aria-label", c.alt);
    d.innerHTML = `<img src="${c.img}" alt="${c.alt}">`;
    return d;
  }
  function render() {
    const slotsBox = $("#l4-slots"), tray = $("#l4-tray"); if (!slotsBox) return;
    slotsBox.innerHTML = ""; tray.innerHTML = ""; const nn = st.slots.length; slotsBox.style.setProperty("--n", nn); tray.style.setProperty("--n", nn);
    st.slots.forEach((id, i) => {
      const s = el("div", "slot" + (st.locked[i] ? " ok" : "")); s.dataset.i = i; s.setAttribute("role", "button"); s.setAttribute("aria-label", "المكان " + (i + 1));
      if (id) {
        const c = cardEl(id, true); if (st.locked[i]) c.insertAdjacentHTML("beforeend", `<span class="ok-mark">✅</span>`);
        if (!st.locked[i]) enableCard(c, { slot: i }); s.appendChild(c);
      } else s.textContent = String(i + 1);
      s.addEventListener("click", ev => { if (ev.target.closest(".card") && !st.selected) return; slotClick(i); });
      slotsBox.appendChild(s);
    });
    st.order.filter(id => !st.slots.includes(id)).forEach(id => {
      const c = cardEl(id); if (st.selected === id) c.classList.add("sel"); enableCard(c, { tray: true }); tray.appendChild(c);
    });
    const full = st.slots.every(Boolean); $("#l4-check").disabled = !full || st.slots.every((x, i) => st.locked[i]);
  }
  function enableCard(c, where) {
    makeDraggable(c, {
      targets: () => [...document.querySelectorAll("#l4-slots .slot")].filter(s => !st.locked[+s.dataset.i]),
      onClick: n => {
        const id = n.dataset.id; Sound.sfx("click");
        if (where.slot != null) {           // placed card: send back to the tray
          if (st.selected) { slotClick(where.slot); return; }
          st.slots[where.slot] = null; render();
        } else { st.selected = st.selected === id ? null : id; render(); }
      },
      onDrop: (n, slot) => {
        const id = n.dataset.id;
        if (!slot) { if (where.slot != null) { st.slots[where.slot] = null; Sound.sfx("drop"); render(); } return; }
        putInSlot(id, +slot.dataset.i, where.slot);
      }
    });
  }
  function slotClick(i) {
    if (st.locked[i]) return;
    if (st.selected) { const id = st.selected; st.selected = null; putInSlot(id, i, null); }
    else if (st.slots[i]) { st.slots[i] = null; Sound.sfx("click"); render(); }
  }
  function putInSlot(id, i, fromSlot) {
    if (st.locked[i]) return;
    const prev = st.slots[i];
    if (fromSlot != null) st.slots[fromSlot] = (prev && !st.locked[fromSlot]) ? prev : null;   // swap between slots
    st.slots[i] = id; st.selected = null;
    Sound.sfx("drop"); render();
  }

  function check() {
    const correct = st.story.cards.map(c => c.id);
    if (!st.slots.every(Boolean)) return;
    st.attempts++;
    const okAll = st.slots.every((id, i) => id === correct[i]);
    if (okAll) {
      st.slots.forEach((_, i) => { st.locked[i] = true; }); render();
      Sound.sfx("correct"); lumi.say(pick(MGA.PRAISE) + " رتّبت الحكاية بشكل صحيح!", "happy");
      UI.confetti(40); $("#l4-check").disabled = true; $("#l4-replay").disabled = true;
      const stars = st.attempts === 1 ? 3 : st.attempts === 2 ? 2 : 1;
      const prev = Store.progress.stories[st.story.id];
      Store.progress.stories[st.story.id] = { stars: Math.max(stars, prev ? prev.stars : 0) }; Store.saveProgress();
      setTimeout(() => Sound.sfx("star"), 500);
      setTimeout(() => finishStory(stars), 2200);
    } else {
      Sound.sfx("wrong");
      st.slots.forEach((id, i) => { if (id === correct[i]) st.locked[i] = true; else if (!st.locked[i]) st.slots[i] = null; });
      render();
      lumi.say(pick(["حاول مرة أخرى، أنت تستطيع! الصور الصحيحة بقيت في مكانها ✅", "قريب جدًا! فكّر: ماذا حدث قبل ماذا؟", "لا بأس! شاهد الحكاية مرة أخرى إن أردت 🔁"]), "encouraging");
    }
  }

  function finishStory(stars) {
    const list = MGA.STORIES.filter(x => x.available), my = token;
    if (st.idx + 1 < list.length) {                                   // next story starts only now (after this ordering task is solved)
      lumi.say("رائع! هيّا نشاهد الحكاية التالية.", "happy");
      setTimeout(() => { if (my === token) startStory(list[st.idx + 1], st.idx + 1); }, 900);
    } else {
      const total = Math.min(...list.map(s => Store.progress.stories[s.id].stars));
      UI.completeLevel(4, total, start);
    }
  }

  /* ---------- replay overlay (cannot be used to skip the first viewing) ---------- */
  function openReplay() {
    if (replayOverlay) return; Sound.sfx("click");
    const o = el("div", "modal"); o.id = "l4-replay-modal";
    o.innerHTML = `<div class="modal-card wide">${frameHTML()}<button class="btn btn-small btn-soft" data-role="close">إغلاق ✖</button></div>`;
    root.appendChild(o); replayOverlay = o;
    o.querySelector("[data-role=close]").addEventListener("click", closeReplay);
    const wrap = o.querySelector(".modal-card");
    wrap.querySelector("[data-role=play]").addEventListener("click", () => runVideo(wrap, true));
    runVideo(wrap, true);
  }
  function closeReplay() {
    if (!replayOverlay) return;
    token++; stopAll(); replayOverlay.remove(); replayOverlay = null; Sound.duck(false);
  }
  function stopAll() { vids.forEach(v => { try { v.pause(); v.removeAttribute("src"); v.load(); v.onended = null; v.onerror = null; } catch (e) {} }); vids.clear(); }

  UI.Nav.onLeave("l4", () => { token++; stopAll(); if (replayOverlay) { replayOverlay.remove(); replayOverlay = null; } Sound.duck(false); });
  window.Level4 = { start, get state() { return st; } };
})();
