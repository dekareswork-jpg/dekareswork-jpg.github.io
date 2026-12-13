(function () {
  "use strict";

  const LANGS = [
    ["de", "DE", "Deutsch"],
    ["en", "EN", "English"],
    ["tr", "TR", "Türkçe"],
    ["ar", "AR", "العربية"],
    ["uk", "UK", "Українська"],
    ["ru", "RU", "Русский"],
    ["ro", "RO", "Română"],
    ["pl", "PL", "Polski"],
    ["hr", "BHS", "BHS · Hrvatski"]
  ];

  // Keyed UI labels for header nav & quick hooks
  const UI_DICT = {
    en: {
      nav_search: "Find school", nav_alarm: "Slot Alert", nav_way: "Your Path", nav_cost: "Costs", nav_schools: "For Schools",
      nav_code95: "Code 95", nav_docs: "Documents", nav_knowledge: "Knowledge", nav_service: "Service Center",
      search_btn: "Find driving school", find_schools_btn: "Find driving schools", step_next: "Continue", quick_search_kicker: "Quick Course Search", req_btn: "Send request", cmp_btn: "Select",
      hero_title: "Find the right driving school transparently.",
      hero_sub: "Compare 8,700+ driving schools & Code 95 courses across Germany or use your personal AI & human advisor (Basic / Pro / Ultra)."
    },
    tr: {
      nav_search: "Kurs Bul", nav_alarm: "Yer Alarmı", nav_way: "Ehliyet Rehberi", nav_cost: "Maliyet", nav_schools: "Kurslar İçin",
      nav_code95: "Kod 95", nav_docs: "Dokümanlar", nav_knowledge: "Bilgi Bankası", nav_service: "Hizmet Merkezi",
      search_btn: "Sürücü Kursu Bul", find_schools_btn: "Sürücü Kurslarını Bul", step_next: "Devam Et", quick_search_kicker: "Hızlı Kurs Arama", req_btn: "Teklif İste", cmp_btn: "Seç",
      hero_title: "Doğru sürücü kursunu şeffaf biçimde bul.",
      hero_sub: "Almanya genelinde 8.700+ sürücü kursu ve Kod 95 eğitimini karşılaştır veya kişisel yapay zeka ve danışman desteğini (Basic / Pro / Ultra) kullan."
    },
    ar: {
      nav_search: "ابحث عن مدرسة", nav_alarm: "تنبيه المقاعد", nav_way: "دليل الرخصة", nav_cost: "التكلفة", nav_schools: "لمدارس القيادة",
      search_btn: "ابحث عن مدرسة", find_schools_btn: "البحث عن مدارس القيادة", step_next: "متابعة", quick_search_kicker: "بحث سريع عن الدورات", req_btn: "إرسال طلب", cmp_btn: "اختيار",
      hero_title: "ابحث وقارن مدارس القيادة بالقرب منك.",
      hero_sub: "قارن أكثر من 8,700 مدرسة قيادة في ألمانيا حسب الفئة والأوتوماتيك B197 واللغة والأسعار والمقاعد المتاحة — مجاناً."
    },
    uk: {
      nav_search: "Знайти автошколу", nav_alarm: "Оповіщення місць", nav_way: "Твій шлях", nav_cost: "Вартість", nav_schools: "Для автошкіл",
      search_btn: "Знайти автошколу", find_schools_btn: "Знайти автошколи", step_next: "Далі", quick_search_kicker: "Швидкий пошук курсів", req_btn: "Надіслати запит", cmp_btn: "Обрати",
      hero_title: "Знайдіть і порівняйте автошколу поруч.",
      hero_sub: "Понад 8 700 автошкіл по всій Німеччині: порівнюйте за категорією, автоматом B197, мовою навчання, цінами та вільними місцями."
    },
    ru: {
      nav_search: "Найти автошколу", nav_alarm: "Уведомление о местах", nav_way: "Путь к правам", nav_cost: "Стоимость", nav_schools: "Для автошкол",
      search_btn: "Найти автошколу", find_schools_btn: "Найти автошколы", step_next: "Далее", quick_search_kicker: "Быстрый поиск курсов", req_btn: "Отправить запрос", cmp_btn: "Выбрать",
      hero_title: "Найдите и сравните автошколу рядом с вами.",
      hero_sub: "Более 8 700 автошкол по всей Германии: сравнение по категориям, автомату B197, языкам, ценам и свободным местам."
    },
    ro: {
      nav_search: "Caută școală", nav_alarm: "Alertă locuri", nav_way: "Pașii tăi", nav_cost: "Costuri", nav_schools: "Pentru școli",
      search_btn: "Găsește școală", find_schools_btn: "Găsește școli", step_next: "Continuă", quick_search_kicker: "Căutare rapidă cursuri", req_btn: "Trimite cerere", cmp_btn: "Selectează",
      hero_title: "Găsește și compară școli de șoferi lângă tine.",
      hero_sub: "Compară peste 8.700 de școli auto din Germania după categorie, automat B197, limbă, prețuri și locuri libere."
    },
    pl: {
      nav_search: "Szukaj szkoły", nav_alarm: "Alert miejsc", nav_way: "Twoja droga", nav_cost: "Koszty", nav_schools: "Dla szkół",
      search_btn: "Znajdź szkołę", find_schools_btn: "Znajdź szkoły jazdy", step_next: "Dalej", quick_search_kicker: "Szybkie wyszukiwanie kursów", req_btn: "Wyślij zapytanie", cmp_btn: "Wybierz",
      hero_title: "Znajdź i porównaj szkoły jazdy w pobliżu.",
      hero_sub: "Porównaj ponad 8 700 szkół jazdy w całych Niemczech według kategorii, automatu B197, języka, cen i wolnych miejsc."
    },
    hr: {
      nav_search: "Nađi autoškolu", nav_alarm: "Alarm mjesta", nav_way: "Tvoj put", nav_cost: "Troškovi", nav_schools: "Za autoškole",
      search_btn: "Pronađi autoškolu", find_schools_btn: "Pronađi autoškole", step_next: "Nastavi", quick_search_kicker: "Brza pretraga autoškola", req_btn: "Pošalji upit", cmp_btn: "Odaberi",
      hero_title: "Pronađi i usporedi autoškolu u blizini.",
      hero_sub: "Usporedi preko 8.700 autoškola diljem Njemačke po kategoriji, automatiku B197, jeziku, cijenama i slobodnim mjestima."
    }
  };

  // ---------------------------------------------------------------------------
  // Sprachpakete: /js/i18n/<code>.js registriert window.FS_I18N_PACKS[code] =
  //   { phrases: { "Deutscher Text": "Übersetzung" }, patterns: { id: "Vorlage $1 $t2" }, weekdays: { Mo: "Mon" } }
  // Deutsch ist die Ausgangssprache und braucht kein Paket.
  // ---------------------------------------------------------------------------
  const PACK_VERSION = "20261214";
  const PACKS = (window.FS_I18N_PACKS = window.FS_I18N_PACKS || {});
  const PACK_LOADING = {};

  // Deutsche Quellmuster für dynamische Texte (Zahlen, Orte, Namen). Reihenfolge = Priorität.
  const PATTERNS = [
    ["n_all16", "^([\\d.,]+)\\s+Fahrschulen in allen 16 Bundesl\u00e4ndern$"],
    ["n_found", "^([\\d.,]+)\\s+Fahrschulen gefunden$"],
    ["n_online", "^([\\d.,]+)\\s+mit Online-Anfrage\\s*&\\s*Preisen$"],
    ["radius_km", "^im Umkreis von\\s+(\\d+)\\s*km um\\s+(.+)$"],
    ["n_around", "^([\\d.,]+)\\s+Fahrschulen im Umkreis von\\s+(.+)$"],
    ["show_all_n", "^Alle\\s+([\\d.,]+)\\s+Fahrschulen anzeigen$"],
    ["title_city", "^Fahrschule in\\s+(.+?)\\s+\u2014\\s+Vergleich & Preise \\| Fahrschulescope$"],
    ["school_in", "^Fahrschule in\\s+(.+)$"],
    ["n_free_short", "^(\\d+)\\s+frei$"],
    ["dot_n_free", "^\u00b7\\s*(\\d+)\\s+frei$"],
    ["distance", "^Entfernung:\\s*(.+)$"],
    ["steps_done", "^(\\d+)\\s+von\\s+(\\d+)\\s+Schritten(?: erledigt)?$"],
    ["n_weeks", "^(\\d+)\\s+Wochen$"],
    ["n_weeks_paren", "^\\((\\d+)\\s+Wo\\.\\)$"],
    ["n_wk", "^(\\d+)\\s+Wo\\.$"],
    ["n_lessons_cost", "^(\\d+)\\s+Stunden\\s+\\((.+?)\\)$"],
    ["n_lessons", "^(\\d+)\\s+Stunden$"],
    ["n_practice_at", "^(\\d+)\\s+\u00dcbungsstunden\\s+\u00e0\\s+(.+)$"],
    ["n_special_at", "^(\\d+)\\s+(?:Pflicht-)?Sonderfahrten\\s+\u00e0\\s+(.+)$"],
    ["step_ready", "^SCHRITT\\s+3\\s*\\/\\s*3\\s*\u00b7\\s*BEREIT F\u00dcR ANFRAGE$"],
    ["step_n", "^SCHRITT\\s+(\\d+)\\s*\\/\\s*(\\d+)$"],
    ["alarm_for", "^Platz-Alarm f\u00fcr\\s+([^\\(]+?)\\s*\\(([^\\)]+)\\)$"],
    ["drk_in", "^DRK Erste-Hilfe-Kurs in\\s+(.+)$"],
    ["aid_in", "^Erste-Hilfe-Kurs in\\s+(.+)$"],
    ["aid_orgs", "^Malteser \\/ Johanniter \\/ ASB \\((.+)\\)$"],
    ["aid_central", "^Zentrale Kursorte in\\s+(.+)$"],
    ["office_kreis", "^Fahrerlaubnisbeh\u00f6rde \\/ Stra\u00dfenverkehrsamt\\s*\\(([^\\)]+)\\)$"],
    ["office_resp", "^Zust\u00e4ndig ist die Fahrerlaubnisbeh\u00f6rde von\\s+([^.]+)\\.[\\s\\S]*$"],
    ["guide_heading", "^(.+?):\\s+Erste Hilfe, F\u00fchrerscheinstelle & Checkliste$"],
    ["checked_on", "^Gepr\u00fcfte Angaben \\(([\\d.]+)\\)\\. Preise und Bearbeitungszeiten k\u00f6nnen sich \u00e4ndern \u2013 bitte direkt beim Anbieter pr\u00fcfen\\.$"],
    ["fee_ca", "^Geb\u00fchr\\s+ca\\.\\s*(.+)$"],
    ["fee_colon", "^Geb\u00fchr:\\s*(.+)$"],
    ["fee", "^Geb\u00fchr\\s+(.+)$"],
    ["processing", "^Bearbeitung\\s+(.+)$"],
    ["mostly", "^meist\\s+(.+)$"],
    ["approx", "^ca\\.\\s+(.+)$"],
    ["more_around", "^Weitere Fahrschulen im Umkreis von\\s+(.+)$"],
    ["request_for", "^Anfrage f\u00fcr:\\s*(.+)$"],
    ["almost_done", "^\u2713 Fast geschafft!\\s*(\\d+)\\s+passende Fahrschule\\(n\\).*$"],
    ["thanks_sent", "^\u2713 Danke! Deine Anfrage wurde direkt \u00fcbermittelt \\(([^\\)]+)\\)\\.?$"],
    ["trial_reserved", "^\u2713 Dein Probetermin am (.+?) ist reserviert\\.$"],
    ["partners_reply", "^(\\d+)\\s+Partner-Fahrschule\\(n\\) antworten direkt\\.$"],
    ["we_ask_n", "^Bei\\s+(\\d+)\\s+Fahrschule\\(n\\) fragen wir f\u00fcr dich an\\.$"],
    ["showing_range", "^Zeige\\s+([\\d.,]+\u2013[\\d.,]+)\\s+von\\s+([\\d.,]+)\\s+Fahrschulen$"],
    ["star_radius", "^\u2605\\s+(.+?)\\s*\\+\\s*Umkreis$"],
    ["n_of_m_selected", "^(\\d+)\\s+von\\s+(\\d+)\\s+ausgew\u00e4hlt:$"],
    ["not_connected_b", "^<b>(.+?)<\\/b>\\s+ist noch nicht direkt verbunden\\.$"],
    ["not_connected", "^(.+?)\\s+ist noch nicht direkt verbunden\\.$"],
    ["weekday_dt", "^(So|Mo|Di|Mi|Do|Fr|Sa),\\s+(\\d{2}\\.\\d{2}\\.\\d{4})\\s*\u00b7\\s*(\\d{2}:\\d{2})\\s*Uhr$"],
    ["n_slots_free", "^(\\d+)\\s+(?:Pl\u00e4tze\\s+frei|freie\\s+Pl\u00e4tze)$"],
    ["start_weeks", "^Start\\s+~(\\d+)\\s+Wochen$"],
    ["start_in_weeks", "^Start in ~?(\\d+)\\s+(?:Wochen|Wo\\.)$"],
    ["base_start", "^Grundgeb\u00fchr\\s+(.+?)\\s+\u00b7\\s+Start\\s+~(\\d+)\\s+Wo\\.$"],
    ["base_colon", "^Grund(?:geb\u00fchr|betrag):\\s*(.+)$"],
    ["base_fee", "^Grundgeb\u00fchr\\s+(\\d+\\s*\u20ac)$"],
    ["lesson_colon", "^Fahrstunde:\\s*(.+)$"],
    ["directory", "^(.+?)\\s+\u00b7\\s+Verzeichnis$"],
    ["per_lesson", "^(.*?)\\s*\\/\\s*Std\\.$"],
    ["per_month", "^\\/\\s*(\\d+)\\s+Mon\\.$"],
    ["n_code95", "^([\\d.,]+)\\s+Code 95 Kurse & Pr\u00fcfungstermine gefunden$"],
    ["all_docs", "^Alle Dokumente\\s*\\((\\d+)\\)$"],
    ["choose_price", "^Ausw\u00e4hlen\\s*\\((.+?)\\)\\s*\u2193$"],
    ["create_private", "^Privates Profil erstellen\\s*\\((.+?)\\)$"],
    ["new_register", "^Neu registrieren\\s*\u00b7\\s*(.+)$"],
    ["plan_months_price", "^(.+?)\\s*\u00b7\\s*(\\d+)\\s+Monat(?:e|\\(e\\))?\\s*\u00b7\\s*(.+?)$"],
    ["n_months", "^(\\d+)\\s+Monate?$"],
    ["n_schools_bl", "^([\\d.,]+)\\s+Fahrschulen\\s*\u00b7\\s*(.+)$"],
    ["from_date", "^Ab\\s+(\\d{1,2}\\.\\d{1,2}\\.\\d{2,4}|\\d{4}-\\d{2}-\\d{2})$"],
    ["last_n_places", "^Noch\\s+(\\d+)\\s+Pl(?:\u00e4tze|atz)$"],
    ["contract_conf", "^\u2713?\\s*Vertrag best\u00e4tigt\\s*\\((.+?)\\)$"],
    ["eur_months", "^(\\d+)\\s+\u20ac\\s*\\/\\s*(\\d+)\\s+Mon\\.$"],
    ["active_until", "^Aktiv bis\\s+(\\d{4}-\\d{2}-\\d{2})\\s+\\((\\d+)\\s+Mon\\.\\)$"],
    ["hello", "^Hallo\\s+(.+?)!$"],
    ["advisor_loc", "^Zugewiesener pers\u00f6nlicher Berater:\\s*(.+?)\\s*\u00b7\\s*Standort:\\s*(.+)$"],
    ["loc_class", "^Standort:\\s*(.+?)\\s*\u00b7\\s*Klasse\\s*(.+)$"],
    ["code_ref", "^Code:\\s*(FS-[A-Z0-9]+)$"],
    ["bonus_code", "^Vorteilscode:\\s*(FS-[A-Z0-9]+)$"],
    ["direct_class", "^Direktanfrage\\s*\u00b7\\s*Klasse\\s*(.+)$"],
    ["alarm_class", "^Platz-Alarm\\s*\u00b7\\s*Klasse\\s*(.+)$"],
    ["current_extend", "^Aktuell\\s*\\((\\d+)\\s+Mon\\. verl\u00e4ngern\\)$"],
    ["switch_to", "^Auf\\s+(.+?)\\s+wechseln$"],
    ["choose_x", "^(Basic|Pro|Ultra|Business Basic|Business Pro|Business Ultra)\\s+w\u00e4hlen$"],
    ["start_colon", "^Start:\\s*(.+)$"],
    ["n_days", "^(\\d+)\\s+Tage$"],
    ["n_places", "^(\\d+)\\s+Pl\u00e4tze$"],
    ["pct_commission", "^(\\d+)\\s*%\\s*Vertragsprovision$"],
    ["logged_in_as", "^Angemeldet als\\s+(.+)$"],
    ["total_n", "^Gesamt:\\s*(\\d+)$"],
    ["profile_views", "^Profilaufrufe:\\s*(\\d+)$"],
    ["last30", "^Letzte 30 Tage:\\s*(\\d+)$"],
    ["conversion", "^Conversion:\\s*([\\d.,]+)\\s*%\\s*\u00b7\\s*Provision:\\s*(.+)$"],
    ["revenue_paren", "^\\(Umsatzwert:\\s*(.+)\\)$"],
    ["revenue", "^Umsatzwert:\\s*(.+)$"],
    ["branches_n", "^Standorte & Filialen\\s*\\((\\d+)\\)$"],
    ["installments", "^Ratenzahlung:\\s*(.+)$"],
    ["n_contracts", "^(\\d+)\\s+Vertr\u00e4ge$"],
    ["n_leads", "^\\((\\d+)\\s+Leads\\)$"],
    ["contract_word", "^\u00b7\\s*Vertrag\\s+(.+)$"],
    ["selected_x", "^\u2713 Ausgew\u00e4hlt:\\s*(.+)$"],
    ["next_date", "^N\u00e4chster Termin:\\s*(\\d{1,2})\\.\\s*(\\S+)$"],
    ["next_date_any", "^N\u00e4chster Termin:\\s*(.+)$"],
    ["n_reviews", "^\\(([\\d.,]+)\\s+Bewertungen\\)$"],
    ["n_partners_active", "^(\\d+)\\s+Partner aktiv$"],
    ["n_active_found", "^(\\d+)\\s+aktive Fahrschulen gefunden$"],
    ["n_partners_free", "^(\\d+)\\s+gepr\u00fcfte Partner-Fahrschulen mit freien Kapazit\u00e4ten\\s*\u00b7\\s*deutschlandweit$"],
    ["schools_for", "^Fahrschulen f\u00fcr\\s+(.+?)\\s+\u2192$"],
    ["class_x", "^Klasse\\s+([A-Z0-9]{1,4}|Mofa|Umschreibung)$"],
    ["from_age", "^ab\\s+(\\d+|\u2013)\\s+Jahre$"],
    ["ai_found_city", "^Wir haben (\\d+) passende Fahrschulen in (.+?) gefunden\\.(?: Tipp: (.+)\\.)?$"],
    ["ai_found", "^Wir haben (\\d+) passende Fahrschulen gefunden\\.(?: Tipp: (.+)\\.)?$"],
    ["welcome_bot", "^Willkommen (.+?)! Dein pers\u00f6nlicher Fahrschulescope-Begleiter \\((.+?)\\) ist bereit\\. Frag mich jederzeit zu Fristen, Kosten oder deiner Fahrschule in (.+?)\\.$"],
    ["hello_profile", "^Hallo (.+?)! Dein privates Profil \\((.+?), (\\d+) Monat\\(e\\)\\) ist aktiv\\.(.*)$"],
    ["check_prefix", "^\u2713\\s+(.+)$"],
    ["arrow_suffix", "^(.+?)\\s+\u2192$"],
    ["plus_prefix", "^\\+\\s+(.+)$"]
  ].map(([id, src]) => [id, new RegExp(src, "i")]);
  const SEPARATORS = [" · ", " — ", " – ", " | ", " • "];

  function packFor(code) { return PACKS[code] || null; }

  function fillTemplate(tpl, m, pack, depth) {
    let usedT = false, changedT = false;
    let out = tpl.replace(/\$w(\d)/g, (_, n) => {
      const v = m[Number(n)] || "";
      return (pack.weekdays && pack.weekdays[v]) || v;
    });
    out = out.replace(/\$t(\d)/g, (_, n) => {
      usedT = true;
      const v = (m[Number(n)] || "").trim();
      const tr = v ? translateNorm(v, pack, depth + 1) : null;
      if (tr != null) { changedT = true; return tr; }
      return v;
    });
    out = out.replace(/\$(\d)/g, (_, n) => m[Number(n)] || "");
    // Reine Hüllen-Muster (z. B. "✓ $t1") nur anwenden, wenn der Inhalt wirklich übersetzt wurde
    if (usedT && !changedT && !/\p{L}/u.test(tpl.replace(/\$[tw]?\d/g, ""))) return null;
    return out;
  }

  function translateNorm(norm, pack, depth) {
    if (!norm || !pack) return null;
    const ph = pack.phrases || {};
    if (Object.prototype.hasOwnProperty.call(ph, norm)) return ph[norm];
    const pt = pack.patterns || {};
    for (const [id, re] of PATTERNS) {
      const tpl = pt[id];
      if (!tpl) continue;
      const m = norm.match(re);
      if (!m) continue;
      const out = fillTemplate(tpl, m, pack, depth || 0);
      if (out != null) return out;
    }
    // Zusammengesetzte Texte ("A · B", "Titel – Beschreibung") teilweise übersetzen
    if ((depth || 0) < 2) {
      for (const sep of SEPARATORS) {
        if (!norm.includes(sep)) continue;
        let changed = false;
        const parts = norm.split(sep).map((p) => {
          const tr = translateNorm(p.trim(), pack, (depth || 0) + 1);
          if (tr != null) { changed = true; return tr; }
          return p;
        });
        if (changed) return parts.join(sep);
      }
    }
    return null;
  }

  const ORIG_TEXT = new WeakMap();
  const LAST_WRITTEN = new WeakMap();
  const ORIG_ATTR = new WeakMap();
  let observer = null;
  let applying = false;

  function getLang() {
    try {
      const v = localStorage.getItem("fs-lang") || "de";
      return LANGS.some((l) => l[0] === v) ? v : "de";
    } catch { return "de"; }
  }

  function translateText(rawGerman, code) {
    if (!rawGerman || code === "de") return rawGerman;
    const norm = rawGerman.replace(/\u00ad/g, "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
    if (!norm) return rawGerman;
    const translated = translateNorm(norm, packFor(code), 0);
    if (translated == null) return rawGerman;
    const lead = rawGerman.match(/^\s*/)[0] || "";
    const trail = rawGerman.match(/\s*$/)[0] || "";
    return lead + translated + trail;
  }

  function packUrl(code) { return "/js/i18n/" + code + ".js?v=" + PACK_VERSION; }

  function loadPack(code, done) {
    if (code === "de" || PACKS[code]) { done && done(); return; }
    if (PACK_LOADING[code]) { PACK_LOADING[code].push(done); return; }
    PACK_LOADING[code] = [done];
    const s = document.createElement("script");
    s.src = packUrl(code);
    s.async = true;
    const finish = () => { const cbs = PACK_LOADING[code] || []; delete PACK_LOADING[code]; cbs.forEach((cb) => cb && cb()); };
    s.onload = finish;
    s.onerror = finish;
    (document.head || document.documentElement).appendChild(s);
  }

  function processElementAttrs(el, code) {
    if (!el || el.nodeType !== 1) return;
    let store = ORIG_ATTR.get(el);
    if (!store) { store = {}; ORIG_ATTR.set(el, store); }
    const attrs = el.tagName === "OPTGROUP" ? ["label", "title"] : ["placeholder", "title", "aria-label"];
    for (const attr of attrs) {
      if (!el.hasAttribute(attr)) continue;
      const cur = el.getAttribute(attr);
      if (store[attr] === undefined || (store["_w_" + attr] !== undefined && cur !== store["_w_" + attr])) store[attr] = cur;
      const next = code === "de" ? store[attr] : translateText(store[attr], code);
      store["_w_" + attr] = next;
      if (cur !== next) el.setAttribute(attr, next);
    }
  }

  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE", "SVG", "NOSCRIPT"]);
  const skipNode = (p) => !p || SKIP_TAGS.has(p.tagName) || (p.closest && (p.closest("[data-i18n]") || p.closest("[data-no-i18n]") || p.closest(".lang-pop") || p.closest("#fsLangBtn") || p.closest("svg")));

  function processTextNode(n, code) {
    const cur = n.nodeValue;
    const last = LAST_WRITTEN.get(n);
    if (!ORIG_TEXT.has(n) || (last !== undefined && cur !== last)) ORIG_TEXT.set(n, cur);
    const orig = ORIG_TEXT.get(n);
    const next = code === "de" ? orig : translateText(orig, code);
    LAST_WRITTEN.set(n, next);
    if (n.nodeValue !== next) n.nodeValue = next;
  }

  function processTree(root, code) {
    if (!root) return;
    if (root.nodeType === 1) {
      if (SKIP_TAGS.has(root.tagName) || (root.closest && root.closest("[data-no-i18n]"))) {
        if (root.tagName === "TEXTAREA") processElementAttrs(root, code);
        return;
      }
      processElementAttrs(root, code);
      root.querySelectorAll("[placeholder],[title],[aria-label],optgroup[label]").forEach((el) => {
        if (!(el.closest && el.closest("[data-no-i18n]"))) processElementAttrs(el, code);
      });
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (skipNode(node.parentNode)) return NodeFilter.FILTER_REJECT;
        return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    let n;
    while ((n = walker.nextNode())) processTextNode(n, code);
  }

  function ensureObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver((muts) => {
      const code = getLang();
      if (applying || code === "de") return;
      applying = true;
      try {
        for (const m of muts) {
          if (m.type === "childList") {
            m.addedNodes.forEach((node) => {
              if (node.nodeType === 1) processTree(node, code);
              else if (node.nodeType === 3 && !skipNode(node.parentNode)) processTextNode(node, code);
            });
          } else if (m.type === "characterData") {
            if (!skipNode(m.target.parentNode)) processTextNode(m.target, code);
          } else if (m.type === "attributes" && m.target.nodeType === 1 && !(m.target.closest && m.target.closest("[data-no-i18n]"))) {
            processElementAttrs(m.target, code);
          }
        }
      } finally {
        applying = false;
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "title", "aria-label"] });
  }

  // Seitentitel: auch später per JS gesetzte Titel (z. B. Stadtseiten) übersetzen
  let lastTitle = null, titleObserver = null;
  function applyTitle(code) {
    const root = document.documentElement;
    const cur = document.title;
    if (!root.hasAttribute("data-title-orig") || (lastTitle !== null && cur !== lastTitle)) root.setAttribute("data-title-orig", cur);
    const orig = root.getAttribute("data-title-orig");
    const next = code === "de" ? orig : translateText(orig, code);
    lastTitle = next;
    if (cur !== next) document.title = next;
    const el = document.querySelector("title");
    if (el && !titleObserver) {
      titleObserver = new MutationObserver(() => { if (document.title !== lastTitle) applyTitle(getLang()); });
      titleObserver.observe(el, { childList: true, characterData: true, subtree: true });
    }
  }

  function t(key, fallback = "") {
    const code = getLang();
    if (code === "de") return fallback || key;
    const d = UI_DICT[code] || {};
    return d[key] || translateText(fallback || key, code);
  }

  function applyLang(code) {
    if (!LANGS.some((l) => l[0] === code)) code = "de";
    try { localStorage.setItem("fs-lang", code); } catch {}
    if (code !== "de" && !PACKS[code]) { loadPack(code, () => applyLang(code)); return; }
    document.documentElement.lang = code;
    document.documentElement.dir = code === "ar" ? "rtl" : "ltr";

    applying = true;
    try {
      const dict = UI_DICT[code] || {};
      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const k = el.getAttribute("data-i18n");
        if (!el.hasAttribute("data-orig")) el.setAttribute("data-orig", el.textContent);
        const orig = el.getAttribute("data-orig");
        el.textContent = code === "de" ? orig : (dict[k] || translateText(orig, code));
      });

      applyTitle(code);

      if (document.body) {
        processTree(document.body, code);
        ensureObserver();
      }
    } finally {
      applying = false;
    }

    try {
      window.dispatchEvent(new CustomEvent("fs:langchange", { detail: { lang: code } }));
    } catch {}
  }

  function translateElement(el) {
    const code = getLang();
    if (!el || code === "de") return;
    const prev = applying;
    applying = true;
    try {
      processTree(el, code);
    } finally {
      applying = prev;
    }
  }

  function boot() {
    const code = getLang();
    if (code !== "de") applyLang(code);
    else ensureObserver();
  }

  // Sprachpaket so früh wie möglich laden: beim Parsen synchron, sonst asynchron
  (function preloadPack() {
    const code = getLang();
    if (code === "de" || PACKS[code]) return;
    if (document.readyState === "loading" && document.currentScript) {
      try { document.write('<script src="' + packUrl(code) + '"><\/script>'); return; } catch {}
    }
    loadPack(code);
  })();

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.FS_I18N = { LANGS, getLang, applyLang, translateText, translateElement, t, loadPack };
})();
