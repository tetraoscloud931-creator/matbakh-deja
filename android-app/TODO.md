# Matbakh Deja · Android Delivery Plan

> مطبخ ديجا — من المنيو للاستلام، بخطة تحضير بتعدّ تنازلياً.
>
> Native Android client for the Cairo home-kitchen storefront. Java + XML views,
> MVVM, Room. Built alongside the existing React web app in `../`.

---

## Snapshot

|                       |                                                                        |
| --------------------- | ---------------------------------------------------------------------- |
| **Status**            | Debug APK builds, unit tests green, lint clean (no errors)             |
| **Package**           | `com.matbkhdeja.app`                                                   |
| **Min / target SDK**  | 24 / 34 (compile 34, build-tools 35.0.0)                               |
| **Toolchain**         | Gradle 8.8 (wrapper) · AGP 8.5.2 · JDK 17                              |
| **Language**          | Java 17, XML views + ViewBinding — no Compose, no Kotlin               |
| **Local data**        | Room `matbakh_deja.db` (v1) · prefs `matbakh_deja_prefs`               |
| **Default locale**    | Arabic (`values/`), English overlay (`values-en/`), full RTL           |
| **Signature feature** | **Deja Prep Pulse / نبض التحضير** — backward prep timeline from pickup |

---

## Design language

The Android skin mirrors `src/index.css` instead of approximating it. Daylight
is the default canvas; the original espresso storefront is a saved dark theme.

| Token                   | Day                                                                      | Night               | Used for                      |
| ----------------------- | ------------------------------------------------------------------------ | ------------------- | ----------------------------- |
| `app_bg`                | `#F7EFE3` layered gradient canvas                                        | `#120B07`           | app background                |
| `surface / surface_alt` | `#FFFDF9 / #F4E7D3`                                                      | `#1C110A / #27170E` | cards, sheets, fields         |
| `gold / gold_accent`    | `#C08A34 / #9A6418`                                                      | `#EABF6A / #F5D89A` | primary action, chips, prices |
| `on_surface*`           | `#241710 → #836D57`                                                      | `#FDF3E4 → #D8BB92` | titles → body → muted meta    |
| `success / danger`      | `#1B7A50 / #B3402E`                                                      | `#6EE7B7 / #FCA5A5` | ready · sold out · capacity   |
| **Type**                | Cairo (body/UI) · Playfair Display (display numerals & brand)            |
| **Shape**               | 24 dp buttons · 18–22 dp cards · 999 dp pill chips                       |
| **Motion**              | Splash rings/sparks · tab fade-lift · sliding nav pill · accordion opens |

One screen, one job: warm paper canvas by day, espresso by night, gold as the
only loud colour, cream/ink type that stays readable at 13 sp.

---

## Architecture

```
ui/            SplashActivity · MainActivity · 4 fragments · 4 adapters
ui/viewmodel/  AppViewModel (single activity-scoped source of truth)
data/          SeedData (55 dishes, 3 feasts, 4 FAQs, slots, constants)
data/db/       Room entities + DAOs (menu, cart, orders)
data/model/    Feast · FaqItem · TimeSlot · OrderLine · CartSummary · Order · PrepStage
util/          Booking · PrepPlanner · GuestCalculator · WhatsAppOrder · OrderJson · Lang
               ThemeManager · LangManager · InAppMessage
```

- Four tabs share one `AppViewModel`: **Menu · Feasts · Order · Prep**.
- Cart is persisted, so process death never loses a half-built order.
- No network: the catalogue is seeded once and versioned with the DB.
- Every price/date string is produced by `Lang` so AR/EN never drift.

---

## Phase 0 · Domain parity — done

- [x] Read the web domain end-to-end: menu, feasts, FAQs, 48-hour booking,
      guest calculator, WhatsApp checkout, bilingual copy.
- [x] Mirror all **55 dishes** across 5 categories, including the 2
      WhatsApp-quote-only desserts.
- [x] Mirror **3 feasts** and their exact line items.
- [x] Mirror the **guest calculator** recipes (family / friends / prep).
- [x] Keep the commercial constants: 48 h lead, 4 pickup slots, Cairo areas,
      `01038856644` / `201038856644`, WhatsApp template.

## Phase 1 · Project foundation — done

- [x] Gradle wrapper 8.8, AGP 8.5.2, JDK 17, ViewBinding.
- [x] `minSdk 24`, `targetSdk 34`, Arabic-default resources, `ar` + `en` only.
- [x] Manifest: splash + `MainActivity`, WhatsApp package queries, locale config,
      backup rules, adaptive launcher icon.
