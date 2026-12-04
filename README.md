# ⚡ BizAutomate

AI and software guides for small businesses in India. Practical, budget-focused, and written for real Indian use-cases — GST invoicing, UPI payments, WhatsApp-heavy communication, and mobile-first working.

Live: **https://aloksystems.github.io/bizautomate/**

## Features

- **Static HTML/CSS/JS** — fast, no build step, no frameworks.
- **Mobile-first** — loads quickly on the low-cost Android devices most Indian SMB owners use.
- **5 real guides** with pricing verified from official vendor pages (ChatGPT, MailerLite, Brevo, Calendly, Chatwoot, Zoho Invoice).
- **SEO-ready** — unique titles, meta descriptions, canonical URLs, Open Graph image, Twitter cards, Organization + Breadcrumb structured data, `sitemap.xml`, `robots.txt`.
- **Consent-first privacy** — a consent banner gates all third-party advertising and analytics scripts until the user accepts; a "Cookie preferences" link lets users change choices anytime.
- **Security hardened** — security headers for Apache (`.htaccess`) and Netlify (`_headers`), `security.txt`, a 404 page, honest client-side newsletter validation (never fakes success).
- **Privacy & legal** — dedicated Privacy Policy and Terms of Service with a Grievance Officer and data-breach protocol (DPDP/GDPR aligned).
- **Advertising** — Adsterra Popunder and Social Bar on the homepage and article pages; native and display placements are clearly labeled and only load after advertising consent; Smartlink is a labeled sponsored link.
- **Analytics-ready** — GA4 and Microsoft Clarity loaders (consent-gated) ready in `js/config.js`.

## Project structure

```
.
├── index.html              # Homepage
├── about.html              # About page
├── privacy.html            # Privacy policy
├── terms.html              # Terms of Service + grievance officer
├── 404.html                # Custom 404
├── robots.txt
├── sitemap.xml
├── security.txt
├── .gitignore              # Excludes auto-clicker/ and local junk
├── .htaccess               # Apache security headers
├── _headers                # Netlify security headers
├── assets/
│   ├── favicon.svg
│   └── og-image.png        # Open Graph share image
├── css/
│   └── style.css
├── js/
│   ├── config.js           # Site config (base URL, newsletter, analytics)
│   ├── consent.js          # Consent banner + gating manager
│   ├── analytics.js        # GA4/Clarity loader (consent-gated)
│   ├── ads.js              # Consent-gated Adsterra loader (all units)
│   └── main.js             # Post list render + newsletter handling
└── posts/
    ├── ai-tools-2026.html
    ├── email-automation.html
    ├── ai-customer-support.html
    ├── free-tools-checklist.html
    └── invoicing-tools.html
```

## Local development

You need nothing but a static file server:

```bash
cd "D:\projects\New folder"
python -m http.server 8000
```

Then open http://localhost:8000/

## Deployment

### GitHub Pages (default)

1. Push the `main` branch to GitHub.
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, choose source **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Save. Your site is live at `https://<username>.github.io/bizautomate/`.

> GitHub Pages serves over HTTPS automatically. It does not support custom response headers, so for full security-header coverage use Netlify or an Apache host below.

### Netlify

1. Connect the repo to Netlify (build command: none; publish directory: `.`).
2. Netlify honors the `_headers` file automatically.

### Apache (cPanel / shared hosting)

- Upload the files. The `.htaccess` file applies the security headers automatically.

## Configuration

Edit `js/config.js`:

| Key | Purpose |
|-----|---------|
| `baseUrl` | Canonical URL used in `<link rel="canonical">` and the sitemap. Update if you use a custom domain. |
| `newsletter.provider` | `formspree`, `mailerlite`, or `none`. |
| `newsletter.endpoint` | The form POST endpoint (e.g. Formspree form ID). |
| `analytics.ga4Id` | Your Google Analytics 4 Measurement ID to enable GA (consent-gated). |
| `analytics.clarityId` | Your Microsoft Clarity project ID (consent-gated). |

> The newsletter form never reports a false success. Until you set a real endpoint, it validates the email and shows a clear "not connected" message.

## Advertising

Adsterra ad units are placed on the homepage and selected guides. Popunder and Social Bar scripts load on the homepage and article pages. Ads are marked as advertising or sponsored links; third-party ad providers may use cookies or similar technologies (see `privacy.html`).

The ad units are injected by `js/ads.js` only after advertising consent, so no inline `atOptions` scripts remain in the HTML. The site uses a restrictive Content Security Policy on hosts that support `_headers` or `.htaccess`. The live host is Wasmer static hosting (see `CNAME`); if that host does not apply custom response headers, terminate the site behind a CDN (e.g. Cloudflare) that adds the security headers defined in `.htaccess`/`_headers`.

## Testing

Run the built-in checks (see `tools/check-site.ps1`), which verify:

- All internal links resolve to existing files.
- Every HTML page is well-formed.
- Required SEO/security files exist.
- No obviously broken references.

Or run them manually:

```powershell
powershell -ExecutionPolicy Bypass -File tools\check-site.ps1
```

## Content & accuracy

- Tool pricing and limits were checked against official vendor pages.
- Vendor plans change often. Each guide includes a note to verify current details on the official site.
- This site does not provide legal, tax, or financial advice.

## License

Content and code © 2026 BizAutomate. See the repo for details.
