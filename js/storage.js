/* Progress + settings, saved in localStorage (with a safe in-memory fallback). */
(function () {
  const KEY_P = "mga_progress_v1", KEY_S = "mga_settings_v1", VERSION = 2, LEVELS = 5;
  const mem = {};
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] || null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };
  const defaultsP = () => ({ v: VERSION, unlocked: 1, completed: {}, stars: {}, stories: {}, semantic: { stages: [false, false, false] }, working: { stages: [false, false, false] }, sorting: { stages: [false, false, false], intro: false } });
  const defaultsS = () => ({ musicOn: true, sfxOn: true, musicVol: 0.5, sfxVol: 0.8 });
  /* v1 -> v2: the level order changed. Levels 1-2 are unchanged. Old level 3 (spell) is gone from the map; old level 4 (semantic)
     became level 5. Old story progress (`stories`) still belongs to the new level 4. Nothing is lost silently:
     we keep what is still valid and let the child re-earn the rest. */
  function migrate(o) {
    if (!o || o.v >= VERSION) return o;
    const n = { v: VERSION, completed: {}, stars: {}, stories: o.stories || {}, semantic: o.semantic || { stages: [false, false, false] }, working: { stages: [false, false, false] } };
    [1, 2].forEach(i => { if (o.completed && o.completed[i]) { n.completed[i] = true; n.stars[i] = (o.stars && o.stars[i]) || 1; } });
    if (o.completed && o.completed[4]) { n.completed[5] = true; n.stars[5] = (o.stars && o.stars[4]) || 1; }
    n.unlocked = Math.max(1, Math.min(o.unlocked || 1, 3));
    if (n.completed[2]) n.unlocked = Math.max(n.unlocked, 3);
    if (n.completed[5]) n.unlocked = LEVELS;                  // someone who already finished the semantic level keeps access to every level
    return n;
  }
  function load(key, def) {
    try { let o = JSON.parse(ls.get(key)); if (key === KEY_P) o = migrate(o); return Object.assign(def(), o || {}); } catch (e) { return def(); }
  }
  const Store = {
    progress: load(KEY_P, defaultsP),
    settings: load(KEY_S, defaultsS),
    saveProgress() { ls.set(KEY_P, JSON.stringify(this.progress)); },
    saveSettings() { ls.set(KEY_S, JSON.stringify(this.settings)); },
    isUnlocked(id) { return id >= 1 && id <= LEVELS && id <= this.progress.unlocked; },
    totalStars() { return Object.values(this.progress.stars).reduce((a, b) => a + b, 0); },
    /* Complete a level: keep the best star count, unlock the next level. */
    completeLevel(id, stars) {
      const p = this.progress;
      p.completed[id] = true;
      p.stars[id] = Math.max(p.stars[id] || 0, stars);
      let unlockedNew = null;
      if (id < LEVELS && p.unlocked < id + 1) { p.unlocked = id + 1; unlockedNew = id + 1; }
      this.saveProgress();
      return unlockedNew;
    },
    reset() { this.progress = defaultsP(); this.saveProgress(); }
  };
  window.Store = Store; window.MGA_LEVEL_COUNT = LEVELS;
})();
