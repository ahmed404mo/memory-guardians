/* ============================================================
   Voice: pre-recorded Lumi lines (assets/voice/<id>.mp3).
   - one clip at a time, a new clip stops the previous one
   - follows the "effects" switch and the effects volume
   - lowers the music while a clip plays
   - browser Arabic TTS only when there is no mp3 for the line
     (template lines) or the file cannot be loaded
   All URLs are relative, so the game works from any sub-path.
   ============================================================ */
(function () {
  let cur = null, tok = 0;
  const url = id => "assets/voice/" + id + ".mp3";
  function done() { try { Sound.voiceDuck(false); } catch (e) {} cur = null; }
  function stop() {
    tok++;
    if (cur) { try { cur.pause(); cur.removeAttribute("src"); cur.load(); } catch (e) {} }
    done();
  }
  /* items: [{id, text}], played one after the other. text is used by the TTS fallback. */
  function seq(items) {
    stop(); const my = tok;
    if (!Store.settings.sfxOn) return;
    let i = 0;
    const next = () => {
      if (my !== tok) return;
      if (i >= items.length) { done(); return; }
      const it = items[i++];
      const a = new Audio(); cur = a; a.preload = "auto";
      a.volume = Math.max(0, Math.min(1, Store.settings.sfxVol == null ? 1 : Store.settings.sfxVol));
      let moved = false;
      const advance = () => { if (moved || my !== tok) return; moved = true; next(); };
      const fallback = () => { if (moved || my !== tok) return; moved = true; UI.speakTTS(it.text); if (i < items.length) { /* TTS has no end hook here; speak the rest as one line */ UI.speakTTS(items.slice(i - 1).map(x => x.text).join(" ")); } done(); };
      a.addEventListener("ended", advance);
      a.addEventListener("error", fallback);
      try { Sound.voiceDuck(true); } catch (e) {}
      a.src = url(it.id);
      const p = a.play(); if (p && p.catch) p.catch(err => { if (err && err.name === "NotAllowedError") { done(); } else fallback(); });
    };
    next();
  }
  window.Voice = { say: (id, text) => seq([{ id, text }]), seq, stop };
})();
