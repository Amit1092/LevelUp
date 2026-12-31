const $ = (id) => document.getElementById(id),
  app = $("app"),
  modal = $("modal"),
  names = ["שכיבות סמיכה", "כפיפות בטן", "מתח", "מקבילים", "קפיצות בחבל"],
  pages = ["בית", "מעקב", "רצף", "פרופיל", "מובילים"];
const icons = [
  "M3 10L12 3 21 10V21H15V14H9V21H3Z",
  "M4 20V12M12 20V4M20 20V9",
  "M13 2Q14 7 8 11L7 7C-5 25 29 29 18 7L16 11Q17 6 13 2Z",
  "M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8M4 21Q4 14 12 14T20 21",
  "M5 12H19M12 5V19",
  "M5 5L19 19M19 5L5 19",
  "M5 12L10 17 20 6",
  "M4 20L5 15 17 3 21 7 9 19Z M14 6L18 10",
  "M5 9L12 16 19 9",
  "M4 12H20",
];
const icon = (i) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  icons[i] +
  '"/></svg>';
function figure(i) {
  let [x, y, body, arms, legs, bars] = [
    [
      104,
      42,
      "M89 47L57 60",
      "M88 48L96 79H105M84 48L79 79H86",
      "M57 60L18 76 20 81M58 59L35 74 27 75",
      "M10 85H119",
    ],
    [
      28,
      33,
      "M36 46Q44 68 60 74",
      "M38 49L56 37 32 30",
      "M60 74L84 43 106 76H117M59 73L77 47 95 75",
      "M12 83H123",
    ],
    [
      65,
      23,
      "M65 39V63",
      "M60 39L41 30 34 12M70 39L89 30 96 12",
      "M61 63L58 79 70 91M69 63L71 78 60 91",
      "M18 11H112",
    ],
    [
      68,
      13,
      "M64 28L56 54",
      "M62 28L48 40 55 57M69 29L80 42 84 57",
      "M56 54L62 75 36 81M60 54L72 73 48 82",
      "M26 58H60M38 59V92M72 58H106M92 59V92",
    ],
    [
      65,
      18,
      "M65 33V55",
      "M60 33L49 49 32 43M70 33L81 49 98 43",
      "M61 55L59 70 51 82M69 55L73 70 67 82",
      "M32 43C-6 109 136 109 98 43",
    ],
  ][i];
  return (
    '<svg viewBox="0 0 130 100"><ellipse cx="65" cy="92" rx="48" ry="3" fill="#0d100d"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    bars +
    '" stroke="#9da89a" stroke-width="3"/><path d="' +
    legs +
    '" stroke="#83b83c" stroke-width="9"/><path d="' +
    body +
    '" stroke="#b9fa46" stroke-width="17"/><path d="' +
    arms +
    '" stroke="#ccff76" stroke-width="7"/></g><circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="9" fill="#caff72"/></svg>'
  );
}
let page = 0,
  u,
  today,
  stats,
  filter = -1,
  range = 7,
  timer;
