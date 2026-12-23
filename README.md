# Person Info Page (`person-info-oaks`)

Biographical profile page plugin for [OAKS v1](https://github.com/PeWu/oaks), modeled on Topola Viewer's details panel.

![Person Info Page screenshot](assets/screenshot.png)

## Plugin Manifest

Load this plugin in any OAKS v1 shell using its versioned manifest URL:

- **v0.1.12 manifest:** https://pewu.github.io/person-info-oaks/v0.1.12/manifest.json

## Features

- **Expressive Hub data:** Displays portraits, alternate names, vital events with places and coordinates, attributes, notes, and deduplicated source citations
- **Immediate family navigation:** Clickable links for parents, spouses, siblings, and children, plus one-click re-rooting
- **Validated external links:** Opens external profile URLs through the OAKS shell's link verifier
- **Printable export:** Exports a clean standalone HTML profile for printing
- **Zero-egress offline bundle:** Runs inside `<iframe sandbox="allow-scripts">` with zero external network requests

## Development

```bash
pnpm install
pnpm dev          # Launch OAKS Dev Shell at http://127.0.0.1:4173/
pnpm typecheck    # Strict TypeScript check
pnpm test         # Run unit and DOM tests with Vitest
pnpm build        # Bundle dist/plugin.js & emit assembled dist/manifest.json
pnpm validate     # Validate dist/manifest.json schema, SHA-256 & 3 MB size budget
```

## Releases

Pushing a version tag matching `package.json#version` (for example `v0.1.0`) triggers `.github/workflows/release.yml`, which:

1. Typechecks, bundles (`oaks pack --manifest-out dist/manifest.json --bundle-url ...`), and validates `dist/plugin.js` and `dist/manifest.json`.
2. Attaches a GitHub Artifact Attestation (SLSA Build Provenance) via `actions/attest-build-provenance`.
3. Publishes an immutable versioned copy of `plugin.js` and `manifest.json` to GitHub Pages (`https://pewu.github.io/person-info-oaks/<tag>/plugin.js`).

## License

Apache-2.0
