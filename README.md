# Khidhari Solutions

Website for Khidhari Solutions, a web, creative, marketing and growth agency.

Plain HTML, CSS and JavaScript, with no build step.

## Pages
- `index.html`: home
- `services.html`: services
- `process.html`: our process
- `case-studies.html`: case studies
- `apply.html`: contact form (Formspree)

Shared styles are in `style.css` and shared scripts in `script.js`.

## Brand files
In `images/brand/`, exported from Figma as SVG and PNG:
- `logo-on-dark`, `logo-on-light`: main logo
- `logo-mono-white`, `logo-mono-black`: one-colour versions
- `symbol-on-dark`, `symbol-on-light`: symbol only
- `icon`, `icon-square`: app icon and social avatar

## Run locally
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.

## Before launch
- Replace `YOUR_FORM_ID` in `apply.html` with your Formspree form ID.
- If you add a custom domain, replace `https://brandignite-lab.vercel.app` in all pages, `robots.txt` and `sitemap.xml`.
