# Naman Bindra: portfolio

React + Vite, plain CSS. A static site with a 3D avatar that looks at your cursor.

## Run it locally

Needs Node 22 or newer.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # writes dist/
npm run preview   # serves dist/
```

## Edit the content

All text is in `src/data/content.js`. An empty `url` shows the item as plain text instead of a link.
Colours, including the accents in the palette menu, are in `src/styles/tokens.css`.

The avatar's sweater follows the palette. To keep it red, set
`shirtFollowsPalette: false` in `src/data/content.js`. The colours are the
`--shirt` values in `tokens.css`.

## Deploy

Live at **https://namanbindra.com** (`www` redirects there). Every push to `main`
builds and deploys through `.github/workflows/deploy.yml`. The domain is set in
Settings → Pages. Vercel also works: import the repository, no settings needed.

## The avatar

The original artwork (`character-hero/`: a background plate and a sheet of 49
frames) is private and not in this repository. `scripts/extract_frames.py` removes the white background and writes
transparent WebP frames to `public/avatar/`, in two sizes (`sm` is for phones).

| Frames | Pose |
| --- | --- |
| 0–22 | looking left (0 is furthest) |
| 23 | facing the camera |
| 24–45 | looking right (45 is furthest) |
| 46–48 | blink |

You only need to run it again if the artwork changes:

```bash
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements.txt
.venv/bin/python scripts/extract_frames.py
```

`src/hooks/useAvatar.js` maps the pointer to a frame. The `FEEL` values at the
top set how fast and how far the head turns.

## Rights

The avatar artwork is © Naman Bindra. All rights reserved; please do not reuse it.
