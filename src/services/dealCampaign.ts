export const dealToolPaths = [
  '/tools/will-it-work', '/tools/fix-my-device', '/tools/should-i-upgrade',
  '/tools/repair-or-replace', '/tools/whats-it-worth', '/tools/what-do-i-need',
  '/tools/what-should-i-buy', '/tools/compare',
] as const

export type DealToolPath = typeof dealToolPaths[number]
export type SponsoredCampaign = {
  campaignId: string
  sponsorName: string
  productName: string
  productImage: string
  imageAlt: string
  price: number
  currency: string
  destinationUrl: string
  startsAt: string
  endsAt: string
  offerEndsAt?: string
  toolPlacement: DealToolPath
  originalPrice?: { amount: number; verifiedAt: string; evidenceUrl: string }
}
export type DealsConfig = { version: 1; contactEmail: string; sponsoredDeal: SponsoredCampaign | null }
const sevenDays = 7 * 24 * 60 * 60 * 1000

function httpsUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password } catch { return false }
}
function timestamp(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value))
}

/** Fail a build rather than publish an incomplete or ambiguous paid placement. */
export function parseDealsConfig(value: unknown): DealsConfig {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Deals config must be an object.')
  const config = value as DealsConfig
  if (config.version !== 1 || typeof config.contactEmail !== 'string' || (config.contactEmail !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.contactEmail))) throw new Error('Deals config needs version 1 and a valid contactEmail (or an empty string).')
  if (config.sponsoredDeal === null) return { version: 1, contactEmail: config.contactEmail, sponsoredDeal: null }
  const deal = config.sponsoredDeal
  if (!deal || typeof deal !== 'object' || Array.isArray(deal)) throw new Error('Use one sponsoredDeal object, or null. Multiple campaigns are not supported.')
  if (typeof deal.campaignId !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(deal.campaignId)) throw new Error('Use a stable campaignId containing letters, numbers, hyphens or underscores.')
  if ([deal.sponsorName, deal.productName, deal.imageAlt].some(field => typeof field !== 'string' || !field.trim())) throw new Error('Sponsor, product name and imageAlt are required.')
  if (!httpsUrl(deal.destinationUrl) || !(httpsUrl(deal.productImage) || (typeof deal.productImage === 'string' && /^\/assets\/[^?#]+\.(png|webp|jpe?g|avif)$/i.test(deal.productImage)))) throw new Error('Use an HTTPS destination and an HTTPS image or a local /assets/ image.')
  if (!Number.isFinite(deal.price) || deal.price <= 0 || !/^[A-Z]{3}$/.test(deal.currency)) throw new Error('A positive current price and uppercase three-letter currency are required.')
  try { new Intl.NumberFormat('en', { style: 'currency', currency: deal.currency }).format(deal.price) } catch { throw new Error('Invalid deal currency.') }
  if (!timestamp(deal.startsAt) || (deal.endsAt !== undefined && !timestamp(deal.endsAt)) || (deal.offerEndsAt !== undefined && !timestamp(deal.offerEndsAt))) throw new Error('Use ISO timestamps with seconds and an explicit timezone (Z or an offset).')
  const endsAt = deal.endsAt ?? new Date(Date.parse(deal.startsAt) + sevenDays).toISOString()
  if (Date.parse(endsAt) <= Date.parse(deal.startsAt) || (deal.offerEndsAt && Date.parse(deal.offerEndsAt) <= Date.parse(deal.startsAt))) throw new Error('End times must be later than the campaign start.')
  if (!dealToolPaths.includes(deal.toolPlacement)) throw new Error('Choose exactly one supported toolPlacement path.')
  if (deal.originalPrice && (!Number.isFinite(deal.originalPrice.amount) || deal.originalPrice.amount <= deal.price || !timestamp(deal.originalPrice.verifiedAt) || !httpsUrl(deal.originalPrice.evidenceUrl))) throw new Error('Original prices require a higher amount, verification timestamp and HTTPS evidence URL. Otherwise omit originalPrice entirely.')
  return { version: 1, contactEmail: config.contactEmail, sponsoredDeal: { ...deal, endsAt } }
}

export function campaignEnd(deal: SponsoredCampaign) {
  return Math.min(Date.parse(deal.endsAt), deal.offerEndsAt ? Date.parse(deal.offerEndsAt) : Infinity)
}
export function campaignIsActive(deal: SponsoredCampaign, now: number) {
  return Number.isFinite(now) && Date.parse(deal.startsAt) <= now && now < campaignEnd(deal)
}
export function verifiedOriginalPrice(deal: SponsoredCampaign, now: number) {
  return deal.originalPrice && Date.parse(deal.originalPrice.verifiedAt) <= now ? deal.originalPrice : undefined
}
