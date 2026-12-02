/* App controller: splash, menu, map, settings, modals, level launching. */
(function () {
  const { $, $$, el, Nav } = UI;

  const App = {
    startLevel(id) {
      if (!Store.isUnlocked(id)) { Sound.sfx("wrong"); UI.toast("🔒 أكمل المغامرة السابقة أولًا!"); return; }
      ({ 1: Level1, 2: Level2, 3: Level3, 4: Level4, 5: Level5 })[id].start();
    }
  };
  window.App = App;

  /* ---------- map ---------- */
  function renderMap() {
    const stage = $("#map-stage"); $$(".node,.node-label,.node-stars", stage).forEach(n => n.remove());
    const p = Store.progress;
    MGA.LEVELS.forEach(lv => {
      const pos = MGA.MAP_NODES[lv.id], unlocked = Store.isUnlocked(lv.id), done = p.completed[lv.id];
      const b = el("button", "node " + (done ? "done" : unlocked ? (lv.id === p.unlocked ? "current" : "") : "locked"));
      b.dataset.level = lv.id; b.style.left = pos.x + "%"; b.style.top = pos.y + "%";
      b.setAttribute("aria-label", `المستوى ${lv.id}: ${lv.name}` + (!unlocked ? " (مقفل)" : ""));
      b.innerHTML = `${lv.id}${!unlocked ? '<span class="lock">🔒</span>' : ""}`;
      b.addEventListener("click", () => {
        if (!unlocked) { b.classList.remove("wobble"); void b.offsetWidth; b.classList.add("wobble"); App.startLevel(lv.id); return; }
        Sound.sfx("click"); App.startLevel(lv.id);
      });
      stage.appendChild(b);
      const lab = el("div", "node-label", lv.name + (done ? ` ${"⭐".repeat(p.stars[lv.id] || 1)}` : ""));
      lab.style.left = pos.x + "%"; lab.style.top = `calc(${pos.y}% - clamp(36px,5.6vw,62px))`; lab.dataset.level = lv.id; stage.appendChild(lab);
    });
    layoutMapLabels();
    $("#map-stars").textContent = UI.starsText(Store.totalStars());
    const next = Math.min(p.unlocked, MGA_LEVEL_COUNT);
    $("#map-bubble").textContent = p.completed[MGA_LEVEL_COUNT] ? "أنت بطل الذاكرة! أكملت كل المغامرات ✨" : `هيّا إلى «${MGA.LEVELS[next - 1].name}»!`;
  }

  /* Labels sit under their station (wrapped, clamped inside the map) so they never hide behind a neighbouring circle. */
  function layoutMapLabels() {
    const stage = $("#map-stage"); if (!stage || !stage.clientWidth) return;
    const compact = stage.clientWidth < 700;
    // On small screens the five names cannot fit beside the stations without covering each other.
    // The stations stay (aria-label + title carry the name) and Lumi's bubble names the next adventure.
    $$(".node-label", stage).forEach(lab => { lab.style.display = compact ? "none" : ""; });
    $$(".node", stage).forEach(n => { const lv = MGA.LEVELS.find(x => x.id === +n.dataset.level); if (lv) n.title = lv.name; });
  }
  window.addEventListener("resize", layoutMapLabels);

  /* ---------- gentle "turn your phone" prompt (portrait phones only, can be dismissed) ---------- */
  function setupRotateHint() {
    const box = document.createElement("div"); box.id = "rotate-hint"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "اقلب الهاتف");
    box.innerHTML = '<svg class="rot-ic" width="72" height="72" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18.5h2"/></svg><p>الأفضل أن تلعب والهاتف مقلوب بالعرض ↻<br>اقلب الهاتف يا بطل!</p><button class="btn btn-small btn-soft" type="button" id="rotate-go">كمّل هكذا</button>';
    document.body.appendChild(box);
    let dismissed = false;
    try { dismissed = sessionStorage.getItem("mga_rot") === "1"; } catch (e) {}
    const check = () => {
      const portraitPhone = matchMedia("(orientation:portrait) and (max-width:640px)").matches;
      box.classList.toggle("show", portraitPhone && !dismissed);
    };
    $("#rotate-go").addEventListener("click", () => { dismissed = true; try { sessionStorage.setItem("mga_rot", "1"); } catch (e) {} check(); });
    window.addEventListener("resize", () => { if (!matchMedia("(orientation:portrait)").matches) { dismissed = false; try { sessionStorage.removeItem("mga_rot"); } catch (e) {} } check(); });
    window.addEventListener("orientationchange", check);
    check();
  }

  /* ---------- badges ---------- */
  function renderBadges() {
    $("#badge-shelf").innerHTML = MGA.LEVELS.map(lv => UI.badgeHTML(lv, !!Store.progress.completed[lv.id])).join("");
  }

  /* ---------- settings ---------- */
  function syncSettings() {
    const s = Store.settings;
    $("#tg-music").setAttribute("aria-pressed", String(s.musicOn)); $("#tg-sfx").setAttribute("aria-pressed", String(s.sfxOn));
    $("#vol-music").value = Math.round(s.musicVol * 100); $("#vol-sfx").value = Math.round(s.sfxVol * 100);
  }
  function wireSettings() {
    $("#tg-music").addEventListener("click", () => { Store.settings.musicOn = !Store.settings.musicOn; Store.saveSettings(); syncSettings(); Sound.applyVolumes(); });
    $("#tg-sfx").addEventListener("click", () => { Store.settings.sfxOn = !Store.settings.sfxOn; Store.saveSettings(); syncSettings(); Sound.applyVolumes(); if (Store.settings.sfxOn) Sound.sfx("click"); });
    $("#vol-music").addEventListener("input", e => { Store.settings.musicVol = e.target.value / 100; Store.saveSettings(); Sound.applyVolumes(); });
    $("#vol-sfx").addEventListener("input", e => { Store.settings.sfxVol = e.target.value / 100; Store.saveSettings(); Sound.applyVolumes(); });
    $("#vol-sfx").addEventListener("change", () => Sound.sfx("correct"));
    $("#btn-test-sfx").addEventListener("click", () => Sound.sfx("correct"));
    let armed = false;
    $("#btn-reset").addEventListener("click", () => {
      if (!armed) { armed = true; $("#reset-hint").hidden = false; setTimeout(() => { armed = false; $("#reset-hint").hidden = true; }, 4000); return; }
      Store.reset(); armed = false; $("#reset-hint").hidden = true; renderMap(); UI.toast("تم مسح التقدم"); 
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    syncSettings(); wireSettings(); renderMap(); renderBadges(); setupRotateHint();
    // first gesture unlocks audio in every browser
    const unlock = () => { Sound.init(); window.removeEventListener("pointerdown", unlock); };
    window.addEventListener("pointerdown", unlock);

    $("#btn-splash-start").addEventListener("click", () => { Sound.init(); Sound.sfx("click"); Nav.show("menu"); });
    $("#btn-start").addEventListener("click", () => { Sound.sfx("click"); Nav.show("map"); });
    $("#btn-howto").addEventListener("click", () => UI.openModal("howto"));
    $("#btn-audio").addEventListener("click", () => UI.openModal("settings"));
    $("#btn-badges").addEventListener("click", () => { renderBadges(); UI.openModal("badges"); });
    document.addEventListener("click", e => {
      const n = e.target.closest("[data-nav]"); if (n) { Sound.sfx("click"); Nav.show(n.dataset.nav); }
      const o = e.target.closest("[data-open]"); if (o) UI.openModal(o.dataset.open);
      if (e.target.closest("[data-close]")) { Sound.sfx("click"); UI.closeModals(); }
    });
    document.addEventListener("screenchange", e => { if (e.detail === "map") { renderMap(); requestAnimationFrame(layoutMapLabels); setTimeout(layoutMapLabels, 250); } });
    $$(".modal").forEach(m => m.addEventListener("click", e => { if (e.target === m) UI.closeModals(); }));
    document.addEventListener("visibilitychange", () => { if (document.hidden) Sound.duck(true); else if (Nav.current !== "l4") Sound.duck(false); });
  });
})();
