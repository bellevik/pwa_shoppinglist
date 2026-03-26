# Soft Cart Shopping List PWA

A compact full-stack shopping list PoC with a soft neomorphic UI, a React + Vite frontend, and an Express + SQLite backend. It is designed to run on your Mac Mini and be reachable from your phone on the same Wi-Fi.

## Stack

- Frontend: React, TypeScript, Vite, `vite-plugin-pwa`
- Backend: Node.js, Express, `better-sqlite3`
- Persistence: SQLite at `backend/data/shopping-list.db`

## Project layout

```text
.
├── backend
│   ├── data
│   └── src
└── frontend
    ├── public/icons
    └── src
```

## Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

## Run in development

Start the backend first:

```bash
cd backend
npm run dev
```

Then start the frontend dev server in another terminal:

```bash
cd frontend
npm run dev
```

Local dev URLs:

- Frontend: `http://localhost:4173`
- Backend API: `http://localhost:3001/api/items`

The Vite dev server proxies `/api` to the backend, so the browser only needs the frontend URL during development.

## Run on your phone over local Wi-Fi

### Easiest option

Build the frontend once, then let the backend serve the PWA and the API from the same port:

```bash
cd frontend
npm run build

cd ../backend
npm run dev
```

Open this from your phone:

```text
http://<MAC_MINI_LOCAL_IP>:3001
```

This keeps the installable PWA and API on one origin, which is the simplest local-network setup.

### Frontend preview option

If you want to preview the production frontend separately:

```bash
cd frontend
VITE_API_BASE_URL=http://<MAC_MINI_LOCAL_IP>:3001 npm run preview -- --host 0.0.0.0 --port 4173
```

Then open:

```text
http://<MAC_MINI_LOCAL_IP>:4173
```

## How to find your Mac Mini local IP

Use either of these:

```bash
ipconfig getifaddr en0
ipconfig getifaddr en1
```

Or look in System Settings -> Network.

If your phone cannot reach the app, check:

- Mac firewall settings
- that both devices are on the same Wi-Fi
- that the backend is running on `0.0.0.0:3001`
- that the frontend dev or preview server is running on `0.0.0.0:4173` when using those modes

## Build frontend

```bash
cd frontend
npm run build
```

The build output goes to `frontend/dist`.

## Preview production frontend

```bash
cd frontend
VITE_API_BASE_URL=http://<MAC_MINI_LOCAL_IP>:3001 npm run preview -- --host 0.0.0.0 --port 4173
```

## SQLite storage

- Database path: `backend/data/shopping-list.db`
- Database file is created automatically on backend startup
- The `shopping_items` table is initialized automatically if missing

## Reset the database for testing

Stop the backend, then remove the SQLite files:

```bash
rm -f backend/data/shopping-list.db backend/data/shopping-list.db-shm backend/data/shopping-list.db-wal
```

Restart the backend and a fresh database will be created.

## API overview

- `GET /api/items`
- `POST /api/items`
- `PUT /api/items/:id`
- `PATCH /api/items/:id/toggle`
- `DELETE /api/items/:id`

## PWA install test steps

1. Run the built frontend through the backend or use the preview server.
2. Open the app in Safari or Chrome on your phone.
3. Install it using the browser install/share flow.
4. Re-open it from the home screen and confirm it launches as a standalone app.

## Offline behavior and limitations

- The app shell is cached after the first production visit.
- The UI stores the last successfully fetched list in local storage, so previously seen items can still render when the backend is unavailable.
- SQLite remains on the Mac Mini, so create, edit, toggle, and delete actions still require the local backend to be reachable.
- When the backend cannot be reached, the UI shows a clear sync warning instead of pretending changes were saved.

## Verification checklist

- [ ] Backend starts without manual DB setup
- [ ] SQLite file created automatically
- [ ] Frontend opens on Mac Mini
- [ ] Frontend opens on phone over Wi-Fi
- [ ] Items can be added
- [ ] Items persist after restart
- [ ] Items can be toggled completed
- [ ] Items can be edited
- [ ] Items can be deleted
- [ ] PWA can be installed
- [ ] App shell opens offline after first load
