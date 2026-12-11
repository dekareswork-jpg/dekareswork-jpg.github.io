(function () {
  "use strict";

  /**
   * 3-step interactive German Platz-Alarm / Wunsch wizard inside containerEl.
   */
  window.FS_WIZARD = function mountGermanWizard(containerEl, navEl, prefill = {}) {
    if (!containerEl) return;
    const { esc, DATA, trackFunnel } = window.FS;
    const state = {
      step: 0,
      cls: prefill.cls || "B",
      start: prefill.start || "So schnell wie möglich",
      gear: prefill.gear || "Automatik",
      city: prefill.city || "Berlin",
      language: prefill.language || "Deutsch"
    };

    function updateSteps() {
      if (!navEl) return;
      navEl.querySelectorAll(".step-item").forEach((el, i) => {
        el.classList.toggle("active", i === state.step);
        el.classList.toggle("done", i < state.step);
      });
    }

    function render() {
      updateSteps();
      const pct = ((state.step + 1) / 3) * 100;
      if (state.step === 0) {
        const clsChoices = [
          ["B", "Klasse B (Pkw)", "Schaltwagen bis 3,5 t"],
          ["B197", "Klasse B197 (Automatik)", "Automatik-Prüfung + Schaltung erlaubt"],
          ["A2", "Klasse A2 / A (Motorrad)", "Motorrad bis 35 kW / offen"],
          ["UMS", "Führerschein-Umschreibung", "Ausländischen Schein umschreiben"]
        ];
        containerEl.innerHTML = `
          <div class="w-prog"><div class="w-prog-fill" style="width:${pct}%"></div></div>
          <small style="color:var(--primary); font-weight:700;">SCHRITT 1 / 3</small>
          <h3 style="font-size:1.25rem; margin-top:4px;">Welchen Führerschein möchtest du machen?</h3>
          <div class="choice-grid">
            ${clsChoices.map(([id, t, d]) => `<button class="choice-btn ${state.cls === id ? "on" : ""}" type="button" data-pick="cls" data-val="${esc(id)}" data-next="1"><b>${esc(t)}</b><small>${esc(d)}</small></button>`).join("")}
          </div>
        `;
      } else if (state.step === 1) {
        const startChoices = [
          ["So schnell wie möglich", "Freie Plätze bevorzugt"],
          ["In 1–2 Monaten", "Planbare Verfügbarkeit"],
          ["In 3–6 Monaten", "Frühzeitig Preise vergleichen"],
          ["Nur informieren", "Unverbindlicher Vergleich"]
        ];
        containerEl.innerHTML = `
          <div class="w-prog"><div class="w-prog-fill" style="width:${pct}%"></div></div>
          <small style="color:var(--primary); font-weight:700;">SCHRITT 2 / 3</small>
          <h3 style="font-size:1.25rem; margin-top:4px;">Wann möchtest du starten?</h3>
          <div class="choice-grid">
            ${startChoices.map(([t, d]) => `<button class="choice-btn ${state.start === t ? "on" : ""}" type="button" data-pick="start" data-val="${esc(t)}" data-next="2"><b>${esc(t)}</b><small>${esc(d)}</small></button>`).join("")}
          </div>
          <button class="btn btn-soft btn-sm" type="button" data-back>&larr; Zurück</button>
        `;
      } else {
        containerEl.innerHTML = `
          <div class="w-prog"><div class="w-prog-fill" style="width:100%"></div></div>
          <small style="color:var(--emerald); font-weight:700;">SCHRITT 3 / 3 · BEREIT FÜR ANFRAGE</small>
          <h3 style="font-size:1.22rem; margin-top:4px;">Platz-Alarm für ${esc(state.cls)} (${esc(state.start)})</h3>
          <form id="fsWizForm" style="display:grid; gap:10px; margin-top:14px;" novalidate>
            <div class="grid-2">
              <div class="field"><label>Stadt oder PLZ *</label><input id="wizCity" name="city" required value="${esc(state.city)}" autocomplete="off" /></div>
              <div class="field"><label>Sprache</label><select name="language">${DATA.languages.map((l) => `<option value="${esc(l)}" ${l === state.language ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
            </div>
            <div class="grid-2">
              <div class="field"><label>Vor- und Nachname *</label><input name="name" required autocomplete="name" placeholder="Dein Name" /></div>
              <div class="field"><label>E-Mail *</label><input name="email" type="email" required autocomplete="email" placeholder="name@mail.de" /></div>
            </div>
            <div class="field"><label>Handynummer (optional für WhatsApp/Rückruf)</label><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="0176..." /></div>
            <div class="wizard-actions">
              <button class="btn btn-soft" type="button" data-back>&larr; Zurück</button>
              <button class="btn btn-primary" style="flex:1;" type="submit">Kostenlos 3 Angebote einholen &rarr;</button>
            </div>
            <div class="form-msg" id="fsWizMsg" hidden></div>
          </form>
        `;
        window.FS.attachGeoAutocomplete(document.getElementById("wizCity"));

        const f = document.getElementById("fsWizForm");
        const m = document.getElementById("fsWizMsg");
        f.addEventListener("submit", async (e) => {
          e.preventDefault();
          const fd = new FormData(f);
          fd.append("type", "wunsch");
          fd.append("class", state.cls);
          fd.append("start_when", state.start);
          if (!String(fd.get("name")).trim() || !String(fd.get("email")).trim()) {
            window.FS.showMsg(m, "err", "Bitte gib Name und E-Mail-Adresse ein.");
            return;
          }
          const btn = f.querySelector('[type="submit"]');
          btn.disabled = true;
          try {
            const res = await fetch("/api/send", { method: "POST", body: fd, headers: { Accept: "application/json" } });
            const json = await res.json();
            if (res.ok && json.ok) {
              trackFunnel("wizard_submit", { cls: state.cls, city: fd.get("city") });
              const link = json.verifyUrl ? `<br><a class="btn btn-emerald btn-sm" style="margin-top:8px;" href="${esc(json.verifyUrl)}">Jetzt Bestätigungslink klicken &rarr;</a>` : "";
              window.FS.showMsg(m, "ok", `✓ Fast geschafft! ${json.matchedCount || 1} passende Fahrschule(n) gefunden. Bestätige deinen Platz-Alarm:${link}`);
              f.reset();
            } else {
              window.FS.showMsg(m, "err", json.error || "Fehler beim Senden.");
            }
          } catch {
            window.FS.showMsg(m, "err", "Netzwerkfehler.");
          } finally { btn.disabled = false; }
        });
      }
    }

    containerEl.addEventListener("click", (e) => {
      const pick = e.target.closest("[data-pick]");
      if (pick) {
        state[pick.getAttribute("data-pick")] = pick.getAttribute("data-val");
        state.step = Number(pick.getAttribute("data-next"));
        trackFunnel("wizard_step_" + state.step, { cls: state.cls });
        render();
        return;
      }
      if (e.target.closest("[data-back]")) {
        state.step = Math.max(0, state.step - 1);
        render();
      }
    });

    trackFunnel("wizard_view");
    render();
    window.addEventListener("fs:langchange", () => {
      render();
      // nur den Assistenten neu übersetzen – applyLang() würde fs:langchange erneut auslösen (Endlosschleife)
      if (window.FS_I18N && window.FS_I18N.getLang() !== "de" && window.FS_I18N.translateElement) {
        window.FS_I18N.translateElement(containerEl);
        if (navEl) window.FS_I18N.translateElement(navEl);
      }
    });
  };
})();
