# Changelog

## [0.1.13] - 2026-12-27

- Add 13 new translations (Bulgarian, Czech, German, Spanish, Finnish, French, Hungarian, Italian, Dutch, Portuguese, Russian, Swedish, and Ukrainian) for the interface, print export, and plugin descriptions.
- Resolve regional locale tags by language with English fallback, and refine plugin description wording.

## [0.1.12] - 2026-12-23

- Add localized EN/PL labels for GEDCOM `EXID` attributes (`External ID` / `Identyfikator zewnętrzny`).

## [0.1.11] - 2026-12-22

- Upgrade to @oaksjs/plugin 0.1.9 and @oaksjs/devtools 0.3.4, decouple init readiness, and handle current-query cancellation cleanly.
- Keep printed profiles consistent during navigation and show when only part of the source was loaded.
- Translate standard event labels while preserving custom names.

## [0.1.10] - 2026-12-21

- Remove the place coordinates toggle from quick display settings to keep the toolbar concise

## [0.1.9] - 2026-12-21

- Format event coordinates in a subtle compact style and hide raw decimals inline next to named places on narrow panes while keeping them in tooltips and print exports
- Fix double divider below the header when a person has no immediate family, stack facts and attributes cleanly on narrow panes, and guard missing names safely with N.N.
- Polish dark-mode surfaces, print page margins, portrait export concurrency, load-error export handling, lifecycle cleanup, and plugin documentation

## [0.1.8] - 2026-12-20

- Adopt `@oaksjs/plugin@^0.1.6` and `@oaksjs/devtools@^0.3.2`, validate the built bundle in `pnpm validate`, and make `print-html` exports resilient to individual portrait fetch failures
- Order and deduplicate portraits with `primaryMediaId` first across background loading, rendering, and incremental portrait patching (capped at 4 concurrent fetches)
- Improve narrow-pane portrait wrapping and padding under 420px, reset scroll position when switching people, skip redundant `getPeople` fetches on unchanged selection, clear `#app` on destroy, and polish print links and empty event places

## [0.1.7] - 2026-12-20

- Handle non-cancelled query errors inline with localized messaging, guard external link clicks, and avoid redundant fetches when root changes leave the active person unchanged
- Adopt `@oaksjs/plugin@^0.1.5` (`mergeSettings`), prioritize `primaryMediaId` loading, parallelize `print-html` portrait conversion, and add Polish plugin README
- Improve print pagination, narrow-pane text wrapping, missing-person vs empty state handling, name trimming, and heading semantics; add protocol lifecycle tests

## [0.1.6] - 2026-12-20

- Inline `blob:` portraits into standalone `print-html` exports and migrate portrait caching to `createMediaCache` with `onDestroy()` cleanup
- Fix UTC-vs-local date offset bug via `formatSimpleDate`, patch loaded portraits in place, and expose visibility settings in `settingsSchema`
- Adopt `@oaksjs/plugin@^0.1.4` helpers, fix narrow-pane overflow and dark-mode button hover contrast, and add Vitest test suite

## [0.1.5] - 2026-12-20

- Cancel superseded profile fetches with `createRenderController()` and clean up in `onDestroy()`
- Add visible `:focus-visible` outlines on profile action and navigation buttons

## [0.1.4] - 2026-12-19

- Support light and dark themes via `onThemeChange` and `--oaks-*` CSS tokens while keeping printable HTML exports light.
- Center the empty state and add `:focus-visible` outlines on interactive controls.

## [0.1.3] - 2026-12-17

- Polish English and Polish UI copy, docs, and manifest

## [0.1.2] - 2026-12-16

- Add Polish title and description to the plugin manifest
- Update Polish re-root button label to "Pokaż drzewo dla tej osoby"

## [0.1.1] - 2026-12-13

- Load portrait media asynchronously in the background after initial profile render so switching visualizations is not blocked on portrait fetches

## [0.1.0] - 2026-12-10

- Initial standalone OAKS v1 release with Hub data support, portrait display, and immediate family navigation
- Chronological life events, attributes, notes, deduplicated source citations, validated external links, EN/PL localization, and printable HTML export
