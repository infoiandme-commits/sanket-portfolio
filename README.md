# Sanket Shinde — Portfolio

Static site. No build step, no framework — push and deploy.

## Files
- `index.html` — page structure
- `style.css` — theme, layout, animation styles
- `script.js` — cursor, scramble-text hero, scroll-progress ring, 3D tilt cards, pinned horizontal tools rail, reveals, modal
- `images/` — 6 real project images used across the site

## Signature effects in this build
1. **Text-scramble hero** — headline resolves letter-by-letter from random characters on load.
2. **Scroll-progress ring** — fixed circular indicator (bottom-right) fills as you scroll; click it to jump to top.
3. **3D tilt project cards** — bento cards tilt in perspective toward the cursor with a moving light-shine, in the Work section.
4. **Pinned horizontal tools rail** — the Tools section locks in place while you scroll and the cards glide past horizontally.

## Deploy to Vercel via GitHub

1. Push these files to a new GitHub repo:
   ```
   git init
   git add .
   git commit -m "portfolio site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/sanket-portfolio.git
   git push -u origin main
   ```
2. On [vercel.com](https://vercel.com) → **Add New Project** → import the repo.
3. Framework preset: **Other** (plain HTML, no build command).
4. **Deploy**. You'll get a live `.vercel.app` URL — attach `sanketshinde.com` later from Project → Settings → Domains.

## Editing content
- Text/copy: edit directly inside `index.html`.
- Colors/fonts: edit the `:root` variables at the top of `style.css`.
- Swap a project image: replace the file in `images/`, keep the same filename, and update the matching entry in `script.js`'s `projectData` object if the description should change.