function msg(s) {
  clearTimeout(timer);
  $("toast").hidden = false;
  $("toast").textContent = s;
  timer = setTimeout(() => ($("toast").hidden = true), 3300);
}
function date(d = new Date()) {
  if (!arguments.length && !local)
    return new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Asia/Jerusalem",
    }).format(d);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function shift(s, n) {
  let d = new Date(s + "T12:00");
  d.setDate(d.getDate() + n);
  return date(d);
}
function fmt(s) {
  return s.split("-").reverse().join(".");
}
function esc(s) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
function calc() {
  const points = Scoring.daily(u.log);
  let days = {},
    tot = names.map(() => 0),
    st = 0,
    best = 0,
    last = "",
    xp = 0;
  u.log.forEach((e) => {
    days[e.d] = (days[e.d] || 0) + e.n;
    tot[e.i] += e.n;
  });
  for (let d of Object.keys(days).sort()) {
    if (last && shift(last, 1) !== d) st = 0;
    st++;
    last = d;
    best = Math.max(best, st);
    xp += points[d];
    while (
      u.rest.includes(shift(last, 1)) &&
      !days[shift(last, 1)] &&
      last < today
    )
      last = shift(last, 1);
  }
  if (last < shift(today, -1)) st = 0;
  return { days, tot, st, best, xp, lv: 1 + Math.floor(xp / 200) };
}
function go(n) {
  page = n;
  render();
  scrollTo(0, 0);
  refresh();
}
function render() {
  u = data.people[data.index];
  today = date();
  stats = calc();
  $("head").innerHTML =
    '<div class="logo" dir="ltr"><img src="logo-192.png" alt="" width="40" height="40">Level<em>Up</em></div><nav>' +
    pages
      .map(
        (p, i) =>
          '<button onclick="go(' +
          i +
          ')" class="' +
          (page === i ? "active" : "") +
          '">' +
          (i === 4 ? cup : icon(i)) +
          p +
          "</button>",
      )
      .join("") +
    '</nav><button onclick="people()"><span class="avatar">' +
    esc(Array.from(u.name)[0]) +
    "</span>" +
    esc(u.name) +
    " " +
    icon(8) +
    "</button>";
  app.innerHTML =
    (temporary
      ? "<p>השמירה חסומה בדפדפן הזה. השינויים יישמרו עד לרענון בלבד.</p>"
      : "") +
    '<div class="intro row"><div><h1>' +
    (page ? pages[page] : "שלום, " + esc(u.name) + "! 👋") +
    "</h1><p>" +
    new Date().toLocaleDateString("he-IL", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }) +
    '</p></div><button class="main" onclick="work()">' +
    icon(4) +
    "הוספת אימון</button></div>" +
    [home, historyPage, streakPage, profile, leaders][page]();
}
function duration(n) {
  return n === 1 ? "יום אחד" : n + " ימים";
}
function hero() {
  let { lv, xp } = stats,
    x = xp % 200;
  return (
    '<div class="panel hero"><div><div class="line green">' +
    icon(1) +
    " <b>הרמה שלי · " +
    (lv <= 5
      ? "מתחיל"
      : lv <= 10
        ? "מתאמן"
        : lv <= 20
          ? "מתקדם"
          : lv <= 30
            ? "מקצוען"
            : lv <= 50
              ? "אלוף"
              : "אגדה") +
    "</b></div><strong>רמה " +
    lv +
    '</strong><div class="row"><bdi>' +
    x +
    ' / 200 XP</bdi><span class="green">' +
    Math.floor(x / 2) +
    '%</span></div><div class="track"><div style="width:' +
    x / 2 +
    '%"></div></div><small>עוד <bdi>' +
    (200 - x) +
    " XP</bdi> לרמה " +
    (lv + 1) +
    "</small></div></div>"
  );
}
function streak() {
  let { days, st, best } = stats;
  return (
    '<div class="panel streak"><div class="row"><div><b>רצף נוכחי</b><div><strong>' +
    st +
    "</strong> " +
    (st === 1 ? "יום" : "ימים") +
    "</div><small>שיא אישי · " +
    duration(best) +
    '</small></div><svg style="width:' +
    Math.min(87, 64 + st * 2) +
    'px;height:82px;filter:drop-shadow(0 0 15px #ff7b0033)" viewBox="0 0 64 78"><path fill="#ff7027" d="M29 1Q38 21 17 34L15 21C-5 45 5 75 32 76S73 44 48 21Q50 31 42 35Q48 13 29 1"/><path fill="#ffb331" d="M33 25C32 44 14 46 17 60S43 87 50 58Q52 47 43 39L41 49Q40 34 33 25"/><path fill="#ffe589" d="M35 49Q13 75 33 76Q49 74 35 49"/></svg></div><div class="week">' +
    Array.from("אבגדהוש", (l, i) => {
      let d = shift(today, i - new Date(today + "T12:00").getDay());
      return (
        '<div title="' +
        fmt(d) +
        '"><small>' +
        l +
        '׳</small><b class="' +
        (d === today ? "now " : "") +
        (days[d] ? "done" : u.rest.includes(d) ? "rest" : "") +
        '">' +
        (days[d] ? icon(6) : u.rest.includes(d) ? "☾" : +d.slice(-2)) +
        "</b></div>"
      );
    }).join("") +
    "</div></div>"
  );
}
function home() {
  return (
    '<div class="grid">' +
    hero() +
    streak() +
    '</div><div class="section row"><h2>בחירת תרגיל</h2><small>היום · ' +
    (stats.days[today] || 0) +
    ' חזרות</small></div><div class="cards">' +
    names
      .map(
        (n, i) =>
          '<button class="exercise" onclick="work(' +
          i +
          ')"><span>' +
          icon(4) +
          "</span>" +
          figure(i) +
          "<h3>" +
          n +
          "</h3><small>" +
          u.log.reduce(
            (a, e) => a + (e.i === i && e.d === today ? e.n : 0),
            0,
          ) +
          " חזרות היום</small></button>",
      )
      .join("") +
    '</div><div class="row section"><h2>פעילות אחרונה</h2><button class="green" onclick="go(1)">לכל הפעילויות ←</button></div>' +
    entries(true)
  );
}
function entries(short = false) {
  let list = u.log
    .map((e, id) => ({ ...e, id }))
    .filter((e) => short || filter < 0 || e.i === filter)
    .sort((a, b) => b.d.localeCompare(a.d) || b.id - a.id);
  if (short) list = list.slice(0, 3);
  return (
    '<div class="panel" style="padding-block:5px">' +
    (list
      .map(
        (e, k) =>
          (!short && list[k - 1]?.d !== e.d
            ? "<p>" +
              fmt(e.d) +
              " · " +
              list.filter((a) => a.d === e.d).reduce((a, b) => a + b.n, 0) +
              " חזרות</p>"
            : "") +
          '<div class="entry row"><div class="line"><span class="tile">' +
          figure(e.i) +
          "</span><div><b>" +
          names[e.i] +
          "</b><br><small>" +
          (e.d === today ? "היום" : fmt(e.d)) +
          '</small></div></div><div class="line">' +
          e.n +
          ' חזרות<button aria-label="עריכה" onclick="work(' +
          e.i +
          "," +
          e.id +
          ')">' +
          icon(7) +
          "</button></div></div>",
      )
      .join("") ||
      '<div class="center"><p>עדיין אין פעילות להצגה</p><button class="green" style="margin:auto" onclick="work()">הוספת אימון ראשון ←</button></div>') +
    "</div>"
  );
}
function options(i) {
  return names
    .map(
      (n, j) =>
        '<option value="' +
        j +
        '" ' +
        (j === i ? "selected" : "") +
        ">" +
        n +
        "</option>",
    )
    .join("");
}
function historyPage() {
  let values = Array.from({ length: range }, (_, i) => {
      let d = shift(today, i - range + 1);
      return {
        d,
        n: u.log.reduce(
          (a, e) => a + (e.d === d && (filter < 0 || filter === e.i) ? e.n : 0),
          0,
        ),
      };
    }),
    max = Math.max(1, ...values.map((e) => e.n));
  return (
    '<div class="panel"><div class="row wrap"><h2>התקדמות יומית</h2><div class="line"><select aria-label="תרגיל" onchange="filter=+this.value;render()"><option value="-1">כל התרגילים</option>' +
    options(filter) +
    '</select><select aria-label="תקופה" onchange="range=+this.value;render()">' +
    [7, 30, 90]
      .map(
        (n) =>
          '<option value="' +
          n +
          '" ' +
          (range === n ? "selected" : "") +
          ">" +
          n +
          " ימים</option>",
      )
      .join("") +
    "</select></div></div><p>" +
    values.reduce((a, e) => a + e.n, 0) +
    " חזרות בתקופה · שיא יומי " +
    Math.max(...values.map((e) => e.n)) +
    '</p><div class="bars">' +
    values
      .map(
        (e) =>
          '<button aria-label="' +
          fmt(e.d) +
          " " +
          e.n +
          '" onfocus="$(\'detail\').textContent=this.title" onmouseenter="$(\'detail\').textContent=this.title" onclick="$(\'detail\').textContent=this.title" title="' +
          fmt(e.d) +
          " · " +
          e.n +
          ' חזרות" style="height:' +
          (e.n / max) * 100 +
          '%"></button>',
      )
      .join("") +
    '</div><div dir="ltr" class="row"><small>' +
    fmt(values[0].d) +
    '</small><b dir="rtl" class="green" id="detail">היום · ' +
    values.at(-1).n +
    ' חזרות</b><small>היום</small></div></div><h2 class="section">יומן אימונים · כל הזמנים</h2>' +
    entries()
  );
}
function streakPage() {
  return (
    '<div class="two">' +
    streak() +
    '<div class="panel"><h3>איך שומרים על הרצף?</h3><p>כל יום עם פעילות מוסיף יום אחד לרצף. אם אתמול התאמנת, יש לך עד סוף היום להמשיך את הרצף. יום מנוחה שתוכנן מראש שומר על הרצף בלי להגדיל אותו. פעילות ביום מנוחה נספרת כרגיל.</p></div></div><div class="two"><div class="panel"><h3>תכנון מנוחה</h3><label>תאריך עתידי<input id="rest" type="date" min="' +
    shift(today, 1) +
    '" value="' +
    shift(today, 1) +
    '"></label><button class="main" onclick="plan()">הוספת יום מנוחה</button>' +
    u.rest
      .filter((d) => d >= today)
      .sort()
      .map(
        (d) =>
          '<div class="row">' +
          fmt(d) +
          "<button onclick=\"cancelRest('" +
          d +
          "')\">ביטול</button></div>",
      )
      .join("") +
    '</div><div class="panel"><h3>תזכורת יומית</h3><p>התזכורת תופיע בתוך האפליקציה כשהיא פתוחה, אם עדיין לא התאמנת היום ואין יום מנוחה.</p><label>שעת תזכורת<input type="time" id="alarm" value="' +
    (u.alarm || "18:00") +
    '"></label><div class="line"><button class="main" onclick="alarmSet(true)">שמירה</button>' +
    (u.alarm ? '<button onclick="alarmSet(false)">כיבוי</button>' : "") +
    "</div></div></div>"
  );
}
function plan() {
  let el = $("rest");
  if (!el.value || !el.reportValidity()) return;
  if (!u.rest.includes(el.value)) u.rest.push(el.value);
  save();
}
function cancelRest(d) {
  u.rest = u.rest.filter((x) => x !== d);
  save();
}
function alarmSet(on) {
  u.alarm = on ? $("alarm").value : "";
  u.sent = "";
  save();
}
function profile() {
  return (
    "<p>" +
    (local ? "מצב מקומי · הנתונים שמורים בדפדפן זה" : "מסונכרן עם השרת") +
    "</p>" +
    installButton +
    '<div class="two"><div class="panel"><div class="row"><h2>' +
    esc(u.name) +
    '</h2><button class="tint" onclick="people()">החשבון שלי</button></div><p>רצף נוכחי · ' +
    duration(stats.st) +
    "</p><p>ימי פעילות · " +
    Object.keys(stats.days).length +
    "</p><p>נקודות ניסיון · " +
    stats.xp +
    " XP</p><p>כל יום פעילות מעניק 20 XP. שכיבות סמיכה, כפיפות בטן ומקבילים מעניקים נקודה לחזרה. מתח מעניק 3 נקודות לחזרה. כל 10 קפיצות בחבל באותו יום מעניקות נקודה אחת. התקרה היא 100 XP ביום. כל 200 XP עולים רמה.</p></div>" +
    hero() +
    '</div><h2 class="section">כל הזמנים · ' +
    stats.tot.reduce((a, b) => a + b, 0) +
    ' חזרות</h2><div class="panel">' +
    names
      .map(
        (n, i) =>
          '<div class="row entry"><div class="line"><span class="tile">' +
          figure(i) +
          "</span>" +
          n +
          '</div><b class="green">' +
          stats.tot[i] +
          " חזרות</b></div>",
      )
      .join("") +
    "</div>"
  );
}
function popup(title, s) {
  modal.innerHTML =
    '<div class="row"><h2>' +
    title +
    '</h2><button aria-label="סגירה" onclick="modal.close()">' +
    icon(5) +
    "</button></div>" +
    s;
  modal.showModal();
}
function work(i = 0, id = -1) {
  let old = u.log[id];
  popup(
    old ? "עריכת אימון" : "הוספת אימון",
    '<form><label>תרגיל<select id="kind">' +
      options(i) +
      '</select></label><label>מספר חזרות</label><div dir="ltr" class="row"><button type="button" class="step" onclick="$(\'count\').stepDown()">' +
      icon(9) +
      '</button><input aria-label="מספר חזרות" type="number" inputmode="numeric" required min="1" max="99999" id="count" value="' +
      (old?.n || 10) +
      '"><button type="button" class="step" onclick="$(\'count\').stepUp()">' +
      icon(4) +
      '</button></div><label>תאריך אימון<input type="date" required min="1900-01-01" max="' +
      date() +
      '" id="day" value="' +
      (old?.d || date()) +
      '"></label><button class="main">שמירת אימון</button>' +
      (old
        ? '<button type="button" class="danger" onclick="removeEntry(' +
          id +
          ')">מחיקת אימון</button>'
        : "") +
      "</form>",
  );
  modal.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    let entry = {
        d: $("day").value,
        n: +$("count").value,
        i: +$("kind").value,
      },
      prev = stats;
    u.log[old ? id : u.log.length] = entry;
    modal.close();
    save();
  };
}
function removeEntry(id) {
  popup(
    "למחוק את האימון?",
    '<p>הנתונים והרצף יחושבו מחדש.</p><button class="danger" onclick="u.log.splice(' +
      id +
      ',1);modal.close();save()">אישור מחיקה</button>',
  );
}
function tick() {
  if (!u || busy) return;
  if (today !== date()) render();
  if (
    u.alarm &&
    new Date().toTimeString().slice(0, 5) >= u.alarm &&
    u.sent !== today &&
    !stats.days[today] &&
    !u.rest.includes(today) &&
    !document.hidden &&
    !modal.open
  ) {
    u.sent = today;
    save();
    popup(
      "תזכורת לאימון",
      '<p>רוצה לתעד פעילות היום?</p><button class="green" onclick="work()">הוספת אימון</button>',
    );
  }
}
const cup =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3H18V9A6 6 0 0 1 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V21M7 21H17"/></svg>';
const installButton =
  '<button class="tint" onclick="installHelp()">הוספה למסך הבית בטלפון ↗</button>';
