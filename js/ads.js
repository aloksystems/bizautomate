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

  // Display units injected as atOptions + loader script. Each unit is loaded
  // synchronously so it captures its own atOptions (required when multiple
  // display units appear on the same page).
  var DISPLAY_UNITS = {
    "468x60":  { key: "81d21ed8d28034cea57d79d77a6c234c", width: 468, height: 60 },
    "300x250": { key: "40ffe38215a09bc3c17e98bed142bdc1", width: 300, height: 250 },
    "160x300": { key: "03d9d34ede65d1830d2ece5dd24a6421", width: 160, height: 300 },
    "160x600": { key: "c73bce205f5fecbe9451a5e2cdf451c3", width: 160, height: 600 },
    "728x90":  { key: "7a408507f6aa2066ce6a92977781c054", width: 728, height: 90 },
    "320x50":  { key: "9856521bd7f951b66948e89dabb4ba4e", width: 320, height: 50 }
  };

  var injected = false;

  function makeEl(tag, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function makeSlot(name) {
    var slot = makeEl("div", "ad-slot");
    slot.setAttribute("data-ad", name);
    slot.setAttribute("aria-label", "Advertisement");
    var label = makeEl("span", "ad-slot-label");
    label.textContent = "Advertisement";
    slot.appendChild(label);
    return slot;
  }

  function appendScript(src, sync) {
    var s = document.createElement("script");
    s.src = src;
    s.setAttribute("data-cfasync", "false");
    if (!sync) s.async = true;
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
    // Synchronous load: executes immediately and captures the atOptions above.
    appendScript("https://bicea.org/22/" + cfg.key, true);
  }

  // Fill the empty left/right margins with a cluster of sticky vertical ads on
  // wide screens so every page is surrounded by advertising.
  function injectSideRails() {
    if (window.innerWidth < 1400) return;
    ["left", "right"].forEach(function (side) {
      var rail = makeEl("div", "ad-side ad-side--" + side);
      var inner = makeEl("div", "ad-side__inner");
      [makeSlot("160x600"), makeSlot("160x300")].forEach(function (slot) {
        inner.appendChild(slot);
      });
      rail.appendChild(inner);
      document.body.appendChild(rail);

      var slots = rail.querySelectorAll("[data-ad]");
      Array.prototype.forEach.call(slots, function (slotEl) {
        injectDisplayUnit(slotEl.getAttribute("data-ad"));
      });
    });
  }

  // Static/informational articles with no ad slot get an inline box ad so they
  // are never ad-free on any device.
  function injectContentAd() {
    var contents = document.querySelectorAll(".article .content");
    Array.prototype.forEach.call(contents, function (node) {
      if (node.querySelector(".ad-slot")) return;
      var slot = makeSlot("300x250");
      node.insertBefore(slot, node.firstChild);
      injectDisplayUnit("300x250");
    });
  }

  // Adsterra global scripts append floating widgets directly to <body> after
  // the footer, so they render below it. Relocate any in-flow widget so it
  // sits just above the footer instead.
  function keepAdsAboveFooter() {
    var footer = document.querySelector(".site-footer");
    if (!footer || footer.parentNode !== document.body) return;

    function relocate() {
      var children = Array.prototype.slice.call(document.body.children);
      for (var i = 0; i < children.length; i++) {
        var el = children[i];
        if (el === footer || el.parentNode !== document.body) continue;
        var style = window.getComputedStyle(el);
        if (style.position === "fixed" || style.position === "sticky") continue;
        var r = el.getBoundingClientRect();
        var fr = footer.getBoundingClientRect();
        if (r.height > 0 && r.top >= fr.bottom) {
          footer.parentNode.insertBefore(el, footer);
          // Center the relocated ad widget and give it breathing room.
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
      if (cfg) injectDisplayUnit(name);
    });

    injectContentAd();
    injectSideRails();
    keepAdsAboveFooter();
  }

  // Ads always load, regardless of consent (site owner decision).
  run();
})();
