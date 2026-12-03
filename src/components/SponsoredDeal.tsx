import { ExternalLink } from 'lucide-react'
import { useEffect, useRef, type MouseEvent } from 'react'
import { dealsConfig } from '../data/deals'
import { useCampaignPhase } from '../hooks/useCampaignPhase'
import { track } from '../services/analytics'
import { campaignIsActive, type SponsoredCampaign } from '../services/dealCampaign'

function dateLabel(value: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(value)) + ' UTC'
}

function VisibleCampaign({ deal, placement, compact, originalVerified }: { deal: SponsoredCampaign; placement: string; compact: boolean; originalVerified: boolean }) {
  const card = useRef<HTMLElement>(null)
  const impressed = useRef(false)
  useEffect(() => {
    const element = card.current
    if (!element || !('IntersectionObserver' in window)) return
    let visible = false
    let timer: ReturnType<typeof setTimeout> | undefined
    function consider() {
      clearTimeout(timer)
      if (!visible || document.visibilityState !== 'visible' || impressed.current || !campaignIsActive(deal, Date.now())) return
      timer = setTimeout(() => {
        if (!campaignIsActive(deal, Date.now())) return
        impressed.current = true
        track('sponsor_impression', { campaignId: deal.campaignId, placement })
      }, 1000)
    }
    const observer = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.5)
      consider()
    }, { threshold: [0, 0.5] })
    observer.observe(element)
    document.addEventListener('visibilitychange', consider)
    return () => { clearTimeout(timer); observer.disconnect(); document.removeEventListener('visibilitychange', consider) }
  }, [deal, placement])

  function outbound(event: MouseEvent<HTMLAnchorElement>) {
    if (!campaignIsActive(deal, Date.now())) { event.preventDefault(); return }
    if (event.type === 'auxclick' && event.button !== 1) return
    track('sponsor_click', { campaignId: deal.campaignId, placement })
  }
  const original = originalVerified ? deal.originalPrice : undefined
  // Never round a saving up (for example 99.6% must not become "100% off").
  const discount = original ? Math.min(99, Math.floor((1 - deal.price / original.amount) * 100)) : 0
  const price = (amount: number) => new Intl.NumberFormat('en', { style: 'currency', currency: deal.currency }).format(amount)
  return <article ref={card} className={`sponsoredDeal${compact ? ' sponsoredDealCompact' : ''}`} data-sponsored-campaign={deal.campaignId} data-placement={placement} aria-label={`Sponsored Deal from ${deal.sponsorName}`}>
    <div className="sponsorDisclosure"><strong>Sponsored Deal · Paid placement</strong><span>By {deal.sponsorName}</span></div>
    <div className="sponsorBody">
      <img className="sponsorProductImage" src={deal.productImage} alt={deal.imageAlt} width="240" height="180" loading="lazy" decoding="async"/>
      <div className="sponsorProduct"><h3>{deal.productName}</h3><p className="sponsorPrice">{price(deal.price)} <small>{deal.currency}</small>{original ? <><del>{price(original.amount)}</del>{discount > 0 ? <span>{discount}% off</span> : null}</> : null}</p>
        {deal.offerEndsAt ? <p className="sponsorEnd">Offer ends <time dateTime={deal.offerEndsAt}>{dateLabel(deal.offerEndsAt)}</time></p> : null}
        <p className="sponsorCaution">Check the seller’s current price, availability, shipping and terms.</p>
        {original ? <a className="sponsorVerification" href={original.evidenceUrl} target="_blank" rel="noopener noreferrer">Original price verified {dateLabel(original.verifiedAt)}</a> : null}
      </div>
      <a className="sponsorCta" href={deal.destinationUrl} target="_blank" rel="sponsored nofollow noopener noreferrer" onClick={outbound} onAuxClick={outbound}>View deal <ExternalLink size={17}/></a>
    </div>
    <p className="sponsorIndependence">Sponsors pay for this space, not a better review, recommendation or ranking.</p>
  </article>
}

function CampaignSlot({ deal, placement, compact }: { deal: SponsoredCampaign; placement: string; compact: boolean }) {
  const phase = useCampaignPhase(deal)
  return phase ? <VisibleCampaign key={`${deal.campaignId}:${placement}`} deal={deal} placement={placement} compact={compact} originalVerified={phase === 2}/> : null
}

export function SponsoredDeal({ placement, compact = false }: { placement: string; compact?: boolean }) {
  const deal = dealsConfig.sponsoredDeal
  if (!deal || (placement !== '/deals' && placement !== deal.toolPlacement)) return null
  return <CampaignSlot deal={deal} placement={placement} compact={compact}/>
}
