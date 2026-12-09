(function () {
  "use strict";

  const DATA = window.FS_DATA || { classes: [], languages: [], bundeslaender: {}, topCities: [] };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const eur = (n) => (n ? Number(n).toLocaleString("de-DE", { maximumFractionDigits: 0 }) + " €" : "Preis folgt");

  const sessionId = (() => {
    try {
      let id = sessionStorage.getItem("fs-sid");
      if (!id) { id = "s_" + Math.random().toString(36).slice(2, 10); sessionStorage.setItem("fs-sid", id); }
      return id;
    } catch { return "s_anon"; }
  })();

  let selectedMap = new Map(); // id -> school object
  try {
    const raw = JSON.parse(sessionStorage.getItem("fs-compare-objs") || "[]") || [];
    for (const s of raw) if (s && s.id) selectedMap.set(s.id, s);
  } catch {}

  const schoolCache = new Map();
  if (window.FS_BOOT && Array.isArray(window.FS_BOOT.partners)) {
    for (const s of window.FS_BOOT.partners) schoolCache.set(s.id, s);
  }
  function rememberSchools(list) {
    for (const s of list || []) if (s && s.id) schoolCache.set(s.id, s);
  }
  function getCachedSchool(id) {
    return selectedMap.get(id) || schoolCache.get(id) || null;
  }
  const quoteClassSet = new Set(["B"]);
  const quoteLangSet = new Set(["Deutsch"]);

  function renderQuoteClassOptions(classesList) {
    const clsBox = document.getElementById("rClassPicker");
    if (!clsBox) return;
    const list = classesList && classesList.length ? classesList : DATA.classes;
    clsBox.innerHTML = list.map((c) =>
      `<button type="button" class="m-pick-btn" data-m-cls="${esc(c.id)}" aria-pressed="false" data-no-i18n>${esc(c.name)}</button>`
    ).join("");
  }

  function renderQuoteLangOptions(langsList, emptyAsAny = false) {
    const langBox = document.getElementById("rLangPicker");
    if (!langBox) return;
    if (langsList && langsList.length) {
      langBox.innerHTML = langsList.map((l) =>
        `<button type="button" class="m-pick-btn is-lang" data-m-lang="${esc(l)}" aria-pressed="false">${FLAG_SVG[l] || DEFAULT_FLAG_SVG}<span>${esc(l)}</span></button>`
      ).join("");
      return;
    }
    if (emptyAsAny) {
      langBox.innerHTML = `<button type="button" class="m-pick-btn is-lang on" data-m-lang="" aria-pressed="true">${DEFAULT_FLAG_SVG}<span>Alle Sprachen</span></button>`;
      return;
    }
    langBox.innerHTML = DATA.languages.map((l) =>
      `<button type="button" class="m-pick-btn is-lang" data-m-lang="${esc(l)}" aria-pressed="false">${FLAG_SVG[l] || DEFAULT_FLAG_SVG}<span>${esc(l)}</span></button>`
    ).join("");
  }

  function syncQuotePickers() {
    const rClassEl = document.getElementById("rClass");
    const rClassCnt = document.getElementById("rClassCount");
    const clsBox = document.getElementById("rClassPicker");
    if (clsBox) {
      clsBox.querySelectorAll("[data-m-cls]").forEach((btn) => {
        const on = quoteClassSet.has(btn.getAttribute("data-m-cls"));
        btn.classList.toggle("on", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    const clsArr = [...quoteClassSet];
    if (rClassEl) rClassEl.value = clsArr.join(", ");
    if (rClassCnt) rClassCnt.textContent = clsArr.length ? `(${clsArr.join(", ")})` : "";

    const rLangEl = document.getElementById("rLang");
    const rLangCnt = document.getElementById("rLangCount");
    const langBox = document.getElementById("rLangPicker");
    if (langBox) {
      langBox.querySelectorAll("[data-m-lang]").forEach((btn) => {
        const val = btn.getAttribute("data-m-lang");
        const on = val === "" ? !quoteLangSet.size : quoteLangSet.has(val);
        btn.classList.toggle("on", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    const langArr = [...quoteLangSet];
    if (rLangEl) rLangEl.value = langArr.join(", ");
    if (rLangCnt) rLangCnt.textContent = langArr.length ? `(${langArr.length})` : "";
  }

  function saveSelected() {
    try { sessionStorage.setItem("fs-compare-objs", JSON.stringify([...selectedMap.values()])); } catch {}
  }

  function getSearchPrefs() {
    let saved = {};
    try { saved = JSON.parse(sessionStorage.getItem("fs-search-prefs") || "{}") || {}; } catch {}
    const qp = new URLSearchParams(location.search);
    const fromUrl = {};
    if (qp.has("stadt")) fromUrl.stadt = qp.get("stadt") || "";
    if (qp.has("bl")) fromUrl.bl = (qp.get("bl") || "").toUpperCase();
    if (qp.has("umkreis")) fromUrl.umkreis = qp.get("umkreis") || "15";
    if (qp.has("klasse")) fromUrl.klasse = qp.get("klasse") || "";
    if (qp.has("sprache")) fromUrl.sprache = qp.get("sprache") || "";
    if (qp.get("ums") === "1") fromUrl.antrag = "ums";
    else if (qp.get("antrag") === "neu") fromUrl.antrag = "neu";
    if (qp.get("automatik") === "1") fromUrl.getriebe = "automatik";
    else if (qp.get("getriebe") === "manuell") fromUrl.getriebe = "manuell";
    if (qp.has("erstehilfe")) fromUrl.erstehilfe = qp.get("erstehilfe") || "";
    return { ...saved, ...fromUrl };
  }

  function saveSearchPrefs(partial = {}) {
    try {
      const cur = getSearchPrefs();
      const next = { ...cur, ...partial };
      sessionStorage.setItem("fs-search-prefs", JSON.stringify(next));
      return next;
    } catch { return partial; }
  }

  function getContactPrefs() {
    try { return JSON.parse(sessionStorage.getItem("fs-contact-prefs") || "{}") || {}; } catch { return {}; }
  }

  function saveContactPrefs(partial = {}) {
    try {
      const cur = getContactPrefs();
      const next = { ...cur, ...partial };
      sessionStorage.setItem("fs-contact-prefs", JSON.stringify(next));
      return next;
    } catch { return partial; }
  }

  function clsName(id) {
    const f = DATA.classes.find((c) => c.id === id);
    return f ? f.name : id;
  }

  function fmtSlot(t) {
    const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(String(t || ""));
    if (!m) return t;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    const wd = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][d.getDay()] || "";
    return `${wd}, ${m[3]}.${m[2]}.${m[1]} · ${m[4]}:${m[5]} Uhr`;
  }

  // ---------- Shared Navbar, Footer & Compare / Quote Dialogs ----------
  function mountSharedChrome() {
    const headerHost = document.getElementById("siteHeader");
    if (headerHost) {
      const curPath = location.pathname.split("/").pop() || "index.html";
      const navA = (href, i18nKey, text) => `<a href="/${href}" class="${curPath === href ? "active" : ""}" data-i18n="${i18nKey}">${text}</a>`;
      const langs = (window.FS_I18N && window.FS_I18N.LANGS) || [["de", "DE", "Deutsch"]];
      const curLang = window.FS_I18N ? window.FS_I18N.getLang() : "de";
      const curCode = (langs.find((l) => l[0] === curLang) || langs[0])[1];

      headerHost.className = "navbar";
      headerHost.innerHTML = `
        <div class="container nav-inner">
          <a class="brand" href="/index.html" aria-label="Fahrschulescope Startseite">
            <span>fahrschule<b>scope</b></span>
          </a>
          <nav class="nav-links" aria-label="Hauptnavigation">
            ${navA("suche.html", "nav_search", "Fahrschule finden")}
            ${navA("kod95.html", "nav_code95", "Code 95")}
            ${navA("dokumente.html", "nav_docs", "Dokumente")}
            ${navA("wissen.html", "nav_knowledge", "Wissen")}
            ${navA("service-center.html", "nav_service", "Service Center")}
            ${navA("fahrschulen.html", "nav_schools", "Für Fahrschulen")}
          </nav>
          <div class="nav-cta">
            <div class="lang-wrap" id="fsLangWrap">
              <button class="lang-btn" type="button" id="fsLangBtn">${esc(curCode)} &#9662;</button>
              <div class="lang-pop" id="fsLangPop" hidden>
                <div class="lang-grid">
                  ${langs.map(([code, short, label]) => `<button type="button" class="lang-opt ${code === curLang ? "on" : ""}" data-lang="${code}"><span>${esc(short)}</span> ${esc(label)}</button>`).join("")}
                </div>
              </div>
            </div>
            <a class="btn btn-ghost-dark btn-sm" href="/mein-bereich.html">Mein Bereich</a>
            <a class="btn btn-ghost-dark btn-sm" href="/kurs-panel.html">Kurs-Login</a>
            <a class="btn btn-primary btn-sm" href="/suche.html" data-i18n="search_btn">Fahrschule finden</a>
            <a class="mob-search-btn" href="/suche.html" aria-label="Fahrschule finden">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </a>
            <button class="mob-toggle" type="button" id="mobMenuBtn" aria-label="Menü" aria-expanded="false" aria-controls="mobDrawer">&#9776;</button>
          </div>
        </div>
        <div class="mob-drawer" id="mobDrawer">
          <a href="/suche.html">Fahrschule finden</a>
          <a href="/kod95.html">Code 95 Kurse &amp; Prüfungen</a>
          <a href="/fuehrerschein.html">Dein Weg (Erste Hilfe &amp; Amt)</a>
          <a href="/dokumente.html">Document Center (Vorlagen)</a>
          <a href="/wissen.html">Wissensdatenbank &amp; Videos</a>
          <a href="/service-center.html">Service Center (Begleitung &amp; Übersetzung)</a>
          <a href="/platz-alarm.html">Platz-Alarm</a>
          <a href="/kosten.html">Kostenrechner Klasse B</a>
          <a href="/mein-bereich.html">Mein Bereich (Basic / Pro / Ultra)</a>
          <a href="/fahrschulen.html">Für Fahrschulen (Business-Tarife)</a>
          <a href="/kurs-panel.html">Fahrschul-Login &amp; Self-Service</a>
          <a href="/cockpit.html">Admin Cockpit</a>
          <a href="/demos/slowroads/">Fahrsimulator</a>
          <div class="mob-drawer-cta">
            <a class="btn btn-ghost-dark btn-sm" href="/mein-bereich.html">Mein Bereich</a>
            <a class="btn btn-primary btn-sm" href="/kurs-panel.html">Kurs-Login</a>
          </div>
        </div>
      `;

      const mobBtn = document.getElementById("mobMenuBtn");
      const mobDrawer = document.getElementById("mobDrawer");
      const lBtn = document.getElementById("fsLangBtn");
      const lPop = document.getElementById("fsLangPop");
      const closeMobDrawer = () => {
        if (!mobDrawer || !mobBtn) return;
        mobDrawer.classList.remove("open");
        mobBtn.setAttribute("aria-expanded", "false");
        mobBtn.innerHTML = "&#9776;";
      };
      if (mobBtn && mobDrawer) {
        mobBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const willOpen = !mobDrawer.classList.contains("open");
          if (lPop) lPop.hidden = true;
          mobDrawer.classList.toggle("open", willOpen);
          mobBtn.setAttribute("aria-expanded", String(willOpen));
          mobBtn.innerHTML = willOpen ? "&#10005;" : "&#9776;";
        });
        mobDrawer.addEventListener("click", (e) => {
          if (e.target.closest("a")) closeMobDrawer();
        });
        document.addEventListener("click", (e) => {
          if (!headerHost.contains(e.target)) closeMobDrawer();
        });
        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape") {
            closeMobDrawer();
            if (lPop) lPop.hidden = true;
          }
        });
      }

      if (lBtn && lPop) {
        lBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          closeMobDrawer();
          lPop.hidden = !lPop.hidden;
        });
        lPop.addEventListener("click", (e) => {
          const opt = e.target.closest("[data-lang]");
          if (!opt) return;
          const code = opt.getAttribute("data-lang");
          if (window.FS_I18N) window.FS_I18N.applyLang(code);
          const found = langs.find((l) => l[0] === code);
          if (found) lBtn.innerHTML = `${esc(found[1])} &#9662;`;
          lPop.querySelectorAll(".lang-opt").forEach((b) => b.classList.toggle("on", b.getAttribute("data-lang") === code));
          lPop.hidden = true;
        });
        document.addEventListener("click", () => { lPop.hidden = true; });
      }
    }

    const footerHost = document.getElementById("siteFooter");
    if (footerHost) {
      const blLinks = Object.entries(DATA.bundeslaender).map(([code, name]) =>
        `<a href="/suche.html?bl=${encodeURIComponent(code)}">${esc(name)}</a>`
      ).join(" &middot; ");

      footerHost.className = "site-footer";
      footerHost.innerHTML = `
        <div class="container">
          <div class="foot-grid">
            <div>
              <a class="brand" href="/index.html">
                <span>fahrschule<b>scope</b></span>
              </a>
              <p style="color:var(--muted); font-size:0.9rem; margin-top:12px; max-width:34ch;">
                Das unabhängige Verzeichnis für über 8.700 Fahrschulen in ganz Deutschland. Für Fahrschüler kostenlos.
              </p>
            </div>
            <div>
              <p class="foot-h">Fahrschüler</p>
              <ul>
                <li><a href="/suche.html">Fahrschule finden</a></li>
                <li><a href="/kod95.html">Code 95 Kurse &amp; Prüfungen</a></li>
                <li><a href="/fuehrerschein.html">Dein Weg zum Führerschein</a></li>
                <li><a href="/dokumente.html">Document Center</a></li>
                <li><a href="/wissen.html">Wissensdatenbank</a></li>
                <li><a href="/service-center.html">Service Center</a></li>
                <li><a href="/mein-bereich.html">Mein Bereich (Basic / Pro / Ultra)</a></li>
              </ul>
            </div>
            <div>
              <p class="foot-h">Fahrschulen (Business)</p>
              <ul>
                <li><a href="/fahrschulen.html">Business Basic / Pro / Ultra</a></li>
                <li><a href="/kurs-panel.html">Fahrschul-Login &amp; Profil bearbeiten</a></li>
                <li><a href="/fahrschulen.html#anmelden">Fahrschule eintragen / übernehmen</a></li>
                <li><a href="/plaetze.html">Freie Plätze melden</a></li>
                <li><a href="/cockpit.html">Admin Cockpit</a></li>
                <li><a href="/teilnahmebedingungen.html">Teilnahmebedingungen</a></li>
              </ul>
            </div>
            <div>
              <p class="foot-h">Große Städte &amp; Info</p>
              <ul>
                <li><a href="/fahrschule.html?stadt=Berlin">Fahrschule Berlin</a></li>
                <li><a href="/fahrschule.html?stadt=Hamburg">Fahrschule Hamburg</a></li>
                <li><a href="/fahrschule.html?stadt=M%C3%BCnchen">Fahrschule München</a></li>
                <li><a href="/fahrschule.html?stadt=K%C3%B6ln">Fahrschule Köln</a></li>
                <li><a href="/staedte.html"><b>Alle Städte &rarr;</b></a></li>
                <li><a href="/ueber-uns.html">Über uns</a> &middot; <a href="/kontakt.html">Kontakt</a></li>
              </ul>
            </div>
          </div>
          <div class="foot-bl">
            <p class="foot-h" style="margin-bottom:6px;">Fahrschulen nach Bundesland</p>
            <p>${blLinks}</p>
          </div>
          <div class="foot-bottom">
            <span>&copy; 2026 Fahrschulescope · Kontakt: info@fahrschulescope.de</span>
            <span><a href="/impressum.html">Impressum</a> &middot; <a href="/datenschutz.html">Datenschutz</a> &middot; <a href="/teilnahmebedingungen.html">AGB</a></span>
          </div>
        </div>
      `;
    }

    if (!document.body.classList.contains("no-compare-ui") && !document.getElementById("quoteBar")) {
      document.body.insertAdjacentHTML("beforeend", `
        <div class="quote-bar" id="quoteBar" hidden>
          <div class="quote-chips" id="quoteChips"></div>
          <div class="quote-actions">
            <button class="btn btn-soft btn-sm" type="button" id="compareOpenBtn" style="color:var(--ink);">Vergleichen</button>
            <button class="btn btn-coral btn-sm" type="button" id="openQuoteModalBtn">Anfrage senden</button>
          </div>
        </div>

        <dialog id="compareDialog">
          <div class="modal-body" style="max-width:780px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:14px;">
              <div><div class="sec-kicker" style="margin:0;">Direktvergleich</div><h3 style="font-size:1.3rem;">Fahrschulen im Vergleich</h3></div>
              <button class="btn btn-soft btn-sm" type="button" onclick="document.getElementById('compareDialog').close()">Schließen</button>
            </div>
            <div class="table-wrap"><table id="cmpTable"></table></div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; margin-top:16px; gap:10px;">
              <small style="color:var(--subtle);">Preise Klasse B laut Fahrschule.</small>
              <button class="btn btn-coral" type="button" id="cmpAskBtn">Anfrage an ausgewählte senden &rarr;</button>
            </div>
          </div>
        </dialog>

        <dialog id="quoteDialog">
          <div class="modal-body">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
              <div>
                <div class="sec-kicker" id="reqKicker" style="margin:0;">Kostenlose Anfrage</div>
                <h3 id="reqTitle" style="font-size:1.28rem;">Anfrage senden</h3>
              </div>
              <button class="btn btn-soft btn-sm" type="button" onclick="document.getElementById('quoteDialog').close()">Schließen</button>
            </div>
            <p id="reqSchool" style="font-size:0.88rem; color:var(--primary); font-weight:700; margin-bottom:10px;"></p>
            <div id="reqPrefillSummary" hidden class="form-msg ok" style="margin:0 0 12px; font-size:0.82rem; padding:9px 12px;"></div>
            <div id="reqNote" hidden class="form-msg" style="background:var(--coral-soft); color:#9A3412; border:1px solid rgba(249,115,22,0.3); margin:0 0 12px;"></div>
            <form id="reqForm" style="display:grid; gap:11px;" novalidate>
              <input type="hidden" name="type" value="anfrage" />
              <div class="hp" aria-hidden="true"><label>Website<input name="website_hp" tabindex="-1" autocomplete="off" /></label></div>
              <input type="hidden" name="school_id" id="reqSchoolKey" />

              <div id="slotWrap" class="field" hidden>
                <label for="rSlot">Termin für Infogespräch oder Probestunde (optional)</label>
                <select id="rSlot" name="slot"></select>
              </div>

              <div class="field">
                <label>Führerschein * <span id="rClassCount" style="color:var(--primary);font-weight:800;" data-no-i18n></span></label>
                <input type="hidden" id="rClass" name="class" required value="B" />
                <div class="modal-multi-grid" id="rClassPicker" role="group" aria-label="Führerscheinklassen"></div>
              </div>
              <div class="field">
                <label>Wunschsprache <span id="rLangCount" style="color:var(--primary);font-weight:800;" data-no-i18n></span></label>
                <input type="hidden" id="rLang" name="language" value="Deutsch" />
                <div class="modal-multi-grid is-langs" id="rLangPicker" role="group" aria-label="Unterrichtssprachen"></div>
              </div>
              <div class="grid-2">
                <div class="field"><label for="rGear">Getriebe</label><select id="rGear" name="gear"><option value="Egal">Egal</option><option value="Automatik">Automatik / B197</option><option value="Schaltwagen">Schaltwagen</option></select></div>
                <div class="field"><label for="rStart">Startwunsch</label><select id="rStart" name="start"><option value="So schnell wie möglich">So schnell wie möglich</option><option value="In 1–2 Monaten">In 1–2 Monaten</option><option value="In 3–6 Monaten">In 3–6 Monaten</option><option value="Ich informiere mich nur">Ich informiere mich nur</option></select></div>
              </div>
              <div class="grid-2">
                <div class="field"><label for="rAntrag">Antragsart</label><select id="rAntrag" name="application_type"><option value="">Bitte wählen</option><option value="Ersterwerb">Ersterwerb (zum ersten Mal)</option><option value="Umschreibung">Umschreibung (Führerscheinwechsel)</option></select></div>
                <div class="field"><label for="rFirstAid">Erste-Hilfe-Kurs</label><select id="rFirstAid" name="first_aid"><option value="">Bitte wählen</option><option value="Ja, benötigt">Ja, Erste-Hilfe-Kurs benötigt</option><option value="Vorhanden">Nein, Nachweis bereits vorhanden</option></select></div>
              </div>
              <div class="grid-2">
                <div class="field"><label for="rName">Vor- und Nachname *</label><input id="rName" name="name" required autocomplete="name" placeholder="z. B. Lukas Weber" /></div>
                <div class="field"><label for="rAge">Alter *</label><select id="rAge" name="age" required><option value="">Bitte wählen</option><option value="15">15</option><option value="16">16</option><option value="17">17</option><option value="18–20">18–20</option><option value="21–25">21–25</option><option value="26 oder älter">26 oder älter</option></select></div>
              </div>
              <div class="grid-2">
                <div class="field"><label for="rEmail">E-Mail *</label><input id="rEmail" name="email" type="email" required autocomplete="email" placeholder="name@mail.de" /></div>
                <div class="field"><label for="rPhone">Handynummer</label><input id="rPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="0176..." /></div>
              </div>
              <div class="field"><label for="rNote">Nachricht (optional)</label><input id="rNote" name="message" placeholder="z. B. Umschreibung oder Wunschtage" /></div>

              <div id="alsoWrap" hidden>
                <label style="display:block; font-size:0.76rem; font-weight:700; text-transform:uppercase; color:var(--subtle); margin-bottom:6px;">Optional bis zu 3 weitere Fahrschulen mit anfragen (max. 4)</label>
                <div id="alsoList" style="display:grid; gap:6px;"></div>
              </div>

              <label style="display:flex; gap:8px; align-items:flex-start; font-size:0.8rem; color:var(--muted); cursor:pointer;">
                <input type="checkbox" name="consent" required style="margin-top:3px; accent-color:var(--primary);" />
                <span>Ich willige ein, dass Fahrschulescope meine Angaben an die ausgewählten Fahrschulen (max. 4) weitergibt (<a href="/datenschutz.html" target="_blank" style="text-decoration:underline;">Datenschutz</a>). *</span>
              </label>
              <label id="rParentWrap" hidden style="display:flex; gap:8px; align-items:flex-start; font-size:0.8rem; color:#9A3412; background:var(--coral-soft); padding:8px 10px; border-radius:10px; cursor:pointer;">
                <input type="checkbox" id="rParentChk" name="parent_consent" style="margin-top:3px; accent-color:var(--coral);" />
                <span>Ich bin unter 16 Jahre alt. Meine Erziehungsberechtigten sind einverstanden.</span>
              </label>

              <button class="btn btn-primary" type="submit" id="reqSubmit">Anfrage kostenlos senden</button>
              <div class="form-msg" id="reqMsg" hidden></div>
            </form>
          </div>
        </dialog>
      `);
      wireModals();
    }
    if (window.FS_I18N && window.FS_I18N.getLang() !== "de") {
      window.FS_I18N.applyLang(window.FS_I18N.getLang());
    }
  }

  let toastTimer = null;
  function showToast(text) {
    let el = document.getElementById("fsToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "fsToast";
      el.className = "fs-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function wireModals() {
    const clsBox = document.getElementById("rClassPicker");
    if (clsBox && !clsBox.dataset.bound) {
      clsBox.dataset.bound = "1";
      renderQuoteClassOptions(DATA.classes);
      clsBox.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-m-cls]");
        if (!btn) return;
        const val = btn.getAttribute("data-m-cls");
        if (quoteClassSet.has(val)) quoteClassSet.delete(val);
        else quoteClassSet.add(val);
        syncQuotePickers();
      });
    }
    const langBox = document.getElementById("rLangPicker");
    if (langBox && !langBox.dataset.bound) {
      langBox.dataset.bound = "1";
      renderQuoteLangOptions(DATA.languages);
      langBox.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-m-lang]");
        if (!btn) return;
        const val = btn.getAttribute("data-m-lang");
        if (!val) quoteLangSet.clear();
        else if (quoteLangSet.has(val)) quoteLangSet.delete(val);
        else quoteLangSet.add(val);
        syncQuotePickers();
      });
    }
    syncQuotePickers();
    ["compareDialog", "quoteDialog"].forEach((id) => {
      const dlg = document.getElementById(id);
      if (dlg) dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    });

    const rAge = document.getElementById("rAge");
    const rPW = document.getElementById("rParentWrap");
    const rPC = document.getElementById("rParentChk");
    if (rAge) {
      rAge.addEventListener("change", () => {
        const u16 = rAge.value === "15";
        rPW.hidden = !u16;
        rPC.required = u16;
      });
    }

    const cmpBtn = document.getElementById("compareOpenBtn");
    const openQuoteBtn = document.getElementById("openQuoteModalBtn");
    const cmpAskBtn = document.getElementById("cmpAskBtn");
    if (cmpBtn) cmpBtn.addEventListener("click", openCompareDialog);
    if (cmpAskBtn) cmpAskBtn.addEventListener("click", () => {
      document.getElementById("compareDialog").close();
      const ids = [...selectedMap.keys()];
      if (ids.length) openQuoteDialog(ids[0], ids.slice(1));
    });
    if (openQuoteBtn) openQuoteBtn.addEventListener("click", () => {
      const ids = [...selectedMap.keys()];
      if (ids.length) openQuoteDialog(ids[0], ids.slice(1));
    });

    const reqForm = document.getElementById("reqForm");
    if (reqForm) {
      sendForm(reqForm, document.getElementById("reqMsg"), (fd, j) => {
        const sent = Number(j.sent || 0);
        const queued = Number(j.queued || 0);
        const slot = fd.get("slot");
        if (slot) {
          const sc = getCachedSchool(fd.get("school_id"));
          if (sc && Array.isArray(sc.termine)) sc.termine = sc.termine.filter((t) => t !== slot);
        }
        const parts = [
          slot ? `<span>✓ Dein Probetermin am ${esc(fmtSlot(slot))} ist reserviert.</span>` : `<span>✓ Danke! Deine Anfrage ist angekommen.</span>`
        ];
        if (j.refCode) parts.push(`<span class="ref-code-pill">Vorteilscode: ${esc(j.refCode)}</span>`);
        if (sent) parts.push(`<span>${sent} Partner-Fahrschule(n) antworten direkt.</span>`);
        if (queued) parts.push(`<span>Bei ${queued} Fahrschule(n) fragen wir für dich an.</span>`);
        parts.push(`<a href="/mein-bereich.html" style="text-decoration:underline;font-weight:700;">Im Bereich „Mein Bereich“ verfolgen &rarr;</a>`);
        return parts.join(" ");
      }, {
        ok(fd) {
          saveContactPrefs({
            name: String(fd.get("name") || "").trim(),
            age: String(fd.get("age") || "").trim(),
            email: String(fd.get("email") || "").trim(),
            phone: String(fd.get("phone") || "").trim(),
            start: String(fd.get("start") || "").trim()
          });
          syncQuotePickers();
        }
      });
    }
  }

  function renderQuoteBar() {
    const bar = document.getElementById("quoteBar");
    const chips = document.getElementById("quoteChips");
    if (!bar || !chips) return;
    const items = [...selectedMap.values()];
    bar.hidden = items.length === 0;
    document.body.classList.toggle("has-quote-bar", items.length > 0);
    const cmpBtn = document.getElementById("compareOpenBtn");
    if (cmpBtn) cmpBtn.hidden = items.length < 2;
    chips.innerHTML = `<b>${items.length} von 4 ausgewählt:</b>` + items.map((s) =>
      `<span class="q-chip">${esc(s.name)} <button type="button" onclick="window.FS.toggleSelect('${esc(s.id)}')" aria-label="Entfernen">&times;</button></span>`
    ).join("");
    if (window.FS_I18N && window.FS_I18N.translateElement) window.FS_I18N.translateElement(bar);
  }

  function openCompareDialog() {
    const items = [...selectedMap.values()];
    if (items.length < 2) return;
    try {
      fetch("/api/impressions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          items: items.map((s, idx) => ({ schoolId: s.id, eventType: "shortlist_impression", rankPos: idx + 1, city: s.city }))
        }),
        keepalive: true
      }).catch(() => {});
    } catch {}
    const tbl = document.getElementById("cmpTable");
    const best = Math.min(...items.map((x) => x.lesson || Infinity));
    const row = (lbl, fn) => `<tr><th>${lbl}</th>${items.map((s) => `<td>${fn(s)}</td>`).join("")}</tr>`;
    tbl.innerHTML = `
      <thead><tr><th></th>${items.map((s) => `<th><b>${esc(s.name)}</b><br><small style="color:var(--subtle);font-weight:500;">${esc([s.district, s.city].filter(Boolean).join(", "))}</small></th>`).join("")}</tr></thead>
      <tbody>
        ${row("Grundgebühr", (s) => eur(s.base))}
        ${row("Fahrstunde (45 Min.)", (s) => s.lesson ? `<span class="${s.lesson === best ? "best" : ""}">${eur(s.lesson)}</span>` : "Preis folgt")}
        ${row("Sonderfahrt", (s) => eur(s.special))}
        ${row("Start in", (s) => s.partner ? `${s.start} Wochen` : "–")}
        ${row("Freie Plätze", (s) => s.partner ? (s.slots > 0 ? `<b style="color:var(--emerald)">${s.slots}</b>` : "voll") : "–")}
        ${row("Klassen", (s) => s.classes.length ? esc(s.classes.join(", ")) : "auf Anfrage")}
        ${row("Sprachen", (s) => esc((s.languages || ["Deutsch"]).join(", ")))}
      </tbody>
    `;
    const cmpDlg = document.getElementById("compareDialog");
    if (window.FS_I18N && window.FS_I18N.translateElement) window.FS_I18N.translateElement(cmpDlg);
    cmpDlg.showModal();
  }

  async function openQuoteDialog(primaryId, extraIds = []) {
    let primary = getCachedSchool(primaryId);
    if (!primary) {
      const r = await fetch("/api/schools/" + encodeURIComponent(primaryId)).then((x) => x.json()).catch(() => ({}));
      if (r.school) { primary = r.school; schoolCache.set(primary.id, primary); }
    }
    const dlg = document.getElementById("quoteDialog");
    if (!primary || !dlg) return;

    document.getElementById("reqSchoolKey").value = primary.id;
    document.getElementById("reqSchool").textContent = `${primary.name} · ${[primary.district, primary.city].filter(Boolean).join(", ")}`;
    const noteEl = document.getElementById("reqNote");
    noteEl.hidden = Boolean(primary.partner);
    noteEl.innerHTML = `<b>${esc(primary.name)} ist noch nicht direkt verbunden.</b> Wir fragen dort kostenlos für dich an – meist innerhalb von 1–3 Werktagen.`;

    const slotWrap = document.getElementById("slotWrap");
    const slotSel = document.getElementById("rSlot");
    const slots = primary.partner && Array.isArray(primary.termine) ? primary.termine : [];
    slotWrap.hidden = slots.length === 0;
    slotSel.innerHTML = slots.length
      ? slots.map((t) => `<option value="${esc(t)}">${esc(fmtSlot(t))}</option>`).join("") + `<option value="">Kein fester Termin – bitte meldet euch</option>`
      : "";

    const extrasSet = new Set(extraIds.filter((id) => id !== primary.id));
    const preSelectedExtras = [...schoolCache.values()].filter((s) => s.id !== primary.id && extrasSet.has(s.id));
    const sameCityNearby = [...schoolCache.values()].filter((s) => s.id !== primary.id && !extrasSet.has(s.id) && s.city === primary.city);
    const radiusNearby = [...schoolCache.values()].filter((s) => s.id !== primary.id && !extrasSet.has(s.id) && s.city !== primary.city && typeof s._d === "number");
    const nearby = [...preSelectedExtras, ...sameCityNearby, ...radiusNearby].slice(0, Math.max(4, preSelectedExtras.length));

    const alsoWrap = document.getElementById("alsoWrap");
    const alsoList = document.getElementById("alsoList");
    alsoWrap.hidden = nearby.length === 0;
    const primaryRow = `
      <label class="also-item is-primary-chosen">
        <span><input type="checkbox" checked disabled data-primary-locked="1" style="margin-right:8px; accent-color:var(--primary);"> <b>${esc(primary.name)}</b> <small style="color:var(--subtle);">(${esc(primary.district || primary.city)})</small></span>
        <span class="badge-partner">Ausgewählt</span>
      </label>`;
    alsoList.innerHTML = (nearby.length ? primaryRow : "") + nearby.map((x) => {
      const chk = extrasSet.has(x.id) ? "checked" : "";
      return `<label class="also-item">
        <span><input type="checkbox" name="targets[]" value="${esc(x.id)}" ${chk} style="margin-right:8px; accent-color:var(--primary);"> <b>${esc(x.name)}</b> <small style="color:var(--subtle);">(${esc(x.district || x.city)})</small></span>
        <span class="${x.partner ? "badge-partner" : "badge-free"}">${x.partner ? "Antwortet direkt" : "Warteschlange"}</span>
      </label>`;
    }).join("");

    alsoList.querySelectorAll('input[name="targets[]"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        if (alsoList.querySelectorAll('input[name="targets[]"]:checked').length > 3) {
          cb.checked = false;
          const m = "Maximal 3 zusätzliche Fahrschulen (max. 4 insgesamt) gleichzeitig anfragen.";
          showToast(window.FS_I18N ? window.FS_I18N.translateText(m, window.FS_I18N.getLang()) : m);
        }
      });
    });

    document.getElementById("reqMsg").hidden = true;

    // Prefill transferred search choices & saved contact info cleanly without overwriting optional note
    const prefs = getSearchPrefs();
    const contact = getContactPrefs();
    const rGearSel = document.getElementById("rGear");
    const rStartSel = document.getElementById("rStart");
    const rAntragSel = document.getElementById("rAntrag");
    const rFirstAidSel = document.getElementById("rFirstAid");
    const rNameIn = document.getElementById("rName");
    const rAgeSel = document.getElementById("rAge");
    const rEmailIn = document.getElementById("rEmail");
    const rPhoneIn = document.getElementById("rPhone");
    const rNoteIn = document.getElementById("rNote");
    const summaryEl = document.getElementById("reqPrefillSummary");

    const validCls = new Set(DATA.classes.map((c) => c.id));
    const validLangs = new Set(DATA.languages);
    const clsList = [...new Set(String(prefs.klasse || "").split(",").map((x) => x.trim()).filter((c) => validCls.has(c)))];
    const langList = [...new Set(String(prefs.sprache || "").split(",").map((l) => l.trim()).filter((l) => validLangs.has(l)))];
    const hasSearchCtx = Boolean(
      clsList.length || langList.length || prefs.stadt || prefs.bl || prefs.antrag || prefs.getriebe || prefs.erstehilfe
    );

    quoteClassSet.clear();
    for (const c of clsList) quoteClassSet.add(c);
    if (!quoteClassSet.size) {
      quoteClassSet.add(prefs.antrag === "ums" && validCls.has("UMS") ? "UMS" : "B");
    }
    const clsOptions = clsList.length
      ? clsList.map((id) => DATA.classes.find((c) => c.id === id)).filter(Boolean)
      : DATA.classes;
    renderQuoteClassOptions(clsOptions);

    quoteLangSet.clear();
    for (const l of langList) quoteLangSet.add(l);
    if (!quoteLangSet.size && !hasSearchCtx) {
      quoteLangSet.add("Deutsch");
    }
    renderQuoteLangOptions(langList, hasSearchCtx && !langList.length);
    syncQuotePickers();

    if (rGearSel) {
      if (prefs.getriebe === "automatik" || clsList.includes("B197")) rGearSel.value = "Automatik";
      else if (prefs.getriebe === "manuell") rGearSel.value = "Schaltwagen";
      else rGearSel.value = "Egal";
    }

    if (rAntragSel) {
      if (prefs.antrag === "ums") rAntragSel.value = "Umschreibung";
      else if (prefs.antrag === "neu") rAntragSel.value = "Ersterwerb";
      else rAntragSel.value = "";
    }

    if (rFirstAidSel) {
      if (prefs.erstehilfe === "ja") rFirstAidSel.value = "Ja, benötigt";
      else if (prefs.erstehilfe === "nein") rFirstAidSel.value = "Vorhanden";
      else rFirstAidSel.value = "";
    }

    if (rStartSel && contact.start) rStartSel.value = contact.start;
    if (rNameIn && contact.name) rNameIn.value = contact.name;
    if (rEmailIn && contact.email) rEmailIn.value = contact.email;
    if (rPhoneIn && contact.phone) rPhoneIn.value = contact.phone;
    if (rAgeSel && contact.age) {
      rAgeSel.value = contact.age;
      const rPW = document.getElementById("rParentWrap");
      const rPC = document.getElementById("rParentChk");
      const u16 = contact.age === "15";
      if (rPW) rPW.hidden = !u16;
      if (rPC) rPC.required = u16;
    }

    if (rNoteIn && rNoteIn.dataset.auto === "1") {
      rNoteIn.value = "";
      delete rNoteIn.dataset.auto;
    }

    const summaryTokens = [
      ...quoteClassSet,
      ...(langList.length ? [...quoteLangSet] : []),
      prefs.getriebe === "automatik" ? "Automatik / B197" : (prefs.getriebe === "manuell" ? "Schaltwagen" : ""),
      prefs.antrag === "ums" ? "Umschreibung" : (prefs.antrag === "neu" ? "Ersterwerb" : ""),
      prefs.erstehilfe === "ja" ? "Erste Hilfe: Ja, mit Kurs" : (prefs.erstehilfe === "nein" ? "Erste Hilfe vorhanden" : "")
    ].filter(Boolean);

    if (summaryEl) {
      if (summaryTokens.length) {
        const langNow = window.FS_I18N ? window.FS_I18N.getLang() : "de";
        const localized = summaryTokens.map((tok) => (
          clsList.includes(tok) || !window.FS_I18N || langNow === "de"
            ? tok
            : window.FS_I18N.translateText(tok, langNow)
        ));
        summaryEl.innerHTML = `<span>&#10003; Übernommene Auswahl:</span> <span data-no-i18n>${esc(localized.join(" · "))}</span>`;
        summaryEl.hidden = false;
      } else {
        summaryEl.hidden = true;
        summaryEl.innerHTML = "";
      }
    }

    if (window.FS_I18N && window.FS_I18N.translateElement) {
      window.FS_I18N.translateElement(dlg);
    }
    dlg.showModal();
  }

  function populateClassSelect(sel, withAll) {
    if (!sel) return;
    let html = withAll ? '<option value="">Alle Klassen</option>' : "";
    const groups = {};
    DATA.classes.forEach((c) => { (groups[c.group] = groups[c.group] || []).push(c); });
    Object.keys(groups).forEach((g) => {
      html += `<optgroup label="${esc(g)}">${groups[g].map((c) => `<option value="${esc(c.id)}">${esc(c.name)} – ${esc(c.desc)}</option>`).join("")}</optgroup>`;
    });
    sel.innerHTML = html;
  }

  function populateLangSelect(sel, firstLabel) {
    if (!sel) return;
    sel.innerHTML = (firstLabel ? `<option value="">${esc(firstLabel)}</option>` : "") +
      DATA.languages.map((l) => `<option value="${esc(l)}">${esc(l)}</option>`).join("");
  }

  /**
   * Real nationwide Germany autocomplete querying /api/geo/suggest (PLZ, cities, districts).
   */
  function attachGeoAutocomplete(inputEl, onPick) {
    if (!inputEl || !inputEl.parentNode) return;
    let box = inputEl.parentNode.querySelector(".suggest-box");
    if (!box) {
      box = document.createElement("div");
      box.className = "suggest-box";
      box.hidden = true;
      inputEl.parentNode.appendChild(box);
    }
    let timer = null;
    async function fetchItems() {
      const q = inputEl.value.trim();
      if (q.length < 2) { box.hidden = true; return; }
      const res = await fetch("/api/geo/suggest?q=" + encodeURIComponent(q)).then((r) => r.json()).catch(() => ({ items: [] }));
      const items = res.items || [];
      if (!items.length) { box.hidden = true; return; }
      box.innerHTML = items.map((it) => `
        <button type="button" class="suggest-item" data-val="${esc(it.value)}">
          <b>${esc(it.label)}</b><small>${esc(it.sub || "")}</small>
        </button>`).join("");
      box.hidden = false;
    }
    inputEl.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(fetchItems, 120); });
    inputEl.addEventListener("focus", () => { if (inputEl.value.trim().length >= 2) fetchItems(); });
    box.addEventListener("click", (e) => {
      const item = e.target.closest(".suggest-item");
      if (!item) return;
      inputEl.value = item.getAttribute("data-val");
      box.hidden = true;
      if (onPick) onPick(inputEl.value);
    });
    document.addEventListener("click", (e) => { if (!inputEl.parentNode.contains(e.target)) box.hidden = true; });
  }

  const FLAG_SVG = {
    "Deutsch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="8" y="0" fill="#111827"/><rect width="24" height="8" y="8" fill="#DD0000"/><rect width="24" height="8" y="16" fill="#FFCE00"/></svg>`,
    "Türkisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#E30A17"/><circle cx="10" cy="12" r="5" fill="#fff"/><circle cx="11.4" cy="12" r="4" fill="#E30A17"/><polygon points="15.8,9.8 16.3,11.2 17.8,11.3 16.6,12.2 17.0,13.7 15.8,12.8 14.6,13.7 15.0,12.2 13.8,11.3 15.3,11.2" fill="#fff"/></svg>`,
    "Englisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#012169"/><path d="M0,0 L24,24 M24,0 L0,24" stroke="#fff" stroke-width="4"/><path d="M12,0 L12,24 M0,12 L24,12" stroke="#fff" stroke-width="6"/><path d="M12,0 L12,24 M0,12 L24,12" stroke="#C8102E" stroke-width="3.2"/></svg>`,
    "Arabisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#006C35"/><rect width="12" height="2.2" x="6" y="10.9" rx="1" fill="#fff"/></svg>`,
    "Russisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="8" y="0" fill="#FFFFFF"/><rect width="24" height="8" y="8" fill="#0039A6"/><rect width="24" height="8" y="16" fill="#D52B1E"/></svg>`,
    "Polnisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="12" y="0" fill="#FFFFFF"/><rect width="24" height="12" y="12" fill="#DC143C"/></svg>`,
    "Rumänisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="8" height="24" x="0" fill="#002B7F"/><rect width="8" height="24" x="8" fill="#FCD116"/><rect width="8" height="24" x="16" fill="#CE1126"/></svg>`,
    "Ukrainisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="12" y="0" fill="#0057B7"/><rect width="24" height="12" y="12" fill="#FFD700"/></svg>`,
    "Italienisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="8" height="24" x="0" fill="#009246"/><rect width="8" height="24" x="8" fill="#FFFFFF"/><rect width="8" height="24" x="16" fill="#CE2B37"/></svg>`,
    "Spanisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="6" y="0" fill="#AA151B"/><rect width="24" height="12" y="6" fill="#F1BF00"/><rect width="24" height="6" y="18" fill="#AA151B"/></svg>`,
    "Französisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="8" height="24" x="0" fill="#002395"/><rect width="8" height="24" x="8" fill="#FFFFFF"/><rect width="8" height="24" x="16" fill="#ED2939"/></svg>`,
    "Bulgarisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="8" y="0" fill="#FFFFFF"/><rect width="24" height="8" y="8" fill="#00966E"/><rect width="24" height="8" y="16" fill="#D62612"/></svg>`,
    "Griechisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#0D5EAF"/><rect width="24" height="3" y="5" fill="#fff"/><rect width="24" height="3" y="11" fill="#fff"/><rect width="24" height="3" y="17" fill="#fff"/></svg>`,
    "Persisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="8" y="0" fill="#239F40"/><rect width="24" height="8" y="8" fill="#FFFFFF"/><rect width="24" height="8" y="16" fill="#DA0000"/></svg>`,
    "Albanisch": `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#E41E20"/><circle cx="12" cy="12" r="4.2" fill="#111827"/></svg>`
  };
  const DEFAULT_FLAG_SVG = `<svg class="flag-svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#EFF6FF"/><circle cx="12" cy="12" r="8" fill="none" stroke="#2563EB" stroke-width="1.8"/><path d="M12 4a11 11 0 0 0 0 16M4 12h16" stroke="#2563EB" stroke-width="1.5"/></svg>`;

  function flagChip(lang) {
    const svg = FLAG_SVG[lang] || DEFAULT_FLAG_SVG;
    return `<span class="flag-chip" title="${esc(lang)}">${svg}<span>${esc(lang)}</span></span>`;
  }

  function renderSchoolCard(s, activeCls = "") {
    if (s && s.id) schoolCache.set(s.id, s);
    const isSel = selectedMap.has(s.id);
    const isFeat = Boolean(s.featuredForCity || s.featured);
    const dist = typeof s._d === "number" ? ` · ${s._d < 1 ? "< 1 km" : s._d.toFixed(1).replace(".", ",") + " km"}` : "";
    const loc = [s.city, s.district].filter(Boolean).join(" · ") || s.zip || "";
    const activeSet = new Set(String(activeCls || "").split(",").map((x) => x.trim()).filter(Boolean));
    const focusClasses = (s.classes.length ? s.classes.slice(0, 4) : ["B"]).map((c) => activeSet.has(c) ? `${clsName(c)} ✓` : clsName(c)).join(" · ");
    const langs = (s.languages && s.languages.length ? s.languages : ["Deutsch"]).slice(0, 3);
    const hasFemale = Boolean(s.profile && s.profile.has_female_instructor);
    const camp = s.profile && Array.isArray(s.profile.campaigns) && s.profile.campaigns[0] ? s.profile.campaigns[0] : null;
    const slotText = s.partner ? (s.slots > 0 ? `${s.slots} Plätze frei` : "aktuell voll") : "Nur Basis-Kontakt";
    const slotCls = s.partner && s.slots > 0 ? "slot-badge" : "slot-badge free";
    const priceMain = s.basicOnly ? "Basis-Eintrag" : (s.lesson ? eur(s.lesson) : (s.base ? eur(s.base) : "Preis folgt"));
    const priceUnit = !s.basicOnly && s.lesson ? "/ Std." : "";
    const priceSub = s.basicOnly
      ? `${[s.street, s.phone].filter(Boolean).join(" · ") || "Nur Kontaktdaten hinterlegt"}`
      : (s.partner
        ? `Grundgebühr ${eur(s.base)} · Start ~${s.start} Wo.`
        : (s.street ? `${s.street} · Verzeichnis` : "Basiseintrag · Warteschlange"));
    const btnLbl = s.partner && s.termine && s.termine.length ? "Termin wählen" : "Anfragen";

    setTimeout(bindMotionCards, 0);
    return `
      <article class="school-card tilt ${isSel ? "selected" : ""} ${isFeat ? "is-featured" : ""}">
        <div class="sc-top-zone">
          <div class="sc-meta-row">
            <span class="sc-dist">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>${esc(loc)}${dist}</span>
            </span>
            <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
              ${isFeat ? '<span class="badge-featured">&#9733; Empfohlen · Gesponsert</span>' : ""}
              <span class="${slotCls}">${esc(slotText)}</span>
            </div>
          </div>
          <div>
            <div class="school-title"><a href="/kurs.html?id=${encodeURIComponent(s.id)}">${esc(s.name)}</a></div>
            <div class="sc-focus">${esc(focusClasses)}${s.automatic ? " · Automatik" : ""}</div>
            ${(hasFemale || camp) ? `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;">${hasFemale ? '<span class="badge-female">Fahrlehrerin</span>' : ""}${camp ? `<span class="badge" style="background:var(--emerald-soft);color:var(--emerald);">${esc(camp.badge || camp.title)}</span>` : ""}</div>` : ""}
          </div>
          <div class="flag-row">
            <span class="flag-lbl">Sprachen</span>
            <div class="flags-group">${langs.map(flagChip).join("")}</div>
          </div>
        </div>
        <div class="sc-bot-zone">
          <div>
            <div class="sc-price-main"><strong>${priceMain}</strong>${priceUnit ? `<small>${priceUnit}</small>` : ""}</div>
            <div class="sc-price-sub">${esc(priceSub)}</div>
          </div>
          <div class="sc-bot-btns">
            <button class="btn ${isSel ? "btn-primary" : "btn-soft"} btn-sm" type="button" onclick="window.FS.toggleSelect('${esc(s.id)}')" title="Vergleichen">${isSel ? "&#10003;" : "+"}</button>
            <button class="btn btn-coral btn-sm" type="button" onclick="window.FS.openSingleQuote('${esc(s.id)}')">
              <span>${esc(btnLbl)}</span>
              <svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function showMsg(el, kind, text) {
    if (!el) return;
    el.className = "form-msg " + kind;
    el.innerHTML = text;
    el.hidden = false;
    if (window.FS_I18N && window.FS_I18N.translateElement) window.FS_I18N.translateElement(el);
  }

  function sendForm(form, msgEl, okText, hooks = {}) {
    const started = Date.now();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const bad = [...form.querySelectorAll("[required]")].filter((el) => {
        if (el.closest("[hidden]")) return false;
        return el.type === "checkbox" ? !el.checked : !String(el.value).trim();
      });
        if (bad.length) {
          showMsg(msgEl, "err", "Bitte fülle alle Pflichtfelder (*) und die Einwilligung aus.");
          if (bad[0].type === "hidden" && bad[0].parentElement) {
            bad[0].parentElement.scrollIntoView({ behavior: "smooth", block: "center" });
          } else {
            try { bad[0].focus(); } catch {}
          }
          return;
        }
      const fd = new FormData(form);
      fd.append("elapsed", String(Math.round((Date.now() - started) / 1000)));
      const btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      try {
        const res = await fetch("/api/send", { method: "POST", body: fd, headers: { Accept: "application/json" } });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json.ok) {
          showMsg(msgEl, "ok", typeof okText === "function" ? okText(fd, json) : okText);
          form.reset();
          if (hooks.ok) hooks.ok(fd, json);
        } else {
          showMsg(msgEl, "err", json.error || "Senden hat nicht geklappt. Bitte versuch es nochmal.");
          if (hooks.err) hooks.err(res.status, json);
        }
      } catch {
        showMsg(msgEl, "err", "Verbindungsfehler. Bitte erneut versuchen.");
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  function trackFunnel(step, meta = {}) {
    try {
      fetch("/api/funnel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, step, meta }),
        keepalive: true
      }).catch(() => {});
    } catch {}
  }

  let motionBoundObs = null;
  function bindMotionCards() {
    if (!motionBoundObs && "IntersectionObserver" in window) {
      motionBoundObs = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add("in"); motionBoundObs.unobserve(en.target); }
        });
      }, { threshold: 0.06 });
    }
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => {
      if (motionBoundObs) motionBoundObs.observe(el);
      else el.classList.add("in");
    });
    const canTilt = !window.matchMedia || window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!canTilt) return;
    document.querySelectorAll(".card.tilt, .school-card.tilt").forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty("--mx", x + "px");
        card.style.setProperty("--my", y + "px");
        const rx = ((y / r.height) - 0.5) * -3.8;
        const ry = ((x / r.width) - 0.5) * 3.8;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  const LICENSE_CATEGORIES = [
    {
      title: "PKW",
      sub: "Pkw und Anhänger",
      classes: ["B", "BE"],
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/><rect x="3" y="11" width="18" height="6" rx="2"/><circle cx="7" cy="14" r="1"/><circle cx="17" cy="14" r="1"/><path d="M5 17v2M19 17v2"/></svg>'
    },
    {
      title: "Motorrad",
      sub: "Moped und Motorrad",
      classes: ["AM", "A1", "A2", "A"],
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="M12 6a1.5 1.5 0 1 0 0.01 0"/><path d="M8.5 16.5h4l2-4.5-3.2-2.2L9 12.2"/><path d="M15.5 10.5l2 1 1 5"/></svg>'
    },
    {
      title: "LKW",
      sub: "Lkw und Zugmaschine",
      classes: ["C1", "C1E", "C", "CE"],
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v9H3z"/><path d="M14 9h4l3 3v3h-7V9z"/><circle cx="7.5" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/></svg>'
    },
    {
      title: "Bus",
      sub: "Kleinbus und Bus",
      classes: ["D1", "D1E", "D", "DE"],
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="10" rx="2.5"/><path d="M3 11.5h18"/><path d="M7.5 6v5.5M12 6v5.5M16.5 6v5.5"/><circle cx="7" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/></svg>'
    },
    {
      title: "Traktor",
      sub: "Land- und forstwirtschaftliche Fahrzeuge",
      classes: ["L", "T"],
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="16" r="3.5"/><circle cx="18.5" cy="17" r="2"/><path d="M6 12.5V7h5.5l1.5 4.5H19v3.5"/><path d="M10.5 16h6"/><path d="M15 7v2"/></svg>'
    }
  ];

  function renderLicenseRowsHtml() {
    return LICENSE_CATEGORIES.map((cat) => `
      <div class="lic-row">
        <div class="lic-icon-box" aria-hidden="true">${cat.svg}</div>
        <div>
          <div class="lic-cat-title" data-no-i18n>${esc(cat.title)}</div>
          <div class="lic-cat-sub">${esc(cat.sub)}</div>
          <div class="lic-pills">
            ${cat.classes.map((c) => `<button type="button" class="lic-pill" data-cls="${esc(c)}" aria-pressed="false" data-no-i18n>${esc(c)}</button>`).join("")}
          </div>
        </div>
      </div>
    `).join("");
  }

  function wireLicensePicker(listEl, { selectedSet, countEl, errEl, onChange } = {}) {
    if (!listEl || !selectedSet) return { sync: () => {} };
    if (!listEl.children.length) {
      listEl.innerHTML = renderLicenseRowsHtml();
    }
    const sync = () => {
      listEl.querySelectorAll(".lic-pill[data-cls]").forEach((btn) => {
        const cls = btn.getAttribute("data-cls");
        const on = selectedSet.has(cls);
        btn.classList.toggle("active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (countEl) {
        const list = [...selectedSet];
        countEl.textContent = list.length ? `(${list.join(", ")})` : "";
      }
      if (errEl && selectedSet.size) errEl.hidden = true;
    };
    if (!listEl.dataset.licBound) {
      listEl.dataset.licBound = "1";
      listEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".lic-pill[data-cls]");
        if (!btn) return;
        const cls = btn.getAttribute("data-cls");
        if (!cls) return;
        if (selectedSet.has(cls)) selectedSet.delete(cls);
        else selectedSet.add(cls);
        sync();
        if (errEl) errEl.hidden = true;
        if (onChange) onChange(selectedSet);
      });
    }
    sync();
    return { sync };
  }

  function renderLanguageRowsHtml() {
    const allChip = `
      <button type="button" class="lang-pick-pill lang-pick-all active" data-lang-val="" aria-pressed="true">
        ${DEFAULT_FLAG_SVG}
        <span>Alle Sprachen</span>
      </button>`;
    const langChips = DATA.languages.map((lang) => `
      <button type="button" class="lang-pick-pill" data-lang-val="${esc(lang)}" aria-pressed="false">
        ${FLAG_SVG[lang] || DEFAULT_FLAG_SVG}
        <span>${esc(lang)}</span>
      </button>`).join("");
    return allChip + langChips;
  }

  function wireLanguagePicker(listEl, { selectedSet, countEl, onChange } = {}) {
    if (!listEl || !selectedSet) return { sync: () => {} };
    if (!listEl.children.length) {
      listEl.innerHTML = renderLanguageRowsHtml();
    }
    const sync = () => {
      const hasCustom = selectedSet.size > 0;
      listEl.querySelectorAll(".lang-pick-pill[data-lang-val]").forEach((btn) => {
        const val = btn.getAttribute("data-lang-val");
        const on = val === "" ? !hasCustom : selectedSet.has(val);
        btn.classList.toggle("active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (countEl) {
        const list = [...selectedSet];
        countEl.textContent = list.length ? `(${list.length})` : "";
      }
    };
    if (!listEl.dataset.langBound) {
      listEl.dataset.langBound = "1";
      listEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".lang-pick-pill[data-lang-val]");
        if (!btn) return;
        const val = btn.getAttribute("data-lang-val");
        if (!val) {
          selectedSet.clear();
        } else if (selectedSet.has(val)) {
          selectedSet.delete(val);
        } else {
          selectedSet.add(val);
        }
        sync();
        if (onChange) onChange(selectedSet);
      });
    }
    sync();
    return { sync };
  }

  function renderStage4Html() {
    const icNeu = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M12 14.2V21"/><path d="M3.5 10.5l6.5 1.1"/><path d="M20.5 10.5l-6.5 1.1"/></svg>';
    const icUms = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 10h6M7 14h4"/><path d="M15 9l2 2-2 2"/><path d="M17 15l-2 2 2 2"/></svg>';
    const icAuto = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg>';
    const icManual = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><path d="M6 8v8M12 8v8M18 8v4H6"/></svg>';
    const icAidYes = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M12 9v6M9 12h6"/></svg>';
    const icAidNo = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/><polyline points="9 12 11.2 14.2 15.5 10"/></svg>';

    const opt = (group, val, tone, svg, title, sub) => `
      <button type="button" class="opt4-card" data-opt-group="${group}" data-opt-val="${val}" data-tone="${tone}" aria-pressed="false">
        <span class="opt4-ic" aria-hidden="true">${svg}</span>
        <span>
          <span class="opt4-title">${title}</span>
          <span class="opt4-sub">${sub}</span>
        </span>
      </button>`;

    return `
      <div class="opt4-group">
        <div class="opt4-group-lbl">Wie startest du?</div>
        <div class="opt4-grid">
          ${opt("antrag", "neu", "coral", icNeu, "Ersterwerb", "Zum ersten Mal")}
          ${opt("antrag", "ums", "coral", icUms, "Umschreibung", "Ausländischen Schein")}
        </div>
      </div>
      <div class="opt4-group">
        <div class="opt4-group-lbl">Welches Getriebe?</div>
        <div class="opt4-grid">
          ${opt("getriebe", "automatik", "sky", icAuto, "Automatik / B197", "Ohne Kuppeln lernen")}
          ${opt("getriebe", "manuell", "sky", icManual, "Schaltwagen", "Klassische Schaltung")}
        </div>
      </div>
      <div class="opt4-group">
        <div class="opt4-group-lbl">Erste-Hilfe-Kurs nötig?</div>
        <div class="opt4-grid">
          ${opt("erstehilfe", "ja", "emerald", icAidYes, "Ja, mit Kurs", "Erste Hilfe + Sehtest")}
          ${opt("erstehilfe", "nein", "emerald", icAidNo, "Schon vorhanden", "Nachweis liegt vor")}
        </div>
      </div>
    `;
  }

  function wireStage4Picker(hostEl, { stateObj, onChange } = {}) {
    if (!hostEl || !stateObj) return { sync: () => {} };
    if (!hostEl.children.length) {
      hostEl.innerHTML = renderStage4Html();
    }
    const sync = () => {
      hostEl.querySelectorAll(".opt4-card[data-opt-group]").forEach((btn) => {
        const grp = btn.getAttribute("data-opt-group");
        const val = btn.getAttribute("data-opt-val");
        const on = stateObj[grp] === val;
        btn.classList.toggle("active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    };
    if (!hostEl.dataset.opt4Bound) {
      hostEl.dataset.opt4Bound = "1";
      hostEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".opt4-card[data-opt-group]");
        if (!btn) return;
        const grp = btn.getAttribute("data-opt-group");
        const val = btn.getAttribute("data-opt-val");
        stateObj[grp] = stateObj[grp] === val ? "" : val;
        sync();
        if (onChange) onChange(stateObj);
      });
    }
    sync();
    return { sync };
  }

  window.FS = {
    DATA,
    esc,
    eur,
    clsName,
    fmtSlot,
    rememberSchools,
    getSearchPrefs,
    saveSearchPrefs,
    getContactPrefs,
    saveContactPrefs,
    populateClassSelect,
    populateLangSelect,
    attachGeoAutocomplete,
    renderLicenseRowsHtml,
    wireLicensePicker,
    renderLanguageRowsHtml,
    wireLanguagePicker,
    renderStage4Html,
    wireStage4Picker,
    renderSchoolCard,
    mountMotion: bindMotionCards,
    showMsg,
    sendForm,
    trackFunnel,
    getSelected: () => [...selectedMap.values()],
    toggleSelect(id) {
      if (selectedMap.has(id)) {
        selectedMap.delete(id);
      } else {
        if (selectedMap.size >= 4) {
          const m = "Maximal 4 Fahrschulen gleichzeitig auswählbar.";
          showToast(window.FS_I18N ? window.FS_I18N.translateText(m, window.FS_I18N.getLang()) : m);
          return;
        }
        const sc = getCachedSchool(id);
        if (sc) selectedMap.set(id, sc);
      }
      saveSelected();
      renderQuoteBar();
      document.dispatchEvent(new CustomEvent("fs:selection-changed"));
    },
    openSingleQuote(id) {
      const sc = getCachedSchool(id);
      if (sc && !selectedMap.has(id)) {
        if (selectedMap.size >= 4) selectedMap.clear();
        selectedMap.set(id, sc);
        saveSelected();
        renderQuoteBar();
      }
      openQuoteDialog(id, [...selectedMap.keys()].filter((k) => k !== id));
    },
    openQuoteDialog,
    openCompareDialog
  };

  function bootSharedApp() {
    mountSharedChrome();
    renderQuoteBar();
    bindMotionCards();
    fetch("/api/hit?p=" + encodeURIComponent(location.pathname || "/")).catch(() => {});
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootSharedApp);
  } else {
    bootSharedApp();
  }
})();
