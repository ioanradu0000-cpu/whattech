# Manually booked Sponsored Deal — launch workflow

No checkout, recurring billing, sponsor login or automated email is involved. The launch offer is **$10 USD for 7 days**; this is the price of placement, not the advertised product price. Agree payment, creative, dates and terms manually using the existing public contact, **itineracontact@gmail.com**.

## Add the first deal

1. Open `src/data/deals.json`. It intentionally ships with `sponsoredDeal: null`: no fictional sponsor or offer is published.
2. Obtain the sponsor's permission to use their product image and verify their current price, currency, destination and any offer deadline. Prefer a local optimized product image under `public/assets/deals/` and use `/assets/deals/filename.webp` in the config. An HTTPS image URL is also accepted; visitors then make requests to that image host.
3. Replace `null` with **one object** containing the fields below. Do not copy QA fixtures as real offers. There is only one slot; finish/remove the current booking before replacing it. This config deliberately does not support a campaign array, rotation or overlapping bookings.

| Field | Value to enter |
| --- | --- |
| `campaignId` | Unique stable booking ID (letters, numbers, `_` or `-`, max 80 characters). Never reuse an ID for a different booking. |
| `sponsorName` | Sponsor's public business name. |
| `productName` | Actual advertised product name. |
| `productImage` | Local `/assets/` PNG/JPEG/WebP/AVIF path or HTTPS URL. |
| `imageAlt` | Meaningful description of that product image. |
| `price` | Positive number, without a currency symbol. |
| `currency` | Uppercase ISO currency code, e.g. `USD`, `EUR`, `RON`. |
| `destinationUrl` | Full HTTPS destination, including all sponsor referral, coupon and UTM parameters. The site does not rewrite it. |
| `startsAt` | ISO timestamp with seconds and timezone, e.g. `2026-12-10T12:00:00Z`. Confirm the agreed timezone with the sponsor. |
| `endsAt` | Optional ISO timestamp. If omitted, defaults to exactly **168 hours** after `startsAt`, including across daylight-saving changes. Enter it explicitly for a custom booking duration. |
| `offerEndsAt` | Optional seller offer deadline, with seconds/timezone. If supplied, displayed in UTC; a shorter offer deadline also hides the placement early. |
| `toolPlacement` | Exactly one of the tool paths listed below. You choose relevance; no tool is selected automatically. |
| `originalPrice` | Optional verified comparison-price object (see below). Omit completely if not verified. |

Supported tool paths: `/tools/will-it-work`, `/tools/fix-my-device`, `/tools/should-i-upgrade`, `/tools/repair-or-replace`, `/tools/whats-it-worth`, `/tools/what-do-i-need`, `/tools/what-should-i-buy`, `/tools/compare`.

For example, select `/tools/will-it-work` for an appropriately verified USB-C charger. The compact card appears **after that tool's main content/results**, not inside its decision flow. Every active campaign also appears on `/deals`. It appears nowhere else.

If an original price has really been verified, supply `originalPrice` as an object with `amount` (higher than `price`), `verifiedAt` (ISO timestamp) and `evidenceUrl` (HTTPS). Both prices use the same currency. The site derives the percentage from those numbers; there is no free-text discount claim. It suppresses verification dated in the future. You remain responsible for the truth, relevance and currency of comparison prices; config validation cannot verify a seller's claims.

4. Run `npm run test:deals`, `npm run build`, and `npm run lint`. Invalid/incomplete campaign data fails validation. Check the actual card, product image, tracking URL and tool relevance locally before publishing through the normal Git/Vercel workflow. **Adding/changing a booking requires a deployment; expiry does not.**
5. To stop a booking manually, set `sponsoredDeal` back to `null` and publish that change. To hide booking enquiries, set `contactEmail` to `""`. The enquiry link uses the email only; it sends no automatic email.

The existing `/admin` content editor stores browser-local drafts; it is not an authenticated campaign publishing system. Do not expect changes there to publish this config. Do not put secret keys, private billing details or private sponsor contact information in a public bundle.

## Timing and static HTML

