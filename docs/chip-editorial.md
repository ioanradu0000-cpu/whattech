# Chip editorial workflow and redesign handoff

## Architecture and publishing boundary

WhatTech uses Vite/React, a bundled device catalogue, static React prerendering, a browser-local data admin, and an Express/PostgreSQL forum and affiliate backend. There is no account login or authenticated editorial write endpoint. Forum deletion tokens authorize deletion of the owner's content, not site administration.

This change intentionally adds no database, paid service, schema migration, or public write endpoint. Existing APIs, forum ownership, algorithms, analytics, affiliate destinations, routes, metadata, sitemap, and prerendering remain intact.

`/admin` now includes a **local** Chip editorial desk. Drafts can be edited, previewed, stored in the current browser, restored, and exported. It does not publish changes to other users. To publish, review the export, replace `src/data/chip-content.json`, run the build and lint, then use the existing Git/Vercel release process. An authenticated shared publishing API is a separate future feature, not simulated here.

## Content

`src/data/chip-content.json` starts with no entries. Empty categories are hidden. No recommendation, negative claim, approved badge, price, or discount is fabricated.

The five categories are `choice`, `budget`, `worst`, `deal`, and `advice`. Each has independent visibility. Entries contain:

- `id`: unique editorial ID; `category`; `deviceId`: reference to the existing catalogue, not a duplicate device record. Only advice may omit the device.
- `title`, `explanation`, `evidenceUrl` (HTTPS), `reviewedAt` (`YYYY-MM-DD`). Required for publication.
- `published`, `featured`, `order`: visibility and placement. Featured entries sort before other entries; order sorts within those groups.
- `approved`: explicit manual approval. Only a published Choice entry in a visible Choice category can produce a Chip Approved badge. Popularity does not assign this badge.
- Optional `image`, `imageAlt`: authorized product imagery, HTTPS or `/assets/` PNG/WebP/JPEG. No invented device photos.
- Optional `price`: positive `amount`, three-letter `currency`, HTTPS `url`, `verifiedAt`, and later `expiresAt` ISO dates/times. Published deals require a price. Editors must actually verify the source; a date field is not proof of verification.

Expired deals are hidden, stale price labels are removed, and missing catalogue devices are not rendered. The browser checks expiry each minute; deals are conservatively omitted during server rendering until the client has a current clock. Other published recommendations are prerendered. A static CDN page is not a live pricing feed. Never use catalogue estimated values as verified store prices.

Use `worst` only for evidence-backed, contextual disadvantages. A product's age or popularity alone is not sufficient. Choice approval should include configuration/region, suitability, trade-offs, supporting source, and review date. Recommendations remain editorial decisions, not an automatic badge rule.

Existing Amazon links retain `erisoftshop-20`, paid-link disclosure, and sponsored/nofollow attributes. Existing SmoothCut click tracking and referral URL are unchanged. Optional direct offer links are marked as paid links and do not gain a new analytics backend.

## Design system

The December 1 refinement uses the owner's comic-book references: sage `#70AE87` for the upper homepage, ochre `#E08B24` behind the pointing pose, blue `#7EA7BA`, coral `#BF6B5C`, and lavender `#948CAB` for alternate panels. Caption-style navigation, action bands, and footer use `#121516` with `#FFD83C` edges. Dark mode uses darker paired panel colors, not the light swatches unchanged.

The halftone is CSS-native: a 12×12px repeating tile with dot centers at (2,2) and (8,8), giving each alternate row a half-step horizontal offset. Dot opacity is deliberately lower than the supplied scene backgrounds to protect small-text contrast. No large background bitmap, animation, or new dependency is loaded. Texture is applied to panels, not as a global overlay over text and controls. The original sans-serif font and supplied blank-screen Chip pose are retained.

`src/redesign.css` is loaded after the legacy layout stylesheet. It centralizes provisional Chip palette values, light/dark theme pairs, accent fills versus readable accent text, local serif headings, sans-serif body text, monospace utility labels, subtle CSS texture, spacing, and responsive component styles. It deliberately retains the legacy layout rules to reduce functional regression risk.

`Layout` supplies a route-based `data-tool` attribute, allowing tool-specific accents without changing calculation or recommendation code. Homepage tools retain their existing data and routes. Catalogue features are clearly catalogue references, not fabricated Chip endorsements. New links preserve query-string selections.

No font service, animation library, or new runtime dependency was added. Reduced-motion users retain static layouts. The existing original WhatTech logo is retained instead of the concept's typographic replacement. At the owner's request, the original Inter/Arial sans-serif family is restored for headings, body, navigation, and utility text rather than the concept's serif/monospace typography.

## Original artwork blocker

See `public/assets/chip/README.md`. The active illustration is now the owner’s supplied `Chip-Original-Video-Face.png`, copied unchanged with its smiling video face. The earlier blank-screen image is retained unused. Other poses, a separate face animation, and source video background artwork are still unavailable. Product photography is not present either; only existing catalogue fields are shown.

Until these assets and reviewed recommendations are provided, the visual overhaul is a reviewable foundation, not a completed match to the original Chip video world.

## Local review

Run `npm run dev -- --host 127.0.0.1`, then open `http://127.0.0.1:5173/`. Review `/tools`, `/devices`, a device URL, `/forum`, `/admin`, and `/tools/compare?device=samsung-galaxy-s25&second=apple-iphone-15`. The forum requires the existing Render API configuration or the local backend; an offline API must show its honest unavailable/retry state.

Production checks: `npm run build`, `npm run lint`, `npm --prefix backend test`, `git diff --check`. The build verifies all static sitemap URLs and prerendered metadata. No deployment is authorized by this brief; review first.
