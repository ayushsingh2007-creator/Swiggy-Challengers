# Last Night Discount

A React/Vite restaurant rescue marketplace with a Node.js API, SQLite-backed restaurant data, deterministic inventory and pricing tools, and an admin AI assistant. The customer and admin interface remains a local demo application; it does not connect to a payment processor or production restaurant accounts.

## What is included

- Customer marketplace, search/filter/sort, cart, simulated checkout, order and payment history, order tracking, saved addresses, profile, and subscription demo.
- Admin inventory, offer review, order overview, analytics, and AI Intelligence chat.
- SQLite inventory, order, AI conversation, suggestion, published-offer, and activity records.
- Read-only AI tools for inventory, dish stock, low stock, recorded sales, dish-level sales, waste-risk signals, and active orders.
- Deterministic individual discount and combo previews. Stock, prices, maximum quantities, revenue-at-full-sell-through, and offer expiry are calculated on the server.
- Admin-confirmed offer publishing. Approval revalidates current safe stock and writes a published offer; an AI response by itself never publishes.
- Gemini and OpenAI provider adapters, optional provider fallback, retries, timeouts, usage capture when available, and clearly labelled deterministic fallback.

## Requirements

- Node.js 24 or newer (`node:sqlite` is used for SQLite)
- npm

## Start in demo mode

```sh
npm install
npm run dev
```

Open `http://localhost:5173`. The API runs on port 3001. Without a provider key/model, the assistant uses a read-only, rule-based inventory fallback against the seeded SQLite data.

### Restarting the local prototype

After restarting the Mac, double-click `start-local.command`. It starts the frontend and API and opens `http://127.0.0.1:5173/`, preserving the same browser storage origin as development. Keep the Terminal window open while using the local website. Browser demo data, including the cart, stays in local storage; server data stays in `.data/last-night-discount.sqlite` using SQLite WAL with full sync. The local URL is unavailable while the Mac is powered off; use the cloud deploy for an always-on public URL.

## Configure server-backed admin and live AI

Copy `.env.example` to `.env`, set the server-side values, and restart the app:

```env
ADMIN_EMAIL=admin@lastnightdiscount.in
ADMIN_PASSWORD=choose-a-local-admin-password
SESSION_SECRET=use-a-long-random-secret
AI_PROVIDER=gemini
AI_MODEL=gemini-3.8-flash
GEMINI_API_KEY=your-server-side-key
```

For OpenAI, set `AI_PROVIDER=openai`, `AI_MODEL` to a currently supported model ID, and `OPENAI_API_KEY`. `AI_FALLBACK_PROVIDER` and `AI_FALLBACK_MODEL` are optional. Model IDs are deliberately supplied by environment configuration and are not hardcoded in the app. Provider credentials never go to the browser.

The existing client-side demo admin (`admin@lastnightdiscount.in` / `admin`) can still open the admin interface when the hosted API is unavailable or its server authentication environment variables are missing. In that fallback mode, changes stay in the current browser and authenticated server tools are unavailable. To enable shared server-backed admin tools, set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` in the server environment and redeploy.

## Build, serve, and test

```sh
npm run build
npm start
```

`npm start` serves the production frontend from `dist/` and the API on the same port (default 3001). For a separate Vite preview, run `npm run preview` after building; keep the API running as well.

```sh
npm test
```

## Netlify prototype deploy

`netlify.toml` builds the Vite frontend and routes `/api/*` to the existing Node API through Netlify Server. Netlify Server currently requires Node.js 24 or later and is in Early Access.

Before deploying, set these as Netlify environment variables with the **Functions** scope:

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `SESSION_SECRET` (use a long random value)
- `GEMINI_API_KEY` or `OPENAI_API_KEY` for live model responses (optional; without one, the assistant uses its labeled fallback)

The Netlify adapter stores its SQLite file in the server instance's `/tmp` directory because the rest of the server filesystem is read-only. That file is instance-local and can reset when Netlify scales the server to zero. Treat this as a demo deployment; use a persistent database before relying on hosted inventory, AI conversations, or approvals.

With Netlify CLI 27.17 or later installed and logged in, deploy with:

```sh
netlify deploy --prod
```

Tests cover inventory reads, discount/combo calculations, safe stock rules, admin auth, server validation, conversation isolation, explicit suggestion approval, provider failure fallback, and API key non-disclosure.

## Data and current limits

- SQLite data is stored at `.data/last-night-discount.sqlite` by default; `.data/` is ignored by Git.
- The demo uses one seeded restaurant. Order/payment UI is simulated, and recorded order totals are reported separately from real settled revenue, which is unavailable in this demo.
- There is no historical demand velocity, closing-time schedule, or ingredient cost data. Waste outputs are exposure/risk signals, not actual-waste predictions; the app does not claim profitability without food costs.
- Provider credentials are not included, so live Gemini/OpenAI requests and model availability were not verified against a provider account. Provider streaming is not implemented yet; the chat shows a loading state and returns after the tool loop completes.