- [x] Application class seeds the menu and enforces Arabic on first launch.

## Phase 2 · Data layer — done

- [x] Room schema: `menu_items`, `cart_items`, `orders` (+ DAOs, v1 database).
- [x] Cart summary math: line totals, quote-item flag, count, total.
- [x] Order persistence with JSON lines (`OrderJson`) and status flow
      `new → prep → done`.
- [x] Saved customer name / phone / area in prefs for faster repeat orders.
- [x] Unit tests for seed integrity, slots, booking window and calculator.

## Phase 3 · Design system — done

- [x] Daylight + espresso palettes, dimens, Material 3 DayNight theme.
- [x] Button, outlined, green and soft button styles; field and chip styles.
- [x] Floating pill nav, cart badge, pill/dot/card/accordion drawables.
- [x] Cairo + Playfair variable fonts, Arabic-first typography.

## Phase 4 · Screens — done

- [x] **Menu** — hero deadline, readiness dot, search, category chips,
      collapsible category sections, best-seller/sold-out badges, in-cart
      quantity, empty-filter state.
- [x] **Feasts** — 3 feast cards with live basket total, FAQ accordion,
      guest calculator with slider + occasion chips + add-all-to-cart.
- [x] **Order** — cart rows with ±/delete, nuts toggle, area dropdown,
      48 h date picker, 4 time chips, notes, WhatsApp send, save, copy.
- [x] **Order polish** — DiffUtil removal animation + micro-scale on ±/delete,
      animated menu in-cart pills, counting total (green up / red down),
      order-total count + flash, `99+` cart badge that is never clipped.
- [x] **Prep** — order cards with countdown, progress, stage timeline,
      status advance, share plan, delete confirm, empty state.
- [x] Language toggle recreates the activity with the opposite locale.

## Phase 5 · Prep Pulse — done (signature feature)

A normal shop says "your order is being prepared". Prep Pulse shows **when the
kitchen actually starts**, stage by stage, counting backwards from pickup.

| Stage                    | Window (relative to pickup) | Kitchen reality                       |
| ------------------------ | --------------------------- | ------------------------------------- |
| 🛒 Shop (`SHOP`)         | −18 h → −16 h               | market run for meat, chicken, produce |
| 🧂 Marinate (`MARINATE`) | −16 h → −12 h               | baladi chicken, kofta, tawook resting |
| 🔥 Cook (`COOK`)         | −12 h → −3 h                | mandi, casseroles, roqaq, rice        |
| 📦 Pack (`PACK`)         | −3 h → 0 h                  | rest, portion, label, chill           |
| 🤝 Pickup (`PICKUP`)     | 0 h → +1 h                  | handover window                       |

- [x] Contiguous timeline — every stage hands over with zero gaps.
- [x] Live countdown: "starts in", "remaining", "ready" states.
- [x] Stage dot states: finished (green) / now (gold) / upcoming (dim).
- [x] Progress bar mapped to the 18 h prep lead, clamped 0–100.
- [x] Status actions: **Start prep** → **Mark done**; done orders go quiet.
- [x] Shareable plan: WhatsApp + generic share sheet, bilingual, includes
      order id, pickup timestamp, every stage time, lines and notes.
- [x] Delete plan with a confirmation that explains what is removed.
- [x] Countdown refreshes every 30 s while the tab is visible.

**Edge cases covered**

- Pickup already passed → "ready", progress 100, no negative timers.
- Prep not started yet → next-stage copy instead of a fake "cooking" state.
- Order with only custom notes → generated pseudo-line, still schedulable.
- Quote-only dishes → "price on WhatsApp" never becomes `0 EGP`.

## Phase 6 · Bilingual & RTL — done

- [x] Arabic is the default resource set; English lives in `values-en/`.
- [x] `AppCompatDelegate.setApplicationLocales` drives the in-app switch.
- [x] Mirrored layouts via `start/end`, Arabic date/time formatting,
      Arabic month names and ص/م suffixes.
- [x] Arabic WhatsApp template and prep-plan footer.

## Phase 7 · Quality gates — done

```powershell
$env:JAVA_HOME = "<jdk-17>"
.\gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug --no-daemon
```

- [x] `assembleDebug` → `app/build/outputs/apk/debug/app-debug.apk`
- [x] `testDebugUnitTest` → 14/14 green
      (`PrepPlannerTest`, `BookingTest`, `GuestCalculatorTest`, `SeedDataTest`)