let data,
  identity,
  version,
  board = [],
  busy = false,
  temporary = false,
  backup,
  oldProfiles = [],
  installEvent,
  start,
  attempt = 0;
const endpoint = "/api/fitness";
let local = true;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
});
function installHelp() {
  popup(
    "הוספה למסך הבית",
    "<h3>iPhone</h3><p>פתחו את הקישור ב־Safari, לחצו על שיתוף, בחרו ״הוספה למסך הבית״ והפעילו ״פתיחה כיישום אינטרנט״ אם האפשרות מוצגת.</p><br><h3>Android</h3><p>פתחו ב־Chrome, הקישו על ⋮ ובחרו ״הוספה למסך הבית״ ואז ״התקנה״ או ״יצירת קיצור דרך״.</p><p>סנכרון בין מכשירים זמין רק במצב שרת עם Google.</p>" +
      (installEvent
        ? '<button class="main" onclick="installEvent.prompt();modal.close()">התקנה</button>'
        : ""),
  );
}
function people() {
  if (local) return localPeople();
  popup(
    "החשבון שלי",
    '<p>הנתונים נשמרים בשרת של LevelUp לפי חשבון Google המחובר.</p><form><label>שם לתצוגה<input id="username" maxlength="18" required></label><button class="main">עדכון שם</button></form><br>' +
      installButton +
      '<br><a target="_top" href="/logout">יציאה מהחשבון</a>',
  );
  $("username").value = u.name;
  modal.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    let name = $("username").value.trim();
    if (!name) return;
    u.name = name;
    modal.close();
    save();
  };
}
function leaders() {
  let place = 0;
  return (
    '<div class="panel"><div class="line green">' +
    cup +
    "<h2>דירוג XP שבועי</h2></div><p>מיום ראשון, " +
    fmt(start) +
    " · לפי שעון " +
    (local ? "המכשיר" : "ישראל") +
    " · עד 100 נקודות ביום</p><p>" +
    (local ? "במצב מקומי הדירוג כולל רק פרופילים מהדפדפן הזה. " : "") +
    "רק משתתפים שבחרו להצטרף וצברו נקודות השבוע מופיעים בדירוג. מוצגים הכינוי והניקוד בלבד.</p><br>" +
    (u.alias
      ? '<div class="row wrap"><b>הכינוי שלי · ' +
        esc(u.alias) +
        '</b><button class="tint" onclick="u.alias=null;save()">יציאה מהדירוג</button></div>'
      : '<button class="main" onclick="join()">הצטרפות לדירוג</button>') +
    '</div><div class="section row"><h2>מובילי השבוע</h2><button class="green" onclick="refresh()">רענון</button></div><div class="panel">' +
    (board
      .map((b, i) => {
        if (!i || b.points !== board[i - 1].points) place = i + 1;
        return (
          '<div class="row entry"><div class="line"><span class="tile">' +
          place +
          "</span><bdi>" +
          esc(b.alias) +
          "</bdi>" +
          (b.alias === u.alias ? " (אני)" : "") +
          '</div><bdi class="green">' +
          b.points +
          " XP</bdi></div>"
        );
      })
      .join("") || '<p class="center">עדיין אין משתתפים עם פעילות השבוע</p>') +
    "</div>"
  );
}
function join() {
  popup(
    "הצטרפות לדירוג",
    '<p>הכינוי והניקוד השבועי יהיו גלויים למשתמשים עם גישה לאפליקציה. בחרו כינוי ללא פרטים מזהים.</p><form><label>כינוי · 2 עד 16 תווים<input required id="alias" pattern="[א-תa-zA-Z0-9_]{2,16}" maxlength="16" placeholder="אותיות, מספרים וקו תחתון"></label><button class="main">הצטרפות</button></form>',
  );
  modal.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    u.alias = $("alias").value;
    modal.close();
    save();
  };
}
function setRecord(r) {
  data = { people: [r], index: 0 };
  backup = structuredClone(r);
  render();
}
function access() {
  u = null;
  modal.close();
  $("head").innerHTML = "LevelUp";
  app.innerHTML =
    '<div class="panel section"><h2>כניסה ל־LevelUp</h2><p>השתמשו באותו חשבון בכל מכשיר. התחברו באמצעות Google כדי לסנכרן אימונים.</p><a class="main" target="_top" href="/login">התחברות עם Google</a></div>';
}
async function refresh() {
  if (local) {
    localBoard();
    return;
  }
  if (busy || modal.open) return;
  const n = ++attempt;
  try {
    let res = await fetch(endpoint, { cache: "no-store" });
    if (n !== attempt || modal.open) return;
    if (res.status === 401 || res.redirected) return access();
    if (!res.ok) throw Error();
    let x = await res.json();
    if (n !== attempt || modal.open) return;
    identity = x.identity;
    version = x.version;
    board = x.board;
    start = x.start;
    if (x.record) return setRecord(x.record);
    try {
      oldProfiles = JSON.parse(localStorage.levelUpV1 || "{}").people || [];
    } catch {}
    if (oldProfiles.length) {
      u = null;
      $("head").textContent = "LevelUp";
      app.innerHTML =
        '<div class="section panel"><h2>העברת אימונים לענן</h2><p>נמצאו פרופילים בדפדפן הזה. אפשר להעתיק פרופיל אחד לחשבון המחובר. המקור יישאר במכשיר. כדאי לבצע זאת לפני הפתיחה במכשיר נוסף.</p>' +
        oldProfiles
          .map(
            (p, i) =>
              '<button class="entry green" onclick="migrate(' +
              i +
              ')">ייבוא ' +
              esc(p.name) +
              " · " +
              p.log.length +
              " אימונים</button>",
          )
          .join("") +
        '<button onclick="migrate(-1)">התחלה ללא ייבוא</button></div>';
    } else setRecord({ name: x.name, log: [], rest: [] });
  } catch {
    if (!u)
      app.innerHTML =
        '<p>אין חיבור לנתוני החשבון.</p><button onclick="refresh()">ניסיון נוסף</button>';
    else msg("לא ניתן לרענן כרגע");
  }
}
function migrate(i) {
  const p = oldProfiles[i];
  setRecord(
    p
      ? { name: p.name, log: p.log, rest: p.rest, alarm: p.alarm }
      : { name: "מתאמן", log: [], rest: [] },
  );
  save();
}
async function save() {
  if (local) return localSave();
  if (busy) return;
  busy = true;
  msg("מעדכן…");
  attempt++;
  app.inert = true;
  $("head").inert = true;
  const prev = stats,
    updated = calc();
  let error = "",
    reset = false;
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-LevelUp": "save" },
      body: JSON.stringify({ record: u, identity, version }),
    });
    if (res.status === 409) {
      reset = true;
      error = "הנתונים השתנו במכשיר אחר. טוען מחדש, יש לחזור על הפעולה.";
    } else if (res.status === 422) error = "הכינוי תפוס, בחרו כינוי אחר";
    else if (!res.ok || res.redirected)
      error = "השינוי לא נשמר. בדקו את החיבור ואת התאריך ונסו שוב.";
    else {
      version = (await res.json()).version;
      backup = structuredClone(u);
    }
  } catch {
    error = "אין אישור שמירה. בדקו את היומן לפני ניסיון נוסף.";
  } finally {
    busy = false;
    app.inert = false;
    $("head").inert = false;
  }
  setRecord(backup);
  if (error) {
    msg(error);
    if (reset || !version) refresh();
    return;
  }
  let diff = updated.xp - prev.xp;
  msg(
    updated.lv > prev.lv
      ? "כל הכבוד! עלית לרמה " + updated.lv
      : "עודכן בענן ✓" + (diff > 0 ? " · נוספו " + diff + " XP" : ""),
  );
  if (page === 4) refresh();
}
setInterval(tick, 10000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});

