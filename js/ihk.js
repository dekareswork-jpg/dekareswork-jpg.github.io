/* IHK-Prüfungsfinder – Termine, Fristen & Gebühren sind BEISPIELDATEN (vor Livebetrieb je IHK pflegen) */
(function () {
  "use strict";
  const pad = (n) => String(n).padStart(2, "0");
  const MON = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
  const WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const toWeekday = (d) => { const x = new Date(d); while (x.getDay() === 0 || x.getDay() === 6) x.setDate(x.getDate() + 1); return x; };
  const fmt = (d) => pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear();
  const daysBetween = (a, b) => Math.round((b - a) / 86400000);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Echte IHK-Namen und Websites – Termine, Fristen und Gebühren sind Beispielwerte (Demo)
  const IHKS = [
    ["IHK Niederrhein", "Duisburg", "NRW", "https://www.ihk-niederrhein.de"],
    ["IHK Köln", "Köln", "NRW", "https://www.ihk-koeln.de"],
    ["IHK Nord Westfalen", "Münster", "NRW", "https://www.ihk-nordwestfalen.de"],
    ["IHK zu Dortmund", "Dortmund", "NRW", "https://www.ihk-dortmund.de"],
    ["IHK Berlin", "Berlin", "Berlin", "https://www.ihk-berlin.de"],
    ["Handelskammer Hamburg", "Hamburg", "Hamburg", "https://www.hk24.de"],
    ["IHK für München und Oberbayern", "München", "Bayern", "https://www.ihk-muenchen.de"],
    ["IHK Nürnberg für Mittelfranken", "Nürnberg", "Bayern", "https://www.ihk-nuernberg.de"],
    ["IHK Frankfurt am Main", "Frankfurt", "Hessen", "https://www.frankfurt-main.ihk.de"],
    ["IHK Region Stuttgart", "Stuttgart", "Baden-Württemberg", "https://www.ihk.de/stuttgart"],
    ["IHK Hannover", "Hannover", "Niedersachsen", "https://www.ihk.de/hannover"],
    ["IHK Dresden", "Dresden", "Sachsen", "https://www.ihk.de/dresden"]
  ];
  const TYPES = {
    beschl: { label: "Beschleunigte Grundqualifikation", short: "Beschl. GQ · Theorie 90 Min.", fee: [135, 165, 149, 158, 142] },
    gq: { label: "Grundqualifikation", short: "GQ · Theorie 240 Min. + Praxis", fee: [389, 420, 405, 398, 445] }
  };
  const EXAMS = [];
  IHKS.forEach(([ihk, city, bl, url], i) => {
    [[9 + i * 3, "beschl", "Lkw"], [30 + i * 5, "beschl", i % 3 === 0 ? "Bus" : "Lkw"], [58 + i * 4, i % 2 ? "gq" : "beschl", i % 4 === 1 ? "Lkw & Bus" : "Lkw"]].forEach(([off, type, veh], k) => {
      const date = toWeekday(addDays(today, off));
      const deadline = addDays(date, -28);
      EXAMS.push({
        ihk, city, bl, url, type, veh, date, deadline,
        time: k === 1 ? "13:00" : "09:00",
        fee: TYPES[type].fee[(i + k) % 5],
        langs: ["Deutsch"],
        seats: (i * 7 + k * 3) % 11
      });
    });
  });
  EXAMS.sort((a, b) => a.date - b.date);

  const CENTERS = [
    { name: "Westermann Berufskraftfahrerschule", city: "Leverkusen", img: "truck", start: 12, mode: "Vollzeit · 4 Wochen", price: 3290, veh: "Lkw", langs: ["Deutsch", "Türkisch"], gutschein: true },
    { name: "Rheinfahrt Duisburg – BKF-Akademie", city: "Duisburg", img: "actros", start: 19, mode: "Teilzeit · 8 Wochen (abends)", price: 3150, veh: "Lkw", langs: ["Deutsch", "Türkisch", "Arabisch"], gutschein: true },
    { name: "Elbwelle Profi-Fahrschule", city: "Hamburg", img: "fsbus", start: 26, mode: "Vollzeit · 4 Wochen", price: 3490, veh: "Bus", langs: ["Deutsch", "Englisch"], gutschein: true },
    { name: "Spree BKF-Zentrum", city: "Berlin", img: "cab", start: 8, mode: "Vollzeit · 4 Wochen", price: 3380, veh: "Lkw & Bus", langs: ["Deutsch", "Türkisch", "Polnisch"], gutschein: true },
    { name: "Isar Logistik-Akademie", city: "München", img: "autobahn", start: 33, mode: "Wochenende · 10 Wochen", price: 3590, veh: "Lkw", langs: ["Deutsch", "Kroatisch"], gutschein: false },
    { name: "Main Bus & Truck Schule", city: "Frankfurt", img: "bus", start: 15, mode: "Vollzeit · 4 Wochen", price: 3260, veh: "Bus", langs: ["Deutsch", "Rumänisch"], gutschein: true }
  ];
  const TR = [
    { name: "IHK-Vorbereitung auf Türkisch (Abendkurs)", by: "Rheinfahrt Duisburg", city: "Duisburg", img: "actros", fmt: "Präsenz · Di + Do 18–21 Uhr", price: 290, text: "Prüfungsfragen auf Deutsch, Erklärungen auf Türkisch. Fachbegriffe-Heft DE/TR inklusive." },
    { name: "Online-Prüfungstrainer DE/TR", by: "Fahrschulescope", city: "Online", img: "tacho", fmt: "jederzeit, auch am Handy", price: 39, text: "Übungsbögen im Original-Format mit türkischer Erklärung zu jeder Antwort und Zeitmodus 90 Min." },
    { name: "Wochenend-Crashkurs Fachdeutsch", by: "Spree BKF-Zentrum", city: "Berlin", img: "cab", fmt: "Sa + So · 2 Wochenenden", price: 249, text: "Lenk- und Ruhezeiten, Ladungssicherung, Sozialvorschriften – gezielt auf die 90-Minuten-Prüfung." },
    { name: "Einzelcoaching mit Lernplan", by: "Westermann Leverkusen", city: "Leverkusen", img: "truck", fmt: "Präsenz oder Video · 5 × 90 Min.", price: 349, text: "Persönlicher Lernplan bis zum Prüfungstermin, Probeprüfung unter Echtbedingungen." }
  ];
  const IMG = (k) => "/img/pro/" + k + ".webp";


  const lang = () => (window.FS_I18N ? window.FS_I18N.getLang() : "de");
  const loc = () => ({ de: "de-DE", en: "en-GB", tr: "tr-TR", ar: "ar", uk: "uk-UA", ru: "ru-RU", ro: "ro-RO", pl: "pl-PL", hr: "hr-HR" }[lang()] || "de-DE");
  const dmy = (d) => { try { return d.toLocaleDateString(loc(), { day: "2-digit", month: "2-digit", year: "numeric" }); } catch { return fmt(d); } };
  const mon = (d) => { try { return d.toLocaleDateString(loc(), { month: "short" }).replace(".", ""); } catch { return MON[d.getMonth()]; } };
  const wday = (d) => { try { return d.toLocaleDateString(loc(), { weekday: "short" }); } catch { return WD[d.getDay()]; } };
  const eur = (n) => { try { return n.toLocaleString(loc()) + " €"; } catch { return n + " €"; } };
  const tt = (s) => (window.FS_I18N && lang() !== "de" ? window.FS_I18N.translateText(s, lang()) : s);

  const st = { q: "", type: "", veh: "", open: true };
  const $ = (id) => document.getElementById(id);

  function heroNext() {
    const n = EXAMS.find((e) => e.deadline >= today);
    if (!n) return;
    const left = daysBetween(today, n.deadline);
    $("heroNext").innerHTML = "<span>" + tt("Nächste offene Prüfung:") + "</span> <b>" + wday(n.date) + ", " + dmy(n.date) + "</b> · " + esc(n.ihk) + " · <span>" + tt("Anmeldeschluss in") + "</span> <b>" + left + " " + tt(left === 1 ? "Tag" : "Tagen") + "</b>";
  }

  function ticket(e, i) {
    const left = daysBetween(today, e.deadline);
    const closed = left < 0;
    const urgent = !closed && left <= 7;
    const pct = closed ? 100 : Math.max(6, Math.min(100, Math.round((left / 42) * 100)));
    const col = closed ? "#94A3B8" : left <= 7 ? "var(--crit)" : left <= 14 ? "var(--amb)" : "var(--grn)";
    return '<article class="ticket' + (closed ? " closed" : "") + (urgent ? " urgent" : "") + '" style="animation-delay:' + Math.min(i, 10) * 40 + 'ms">' +
      '<div class="date" data-no-i18n><span>' + esc(mon(e.date)) + "</span><b>" + pad(e.date.getDate()) + "</b><small>" + esc(wday(e.date)) + " · " + e.time + "</small></div>" +
      '<div class="mid"><h3>' + esc(e.ihk) + '</h3><div class="where"><span>Prüfungsort</span> ' + esc(e.city) + " · " + esc(e.bl) + " · " + (e.seats ? "<span>Noch " + e.seats + " Plätze</span>" : "<span>Warteliste</span>") + "</div>" +
      '<div class="ih-tags"><span class="ih-tag t-type">' + TYPES[e.type].short + '</span><span class="ih-tag">' + esc(e.veh) + '</span><span class="ih-tag t-fee"><span>Gebühr</span> ' + eur(e.fee) + '</span><span class="ih-tag t-lang"><span>Prüfungssprache:</span> <span>' + e.langs.join(", ") + "</span></span></div></div>" +
      '<div class="side"><div class="ring" style="--p:' + pct + ";--c:" + col + '"><div><span><b>' + (closed ? "✕" : left) + "</b><small>" + (closed ? "" : left === 1 ? "Tag" : "Tage") + "</small></span></div></div>" +
      '<div class="dl">' + (closed ? "Anmeldung geschlossen" : "<span>Anmeldeschluss</span> " + dmy(e.deadline)) + "</div>" +
      (closed ? '<a class="btn-x btn-ink btn-sm" href="/platz-alarm.html">🔔 <span>Nächsten Termin melden</span></a>'
              : '<a class="btn-x btn-yel btn-sm" href="' + e.url + '" target="_blank" rel="noopener"><span>Online anmelden</span> <span class="arr">↗</span></a>') +
      "</div></article>";
  }

  function render() {
    const q = st.q.trim().toLowerCase();
    let list = EXAMS.filter((e) => (!st.type || e.type === st.type) && (!st.veh || e.veh.includes(st.veh)) && (!st.open || e.deadline >= today));
    let info = "Bundesweit · sortiert nach Datum";
    if (q) {
      const hit = list.filter((e) => (e.city + " " + e.bl + " " + e.ihk).toLowerCase().includes(q));
      if (hit.length) { list = hit; info = "Treffer für deine Suche"; } else info = "Keine IHK gefunden – alle Termine bundesweit";
    }
    $("resInfo").textContent = info;
    $("resCount").innerHTML = list.length + " <span>Prüfungstermine</span>";
    $("tickets").innerHTML = list.map(ticket).join("") || "<p>Keine Termine mit diesen Filtern.</p>";
    $("nExams").textContent = list.length;
  }

  function renderLists() {
    $("centers").innerHTML = CENTERS.map((c) => {
      const s = toWeekday(addDays(today, c.start));
      return '<article class="ih-card"><div class="ph"><img src="' + IMG(c.img) + '" alt="" loading="lazy"><span class="flag">140 Std. · inkl. 10 Std. Fahrpraxis</span></div><div class="bd"><h3>' + esc(c.name) + '</h3><div class="meta">' + esc(c.city) + " · " + esc(c.veh) + " · " + esc(c.mode) + '</div><div class="ih-tags"><span class="ih-tag t-type"><span>Start</span> ' + dmy(s) + "</span>" + (c.gutschein ? '<span class="ih-tag t-fee">Bildungsgutschein / AZAV</span>' : "") + c.langs.map((l) => '<span class="ih-tag t-lang">' + l + "</span>").join("") + '</div><div class="row"><span class="price">' + eur(c.price) + '</span><a class="btn-x btn-ink btn-sm" href="/kod95.html"><span>Platz anfragen</span> <span class="arr">→</span></a></div></div></article>';
    }).join("");
    $("trList").innerHTML = TR.map((c) => '<article class="ih-card"><div class="ph"><img src="' + IMG(c.img) + '" alt="" loading="lazy"><span class="flag" style="background:#E30A17;color:#fff">Vorbereitung auf Türkisch</span></div><div class="bd"><h3>' + esc(c.name) + '</h3><div class="meta">' + esc(c.by) + " · " + esc(c.city) + " · " + esc(c.fmt) + '</div><p style="margin:0;font-size:14px">' + esc(c.text) + '</p><div class="row"><span class="price">' + eur(c.price) + '</span><a class="btn-x btn-yel btn-sm" href="/service-center.html"><span>Jetzt anmelden</span> <span class="arr">→</span></a></div></div></article>').join("");
  }

  function boot() {
    if (!$("tickets")) return;
    $("fQ").addEventListener("input", (e) => { st.q = e.target.value; render(); });
    $("fVeh").addEventListener("change", (e) => { st.veh = e.target.value; render(); });
    $("fOpen").addEventListener("change", (e) => { st.open = e.target.checked; render(); });
    document.querySelectorAll("#fType button").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll("#fType button").forEach((x) => x.classList.toggle("on", x === b));
      st.type = b.dataset.v; render();
    }));
    $("finder").addEventListener("submit", (e) => { e.preventDefault(); render(); $("tabsBar").scrollIntoView({ behavior: "smooth" }); });
    document.querySelectorAll(".tabs button").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll(".tabs button").forEach((x) => x.classList.toggle("on", x === b));
      document.querySelectorAll(".pane").forEach((p) => p.classList.toggle("on", p.id === b.dataset.p));
      const bar = $("tabsBar");
      if (bar.getBoundingClientRect().top < 72) window.scrollTo({ top: bar.offsetTop - 68, behavior: "smooth" });
    }));
    const all = () => { heroNext(); render(); renderLists(); };
    all();
    window.addEventListener("fs:langchange", all);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
