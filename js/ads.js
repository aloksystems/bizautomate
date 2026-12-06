(function () {
  "use strict";

  // Page-level script that does not insert visible floating widgets.
  // (Popunder only — the Adsterra Social Bar was removed because it injects a
  //  floating bottom iframe that disrupts the page layout.)
  var GLOBAL_SCRIPTS = [
    "https://afders.org/1/5f19f3f76814206508a66e630d26488d"
  ];

  // Widget scripts that render into a container element.
  var WIDGETS = {
    native: {
      script: "https://bicea.org/21/8dc0445730b2566d865f94a6fad9fc99",
      container: "container-8dc0445730b2566d865f94a6fad9fc99"
    }
  };

  // Display units injected as atOptions + loader script. Each unit is loaded
  // synchronously so it captures its own atOptions (required when multiple
  // display units appear on the same page).
  var DISPLAY_UNITS = {
    "468x60":  { key: "81d21ed8d28034cea57d79d77a6c234c", width: 468, height: 60 },
    "300x250": { key: "40ffe38215a09bc3c17e98bed142bdc1", width: 300, height: 250 },
    "728x90":  { key: "7a408507f6aa2066ce6a92977781c054", width: 728, height: 90 },
    "320x50":  { key: "9856521bd7f951b66948e89dabb4ba4e", width: 320, height: 50 }
  };

  var injected = false;

  function appendScript(src, sync) {
    var s = document.createElement("script");
    s.src = src;
    s.setAttribute("data-cfasync", "false");
    if (!sync) s.async = true;
    document.body.appendChild(s);
  }

  function injectDisplayUnit(el, name) {
    var cfg = DISPLAY_UNITS[name];
    if (!cfg) return;
    window.atOptions = {
      key: cfg.key,
      format: "iframe",
      height: cfg.height,
      width: cfg.width,
      params: {}
    };
    // Synchronous load: executes immediately and captures the atOptions above.
    // The loader is appended inside the slot so the unit renders in place.
    var s = document.createElement("script");
    s.src = "https://bicea.org/22/" + cfg.key;
    s.setAttribute("data-cfasync", "false");
    (el || document.body).appendChild(s);
  }

  // Static/informational articles with no ad slot get an inline box ad so
  // they are never ad-free on any device.
  function injectContentAd() {
    var contents = document.querySelectorAll(".article .content");
    Array.prototype.forEach.call(contents, function (node) {
      if (node.querySelector(".ad-slot")) return;
      var slot = document.createElement("div");
      slot.className = "ad-slot ad-slot--box";
      slot.setAttribute("data-ad", "300x250");
      slot.setAttribute("aria-label", "Advertisement");
      var label = document.createElement("span");
      label.className = "ad-slot-label";
      label.textContent = "Advertisement";
      slot.appendChild(label);
      node.insertBefore(slot, node.firstChild);
      injectDisplayUnit(slot, "300x250");
    });
  }

  // Some Adsterra scripts append their display iframe directly to <body> after
  // the footer, so it renders below it. Relocate any in-flow ad iframe so it
  // sits just above the footer and stays centered.
  function keepAdsAboveFooter() {
    var footer = document.querySelector(".site-footer");
    if (!footer || footer.parentNode !== document.body) return;

    function relocate() {
      var children = Array.prototype.slice.call(document.body.children);
      for (var i = 0; i < children.length; i++) {
        var el = children[i];
        if (el === footer || el.parentNode !== document.body) continue;
        if (el.tagName !== "IFRAME") continue;
        var style = window.getComputedStyle(el);
        if (style.position === "fixed" || style.position === "sticky") continue;
        var r = el.getBoundingClientRect();
        var fr = footer.getBoundingClientRect();
        if (r.height > 0 && r.top >= fr.bottom - 1) {
          footer.parentNode.insertBefore(el, footer);
          el.style.display = "block";
          el.style.marginLeft = "auto";
          el.style.marginRight = "auto";
          el.style.marginTop = "20px";
        }
      }
    }

    relocate();

    var observer = new MutationObserver(function () { relocate(); });
    observer.observe(document.body, { childList: true });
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
      if (cfg) injectDisplayUnit(el, name);
    });

    injectContentAd();
    keepAdsAboveFooter();
  }

  // Ads always load, regardless of consent (site owner decision).
  run();
})();