The slot starts inclusively at `startsAt` and stops exclusively at the earlier of `endsAt` and `offerEndsAt`. Start/expiry checks use the visitor's device clock. Open tabs schedule boundary checks, recheck every 30 seconds, and recheck when focused or made visible. Click handlers check expiry again before navigating. Suspended tabs may not repaint until the browser resumes them; a deliberately incorrect client clock can affect timing. Server-enforced inventory would require a separately scoped serving service.

**Sponsored product cards are never embedded in prerendered HTML**, even if active at build time. Hydration uses the same hidden snapshot, then checks the current browser time before mounting an eligible card. This prevents old static HTML, no-JavaScript browsers, or delayed hydration from displaying a stale paid offer. With JavaScript disabled, the sponsor is not displayed at all. The Deals introduction, independent content, enquiry link and buying-tool links remain in the initial HTML with route-specific metadata and a canonical URL. Expiry needs no rebuild and produces no stale-ad flash.

The real config has no sponsor, so nothing paid will appear until you supply a real campaign. Automated browser tests mock the Vite config module only; fixtures never modify the production JSON.

## Independent WhatTech Picks

Picks reuse published `choice`, `budget` and `deal` entries from `src/data/chip-content.json` and their existing visibility controls, evidence fields and price-expiry rules. No sponsored campaign is inserted into those entries or alters any scoring, ranking, compatibility answer or Chip Approved badge. Empty editorial content is stated honestly, with useful buying tools available instead. Publishing picks uses the documented workflow in `docs/chip-editorial.md`.

## Analytics: what works and what is missing

Both events reuse `src/services/analytics.ts`:

| Event | When | Dimensions |
| --- | --- | --- |
| `sponsor_impression` | At least 50% of the card is in the viewport for one continuous second while the tab is visible and the campaign is active. Once per card mount; scrolling away/back does not double-count. A new page visit can count again. | `campaignId`, `placement` (`/deals` or selected tool path) |
| `sponsor_click` | Primary/keyboard/modifier activation or middle-click on View deal, while the campaign is active. | Same |

Observers/listeners/timers are cleaned up on removal and navigation. Tracking never blocks navigation, waits for a network request or uses the forum API. If local storage is unavailable or full, tracking safely does nothing. Right-click → open from the browser context menu is not observable by this click handler. These events are not unique people, verified sales or conversion data.

**There are currently no reliable sitewide totals.** The existing analytics function stores at most the latest 500 events in `localStorage["whattech.analytics.v1"]` in **each visitor's browser**. The local `/admin` action count is not aggregate reporting. The SmoothCut backend endpoint accepts only SmoothCut affiliate clicks; it cannot report sponsor impressions/campaigns. No fake report counts or forum-dependent collection has been added.

For a local QA report, open browser DevTools on the local site and run:

```js
const events = JSON.parse(localStorage.getItem('whattech.analytics.v1') || '[]');
const totals = {};
for (const event of events) {
  if (!['sponsor_impression', 'sponsor_click'].includes(event.name)) continue;
  const key = `${event.detail.campaignId} | ${event.detail.placement}`;
  const row = totals[key] ||= { impressions: 0, clicks: 0 };
  row[event.name === 'sponsor_impression' ? 'impressions' : 'clicks']++;
}
console.table(totals);
```

This is **only that browser's retained history**, not a sponsor delivery report. Before promising measured delivery or sending sitewide totals to a paying sponsor, add a consent-aware centralized event collector or analytics provider that supports these two events/dimensions, input validation, abuse/rate limiting, retention, deduplication and a protected aggregate/export view. Update privacy disclosures/consent behavior to match that collection. This implementation supplies the events and their local proof, not infrastructure that the repository does not have. Book on a flat placement-time basis, without promising impressions, clicks or sales.

## Verification

`npm run test:deals` runs campaign-validation/boundary tests and Playwright at 390px/1440px. It covers empty, scheduled, active, expired, seller-deadline expiry, verified comparison pricing, hidden enquiry contact, visibility impressions, outbound clicks/URL preservation, and exactly one tool placement. It intercepts AdSense and the test destination to avoid real impressions/clicks. Screenshots and runtime artifacts go to the OS temp directory, not the repository.

`npm run build` additionally verifies all static sitemap URLs for populated initial HTML and matching canonical/Open Graph metadata, including `/deals`, and rejects any sponsored-card markup accidentally baked into a static page. Vercel's existing clean URL serving needs no new rewrite. No existing forum/API route has been changed.
