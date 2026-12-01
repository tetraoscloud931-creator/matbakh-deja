# Matbkh Deja — Frontend SPEC

## Goal

Merge the two legacy single-file pages (`legacy/storefront-dark.html` and `legacy/menu-light.html`) into one typed React app with a single source of truth for menu data, translations, cart state, and Mariam's admin tools.

## Features

- Bilingual RTL/LTR storefront (Arabic default) with hero, story strip, searchable menu, 48-hour booking guide, feast bundles, portion calculator, social links, FAQ, and WhatsApp checkout.
- Cart persisted in localStorage, with quantity controls, nuts option, floating cart bar, header popover, and side order drawer.
- WhatsApp order messages built from a configurable template with `{name}`, `{items}`, `{total}`, and `{date}` variables.
- Admin dashboard behind a PIN gate: KPIs, 48-hour alerts, manual orders, status workflow, top items, prep priority, recurring presets, menu price/availability editor, new item builder, WhatsApp templates, announcement banner, daily readiness indicator, and PIN management.
- No hardcoded PIN or fallback setup key. First-time setup and PIN reset require `VITE_DASHBOARD_SETUP_KEY`. The PIN is stored as a PBKDF2-SHA256 record with a random salt; this is a convenience lock, not a security boundary, because the app has no server.

## Data model

- `MenuItem`: bilingual name/unit, category, price (`null` = quote on WhatsApp), availability, best-seller flag, art type.
- `Cart`: item id → `{ qty, nuts }`.
- `DashboardOrder`: id, timestamps, customer details, order lines, total, notes, status (`new | prep | done`).
- `RecurringPreset`: reusable customer/order template.
- `BannerSettings`, `ReadinessSettings`, `waTemplate`: editable storefront configuration.

## Persistence

All state is local to the browser via versioned `localStorage` keys under `matbakh-deja:v1:*`. Deliberately no backend or external API: the original site used WhatsApp as its order channel.

## Screens

- Storefront: single scrolling page with anchored navigation.
- Order drawer: overlay cart and quick actions.
- PIN modal: first-time setup, unlock, and reset.
- Dashboard: tabbed admin area (orders, recurring, prices, templates, settings).
