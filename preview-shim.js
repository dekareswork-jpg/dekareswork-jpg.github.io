/* Fahrschulescope Vorschau-Modus: ersetzt die Server-API durch aufgezeichnete Antworten. */
(function () {
  if (window.__FS_PREVIEW__) return;
  window.__FS_PREVIEW__ = true;
  var realFetch = window.fetch.bind(window);
  var manifestP = realFetch("/preview-api/index.json").then(function (r) { return r.json(); }).catch(function () { return {}; });
  var DEMO_MSG = "Vorschau-Modus: Diese Aktion ist in der Demo deaktiviert.";
  var SILENT = ["/api/hit", "/api/impressions", "/api/funnel"];

  function json(body, status) {
    return new Response(JSON.stringify(body), { status: status || 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
  }
  function parse(u) {
    var url = new URL(u, location.href);
    var q = {};
    url.searchParams.forEach(function (v, k) { q[k] = v; });
    return { path: url.pathname, q: q };
  }
  function keyOf(path, q) {
    var ks = Object.keys(q).sort();
    return path + (ks.length ? "?" + ks.map(function (k) { return k + "=" + q[k]; }).join("&") : "");
  }
  function best(manifest, path, q) {
    var exact = manifest[keyOf(path, q)];
    if (exact) return exact;
    var weights = { stadt: 8, city: 8, bl: 6, klasse: 4, category: 3, sprache: 2, lang: 2, zip: 8, q: 8 };
    var top = null, topScore = -1;
    Object.keys(manifest).forEach(function (k) {
      var p = parse(k);
      if (p.path !== path) return;
      var score = 0, hardMiss = false;
      Object.keys(weights).forEach(function (name) {
        var a = (q[name] || "").toLowerCase(), b = (p.q[name] || "").toLowerCase();
        if (a && a === b) score += weights[name];
        else if (a && b) hardMiss = hardMiss || weights[name] >= 6;
        else if (a !== b) score -= 1;
      });
      if (hardMiss) score -= 20;
      if (score > topScore) { topScore = score; top = manifest[k]; }
    });
    return top;
  }
  function suggest(manifest, q) {
    var needle = (q.q || "").toLowerCase();
    var files = Object.keys(manifest).filter(function (k) { return k.indexOf("/api/geo/suggest") === 0; }).map(function (k) { return manifest[k].f; });
    return Promise.all(files.map(function (f) { return realFetch("/preview-api/" + f).then(function (r) { return r.json(); }).catch(function () { return {}; }); })).then(function (all) {
      var seen = {}, items = [];
      all.forEach(function (d) {
        (d.items || []).forEach(function (it) {
          var label = JSON.stringify(it).toLowerCase();
          var key = JSON.stringify(it);
          if (!seen[key] && needle && label.indexOf(needle) > -1) { seen[key] = 1; items.push(it); }
        });
      });
      return json({ ok: true, items: items.slice(0, 8) });
    });
  }

  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : input && input.url;
    var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
    if (!url) return realFetch(input, init);
    var p = parse(url);
    if (p.path.indexOf("/api/") !== 0 || new URL(url, location.href).origin !== location.origin) return realFetch(input, init);
    if (SILENT.indexOf(p.path) > -1) return Promise.resolve(json({ ok: true, preview: true }));
    if (method !== "GET") return Promise.resolve(json({ ok: false, preview: true, error: DEMO_MSG }, 200));
    return manifestP.then(function (m) {
      var exact = m[keyOf(p.path, p.q)];
      if (!exact && p.path === "/api/geo/suggest") return suggest(m, p.q);
      var hit = exact || (/^\/api\/schools\/[^/]+$/.test(p.path) ? null : best(m, p.path, p.q));
      if (!hit) return json({ ok: false, preview: true, error: "In der Vorschau nicht verfügbar." }, 404);
      return realFetch("/preview-api/" + hit.f).then(function (r) {
        return r.text().then(function (t) { return new Response(t, { status: hit.s, headers: { "Content-Type": "application/json; charset=utf-8" } }); });
      });
    });
  };

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); }).catch(function () {});
    try { navigator.serviceWorker.register = function () { return Promise.resolve(); }; } catch (e) {}
  }

  document.addEventListener("DOMContentLoaded", function () {
    var b = document.createElement("div");
    b.setAttribute("role", "note");
    b.textContent = "Vorschau · Daten-Stand " + (window.__FS_PREVIEW_DATE__ || "") + " · Anmelden & Senden deaktiviert";
    b.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:2147483000;background:#0F172A;color:#fff;font:600 12px/1.2 system-ui,sans-serif;padding:8px 12px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.25);pointer-events:none;opacity:.92";
    document.body.appendChild(b);
  });
})();
