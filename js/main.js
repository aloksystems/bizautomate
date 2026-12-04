(function () {
  "use strict";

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

  var listEl = document.getElementById("post-list");
  if (listEl) {
    var html = "";
    posts.forEach(function (p) {
      html +=
        '<a class="post-card" href="' + p.link + '">' +
        '<span class="tag">' + p.tag + "</span>" +
        "<h3>" + p.title + "</h3>" +
        "<p>" + p.desc + "</p>" +
        "</a>";
    });
    listEl.innerHTML = html;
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
