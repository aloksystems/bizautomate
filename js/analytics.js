/*
 * BizAutomate analytics loader (consent-gated).
 *
 * Loads Google Analytics 4 and Microsoft Clarity only when:
 *   - analytics consent has been granted, AND
 *   - the corresponding ID is configured in js/config.js
 * If no IDs are configured, nothing loads.
 */
(function () {
  "use strict";

  function injectGa4(measurementId) {
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", measurementId);
  }

  function injectClarity(projectId) {
    var script = document.createElement("script");
    script.textContent =
      "(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};" +
      "t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/"+i+"';" +
      "y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);" +
      "})(window,document,'clarity','script','" + projectId + "');";
    document.head.appendChild(script);
  }

  function run() {
    var cfg = window.SITE_CONFIG && window.SITE_CONFIG.analytics;
    if (!cfg) return;
    if (cfg.ga4Id && window.Consent.has("analytics")) injectGa4(cfg.ga4Id);
    if (cfg.clarityId && window.Consent.has("analytics")) injectClarity(cfg.clarityId);
  }

  function init() {
    if (!(window.Consent && window.SITE_CONFIG)) return;
    if (window.Consent.has("analytics")) {
      run();
    } else {
      window.Consent.on(function () {
        if (window.Consent.has("analytics")) run();
      });
    }
  }

  init();
})();
