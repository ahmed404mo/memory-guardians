/* Level 2 – سر العناصر المفقودة : remember the scene, then put the hidden objects back. */
(function () {
  const { $, el, shuffle, sleep, pick, makeDraggable } = UI;
  const EXTRA_NAMES = { clock: "المنبّه", feather: "الريشة", potion: "الجرعة", bell: "الجرس", car: "السيارة", hat: "القبعة" };
  let root, st, lumi, pipsUI, stage, bankBox, instr, actions, token = 0, starsChip, badge, selected = null;
  const SC = MGA.L2_SCENE, PAD = 10;

  function nameOf(id) { return (MGA.L2_OBJECTS[id] && MGA.L2_OBJECTS[id].name) || EXTRA_NAMES[id] || id; }

  function build() {
    root = $("#screen-l2"); root.innerHTML = "";
    const hdr = UI.levelHeader("٢ · سر العناصر المفقودة"); root.appendChild(hdr); starsChip = hdr.querySelector("[data-role=stars]");
    const main = el("main", "level-main l2m"); root.appendChild(main);
    pipsUI = UI.pips(MGA.L2_ROUNDS.length); main.appendChild(pipsUI.root);
    instr = el("div", "instr", ""); main.appendChild(instr);
    stage = el("div", "stage l2-stage"); stage.style.aspectRatio = SC.w + "/" + SC.h;
    stage.innerHTML = `<img class="base" src="${SC.src}" alt="غرفة لومي السحرية">`;
    const body = el("div", "l2-body"); main.appendChild(body); body.appendChild(stage);
    const side = el("div", "l2-side"); body.appendChild(side);
    lumi = UI.lumiCorner("thinking", ""); side.appendChild(lumi.root);
    bankBox = el("div", "bank"); bankBox.id = "l2-bank"; side.appendChild(bankBox);
    actions = el("div", "l1-actions"); side.appendChild(actions);
  }

  function overlap(a, b) { return !(a[0] + a[2] < b[0] || b[0] + b[2] < a[0] || a[1] + a[3] < b[1] || b[1] + b[3] < a[1]); }
  function pickMissing(n) {
    const ids = Object.keys(MGA.L2_OBJECTS);
    for (let tries = 0; tries < 200; tries++) {
      const c = shuffle(ids).slice(0, n);
      const boxes = c.map(i => { const b = MGA.L2_OBJECTS[i].box; return [b[0] - PAD, b[1] - PAD, b[2] + 2 * PAD, b[3] + 2 * PAD]; });
      let ok = true; for (let i = 0; i < boxes.length && ok; i++) for (let j = i + 1; j < boxes.length; j++) if (overlap(boxes[i], boxes[j])) { ok = false; break; }
      if (ok) return c;
    }
    return shuffle(ids).slice(0, n);
  }

  function start() {
    token++; build();
    st = { round: 0, wrong: 0, solved: 0, missing: [], peeked: false, busy: true };
    selected = null;
    starsChip.textContent = UI.starsText(Store.totalStars());
    UI.Nav.show("l2"); Sound.sfx("click");
    startRound();
  }

  async function startRound() {
    const my = ++token, cfg = MGA.L2_ROUNDS[st.round];
    pipsUI.set(st.round, st.round);
    $$zones().forEach(z => z.remove()); bankBox.innerHTML = ""; actions.innerHTML = ""; selected = null;
    bankBox.style.visibility = "hidden"; st.solved = 0; st.peeked = false; st.busy = true;
    st.missing = pickMissing(cfg.missing);
    // bank = missing + distractors
    const present = Object.keys(MGA.L2_OBJECTS).filter(i => !st.missing.includes(i));
    const pool = shuffle(MGA.L2_EXTRAS).concat(shuffle(present));
    const bank = shuffle(st.missing.concat(pool.slice(0, cfg.bank - st.missing.length)));
    st.bank = bank;
    instr.textContent = "تأمّل الغرفة جيدًا! أين كل شيء؟";
    lumi.say("تذكّر أماكن الأشياء…", "thinking");
    const cd = el("div", "countdown-badge", String(MGA.L2_VIEW_SECONDS)); stage.appendChild(cd);
    for (let s = MGA.L2_VIEW_SECONDS; s > 0; s--) { cd.textContent = s; await sleep(1000); if (my !== token) return; }
    cd.remove();
    // transition: magical mist hides some objects
    Sound.sfx("vstart");
    st.missing.forEach(id => stage.appendChild(makeZone(id)));
    UI.sparkleOn(stage, 18);
    instr.textContent = `اختفى ${st.missing.length === 2 ? "شيئان" : st.missing.length + " أشياء"}! أعدها إلى أماكنها.`;
    lumi.say("اسحب كل شيء إلى مكانه، أو اضغط عليه ثم اضغط على الغيمة.", "encouraging");
    renderBank();
    bankBox.style.visibility = "visible";
    const peek = el("button", "btn btn-purple btn-small", "👁️ ألقِ نظرة (مرة واحدة)"); peek.id = "l2-peek";
    peek.addEventListener("click", () => doPeek(peek));
    actions.appendChild(peek);
    st.busy = false;
  }
  const $$zones = () => [...stage.querySelectorAll(".zone")];

  async function doPeek(btn) {
    if (st.peeked || st.busy) return;
    st.peeked = true; btn.disabled = true; Sound.sfx("vstart");
    const my = token, zs = $$zones();
    zs.forEach(z => { z.style.visibility = "hidden"; });
    await sleep(2200); if (my !== token) return;
    zs.forEach(z => { z.style.visibility = ""; });
  }

  function makeZone(id) {
    const b = MGA.L2_OBJECTS[id].box;
    const x = b[0] - PAD, y = b[1] - PAD, w = b[2] + 2 * PAD, h = b[3] + 2 * PAD;
    const z = el("div", "zone", "❓");
    z.dataset.id = id; z.setAttribute("role", "button"); z.setAttribute("aria-label", "مكان فارغ");
    z.style.cssText = `left:${x / SC.w * 100}%;top:${y / SC.h * 100}%;width:${w / SC.w * 100}%;height:${h / SC.h * 100}%`;
    z.addEventListener("click", () => { if (selected) place(selected, z); else lumi.say("اختر شيئًا من الصندوق أولًا!", "thinking"); });
    return z;
  }

  function renderBank() {
    bankBox.innerHTML = "";
    st.bank.forEach(id => {
      const it = el("div", "item"); it.dataset.id = id; it.setAttribute("role", "button"); it.setAttribute("aria-label", nameOf(id));
      it.innerHTML = `<img src="assets/objects/${id}.png" alt="${nameOf(id)}">`;
      makeDraggable(it, {
        targets: () => $$zones().filter(z => !z.classList.contains("solved")),
        onClick: n => { if (n.classList.contains("used")) return; Sound.sfx("click"); if (selected === n) { n.classList.remove("sel"); selected = null; } else { if (selected) selected.classList.remove("sel"); selected = n; n.classList.add("sel"); } },
        onDrop: (n, zone) => { if (zone) place(n, zone); else { n.classList.add("bounceback"); setTimeout(() => n.classList.remove("bounceback"), 500); } }
      });
      bankBox.appendChild(it);
    });
  }

  function place(item, zone) {
    if (st.busy || item.classList.contains("used") || zone.classList.contains("solved")) return;
    if (item.dataset.id === zone.dataset.id) {
      item.classList.remove("sel"); item.classList.add("used"); selected = null;
      zone.classList.add("solved"); Sound.sfx("correct");
      UI.sparkleOn(zone, 16); lumi.say(pick(MGA.PRAISE), "happy");
      st.solved++;
      if (st.solved === st.missing.length) roundDone();
    } else {
      st.wrong++; Sound.sfx("wrong");
      zone.classList.remove("shake"); void zone.offsetWidth; zone.classList.add("shake");
      item.classList.add("bounceback"); setTimeout(() => item.classList.remove("bounceback"), 500);
      item.classList.remove("sel"); selected = null;
      lumi.say(pick(MGA.RETRY), "encouraging");
    }
  }

  function roundDone() {
    st.busy = true; pipsUI.set(st.round + 1, -1);
    setTimeout(() => Sound.sfx("star"), 500);
    instr.textContent = "ممتاز! عادت كل الأشياء إلى أماكنها.";
    actions.innerHTML = "";
    const last = st.round === MGA.L2_ROUNDS.length - 1;
    const nxt = el("button", "btn btn-gold btn-small", last ? "إنهاء المستوى 🌟" : "التالي ▶"); nxt.id = "l2-next";
    nxt.addEventListener("click", () => {
      Sound.sfx("click");
      if (last) UI.completeLevel(2, UI.starsFor(st.wrong, 2, 6), start);
      else { st.round++; startRound(); }
    });
    actions.appendChild(nxt);
  }

  UI.Nav.onLeave("l2", () => { token++; });
  window.Level2 = { start, get state() { return st; } };
})();
