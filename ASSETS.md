# Asset inventory – what was supplied and how it is used
Source of truth: `memory_guardians_asset_review.xlsx` (the 20 files in the supplied ZIP). Nothing was invented or generated.

| Supplied file | Used? | Where / how |
|---|---|---|
| Lumi character sheet (5 poses) | Yes | Cut out into `assets/lumi/lumi_{base,happy,surprised,thinking,encouraging}.png`. "Happy" doubles as "celebrating" (no celebrating pose supplied). Artwork is unmodified apart from background removal and cropping out the small mouse |
| Level map image | Yes | Level map screen (5 clickable stations placed on its green pads) |
| Fantasy kingdom background | Yes | Main menu and completion screen background |
| Castle intro video | Yes | Opening screen background (muted loop) |
| Fox wizard waving video | Yes | Instructions window |
| Stars & crystals video | Yes | Completion screen when 3 stars are earned |
| Gate opening video | Partly | Only its first frame (closed gate) is used, as the Level 5 background. The video itself is not played, because it shows the gate opening |
| Level 1 image sheet | Yes | Round 1 = the 5 original panels unchanged. Rounds 2–5 = the same panels with icon cells rearranged / swapped for their silver or green variants (approved) |
| Level 2 bedroom scene | Yes | Full scene; hidden objects are covered by magical mist, correct placement reveals the original object |
| Level 2 bedroom object sheet (10) | Yes | Cut out as bank icons |
| Level 2 magical objects sheet (6) | Yes | Cut out as distractor icons |
| Level 3 table image | Yes | Playfield; the 8 objects are tap targets and are also cropped as instruction icons |
| Level 3 instruction book icon | Yes | Book button (background removed) |
| Level 3 folder: 4 story stills (lost crystal) | No | They belong to Story 2, which is locked until its videos arrive |
| Level 4 videos (3) | Yes | Story 1, played in order: scene 1 (seed), scene 3 (drooping sprout), scene 4 (watering) |
| Level 4 still: picking up seed | No | A frame from the seed video is used for the card instead, so the card matches the video |
| Level 4 still: planting seed in pot | No | Copied to `assets/level4/cards/story1_planting_still.jpg` but not shown (planting is not in the supplied videos). Left for later use |
| Level 4 still: watering magical flower | Yes | Card 4 (the grown flower) |

Derived files made from the supplied art (all in `assets/`): cut-out PNGs, Level 1 rounds 2–5 (`assets/level1/r2…r5`), three card frames taken from the Story 1 videos (`story1_card1–3.jpg`), the gate's first frame, and the Cairo Arabic font (SIL OFL, from the `@fontsource/cairo` npm package) in `assets/fonts/`.

## Level 5 – Semantic Memory (assets/level4/sem/ – folder name kept to avoid breaking paths)
| File(s) | Source |
|---|---|
| `crystals/blue_repair, yellow_food, green_nature, purple_light .jpg` | The 4 supplied crystal pictures, cropped square (backgrounds are not transparent, so they are shown inside rounded tiles) |
| `problems/stage1/*`, `stage2/{wilted_flower,hungry_squirrel,thirsty_tree}`, `stage3/{broken_bridge,hungry_hedgehog,dry_garden}` | Supplied problem pictures, resized to 1100 px wide. Stage 2 uses a different squirrel picture from Stage 1 |
| `problems/stage2/damaged_cart.jpg` | **Derived**: a re-framed crop of the supplied broken-cart picture (no separate "damaged cart" picture was supplied) |
| `problems/stage3/dark_forest_path.jpg`, `solutions/illuminated_path.jpg` | **Derived** from the supplied purple-crystal picture: a dark monochrome version (the question) and the original lit version (shown after the correct answer). No separate dark-path picture was supplied |
| `demo_repair/food/nature/light.jpg` | Supplied fox-and-crystal pictures, used as the teaching examples |
| `intro_lumi_chest.jpg` | A still frame (1.2 s) of the supplied "fox opens magical chest" video – Lumi carrying his chest |
| `enchanted_forest_bg.jpg` | Blurred copy of a supplied forest picture (background of the level screen) |
| Lumi poses | Existing `assets/lumi/*.png` (unchanged) |
Not supplied → fallback: solved pictures (repaired_*, fed_*, healthy_*): a magic overlay animation on the problem picture is used instead. The open/closed chest pictures: the chest is drawn with CSS. The two butterfly / missing-crystal videos in the new ZIP and the duplicate "(1)" files were not used.

## Level 4 – Sequential Memory (assets/level4/)
| File | Source |
|---|---|
| `videos/story1_scene1/3/4.mp4`, `cards/story1_card1-3.jpg` | Original project assets (unchanged). `story1_card4.jpg` is no longer used (story 1 now has 3 events) |
| `videos/Fox_wizard_finding_missing_crystal_d589df03.mp4` | Supplied video, original filename – Story 2 |
| `videos/Fox_guides_lost_butterfly_09cd0229.mp4` | Supplied video, original filename – Story 3 |
| `cards/story2_card1-4.jpg`, `cards/story3_card1-5.jpg` | **Derived**: frames extracted from those two videos (times listed in LIMITATIONS.md) |
## Level 3 – Working Memory
No image files: objects are emoji, crystals are CSS. Nothing was missing from the project that this level depends on.
