# Rent Roll — client

A React + Vite UI for the property/unit/tenant CRUD API in your `src/` backend.

## Setup

```bash
cd client
npm install
npm run dev
```

The dev server proxies `/api` to `http://localhost:3001` (see `vite.config.js`).
If your API runs elsewhere, either set `VITE_API_PROXY_TARGET` before `npm run dev`,
or copy `.env.example` to `.env` and set `VITE_API_URL` to the full API base URL
(useful for a deployed build where there's no dev proxy).

Make sure the backend is running with `DATABASE_URL` set (see its own README/env
example) — the sidebar shows an "API connected" / "API unreachable" indicator
that pings `GET /api/health` on load.

## Pages

- **Rent Roll** (`/`) — reads `GET /api/portfolio`: occupancy totals plus a
  searchable table of every unit, its tenant (if any), and rent.
- **Properties** (`/properties`) — full CRUD on `properties`, and CRUD on each
  property's `units` (units are nested under a property in the API, so each
  property row expands to show/add/edit/delete its units).
- **Tenants** (`/tenants`) — full CRUD on `tenants`.

## Known gaps (from the API, not the client)

- **`landlord_id`**: `POST /properties` requires it, but there's no
  `/landlords` route to look one up. The sidebar's "Landlord ID" control
  lets you paste one in once (stored in `localStorage`) and it prefills new
  property forms. You can still override it per-property.
- **Leases / tenant assignment**: the portfolio view reads occupancy from
  `v_portfolio_units`, but no route lets you create or end a lease, so the
  client can only *show* who's in a unit — not assign or move tenants. Add a
  `leases` route (and controller/service) to close that loop, and this UI can
  grow a matching form.

## Structure

```
src/
  api/         thin fetch wrappers, one per resource + a shared client.js
  components/  shared UI: Modal, ConfirmDialog, Toast stack, forms, cards
  context/     ToastContext (notifications), SettingsContext (landlord id)
  pages/       Dashboard, Properties, Tenants, NotFound
```
