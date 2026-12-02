/* Level 5 – أسرار صندوق البلورات السحرية (Semantic Memory).
   The child sees a problem, hears Lumi's question, and picks the crystal whose FUNCTION solves it.
   All content comes from MGA.SEM (js/config.js). Uses UI, Store, Sound from the existing game. */
(function () {
  const { $, el, sleep, pick } = UI;
  const SEM = MGA.SEM, CR = SEM.CRYSTALS, D = SEM.D;
  let root, main, lumi, starsChip, st = null, token = 0, busy = false;

  /* ---------- voice (Arabic text-to-speech when the browser has it; follows the game's effects switch) ---------- */
  function speak(text, id) {
    if (id) { Voice.say(id, text); return; }
    Voice.stop(); UI.speakTTS(text);
  }
  function speakOld(text) {
    try {
      if (!Store.settings.sfxOn || !("speechSynthesis" in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = "ar-EG"; u.rate = 0.9; u.pitch = 1.1;
      const v = speechSynthesis.getVoices().find(x => /^ar/i.test(x.lang)); if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* no voice available: the written text is always shown */ }
  }
  const stopSpeech = () => UI.stopSpeech();

  /* ---------- progress ---------- */
  const sem = () => { const p = Store.progress; if (!p.semantic || !Array.isArray(p.semantic.stages)) p.semantic = { stages: [false, false, false] }; return p.semantic; };
  const stageDone = i => !!sem().stages[i];
  const stageOpen = i => i === 0 || stageDone(i - 1);
  const refreshStars = () => { if (starsChip) starsChip.textContent = UI.starsText(Store.totalStars()); };
  function saveStage(i) {                       // one star per stage, awarded once (flag + max)
    const s = sem(); const first = !s.stages[i]; s.stages[i] = true;
    const n = s.stages.filter(Boolean).length;
    Store.progress.stars[5] = Math.max(Store.progress.stars[5] || 0, n);
    Store.saveProgress(); refreshStars(); return first;
  }

  /* ---------- shell ---------- */
  function buildShell() {
    root = $("#screen-l5"); root.innerHTML = "";
    const hdr = UI.levelHeader(window.innerWidth < 520 ? "٥ · البلورات السحرية" : "٥ · أسرار صندوق البلورات السحرية"); root.appendChild(hdr); starsChip = hdr.querySelector("[data-role=stars]"); hdr.querySelector(".top-title").classList.add("sem-title");
    main = el("main", "level-main sem-main"); root.appendChild(main);
    lumi = UI.lumiCorner("encouraging", ""); root.appendChild(lumi.root);
    refreshStars();
  }
  const hideLumi = b => { lumi.root.style.display = b ? "none" : ""; };
  const placeLumi = host => host.appendChild(lumi.root);
  function setView(cls) { main.className = "level-main sem-main " + (cls || ""); main.innerHTML = ""; placeLumi(root); lumi.root.classList.remove("in-side"); }

  function start(skipIntro) {
    token++; busy = false; stopSpeech(); buildShell(); UI.Nav.show("l5"); Sound.sfx("click");
    skipIntro === true ? renderStages() : renderIntro();
  }

  /* ---------- intro ---------- */
  function renderIntro() {
    setView("sem-intro"); const my = token;
    main.innerHTML = `<div class="sem-hero"><img src="${SEM.INTRO_IMG}" alt="لومي يحمل صندوقه السحري"></div>
      <div class="sem-panel"><img src="assets/lumi/lumi_happy.png" alt=""><p>${SEM.INTRO_TEXT}</p><button class="sem-say" data-say aria-label="أعد الصوت">🔊</button></div>
      <button class="btn btn-big btn-gold pulse" id="sem-go">ابدأ المغامرة</button>`;
    hideLumi(true);
    $("#sem-go").addEventListener("click", () => { Sound.sfx("click"); stopSpeech(); hideLumi(false); renderStages(); });
    $("[data-say]", main).addEventListener("click", () => speak(SEM.INTRO_TEXT, "L5-intro"));
    setTimeout(() => { if (my === token) speak(SEM.INTRO_TEXT, "L5-intro"); }, 500);
  }

  /* ---------- stage selection ---------- */
  function renderStages() {
    st = null; setView("sem-stages"); hideLumi(false);
    main.appendChild(el("div", "instr", "اختر مرحلة لإنقاذ الغابة"));
    const grid = el("div", "sem-stage-grid"); main.appendChild(grid);
    SEM.STAGES.forEach((s, i) => {
      const open = stageOpen(i), done = stageDone(i);
      const b = el("button", "sem-stage-card" + (open ? "" : " locked")); b.dataset.stage = i;
      b.setAttribute("aria-label", `المرحلة ${i + 1}: ${s.name}` + (open ? "" : " (مقفلة)"));
      b.innerHTML = `<img src="${D + s.poster}" alt=""><div class="nm">${i + 1}. ${s.name}<br><small>المستوى: ${s.diff} · ${s.crystals.length} بلورات</small></div>
        <div class="crys-mini">${s.crystals.map(k => `<span style="background:${CR[k].bg}"><img src="${D + CR[k].img}" alt=""></span>`).join("")}</div>
        ${done ? `<span class="done-badge">⭐</span>` : ""}${open ? "" : `<span class="lock-badge">🔒</span>`}`;
      b.addEventListener("click", () => {
        if (!stageOpen(i)) { Sound.sfx("wrong"); UI.toast("🔒 أكمل المرحلة السابقة أولًا!"); return; }
        Sound.sfx("click"); startStage(i);
      });
      grid.appendChild(b);
    });
    const msg = stageDone(2) ? "أنت حارس الغابة السحرية! العب أي مرحلة تاني!" : "اختر مرحلة وساعدني أنقذ الغابة!";
    lumi.say(msg, "encouraging");
  }

  /* ---------- teaching: show the crystal, explain the function, show an example, then practise ---------- */
  function startStage(i) {
    token++; busy = false;
    st = { i, stage: SEM.STAGES[i], q: 0, wrong: 0, attempts: 0 };
    renderTeach(0);
  }
  function renderTeach(n) {
    const s = st.stage, k = s.teach[n], cr = CR[k], last = n === s.teach.length - 1;
    setView("sem-teachview"); hideLumi(false); const my = token;
    const line = (n === 0 ? s.story + " " : "") + cr.teach;
    const speakTeach = () => Voice.seq((n === 0 ? [{ id: `L5-stage${s.id}-story`, text: s.story }] : []).concat([{ id: `L5-teach-${k}`, text: cr.teach }]));
    main.appendChild(el("div", "instr", `${s.name}`));
    const box = el("div", "sem-teach");
    box.innerHTML = `<div class="sem-photo"><img src="${D + cr.demo}" alt="مثال: ${cr.name}"></div>
      <div class="sem-teach-side">
        <div class="sem-crys big pop" style="--c:${cr.color};background:${cr.bg}"><img src="${D + cr.img}" alt="${cr.name}"></div>
        <div class="sem-name">${cr.sym} ${cr.name}</div>
        <div class="sem-panel col"><p>${line}</p><button class="sem-say" data-say aria-label="أعد الصوت">🔊</button></div>
        <button class="btn btn-big btn-gold" id="sem-next">${last ? "جرّب بنفسك!" : "التالي ▶"}</button>
      </div>`;
    main.appendChild(box);
    lumi.say(last ? "دلوقتي دورك! اختار البلورة المناسبة." : "اتفرّج كويس على البلورة دي.", "thinking");
    Sound.sfx("unlock");
    $("#sem-next").addEventListener("click", () => { Sound.sfx("click"); stopSpeech(); last ? renderQuestion() : renderTeach(n + 1); });
    $("[data-say]", main).addEventListener("click", () => speakTeach());
    setTimeout(() => { if (my === token) speakTeach(); }, 400);
  }

  /* ---------- question: problem image / Lumi's question / open chest / feedback ---------- */
  const qNow = () => st.stage.questions[st.q];
  function renderQuestion() {
    const s = st.stage, q = qNow(); st.attempts = 0; busy = false; const my = token;
    setView("sem-playview"); hideLumi(false);
    const pipsUI = UI.pips(s.questions.length); pipsUI.set(st.q, st.q); main.appendChild(pipsUI.root);
    const wrap = el("div", "sem-play"); main.appendChild(wrap);
    wrap.innerHTML = `
      <div class="sem-left">
        <div class="sem-scene" id="sem-scene"><img class="base" src="${D + q.img}" alt="${q.prompt}"><img class="sol" alt="" hidden><div class="glow"></div></div>
        <div class="sem-q"><button class="sem-say" data-say aria-label="أعد السؤال">🔊</button><p id="sem-qtext">${q.prompt}</p></div>
      </div>
      <div class="sem-side" id="sem-side"><div class="sem-chest"><div class="sem-lid"></div><div class="sem-chest-lbl">🧰 صندوق لومي السحري</div>
        <div class="sem-row" data-n="${s.crystals.length}">${s.crystals.map(k => `<button class="sem-cb" data-k="${k}" aria-pressed="false" aria-label="${CR[k].name}" style="--c:${CR[k].color}">
          <span class="im" style="background:${CR[k].bg}"><img src="${D + CR[k].img}" alt=""></span><span class="lb">${CR[k].sym} ${CR[k].short}</span></button>`).join("")}</div></div></div>`;
    const side = $("#sem-side"); side.insertBefore(lumi.root, side.firstChild); lumi.root.classList.add("in-side");
    lumi.say("اسمع السؤال وفكّر: المشكلة دي محتاجة إيه؟", "thinking");
    $("[data-say]", wrap).addEventListener("click", () => speak(q.prompt, `L5-${q.id}-prompt`));
    wrap.querySelectorAll(".sem-cb").forEach(b => b.addEventListener("click", () => choose(b)));
    setTimeout(() => { if (my === token) speak(q.prompt, `L5-${q.id}-prompt`); }, 350);
  }

  /* feedback: correct */
  const FX = { repair: ["🔨", "🔧", "✨", "🛠️"], food: ["🥕", "🍎", "🍇", "🍓"], nature: ["🌸", "🌿", "🌼", "🍃"], light: ["✨", "🌟", "💛", "✨"] };
  async function playSolution(q, k) {
    const sc = $("#sem-scene"); if (!sc) return;
    sc.style.setProperty("--c", CR[k].color); sc.classList.add("solved", "fx-" + k);
    const spawn = (emo, x, y, cls, d) => { const e = el("span", cls, emo); e.style.left = x + "%"; e.style.top = y + "%"; e.style.animationDelay = d + "s"; sc.appendChild(e); setTimeout(() => e.remove(), 2800); };
    FX[k].forEach((emo, i) => spawn(emo, q.at.x + (i - 1.5) * 7, q.at.y - 4 * (i % 2), "sem-fxe", i * 0.18));
    if (k === "nature") for (let i = 0; i < 14; i++) spawn("💧", 8 + Math.random() * 84, -8, "sem-drop", Math.random() * 0.9);
    if (k === "light") for (let i = 0; i < 10; i++) spawn("✨", 20 + Math.random() * 60, 30 + Math.random() * 40, "sem-fxe", Math.random() * 0.8);
    UI.sparkleOn(sc, 14);
    if (q.sol) {                       // supplied/derived solved picture: cross-fade to it
      const ok = await new Promise(r => { const im = new Image(); im.onload = () => r(true); im.onerror = () => r(false); im.src = D + q.sol; });
      if (ok) { const so = $(".sol", sc); so.src = D + q.sol; so.hidden = false; requestAnimationFrame(() => so.classList.add("in")); }
    }
    sc.appendChild(el("span", "sem-tag", "✅"));
  }

  async function choose(btn) {
    if (busy || !st) return;
    const q = qNow(), k = btn.dataset.k, my = token; Sound.sfx("click");
    if (k === q.answer) {
      busy = true; btn.classList.add("win"); btn.setAttribute("aria-pressed", "true");
      document.querySelectorAll(".sem-cb").forEach(b => { if (b !== btn) b.disabled = true; });
      Sound.sfx("correct"); lumi.say(q.ok, "happy"); speak(q.ok, `L5-${q.id}-ok`);
      await sleep(300); if (my !== token) return;
      await playSolution(q, k);
      await sleep(2700); if (my !== token) return;
      st.q++;
      if (st.q >= st.stage.questions.length) finishStage(); else renderQuestion();
    } else {
      st.wrong++; st.attempts++; btn.classList.remove("shake"); void btn.offsetWidth; btn.classList.add("shake", "bad"); Sound.sfx("wrong");
      setTimeout(() => btn.classList.remove("bad"), 800);
      const m = st.attempts === 1 ? q.hint : q.hint2;                      // never reveal the answer on the first miss
      lumi.say("لا بأس! " + m, "encouraging"); speak("لا بأس! " + m, `L5-${q.id}-hint${st.attempts === 1 ? 1 : 2}`);
      if (st.attempts >= 2) { const r = document.querySelector(`.sem-cb[data-k="${q.answer}"]`); if (r) r.classList.add("pulse"); }
    }
  }

  /* ---------- stage / level completion ---------- */
  function finishStage() {
    const i = st.i, s = st.stage, first = saveStage(i); const my = token;
    UI.confetti(50); Sound.sfx("celebrate"); setTimeout(() => Sound.sfx("star"), 500);
    if (i < 2) {
      setView("sem-done"); hideLumi(true);
      main.innerHTML = `<div class="sem-panel big"><img src="assets/lumi/lumi_happy.png" alt="لومي سعيد"><p>${s.done}</p></div>
        <div class="sem-star pop">⭐</div><div class="chip">${first ? "كسبت نجمة جديدة!" : "سبق وكسبت نجمة المرحلة دي"}</div>
        <div class="btn-row"><button class="btn btn-gold" id="sem-nxt">المرحلة التالية ▶</button><button class="btn btn-purple" id="sem-back">اختيار المراحل</button></div>`;
      speak(s.done, `L5-stage${s.id}-done`);
      $("#sem-nxt").addEventListener("click", () => { Sound.sfx("click"); stopSpeech(); startStage(i + 1); });
      $("#sem-back").addEventListener("click", () => { Sound.sfx("click"); stopSpeech(); renderStages(); });
    } else {
      Store.completeLevel(5, 3);                                  // level done: persists completion + best stars
      setView("sem-final"); hideLumi(true);
      main.innerHTML = `<div class="sem-restored" style="background-image:url(${D}demo_light.jpg)"><div class="sem-glowrow">${Object.keys(CR).map(k =>
        `<div class="sem-crys glow" style="--c:${CR[k].color};background:${CR[k].bg}"><img src="${D + CR[k].img}" alt="${CR[k].name}"></div>`).join("")}</div></div>
        <div class="sem-panel big"><img src="assets/lumi/lumi_happy.png" alt=""><p>${SEM.FINAL_TEXT}</p></div>
        <div class="sem-badge pop">🏅 ${SEM.BADGE}</div>
        <button class="btn btn-big btn-gold" id="sem-fin">متابعة ▶</button>`;
      speak(SEM.FINAL_TEXT, "L5-final"); setTimeout(() => { if (my === token) UI.confetti(40); }, 1500);
      $("#sem-fin").addEventListener("click", () => { stopSpeech(); UI.completeLevel(5, 3, () => start(true)); });
    }
  }

  UI.Nav.onLeave("l5", () => { token++; busy = false; stopSpeech(); });
  window.Level5 = { start, get state() { return st; } };
})();
