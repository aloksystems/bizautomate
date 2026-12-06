(function () {
  "use strict";

  // ---- Mobile nav toggle ----
  var toggle = document.getElementById("nav-toggle");
  var nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ---- Scroll reveal ----
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in-view");
          revealObs.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  // ---- Reading progress ----
  var progress = document.getElementById("reading-progress");
  if (progress && "IntersectionObserver" in window) {
    var sentinel = document.createElement("div");
    sentinel.style.position = "absolute";
    sentinel.style.top = "0";
    sentinel.style.height = "1px";
    document.body.appendChild(sentinel);
    var progObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) progress.style.width = "0%";
      });
    });
    progObs.observe(sentinel);
    window.addEventListener("scroll", function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      progress.style.width = pct + "%";
    }, { passive: true });
  }

  // ---- Back to top ----
  var toTop = document.getElementById("to-top");
  if (toTop) {
    function toggleToTop() {
      toTop.classList.toggle("visible", window.scrollY > 600);
    }
    window.addEventListener("scroll", toggleToTop, { passive: true });
    toggleToTop();
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ---- Table of contents ----
  var toc = document.querySelector(".toc ul");
  var prose = document.querySelector(".prose");
  if (toc && prose) {
    var headings = prose.querySelectorAll("h2, h3");
    var links = [];
    headings.forEach(function (h, i) {
      if (!h.id) h.id = "section-" + i;
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent;
      if (h.tagName === "H3") a.style.paddingLeft = "22px";
      li.appendChild(a);
      toc.appendChild(li);
      links.push(a);
    });
    if ("IntersectionObserver" in window && links.length) {
      var codeObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            links.forEach(function (a) {
              a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id);
            });
          }
        });
      }, { rootMargin: "-20% 0px -70% 0px" });
      headings.forEach(function (h) { codeObs.observe(h); });
    }
  }

  // ---- Auto year ----
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---- Post data (would come from a CMS/JSON in production) ----
  var posts = [
    {
      title: "Top 5 AI tools for small business in 2026",
      tag: "Tools",
      desc: "Free and low-cost AI tools that handle email, content, and customer support.",
      link: "posts/ai-tools-2026.html"
    },
    {
      title: "How to automate email marketing: step-by-step",
      tag: "Tutorial",
      desc: "A practical guide to automating every manually sent email.",
      link: "posts/email-automation.html"
    },
    {
      title: "Handle customer support with AI (24/7)",
      tag: "Use-case",
      desc: "How to improve customer satisfaction with chatbots and support tools.",
      link: "posts/ai-customer-support.html"
    },
    {
      title: "Free tools for small business: starter checklist",
      tag: "Checklist",
      desc: "The most essential free tools to get started on a budget.",
      link: "posts/free-tools-checklist.html"
    },
    {
      title: "Invoice and billing automation tools compared",
      tag: "Comparison",
      desc: "The best invoicing tools for India — features, pricing, and reviews.",
      link: "posts/invoicing-tools.html"
    }
  ];

  // Expose for dynamic reveal refresh (define before post-list renders).
  window.__revealRefresh = function () {
    var fresh = document.querySelectorAll(".reveal:not(.in-view)");
    if ("IntersectionObserver" in window && fresh.length) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in-view");
            obs.unobserve(en.target);
          }
        });
      }, { threshold: 0.12 });
      fresh.forEach(function (el) { obs.observe(el); });
    } else {
      fresh.forEach(function (el) { el.classList.add("in-view"); });
    }
  };

  var listEl = document.getElementById("post-list");
  if (listEl) {
    var html = "";
    posts.forEach(function (p) {
      html +=
        '<a class="post-card reveal" href="' + p.link + '">' +
        '<span class="tag badge">' + p.tag + "</span>" +
        "<h3>" + p.title + "</h3>" +
        "<p>" + p.desc + "</p>" +
        '<span class="post-meta">Read guide <span class="arrow">→</span></span>' +
        "</a>";
    });
    listEl.innerHTML = html;
    if (window.__revealRefresh) window.__revealRefresh();
  }

  // ---- Related posts ----
  var relatedEl = document.getElementById("related");
  if (relatedEl) {
    var currentPath = window.location.pathname.split("/").pop();
    var others = posts.filter(function (p) { return p.link !== "posts/" + currentPath; });
    var relHtml = "";
    others.slice(0, 3).forEach(function (p) {
      relHtml +=
        '<a class="post-card reveal" href="../' + p.link.replace("posts/", "") + '">' +
        '<span class="tag badge">' + p.tag + "</span>" +
        "<h3>" + p.title + "</h3>" +
        '<span class="post-meta">Read guide <span class="arrow">→</span></span>' +
        "</a>";
    });
    relatedEl.innerHTML = relHtml;
    if (window.__revealRefresh) setTimeout(window.__revealRefresh, 50);
  }

  // ---- Newsletter form ----
  var form = document.getElementById("newsletter-form");
  var statusEl = document.getElementById("form-status");

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = document.getElementById("email").value.trim();
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(email)) {
        showStatus("Please enter a valid email address.", "error");
        return;
      }

      var cfg = window.SITE_CONFIG && window.SITE_CONFIG.newsletter;
      var provider = cfg && cfg.provider;
      var endpoint = cfg && cfg.endpoint;

      if (!provider || provider === "none" || !endpoint) {
        // No backend configured — never claim a false success.
        showStatus(
          "Newsletter signup is not connected yet. Please check back soon.",
          "error"
        );
        return;
      }

      // POST to the configured provider.
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: email, _subject: "BizAutomate newsletter signup" })
      })
        .then(function (res) {
          if (!res.ok) {
            throw new Error("Bad response " + res.status);
          }
          return res.json();
        })
        .then(function () {
          showStatus("✅ Thank you! Please check your inbox to confirm.", "success");
          form.reset();
        })
        .catch(function () {
          showStatus("Something went wrong. Please try again.", "error");
        });
    });
  }

  function showStatus(msg, type) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className = "form-status " + type;
  }
})();
