/* Shared UI helpers: navigation, Lumi, toasts, effects, drag & drop, completion screen */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function shuffle(a, rnd = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  const THEME_FOR = { splash: "menu", menu: "menu", map: "menu", l1: "l1", l2: "l2", l3: "l3", l4: "l4", l5: "l3", complete: "done" };
  const leaveHooks = {};            // screenId -> function called when leaving
  let current = "splash";

  const Nav = {
    get current() { return current; },
    onLeave(id, fn) { leaveHooks[id] = fn; },
    show(id) {
      if (leaveHooks[current]) { try { leaveHooks[current](); } catch (e) { console.error(e); } }
      $$(".screen").forEach(s => s.classList.remove("active"));
      $("#screen-" + id).classList.add("active");
      current = id;
      closeModals();
      Sound.duck(false);
      const th = THEME_FOR[id]; if (th) Sound.play(th);
      document.dispatchEvent(new CustomEvent("screenchange", { detail: id }));
    }
  };

  /* ---------- modals ---------- */
  function openModal(id) { closeModals(); $("#modal-" + id).hidden = false; Sound.sfx("click"); if (id === "howto") { const v = $("#modal-howto video"); try { v.currentTime = 0; v.play().catch(() => {}); } catch (e) {} } }
  function closeModals() { $$(".modal").forEach(m => { m.hidden = true; }); const v = $("#modal-howto video"); if (v) v.pause(); }

  /* ---------- toast ---------- */
  let toastT;
  function toast(msg, ms = 2200) {
    const t = $("#toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms);
  }

  /* ---------- fx ---------- */
  function confetti(n = 36) {
    const layer = $("#fx-layer"); const bits = ["⭐", "✨", "🌟", "💜", "💙", "🔮"];
    for (let i = 0; i < n; i++) {
      const s = el("span", "fx", pick(bits));
      s.style.left = Math.random() * 100 + "%"; s.style.fontSize = 18 + Math.random() * 26 + "px";
      s.style.animationDuration = 2.2 + Math.random() * 2.2 + "s"; s.style.animationDelay = Math.random() * 0.6 + "s";
      layer.appendChild(s); setTimeout(() => s.remove(), 5500);
    }
  }
  function sparkleAt(x, y, n = 10) {
    const layer = $("#fx-layer"); const r = layer.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = el("span", "spark", pick(["✨", "⭐", "💫"]));
      const a = Math.random() * 6.28, d = 40 + Math.random() * 70;
      s.style.left = x - r.left + "px"; s.style.top = y - r.top + "px";
      s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d + "px");
      layer.appendChild(s); setTimeout(() => s.remove(), 1000);
    }
  }
  function sparkleOn(elm, n) { const r = elm.getBoundingClientRect(); sparkleAt(r.left + r.width / 2, r.top + r.height / 2, n); }

  /* ---------- Lumi helper (each level screen has its own corner) ---------- */
  function lumiCorner(pose = "encouraging", text = "") {
    const w = el("div", "lumi-corner");
    w.innerHTML = `<img src="assets/lumi/lumi_${pose}.png" alt=""><div class="bubble"></div>`;
    w.querySelector(".bubble").textContent = text;
    return {
      root: w,
      say(txt, p) {
        w.querySelector(".bubble").textContent = txt;
        if (p) { const im = w.querySelector("img"); im.src = `assets/lumi/lumi_${p}.png`; im.classList.remove("pop"); void im.offsetWidth; im.classList.add("pop"); }
      }
    };
  }

  /* ---------- level header ---------- */
  function levelHeader(title, opts = {}) {
    const h = el("header", "topbar");
    h.innerHTML = `
      <div class="top-left"><button class="icon-btn" data-act="home" aria-label="الرئيسية">🏠</button><button class="icon-btn" data-act="map" aria-label="خريطة المغامرة">🗺️</button></div>
      <h2 class="top-title">${title}</h2>
      <div class="top-right"><span class="chip" data-role="stars">⭐ 0</span><button class="icon-btn" data-act="audio" aria-label="الصوت">🔊</button></div>`;
    h.addEventListener("click", e => {
      const b = e.target.closest("[data-act]"); if (!b) return; Sound.sfx("click");
      const a = b.dataset.act;
      if (a === "home") Nav.show("menu"); else if (a === "map") Nav.show("map"); else if (a === "audio") openModal("settings");
    });
    return h;
  }
  /* ---------- voice: Arabic text-to-speech when the device has it (follows the 'effects' switch) ---------- */
  function speak(text, id) {
    if (id) { Voice.say(id, text); return; }
    Voice.stop(); speakTTS(text);
  }
  function speakTTS(text) {
    try {
      if (!Store.settings.sfxOn || !("speechSynthesis" in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = "ar-EG"; u.rate = 0.9; u.pitch = 1.1;
      const v = speechSynthesis.getVoices().find(x => /^ar/i.test(x.lang)); if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* no voice: written text is always shown */ }
  }
  const stopSpeech = () => { try { Voice.stop(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} };
  const starsText = n => "⭐ " + n;

  /* ---------- pips ---------- */
  function pips(n) {
    const w = el("div", "round-pips");
    for (let i = 0; i < n; i++) w.appendChild(el("div", "pip", "⭐"));
    return {
      root: w,
      set(done, now) { [...w.children].forEach((p, i) => { p.classList.toggle("on", i < done); p.classList.toggle("now", i === now && i >= done); }); }
    };
  }

  /* ============================================================
     Pointer-based drag with click fallback.
     opts: {targets:()=>[els], onClick(el), onStart(el), onDrop(el, target|null), ghostFrom?}
     ============================================================ */
  function makeDraggable(node, opts) {
    node.style.touchAction = "none";
    node.addEventListener("pointerdown", e => {
      if (e.button != null && e.button > 0) return;
      const sx = e.clientX, sy = e.clientY; let ghost = null, moved = false, hot = null;
      const pid = e.pointerId;
      const targetAt = (x, y) => {
        const list = opts.targets ? opts.targets() : [];
        let best = null, bd = 1e9;
        for (const t of list) {
          const r = t.getBoundingClientRect(), m = 14;
          if (x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m) {
            const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)); if (d < bd) { bd = d; best = t; }
          }
        }
        return best;
      };
      const mv = ev => {
        if (ev.pointerId !== pid) return;
        if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
          moved = true;
          ghost = node.cloneNode(true); ghost.classList.add("drag-ghost"); ghost.classList.remove("sel");
          const r = node.getBoundingClientRect(); ghost.style.width = r.width + "px"; ghost.style.height = r.height + "px";
          document.body.appendChild(ghost); node.style.opacity = ".35";
          Sound.sfx("pick"); if (opts.onStart) opts.onStart(node);
        }
        if (moved) {
          ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px";
          const t = targetAt(ev.clientX, ev.clientY);
          if (t !== hot) { if (hot) hot.classList.remove("hot"); hot = t; if (hot) hot.classList.add("hot"); }
        }
      };
      const up = ev => {
        if (ev.pointerId !== pid) return;
        window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
        if (hot) hot.classList.remove("hot");
        if (moved) {
          const t = targetAt(ev.clientX, ev.clientY);
          if (ghost) ghost.remove(); node.style.opacity = "";
          opts.onDrop && opts.onDrop(node, t);
        } else if (ev.type !== "pointercancel") { opts.onClick && opts.onClick(node); }
      };
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });
  }

  /* ---------- level completion ---------- */
  function badgeHTML(lv, earned) {
    return `<div class="badge ${earned ? "" : "locked"}"><div class="medal"><img src="${lv.badgeIcon}" alt=""></div><span>${lv.badge}</span></div>`;
  }
  function starsFor(mistakes, t3, t2) { return mistakes <= t3 ? 3 : mistakes <= t2 ? 2 : 1; }

  function completeLevel(levelId, stars, replayFn) {
    const lv = MGA.LEVELS[levelId - 1];
    const unlocked = Store.completeLevel(levelId, stars);
    const card = $("#complete-card");
    const next = levelId < MGA_LEVEL_COUNT ? MGA.LEVELS[levelId] : null;
    const msg = stars === 3 ? "رائع يا بطل! ذاكرة قوية جدًا!" : stars === 2 ? "أحسنت! أنت تتحسّن كل مرة!" : "أحسنت! الاستمرار يصنع الأبطال!";
    card.innerHTML = `
      <h2>أحسنت! أكملت «${lv.name}»</h2>
      <div class="big-stars">${[1, 2, 3].map(i => `<span class="s" data-i="${i}">⭐</span>`).join("")}</div>
      ${stars === 3 ? `<video class="complete-video" src="assets/intro/stars.mp4" autoplay muted loop playsinline></video>` : `<img class="lumi-hero" src="assets/lumi/lumi_happy.png" alt="لومي">`}
      <div class="bubble" style="margin:0;position:relative;max-width:none">${msg}</div>
      ${badgeHTML(lv, true)}
      ${unlocked ? `<div class="chip">🔓 فُتحت مغامرة جديدة: ${next.name}</div>` : ""}
      ${levelId === MGA_LEVEL_COUNT ? `<div class="chip">🏆 أكملت كل المغامرات الخمس!</div>` : ""}
      <div class="btn-row">
        ${next && Store.isUnlocked(next.id) ? `<button class="btn btn-gold" data-go="next">المغامرة التالية ▶</button>` : ""}
        <button class="btn btn-purple" data-go="map">خريطة المغامرة</button>
        <button class="btn btn-sky" data-go="again">العب مرة أخرى</button>
      </div>`;
    Nav.show("complete");
    Sound.sfx("celebrate"); if (unlocked) setTimeout(() => Sound.sfx("unlock"), 1400);
    confetti(50);
    $$(".big-stars .s", card).forEach((s, i) => { if (i < stars) setTimeout(() => { s.classList.add("on"); Sound.sfx("star"); }, 500 + i * 450); });
    card.onclick = e => {
      const b = e.target.closest("[data-go]"); if (!b) return; Sound.sfx("click");
      const g = b.dataset.go;
      if (g === "map") Nav.show("map"); else if (g === "next") App.startLevel(next.id); else if (g === "again") replayFn();
    };
    document.dispatchEvent(new CustomEvent("levelcomplete", { detail: { levelId, stars } }));
  }

  window.UI = { speakTTS, $, $$, pick, shuffle, sleep, el, Nav, openModal, closeModals, toast, confetti, sparkleAt, sparkleOn, lumiCorner, levelHeader, starsText, pips, makeDraggable, completeLevel, starsFor, badgeHTML, speak, stopSpeech };
})();
