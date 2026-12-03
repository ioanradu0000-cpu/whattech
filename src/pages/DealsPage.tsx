import { Link } from 'react-router-dom'
import { ChipIllustration } from '../components/ChipIllustration'
import { ChipSection } from '../components/ChipSection'
import { Seo } from '../components/Seo'
import { SponsoredDeal } from '../components/SponsoredDeal'
import { chipContent } from '../data/chip'
import { dealsConfig } from '../data/deals'
import { useDevices } from '../hooks/useDevices'

export function DealsPage() {
  const devices = useDevices()
  const picks = chipContent.entries.filter(entry => entry.published && ['choice', 'budget', 'deal'].includes(entry.category) && chipContent.visibility[entry.category])
  return <main className="dealsPage">
    <Seo title="Deals & WhatTech Picks" description="Explore clearly labelled sponsored deals and independent WhatTech picks. Check device compatibility and value before buying."/>
    <header className="dealsIntro"><div><h1>Deals, without the guesswork.</h1><p>Check the fit. Compare the value. Know when a placement is paid.</p></div><ChipIllustration className="dealsChip"/></header>
    <section className="dealsSponsored" aria-labelledby="sponsored-heading"><div className="dealsSectionHead"><h2 id="sponsored-heading">Sponsored Deal</h2>{dealsConfig.contactEmail ? <a className="sponsorEnquiry" href={`mailto:${dealsConfig.contactEmail}?subject=${encodeURIComponent('WhatTech Sponsored Deal — $10 USD for 7 days')}`}>Sponsor a deal · $10 USD for 7 days</a> : null}</div>
      <p className="dealsDisclosure">One paid slot, clearly labelled. Booking buys placement only—not editorial approval.</p>
      <div className="dealsSlot"><SponsoredDeal placement="/deals"/><p className="dealsNoSponsor">No sponsored deal is live right now. Independent buying tools are always available below.</p></div>
    </section>
    <section className="dealsPicks" aria-labelledby="picks-heading"><h2 id="picks-heading">WhatTech Picks</h2><p>Independent editorial selections, kept separate from paid placements.</p>
      {picks.length ? <>{(['choice', 'budget', 'deal'] as const).map(category => <ChipSection key={category} category={category} entries={picks.filter(entry => entry.category === category)} devices={devices} illustration=""/> )}</> : <p className="dealsEditorialEmpty">No editorial picks are published yet. We won’t fill this space with unverified offers.</p>}
      <div className="dealBuyingGuide"><h3>Before you call it a deal</h3><div className="dealGuideLinks"><Link to="/tools/will-it-work"><strong>Check compatibility</strong><span>Match ports, power and protocols before buying.</span></Link><Link to="/tools/compare"><strong>Compare your options</strong><span>Look at the differences that matter to your device.</span></Link><Link to="/tools/whats-it-worth"><strong>Check the value</strong><span>Use an estimate as context—not a guaranteed sale price.</span></Link></div><Link className="dealsCatalogue" to="/devices">Browse the device catalogue</Link></div>
    </section>
  </main>
}
