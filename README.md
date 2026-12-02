# أكاديمية حُرّاس الذاكرة – Memory Guardians Academy

لعبة تعليمية تفاعلية لتنمية الذاكرة للأطفال من ٥ إلى ٧ سنوات. HTML + CSS + JavaScript فقط، بلا أي مكتبات ولا خادم.
An interactive memory game for children aged 5–7. Plain HTML/CSS/JS, no dependencies, no backend, no paid APIs.

## How to run
1. Unzip / copy the whole `memory-guardians-academy` folder (keep the folder structure).
2. Double-click `index.html` (any modern browser: Chrome, Edge, Firefox, Safari). It runs from `file://`; no server needed.
3. Click **اضغط للبدء** once (browsers only allow sound after a click).

Optional local server: `python3 -m http.server 8000` inside the folder, then open http://localhost:8000

## What is in the game
| Screen | Notes |
|---|---|
| Opening / menu | Castle video background, Lumi, buttons: ابدأ المغامرة / تعليمات اللعب / إعدادات الصوت |
| Level map | Supplied map picture with 5 stations, all reachable through the normal progression (each level unlocks the next) |
| 1 مرآة الذاكرة (الذاكرة البصرية) | **Unchanged.** 5 rounds. Picture shown 3 s, then 4 options, exactly one identical |
| 2 سر العناصر المفقودة (الذاكرة السمعية) | **Unchanged.** 4 rounds, drag-and-drop or click-then-click |
| 3 كهف بلورات الذاكرة (الذاكرة العاملة) | **Keep-Track.** 4 crystals with symbols (🧩 toys / 🌸 flowers / 🧺 fruits / 🧥 clothes). Objects appear one at a time and vanish; after the sequence the child answers one question per active crystal: "what was the LAST one?". Stage 1: 2 crystals, 5–6 objects; Stage 2: 3 crystals, 7–8; Stage 3: 4 crystals, 9–10 (2 rounds per stage) |
| 4 حكايات العالم السحري (الذاكرة التسلسلية) | 3 stories in a strict line: video → video hidden → shuffled event cards → child fills numbered empty slots → check → next story. Story 1: 3 events, Story 2 (supplied video): 4 events, Story 3 (supplied video): 5 events. Replay button, drag-and-drop + touch |
| 5 أسرار صندوق البلورات السحرية (الذاكرة الدلالية) | 3 stages (2 / 3 / 4 crystals), 4 questions each = 12. Teach first, then the child picks the crystal whose function solves the problem. Hints, solution effects, final badge «حارس الغابة السحرية» |

Progress (unlocked levels, stars, badges, finished stories) and audio settings are saved in `localStorage`.
"مسح التقدم" in the sound settings clears progress (needs two presses).

## Folder layout
```
index.html            single page; all screens live inside it
css/style.css         all styling (RTL, responsive)
js/config.js          ALL game data: rounds, object positions, spells, stories
js/storage.js         progress + settings (localStorage)
js/audio.js           synthesised music + sound effects (Web Audio)
js/ui.js              shared helpers (navigation, drag & drop, completion screen)
js/level1.js … level4.js, main.js
assets/               supplied images/videos + cut-outs made from them (see ASSETS.md)
tests/                browser test scripts + last results + screenshots
tools/                the scripts used to cut out artwork / build Level 1 rounds
```

## Data-driven levels (all in `js/config.js`)
- `MGA.LEVELS` – titles, skill names, badges (map, badge shelf, completion screens all read it).
- `MGA.WM` – Level 3: categories, items (emoji), stages (crystal count, sequence length, speed, rounds, options).
- `MGA.STORIES` + `MGA.ORDER_QUESTION` – Level 4: clips and the event cards **in the correct order** (shuffled at play time).
- `MGA.SEM` – Level 5: crystals and `STAGES[].questions[]` (picture, answer, Arabic prompt, hints, praise, effect position, optional solved image `sol`).
Code: `js/level3.js`, `js/level4.js`, `js/level5.js`. Styles: end of `css/style.css` (`.wm-`, `.sem-` prefixes).

## Level order change (what moved where)
Old Level 3 "تعويذة الساحر" → `legacy/level3_spell.js` (not loaded). Old Level 4 story level → now Level 4 (extended to 3 stories). Old Level 4 semantic level → Level 5. The "locked gate" Level 5 screen was removed.
Saved progress from the previous version is migrated automatically (storage version 2, see `js/storage.js`).

## (Legacy) notes about the old story level
Everything is data-driven. Open `js/config.js`, find `STORIES`, and for `story2` / `story3`:
1. Put the scene videos in `assets/level4/videos/` (16:9 MP4, H.264/AAC, no text).
2. Put 4 card images (one per key event, 16:10 or 16:9) in `assets/level4/cards/`.
3. Fill in `clips: [...]` (in play order), `cards: [...]` (in CORRECT chronological order), `poster: "..."`, and set `available: true`.
Nothing else changes. Level 4 completes once every story marked `available` is solved.

## Audio
All music and effects are generated in the browser (no audio files, no licences). See LIMITATIONS.md for what that means in quality.
Music and effects have separate on/off switches and volume sliders. Music is silenced while story videos play.
