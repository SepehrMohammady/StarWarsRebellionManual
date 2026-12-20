// Per-chapter edits applied to the rule text carried over from the first guide:
// hand-drawn diagrams are replaced by the original figures, duplicate tools become links to the new pages.
const I = "assets/img/";
const bi = (en, fa) => `<span class="en">${en}</span><span class="fa">${fa}</span>`;
const fig = (file, en, fa, cls = "", attrs = "") => `<figure class="fig ${cls}"><img src="${I}${file}" alt="${en.replace(/<[^>]+>/g, "")}" loading="lazy" ${attrs}>${en ? `<figcaption>${bi(en, fa)}</figcaption>` : ""}</figure>`;
const tool = (href, en, fa, den, dfa) => `<a class="toollink" href="${href}"><img class="mk" src="${I}mk-imperial-loyalty.png" alt=""><span><b>${bi(en, fa)}</b><span>${bi(den, dfa)}</span></span><svg aria-hidden="true" class="flip"><use href="#u-next"/></svg></a>`;
const dot = (n, x, y) => `<span class="dot" style="left:${x}%;top:${y}%">${n}</span>`;
const key = (items) => `<ol class="keylist">${items.map(([n, en, fa]) => `<li><b class="k">${n}</b><span>${bi(en, fa)}</span></li>`).join("")}</ol>`;

// balanced block finder: returns [start, end) of the element opening at `start`
export function block(html, start, tag = "div") {
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "g");
  re.lastIndex = start;
  let depth = 0, m;
  while ((m = re.exec(html))) {
    if (m[1]) { depth--; if (depth === 0) return [start, m.index + m[0].length]; }
    else depth++;
  }
  throw new Error("unbalanced block at " + start);
}
const cutAt = (html, marker, tag = "div", fromBack = false) => {
  const i = fromBack ? html.lastIndexOf(marker) : html.indexOf(marker);
  if (i < 0) throw new Error("marker not found: " + marker);
  const [a, b] = block(html, i, tag);
  return [html.slice(0, a), html.slice(a, b), html.slice(b)];
};
// the console that contains `text`
const consoleWith = (html, text) => {
  const t = html.indexOf(text);
  if (t < 0) throw new Error("text not found: " + text);
  const a = html.lastIndexOf('<div class="console"', t);
  const [, b] = block(html, a);
  return [html.slice(0, a), html.slice(a, b), html.slice(b)];
};
const insertBefore = (html, marker, add) => { const i = html.indexOf(marker); if (i < 0) throw new Error("marker not found: " + marker); return html.slice(0, i) + add + html.slice(i); };
const insertAfterBlock = (html, marker, add, tag = "div") => { const [a, b, c] = cutAt(html, marker, tag); return a + b + add + c; };

export function common(html) {
  return html
    .replace(/<svg class="res"[^>]*style="color:var\(--(space|ground)\)"[^>]*><use href="#r-(tri|circ|sq)"\/><\/svg>/g, (m, th, sh) => {
      const name = (th === "space" ? "blue" : "orange") + "-" + { tri: "triangle", circ: "circle", sq: "square" }[sh];
      return `<img class="res" src="${I}res-${name}.png" alt="${name.replace("-", " ")}">`;
    })
    .replace(/<svg class="ic lg"[^>]*><use href="#i-(dip|intel|spec|log)"\/><\/svg>/g, (m, k) => `<span class="sk ${k} lg"><svg aria-hidden="true"><use href="#i-${k}"/></svg></span>`)
    .replace(/<svg[^>]*><use href="#i-recruit"\/><\/svg>/g, `<img class="gi round" src="${I}icon-recruit.png" alt="recruit icon">`)
    .replace(/<svg[^>]*><use href="#i-build"\/><\/svg>/g, `<img class="gi round" src="${I}icon-build.png" alt="build icon">`)
    .replace(/<svg[^>]*><use href="#i-restrict"\/><\/svg>/g, `<img class="gi" src="${I}icon-restricted.png" alt="transport restriction icon">`)
    .replace(/<svg[^>]*><use href="#i-immobile"\/><\/svg>/g, `<img class="gi" src="${I}icon-immobile.png" alt="immobile icon">`)
    .replace(/<svg([^>]*)><use href="#i-search"\/><\/svg>/g, '<svg$1><use href="#u-search"/></svg>')
    .replace(/href="#situations"/g, 'href="lookup.html"')
    .replace(/href="#glossary"/g, 'href="lookup.html#glossary"');
}

