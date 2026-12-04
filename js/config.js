// Site-wide configuration.
// Edit these values when deploying (custom domain, newsletter endpoint, analytics).
window.SITE_CONFIG = {
  // Base URL without trailing slash. Used for canonical links, sitemap and OG tags.
  // Example: "https://aloksystems.github.io/bizautomate" (GitHub Pages)
  //          "https://bizautomate.com"                            (custom domain)
  baseUrl: "https://aloksystems.github.io/bizautomate",

  // Newsletter service endpoint. Public static sites cannot store subscribers on
  // their own, so you point the form at a service that accepts form POSTs.
  // Two supported modes:
  //   1) "provider": "formspree" + endpoint = your Formspree form ID endpoint
  //   2) "provider": "mailerlite" + endpoint = your MailerLite API URL
  // If endpoint is empty, the form performs client-side validation only and
  // shows a clear message — it never claims a false success.
  newsletter: {
    provider: "none",   // "formspree" | "mailerlite" | "none"
    endpoint: ""         // e.g. "https://formspree.io/f/xxxxxxx"
  },

  // Basic analytics. Set to your Google Analytics 4 Measurement ID to enable.
  analytics: {
    ga4Id: "" // e.g. "G-XXXXXXXXXX"
  }
};
