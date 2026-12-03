import assert from 'node:assert/strict'
import { test } from 'node:test'
import { campaignEnd, campaignIsActive, parseDealsConfig, verifiedOriginalPrice } from '../src/services/dealCampaign.ts'

const start = '2026-12-03T10:00:00Z'
const fixture = () => ({ version: 1, contactEmail: '', sponsoredDeal: {
  campaignId: 'test-only', sponsorName: 'Test fixture (not a real sponsor)', productName: 'Test product',
  productImage: '/assets/test-only.png', imageAlt: 'Test fixture', price: 20, currency: 'USD',
  destinationUrl: 'https://example.invalid/deal?ref=keep&utm_campaign=test', startsAt: start,
  toolPlacement: '/tools/will-it-work',
} })

test('empty configuration publishes no sponsor; blank contact is permitted', () => {
  assert.equal(parseDealsConfig({ version: 1, contactEmail: '', sponsoredDeal: null }).sponsoredDeal, null)
})
test('default placement duration is exactly seven days and URL parameters survive', () => {
  const campaign = parseDealsConfig(fixture()).sponsoredDeal
  assert.equal(campaign.endsAt, '2026-12-10T10:00:00.000Z')
  assert.equal(campaign.destinationUrl, fixture().sponsoredDeal.destinationUrl)
})
test('start inclusive, end exclusive; scheduled and expired campaigns stay hidden', () => {
  const campaign = parseDealsConfig(fixture()).sponsoredDeal
  assert.equal(campaignIsActive(campaign, Date.parse(start) - 1), false)
  assert.equal(campaignIsActive(campaign, Date.parse(start)), true)
  assert.equal(campaignIsActive(campaign, Date.parse(campaign.endsAt) - 1), true)
  assert.equal(campaignIsActive(campaign, Date.parse(campaign.endsAt)), false)
  assert.equal(campaignIsActive(campaign, NaN), false)
})
test('seller offer expiry shortens but cannot extend the placement', () => {
  const config = fixture()
  config.sponsoredDeal.offerEndsAt = '2026-12-04T10:00:00Z'
  const campaign = parseDealsConfig(config).sponsoredDeal
  assert.equal(campaignEnd(campaign), Date.parse(config.sponsoredDeal.offerEndsAt))
  assert.equal(campaignIsActive(campaign, campaignEnd(campaign)), false)
})
test('only one object and one recognized tool placement are accepted', () => {
  const config = fixture()
  assert.throws(() => parseDealsConfig({ ...config, sponsoredDeal: [config.sponsoredDeal, config.sponsoredDeal] }))
  assert.throws(() => parseDealsConfig({ ...config, sponsoredDeal: { ...config.sponsoredDeal, toolPlacement: '/forum' } }))
})
test('invalid URLs, prices, dates and incomplete discounts are rejected', () => {
  for (const fields of [
    { destinationUrl: 'javascript:alert(1)' }, { destinationUrl: 'https://user:password@example.com' },
    { productImage: '//example.com/p.png' }, { price: 0 }, { currency: 'usd' },
    { startsAt: '2026-12-03T10:00:00' }, { endsAt: start },
    { originalPrice: { amount: 40 } },
    { originalPrice: { amount: 15, verifiedAt: start, evidenceUrl: 'https://example.invalid/evidence' } },
  ]) assert.throws(() => parseDealsConfig({ ...fixture(), sponsoredDeal: { ...fixture().sponsoredDeal, ...fields } }))
})
test('original price is absent unless supplied with verification that is not in the future', () => {
  const campaign = parseDealsConfig(fixture()).sponsoredDeal
  assert.equal(verifiedOriginalPrice(campaign, Date.parse(start)), undefined)
  const originalPrice = { amount: 40, verifiedAt: start, evidenceUrl: 'https://example.invalid/evidence' }
  const verified = parseDealsConfig({ ...fixture(), sponsoredDeal: { ...campaign, originalPrice } }).sponsoredDeal
  assert.equal(verifiedOriginalPrice(verified, Date.parse(start) - 1), undefined)
  assert.deepEqual(verifiedOriginalPrice(verified, Date.parse(start)), originalPrice)
})

test('SSR never embeds a sponsored card, even with an active configured campaign', async () => {
  const { createServer } = await import('vite')
  const { default: react } = await import('@vitejs/plugin-react')
  const config = fixture()
  config.sponsoredDeal.startsAt = new Date(Date.now() - 60_000).toISOString()
  const server = await createServer({
    configFile: false,
    plugins: [react(), {
      name: 'test-only-sponsor-config',
      enforce: 'pre',
      load(id) {
        if (id.replaceAll('\\', '/').endsWith('/src/data/deals.ts')) return `import {parseDealsConfig} from '/src/services/dealCampaign.ts'; export const dealsConfig=parseDealsConfig(${JSON.stringify(config)});`
      },
    }],
    server: { middlewareMode: true },
    appType: 'custom',
  })
  try {
    const { render } = await server.ssrLoadModule('/src/entry-server.tsx')
    for (const route of ['/deals', '/tools/will-it-work']) {
      const { html, seo } = await render(route)
      assert.equal(html.includes('data-sponsored-campaign='), false)
      assert.equal(html.includes(config.sponsoredDeal.sponsorName), false)
      assert.equal(html.includes(config.sponsoredDeal.productName), false)
      assert.ok(html.includes('<main'))
      assert.equal(seo.canonicalUrl, `https://www.askwhattech.com${route}`)
    }
  } finally { await server.close() }
})