export const edits = {
  overview(h) {
    return h + fig("art-walkers.jpg", "", "", "plate");
  },

  components(h) {
    return tool("pieces.html", "See every piece", "دیدن همهٔ قطعات", "Pictures of each component and what every icon means.", "تصویر هر قطعه و معنی هر نماد.") + h;
  },

  setup() {
    return `<p>${bi("Setting up takes ten steps. The setup wizard walks you through them one at a time, shows what your side does, and remembers what you have ticked.",
      "چیدمان ده مرحله دارد. راهنمای چیدمان آن‌ها را یکی‌یکی نشان می‌دهد، مشخص می‌کند طرف شما چه کاری انجام می‌دهد و تیک‌هایتان را به خاطر می‌سپارد.")}</p>` +
      tool("setup.html", "Open the setup wizard", "باز کردن راهنمای چیدمان", "Step by step, for your first game or the advanced setup.", "گام‌به‌گام، برای بازی اول یا چیدمان پیشرفته.") +
      fig("fig-first-setup.jpg", "The official first-game layout. The numbers match the placement list in the wizard.", "چیدمان رسمی بازی اول. شماره‌ها با فهرست جای‌گذاری در راهنمای چیدمان یکی است.", "plate", 'class="zoomable"') +
      `<ol class="steps">
        <li><div>${bi("Choose factions and gather components.", "انتخاب جناح و جمع‌کردن اجزا.")}</div></li>
        <li><div>${bi("Place the four starting leaders in each leader pool.", "گذاشتن چهار رهبر آغازین در هر Leader Pool.")}</div></li>
        <li><div>${bi("Board together; time marker on 1, reputation marker on 14.", "کنار هم گذاشتن صفحه؛ Time marker روی ۱ و Reputation marker روی ۱۴.")}</div></li>
        <li><div>${bi("Objective deck: III at the bottom, II, then I on top. The Rebels draw one.", "Objective deck: III زیر، سپس II و I رو. شورشیان یکی می‌کشند.")}</div></li>
        <li><div>${bi("Action decks from the cards that have a recruit icon.", "ساختن Action deck از کارت‌های دارای Recruit icon.")}</div></li>
        <li><div>${bi("Tactic decks, markers and dice within reach.", "Tactic deckها، نشانگرها و تاس‌ها در دسترس.")}</div></li>
        <li><div>${bi("Mission cards: starting missions aside, projects on the board, the rest as a deck.", "Mission cardها: Starting missionها کنار، Projectها روی صفحه و بقیه به‌صورت دسته.")}</div></li>
        <li><div>${bi("Starting units and loyalty.", "یگان‌ها و Loyalty آغازین.")}</div></li>
        <li><div>${bi("The Rebels secretly choose the base location.", "شورشیان مخفیانه محل Rebel base را انتخاب می‌کنند.")}</div></li>
        <li><div>${bi("Starting hands: 4 starting missions plus 2 drawn.", "دست آغازین: ۴ Starting mission به‌علاوهٔ ۲ کارت کشیده‌شده.")}</div></li>
      </ol>`;
  },

  round(h) {
    return h + tool("play.html", "Open the round companion", "باز کردن همراه دور بازی", "Tracks the round, the time marker and each step as you play.", "دور، Time marker و هر مرحله را هنگام بازی دنبال می‌کند.");
  },

  leaders(h) {
    const [a, , c] = cutAt(h, '<div class="console">');
    const anatomy = `<div class="console">
      <div class="console-title"><span class="console-kind">${bi("Anatomy", "آناتومی")}</span><h4>${bi("Reading a leader", "خواندن یک Leader")}</h4></div>
      <div class="split">
        <div class="figrow">
          <div class="anat"><img src="${I}fig-leia.jpg" alt="Princess Leia" width="216" height="292">${dot(1, 4, 71)}${dot(2, 13, 101)}${dot(3, 87, 101)}</div>
          <div class="anat"><img src="${I}fig-vader.jpg" alt="Darth Vader" width="216" height="292"></div>
          <div class="anat"><img src="${I}fig-palpatine.jpg" alt="Emperor Palpatine" width="180" height="240" style="width:180px"></div>
        </div>
        <div>
          ${key([
            [1, "<strong>Skill icons.</strong> Count the icons that match a mission's skill. More matching icons means more dice when the mission is opposed. Leia has 2 Intel, 2 Diplomacy and 1 Spec Ops.", "<strong>نمادهای مهارت.</strong> نمادهایی را بشمارید که با مهارت Mission جورند. نماد جورِ بیشتر یعنی تاس بیشتر هنگام مقابله. Princess Leia دو Intel، دو Diplomacy و یک Spec Ops دارد."],
            [2, "<strong>Space tactic value (blue).</strong> How many space tactic cards you draw at the start of a combat.", "<strong>Space tactic value (آبی).</strong> تعداد Tactic cardهای فضایی که در شروع نبرد می‌کشید."],
            [3, "<strong>Ground tactic value (orange).</strong> How many ground tactic cards you draw at the start of a combat.", "<strong>Ground tactic value (نارنجی).</strong> تعداد Tactic cardهای زمینی که در شروع نبرد می‌کشید."],
          ])}
          <p style="display:flex;gap:.7rem;align-items:center"><img class="gi lg" src="${I}icon-recruit-leader.png" alt="recruit icon"><span>${bi("<strong>Recruit icon.</strong> A leader that shows this icon is not in play at the start; it joins later through recruiting.", "<strong>Recruit icon.</strong> رهبری که این نماد را دارد در شروع بازی نیست و بعداً با Recruit وارد می‌شود.")}</span></p>
          <div style="display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center;margin-top:.6rem">
            <span class="sk dip"><svg aria-hidden="true"><use href="#i-dip"/></svg></span> Diplomacy
            <span class="sk intel"><svg aria-hidden="true"><use href="#i-intel"/></svg></span> Intel
            <span class="sk spec"><svg aria-hidden="true"><use href="#i-spec"/></svg></span> Spec Ops
            <span class="sk log"><svg aria-hidden="true"><use href="#i-log"/></svg></span> Logistics
          </div>
        </div>
      </div>
      <p class="small muted">${bi("In the team game the colour of the lower frame shows who controls the leader: blue for the Admiral, orange for the General.", "در بازی تیمی رنگ قاب پایین نشان می‌دهد چه کسی رهبر را کنترل می‌کند: آبی برای Admiral و نارنجی برای General.")}</p>
    </div>`;
    let out = a + anatomy + c;
    out = out.replace(/<p class="small muted"><span class="en">The icons on this page are simplified stand-ins[\s\S]*?<\/p>/, "");
    return out;
  },

  assignment(h) {
    return h + fig("fig-assign.png", "The Imperial player assigned two leaders to missions and left the other two in the leader pool.", "بازیکن امپراتوری دو رهبر را به Mission اختصاص داده و دو رهبر دیگر را در Leader Pool نگه داشته است.");
  },

  command(h) {
    const [a, b, c] = consoleWith(h, "Activating Cato Neimoidia");
    const withFig = b.replace('<ol class="steps">', fig("fig-activate.jpg", "", "", "plate", 'class="zoomable"') + '<ol class="steps">');
    let out = a + withFig + c;
    out = out.replace("</section>", "");
    return out + tool("combat.html", "Open the battle helper", "باز کردن دستیار نبرد", "Counts dice, tactic cards and special cases for a combat.", "تاس‌ها، Tactic cardها و حالت‌های خاص یک نبرد را حساب می‌کند.");
  },

  missions(h) {
    const [a, , c] = cutAt(h, '<div class="console">');
    const anatomy = `<div class="console">
      <div class="console-title"><span class="console-kind">${bi("Anatomy", "آناتومی")}</span><h4>${bi("A mission card", "یک Mission card")}</h4></div>
      <div class="split">
        <div class="figrow">
          <div class="anat"><img src="${I}fig-infiltration.jpg" alt="Infiltration mission card" width="276" height="420" style="width:276px">${dot(1, 3, 7)}${dot(2, 3, 60)}${dot(3, 70, 95)}</div>
          ${fig("fig-leader-image.jpg", "A leader's image on a mission card", "تصویر یک رهبر روی Mission card")}
        </div>
        ${key([
          [1, "<strong>Skill requirement.</strong> The leaders on the card must together show at least this many matching skill icons, or the card cannot be revealed.", "<strong>نیاز مهارتی.</strong> رهبران روی کارت باید روی هم دست‌کم این تعداد نماد مهارتِ جور داشته باشند، وگرنه کارت قابل آشکار شدن نیست."],
          [2, "<strong>“Attempt” or “Resolve”.</strong> Attempt can be opposed and must succeed. Resolve simply happens and cannot be opposed.", "<strong>Attempt یا Resolve.</strong> با Attempt می‌شود مقابله کرد و باید موفق شود. Resolve فقط اتفاق می‌افتد و قابل مقابله نیست."],
          [3, "<strong>Starting mission icon.</strong> A curved arrow: the card returns to your hand after use. A white star in a blue circle marks an Imperial project instead.", "<strong>نماد Starting mission.</strong> فلش خمیده: کارت پس از استفاده به دست برمی‌گردد. ستارهٔ سفید در دایرهٔ آبی نشانهٔ Project امپراتوری است."],
          ["+", "<strong>Leader image (some cards).</strong> Any leader may attempt the mission, but if this leader is on it, its owner adds 2 successes. If the card is resolved, the text lists an extra effect for that leader.", "<strong>تصویر رهبر (برخی کارت‌ها).</strong> هر رهبری می‌تواند Mission را تلاش کند، اما اگر همین رهبر روی آن باشد صاحبش ۲ موفقیت اضافه می‌گیرد. اگر کارت Resolve شود، متن کارت اثری اضافه برای آن رهبر دارد."],
        ])}
      </div>
      <p style="display:flex;flex-wrap:wrap;gap:.6rem 1.4rem;align-items:center">
        <span style="display:inline-flex;gap:.5rem;align-items:center"><img class="gi lg" src="${I}icon-starting.png" alt="starting mission icon">${bi("Starting mission", "Starting mission")}</span>
        <span style="display:inline-flex;gap:.5rem;align-items:center"><img class="gi round lg" src="${I}icon-project.png" alt="project icon">${bi("Project", "Project")}</span>
      </p>
    </div>`;
    let out = a + anatomy + c;
    // the worked example gets the official figure
    const [x, y, z] = consoleWith(out, "Leia infiltrates Coruscant");
    out = x + y.replace('<ol class="steps">', fig("fig-mission-example.jpg", "", "", "plate", 'class="zoomable"') + '<ol class="steps">') + z;
    // the resolver lives on its own page now
    const [p, , q] = cutAt(out, '<div class="console" id="missionTool">');
    return p + tool("mission.html", "Open the mission helper", "باز کردن دستیار Mission", "Walks through attempt, opposition and the dice, and tells you the result.", "مراحل Attempt، مقابله و تاس‌ها را طی می‌کند و نتیجه را می‌گوید.") + q;
  },

  combat(h) {
    let out = h;
    const [a, b, c] = cutAt(out, '<div class="console" id="walk">');
    out = a + b.replace('<div class="wt">', fig("fig-combat-example.jpg", "", "", "plate", 'class="zoomable"') + '<div class="wt">') + c;
    out = insertBefore(out, '<div class="console" id="dmgTool">', fig("fig-attack-values.png", "Attack values (black and red) and health value, as printed on the faction sheet.", "ارزش‌های حمله (مشکی و قرمز) و Health، همان‌طور که روی Faction sheet چاپ شده است."));
    return out + tool("combat.html", "Open the battle helper", "باز کردن دستیار نبرد", "Enter the units in the system and it works out dice, cards and special cases.", "یگان‌های منظومه را وارد کنید تا تاس‌ها، کارت‌ها و حالت‌های خاص را حساب کند.");
  },

  units(h) {
    const i = h.indexOf("<h3>");
    const rest = h.slice(i);
    return `<p>${bi("Every unit's numbers are printed on the faction sheets. These are the real sheets; the Units page explains each row.", "اعداد هر یگان روی Faction sheetها چاپ شده است. این‌ها برگه‌های واقعی‌اند؛ صفحهٔ یگان‌ها هر ردیف را توضیح می‌دهد.")}</p>
      <div class="g2"><img class="sheetimg zoomable" src="${I}sheet-imperial.jpg" alt="Galactic Empire faction sheet" loading="lazy"><img class="sheetimg zoomable" src="${I}sheet-rebel.jpg" alt="Rebel Alliance faction sheet" loading="lazy"></div>` +
      tool("units.html", "Open the units page", "باز کردن صفحهٔ یگان‌ها", "Each unit with its printed row, what it rolls and what can hurt it.", "هر یگان با ردیف چاپی‌اش، تاس‌هایی که می‌اندازد و آنچه به آن آسیب می‌زند.") + rest;
  },

  systems(h) {
    const [a, , rest] = cutAt(h, '<div class="diagram" dir="ltr">');
    const [, , c] = cutAt(rest, '<ol class="callouts"', "ol");
    const anatomy = `<div class="split">
      ${fig("fig-systems.jpg", "", "", "plate start", 'class="zoomable"')}
      ${key([
        [1, "<strong>Planet art.</strong> Ground units stand here.", "<strong>تصویر سیاره.</strong> یگان‌های زمینی اینجا می‌ایستند."],
        [2, "<strong>System name</strong>, on the green bar.", "<strong>نام منظومه</strong> روی نوار سبز."],
        [3, "<strong>Space area</strong> around the planet. Ships go here. The system also covers its moons and stations.", "<strong>فضای اطراف سیاره.</strong> ناوها اینجا قرار می‌گیرند. منظومه شامل قمرها و ایستگاه‌هایش هم هست."],
        [4, "<strong>Borders.</strong> Two systems that share a border are adjacent. Thick orange lines separate the 8 regions of 4 systems each; units can cross them.", "<strong>مرزها.</strong> دو منظومه با مرز مشترک Adjacent هستند. خطوط ضخیم نارنجی ۸ Region چهارمنظومه‌ای را جدا می‌کنند و یگان‌ها می‌توانند از آن‌ها عبور کنند."],
        [5, "<strong>Loyalty space</strong> (green hexagon). Holds one loyalty marker and/or one subjugation marker.", "<strong>Loyalty space</strong> (شش‌ضلعی سبز). یک Loyalty marker و/یا یک Subjugation marker در آن جا می‌گیرد."],
        [6, "<strong>Resource icons</strong> and, beside them, the small number of the build-queue space the units go to.", "<strong>Resource iconها</strong> و کنارشان عدد کوچکِ خانهٔ Build queue که یگان‌ها روی آن می‌روند."],
        [7, "<strong>Impassable area</strong> (red band ringed in orange). Nothing moves through it.", "<strong>ناحیهٔ غیرقابل‌عبور</strong> (نوار قرمز با حاشیهٔ نارنجی). هیچ چیز از آن عبور نمی‌کند."],
      ])}
    </div>`;
    let out = a + anatomy + c;
    out = out.replace(/<h3><span class="en">Subjugation<\/span>/, fig("fig-utapau.jpg", "Utapau is subjugated: the Empire builds only from its left-most resource icon.", "Utapau تحت Subjugation است: امپراتوری فقط با چپ‌ترین Resource icon آن می‌سازد.") + '<h3><span class="en">Subjugation</span>');
    out = insertBefore(out, '<div class="console" id="loyTool">', `<div class="figrow">${fig("mk-rebel-loyalty.png", "Rebel loyalty", "Rebel loyalty marker")}${fig("mk-imperial-loyalty.png", "Imperial loyalty", "Imperial loyalty marker")}${fig("mk-subjugation.png", "Subjugation", "Subjugation marker")}${fig("fig-sabotage.jpg", "A sabotage marker in a system", "یک Sabotage marker در منظومه")}${fig("mk-destroyed.png", "Destroyed system", "Destroyed system marker")}</div>`);
    return out + tool("galaxy.html", "Open the galaxy map", "باز کردن نقشهٔ کهکشان", "Track loyalty, subjugation and probes on the real board, and get your build list.", "Loyalty، Subjugation و Probeها را روی صفحهٔ واقعی دنبال کنید و فهرست ساخت بگیرید.");
  },

  base(h) {
    const [a, , c] = cutAt(h, '<div class="console" id="baseTool">');
    const add = `<div class="split">${fig("fig-rebel-base.png", "Rebel units waiting in the “Rebel Base” space. The probe card of the real system is hidden under “Location”.", "یگان‌های شورشی در Rebel Base space. Probe cardِ منظومهٔ واقعی زیر Location پنهان است.", "start")}
      <div><p>${bi("Use the galaxy map to keep track of where the base can still be. The Imperial player marks probe cards and searched systems; the Rebel player can note the real location privately.", "از نقشهٔ کهکشان برای دنبال کردن جاهایی که پایگاه هنوز می‌تواند باشد استفاده کنید. بازیکن امپراتوری Probe cardها و منظومه‌های جست‌وجوشده را علامت می‌زند و بازیکن شورشی می‌تواند محل واقعی را خصوصی یادداشت کند.")}</p>
      ${tool("galaxy.html", "Open the galaxy map", "باز کردن نقشهٔ کهکشان", "The real board with a probe tracker.", "صفحهٔ واقعی بازی با ردیاب Probe.")}</div></div>`;
    return a + add + c;
  },

  refresh(h) {
    let out = insertBefore(h, "<h3>", `<div class="figrow">${fig("fig-recruit-track.png", "Recruit icon on the track", "Recruit icon روی Time track")}${fig("fig-build-track.png", "Build icon on the track", "Build icon روی Time track")}${fig("fig-resource-number.jpg", "Resource icons and the queue number", "Resource iconها و شمارهٔ صف")}${fig("fig-build-queue.jpg", "The Imperial build queue", "Build queue امپراتوری")}</div>
      <div class="note rule"><span class="lab">${bi("On the board", "روی صفحه")}</span><p>${bi("Recruit icons are on spaces <strong>2, 3, 4 and 5</strong> of the time track. Build icons are on every even space from <strong>2 to 14</strong>.", "Recruit iconها روی خانه‌های <strong>۲، ۳، ۴ و ۵</strong> از Time track هستند. Build iconها روی همهٔ خانه‌های زوج از <strong>۲ تا ۱۴</strong> قرار دارند.")}</p></div>`);
    out = insertBefore(out, '<div class="console" id="queueTool">', fig("fig-build-example.jpg", "The official building example: Ryloth builds a Rebel Trooper on space 1, then the queue slides and both units deploy.", "مثال رسمی ساخت: Ryloth یک Rebel Trooper روی خانهٔ ۱ می‌سازد، سپس صف می‌لغزد و هر دو یگان مستقر می‌شوند.", "plate", 'class="zoomable"'));
    return out + tool("galaxy.html#build", "Open the build helper", "باز کردن دستیار ساخت", "Mark the systems you control and get the exact units for each queue space.", "منظومه‌های تحت کنترل خود را علامت بزنید و یگان‌های هر خانهٔ صف را بگیرید.");
  },

  victory(h) {
    const [a, , c] = cutAt(h, '<div class="console" id="timeTool">');
    const track = `<figure class="fig plate"><img src="${I}track.jpg" alt="Time track" loading="lazy"><figcaption>${bi("The time track, as printed on the board. The time marker starts on 1 and the reputation marker on 14 (the space with the Rebel emblem).", "Time track همان‌طور که روی صفحه چاپ شده است. Time marker از خانهٔ ۱ و Reputation marker از خانهٔ ۱۴ (خانه‌ای با نشان شورشیان) شروع می‌کند.")}</figcaption></figure>
      <div class="figrow">${fig("mk-time.png", "Time marker", "Time marker")}${fig("mk-reputation.png", "Reputation marker", "Reputation marker")}</div>` +
      tool("play.html", "Open the round companion", "باز کردن همراه دور بازی", "Moves both markers on the real track and tells you when a side has won.", "هر دو نشانگر را روی مسیر واقعی جابه‌جا می‌کند و می‌گوید چه زمانی یک طرف برنده شده است.");
    let out = a + track + c;
    const [x, , z] = consoleWith(out, "CRIPPLING BLOW");
    const obj = `<div class="split">
      <div class="anat" style="justify-self:center"><img src="${I}fig-objective.png" alt="Crippling Blow objective card" width="252" height="382" style="width:252px">${dot(1, 2, 8)}${dot(2, 93, 5)}${dot(3, 93, 17)}</div>
      ${key([
        [1, "<strong>Reputation</strong> gained when the card is played.", "<strong>Reputation</strong> که با بازی کردن کارت به دست می‌آید."],
        [2, "<strong>Timing</strong> in bold. <em>Combat</em>: play it as soon as you fulfil it during a combat (units destroyed outside combat do not count). <em>Start of Refresh Phase</em>: only immediately before Refresh step 1.", "<strong>زمان‌بندی</strong> با حروف پررنگ. <em>Combat</em>: به محض برآورده شدن در طول نبرد بازی کنید (یگان‌هایی که بیرون از نبرد نابود می‌شوند حساب نیستند). <em>Start of Refresh Phase</em>: فقط درست پیش از مرحلهٔ ۱ Refresh Phase."],
        [3, "<strong>Requirement.</strong> What must have happened for you to play the card.", "<strong>شرط.</strong> آنچه باید رخ داده باشد تا بتوانید کارت را بازی کنید."],
        ["+", "<strong>Stage</strong> (I, II or III) on the back. The deck is stacked so that stage I cards come first.", "<strong>مرحله</strong> (I، II یا III) پشت کارت. دسته طوری چیده شده که کارت‌های مرحلهٔ I اول بیایند."],
      ])}
    </div>`;
    return x + obj + z;
  },

  deathstar(h) {
    return `<div class="g2"><img class="unitrow" src="${I}unit-death-star.png" alt="Death Star row on the faction sheet" loading="lazy" style="max-width:none"><img class="unitrow" src="${I}unit-death-star-under-construction.png" alt="Death Star Under Construction row" loading="lazy" style="max-width:none"></div>` + h +
      fig("fig-destroyed.jpg", "A destroyed system marker", "یک Destroyed system marker");
  },

  captured(h) {
    return insertBefore(h, "<h3>", `<div class="figrow">${fig("mk-captured-ring.png", "Captured leader attachment ring", "Captured leader ring")}${fig("mk-han-carbonite.png", "Han Solo in the carbonite attachment ring", "Han Solo در حلقهٔ Carbonite")}</div>`);
  },

  action(h) {
    return `<div class="split">${fig("fig-action-card.png", "An action card. The bold word above the ability tells you when it can be used.", "یک Action card. کلمهٔ پررنگ بالای توانایی می‌گوید چه زمانی قابل استفاده است.", "start")}<div>` + h.replace(/<h3>[\s\S]*$/, m => "</div></div>" + m);
  },

  team(h) {
    let out = insertBefore(h, '<div class="tbl rowhead">', `<div class="g2 teamsheets">
      <figure class="fig"><img class="sheetimg zoomable" src="${I}sheet-rebel-team.jpg" alt="Team Game side of the Rebel Alliance faction sheet" loading="lazy" width="1386" height="693"><figcaption>${bi("Rebel Alliance, Team Game side (photo of the printed sheet): the Admiral's leader pool with initiative 1 on the left, the General's with initiative 4 on the right.", "روی Team Game از Faction sheet شورشیان (عکسِ برگهٔ چاپی): Leader Pool برای Admiral با Initiative ۱ در چپ و برای General با Initiative ۴ در راست.")}</figcaption></figure>
      <figure class="fig"><img class="sheetimg zoomable" src="${I}sheet-imperial-team.jpg" alt="Team Game side of the Galactic Empire faction sheet" loading="lazy" width="1386" height="717"><figcaption>${bi("Galactic Empire, Team Game side (rulebook picture): the General's leader pool with initiative 3 on the left, the Admiral's with initiative 2 on the right. The printed sheet also has the blue and orange resource icons that this picture leaves out.", "روی Team Game از Faction sheet امپراتوری (تصویر دفترچه): Leader Pool برای General با Initiative ۳ در چپ و برای Admiral با Initiative ۲ در راست. برگهٔ چاپی Resource iconهای آبی و نارنجی را هم دارد که در این تصویر نیامده‌اند.")}</figcaption></figure>
      </div>
      <div class="figrow">${fig("fig-leader-colors.png", "Blue frame: the Admiral's leader. Orange frame: the General's leader.", "قاب آبی: رهبر Admiral. قاب نارنجی: رهبر General.")}${fig("fig-initiative.jpg", "The initiative number beside the role name", "عدد Initiative کنار نام نقش")}</div>`);
    out += `<div class="note team"><span class="lab">${bi("Turn order", "ترتیب نوبت")}</span><p>${bi("In the Command Phase the players take turns by initiative: 1 Rebel Admiral, 2 Imperial Admiral, 3 Imperial General, 4 Rebel General. With 3 players the Rebel player takes turns 1 and 4.", "در Command Phase بازیکنان به ترتیب Initiative نوبت می‌گیرند: ۱ Admiral شورشی، ۲ Admiral امپراتوری، ۳ General امپراتوری، ۴ General شورشی. در بازی ۳ نفره بازیکن شورشی نوبت‌های ۱ و ۴ را بازی می‌کند.")}</p></div>`;
    return out;
  },

  reference(h) { return h; },
};
