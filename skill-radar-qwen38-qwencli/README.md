# Skill Radar

A 100% static web app for jotting down your skills, rating them 1–10, and turning them into a
**trading-card-style skill radar** you can share with a single link.

No server, no build step, no dependencies, no accounts — the URL *is* the data.

## Features

- **Skill editor** — name, title, and skill rows (name + 1–10 slider), add/remove up to 12 skills,
  with a live card preview that updates as you type.
- **Radar chart** — hand-rolled SVG spider chart with glowing gradient fill, grid rings, and
  per-skill labels; degrades gracefully for 1–2 skills.
- **Trading-card UI** — animated iridescent "foil" border, dark glass card face, gradient name,
  skill bars, stats footer (count / average / peak), and a generated serial number.
- **Share via URL** — the entire card is encoded as compact base64url JSON in the URL hash
  (`#d=...`). Copy the link, send it anywhere; opening it renders the card directly with
  Copy / Edit / New actions.
- **4 themes** — Holo (default), Ember, Aurora, Royal. The chosen theme is stored in the link.
- **Responsive** — side-by-side editor + preview on desktop, stacked single column on mobile
  with touch-friendly controls.

## Run it

It's plain static files — any of these work:

```bash
# option 1: just open it
open index.html

# option 2: local server
python3 -m http.server 8000
# → http://localhost:8000
```

## Host it

Drop the three files (`index.html`, `styles.css`, `app.js`) on any static host:
GitHub Pages, Netlify, Cloudflare Pages, S3, an `nginx` root, … no configuration needed.
Shared links use the URL fragment, so deep links never hit the server.

## How the URL works

```
https://your.host/#d=<base64url-encoded JSON>
```

The payload is compact JSON: `{v, n: name, t: title, th: theme, s: [[skill, level], ...]}`,
UTF-8 → base64url. Decoding is pure client-side; nothing is sent anywhere.

---

## Test log

### prompt
I want you to create a website that helps someone jot down their skills and assign how skilled they are. I want to use a radar chart (also called a spider chart or web chart) to display the skills. I want the UI to sort of look like trading card so people can share their card to others. The url should have all the info they need so it's completely static. I want the user to be able to easily fill out the data to populate the radar chart. I want it to be desktop and mobile friendly. Pick An aesthetically pleasing theme

### results (previous iteration)
Decent, but worse than qwen.

not mobile friendly
visually the text input boxes are not decorated
copy link works
