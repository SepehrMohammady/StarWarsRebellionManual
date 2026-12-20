  /* ---- terms added for the multi-page site ---- */
  var MORE = {
    "AT-ST": ["واکر دوپای AT-ST", "یگان زمینی امپراتوری: ۱ تاس مشکی، ۱ تاس قرمز، Health ۲ قرمز.", "Imperial ground unit: 1 black, 1 red attack; 2 red health."],
    "AT-AT": ["واکر چهارپای AT-AT", "یگان زمینی امپراتوری: ۱ تاس مشکی، ۲ تاس قرمز، Health ۳ قرمز.", "Imperial ground unit: 1 black, 2 red attack; 3 red health."],
    "Ship": ["ناو", "هر یگان فضایی: Fighterها، Capital shipها و Death Star.", "Any space unit: fighters, capital ships and the Death Star."],
    "Ground unit": ["یگان زمینی", "یگانی با Resource icon نارنجی؛ روی تصویر سیاره قرار می‌گیرد.", "A unit with an orange resource icon; it stands on the planet art."],
    "Skill": ["مهارت", "چهار نوع: Diplomacy، Intel، Spec Ops و Logistics. نمادهای مهارت روی رهبر و Mission card.", "Four types: Diplomacy, Intel, Spec Ops, Logistics; shown on leaders and mission cards."],
    "Damage": ["آسیب", "با Hit و Direct Hit وارد می‌شود؛ وقتی به Health برسد یگان نابود می‌شود.", "Dealt by hits and direct hits; a unit is destroyed when damage reaches its health."],
    "Attack value": ["ارزش حمله", "تعداد تاس مشکی و قرمز که یگان می‌اندازد (کادرهای مشکی و قرمز روی Faction sheet).", "How many black and red dice a unit rolls (the black and red boxes on the faction sheet)."],
    "Tactic deck": ["دستهٔ کارت‌های تاکتیک", "دو دسته: فضایی و زمینی.", "Two decks: space and ground."],
    "Loyalty space": ["خانهٔ وفاداری", "شش‌ضلعی سبز کنار سیاره که Loyalty marker و Subjugation marker روی آن می‌نشیند.", "The green hexagon beside a planet that holds loyalty and subjugation markers."],
    "Build icon": ["نماد ساخت", "نماد خاکستری روی Time track: در این دور یگان می‌سازید.", "Grey icon on the time track: build units this round."],
    "Objective": ["هدف", "کوتاه‌شدهٔ Objective card.", "Short for objective card."],
    "Game round": ["دور بازی", "یک دور کامل: Assignment Phase، Command Phase و Refresh Phase.", "One full round: Assignment, Command and Refresh phases."],
    "Probe": ["کاوشگر", "کوتاه‌شدهٔ Probe card یا Probe droid.", "Short for probe card or probe droid."],
    "Mon Mothma": ["مون ماتما", "رهبر آغازین شورشیان.", "Rebel starting leader."],
    "General Rieekan": ["ژنرال ری‌کان", "رهبر آغازین شورشیان.", "Rebel starting leader."],
    "Grand Moff Tarkin": ["گرند ماف تارکین", "رهبر آغازین امپراتوری.", "Imperial starting leader."],
    "General Tagge": ["ژنرال تاگ", "رهبر آغازین امپراتوری.", "Imperial starting leader."],
    "Han Solo": ["هان سولو", "رهبر شورشی (با Recruit وارد می‌شود).", "Rebel leader (recruited)."],
    "Boba Fett": ["بوبا فت", "رهبر امپراتوری (با Recruit وارد می‌شود).", "Imperial leader (recruited)."]
  };
  Object.keys(MORE).forEach(function (k) { if (!G[k]) G[k] = MORE[k]; });

  /* ---- units: add image slug and resource code ---- */
  U.forEach(function (u) {
    u.slug = u.n.toLowerCase().replace(/ /g, "-");
    u.rc = u.res === "spec" ? "sp" : (u.th === "space" ? "b" : "o") + { tri: "t", circ: "c", sq: "s" }[u.res];
  });

  /* ---- the 32 systems, read from the board. q = build-queue number, r = resource icons left to right.
         x,y = planet centre, hx,hy = loyalty space, nx,ny = name bar (percent of the board image). ---- */
  var S = function (id, n, fa, reg, q, r, x, y, hx, hy, nx, ny) { return { id: id, n: n, fa: fa, reg: reg, q: q, r: r, x: x, y: y, hx: hx, hy: hy, nx: nx, ny: ny }; };
  var SYSTEMS = [
    S("moncalamari", "Mon Calamari", "مون کالاماری", 0, 3, ["bt", "bs"], 15.29, 8.4, 17, 13.5, 15.34, 16.86),
    S("felucia", "Felucia", "فلوشیا", 0, 1, ["ot"], 20.13, 30.27, 21.76, 33.77, 20.18, 37.02),
    S("saleucami", "Saleucami", "سالوکامی", 0, 1, ["oc"], 29.88, 29.92, 31.51, 32.52, 29.9, 35.77),
    S("yavin", "Yavin", "یاوین", 0, 0, [], 11.83, 40.02, 0, 0, 11.96, 46.03),
    S("kessel", "Kessel", "کِسِل", 1, 1, ["ot"], 32.33, 9.5, 33.89, 13.26, 32.28, 16.41),
    S("nalhutta", "Nal Hutta", "نال هاتا", 1, 1, ["ot", "bt"], 43.06, 10.26, 44.57, 15.5, 42.99, 18.66),
    S("toydaria", "Toydaria", "تویداریا", 1, 2, ["bc"], 40.03, 32.27, 41.61, 36.12, 40.03, 39.27),
    S("bothawui", "Bothawui", "بوتاوی", 1, 1, ["oc"], 54.09, 19.76, 55.66, 22.76, 54.06, 25.91),
    S("tatooine", "Tatooine", "تاتویین", 2, 0, [], 67.97, 6.1, 0, 0, 68.05, 10.5),
    S("rodia", "Rodia", "رودیا", 2, 1, ["ot"], 62.53, 27.01, 64.16, 30.77, 62.48, 33.92),
    S("ryloth", "Ryloth", "رایلوت", 2, 1, ["ot"], 85.92, 6.4, 87.67, 9.5, 86.09, 12.61),
    S("geonosis", "Geonosis", "جئونوسیس", 2, 2, ["bt", "os"], 78.83, 21.26, 80.4, 24.66, 78.83, 27.82),
    S("utapau", "Utapau", "اوتاپائو", 3, 3, ["bc", "bs"], 89.98, 30.51, 91.61, 36.12, 90.03, 39.32),
    S("naboo", "Naboo", "نابو", 3, 1, ["ot", "bt"], 70.13, 39.52, 71.73, 44.67, 70.1, 47.88),
    S("dagobah", "Dagobah", "داگوبا", 3, 0, [], 78.27, 53.6, 0, 0, 78.2, 58.75),
    S("sullust", "Sullust", "سولوست", 3, 2, ["ot", "os"], 70.55, 66.51, 72.18, 69.76, 70.55, 72.91),
    S("mustafar", "Mustafar", "موستافار", 4, 2, ["bt", "bc"], 88.8, 55.6, 90.48, 58.75, 88.9, 61.91),
    S("bespin", "Bespin", "بسپین", 4, 1, ["oc"], 82.84, 75.01, 84.47, 77.76, 82.89, 80.92),
    S("hoth", "Hoth", "هاث", 4, 0, [], 92.29, 73.76, 0, 0, 92.26, 78.16),
    S("endor", "Endor", "اِندور", 4, 0, [], 82.33, 91.92, 0, 0, 82.33, 96.68),
    S("dathomir", "Dathomir", "داتومیر", 5, 0, [], 22.11, 59.9, 0, 0, 22.11, 65.26),
    S("mandalore", "Mandalore", "مَندالور", 5, 1, ["ot", "bt"], 34.29, 64.51, 35.97, 68.51, 34.34, 71.61),
    S("kashyyyk", "Kashyyyk", "کاشیک", 5, 1, ["ot", "ot"], 42.91, 54.75, 44.57, 59.1, 42.94, 62.21),
    S("malastare", "Malastare", "مالاستِر", 5, 1, ["ot"], 55.01, 51.71, 56.67, 54.8, 55.09, 57.9),
    S("dantooine", "Dantooine", "دانتویین", 6, 0, [], 8.4, 65.41, 0, 0, 8.52, 71.11),
    S("mygeeto", "Mygeeto", "مای‌گیتو", 6, 2, ["bt", "os"], 16.59, 75.76, 18.17, 80.61, 16.59, 83.82),
    S("ilum", "Ilum", "ایلوم", 6, 0, [], 22.69, 90.27, 0, 0, 22.81, 95.67),
    S("ordmantell", "Ord Mantell", "اُرد مانتِل", 6, 2, ["bc", "oc"], 31.26, 82.42, 32.84, 84.92, 31.23, 88.12),
    S("alderaan", "Alderaan", "آلدِران", 7, 1, ["ot"], 41.61, 78.02, 43.16, 81.42, 41.61, 84.57),
    S("catoneimoidia", "Cato Neimoidia", "کاتو نیموئیدیا", 7, 2, ["bt", "oc"], 57.65, 67.26, 59.35, 70.51, 57.77, 73.71),
    S("corellia", "Corellia", "کورلیا", 7, 3, ["bt", "bs"], 66.54, 85.62, 68.1, 90.92, 66.54, 94.03),
    S("coruscant", "Coruscant", "کوروسانت", 7, 1, ["ot"], 54.26, 88.92, 55.89, 93.93, 54.26, 97.03)
  ];
  SYSTEMS.forEach(function (s) {
    s.pop = s.q > 0;
    var k = s.n;
    if (!G[k]) G[k] = [s.fa + " (نام منظومه)", s.pop ? "یک Populous system روی صفحهٔ بازی." : "یک Remote system روی صفحهٔ بازی؛ Loyalty و Resource icon ندارد.", s.pop ? "A populous system on the board." : "A remote system on the board; no loyalty and no resource icons."];
  });
  var BASE = { id: "rebelbase", n: "Rebel Base", q: 1, r: ["bt", "ot"], x: 4.46, y: 21.00, hx: 6.02, hy: 25.76, nx: 4.41, ny: 29.02 };

  /* which systems share a border (computed from the schematic map, checked against the board) */
  var ADJ = {"moncalamari":["felucia","saleucami"],"kessel":["nalhutta","saleucami","toydaria"],"nalhutta":["bothawui","kessel","toydaria"],"tatooine":["bothawui","geonosis","rodia","ryloth"],"ryloth":["geonosis","tatooine","utapau"],"geonosis":["naboo","rodia","ryloth","tatooine","utapau"],"utapau":["dagobah","geonosis","naboo","ryloth"],"felucia":["mandalore","moncalamari","saleucami","yavin"],"saleucami":["felucia","kashyyyk","kessel","mandalore","moncalamari","toydaria"],"toydaria":["bothawui","kashyyyk","kessel","malastare","nalhutta","saleucami"],"bothawui":["malastare","nalhutta","rodia","tatooine","toydaria"],"rodia":["bothawui","geonosis","malastare","naboo","tatooine"],"naboo":["dagobah","geonosis","malastare","rodia","sullust","utapau"],"yavin":["dathomir","felucia","mandalore"],"dathomir":["dantooine","mandalore","mygeeto","yavin"],"mandalore":["alderaan","dathomir","felucia","kashyyyk","mygeeto","ordmantell","saleucami","yavin"],"kashyyyk":["alderaan","catoneimoidia","malastare","mandalore","saleucami","toydaria"],"malastare":["bothawui","catoneimoidia","kashyyyk","naboo","rodia","sullust","toydaria"],"dagobah":["mustafar","naboo","sullust","utapau"],"mustafar":["bespin","dagobah","hoth","sullust"],"dantooine":["dathomir","mygeeto"],"mygeeto":["dantooine","dathomir","ilum","mandalore","ordmantell"],"catoneimoidia":["alderaan","corellia","kashyyyk","malastare","sullust"],"sullust":["bespin","catoneimoidia","corellia","dagobah","malastare","mustafar","naboo"],"alderaan":["catoneimoidia","corellia","coruscant","kashyyyk","mandalore","ordmantell"],"bespin":["endor","hoth","mustafar","sullust"],"hoth":["bespin","endor","mustafar"],"ordmantell":["alderaan","coruscant","ilum","mandalore","mygeeto"],"ilum":["mygeeto","ordmantell"],"coruscant":["alderaan","corellia","ordmantell"],"corellia":["alderaan","catoneimoidia","coruscant","sullust"],"endor":["bespin","hoth"]};
  SYSTEMS.forEach(function (s) { s.adj = ADJ[s.id] || []; });

  /* what each resource icon builds */
  var BUILDS = {
    bt: { emp: ["TIE Fighter"], reb: ["X-wing", "Y-wing", "Rebel Transport"] },
    bc: { emp: ["Assault Carrier"], reb: ["Corellian Corvette"] },
    bs: { emp: ["Star Destroyer"], reb: ["Mon Calamari Cruiser"] },
    ot: { emp: ["Stormtrooper"], reb: ["Rebel Trooper"] },
    oc: { emp: ["AT-ST"], reb: ["Airspeeder"] },
    os: { emp: ["AT-AT"], reb: ["Shield Generator", "Ion Cannon"] }
  };
  var TRACK = { recruit: [2, 3, 4, 5], build: [2, 4, 6, 8, 10, 12, 14] };
  var LEADERS = {
    reb: { start: ["Mon Mothma", "Princess Leia", "General Rieekan", "Jan Dodonna"], rec: ["Admiral Ackbar", "General Madine", "Lando Calrissian", "Wedge Antilles", "Obi-Wan Kenobi", "Luke Skywalker", "Han Solo", "Chewbacca", "Luke Skywalker (Jedi)"] },
    emp: { start: ["Emperor Palpatine", "Darth Vader", "Grand Moff Tarkin", "General Tagge"], rec: ["Admiral Ozzel", "Admiral Piett", "General Veers", "Colonel Yularen", "Boba Fett", "Janus Greejatus", "Moff Jerjerrod", "Soontir Fel"] }
  };
  /* first-game layout (Learn to Play p.16); k = callout number on the official diagram */
  var FIRST = [
    { k: 2, sys: "kashyyyk", side: "reb", loy: "reb", units: [] },
    { k: 3, sys: "bothawui", side: "reb", loy: "reb", units: [[1, "Corellian Corvette"], [1, "Rebel Transport"], [1, "X-wing"], [1, "Y-wing"], [3, "Rebel Trooper"], [1, "Airspeeder"]] },
    { k: 4, sys: "naboo", side: "reb", loy: "reb", units: [] },
    { k: 5, sys: "rebelbase", side: "reb", loy: "", units: [[1, "X-wing"], [1, "Y-wing"], [3, "Rebel Trooper"], [1, "Airspeeder"]] },
    { k: 6, sys: "saleucami", side: "emp", loy: "imp", units: [[1, "Star Destroyer"], [2, "TIE Fighter"], [2, "Stormtrooper"], [1, "AT-ST"]] },
    { k: 7, sys: "mandalore", side: "emp", loy: "subj", units: [[1, "Death Star"], [4, "TIE Fighter"], [2, "Stormtrooper"], [1, "AT-ST"]] },
    { k: 8, sys: "coruscant", side: "emp", loy: "", units: [[1, "Star Destroyer"], [1, "Assault Carrier"], [2, "TIE Fighter"], [3, "Stormtrooper"], [1, "AT-AT"], [1, "AT-ST"]] },
    { k: 9, sys: "corellia", side: "emp", loy: "imp", units: [[1, "Assault Carrier"], [1, "Stormtrooper"]] },
    { k: 10, sys: "sullust", side: "emp", loy: "subj", units: [[1, "Star Destroyer"], [2, "TIE Fighter"], [2, "Stormtrooper"], [1, "AT-ST"]] },
    { k: 11, sys: "mustafar", side: "emp", loy: "imp", units: [[1, "Assault Carrier"], [2, "TIE Fighter"], [2, "Stormtrooper"], [1, "AT-ST"]] }
  ];
  return { G: G, UNITS: U, SYSTEMS: SYSTEMS, BASE: BASE, ADJ: ADJ, BUILDS: BUILDS, TRACK: TRACK, LEADERS: LEADERS, FIRST: FIRST };
