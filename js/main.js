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

      // Simulate submission; connect to your email service provider here.
      showStatus("✅ Thank you! Your first email is on the way.", "success");
      form.reset();
    });
  }

  function showStatus(msg, type) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className = "form-status " + type;
  }
})();
