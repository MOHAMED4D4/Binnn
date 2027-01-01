# bainakom (بينكم)

Arabic web page and its password-protected dashboard, deployed on Vercel as the project
`bainakom` (https://bainakom.vercel.app).

## Files

- `index.html` — the public page.
- `panel-3f9c.html` — the dashboard, on an unlisted URL.
- `api/save.js` — stores a submitted pair of numbers in Vercel Blob (`entries/*.json`).
- `api/list.js` — returns the stored entries to the dashboard (POST, password required).
- `robots.txt` — disallows all crawlers.

## Environment variables

Set in the Vercel project settings (names only here; the values are not in this repo):

- `ADMIN_PASSWORD` — password for the dashboard and for `POST /api/list`.
- `BLOB_READ_WRITE_TOKEN` — Vercel Blob read/write token used by both functions.

Repository: https://github.com/MOHAMED4D4/Binnn

## Deploy

Production: https://bainakom.vercel.app — dashboard: https://bainakom.vercel.app/panel-3f9c.html


The Vercel project is connected to this repository: a push to the default branch deploys to
production. There is no build step — static files sit at the repo root and the serverless
functions sit in `api/`.
