import { useCallback, useSyncExternalStore } from 'react'
import { campaignEnd, campaignIsActive, verifiedOriginalPrice, type SponsoredCampaign } from '../services/dealCampaign'

const serverSnapshot = () => 0

/** 0 = hidden, 1 = active, 2 = active with verified comparison price.
 * No paid offers in static HTML: an old prerender cannot expose an expired ad. */
export function useCampaignPhase(deal: SponsoredCampaign) {
  const subscribe = useCallback((update: () => void) => {
    let timer: ReturnType<typeof setTimeout>
    function check() {
      update()
      const now = Date.now()
      const next = [Date.parse(deal.startsAt), campaignEnd(deal), ...(deal.originalPrice ? [Date.parse(deal.originalPrice.verifiedAt)] : [])].filter(time => time > now).sort((a, b) => a - b)[0]
      // Recheck long-running tabs and clock changes; schedule exact nearby boundaries.
      timer = setTimeout(check, Math.max(1, Math.min(30_000, next ? next - now : 30_000)))
    }
    function resume() { clearTimeout(timer); check() }
    check()
    window.addEventListener('focus', resume)
    document.addEventListener('visibilitychange', resume)
    return () => { clearTimeout(timer); window.removeEventListener('focus', resume); document.removeEventListener('visibilitychange', resume) }
  }, [deal])
  const snapshot = useCallback(() => {
    const now = Date.now()
    return campaignIsActive(deal, now) ? (verifiedOriginalPrice(deal, now) ? 2 : 1) : 0
  }, [deal])
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot)
}