- [x] `lintDebug` → 0 errors (remaining warnings only; `NotifyDataSetChanged`
      now limited to pre-existing static adapters, cart uses DiffUtil)
- [x] No hardcoded secrets; phone number is a public business contact.
- [x] No `TODO`, stub or placeholder path in source.

## Phase 8 · UI polish — done

- [x] Website-style splash: espresso ambient, three rings, drifting sparks,
      pot mark, staggered type reveal, skip button, fade into the menu.
- [x] Floating pill navigation with a sliding gold indicator, icon pop and
      animated cart badge; fragment transitions fade and lift between tabs.
- [x] Light daylight theme is the default; the top-bar sun/moon switch stores
      the choice in prefs (`theme_mode`) and restores it on cold start.
- [x] **Animated theme wipe**: a target-colour circle grows out of the
      sun/moon button (`ViewAnimationUtils.createCircularReveal`), then the
      palette swaps; new screen fades in, `windowBackground` never goes black.
- [x] **Animated language switch**: content fades out, locale recreates, new
      screen fades in; a `locale_transition_pending` flag guards the reveal;
      `windowBackground` stays `bg_screen`, no black flash.
- [x] **Floating nav bar**: `nav_shell` drifts on an infinite vertical
      `ValueAnimator`, cancelled in `onDestroy`; `clipChildren=false` +
      `clipToPadding=false` everywhere, `minWidth`/`height` ~20-21 dp badge so
      numbers never clip; animated badge pop; `99+` overflow; Arabic `99+`.
- [x] **Header redesign**: espresso-gold pot badge (`ic_pot` + `bg_brand_badge`),
      letter-spaced MATBAKH / DEJA wordmark, grouped frosted control pill
      (`bg_header_controls`) holding theme + language buttons.
- [x] **Richer daylight**: layered `app_bg`/`app_bg_center`/`app_bg_deep`
      gradient, `surface_warm`, warm paper tones, two slow drifting ambient
      gold + emerald glows (`bg_ambient_*`), gradient `bg_screen`,
      `bg_nav_float`, `bg_nav_indicator`, header/nav color tokens (mirrored
      into `values-night`).
- [x] Menu is grouped into standalone category cards, all collapsed on arrival,
      with rotating chevrons, count pills, and auto-open while filtering.
- [x] **Accordion rework**: `expanded` set is the source of truth; open =
      clipped staggered fade + slide-down per row + height `AutoTransition`;
      close = collapse + `GONE`; `clipChildren/clipToPadding` on section
      root + body + list so nothing bleeds behind later products.
- [x] In-app notice card replaces every system toast/snackbar, with info,
      success and error tones (cart adds, validation, save, copy, delete).
- [x] Custom nav/list drawables retired the old BottomNavigationView assets.

---

## Next up (not shipped yet)

- [x] Release build `assembleRelease` → signed `app-release.apk`; signing reads
      `ANDROID_RELEASE_STORE_FILE` / `ANDROID_RELEASE_STORE_PASSWORD` /
      `ANDROID_RELEASE_KEY_ALIAS` / `ANDROID_RELEASE_KEY_PASSWORD` env vars
      (never committed), falls back to the local Android debug keystore so the
      APK is still installable for testing. Currently signed `CN=Android Debug`.
- [ ] `bundleRelease` Play App Bundle + production upload key for Play Console.
- [ ] Local notification when a Prep Pulse stage flips (WorkManager).
- [ ] Deep link `wa.me` fallback for devices without WhatsApp installed.
- [ ] Instrumented UI tests for the checkout → prep handoff.
- [ ] Optional: cloud sync so web and Android share one order book.

---

## File map

```
android-app/
├── TODO.md                      ← this plan
├── settings.gradle
├── build.gradle                 AGP 8.5.2
├── gradlew / gradlew.bat        wrapper 8.8
└── app/src/
    ├── main/java/com/matbkhdeja/app/
    │   ├── MatbakhApplication.java
    │   ├── data/                SeedData, Room, models
    │   ├── ui/                  SplashActivity · MainActivity + 4 fragments
    │   │   ├── adapter/         Menu rows, Feast, Cart, Order, FAQ
    │   │   └── viewmodel/       AppViewModel
    │   └── util/                Booking, PrepPlanner, GuestCalculator, …
    ├── main/res/                Arabic default · values-en · layouts · drawables
    └── test/java/…/             4 unit suites, 14 tests
```

**APK:** `android-app/app/build/outputs/apk/debug/app-debug.apk` (~6.2 MB)
