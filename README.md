# TribeLabz

Marketing site for **TribeLabz** — a collective of elite AI talent (the *Tribe*) and the venture studio where they build (the *Labs*).

Fast, dependency-free static site. No build step.

## Stack
- Hand-written HTML / CSS / vanilla JS — zero runtime dependencies
- Self-hosted variable fonts (Space Grotesk + Inter) for performance
- AI-generated imagery via Higgsfield
- Deployed to GitHub Pages (served directly from the branch)

## Structure
```
index.html              # the page
assets/
  css/styles.css        # all styles
  js/main.js            # interactions (nav, reveals, counters, cursor glow)
  fonts/*.woff2         # self-hosted variable fonts
  img/*.webp            # optimized imagery
.github/workflows/      # Pages deploy
```

## Local preview
```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy
GitHub Pages serves the site directly from the deploy branch root.
Live at: `https://vijayabhaskar00.github.io/tribelabz/`