function localPeople() {
  popup(
    "פרופילים במכשיר הזה",
    "<p>הנתונים נשמרים בדפדפן זה. כל מי שמשתמש בו יכול לעבור בין הפרופילים.</p>" +
      profiles.people
        .map(
          (p, i) =>
            '<div class="row entry"><button onclick="choose(' +
            i +
            ')">' +
            esc(p.name) +
            (i === profiles.index ? icon(6) : "") +
            '</button><button aria-label="שינוי שם" onclick="person(' +
            i +
            ')">' +
            icon(7) +
            "</button></div>",
        )
        .join("") +
      '<button class="green" onclick="person(-1)">+ פרופיל חדש</button>',
  );
}
function person(i) {
  popup(
    i < 0 ? "פרופיל חדש" : "שינוי שם",
    '<form><label>שם משתמש<input required maxlength="18" id="username"></label><button class="main">שמירה</button></form>',
  );
  let el = $("username");
  el.value = profiles.people[i]?.name || "";
  el.focus();
  modal.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    let name = el.value.trim();
    if (!name || profiles.people.some((p, j) => j !== i && p.name === name)) {
      el.setCustomValidity("יש לבחור שם ייחודי");
      el.reportValidity();
      el.oninput = () => el.setCustomValidity("");
      return;
    }
    if (i < 0) i = profiles.people.push({ name, log: [], rest: [] }) - 1;
    else profiles.people[i].name = name;
    choose(i);
  };
}
function choose(i) {
  modal.close();
  page = 0;
  filter = -1;
  profiles.index = i;
  u = profiles.people[i];
  localSave();
  scrollTo(0, 0);
}
let profiles;
function localBoard() {
  const now = date();
  start = shift(now, -new Date(now + "T12:00").getDay());
  board = profiles.people
    .filter((p) => p.alias)
    .map((p) => ({ alias: p.alias, points: Scoring.weekly(p.log, start, now) }))
    .filter((p) => p.points)
    .sort((a, b) => b.points - a.points);
  setRecord(profiles.people[profiles.index]);
}
function localSave() {
  const old = stats;
  if (u.alias && profiles.people.some((p) => p !== u && p.alias === u.alias)) {
    u.alias = null;
    msg("הכינוי תפוס");
    return;
  }
  profiles.people[profiles.index] = u;
  try {
    localStorage.levelUpV1 = JSON.stringify(profiles);
    temporary = false;
  } catch {
    temporary = true;
  }
  localBoard();
  if (temporary) return msg("לא ניתן לשמור בדפדפן הזה");
  const diff = stats.xp - old.xp;
  msg(
    stats.lv > old.lv
      ? "עלית לרמה " + stats.lv
      : "נשמר במכשיר ✓" + (diff > 0 ? " · נוספו " + diff + " XP" : ""),
  );
}
async function boot() {
  if (location.protocol !== "file:") {
    try {
      let r = await fetch("./mode.json", { cache: "no-store" });
      if (r.ok) local = !(await r.json()).cloud;
    } catch {}
  }
  if (!local) return refresh();
  try {
    profiles = JSON.parse(localStorage.levelUpV1 || "null");
  } catch {
    temporary = true;
  }
  if (!profiles?.people?.length)
    profiles = { index: 0, people: [{ name: "מתאמן", log: [], rest: [] }] };
  localBoard();
}
boot();
