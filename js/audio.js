/* ============================================================
   Audio: original instrumental music + sound effects, synthesised
   live with the Web Audio API. No audio files, no samples, no
   licences needed. Music and effects have separate controls.
   ============================================================ */
(function () {
  let ctx = null, master, musicBus, sfxBus, echo, fb, analyser;
  let theme = null, timer = null, nextTime = 0, bar = 0, ducked = false, themeName = null, voiceDucked = false;
  const S = () => Store.settings;
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    analyser = ctx.createAnalyser(); analyser.fftSize = 2048; master.connect(analyser);   // used only for level metering / self-tests
    musicBus = ctx.createGain(); sfxBus = ctx.createGain();
    echo = ctx.createDelay(1); echo.delayTime.value = 0.28; fb = ctx.createGain(); fb.gain.value = 0.28;
    const wet = ctx.createGain(); wet.gain.value = 0.35;
    musicBus.connect(master); musicBus.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(master);
    sfxBus.connect(master);
    applyVolumes();
    if (themeName) play(themeName);
  }
  function applyVolumes() {
    if (!ctx) return;
    const t = ctx.currentTime;
    musicBus.gain.cancelScheduledValues(t);
    musicBus.gain.setTargetAtTime(S().musicOn && !ducked ? S().musicVol * 0.9 * (voiceDucked ? 0.2 : 1) : 0, t, 0.25);
    sfxBus.gain.setTargetAtTime(S().sfxOn ? S().sfxVol : 0, t, 0.02);
  }
  function tone(bus, f, t, dur, type, vol, attack = 0.01) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05);
  }
  function bell(bus, f, t, dur, vol) { tone(bus, f, t, dur, "sine", vol); tone(bus, f * 2.0, t, dur * 0.6, "sine", vol * 0.25); tone(bus, f * 3.01, t, dur * 0.3, "sine", vol * 0.1); }

  /* ---------- Music themes (all original, all instrumental) ---------- */
  // chords: MIDI notes; arp: indices into chord per step; mel: per bar [[step, midi, lenSteps], ...]
  const THEMES = {
    menu:  { bpm: 84,  steps: 8, wave: "triangle", chords: [[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]], arp: [0,1,2,3,2,1,2,1],
             mel: [[[0,76,3],[4,79,2],[6,76,2]],[[0,72,3],[4,76,2],[6,74,2]],[[0,77,3],[4,76,2],[6,72,2]],[[0,74,4],[4,71,4]]] },
    l1:    { bpm: 96,  steps: 8, wave: "sine", bellMode: true, chords: [[67,71,74,79],[64,67,71,76],[60,64,67,72],[62,66,69,74]], arp: [0,2,1,3,1,2,3,2],
             mel: [[[0,83,2],[3,86,2],[6,83,2]],[[0,79,2],[2,83,2],[5,81,3]],[[0,84,3],[4,79,2],[6,81,2]],[[0,78,2],[2,81,2],[4,85,4]]] },
    l2:    { bpm: 112, steps: 8, wave: "triangle", chords: [[60,64,67,72],[65,69,72,77],[67,71,74,79],[60,64,67,72]], arp: [0,2,1,2,3,2,1,2],
             mel: [[[0,79,1],[2,81,1],[4,84,2],[7,79,1]],[[0,81,1],[2,84,1],[4,89,2],[7,84,1]],[[0,83,1],[2,86,1],[4,83,2],[7,79,1]],[[0,84,2],[3,79,1],[5,76,1],[7,72,1]]] },
    l3:    { bpm: 90,  steps: 8, wave: "sine", chords: [[57,60,64,69],[53,57,60,65],[50,53,57,62],[52,56,59,64]], arp: [0,1,2,3,2,1,3,2],
             mel: [[[0,81,4],[5,84,3]],[[0,81,3],[4,77,4]],[[0,74,4],[5,77,3]],[[0,80,3],[4,83,4]]] },
    l4:    { bpm: 76,  steps: 6, wave: "triangle", chords: [[60,64,67,72],[55,59,62,67],[57,60,64,69],[53,57,60,65]], arp: [0,2,3,2,3,2],
             mel: [[[0,76,3],[3,79,3]],[[0,74,3],[3,71,3]],[[0,72,3],[3,76,3]],[[0,77,2],[2,76,2],[4,72,2]]] },
    done:  { bpm: 120, steps: 8, wave: "triangle", once: true, chords: [[60,64,67,72],[65,69,72,77],[67,71,74,79],[72,76,79,84]], arp: [0,1,2,3,3,2,1,0],
             mel: [[[0,84,2],[2,88,2],[4,91,4]],[[0,89,2],[2,93,2],[4,96,4]],[[0,91,2],[2,95,2],[4,98,4]],[[0,96,8]]] }
  };

  function scheduleBar() {
    const th = theme, spb = 60 / th.bpm / 2;            // eighth-note length
    const chord = th.chords[bar % th.chords.length];
    const t0 = nextTime;
    // pad
    chord.slice(0, 3).forEach(m => tone(musicBus, mf(m - 12), t0, spb * th.steps * 0.98, "sine", 0.05, 0.35));
    // arpeggio
    for (let i = 0; i < th.steps; i++) {
      const m = chord[th.arp[i % th.arp.length]] + 0;
      if (th.bellMode) bell(musicBus, mf(m), t0 + i * spb, spb * 2.4, 0.07);
      else tone(musicBus, mf(m), t0 + i * spb, spb * 1.8, th.wave, 0.075, 0.015);
    }
    // melody
    (th.mel[bar % th.mel.length] || []).forEach(([st, m, len]) => bell(musicBus, mf(m), t0 + st * spb, spb * len * 1.1, 0.09));
    nextTime += spb * th.steps; bar++;
    if (th.once && bar >= th.chords.length) { clearInterval(timer); timer = null; }
  }
  function tick() {
    if (!ctx || ducked) return;
    while (nextTime < ctx.currentTime + 0.6) { if (!timer) break; scheduleBar(); }
  }
  function play(name) {
    themeName = name;
    if (!ctx) return;
    stopTimer(); theme = THEMES[name]; if (!theme) return;
    bar = 0; nextTime = ctx.currentTime + 0.1;
    if (!ducked) { timer = setInterval(tick, 200); tick(); }
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function stop() { themeName = null; stopTimer(); theme = null; }
  /* Silence the background music while a story video plays. */
  function duck(on) {
    ducked = !!on;
    if (!ctx) return;
    applyVolumes();
    if (ducked) stopTimer();
    else if (theme && !timer && !theme.once) { nextTime = ctx.currentTime + 0.2; timer = setInterval(tick, 200); tick(); }
  }

  /* ---------- Sound effects ---------- */
  const SFX = {
    click:   t => { tone(sfxBus, 660, t, 0.09, "sine", 0.25); tone(sfxBus, 990, t + 0.05, 0.1, "sine", 0.15); },
    correct: t => [72, 76, 79, 84].forEach((m, i) => bell(sfxBus, mf(m), t + i * 0.09, 0.5, 0.22)),
    // gentle "not quite": soft, low, falling, never harsh
    wrong:   t => { tone(sfxBus, 392, t, 0.28, "sine", 0.16, 0.03); tone(sfxBus, 330, t + 0.18, 0.4, "sine", 0.14, 0.03); },
    unlock:  t => { for (let i = 0; i < 7; i++) bell(sfxBus, mf(67 + i * 2.5), t + i * 0.07, 0.5, 0.18); bell(sfxBus, mf(91), t + 0.55, 1.0, 0.2); },
    star:    t => { bell(sfxBus, mf(88), t, 0.7, 0.22); bell(sfxBus, mf(95), t + 0.11, 0.9, 0.2); },
    chest:   t => { tone(sfxBus, 196, t, 0.28, "triangle", 0.1, 0.06); tone(sfxBus, 262, t + 0.12, 0.28, "triangle", 0.09, 0.06); bell(sfxBus, mf(91), t + 0.22, 0.6, 0.12); },
    sparkle: t => [96, 100, 103].forEach((m, i) => bell(sfxBus, mf(m), t + i * 0.06, 0.35, 0.09)),
    pick:    t => tone(sfxBus, 520, t, 0.07, "triangle", 0.2),
    drop:    t => { tone(sfxBus, 220, t, 0.14, "sine", 0.3); tone(sfxBus, 330, t + 0.02, 0.1, "triangle", 0.12); },
    vstart:  t => { for (let i = 0; i < 4; i++) tone(sfxBus, mf(60 + i * 4), t + i * 0.08, 0.5, "sine", 0.14, 0.05); },
    vend:    t => [67, 72, 76].forEach((m, i) => bell(sfxBus, mf(m), t + i * 0.12, 0.9, 0.2)),
    celebrate: t => {
      [72, 76, 79, 84, 88, 91].forEach((m, i) => bell(sfxBus, mf(m), t + i * 0.1, 0.8, 0.22));
      for (let i = 0; i < 10; i++) bell(sfxBus, mf(84 + Math.floor(Math.random() * 12)), t + 0.7 + i * 0.09, 0.4, 0.1);
    }
  };
  function sfx(name) {
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    if (!S().sfxOn) return;
    const f = SFX[name]; if (f) f(ctx.currentTime + 0.01);
  }

  window.Sound = {
    init, play, stop, duck, sfx, applyVolumes,
    voiceDuck(on) { voiceDucked = !!on; applyVolumes(); },
    get ready() { return !!ctx; },
    get musicGain() { return musicBus ? musicBus.gain.value : null; },
    get sfxGain() { return sfxBus ? sfxBus.gain.value : null; },
    level() { if (!analyser) return 0; const d = new Float32Array(analyser.fftSize); analyser.getFloatTimeDomainData(d); let r = 0; for (const x of d) r += x * x; return Math.sqrt(r / d.length); },
    get currentTheme() { return themeName; },
    get isDucked() { return ducked; },
    themes: Object.keys(THEMES), sfxNames: Object.keys(SFX)
  };
})();
