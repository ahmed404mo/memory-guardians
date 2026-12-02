/* Level 1 – مرآة الذاكرة : see the picture for 3 s, then pick the identical one of four. */
(function () {
  const { $, el, shuffle, sleep, pick } = UI;
  let root, st, lumi, pipsUI, refBox, optsBox, actions, instr, token = 0, starsChip;

  function build() {
    root = $("#screen-l1"); root.innerHTML = "";
    root.style.background = "linear-gradient(160deg,#cdbdf6,#9ad8f2)";
    const hdr = UI.levelHeader("١ · مرآة الذاكرة"); root.appendChild(hdr); starsChip = hdr.querySelector("[data-role=stars]");
    const main = el("main", "level-main"); root.appendChild(main);
    pipsUI = UI.pips(MGA.L1_ROUNDS.length); main.appendChild(pipsUI.root);
    instr = el("div", "instr", ""); main.appendChild(instr);
    const area = el("div", "l1-area"); main.appendChild(area);
    refBox = el("div", "l1-ref"); area.appendChild(refBox);
    optsBox = el("div", "l1-opts"); area.appendChild(optsBox);
    actions = el("div", "l1-actions"); area.appendChild(actions);
    lumi = UI.lumiCorner("thinking", ""); root.appendChild(lumi.root);
  }

  function start() {
    token++;
    build();
    st = { round: 0, wrong: 0, busy: false };
    starsChip.textContent = UI.starsText(Store.totalStars());
    UI.Nav.show("l1");
    Sound.sfx("click");
    startRound();
  }

  async function showReference(label) {
    const my = ++token;
    optsBox.hidden = true; actions.innerHTML = ""; refBox.hidden = false; st.busy = true;
    const r = MGA.L1_ROUNDS[st.round];
    refBox.innerHTML = `<img src="assets/level1/${r.ref}" alt="الصورة التي يجب تذكّرها"><div class="ring">${MGA.L1_VIEW_SECONDS}</div>`;
    instr.textContent = label || "تأمّل الصورة جيدًا!";
    lumi.say("تذكّر كل التفاصيل: الألوان والأماكن!", "thinking");
    for (let s = MGA.L1_VIEW_SECONDS; s > 0; s--) {
      const ring = refBox.querySelector(".ring"); if (ring) ring.textContent = s;
      await sleep(1000); if (my !== token) return;
    }
    showOptions();
  }

  function startRound() {
    pipsUI.set(st.round, st.round);
    showReference();
  }

  function showOptions() {
    const r = MGA.L1_ROUNDS[st.round];
    refBox.hidden = true; refBox.innerHTML = "";
    optsBox.hidden = false; optsBox.innerHTML = "";
    instr.textContent = "أيّ صورة تطابق ما رأيت؟";
    lumi.say("اختر الصورة المطابقة تمامًا!", "encouraging");
    shuffle(r.opts).forEach(c => {
      const b = el("button", "opt"); b.dataset.color = c;
      b.setAttribute("aria-label", "خيار");
      b.innerHTML = `<img src="assets/level1/r${st.round + 1}_opt_${c}.jpg" alt="">`;
      b.addEventListener("click", () => choose(b, c === r.correct));
      optsBox.appendChild(b);
    });
    actions.innerHTML = "";
    const again = el("button", "btn btn-purple btn-small", "👁️ أرني الصورة مرة أخرى");
    again.id = "l1-replay";
    again.addEventListener("click", () => { Sound.sfx("click"); showReference("انظر مرة أخرى!"); });
    actions.appendChild(again);
    st.busy = false;
  }

  function choose(btn, ok) {
    if (st.busy || btn.disabled) return;
    if (!ok) {
      st.wrong++; Sound.sfx("wrong");
      btn.classList.add("wrong"); btn.disabled = true;
      lumi.say(pick(MGA.RETRY), "encouraging");
      return;
    }
    st.busy = true; Sound.sfx("correct");
    btn.classList.add("right"); UI.sparkleOn(btn, 14);
    [...optsBox.children].forEach(o => { if (o !== btn) o.disabled = true; });
    lumi.say(pick(MGA.PRAISE), "happy");
    actions.innerHTML = "";
    setTimeout(() => Sound.sfx("star"), 450);
    pipsUI.set(st.round + 1, -1);
    const last = st.round === MGA.L1_ROUNDS.length - 1;
    const nxt = el("button", "btn btn-gold btn-small", last ? "إنهاء المستوى 🌟" : "التالي ▶");
    nxt.id = "l1-next";
    nxt.addEventListener("click", () => {
      Sound.sfx("click");
      if (last) UI.completeLevel(1, UI.starsFor(st.wrong, 1, 4), start);
      else { st.round++; startRound(); }
    });
    actions.appendChild(nxt);
  }

  UI.Nav.onLeave("l1", () => { token++; });
  window.Level1 = { start, get state() { return st; } };
})();
