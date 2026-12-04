/*
 * BizAutomate ad loader (consent-gated).
 *
 * Adsterra scripts (Popunder, Social Bar, display units) are only injected
 * after the user grants advertising consent via the consent banner.
 * Nothing runs before consent.
 */
(function () {
  "use strict";

  // Global page-level ad scripts (Popunder + Social Bar).
  var GLOBAL_SCRIPTS = [
    "https://afders.org/1/5f19f3f76814206508a66e630d26488d",
    "https://bicea.org/14/5913d5262d78db6d872510ee6790d220"
  ];

  // Widget scripts that render into a container element.
  var WIDGETS = {
    native: {
      script: "https://bicea.org/21/8dc0445730b2566d865f94a6fad9fc99",
      container: "container-8dc0445730b2566d865f94a6fad9fc99"
    }
  };

  // Display units injected as atOptions + loader script.
  var DISPLAY_UNITS = {
    "468x60":  { key: "81d21ed8d28034cea57d79d77a6c234c", width: 468, height: 60 },
    "300x250": { key: "40ffe38215a09bc3c17e98bed142bdc1", width: 300, height: 250 },
    "160x300": { key: "03d9d34ede65d1830d2ece5dd24a6421", width: 160, height: 300 },
    "160x600": { key: "c73bce205f5fecbe9451a5e2cdf451c3", width: 160, height: 600 },
    "728x90":  { key: "7a408507f6aa2066ce6a92977781c054", width: 728, height: 90 },
    "320x50":  { key: "9856521bd7f951b66948e89dabb4ba4e", width: 320, height: 50 }
  };

  var injected = false;

  function appendScript(src) {
    var s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.setAttribute("data-cfasync", "false");
    document.body.appendChild(s);
  }

  function injectDisplayUnit(name) {
    var cfg = DISPLAY_UNITS[name];
    if (!cfg) return;
    window.atOptions = {
      key: cfg.key,
      format: "iframe",
      height: cfg.height,
      width: cfg.width,
      params: {}
    };
    appendScript("https://bicea.org/22/" + cfg.key);
  }

  function run() {
    if (injected) return;
    injected = true;

    GLOBAL_SCRIPTS.forEach(function (src) { appendScript(src); });

    Object.keys(WIDGETS).forEach(function (name) {
      var w = WIDGETS[name];
      var container = document.getElementById(w.container);
      if (container) appendScript(w.script);
    });

    var slots = document.querySelectorAll("[data-ad]");
    Array.prototype.forEach.call(slots, function (el) {
      var name = el.getAttribute("data-ad");
      var cfg = DISPLAY_UNITS[name];
      if (cfg) injectDisplayUnit(name);
    });
  }

  function init() {
    if (window.Consent && window.Consent.has("ads")) {
      run();
    } else if (window.Consent) {
      window.Consent.on(function () {
        if (window.Consent.has("ads")) run();
      });
    }
    // No consent manager present: default to not running ads (safe default).
  }

  init();
})();
