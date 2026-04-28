# HUNTER JACOBS MODS STORE

Upload-ready FiveM services website with:

- landing page
- working `Generate` page
- 3D concept page
- pricing, hosting, and contact pages
- backend export route for FiveM JS resource zips
- separate coords file download support

## Main pages

- `frontend/index.html`
- `frontend/ai-studio.html`
- `frontend/studio.html`
- `frontend/pricing.html`
- `frontend/server-hosting.html`
- `frontend/contact.html`

## Backend routes

- `POST /api/ai/generate`
- `POST /api/ai/generate-3d`
- `POST /api/ai/export-js-resource`
- `GET /api/contact`
- `GET /health`

## Exported resource files

Each generated JS zip includes:

- `fxmanifest.lua`
- `config.js`
- `client.js`
- `server.js`
- `coords.json`
- `coords.lua`
- `README.txt`

## Pricing

- `QBCore One` - `$15`
- `QBCore All In One` - `$40`
- `QBCore Full One-of-One` - `$200`

## Contact

- Discord: `kingjr420.`
- Email: `midnighthauntings4@gmail.com`
- Square: `https://square.link/u/Yr1MpnbV`

## Run it

1. Open a terminal in `backend`
2. Run `npm install`
3. Run `npm start`
4. Open `http://localhost:3000`

## Notes

- The homepage and Generate page both support concept generation.
- The JS zip export requires the backend server to be running.
- The generated zip is a starter FiveM JS resource structure for txAdmin/resource folders.
