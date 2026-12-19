# SKIP & SWAP

> Skip your mess meal. Save food. Enjoy something you love.

Working prototype for **Swiggy Food for Thought 2.0**. Hostel students skip a prepaid mess dinner before the cutoff, earn an illustrative same-evening credit, and use it in a simulated Swiggy-style checkout. The mess manager's dashboard updates headcount, plates saved and estimated savings instantly.

**Everything in this prototype is demo data. No real orders, payments or Swiggy accounts are involved.**

> **Keep this repository PRIVATE** until the competition approves public sharing. Do not enable GitHub Pages before then.

## Run it

It is a static web app with no build step. HTML, styles, app logic, and images are kept in separate files. The sample menu includes 15 dishes across five mock restaurants.

```bash
# option 1: open index.html in a browser
# option 2: local server
npm start
```

Open the manager view in a second tab of the same browser to watch it update live.

## Test

```bash
npm install
npm test        # 52 checks: skip/undo, credit rules, cart maths, cutoff, expiry, refresh, reset, routes
```

## Routes (hash based)

| Route | Screen |
|---|---|
| `#home` | Welcome and role selection |
| `#student` | Student home, skip and undo |
| `#browse` | Restaurants and food |
| `#cart` | Cart and demo checkout |
| `#order` | Demo order tracking |
| `#manager` | Mess Operations Dashboard |
| `#impact` | Illustrative Swiggy impact |
| `#demo-settings` | Demo clock, assumptions, resets |
| `#demo-guide` | Presenter guide |

## Demo reset

Tap **Reset demo** in the top bar on any screen. It clears the skip, credit, cart and order and sets the demo clock to 3:30 PM.

## Architecture notes

- `index.html` is the page shell. Styles live in `css/styles.css`.
- `js/data.js` contains mock restaurants, menu items, image paths, and decorative content.
- Food thumbnails use local photos where available and a consistent emoji tile for dishes without a dedicated photo.
- `js/state.js` stores demo state in this browser’s `localStorage`; tabs on the same device share updates.
- `js/helpers.js` contains credit, cart, and formatting rules.
- `js/views.js` contains the screen templates. `js/app.js` connects actions, routes, and rendering.
- There is no live Swiggy MCP integration.

## Status

| Area | State |
|---|---|
| Student journey, manager dashboard, impact page | Working |
| Credit, orders, restaurants, impact metrics, forecast | Simulated |
| Supabase | Not connected |
| Swiggy MCP | Not connected |

## Limitations

- Data is stored per browser. Tabs on the same device sync. Different devices do not.
- No authentication, and one hard-coded student.
- Food photos are local project assets. Confirm usage rights before any public release.
