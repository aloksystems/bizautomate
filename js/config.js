// Site-wide configuration.
// Edit these values when deploying (custom domain, newsletter endpoint, analytics).
window.SITE_CONFIG = {
  // Base URL without trailing slash. Used for canonical links, sitemap and OG tags.
  // This matches the live production domain (CNAME -> Wasmer static hosting).
  baseUrl: "https://staticfile-25f15.wasmer.app",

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

  // Analytics (consent-gated). Set IDs to enable; scripts only load after
  // the user grants analytics consent in the consent banner.
  analytics: {
    ga4Id: "",      // e.g. "G-XXXXXXXXXX"
    clarityId: ""   // e.g. "abcd1234"
  }
};
