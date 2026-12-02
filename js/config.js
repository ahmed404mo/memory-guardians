/* ============================================================
   Game data. All asset paths are relative to index.html.
   To add Stories 2 and 3 later: put the five scene videos in
   assets/level4/videos/, add four card images in assets/level4/cards/,
   then fill in `clips` and `cards` below and set available:true.
   ============================================================ */
window.MGA = {
  LEVELS: [
    { id: 1, name: "مرآة الذاكرة",        skill: "الذاكرة البصرية",   badge: "وسام المرآة",   badgeIcon: "assets/objects/crystal.png" },
    { id: 2, name: "سر العناصر المفقودة", skill: "الذاكرة السمعية",   badge: "وسام الكشّاف",  badgeIcon: "assets/objects/key.png" },
    { id: 3, name: "مهمة ترتيب كهف لومي", skill: "التصنيف البصري", badge: "بطل التصنيف السحري", badgeIcon: "assets/level3/sorting/chests/adventure_magic.png" },
    { id: 4, name: "حكايات العالم السحري", skill: "الذاكرة التسلسلية", badge: "وسام الحكّاء",  badgeIcon: "assets/objects/butterfly.png" },
    { id: 5, name: "أسرار صندوق البلورات السحرية", skill: "الذاكرة الدلالية", badge: "حارس الغابة السحرية", badgeIcon: "assets/level4/sem/crystals/purple_light.jpg" }
  ],
  // Level nodes on the map image, as percentages of the 1376x768 map picture.
  MAP_NODES: {
    1: { x: 18.2, y: 88.0 }, 2: { x: 32.3, y: 76.2 }, 3: { x: 49.4, y: 62.5 },
    4: { x: 65.0, y: 45.0 }, 5: { x: 85.8, y: 34.5 }
  },

  PRAISE: ["أحسنت!", "رائع يا بطل!", "ذاكرة قوية!", "ممتاز!", "أنت ساحر ماهر!"],
  RETRY:  ["حاول مرة أخرى، أنت تستطيع!", "قريب جدًا! جرّب مرة ثانية.", "لا بأس، فكّر مرة أخرى!"],

  /* ---------- Level 1 : 5 rounds, exactly one correct option each ---------- */
  L1_ROUNDS: [
    { ref: "r1_ref.jpg", correct: "green",  opts: ["red", "blue", "green", "orange"] },
    { ref: "r2_ref.jpg", correct: "blue",   opts: ["red", "blue", "green", "orange"] },
    { ref: "r3_ref.jpg", correct: "orange", opts: ["red", "blue", "green", "orange"] },
    { ref: "r4_ref.jpg", correct: "green",  opts: ["red", "blue", "green", "orange"] },
    { ref: "r5_ref.jpg", correct: "red",    opts: ["red", "blue", "green", "orange"] }
  ],
  L1_VIEW_SECONDS: 3,

  /* ---------- Level 2 : scene objects (bounding boxes in the 1376x768 scene) ---------- */
  L2_SCENE: { w: 1376, h: 768, src: "assets/level2/scene.jpg" },
  L2_OBJECTS: {   // objects that really appear in the scene
    star_pillow: { name: "وسادة النجمة", box: [208, 372, 154, 124] },
    mushroom:    { name: "الفطر",         box: [292, 196, 86, 76] },
    butterfly:   { name: "الفراشة",       box: [510, 258, 92, 88] },
    crystal:     { name: "البلورة",       box: [496, 420, 66, 96] },
    flower:      { name: "الزهرة",        box: [728, 296, 84, 142] },
    book:        { name: "الكتاب",        box: [926, 346, 100, 100] },
    key:         { name: "المفتاح",       box: [1022, 412, 74, 42] },
    wand:        { name: "العصا",         box: [1190, 486, 136, 44] },
    dragon:      { name: "التنين",        box: [636, 510, 166, 204] },
    lantern:     { name: "الفانوس",       box: [1026, 560, 76, 120] }
  },
  L2_EXTRAS: ["clock", "feather", "potion", "bell", "car", "hat"],   // not in the scene
  L2_ROUNDS: [
    { missing: 2, bank: 8 },
    { missing: 3, bank: 9 },
    { missing: 4, bank: 10 },
    { missing: 5, bank: 12 }
  ],
  L2_VIEW_SECONDS: 3,

  /* ---------- Level 3 : table hotspots (percent of 1376x768 image) ---------- */
  L3_TABLE: "assets/level3/table.jpg",
  L3_ITEMS: {
    crystal:   { x: 30.5, y: 32.5, noun: "البلورة الزرقاء" },
    star:      { x: 43.8, y: 32.3, noun: "النجمة الذهبية" },
    potion:    { x: 57.3, y: 34.1, noun: "قارورة الجرعة البنفسجية" },
    mushroom:  { x: 70.5, y: 30.6, noun: "الفطر الأحمر" },
    flower:    { x: 30.2, y: 57.9, noun: "الزهرة الوردية" },
    key:       { x: 43.8, y: 58.3, noun: "المفتاح الذهبي" },
    wand:      { x: 56.4, y: 60.5, noun: "العصا السحرية" },
    butterfly: { x: 69.6, y: 57.3, noun: "الفراشة الزرقاء" }
  },
  L3_CHALLENGES: [
    [ ["touch", "star"], ["choose", "crystal"] ],
    [ ["touch", "mushroom"], ["choose", "butterfly"] ],
    [ ["touch", "flower"], ["choose", "key"], ["touch", "star"] ],
    [ ["choose", "wand"], ["touch", "potion"], ["touch", "crystal"] ],
    [ ["touch", "butterfly"], ["choose", "mushroom"], ["touch", "key"], ["choose", "flower"] ]
  ],
  L3_VERBS: { touch: "المس", choose: "اختر" },
  L3_STEP_SECONDS: 2.4,

  /* ---------- Level 4 : Semantic Memory – The Magical Crystal Rescue ---------- */
  SEM: {
    D: "assets/level4/sem/",
    INTRO_IMG: "assets/level4/sem/intro_lumi_chest.jpg",
    INTRO_TEXT: "أهلًا يا بطل! الغابة السحرية فيها مشكلات كتير، ولومي معاه صندوق مليان بلورات بقوى سحرية مختلفة. ساعده تختار البلورة المناسبة وتنقذ الغابة!",
    FINAL_TEXT: "أحسنت يا بطل! ساعدت لومي في إنقاذ الغابة السحرية!",
    BADGE: "حارس الغابة السحرية",
    // The four crystal functions (configurable). Symbol + name + function, never colour alone.
    CRYSTALS: {
      repair: { name: "البلورة الزرقاء – قوة الإصلاح", short: "إصلاح", sym: "🔨", img: "crystals/blue_repair.jpg", color: "#2f7bff", bg: "#505050", demo: "demo_repair.jpg",
        teach: "البلورة الزرقاء فيها مطرقة ذهبية، وبتصلّح الحاجات المكسورة. شوف لومي بيصلّح العربة!" },
      food:   { name: "البلورة الصفراء – قوة الغذاء", short: "أكل", sym: "🍎", img: "crystals/yellow_food.jpg", color: "#ffb800", bg: "#353535", demo: "demo_food.jpg",
        teach: "البلورة الصفراء فيها تفاحة حمرا، وبتدّي الأكل للحيوانات الجعانة. شوف الأرنب فرحان بالأكل!" },
      nature: { name: "البلورة الخضراء – قوة الحياة", short: "مياه", sym: "💧", img: "crystals/green_nature.jpg", color: "#2fc46b", bg: "#eff0ed", demo: "demo_nature.jpg",
        teach: "النباتات محتاجة مياه علشان تنمو وتفضل صحية. البلورة الخضراء فيها نقطة مية وورقة، وبتسقي النباتات العطشانة!" },
      light:  { name: "البلورة البنفسجية – قوة النور", short: "نور", sym: "🌟", img: "crystals/purple_light.jpg", color: "#a65cff", bg: "#0d0b0d", demo: "demo_light.jpg",
        teach: "لما المكان يبقى ضلمة، نحتاج قوة النور علشان نشوف الطريق. البلورة البنفسجية فيها فانوس، وبتنوّر الأماكن الضلمة!" }
    },
    // Each question: image (problem, never shows the answer), options (available crystal ids), answer, prompt (written + spoken),
    // hint / hint2 (gentle, then stronger), ok (praise), at = {x,y}% where the magic lands, sol = optional solved image.
    STAGES: [
      { id: 1, name: "بداية إنقاذ الغابة", diff: "سهل", poster: "problems/stage1/broken_cart.jpg", crystals: ["repair", "food"], teach: ["repair", "food"],
        story: "لومي اكتشف إن في نوعين من المشكلات في الغابة!", done: "برافو يا بطل! أنقذت أول جزء من الغابة!",
        questions: [
          { id: "s1q1", img: "problems/stage1/broken_cart.jpg", answer: "repair", prompt: "العربة اتكسرت، نستخدم أنهي بلورة علشان نصلحها؟", hint: "فكّر تاني يا بطل، هي محتاجة إصلاح ولا أكل؟", hint2: "بُص على المطرقة الدهب، هي اللي بتصلّح الحاجات المكسورة!", ok: "برافو! اخترت بلورة الإصلاح الصحيحة!", at: { x: 57, y: 85 } },
          { id: "s1q2", img: "problems/stage1/hungry_rabbit.jpg", answer: "food", prompt: "الأرنب جعان ومحتاج أكل، نساعده إزاي؟", hint: "فكّر تاني يا بطل، الأرنب محتاج إصلاح ولا أكل؟", hint2: "بُص على التفاحة الحمرا، هي اللي بتجيب الأكل!", ok: "أحسنت! الأرنب بقى عنده أكل!", at: { x: 63, y: 70 } },
          { id: "s1q3", img: "problems/stage1/broken_birdhouse.jpg", answer: "repair", prompt: "بيت العصفور مكسور، أنهي بلورة تقدر تصلحه؟", hint: "فكّر تاني، البيت مكسور، محتاج إيه؟", hint2: "المطرقة بتصلّح الحاجات المكسورة، دوّر عليها!", ok: "ممتاز! بيت العصفور رجع سليم!", at: { x: 60, y: 42 } },
          { id: "s1q4", img: "problems/stage1/hungry_squirrel.jpg", answer: "food", prompt: "السنجاب جعان ومحتاج طعام، نختار أنهي بلورة؟", hint: "فكّر تاني، السنجاب جعان، هو محتاج إيه؟", hint2: "التفاحة الحمرا بتدّي الأكل للجعانين!", ok: "أحسنت! السنجاب بقى عنده أكل!", at: { x: 69, y: 72 } }
        ] },
      { id: 2, name: "سر البلورة الخضراء", diff: "متوسط", poster: "problems/stage2/wilted_flower.jpg", crystals: ["repair", "food", "nature"], teach: ["nature"],
        story: "لومي كمّل في الغابة ولقى زهرة دبلانة!", done: "رائع! البلورة الخضراء ساعدت نباتات الغابة!",
        questions: [
          { id: "s2q1", img: "problems/stage2/wilted_flower.jpg", answer: "nature", prompt: "الزهرة دبلت ومحتاجة مياه، نستخدم أنهي بلورة؟", hint: "النباتات محتاجة إيه علشان تعيش؟", hint2: "نقطة المية والورقة الخضرا بيسقوا النباتات!", ok: "رائع! الزهرة رجعت جميلة وصحية!", at: { x: 42, y: 70 } },
          { id: "s2q2", img: "problems/stage2/damaged_cart.jpg", answer: "repair", prompt: "العربة مكسورة ومحتاجة إصلاح، نختار أنهي بلورة؟", hint: "فكّر تاني، العربة مكسورة، محتاجة إيه؟", hint2: "المطرقة الدهب بتصلّح المكسور!", ok: "برافو! العربة اتصلحت!", at: { x: 55, y: 80 } },
          { id: "s2q3", img: "problems/stage2/hungry_squirrel.jpg", answer: "food", prompt: "السنجاب مش لاقي أكل، أنهي بلورة تساعده؟", hint: "السنجاب مش لاقي أكل، هو محتاج إيه؟", hint2: "التفاحة بتجيب الأكل!", ok: "أحسنت! السنجاب لقى أكله!", at: { x: 61, y: 79 } },
          { id: "s2q4", img: "problems/stage2/thirsty_tree.jpg", answer: "nature", prompt: "الشجرة أوراقها ناشفة ومحتاجة مياه، نستخدم إيه؟", hint: "الشجرة نبات، والنبات محتاج إيه؟", hint2: "الورقة ونقطة المية بيسقوا الشجرة!", ok: "ممتاز! الشجرة رجعت خضرا!", at: { x: 52, y: 50 } }
        ] },
      { id: 3, name: "إنقاذ الغابة المظلمة", diff: "صعب", poster: "problems/stage3/dark_forest_path.jpg", crystals: ["repair", "food", "nature", "light"], teach: ["light"],
        story: "لومي وصل لمكان ضلمة، واليراعات مش عارفة ترجع لبيتها!", done: "ممتاز! النور رجع للغابة المظلمة!",
        questions: [
          { id: "s3q1", img: "problems/stage3/broken_bridge.jpg", answer: "repair", prompt: "الجسر الخشبي مكسور ومحتاج إصلاح، نستخدم أنهي بلورة؟", hint: "الجسر مكسور، هو محتاج إصلاح ولا مياه؟", hint2: "المطرقة الدهب بتصلّح الحاجات المكسورة!", ok: "برافو! الجسر اتصلح!", at: { x: 58, y: 60 } },
          { id: "s3q2", img: "problems/stage3/hungry_hedgehog.jpg", answer: "food", prompt: "القنفذ جعان ومحتاج طعام، نختار أنهي بلورة؟", hint: "القنفذ جعان، هو محتاج نور ولا أكل؟", hint2: "التفاحة بتجيب الأكل للجعانين!", ok: "أحسنت! القنفذ بقى عنده أكل!", at: { x: 56, y: 72 } },
          { id: "s3q3", img: "problems/stage3/dry_garden.jpg", answer: "nature", prompt: "الزرع في الحديقة دبل ومحتاج مياه، نستخدم أنهي بلورة؟", hint: "النباتات محتاجة إيه علشان تعيش؟", hint2: "نقطة المية والورقة بيسقوا الزرع!", ok: "رائع! الحديقة رجعت خضرا!", at: { x: 48, y: 66 } },
          { id: "s3q4", img: "problems/stage3/dark_forest_path.jpg", answer: "light", prompt: "الطريق مظلم واليراعات مش عارفة ترجع لبيتها، نستخدم أنهي بلورة؟", hint: "المكان ضلمة ومش عارفين نشوف، إحنا محتاجين إيه؟", hint2: "الفانوس والنجمة بينوّروا الأماكن الضلمة!", ok: "ممتاز! الطريق بقى منوّر!", at: { x: 50, y: 60 }, sol: "solutions/illuminated_path.jpg" }
        ] }
    ]
  },

  /* ---------- Level 3 : Visual Classification – مهمة ترتيب كهف لومي (Lumi's Magical Cave) ----------
     Six reusable chest designs, 24 objects (4 per chest). Each internal stage shows only some chests; its objects are
     simply all the items of those chests. Paths are relative to SORT.D. */
  SORT: {
    D: "assets/level3/sorting/",
    VIDEOS: [ "videos/01_lumi_mess.mp4", "videos/02_sorting_mission.mp4" ],
    BG_MESSY: "backgrounds/cave_messy.jpg",
    BG_CLEAN: "backgrounds/cave_clean.jpg",
    INTRO_TEXT: "يا بطل! رجعت الكهف بتاعي ولقيته متلخبط جدًا! الألعاب والكتب وأدوات المطبخ كلها متبعترة. ممكن تساعدني ونرجع كل حاجة لصندوقها الصحيح؟",
    INSTR: "اسحب كل حاجة وحطها في صندوقها الصحيح!",
    FINAL_TEXT: "واو! رجعت الكهف كله جميل ومنظم!",
    BADGE: "بطل التصنيف السحري",
    CHESTS: {
      toys:          { name: "صندوق الألعاب",         short: "الألعاب",         single: "لعبة",                 img: "chests/toys.png",
                       items: ["teddy_bear", "ball", "toy_car", "building_blocks"] },
      books_art:     { name: "صندوق الكتب والألوان",   short: "الكتب والألوان",   single: "كتاب أو أداة رسم",      img: "chests/books_art.png",
                       items: ["storybook", "notebook", "colored_pencils", "paintbrush"] },
      cooking_tools: { name: "صندوق أدوات الطبخ",      short: "أدوات الطبخ",      single: "أداة مطبخ",            img: "chests/cooking_tools.png",
                       items: ["wooden_spoon", "cooking_pot", "frying_pan", "whisk"] },
      dishes:        { name: "صندوق الأطباق",          short: "الأطباق",         single: "طبق أو أداة أكل",       img: "chests/dishes.png",
                       items: ["plate", "cup", "bowl", "fork"] },
      food:          { name: "صندوق الأكل",            short: "الأكل",           single: "أكل",                  img: "chests/food.png",
                       items: ["apple", "banana", "carrot", "bread"] },
      adventure_magic: { name: "صندوق المغامرة والسحر", short: "المغامرة والسحر",  single: "حاجة من المغامرة والسحر", img: "chests/adventure_magic.png",
                       items: ["magical_wand", "crystal", "compass", "lantern"] }
    },
    // name = Arabic name with the article (used in Lumi's sentences)
    OBJECTS: {
      teddy_bear: { name: "الدبدوب", img: "objects/teddy_bear.png" },            ball: { name: "الكرة", img: "objects/ball.png" },
      toy_car: { name: "العربية", img: "objects/toy_car.png" },                    building_blocks: { name: "المكعبات", img: "objects/building_blocks.png" },
      storybook: { name: "كتاب الحواديت", img: "objects/storybook.png" },          notebook: { name: "الكراسة", img: "objects/notebook.png" },
      colored_pencils: { name: "أقلام التلوين", img: "objects/colored_pencils.png" }, paintbrush: { name: "الفرشاة", img: "objects/paintbrush.png" },
      wooden_spoon: { name: "المعلقة الخشب", img: "objects/wooden_spoon.png" },    cooking_pot: { name: "الحلة", img: "objects/cooking_pot.png" },
      frying_pan: { name: "الطاسة", img: "objects/frying_pan.png" },               whisk: { name: "الخفّاقة", img: "objects/whisk.png" },
      plate: { name: "الطبق", img: "objects/plate.png" },                          cup: { name: "الكوباية", img: "objects/cup.png" },
      bowl: { name: "الوعاء", img: "objects/bowl.png" },                           fork: { name: "الشوكة", img: "objects/fork.png" },
      apple: { name: "التفاحة", img: "objects/apple.png" },                        banana: { name: "الموزة", img: "objects/banana.png" },
      carrot: { name: "الجزرة", img: "objects/carrot.png" },                       bread: { name: "العيش", img: "objects/bread.png" },
      magical_wand: { name: "العصا السحرية", img: "objects/magical_wand.png" },    crystal: { name: "البلورة", img: "objects/crystal.png" },
      compass: { name: "البوصلة", img: "objects/compass.png" },                    lantern: { name: "الفانوس", img: "objects/lantern.png" }
    },
    // EXACTLY three internal stages. size: s1 big, s2 medium, s3 smaller objects.
    STAGES: [
      { id: 1, name: "بداية ترتيب الكهف",   diff: "سهل",   chests: ["toys", "books_art"],                              size: "s1",
        start: "نبدأ بالألعاب والكتب! كل حاجة في صندوقها.", done: "رائع! الكهف بدأ يرجع منظم!" },
      { id: 2, name: "أسرار المطبخ السحري", diff: "متوسط", chests: ["cooking_tools", "dishes", "food"],                size: "s2",
        start: "دلوقتي المطبخ السحري! أدوات الطبخ والأطباق والأكل.", done: "أحسنت! المطبخ السحري بقى منظم!" },
      { id: 3, name: "المهمة السحرية الأخيرة", diff: "صعب", chests: ["toys", "dishes", "food", "adventure_magic"], size: "s3",
        start: "المهمة الأخيرة! أربع صناديق وحاجات كتير، انت قدها!", done: "واو! رجعت الكهف كله جميل ومنظم!" }
    ]
  },

  /* ---------- Level 4 : Sequential Memory – stories (strictly linear: video -> ordering -> next story) ----------
     Story 1 : the original 3 clips; cards = frames of those clips (3 events).
     Story 2 : supplied video Fox_wizard_finding_missing_crystal_d589df03.mp4 ; 4 cards = frames cut from it.
     Story 3 : supplied video Fox_guides_lost_butterfly_09cd0229.mp4 ; 5 cards = frames cut from it.
     `cards` are listed in the CORRECT chronological order and are shuffled at play time. */
  ORDER_QUESTION: "رتّب أحداث القصة من البداية للنهاية",
  STORIES: [
    { id: "story1", title: "رحلة لومي والبذرة السحرية", level: "سهل", available: true,
      poster: "assets/level4/cards/story1_poster.jpg",
      clips: ["assets/level4/videos/story1_scene1.mp4", "assets/level4/videos/story1_scene3.mp4", "assets/level4/videos/story1_scene4.mp4"],
      cards: [
        { id: "seed",     img: "assets/level4/cards/story1_card1.jpg", alt: "لومي تجد البذرة المضيئة" },
        { id: "drooping", img: "assets/level4/cards/story1_card2.jpg", alt: "الورقتان الصغيرتان ذابلتان" },
        { id: "watering", img: "assets/level4/cards/story1_card3.jpg", alt: "لومي تسقي النبتة" }
      ] },
    { id: "story2", title: "سر البلورة المفقودة", level: "متوسط", available: true,
      poster: "assets/level4/cards/story2_poster.jpg",
      clips: ["assets/level4/videos/Fox_wizard_finding_missing_crystal_d589df03.mp4"],
      cards: [
        { id: "pedestal",   img: "assets/level4/cards/story2_card1.jpg", alt: "المنصة الفارغة" },
        { id: "footprints", img: "assets/level4/cards/story2_card2.jpg", alt: "البصمات الزرقاء المضيئة" },
        { id: "found",      img: "assets/level4/cards/story2_card3.jpg", alt: "البلورة خلف الصخرة" },
        { id: "restored",   img: "assets/level4/cards/story2_card4.jpg", alt: "لومي يعيد البلورة إلى المنصة" }
      ] },
    { id: "story3", title: "الفراشة الضائعة", level: "صعب", available: true,
      poster: "assets/level4/cards/story3_poster.jpg",
      clips: ["assets/level4/videos/Fox_guides_lost_butterfly_09cd0229.mp4"],
      cards: [
        { id: "lost",      img: "assets/level4/cards/story3_card1.jpg", alt: "الفراشة التائهة" },
        { id: "notices",   img: "assets/level4/cards/story3_card2.jpg", alt: "لومي يلاحظ الفراشة" },
        { id: "trail",     img: "assets/level4/cards/story3_card3.jpg", alt: "لومي يصنع مسار الضوء" },
        { id: "follows",   img: "assets/level4/cards/story3_card4.jpg", alt: "الفراشة تتبع الأضواء" },
        { id: "lands",     img: "assets/level4/cards/story3_card5.jpg", alt: "الفراشة على الزهرة البنفسجية" }
      ] }
  ]
};
