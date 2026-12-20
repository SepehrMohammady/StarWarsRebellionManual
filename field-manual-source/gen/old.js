
(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };
  var lang = function () { return root.getAttribute("data-lang") === "fa" ? "fa" : "en"; };
  var L = function (en, fa) { return lang() === "fa" ? fa : en; };
  var N = function (n) { return lang() === "fa" ? String(n).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }) : String(n); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ------------------------------------------------------------------ glossary data */
  var G = {
    "Action card": ["کارت کنش", "کارت‌هایی برای عضوگیری رهبران جدید؛ در قوانین پیشرفته هر کدام یک توانایی یک‌بارمصرف هم دارد.", "Cards used to recruit new leaders; in advanced play each also gives a once-per-game ability."],
    "Action deck": ["دستهٔ کارت‌های کنش", "کارت‌های کنشِ دارای نماد Recruit که بُر خورده و کنار Faction sheet قرار می‌گیرند.", "Your shuffled action cards that have a recruit icon."],
    "Activate a system": ["فعال‌سازی منظومه", "گذاشتن یک رهبر از Leader Pool در یک منظومه برای آوردن یگان‌ها از منظومه‌های مجاور و شروع نبرد.", "Place a leader in a system to move units in from adjacent systems and start combat."],
    "Adjacent": ["مجاور", "دو منظومه‌ای که مرز مشترک دارند.", "Two systems that share a border."],
    "Admiral": ["دریاسالار", "در بازی تیمی: رهبران آبی، نبرد فضایی، ساخت، استقرار و عضوگیری با اوست.", "Team role: blue leaders, space battles, building, deploying and recruiting."],
    "Airspeeder": ["ایراسپیدر (خودروی پرندهٔ شورشیان)", "یگان زمینی شورشی: ۱ تاس مشکی، ۱ تاس قرمز، Health ۲ قرمز.", "Rebel ground unit: 1 black, 1 red attack; 2 red health."],
    "Assault Carrier": ["ناو تهاجمی حامل", "Capital ship امپراتوری: ۱ مشکی، ۱ قرمز، Health ۲ قرمز، ظرفیت حمل ۴.", "Imperial capital ship: 1 black, 1 red attack; 2 red health; transport 4."],
    "Assignment Phase": ["فاز تخصیص", "فاز اول هر دور: بازیکنان مخفیانه رهبران را روی کارت‌های مأموریتِ رو به پایین می‌گذارند؛ اول شورشیان.", "Phase 1: players secretly assign leaders to facedown missions, Rebels first."],
    "Attachment ring": ["حلقهٔ الحاقی", "حلقه‌ای که دور پایهٔ رهبر می‌نشیند و اثری (مثل اسارت) به او می‌دهد؛ هر رهبر فقط یک حلقه.", "A ring pressed onto a leader's stand that gives an effect, such as captured; one per leader."],
    "Attempt": ["تلاش کردن", "مأموریتی که «Attempt» دارد قابل مقابله است و فقط در صورت موفقیت اجرا می‌شود.", "A mission that says “attempt” can be opposed and only works if it succeeds."],
    "Blank": ["خالی", "روی خالی تاس: نه آسیب، نه موفقیت.", "Empty die face: no damage, no success."],
    "Block": ["دفع آسیب", "اثر کارت تاکتیک که آسیبِ در حال تخصیص به یگان شما را لغو می‌کند.", "Tactic card effect that cancels damage being assigned to your unit."],
    "Build": ["ساخت", "وقتی Build icon روی Time track ظاهر شود، به ازای هر Resource icon یک یگان روی Build queue می‌گذارید.", "When a build icon is reached, place one unit per resource icon on your build queue."],
    "Build queue": ["صف ساخت", "خانه‌های شماره‌دار کنار صفحه؛ یگان‌های ساخته‌شده هر دور یک خانه جلو می‌روند و پس از خانهٔ ۱ مستقر می‌شوند.", "Numbered spaces where built units wait; they slide one space each round and deploy after space 1."],
    "Capital ship": ["ناو سنگین", "ناوی که Health قرمز دارد.", "A ship with red health."],
    "Captured": ["اسیر", "رهبر شورشی با حلقهٔ اسارت؛ به Leader Pool برنمی‌گردد و با مأموریت‌ها مقابله نمی‌کند.", "A Rebel leader wearing the captured ring; can't return to the pool or oppose missions."],
    "Captured leader ring": ["حلقهٔ اسارت", "تنها حلقهٔ اسارت امپراتوری؛ با اسیر شدن رهبر دوم، اولی آزاد می‌شود.", "The Empire's only capture ring; a second capture frees the first prisoner."],
    "Carbonite": ["کربنیت (انجماد)", "حلقهٔ «Han Solo in Carbonite»؛ رهبر همچنان اسیر حساب می‌شود.", "The carbonite ring; the leader still counts as captured."],
    "Cato Neimoidia": ["کاتو نیموئیدیا (نام منظومه)", "یکی از منظومه‌های صفحه که در مثال حرکت دفترچه آمده.", "A system on the board, used in the rulebook's movement example."],
    "Combat actions": ["کنش‌های نبرد", "پس از پرتاب تاس: کشیدن کارت تاکتیک با خرج کردن Special، یا بازی کردن کارت تاکتیک.", "After rolling: draw a tactic card by spending a special, or play a tactic card."],
    "Combat round": ["دور نبرد", "یک چرخهٔ نبرد: Space battle، Ground battle، Retreat و بررسی دور بعد.", "Space battle, ground battle, retreat, then check for another round."],
    "Command Phase": ["فاز فرمان", "فاز دوم: بازیکنان به نوبت مأموریت آشکار می‌کنند، منظومه فعال می‌کنند یا پاس می‌دهند؛ اول شورشیان.", "Phase 2: alternate turns revealing missions or activating systems, Rebels first."],
    "Construct Death Star": ["ساخت ستارهٔ مرگ", "کارت Project امپراتوری که یک Death Star Under Construction می‌گذارد و یک Death Star روی خانهٔ ۳ صف ساخت.", "Imperial project placing a Death Star Under Construction and a Death Star on queue space 3."],
    "Corellia": ["کورلیا (نام منظومه)", "در چیدمان بازی اول وفادار به امپراتوری است.", "A system; Imperial-loyal in the first-game setup."],
    "Corellian Corvette": ["کوروت کورلیایی", "Capital ship شورشی: ۱ مشکی، ۱ قرمز، Health ۲ قرمز، ظرفیت حمل ۲.", "Rebel capital ship: 1 black, 1 red; 2 red health; transport 2."],
    "Coruscant": ["کوروسانت (پایتخت امپراتوری)", "همیشه وفادار به امپراتوری است و Probe card ندارد.", "Always Imperial; has no probe card."],
    "Crippling Blow": ["ضربهٔ فلج‌کننده", "نمونه کارت هدف Combat در دفترچه: پس از نابودی دست‌کم ۳ Health یگان زمینی امپراتوری در نبردی که شما شروع کرده‌اید.", "Example combat objective from the rulebook."],
    "Current player": ["بازیکن نوبت‌دار", "بازیکنی که نوبت اوست؛ در نبرد و تصمیم‌های هم‌زمان اول عمل می‌کند.", "The player whose turn it is; acts first in combat and simultaneous choices."],
    "Damage marker": ["نشانگر آسیب", "برای ثبت آسیبِ غیرکشنده در طول یک نبرد؛ در پایان نبرد برداشته می‌شود.", "Tracks non-lethal damage during a combat; removed at its end."],
    "Darth Vader": ["دارث ویدر", "رهبر امپراتوری.", "Imperial leader."],
    "Death Star": ["ستارهٔ مرگ", "ایستگاه فضایی امپراتوری با ۴ تاس قرمز؛ آسیب نمی‌بیند و با Superlaser Online منظومه نابود می‌کند.", "Imperial space station with 4 red dice; can't be damaged; destroys systems with Superlaser Online."],
    "Death Star Plans": ["نقشه‌های ستارهٔ مرگ", "کارت هدف شورشی؛ تنها راه نابود کردن Death Star.", "Rebel objective; the only way to destroy a Death Star."],
    "Death Star Under Construction": ["ستارهٔ مرگِ در حال ساخت", "ایستگاه غیرمتحرک با ۴ Health مشکی که با Construct Death Star وارد می‌شود.", "Immobile station with 4 black health, placed by Construct Death Star."],
    "Deploy": ["استقرار", "گذاشتن یگان‌هایی که از Build queue بیرون آمده‌اند روی صفحه؛ حداکثر ۲ در هر منظومه.", "Placing units that slid off the build queue; max 2 per system."],
    "Destroyed system": ["منظومهٔ نابودشده", "منظومه‌ای که Death Star نابود کرده؛ Loyalty و نبرد زمینی ندارد.", "A system destroyed by the Death Star; no loyalty, no ground battles."],
    "Destroyed system marker": ["نشانگر منظومهٔ نابودشده", "روی منظومهٔ نابودشده گذاشته می‌شود.", "Placed on a destroyed system."],
    "Diplomacy": ["دیپلماسی", "مهارتی برای کسب Loyalty در منظومه‌ها یا گرفتن یگان بیشتر.", "Skill for gaining loyalty or more units."],
    "Direct Hit": ["اصابت مستقیم", "روی تاس که به یگانی با هر رنگ Health آسیب می‌زند؛ در مأموریت ۱ موفقیت.", "Die face that damages any unit; 1 success in a mission."],
    "Eliminate": ["حذف کردن", "رهبر حذف‌شده به جعبه برمی‌گردد و تا پایان بازی برنمی‌گردد.", "An eliminated leader returns to the box for the rest of the game."],
    "Emperor Palpatine": ["امپراتور پالپاتین", "رهبر امپراتوری.", "Imperial leader."],
    "Faction sheet": ["برگهٔ جناح", "برگهٔ هر طرف با مشخصات یگان‌ها و Leader Pool؛ پشتش برای بازی تیمی است.", "Each side's sheet with unit stats and leader pool; the back is for team games."],
    "Fighter": ["جنگنده", "ناوی با Health مشکی: TIE Fighter، X-wing و Y-wing.", "A ship with black health: TIE Fighter, X-wing, Y-wing."],
    "Gain": ["کسب کردن (یگان)", "یگانی که gain می‌شود مستقیم از Supply به منظومه می‌آید، بدون Build queue.", "A gained unit goes straight from the supply into the system."],
    "Galactic Empire": ["امپراتوری کهکشانی", "جناح امپراتوری؛ با یافتن و تسخیر پایگاه شورشیان برنده می‌شود.", "The Imperial faction; wins by conquering the Rebel base."],
    "General": ["ژنرال", "در بازی تیمی: رهبران نارنجی، نبرد زمینی، دست مأموریت‌ها و Probe/Objective با اوست.", "Team role: orange leaders, ground battles, the mission hand, probes or objectives."],
    "Ground battle": ["نبرد زمینی", "مرحلهٔ II دور نبرد بین یگان‌های زمینی.", "Step II of a combat round, between ground units."],
    "Ground tactic value": ["ارزش تاکتیکی زمینی (نارنجی)", "تعداد کارت‌های تاکتیک زمینی که در شروع نبرد کشیده می‌شود.", "Ground tactic cards drawn at the start of combat."],
    "Health": ["سلامت / جان", "حداقل آسیب لازم برای نابودی یگان؛ رنگ دایره تعیین می‌کند کدام Hit اثر دارد.", "Damage needed to destroy a unit; the circle's colour decides which hits apply."],
    "Hit": ["اصابت", "روی تاس که فقط به یگانی با Health هم‌رنگ تاس آسیب می‌زند؛ در مأموریت ۱ موفقیت.", "Die face that damages a unit whose health matches the die colour; 1 mission success."],
    "Immobile": ["غیرمتحرک", "یگانی که هرگز حرکت نمی‌کند (Structureها و Death Star Under Construction).", "A unit that never moves."],
    "Imperial loyalty marker": ["نشانگر وفاداری امپراتوری", "نشانگر دورو که پشتش Subjugation marker است.", "Two-sided: its back is the subjugation marker."],
    "Imperial system": ["منظومهٔ امپراتوری", "منظومه‌ای با Imperial loyalty marker یا Subjugation marker.", "A system with an Imperial loyalty or subjugation marker."],
    "Infiltration": ["نفوذ", "مأموریت آغازین شورشی (Intel) که در مثال دفترچه آمده.", "Rebel starting mission used in the rulebook example."],
    "Initiative": ["ترتیب نوبت", "در بازی تیمی، شمارهٔ روی برگهٔ جناح که ترتیب نوبت‌ها در Command Phase را تعیین می‌کند.", "Team game number setting turn order in the Command Phase."],
    "Intel": ["اطلاعات (جاسوسی)", "مهارتی برای کارت‌های هدف (شورشیان) و یافتن پایگاه (امپراتوری).", "Skill: objectives for the Rebels, finding the base for the Empire."],
    "Ion Cannon": ["توپ یونی", "Structure شورشی: در هر Space battle حریف ۲ تاس قرمز کمتر می‌اندازد.", "Rebel structure: the opponent rolls 2 fewer red dice in each space battle."],
    "Jan Dodonna": ["جان دودونا", "رهبر شورشی.", "Rebel leader."],
    "Leader": ["رهبر", "شخصیت‌های مشهوری که یگان‌ها را حرکت می‌دهند و به مأموریت می‌روند.", "Famous characters who move units and go on missions."],
    "Leader Pool": ["مخزن رهبران", "خانه‌ای روی Faction sheet برای رهبرانِ آمادهٔ استفاده.", "Space on your faction sheet for available leaders."],
    "Learn to Play": ["دفترچهٔ آموزش بازی", "دفترچهٔ آموزشی که اول باید خواند.", "The tutorial booklet."],
    "Location": ["خانهٔ محل پایگاه", "خانه‌ای روی صفحه که Probe card محل پایگاه مخفیانه زیرش قرار می‌گیرد.", "Board space hiding the base's probe card."],
    "Logistics": ["لجستیک (پشتیبانی)", "مهارتی برای جابه‌جایی به پایگاه و از آن (شورشیان) و ساخت ویژه یا سریع (امپراتوری).", "Skill: moving to/from the base, special or faster builds."],
    "Loyalty": ["وفاداری", "اینکه مردم یک منظومه از چه کسی حمایت می‌کنند؛ اجازهٔ ساخت و استقرار می‌دهد.", "Whom a system supports; lets that side build and deploy there."],
    "Loyalty marker": ["نشانگر وفاداری", "نشانگری که وفاداری منظومه را نشان می‌دهد.", "Marker showing a system's loyalty."],
    "Luke Skywalker": ["لوک اسکای‌واکر", "رهبر شورشی.", "Rebel leader."],
    "Luke Skywalker (Jedi)": ["لوک اسکای‌واکر (جدای)", "نسخهٔ جدای لوک؛ برای همهٔ کارت‌ها همان Luke Skywalker است.", "Counts as Luke Skywalker for all cards."],
    "Mission": ["مأموریت", "کارت‌هایی که رهبران برای انجامشان اختصاص داده می‌شوند.", "Cards that leaders are assigned to."],
    "Mission card": ["کارت مأموریت", "کارتی با نیاز مهارتی و متن Attempt یا Resolve.", "A card with a skill requirement and an attempt or resolve ability."],
    "Mission deck": ["دستهٔ مأموریت", "کارت‌های مأموریت بُرخوردهٔ هر بازیکن؛ هر دور ۲ کارت از آن کشیده می‌شود.", "Each player's shuffled mission cards; draw 2 each round."],
    "Mon Calamari Cruiser": ["رزمناو مون‌کالاماری", "Capital ship شورشی: ۱ مشکی، ۲ قرمز، Health ۴ قرمز، ظرفیت حمل ۴.", "Rebel capital ship: 1 black, 2 red; 4 red health; transport 4."],
    "Neutral": ["بی‌طرف", "منظومه‌ای بدون هیچ Loyalty marker یا Subjugation marker.", "A system with no loyalty or subjugation marker."],
    "Objective card": ["کارت هدف", "منبع اصلی Reputation شورشیان؛ وقتی شرطش برآورده شود بازی می‌شود.", "The Rebels' main source of reputation."],
    "Objective deck": ["دستهٔ کارت‌های هدف", "دسته‌ای که مرحلهٔ I روی II و II روی III چیده می‌شود.", "Stacked stage I over II over III."],
    "One in a Million": ["یک در میلیون", "کارت کنش شورشی که می‌تواند برای Death Star Plans یک Direct Hit خودکار بدهد.", "Rebel action card; can give an automatic direct hit for Death Star Plans."],
    "Oppose": ["مقابله کردن", "فرستادن یک رهبر از Leader Pool به منظومه‌ای که حریف در آن مأموریت را Attempt می‌کند.", "Sending a leader to the system where the opponent attempts a mission."],
    "Pass": ["پاس دادن", "در Command Phase، کنار کشیدن از نوبت‌های باقی‌مانده؛ هنوز می‌توانید مقابله کنید و به نبرد رهبر اضافه کنید.", "Stop taking turns this Command Phase; you can still oppose and add leaders to combat."],
    "Populous system": ["منظومهٔ پرجمعیت", "منظومه‌ای با خانهٔ وفاداری و Resource icon.", "Has a loyalty space and resource icons."],
    "Princess Leia": ["پرنسس لیا", "رهبر شورشی.", "Rebel leader."],
    "Probe card": ["کارت کاوشگر", "برای هر منظومه (جز Coruscant) یکی؛ هر کارت در دست امپراتوری منظومه‌ای است که پایگاه آنجا نیست.", "One per system except Coruscant; each in the Empire's hand is a place the base isn't."],
    "Probe deck": ["دستهٔ کارت‌های کاوشگر", "دستهٔ Probe cardها روی صفحه.", "The deck of probe cards on the board."],
    "Probe droid": ["ربات کاوشگر", "در مرحلهٔ ۳ Refresh Phase امپراتوری ۲ Probe card می‌کشد (Launch Probe Droids).", "Refresh step 3: the Empire draws 2 probe cards."],
    "Project": ["پروژه", "کارت‌های مأموریت ویژهٔ امپراتوری (ستارهٔ سفید) که با Research and Development کشیده می‌شوند.", "Imperial mission cards (white star) drawn with Research and Development."],
    "Rapid Mobilization": ["بسیج سریع", "مأموریت شورشی برای ایجاد پایگاه جدید در پایان Command Phase.", "Rebel mission that moves the base at the end of the Command Phase."],
    "Rebel Alliance": ["اتحاد شورشیان", "جناح شورشی؛ وقتی Reputation marker به Time marker برسد برنده می‌شود.", "The Rebel faction; wins when reputation meets time."],
    "Rebel Base space": ["خانهٔ پایگاه شورشیان (روی صفحه)", "خانه‌ای روی صفحه که یگان‌های پایگاه آنجا می‌ایستند؛ منظومه نیست.", "The board space where units at the base stand; not a system."],
    "Rebel base": ["پایگاه شورشیان", "منظومهٔ مخفی‌ای که Probe cardش زیر خانهٔ Location است.", "The hidden system whose probe card is under the Location space."],
    "Rebel loyalty marker": ["نشانگر وفاداری شورشیان", "نشانگری که منظومهٔ وفادار به شورشیان را نشان می‌دهد.", "Marks a system loyal to the Rebels."],
    "Rebel system": ["منظومهٔ شورشی", "منظومه‌ای با Rebel loyalty marker و بدون Subjugation marker.", "A system with a Rebel loyalty marker and no subjugation marker."],
    "Rebel Transport": ["ترابری شورشیان", "ناو بدون حمله با Health ۲ قرمز و ظرفیت حمل ۴؛ اگر تنها ناو شورشی بماند باید Retreat کند.", "No attack, 2 red health, transport 4; must retreat if it is the only Rebel ship type left."],
    "Rebel Trooper": ["سرباز شورشی", "یگان زمینی شورشی: ۱ مشکی، Health ۱ مشکی.", "Rebel ground unit: 1 black attack, 1 black health."],
    "Rebellion": ["ریبلیون (شورش)", "نام بازی.", "The name of the game."],
    "Recruit": ["عضوگیری", "گرفتن رهبر جدید از روی Action cardها وقتی Recruit icon روی Time track برسد.", "Gaining a new leader from action cards when a recruit icon is reached."],
    "Recruit icon": ["نماد عضوگیری", "روی رهبر: هنوز در بازی نیست. روی Time track: نوبت عضوگیری است.", "On a leader: not yet in play. On the time track: recruit now."],
    "Refresh Phase": ["فاز تجدید", "فاز سوم: شش مرحلهٔ آماده‌سازی برای دور بعد.", "Phase 3: six cleanup steps."],
    "Region": ["ناحیه", "۸ ناحیهٔ ۴ منظومه‌ای که با خطوط ضخیم نارنجی جدا شده‌اند.", "8 groups of 4 systems separated by thick orange lines."],
    "Remote system": ["منظومهٔ دورافتاده", "منظومه‌ای بدون خانهٔ وفاداری و Resource icon؛ همیشه بی‌طرف.", "No loyalty space or resource icons; always neutral."],
    "Reputation": ["اعتبار / آوازه", "امتیاز شورشیان؛ نشانگرش به سمت Time marker جلو می‌رود.", "The Rebels' score; its marker moves toward the time marker."],
    "Reputation marker": ["نشانگر اعتبار", "از خانهٔ ۱۴ Time track شروع می‌شود.", "Starts on space 14 of the time track."],
    "Rescue": ["نجات دادن", "برداشتن حلقهٔ اسارت و بردن رهبر به Rebel Base space.", "Remove the captured ring and put the leader in the Rebel Base space."],
    "Research and Development": ["تحقیق و توسعه", "مأموریت امپراتوری برای کشیدن کارت‌های Project.", "Imperial mission that draws project cards."],
    "Resolve": ["اجرا کردن", "مأموریتی که «Resolve» دارد قابل مقابله نیست و خودبه‌خود انجام می‌شود.", "A mission that says “resolve” can't be opposed; it simply happens."],
    "Resource icon": ["نماد منبع", "شکل‌های آبی/نارنجی روی منظومه که نوع یگان ساختنی و شمارهٔ Build queue را نشان می‌دهند.", "Blue/orange shapes on a system showing what it builds and on which queue space."],
    "Retreat": ["عقب‌نشینی", "خروج از نبرد به منظومهٔ مجاور در مرحلهٔ III دور نبرد.", "Leaving a combat to an adjacent system at step III."],
    "Rules Reference": ["مرجع قوانین", "دفترچهٔ کامل قوانین؛ بر Learn to Play مقدم است.", "The full rules booklet; overrides Learn to Play."],
    "Ryloth": ["رایلوت (نام منظومه)", "منظومهٔ مثال ساخت در دفترچه.", "The system in the rulebook's building example."],
    "Sabotage": ["خرابکاری", "مأموریت شورشی که Sabotage marker می‌گذارد.", "Rebel mission that places a sabotage marker."],
    "Sabotage marker": ["نشانگر خرابکاری", "ساخت و استقرار در آن منظومه را برای هر دو طرف متوقف می‌کند.", "Stops building and deploying in that system for both sides."],
    "Shield Generator": ["مولد سپر", "Structure شورشی: در شروع هر Ground battle یک کارت تاکتیک زمینی بکشید.", "Rebel structure: draw 1 ground tactic card at the start of each ground battle step."],
    "Space battle": ["نبرد فضایی", "مرحلهٔ I دور نبرد بین ناوها.", "Step I of a combat round, between ships."],
    "Space station": ["ایستگاه فضایی", "Death Star و Death Star Under Construction؛ نه Fighter هستند نه Capital ship.", "Death Star and Death Star Under Construction; neither fighter nor capital ship."],
    "Space tactic value": ["ارزش تاکتیکی فضایی (آبی)", "تعداد کارت‌های تاکتیک فضایی که در شروع نبرد کشیده می‌شود.", "Space tactic cards drawn at the start of combat."],
    "Spec Ops": ["عملیات ویژه", "مهارتی برای نابودی یگان‌ها (شورشیان) و اسیر کردن رهبران (امپراتوری).", "Skill: destroying units (Rebels), capturing leaders (Empire)."],
    "Special": ["ویژه", "روی تاس: در نبرد برای کشیدن یا بازی کردن کارت تاکتیک خرج می‌شود؛ در مأموریت ۲ موفقیت.", "Die face: spent for tactic cards in combat; 2 successes in a mission."],
    "Star Destroyer": ["ناوشکن ستاره‌ای", "Capital ship امپراتوری: ۱ مشکی، ۲ قرمز، Health ۴ قرمز، ظرفیت حمل ۶.", "Imperial capital ship: 1 black, 2 red; 4 red health; transport 6."],
    "Star Wars: Rebellion": ["جنگ ستارگان: شورش", "نام کامل بازی.", "The full name of the game."],
    "Start of Combat": ["شروع نبرد", "زمان‌بندی کارت کنش: درست پس از مرحلهٔ ۱ نبرد (Add Leader).", "Action card timing: right after combat step 1."],
    "Start of Refresh Phase": ["شروع فاز تجدید", "زمان‌بندی کارت هدف: فقط درست پیش از مرحلهٔ ۱ Refresh Phase.", "Objective timing: only right before Refresh step 1."],
    "Starting action card": ["کارت کنش آغازین", "کارت‌های کنش بدون Recruit icon؛ در قوانین پیشرفته هر بازیکن ۲ تا تصادفی می‌گیرد.", "Action cards without a recruit icon; 2 random each in advanced setup."],
    "Starting mission": ["مأموریت آغازین", "۴ مأموریت هر طرف با فلش خمیده؛ پس از استفاده به دست برمی‌گردند و هرگز دور ریخته نمی‌شوند.", "Each side's 4 missions with a curved arrow; they return to hand and are never discarded."],
    "Stormtrooper": ["استورم‌تروپر (سرباز امپراتوری)", "یگان زمینی امپراتوری: ۱ مشکی، Health ۱ مشکی.", "Imperial ground unit: 1 black attack, 1 black health."],
    "Structure": ["سازه", "یگان زمینی غیرمتحرک شورشی بدون تاس: Shield Generator و Ion Cannon.", "Immobile Rebel ground unit that rolls no dice."],
    "Subjugation": ["انقیاد / اشغال", "وقتی یگان زمینی امپراتوری در منظومه‌ای بدون وفاداری امپراتوری باشد؛ امپراتوری با چپ‌ترین نماد منبع آن می‌سازد.", "Imperial ground units in a system without Imperial loyalty; the Empire builds from its left-most icon."],
    "Subjugation marker": ["نشانگر انقیاد", "پشت Imperial loyalty marker؛ روی منظومهٔ اشغال‌شده گذاشته می‌شود.", "The back of the Imperial loyalty marker."],
    "Sullust": ["سولوست (نام منظومه)", "منظومه‌ای در چیدمان بازی اول.", "A system in the first-game setup."],
    "Super Star Destroyer": ["ابرناوشکن ستاره‌ای", "۲ مشکی، ۳ قرمز، Health ۶ قرمز، ظرفیت حمل ۸؛ فقط با کارت وارد بازی می‌شود.", "2 black, 3 red; 6 red health; transport 8; arrives only via cards."],
    "Superlaser Online": ["ابرلیزر فعال", "کارت Project امپراتوری که با Death Star یک منظومه را نابود می‌کند.", "Imperial project that lets the Death Star destroy a system."],
    "Supply": ["ذخیره", "مینیاتورها و نشانگرهای استفاده‌نشده کنار صفحه.", "Unused miniatures and markers beside the board."],
    "System": ["منظومه", "هر یک از ۳۲ مکان نقشه: تصویر سیاره، فضای اطراف و مرزهایش.", "One of the 32 map locations."],
    "TIE Fighter": ["جنگندهٔ تای", "Fighter امپراتوری: ۱ مشکی، Health ۱ مشکی؛ برای حرکت به ناو حامل نیاز دارد.", "Imperial fighter: 1 black, 1 black health; needs transport."],
    "Tactic card": ["کارت تاکتیک", "کارت‌های فضایی و زمینی که در نبرد کشیده و بازی می‌شوند.", "Space and ground cards drawn and played in combat."],
    "Tactic value": ["ارزش تاکتیکی", "اعداد آبی (فضا) و نارنجی (زمین) پایین رهبر.", "The blue (space) and orange (ground) numbers on a leader."],
    "Theater": ["جبهه (صحنهٔ نبرد)", "فضا (ناوها) یا زمین (یگان‌های زمینی)؛ یگان‌ها فقط در جبههٔ خود می‌جنگند.", "Space or ground; units only fight in their own theater."],
    "Time marker": ["نشانگر زمان", "از خانهٔ ۱ شروع می‌شود و هر دور یک خانه جلو می‌رود.", "Starts on 1 and advances one space per round."],
    "Time track": ["مسیر زمان", "مسیر ۱ تا ۱۶ روی صفحه با نمادهای Recruit و Build.", "The 1–16 track with recruit and build icons."],
    "Transport capacity": ["ظرفیت حمل", "تعداد یگان زمینی یا TIE که یک ناو می‌تواند با خود ببرد.", "How many ground units or TIEs a ship can carry."],
    "Transport restriction": ["محدودیت حمل", "یگان‌هایی که فقط همراه ناو حامل از همان منظومه حرکت می‌کنند.", "Units that can only move with a carrier from the same system."],
    "Unit": ["یگان", "هر مینیاتور پلاستیکی: ناو یا یگان زمینی.", "Any plastic miniature: a ship or a ground unit."],
    "Win a battle": ["بردن نبرد", "وقتی حریف در آن جبههٔ منظومه هیچ یگانی نداشته باشد.", "Your opponent has no units of that theater left in the system."],
    "X-wing": ["ایکس‌وینگ", "Fighter شورشی: ۱ مشکی، Health ۱ مشکی.", "Rebel fighter: 1 black, 1 black health."],
    "Y-wing": ["وای‌وینگ", "Fighter شورشی: ۱ قرمز، Health ۱ مشکی.", "Rebel fighter: 1 red, 1 black health."],
    "Yavin": ["یاوین (نام منظومه)", "منظومهٔ مثال نبرد در دفترچه.", "The system in the rulebook's combat example."]
  };

  /* ------------------------------------------------------------------ language */
  var renderers = [];
  function setLang(l) {
    root.setAttribute("data-lang", l);
    root.setAttribute("lang", l === "fa" ? "fa" : "en");
    root.setAttribute("dir", l === "fa" ? "rtl" : "ltr");
    $$("[data-setlang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-setlang") === l)); });
    store.set("swr-lang", l);
    renderers.forEach(function (fn) { fn(); });
    hideTip();
  }
  $$("[data-setlang]").forEach(function (b) { b.addEventListener("click", function () { setLang(b.getAttribute("data-setlang")); }); });

  /* glosses: first use of a term in each chapter gets its Farsi meaning in brackets */
  function addGlosses() {
    var scopes = $$(".rail, .hero, .chapter, footer");
    scopes.forEach(function (scope) {
      var seen = {};
      $$("bdi.t", scope).forEach(function (el) {
        var k = el.getAttribute("data-k"), g = G[k];
        if (!g) return;
        el.setAttribute("title", g[0] + " — " + g[1]);
        if (seen[k] || el.getAttribute("data-g") || el.closest("h1, .brand")) return;
        seen[k] = 1;
        var next = el.nextSibling, txt = next && next.nodeType === 3 ? next.nodeValue : "";
        if (/^\s*\(/.test(txt)) return;
        var sp = document.createElement("span");
        sp.className = "gl"; sp.textContent = "(" + g[0].replace(/ \((.*)\)$/, "، $1") + ")";
        el.setAttribute("data-g", "1");
        el.parentNode.insertBefore(sp, el.nextSibling);
      });
    });
  }

  /* tap-to-explain popover */
  var tip = $("#tipPop");
  function hideTip() { if (tip) tip.hidden = true; }
  document.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("bdi.t") : null;
    if (!el) { if (!e.target.closest || !e.target.closest("#tipPop")) hideTip(); return; }
    var g = G[el.getAttribute("data-k")];
    if (!g) return;
    tip.innerHTML = '<b class="tp-en">' + esc(el.getAttribute("data-k")) + '</b><span class="tp-fa">' + esc(g[0]) + '</span><span class="tp-x">' + esc(lang() === "fa" ? g[1] : g[2]) + "</span>";
    tip.hidden = false;
    var r = el.getBoundingClientRect(), w = tip.offsetWidth, x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    tip.style.left = (x + window.scrollX) + "px";
    tip.style.top = (r.bottom + window.scrollY + 6) + "px";
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hideTip(); });
  window.addEventListener("resize", hideTip);

  /* ------------------------------------------------------------------ nav + scrollspy */
  var rail = $("#rail"), menuBtn = $("#menuBtn");
  if (menuBtn) menuBtn.addEventListener("click", function () {
    var open = rail.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$(".rail a").forEach(function (a) { a.addEventListener("click", function () { rail.classList.remove("open"); if (menuBtn) menuBtn.setAttribute("aria-expanded", "false"); }); });
  if ("IntersectionObserver" in window) {
    var links = {};
    $$(".rail a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && links[en.target.id]) {
          $$(".rail a[aria-current]").forEach(function (x) { x.removeAttribute("aria-current"); });
          links[en.target.id].setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    $$(".chapter").forEach(function (s) { io.observe(s); });
  }

  /* ------------------------------------------------------------------ setup checklist */
  (function () {
    var sec = $("#setup"); if (!sec) return;
    var boxes = $$("#setupList input[type=checkbox]");
    function upd() {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      $("#setupBar").style.width = (n / boxes.length * 100) + "%";
      $("#setupCount").textContent = N(n) + "/" + N(boxes.length);
    }
    var saved = {}; try { saved = JSON.parse(store.get("swr-setup") || "{}") || {}; } catch (e) { saved = {}; }
    boxes.forEach(function (b) {
      b.checked = !!saved[b.id];
      b.addEventListener("change", function () { saved[b.id] = b.checked; store.set("swr-setup", JSON.stringify(saved)); upd(); });
    });
    $("#setupReset").addEventListener("click", function () { boxes.forEach(function (b) { b.checked = false; }); saved = {}; store.set("swr-setup", "{}"); upd(); });
    function mode(m) {
      sec.setAttribute("data-mode", m);
      $$("[data-setupmode]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-setupmode") === m)); });
      store.set("swr-setupmode", m);
    }
    $$("[data-setupmode]").forEach(function (b) { b.addEventListener("click", function () { mode(b.getAttribute("data-setupmode")); }); });
    mode(store.get("swr-setupmode") === "adv" ? "adv" : "first");
    renderers.push(upd); upd();
  })();

  /* ------------------------------------------------------------------ units data */
  var U = [
    { f: "emp", n: "TIE Fighter", th: "space", c: "fighter", b: 1, r: 0, hp: 1, hc: "b", cap: 0, res: "tri", tr: 1, ct: 24 },
    { f: "emp", n: "Assault Carrier", th: "space", c: "capital", b: 1, r: 1, hp: 2, hc: "r", cap: 4, res: "circ", ct: 8 },
    { f: "emp", n: "Star Destroyer", th: "space", c: "capital", b: 1, r: 2, hp: 4, hc: "r", cap: 6, res: "sq", ct: 8 },
    { f: "emp", n: "Super Star Destroyer", th: "space", c: "capital", b: 2, r: 3, hp: 6, hc: "r", cap: 8, res: "spec", ct: 2, nb: 1 },
    { f: "emp", n: "Death Star", th: "space", c: "station", b: 0, r: 4, hp: 0, hc: "", cap: 8, res: "spec", ct: 2, nb: 1,
      note: ["Can never be damaged. While it is in a combat, no Imperial unit may retreat. Destroyed only by Death Star Plans.", "هرگز آسیب نمی‌بیند. وقتی در نبرد است هیچ یگان امپراتوری Retreat نمی‌کند. فقط با Death Star Plans نابود می‌شود."] },
    { f: "emp", n: "Death Star Under Construction", th: "space", c: "station", b: 0, r: 0, hp: 4, hc: "b", cap: 0, res: "spec", im: 1, ct: 1, nb: 1,
      note: ["Rolls no dice. Destroyed if it is the Empire's last ship facing Rebel ships; the Death Star on the queue is destroyed with it.", "تاس نمی‌اندازد. اگر آخرین ناو امپراتوری در برابر ناوهای شورشی باشد نابود می‌شود و Death Star روی صف هم با آن نابود می‌شود."] },
    { f: "emp", n: "Stormtrooper", th: "ground", c: "ground", b: 1, r: 0, hp: 1, hc: "b", cap: 0, res: "tri", tr: 1, ct: 30 },
    { f: "emp", n: "AT-ST", th: "ground", c: "ground", b: 1, r: 1, hp: 2, hc: "r", cap: 0, res: "circ", tr: 1, ct: 10 },
    { f: "emp", n: "AT-AT", th: "ground", c: "ground", b: 1, r: 2, hp: 3, hc: "r", cap: 0, res: "sq", tr: 1, ct: 4 },
    { f: "reb", n: "X-wing", th: "space", c: "fighter", b: 1, r: 0, hp: 1, hc: "b", cap: 0, res: "tri", ct: 8 },
    { f: "reb", n: "Y-wing", th: "space", c: "fighter", b: 0, r: 1, hp: 1, hc: "b", cap: 0, res: "tri", ct: 12 },
    { f: "reb", n: "Rebel Transport", th: "space", c: "capital", b: 0, r: 0, hp: 2, hc: "r", cap: 4, res: "tri", ct: 4,
      note: ["No attack. If Rebel Transports are the only Rebel ships left at the retreat step, they must retreat or are destroyed.", "حمله ندارد. اگر در مرحلهٔ Retreat تنها ناوهای شورشیِ باقی‌مانده Rebel Transport باشند، باید عقب‌نشینی کنند وگرنه نابود می‌شوند."] },
    { f: "reb", n: "Corellian Corvette", th: "space", c: "capital", b: 1, r: 1, hp: 2, hc: "r", cap: 2, res: "circ", ct: 4 },
    { f: "reb", n: "Mon Calamari Cruiser", th: "space", c: "capital", b: 1, r: 2, hp: 4, hc: "r", cap: 4, res: "sq", ct: 3 },
    { f: "reb", n: "Rebel Trooper", th: "ground", c: "ground", b: 1, r: 0, hp: 1, hc: "b", cap: 0, res: "tri", tr: 1, ct: 21 },
    { f: "reb", n: "Airspeeder", th: "ground", c: "ground", b: 1, r: 1, hp: 2, hc: "r", cap: 0, res: "circ", tr: 1, ct: 6 },
    { f: "reb", n: "Shield Generator", th: "ground", c: "structure", b: 0, r: 0, hp: 3, hc: "r", cap: 0, res: "sq", im: 1, ct: 3,
      note: ["At the start of each ground battle step, draw 1 ground tactic card.", "در شروع هر مرحلهٔ Ground battle، ۱ کارت تاکتیک زمینی بکشید."] },
    { f: "reb", n: "Ion Cannon", th: "ground", c: "structure", b: 0, r: 0, hp: 3, hc: "r", cap: 0, res: "sq", im: 1, ct: 3,
      note: ["During each space battle step, your opponent rolls 2 fewer red dice.", "در هر مرحلهٔ Space battle، حریف شما ۲ تاس قرمز کمتر می‌اندازد."] }
  ];
  var CLS = { fighter: ["Fighter", "Fighter (جنگنده)"], capital: ["Capital ship", "Capital ship (ناو سنگین)"], station: ["Space station", "Space station (ایستگاه فضایی)"], ground: ["Ground unit", "Ground unit (یگان زمینی)"], structure: ["Structure", "Structure (سازه)"] };
  function resIcon(u) {
    var col = u.res === "spec" ? "#3E9C93" : (u.th === "space" ? "var(--space)" : "var(--ground)");
    var id = u.res === "spec" ? "r-spec" : "r-" + u.res;
    return '<svg class="res" style="color:' + col + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
  }
  function statChips(u) {
    var sq = function (v, c) { return v ? '<span class="sq ' + c + '">' + v + "</span>" : '<span class="sq none">–</span>'; };
    var hp = u.hp ? '<span class="hp ' + u.hc + '">' + u.hp + "</span>" : '<span class="hp none">–</span>';
    var cap = u.cap ? '<span class="cap" title="transport">' + u.cap + "</span>" : "";
    return '<span class="stats">' + resIcon(u) + sq(u.b, "b") + sq(u.r, "r") + hp + cap + "</span>";
  }

  /* units grid */
  (function () {
    var grid = $("#unitGrid"); if (!grid) return;
    var ff = "all", tf = "all";
    function render() {
      grid.innerHTML = U.filter(function (u) { return (ff === "all" || u.f === ff) && (tf === "all" || u.th === tf); }).map(function (u) {
        var props = [];
        props.push(L(u.th === "space" ? "Space" : "Ground", u.th === "space" ? "Space (فضا)" : "Ground (زمین)"));
        props.push(L(CLS[u.c][0], CLS[u.c][1]));
        if (u.tr) props.push(L("Needs transport", "Transport restriction (نیازمند حمل)"));
        if (u.im) props.push(L("Immobile", "Immobile (غیرمتحرک)"));
        if (u.nb) props.push(L("Card only", "فقط با کارت"));
        props.push(L("×" + u.ct + " in box", N(u.ct) + " عدد در جعبه"));
        var g = G[u.n];
        return '<div class="unit"><div class="unit-top"><div class="unit-name">' + esc(u.n) +
          (lang() === "fa" && g ? "<small>" + esc(g[0]) + "</small>" : "") +
          '</div><span class="tag ' + u.f + '">' + L(u.f === "emp" ? "Empire" : "Rebel", u.f === "emp" ? "امپراتوری" : "شورشی") + "</span></div>" +
          statChips(u) + '<div class="props">' + props.map(function (p) { return "<span>" + esc(p) + "</span>"; }).join("") + "</div>" +
          (u.note ? '<p class="ability">' + esc(L(u.note[0], u.note[1])) + "</p>" : "") + "</div>";
      }).join("");
    }
    $$("[data-uf]").forEach(function (b) { b.addEventListener("click", function () { ff = b.getAttribute("data-uf"); $$("[data-uf]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); render(); }); });
    $$("[data-ut]").forEach(function (b) { b.addEventListener("click", function () { tf = b.getAttribute("data-ut"); $$("[data-ut]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); render(); }); });
    renderers.push(render); render();
  })();

  /* ------------------------------------------------------------------ transport check */
  (function () {
    var box = $("#transportTool"); if (!box) return;
    var fac = "emp", need = 0, ships = {};
    function carriers() { return U.filter(function (u) { return u.f === fac && u.th === "space" && u.cap > 0 && !u.im; }); }
    function render() {
      $("#tShips").innerHTML = carriers().map(function (u) {
        var v = ships[u.n] || 0;
        return '<div class="face-row"><span class="fl">' + esc(u.n) + ' <span class="cap">' + u.cap + '</span></span><span class="counter"><button type="button" data-ts="' + esc(u.n) + '" data-d="-1" aria-label="minus">−</button><output>' + N(v) + '</output><button type="button" data-ts="' + esc(u.n) + '" data-d="1" aria-label="plus">+</button></span></div>';
      }).join("");
      $("#tNeed").textContent = N(need);
      var cap = carriers().reduce(function (s, u) { return s + (ships[u.n] || 0) * u.cap; }, 0);
      var ok = need <= cap;
      $("#tOut").innerHTML = '<div class="verdict ' + (ok ? "ok" : "bad") + '">' + (ok ? L("Fits", "جا می‌شود") : L("Too many", "ظرفیت کافی نیست")) + "</div>" +
        "<p>" + L("Capacity " + cap + ", needed " + need + ".", "ظرفیت " + N(cap) + "، نیاز " + N(need) + ".") + " " +
        (ok ? L("All of them can move with these ships.", "همه می‌توانند با این ناوها حرکت کنند.") : L("Leave " + (need - cap) + " behind, or bring more carriers from the same system.", N(need - cap) + " یگان را جا بگذارید یا ناو حامل بیشتری از همان منظومه بیاورید.")) +
        (fac === "emp" ? " " + L("TIE Fighters count as needing transport.", "TIE Fighterها هم به حمل نیاز دارند.") : "") + "</p>";
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-tf")) { fac = b.getAttribute("data-tf"); ships = {}; $$("[data-tf]", box).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }
      else if (b.hasAttribute("data-ts")) { var k = b.getAttribute("data-ts"); ships[k] = Math.max(0, Math.min(9, (ships[k] || 0) + +b.getAttribute("data-d"))); }
      else if (b.getAttribute("data-tc") === "need") { need = Math.max(0, Math.min(40, need + +b.getAttribute("data-d"))); }
      else return;
      render();
    });
    ships = { "Star Destroyer": 1 }; need = 1;
    renderers.push(render); render();
  })();

  /* ------------------------------------------------------------------ mission resolver */
  (function () {
    var box = $("#missionTool"); if (!box) return;
    var init = function () { return { type: "attempt", opp: "yes", a: { icons: 2, hit: 0, dir: 0, spe: 1 }, d: { icons: 2, hit: 1, dir: 0, spe: 0 } }; };
    var S = init();
    function render() {
      $$("[data-mv]", box).forEach(function (o) { var p = o.getAttribute("data-mv").split("."); o.textContent = N(S[p[0]][p[1]]); });
      $$("[data-mt]", box).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-mt") === S.type)); });
      $$("[data-mo]", box).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-mo") === S.opp)); });
      $("#mSides").style.opacity = (S.type === "resolve" || S.opp === "no") ? ".45" : "1";
      var out = $("#mOut"), por = $("#mPortrait").checked ? 2 : 0;
      if (S.type === "resolve") { out.innerHTML = '<div class="verdict ok">' + L("Resolves", "Resolve: اجرا می‌شود") + "</div>" + "<p>" + L("“Resolve” missions can't be opposed. The ability simply happens; no dice.", "مأموریت‌های Resolve قابل مقابله نیستند. توانایی بدون تاس اجرا می‌شود.") + (por ? " " + L("If the portrait leader resolves it, apply the card's extra effect.", "اگر رهبرِ تصویر آن را اجرا کند، اثر اضافهٔ کارت را اعمال کنید.") : "") + "</p>"; return; }
      if (S.opp === "no") { out.innerHTML = '<div class="verdict ok">' + L("Success", "موفق") + "</div><p>" + L("No opposing leader in the system, so the mission succeeds automatically. No dice are rolled.", "هیچ رهبر مقابلی در منظومه نیست؛ مأموریت خودبه‌خود موفق است و تاسی انداخته نمی‌شود.") + "</p>"; return; }
      var ad = Math.min(10, S.a.icons), dd = Math.min(10, S.d.icons);
      var as = S.a.hit + S.a.dir + 2 * S.a.spe + por, ds = S.d.hit + S.d.dir + 2 * S.d.spe;
      var warn = [];
      if (S.a.hit + S.a.dir + S.a.spe > ad) warn.push(L("The attempting player entered more results than dice (" + ad + ").", "تعداد نتایج تلاش‌کننده از تاس‌هایش (" + N(ad) + ") بیشتر است."));
      if (S.d.hit + S.d.dir + S.d.spe > dd) warn.push(L("The opposing player entered more results than dice (" + dd + ").", "تعداد نتایج مقابل از تاس‌هایش (" + N(dd) + ") بیشتر است."));
      var ok = as > ds;
      out.innerHTML = '<div class="verdict ' + (ok ? "ok" : "bad") + '">' + (ok ? L("Success", "موفق") : L("Failed", "ناموفق")) + "</div>" +
        "<p>" + L("Attempting: " + ad + " dice → " + as + " successes" + (por ? " (incl. +2 portrait)" : "") + ". Opposing: " + dd + " dice → " + ds + " successes.",
          "تلاش‌کننده: " + N(ad) + " تاس ← " + N(as) + " موفقیت" + (por ? " (با ۲+ تصویر)" : "") + ". مقابل: " + N(dd) + " تاس ← " + N(ds) + " موفقیت.") + " " +
        (ok ? L("More successes than the opponent: carry out “If successful”.", "موفقیت بیشتر از حریف: بخش «If successful» را اجرا کنید.") :
          (as === ds ? L("A tie fails: you need more successes than the opponent.", "تساوی یعنی شکست: باید از حریف بیشتر باشد.") : L("Fewer successes: the ability is not performed.", "موفقیت کمتر: توانایی اجرا نمی‌شود."))) +
        (dd === 0 ? " " + L("The opposing leader has no matching icons, so you need at least 1 success.", "رهبر مقابل نماد جور ندارد، پس دست‌کم ۱ موفقیت لازم دارید.") : "") + "</p>" +
        (warn.length ? '<p class="muted">' + warn.join(" ") + "</p>" : "");
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-mt")) S.type = b.getAttribute("data-mt");
      else if (b.hasAttribute("data-mo")) S.opp = b.getAttribute("data-mo");
      else if (b.hasAttribute("data-mc")) { var p = b.getAttribute("data-mc").split("."); S[p[0]][p[1]] = Math.max(0, Math.min(10, S[p[0]][p[1]] + +b.getAttribute("data-d"))); }
      else if (b.id === "mReset") { S = init(); $("#mPortrait").checked = false; }
      else return;
      render();
    });
    $("#mPortrait").addEventListener("change", render);
    renderers.push(render); render();
  })();

  /* ------------------------------------------------------------------ damage explorer */
  (function () {
    var box = $("#dmgTool"); if (!box) return;
    var S = { att: "emp", th: "space", col: "b", face: "hit" };
    var faceName = { hit: ["Hit", "Hit (اصابت)"], dir: ["Direct Hit", "Direct Hit (اصابت مستقیم)"], spe: ["Special", "Special (ویژه)"] };
    function render() {
      $$("[data-dx]", box).forEach(function (b) { b.setAttribute("aria-pressed", String(S[b.getAttribute("data-dx")] === b.getAttribute("data-v"))); });
      var icon = S.face === "hit" ? "i-hit" : S.face === "dir" ? "i-direct" : "i-special";
      var colName = S.col === "b" ? L("black", "مشکی") : L("red", "قرمز");
      var head = '<span class="die ' + S.col + '"><svg aria-hidden="true"><use href="#' + icon + '"/></svg></span><span>';
      if (S.face === "spe") head += L("A special result deals no damage. Spend it to draw a tactic card of this theater, or to pay for a tactic card that shows the special icon.", "نتیجهٔ Special آسیب نمی‌زند. آن را خرج کنید تا یک کارت تاکتیک همین جبهه بکشید، یا هزینهٔ کارتی را بدهید که نماد Special دارد.");
      else if (S.face === "hit") head += L("A " + colName + " Hit can only damage units whose health circle is " + colName + ".", "یک " + faceName.hit[1] + " " + colName + " فقط به یگان‌هایی آسیب می‌زند که دایرهٔ Health آن‌ها " + colName + " است.");
      else head += L("A Direct Hit of either colour can damage any unit that has a health value.", "Direct Hit با هر رنگی به هر یگانی که Health دارد آسیب می‌زند.");
      $("#dHead").innerHTML = head + "</span>";
      var def = S.att === "emp" ? "reb" : "emp";
      $("#dTargets").innerHTML = U.filter(function (u) { return u.f === def && u.th === S.th; }).map(function (u) {
        var yes = S.face !== "spe" && u.hp > 0 && (S.face === "dir" || u.hc === S.col);
        var why = !u.hp ? L("no health", "بدون Health") : "";
        return '<div class="target ' + (yes ? "yes" : "no") + '"><span class="hp ' + (u.hp ? u.hc : "none") + '">' + (u.hp || "–") + "</span><span>" + esc(u.n) + (why ? ' <span class="muted">(' + why + ")</span>" : "") + '</span><span class="mk">' + (yes ? "✓" : "✗") + "</span></div>";
      }).join("");
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-dx]"); if (!b) return;
      S[b.getAttribute("data-dx")] = b.getAttribute("data-v"); render();
    });
    renderers.push(render); render();
  })();

  /* ------------------------------------------------------------------ combat walkthrough */
  (function () {
    var box = $("#walk"); if (!box) return;
    var D = function (c, f, used) { return { c: c, f: f, u: !!used }; };
    var steps = [
      { e: [[0, ""], [0, ""]], r: [[0, ""], [0, ""]], dice: [],
        t: ["The Empire activates Yavin with Darth Vader and moves in 1 TIE Fighter and 1 Star Destroyer. The Rebels have an X-wing and a Y-wing there, so a combat starts.", "امپراتوری Yavin را با Darth Vader فعال می‌کند و ۱ TIE Fighter و ۱ Star Destroyer وارد می‌کند. شورشیان آنجا یک X-wing و یک Y-wing دارند، پس نبرد شروع می‌شود."] },
      { e: [[0, ""], [0, ""]], r: [[0, ""], [0, ""]], dice: [],
        t: ["Step 1, Add leader: the Rebels add Jan Dodonna from their pool. Step 2: both leaders have space tactic value 2, so each side draws 2 space tactic cards. Nobody has ground units, so no ground cards.", "مرحلهٔ ۱، افزودن رهبر: شورشیان Jan Dodonna را از Leader Pool اضافه می‌کنند. مرحلهٔ ۲: ارزش تاکتیکی فضایی هر دو رهبر ۲ است، پس هر طرف ۲ کارت تاکتیک فضایی می‌کشد. هیچ‌کس یگان زمینی ندارد، پس کارت زمینی نه."] },
      { e: [[0, ""], [0, ""]], r: [[0, ""], [0, ""]], dice: [D("b", "hit"), D("b", "blank"), D("r", "spe"), D("r", "hit")],
        t: ["Space battle, the Empire attacks first (current player). TIE (1 black) + Star Destroyer (1 black, 2 red) = 2 black and 2 red dice.", "Space battle؛ اول امپراتوری (Current player) حمله می‌کند. TIE (۱ مشکی) + Star Destroyer (۱ مشکی، ۲ قرمز) = ۲ تاس مشکی و ۲ تاس قرمز."] },
      { e: [[0, ""], [0, ""]], r: [[1, ""], [1, ""]], dice: [D("b", "hit"), D("b", "blank"), D("r", "spe", 1), D("r", "hit"), { card: "Onslaught" }],
        t: ["Combat action: the Empire spends the red Special to play the tactic card “Onslaught” (it has the special icon): deal 1 damage to up to 2 different ships. One damage goes on the X-wing and one on the Y-wing.", "Combat action: امپراتوری Special قرمز را خرج می‌کند تا کارت تاکتیک «Onslaught» را بازی کند (نماد Special دارد): ۱ آسیب به حداکثر ۲ ناو متفاوت. یک آسیب به X-wing و یکی به Y-wing."] },
      { e: [[0, ""], [0, ""]], r: [[1, ""], [2, ""]], dice: [D("b", "hit", 1), D("b", "blank"), D("r", "spe", 1), D("r", "hit"), { card: "Onslaught" }],
        t: ["Assign damage: the black Hit goes on the Y-wing (black health). The red Hit can't be assigned: both Rebel ships are fighters with black health.", "تخصیص آسیب: Hit مشکی به Y-wing (Health مشکی) می‌رسد. Hit قرمز قابل تخصیص نیست: هر دو ناو شورشی Fighter با Health مشکی‌اند."] },
      { e: [[0, ""], [0, ""]], r: [[1, "blk"], [2, "doom"]], dice: [D("b", "hit", 1), D("b", "blank"), D("r", "spe", 1), D("r", "hit"), { card: "Defensive Formation" }],
        t: ["Block: the Rebels play “Defensive Formation” and block the 1 damage on the X-wing. The Y-wing has lethal damage: it goes on the faction sheet and will be destroyed at the end of this step, but it still attacks this round.", "Block: شورشیان «Defensive Formation» را بازی می‌کنند و ۱ آسیبِ X-wing را دفع می‌کنند. آسیب Y-wing کشنده است: روی Faction sheet می‌رود و در پایان همین مرحله نابود می‌شود، اما در این دور هنوز حمله می‌کند."] },
      { e: [[0, ""], [0, ""]], r: [[0, ""], [2, "doom"]], dice: [D("b", "dir"), D("r", "blank")],
        t: ["Now the Rebels attack with their ships: X-wing (1 black) + Y-wing (1 red). They roll a black Direct Hit and a red blank and take no combat actions.", "حالا شورشیان با ناوهایشان حمله می‌کنند: X-wing (۱ مشکی) + Y-wing (۱ قرمز). یک Direct Hit مشکی و یک خالی قرمز می‌آورند و Combat action انجام نمی‌دهند."] },
      { e: [[1, "doom"], [0, ""]], r: [[0, ""], [2, "doom"]], dice: [D("b", "dir", 1), D("r", "blank")],
        t: ["The black Direct Hit goes on the TIE Fighter. The Empire doesn't block, so the TIE has lethal damage.", "Direct Hit مشکی به TIE Fighter می‌رسد. امپراتوری دفع نمی‌کند، پس آسیب TIE کشنده است."] },
      { e: [[1, "dead"], [0, ""]], r: [[0, ""], [2, "dead"]], dice: [],
        t: ["End of the space battle step: the Y-wing and the TIE Fighter are destroyed and go back to the supply. There are no ground units, so on to the retreat step. If nobody retreats, the Star Destroyer and the X-wing fight another round.", "پایان مرحلهٔ Space battle: Y-wing و TIE Fighter نابود می‌شوند و به Supply برمی‌گردند. یگان زمینی نیست، پس سراغ مرحلهٔ Retreat. اگر کسی عقب ننشیند، Star Destroyer و X-wing یک دور دیگر می‌جنگند."] }
    ];
    var EMP = [{ n: "TIE Fighter", hp: 1, hc: "b" }, { n: "Star Destroyer", hp: 4, hc: "r" }];
    var REB = [{ n: "X-wing", hp: 1, hc: "b" }, { n: "Y-wing", hp: 1, hc: "b" }];
    var i = 0;
    function fleet(list, st) {
      return list.map(function (u, k) {
        var d = st[k][0], s = st[k][1];
        var cls = s === "dead" ? "dead" : s === "doom" ? "doomed" : "";
        var marks = ""; for (var j = 0; j < d; j++) marks += "<i></i>";
        if (s === "blk") marks = '<i class="blk" title="blocked"></i>';
        return '<div class="ship ' + cls + '"><span class="hp ' + u.hc + '">' + u.hp + '</span><span class="nm">' + u.n + '</span><span class="dmg">' + marks + "</span></div>";
      }).join("");
    }
    function render() {
      var s = steps[i];
      $("#wtEmp").innerHTML = fleet(EMP, s.e);
      $("#wtReb").innerHTML = fleet(REB, s.r);
      $("#wtDice").innerHTML = s.dice.length ? s.dice.map(function (d) {
        if (d.card) return '<span class="tag both" style="font-size:.72rem">' + esc(d.card) + "</span>";
        var ic = { hit: "i-hit", dir: "i-direct", spe: "i-special", blank: "i-blank" }[d.f];
        return '<span class="die sm ' + d.c + (d.u ? " used" : "") + '"><svg aria-hidden="true"><use href="#' + ic + '"/></svg></span>';
      }).join("") : '<span class="muted small">—</span>';
      $("#wtNum").textContent = L("STEP " + (i + 1) + " / " + steps.length, "مرحلهٔ " + N(i + 1) + " از " + N(steps.length));
      $("#wtTxt").textContent = L(s.t[0], s.t[1]);
      $("#wtPrev").disabled = i === 0; $("#wtNext").disabled = i === steps.length - 1;
      $("#wtPips").innerHTML = steps.map(function (_, k) { return "<i" + (k <= i ? ' class="on"' : "") + "></i>"; }).join("");
    }
    $("#wtPrev").addEventListener("click", function () { if (i > 0) { i--; render(); } });
    $("#wtNext").addEventListener("click", function () { if (i < steps.length - 1) { i++; render(); } });
    renderers.push(render); render();
  })();

  /* ------------------------------------------------------------------ loyalty simulator */
  (function () {
    var box = $("#loyTool"); if (!box) return;
    var S, msg = "";
    function reset() { S = { type: "pop", loy: "none", subj: false }; $("#lyImpG").checked = false; $("#lyImpS").checked = false; $("#lyReb").checked = false; $("#lySab").checked = false; msg = ""; }
    function flags() { return { g: $("#lyImpG").checked, s: $("#lyImpS").checked, r: $("#lyReb").checked, sab: $("#lySab").checked }; }
    function auto(notes) {
      var f = flags();
      if (S.type === "cor") { S.loy = "imp"; S.subj = false; return; }
      if (S.type !== "pop") { S.loy = "none"; S.subj = false; return; }
      if (f.g && S.loy !== "imp" && !S.subj) { S.subj = true; notes.push(L("An Imperial ground unit is here without Imperial loyalty: the system is subjugated.", "یک یگان زمینی امپراتوری بدون وفاداری امپراتوری اینجاست: منظومه Subjugated می‌شود.")); }
      if (!f.g && S.subj) { S.subj = false; notes.push(L("No Imperial ground units remain: the subjugation marker is removed.", "هیچ یگان زمینی امپراتوری نمانده: Subjugation marker برداشته می‌شود.")); }
      if (S.loy === "imp" && S.subj) S.subj = false;
    }
    function ev(code) {
      var notes = [];
      if (code === "reset") { reset(); render(); return; }
      if (S.type === "cor") { msg = L("Coruscant is always loyal to the Empire and can never gain or lose loyalty.", "Coruscant همیشه وفادار به امپراتوری است و هرگز Loyalty کسب یا از دست نمی‌دهد."); render(); return; }
      if (S.type === "remote") { msg = L("A remote system has no loyalty space: it is always neutral.", "Remote system خانهٔ وفاداری ندارد و همیشه بی‌طرف است."); render(); return; }
      if (S.type === "dest") { msg = L("Destroyed systems have no loyalty and can't be subjugated.", "Destroyed system وفاداری ندارد و Subjugated نمی‌شود."); render(); return; }
      var reb = code[0] === "r", amt = code === "rg2" || code === "ig2" ? 2 : 1, lose = code === "rl" || code === "il";
      var me = reb ? "reb" : "imp", them = reb ? "imp" : "reb";
      if (lose) {
        if (S.loy === me) { S.loy = "none"; notes.push(L("Loyalty marker removed: the system is now neutral.", "Loyalty marker برداشته شد: منظومه اکنون بی‌طرف است.")); }
        else notes.push(L("Nothing happens: you can only lose loyalty where you have it.", "اتفاقی نمی‌افتد: فقط جایی که وفاداری دارید می‌توانید آن را از دست بدهید."));
      } else if (S.loy === me) {
        notes.push(L("Already loyal to this side: nothing changes.", "از قبل وفادار به همین طرف است: تغییری نمی‌کند."));
      } else if (S.loy === them) {
        S.loy = amt === 2 ? me : "none";
        notes.push(amt === 2 ? L("Gain 2: the opponent's marker is removed and yours is placed.", "کسب ۲: نشانگر حریف برداشته و نشانگر شما گذاشته می‌شود.") : L("Gain 1: the opponent's marker is removed. The system is neutral.", "کسب ۱: نشانگر حریف برداشته می‌شود. منظومه بی‌طرف است."));
      } else {
        S.loy = me;
        if (me === "imp" && S.subj) { S.subj = false; notes.push(L("The subjugation marker is flipped to its Imperial loyalty side.", "Subjugation marker به روی Imperial loyalty برگردانده می‌شود.")); }
        else if (me === "reb" && S.subj) notes.push(L("The Rebel marker is placed beneath the subjugation marker. The Rebels still can't build or deploy here.", "Rebel loyalty marker زیر Subjugation marker گذاشته می‌شود. شورشیان همچنان اینجا نمی‌سازند و مستقر نمی‌کنند."));
        else notes.push(L("A loyalty marker is placed.", "Loyalty marker گذاشته می‌شود."));
      }
      auto(notes); msg = notes.join(" "); render();
    }
    function render() {
      $$("[data-ly]", box).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === S.type)); });
      var f = flags(), planet = $("#lyPlanet"), m1 = $("#lyMk1"), m2 = $("#lyMk2");
      planet.className = "planet" + (S.type === "dest" ? " destroyed" : S.type === "cor" ? " coruscant" : "");
      m1.hidden = S.loy === "none"; m2.hidden = !S.subj;
      m1.className = "mk1 " + (S.loy === "reb" ? "mk-reb" : "mk-imp"); m1.textContent = S.loy === "reb" ? "REBEL" : "IMP";
      m2.className = "mk2 mk-subj"; m2.textContent = "SUBJ";
      var impSys = S.loy === "imp" || S.subj, rebSys = S.loy === "reb" && !S.subj;
      var pill = impSys ? ['st-imp', L("Imperial system", "Imperial system (منظومهٔ امپراتوری)")] : rebSys ? ['st-reb', L("Rebel system", "Rebel system (منظومهٔ شورشی)")] : ['st-neu', L("Neutral", "Neutral (بی‌طرف)")];
      var sub = S.subj ? (S.loy === "reb" ? L("Subjugated · Rebel loyalty underneath", "Subjugated · Rebel loyalty زیر آن") : L("Subjugated · neutral underneath", "Subjugated · زیرش بی‌طرف")) : "";
      if (S.type === "remote") sub = L("Remote: always neutral", "Remote: همیشه بی‌طرف");
      if (S.type === "dest") sub = L("Destroyed: no loyalty, no ground battles", "Destroyed: بدون وفاداری و نبرد زمینی");
      if (S.type === "cor") sub = L("Always Imperial", "همیشه امپراتوری");
      $("#lyStatus").innerHTML = '<span class="status-pill ' + pill[0] + '">' + pill[1] + "</span> " + (sub ? '<span class="muted small">' + sub + "</span>" : "");
      var placeable = S.type === "pop" || S.type === "cor";
      var eB = placeable && impSys && !f.r && !f.sab, eD = eB;
      var rB = placeable && rebSys && !f.g && !f.s && !f.sab, rD = rB;
      var why = function (side) {
        if (!placeable) return S.type === "remote" ? L("remote system", "Remote system") : L("destroyed system", "Destroyed system");
        if (f.sab) return L("sabotage marker", "Sabotage marker");
        if (side === "imp") { if (!impSys) return L("no Imperial loyalty or subjugation", "بدون Imperial loyalty یا Subjugation"); if (f.r) return L("Rebel units here", "یگان شورشی اینجاست"); }
        else { if (!rebSys) return S.subj ? L("system is subjugated", "منظومه Subjugated است") : L("no Rebel loyalty", "بدون Rebel loyalty"); if (f.g || f.s) return L("Imperial units here", "یگان امپراتوری اینجاست"); }
        return "";
      };
      var line = function (ok, en, fa, side, extra) { return '<div class="capline ' + (ok ? "y" : "n") + '"><b>' + (ok ? "✓" : "✗") + "</b><span>" + L(en, fa) + (ok ? (extra ? ' <span class="muted">' + extra + "</span>" : "") : ' <span class="muted">(' + why(side) + ")</span>") + "</span></div>"; };
      var icons = S.loy === "imp" ? L("all resource icons", "همهٔ Resource iconها") : L("left-most icon only", "فقط چپ‌ترین نماد");
      $("#lyCaps").innerHTML = line(eB, "Empire can build", "امپراتوری می‌سازد", "imp", icons) + line(eD, "Empire can deploy", "امپراتوری مستقر می‌کند", "imp") + line(rB, "Rebels can build", "شورشیان می‌سازند", "reb") + line(rD, "Rebels can deploy", "شورشیان مستقر می‌کنند", "reb");
      $("#lyLog").textContent = msg;
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-ly")) { S.type = b.getAttribute("data-v"); var n = []; auto(n); msg = n.join(" "); render(); }
      else if (b.hasAttribute("data-lev")) ev(b.getAttribute("data-lev"));
    });
    ["#lyImpG", "#lyImpS", "#lyReb", "#lySab"].forEach(function (id) { $(id).addEventListener("change", function () { var n = []; auto(n); msg = n.join(" "); render(); }); });
    reset(); $("#lyImpG").checked = true; S.loy = "reb"; var n0 = []; auto(n0); msg = L("Example: a Rebel-loyal system that Stormtroopers just landed on. Try “Empire gains 1”, or untick the ground units.", "مثال: منظومه‌ای وفادار به شورشیان که Stormtrooperها تازه در آن پیاده شده‌اند. «امپراتوری ۱+» را امتحان کنید یا تیک یگان زمینی را بردارید.");
    renderers.push(render); render();
  })();

  /* ------------------------------------------------------------------ base adjacency map */
  (function () {
    var svg = $("#baseMap"); if (!svg) return;
    var P = { A: [60, 60], B: [190, 45], C: [330, 70], D: [80, 170], E: [210, 160], F: [345, 185], G: [60, 280], H: [195, 285], I: [340, 290] };
    var E = ["AB", "BC", "AD", "BE", "CF", "DE", "EF", "DG", "EH", "FI", "GH", "HI", "AE"];
    var base = "E", revealed = false;
    var adj = function (x) { return E.filter(function (e) { return e.indexOf(x) >= 0; }).map(function (e) { return e[0] === x ? e[1] : e[0]; }); };
    function render() {
      var ns = adj(base), h = "";
      E.forEach(function (e) { var a = P[e[0]], b = P[e[1]]; h += '<line class="edge" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; });
      if (!revealed) [base].concat(ns).forEach(function (k) { var p = P[k]; h += '<line class="link" x1="490" y1="165" x2="' + p[0] + '" y2="' + p[1] + '"/>'; });
      h += '<rect class="bspace" x="470" y="110" width="140" height="110" rx="4"/>';
      h += '<text class="lbl" x="540" y="140" text-anchor="middle">REBEL BASE</text><text class="lbl" x="540" y="156" text-anchor="middle">space</text>';
      h += '<text class="sub" x="540" y="182" text-anchor="middle">' + (revealed ? "probe card faceup: " + base : "hidden under Location") + "</text>";
      h += '<text class="sub" x="540" y="200" text-anchor="middle">' + (revealed ? "no moving / deploying here" : "links: " + [base].concat(ns).join(", ")) + "</text>";
      Object.keys(P).forEach(function (k) {
        var p = P[k], cls = "node" + (k === base ? " base" : ns.indexOf(k) >= 0 && !revealed ? " adj" : "");
        h += '<g class="' + cls + '" data-node="' + k + '" tabindex="0" role="button" aria-label="System ' + k + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="24"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle">' + k + "</text></g>";
      });
      svg.innerHTML = h;
      $("#bLog").textContent = revealed ?
        L("Revealed: the base's probe card is flipped faceup and every unit and leader in the Rebel Base space moves to system " + base + ". Nothing can now move or be deployed into the Rebel Base space. If Imperial units stand in " + base + " with no Rebel units, the Empire wins.",
          "آشکار شد: Probe card پایگاه رو می‌شود و همهٔ یگان‌ها و رهبران Rebel Base space به منظومهٔ " + base + " می‌روند. دیگر هیچ چیز به Rebel Base space منتقل یا در آن مستقر نمی‌شود. اگر یگان‌های امپراتوری در " + base + " باشند و یگان شورشی نباشد، امپراتوری برنده است.") :
        L("Base hidden in " + base + ". Units in the Rebel Base space can move to " + [base].concat(ns).join(", ") + " (the base system and its neighbours), and come back from any of them. Each such move tells the Empire the base is in or next to that system.",
          "پایگاه در " + base + " پنهان است. یگان‌های Rebel Base space می‌توانند به " + [base].concat(ns).join("، ") + " (منظومهٔ پایگاه و همسایه‌هایش) بروند و از هر کدام برگردند. هر چنین حرکتی به امپراتوری می‌گوید پایگاه در آن منظومه یا کنار آن است.");
    }
    svg.addEventListener("click", function (e) { var g = e.target.closest("[data-node]"); if (g) { base = g.getAttribute("data-node"); revealed = false; render(); } });
    svg.addEventListener("keydown", function (e) { var g = e.target.closest("[data-node]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); base = g.getAttribute("data-node"); revealed = false; render(); } });
    $("#bReveal").addEventListener("click", function () { revealed = true; render(); });
    $("#bHide").addEventListener("click", function () { revealed = false; render(); });
    renderers.push(render); render();
  })();

  /* ------------------------------------------------------------------ build queue */
  (function () {
    var box = $("#queueTool"); if (!box) return;
    var sel = $("#qUnit"), space = 1, Q, ready, msg;
    function reset() { Q = { 1: ["X-wing", "Rebel Trooper"], 2: [], 3: [] }; ready = []; msg = L("Ryloth built a Rebel Trooper on space 1. Press “slide queue” to run Refresh step 6.", "Ryloth یک Rebel Trooper روی خانهٔ ۱ ساخت. «لغزاندن صف» را بزنید تا مرحلهٔ ۶ Refresh اجرا شود."); }
    function fillSel() {
      var cur = sel.value;
      sel.innerHTML = ["reb", "emp"].map(function (f) {
        return '<optgroup label="' + (f === "reb" ? L("Rebels", "شورشیان") : L("Empire", "امپراتوری")) + '">' + U.filter(function (u) { return u.f === f && !u.nb; }).map(function (u) { return "<option>" + u.n + "</option>"; }).join("") + "</optgroup>";
      }).join("");
      if (cur) sel.value = cur;
    }
    function chip(n) { var u = U.filter(function (x) { return x.n === n; })[0]; return '<span class="qunit">' + (u ? resIcon(u) : "") + esc(n) + "</span>"; }
    function render() {
      fillSel();
      $$("[data-qs]", box).forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-qs") === space)); });
      var col = function (title, list, cls) { return '<div class="qslot ' + (cls || "") + '"><div class="qh"><span>' + title + "</span><span>" + N(list.length) + "</span></div>" + list.map(chip).join("") + "</div>"; };
      $("#qView").innerHTML = col(L("Space 3", "خانهٔ ۳"), Q[3]) + col(L("Space 2", "خانهٔ ۲"), Q[2]) + col(L("Space 1", "خانهٔ ۱"), Q[1]) + col(L("Ready to deploy →", "آمادهٔ استقرار ←"), ready, "ready");
      $("#qLog").textContent = msg;
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-qs")) { space = +b.getAttribute("data-qs"); }
      else if (b.id === "qAdd") { Q[space].push(sel.value); msg = L(sel.value + " placed on space " + space + " (from the supply).", sel.value + " روی خانهٔ " + N(space) + " گذاشته شد (از Supply)."); }
      else if (b.id === "qSlide") {
        var off = Q[1].slice(); ready = ready.concat(off); Q[1] = Q[2]; Q[2] = Q[3]; Q[3] = [];
        msg = off.length ? L(off.join(" and ") + " slid off space 1 and are ready to deploy. Everything else moved one space closer.", off.join(" و ") + " از خانهٔ ۱ بیرون لغزیدند و آمادهٔ استقرارند. بقیه یک خانه نزدیک‌تر شدند.") : L("Everything moved one space closer; nothing left the queue this time.", "همه یک خانه نزدیک‌تر شدند؛ این بار چیزی از صف خارج نشد.");
      }
      else if (b.id === "qDeploy") {
        if (!ready.length) msg = L("Nothing is ready to deploy.", "چیزی آمادهٔ استقرار نیست.");
        else { var sys = Math.ceil(ready.length / 2); msg = L("Deployed " + ready.length + " unit(s): you need at least " + sys + " loyal or subjugated system(s) (or the Rebel Base space), max 2 per system, none with enemy units or sabotage.", N(ready.length) + " یگان مستقر شد: دست‌کم " + N(sys) + " منظومهٔ وفادار یا Subjugated (یا Rebel Base space) لازم است؛ حداکثر ۲ در هر منظومه و بدون یگان دشمن یا Sabotage."); ready = []; }
      }
      else if (b.id === "qBack") {
        if (!ready.length) msg = L("Nothing is waiting.", "چیزی منتظر نیست.");
        else { Q[1] = Q[1].concat(ready); msg = L("Units you couldn't or didn't deploy go back on space 1.", "یگان‌هایی که مستقر نشدند به خانهٔ ۱ برمی‌گردند."); ready = []; }
      }
      else if (b.id === "qReset") reset();
      else return;
      render();
    });
    reset(); renderers.push(render); render();
  })();

  /* ------------------------------------------------------------------ time track */
  (function () {
    var box = $("#timeTool"); if (!box) return;
    var REC = [2, 3, 4, 5], BLD = [2, 4, 6, 8], t = 1, rep = 14, msg = "";
    var over = function () { return t === rep; };
    function render() {
      var h = "";
      for (var s = 1; s <= 16; s++) {
        var ic = "";
        if (REC.indexOf(s) >= 0) ic += '<svg style="color:#E3C35A" aria-label="recruit"><use href="#i-recruit"/></svg>'; else ic += "<span></span>";
        if (BLD.indexOf(s) >= 0) ic += '<svg style="color:var(--c-space)" aria-label="build"><use href="#i-build"/></svg>';
        var cls = "cell" + (s > 8 ? " unk" : "") + (s === t ? " now" : "") + (s === t && s === rep ? " both" : "");
        h += '<div class="' + cls + '"' + (s > 8 ? ' style="border-style:dashed"' : "") + '><div class="icons">' + ic + "</div>" + N(s) +
          (s === t ? '<i class="tok time"></i>' : "") + (s === rep ? '<i class="tok rep"></i>' : "") + "</div>";
      }
      $("#tTrack").innerHTML = h;
      var gap = rep - t;
      $("#tmOut").innerHTML = over() ?
        '<div class="verdict ok">' + L("The Rebels win", "شورشیان برنده شدند") + "</div><p>" + L("The reputation marker and the time marker share a space.", "Reputation marker و Time marker در یک خانه‌اند.") + "</p>" :
        '<div class="verdict neutral">' + L("Round " + t, "دور " + N(t)) + "</div><p>" + L("The markers are " + gap + " space(s) apart. Each round closes the gap by 1; each reputation point closes it by 1 more.", "فاصلهٔ دو نشانگر " + N(gap) + " خانه است. هر دور ۱ خانه و هر امتیاز Reputation ۱ خانهٔ دیگر آن را کم می‌کند.") + "</p>" + (msg ? "<p>" + msg + "</p>" : "");
      $("#tAdv").disabled = over(); $("#tGain").disabled = over(); $("#tLose").disabled = over() || rep >= 16;
    }
    $("#tAdv").addEventListener("click", function () {
      t++;
      var parts = [];
      if (REC.indexOf(t) >= 0) parts.push(L("Recruit: each player draws 2 action cards and recruits 1 leader.", "Recruit: هر بازیکن ۲ Action card می‌کشد و ۱ رهبر عضوگیری می‌کند."));
      if (BLD.indexOf(t) >= 0) parts.push(L("Build: one unit per resource icon in your loyal and subjugated systems.", "Build: به ازای هر Resource icon در منظومه‌های وفادار و Subjugated یک یگان."));
      if (t > 8) parts.push(L("Check your board for a recruit or build icon on space " + t + ".", "روی صفحهٔ خودتان ببینید خانهٔ " + N(t) + " نماد Recruit یا Build دارد یا نه."));
      if (!parts.length) parts.push(L("No icons on this space: just deploy (slide the queues).", "این خانه نمادی ندارد: فقط Deploy (لغزاندن صف‌ها)."));
      msg = parts.join(" "); render();
    });
    $("#tGain").addEventListener("click", function () { rep--; msg = L("An objective was scored: reputation moves one space toward the time marker.", "یک Objective امتیاز گرفت: Reputation marker یک خانه به سمت Time marker می‌رود."); render(); });
    $("#tLose").addEventListener("click", function () { if (rep < 16) rep++; msg = L("Reputation lost: the marker moves one space away from the time marker.", "Reputation از دست رفت: نشانگر یک خانه از Time marker دور می‌شود."); render(); });
    $("#tReset").addEventListener("click", function () { t = 1; rep = 14; msg = ""; render(); });
    renderers.push(render); render();
  })();

  /* ------------------------------------------------------------------ rulings search */
  (function () {
    var list = $("#qaList"); if (!list) return;
    var items = $$("details", list), cat = "all", input = $("#qaSearch");
    var norm = function (s) { return s.toLowerCase().replace(/[ً-ٰٟ]/g, "").replace(/‌/g, " "); };
    items.forEach(function (d) { d._t = norm(d.textContent); });
    function run() {
      var q = norm(input.value.trim()), n = 0;
      items.forEach(function (d) {
        var show = (cat === "all" || d.getAttribute("data-cat") === cat) && (!q || q.split(/\s+/).every(function (w) { return d._t.indexOf(w) >= 0; }));
        d.hidden = !show; if (show) n++;
        if (q && show) d.open = true;
      });
      $("#qaEmpty").hidden = n > 0;
      $("#qaCount").textContent = L(n + " of " + items.length, N(n) + " از " + N(items.length));
    }
    input.addEventListener("input", run);
    $$("#qaCats button").forEach(function (b) { b.addEventListener("click", function () { cat = b.getAttribute("data-cat"); $$("#qaCats button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); run(); }); });
    renderers.push(run); run();
  })();

  /* ------------------------------------------------------------------ glossary table */
  (function () {
    var body = $("#glBody"); if (!body) return;
    var input = $("#glSearch");
    var keys = Object.keys(G).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; });
    function render() {
      var q = (input.value || "").trim().toLowerCase();
      body.innerHTML = keys.filter(function (k) { var g = G[k]; return !q || (k + " " + g.join(" ")).toLowerCase().indexOf(q) >= 0; }).map(function (k) {
        var g = G[k];
        return '<tr><td dir="ltr" style="white-space:nowrap"><strong>' + esc(k) + "</strong></td><td>" + esc(g[0]) + "</td><td>" + esc(L(g[2], g[1])) + "</td></tr>";
      }).join("");
    }
    input.addEventListener("input", render);
    renderers.push(render); render();
  })();

  /* ------------------------------------------------------------------ boot */
  addGlosses();
  var saved = store.get("swr-lang");
  var start = saved === "fa" || saved === "en" ? saved : (/^fa\b/i.test(navigator.language || "") ? "fa" : "en");
  if (location.hash === "#fa") start = "fa";
  setLang(start);
})();
