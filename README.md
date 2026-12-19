# WarOver Nepal — B2B Wholesale Static Site

Static marketing site for **WarOver Nepal** — B2B menswear wholesale from Siliguri (IN) to Nepal.

- **Stack:** HTML5 + Tailwind CSS v4 (CLI) + vanilla JS. No backend.
- **Hosting:** Vercel.
- **Pages:** `index.html` (landing) and `catalog.html` (catalog).

## Quick start (local dev)

```bash
npm install
npm run dev       # watches src/input.css -> assets/css/styles.css
```

In another terminal:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

To build the minified CSS (required before deploy):

```bash
npm run build
```

## Project structure

```
index.html                 Landing page
catalog.html               Catalog page
src/input.css              Tailwind v4 source + design system
assets/css/styles.css      Compiled CSS (gitignored, built by Vercel)
assets/js/config.js        EDIT: WhatsApp #, Web3Forms key, PDF path
assets/js/main.js          Nav, WhatsApp links, floating button, catalog renderer
assets/js/forms.js         Web3Forms submit handlers
assets/js/catalog.json     EDIT: product data
assets/img/products/*.svg  Placeholder product images
assets/pdf/                Gated line-sheet PDF
vercel.json                Deploy config (headers, clean URLs)
robots.txt, sitemap.xml    SEO
```

## Replace before launch

1. `assets/js/config.js` — set `whatsappNumber` and `web3formsKey` (free key at https://web3forms.com)
2. `assets/js/catalog.json` — real products (code, name, category, fabric, gsm, colorways, moq, image, badge)
3. `assets/img/products/` — real studio shots (match filenames or update catalog.json paths)
4. `assets/pdf/warover-wholesale-linesheet.pdf` — real lookbook
5. Search HTML for `TODO` (logo, favicon, OG image)
6. `sitemap.xml`, `robots.txt`, `og:url` — final domain
7. Add `assets/img/og-cover.jpg` (1200x630)

## Deploy to Vercel

1. Push repo to GitHub
2. vercel.com -> Add New -> Project -> import repo
3. Build Command: `npm run build` — Output Directory: `.`
4. Deploy

Or via CLI: `vercel --prod`

## Notes

- Wholesale rates are never shown publicly. Request Rate Card opens WhatsApp with article code pre-filled.
- PDF line sheet is form-gated; URL is technically reachable but robots.txt + X-Robots-Tag reduce indexing.
- `assets/css/styles.css` is gitignored — Vercel rebuilds it on deploy.
