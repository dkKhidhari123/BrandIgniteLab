# BrandIgniteLab

Website for BrandIgniteLab, a web, creative, marketing and growth agency.

Plain HTML, CSS and JavaScript, with no build step.

## Pages
- `index.html`: home
- `services.html`: services
- `process.html`: our process
- `case-studies.html`: case studies
- `apply.html`: contact form (Formspree)

Shared styles are in `style.css` and shared scripts in `script.js`.

## Run locally
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.

## Before launch
- Replace `YOUR_FORM_ID` in `apply.html` with your Formspree form ID.
- Replace `https://www.YOUR-DOMAIN.com` with the real domain in all pages, `robots.txt` and `sitemap.xml`.
