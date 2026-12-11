# مطبخ ديجا — Matbkh Deja

A split, typed React frontend merged from the two original `index` HTML files.

## Run locally

```bash
npm install
npm run dev
```

Open the printed Vite URL. The original HTML files are preserved in `legacy/` for reference.

## Verify

```bash
npm run verify
```

Runs Prettier check, ESLint, TypeScript build check, Vitest, and the production build.

## Dashboard access

Click the brand name in the footer **five times quickly** to open the PIN dialog.

- Copy `.env.example` to `.env.local` and set `VITE_DASHBOARD_SETUP_KEY` before first use. The setup key is required for first-time setup and for resetting a forgotten PIN.
- The PIN is derived with PBKDF2-SHA256 (210,000 iterations, random per-install salt); only the salt and derived hash are stored in the browser.

This lock protects the dashboard from casual visitors only. Because this is a client-only app, the setup key and derivation algorithm are shipped in the bundle and cannot be a real secret. Add server-side authentication before storing anything sensitive in the dashboard.

## Structure

```
src/
  data/        menu, feasts, FAQ, i18n, constants
  lib/         booking, cart, clipboard, formatting, PIN, storage, WhatsApp
  state/       AppContext (cart, orders, settings, dashboard state)
  components/  storefront sections, drawer, header, footer, PIN modal, toasts
  components/admin/  dashboard tabs and editing panels
```

## Deploy

- GitHub repository: `tetraoscloud931-creator/matbakh-deja` (private).
- Render static site: `https://matbkh-deja.onrender.com`
- Set `VITE_DASHBOARD_SETUP_KEY` in the Render environment before first dashboard use.

## Notes

- Prices and availability edited in the dashboard are stored in this browser only. To publish them to every visitor, connect the `matbakh-deja:v1:*` localStorage records to a backend when one is introduced.
- Orders open WhatsApp with a ready-to-send message. Delivery and payment are confirmed with Mariam in the chat.

