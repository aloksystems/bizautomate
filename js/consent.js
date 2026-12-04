/*
 * BizAutomate consent manager.
 *
 * Stores consent in localStorage and gates third-party scripts (ads, analytics)
 * until the user makes a choice. No third-party script loads before consent.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "bizautomate_consent";
  var DEFAULTS = { necessary: true, analytics: false, ads: false };

  function read() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        return { necessary: true, analytics: !!o.analytics, ads: !!o.ads };
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function persist(c) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(c)); } catch (e) { /* ignore */ }
  }

  var listeners = [];
  function broadcast() {
    listeners.forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } });
  }

  // Hide empty ad slots until advertising consent is granted, so visitors
  // don't see blank labeled boxes.
  function syncAdsPendingClass() {
    var c = read();
    var pending = !c || !c.ads;
    document.body.classList.toggle("ads-pending", pending);
  }
  syncAdsPendingClass();

  // ---- UI building ----
  var bannerEl = null;
  var panelEl = null;

  function injectStyles() {
    if (document.getElementById("consent-css")) return;
    var css = [
      ".consent-banner{position:fixed;left:0;right:0;bottom:0;z-index:1000;background:#111827;color:#fff;padding:18px 20px;box-shadow:0 -4px 20px rgba(0,0,0,.25);font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
      ".consent-banner .cb-inner{max-width:1000px;margin:0 auto;display:flex;flex-wrap:wrap;gap:14px;align-items:center}",
      ".consent-banner p{flex:1 1 320px;margin:0;font-size:.92rem;line-height:1.5;color:#e5e7eb}",
      ".consent-banner a{color:#c4b5fd;text-decoration:underline}",
      ".cb-btn{border:1px solid transparent;border-radius:999px;padding:10px 18px;font-weight:700;font-size:.9rem;cursor:pointer;font-family:inherit;transition:background .12s,opacity .12s}",
      ".cb-btn-primary{background:#7c3aed;color:#fff}",
      ".cb-btn-primary:hover{background:#5b21b6}",
      ".cb-btn-ghost{background:transparent;color:#e5e7eb;border-color:#4b5563}",
      ".cb-btn-ghost:hover{background:#1f2937}",
      ".cb-btn-subtle{background:transparent;color:#9ca3af;border-color:transparent;text-decoration:underline}",
      ".consent-panel{position:fixed;inset:0;z-index:1100;background:rgba(17,24,39,.6);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
      ".cp-card{background:#fff;color:#111827;max-width:520px;width:100%;border-radius:16px;padding:24px;box-shadow:0 20px 60px rgba(0,0,0,.4)}",
      ".cp-card h2{margin:0 0 6px;font-size:1.3rem}",
      ".cp-card p{margin:0 0 16px;color:#4b5563;font-size:.92rem;line-height:1.5}",
      ".cp-opt{display:flex;align-items:flex-start;gap:12px;padding:14px;border:1px solid #e5e7eb;border-radius:12px;margin-bottom:10px}",
      ".cp-opt input{margin-top:4px;width:18px;height:18px;accent-color:#7c3aed}",
      ".cp-opt label{font-weight:700;font-size:.95rem}",
      ".cp-opt small{color:#6b7280;font-size:.82rem;line-height:1.4;display:block;margin-top:4px}",
      ".cp-actions{display:flex;gap:10px;margin-top:16px;justify-content:flex-end}",
      ".cp-actions .cb-btn{padding:10px 16px}"
    ].join("");
    var style = document.createElement("style");
    style.id = "consent-css";
    style.textContent = css;
    document.head.appendChild(style);
  }

  function acceptAll() { persist({ necessary: true, analytics: true, ads: true }); teardown(); syncAdsPendingClass(); broadcast(); }
  function rejectAll() { persist({ necessary: true, analytics: false, ads: false }); teardown(); syncAdsPendingClass(); broadcast(); }

  function showPanel() {
    if (panelEl) return;
    var current = read() || DEFAULTS;
    panelEl = document.createElement("div");
    panelEl.className = "consent-panel";
    panelEl.setAttribute("role", "dialog");
    panelEl.setAttribute("aria-modal", "true");
    panelEl.innerHTML =
      '<div class="cp-card">' +
      "<h2>Cookie & privacy preferences</h2>" +
      "<p>Choose which categories you allow. Necessary services always run.</p>" +
      '<div class="cp-opt"><input type="checkbox" id="cp-necessary" checked disabled><div><label>Necessary</label><small>Core functionality and site security.</small></div></div>' +
      '<div class="cp-opt"><input type="checkbox" id="cp-analytics"><div><label>Analytics</label><small>Anonymous usage stats to improve the site.</small></div></div>' +
      '<div class="cp-opt"><input type="checkbox" id="cp-ads"><div><label>Advertising</label><small>Personalized ads via our ad partners.</small></div></div>' +
      '<div class="cp-actions">' +
      '<button type="button" class="cb-btn cb-btn-subtle" id="cp-cancel">Cancel</button>' +
      '<button type="button" class="cb-btn cb-btn-ghost" id="cp-reject">Reject all</button>' +
      '<button type="button" class="cb-btn cb-btn-primary" id="cp-save">Save preferences</button>' +
      "</div></div>";

    var analyticsInput = panelEl.querySelector("#cp-analytics");
    var adsInput = panelEl.querySelector("#cp-ads");
    analyticsInput.checked = current.analytics;
    adsInput.checked = current.ads;

    panelEl.querySelector("#cp-cancel").addEventListener("click", teardown);
    panelEl.querySelector("#cp-reject").addEventListener("click", rejectAll);
    panelEl.querySelector("#cp-save").addEventListener("click", function () {
      persist({ necessary: true, analytics: analyticsInput.checked, ads: adsInput.checked });
      teardown();
      syncAdsPendingClass();
      broadcast();
    });

    document.body.appendChild(panelEl);
  }

  function teardown() {
    if (bannerEl) { bannerEl.remove(); bannerEl = null; }
    if (panelEl) { panelEl.remove(); panelEl = null; }
  }

  function showBanner() {
    if (bannerEl) return;
    bannerEl = document.createElement("div");
    bannerEl.className = "consent-banner";
    bannerEl.innerHTML =
      '<div class="cb-inner">' +
      "<p>We use cookies and third-party services to show ads and improve the site. " +
      'See our <a href="privacy.html">Privacy Policy</a>.</p>' +
      '<button type="button" class="cb-btn cb-btn-subtle" id="cb-manage">Manage</button>' +
      '<button type="button" class="cb-btn cb-btn-ghost" id="cb-reject">Reject</button>' +
      '<button type="button" class="cb-btn cb-btn-primary" id="cb-accept">Accept all</button>' +
      "</div>";
    bannerEl.querySelector("#cb-accept").addEventListener("click", acceptAll);
    bannerEl.querySelector("#cb-reject").addEventListener("click", rejectAll);
    bannerEl.querySelector("#cb-manage").addEventListener("click", showPanel);
    document.body.appendChild(bannerEl);
  }

  // A persistent "Cookie preferences" link in the footer so users can change
  // their mind at any time.
  function ensureFooterLink() {
    var links = document.querySelector(".footer-links");
    if (!links) return;
    if (links.querySelector(".cookie-prefs")) return;
    var a = document.createElement("a");
    a.href = "#";
    a.className = "cookie-prefs";
    a.textContent = "Cookie preferences";
    a.style.marginLeft = "6px";
    a.addEventListener("click", function (e) { e.preventDefault(); showPanel(); });
    links.appendChild(a);
  }

  // ---- Public API ----
  window.Consent = {
    get: function () { return read() || DEFAULTS; },
    has: function (key) { var c = read(); return !!(c && c[key]); },
    on: function (fn) { listeners.push(fn); },
    openPanel: showPanel
  };

  if (!read()) {
    injectStyles();
    showBanner();
  } else {
    ensureFooterLink();
  }
})();
