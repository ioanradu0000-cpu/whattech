import { ArrowRight, Cable, GitCompareArrows, MessageCircle, Monitor, Smartphone, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categoryById } from '../data/catalog'
import { devicePath } from '../data/staticRoutes'
import type { Device } from '../types/device'
import { ChipApproved } from './ChipSection'

const featuredIds=['samsung-galaxy-s25','apple-iphone-15','dell-u2723qe']

export function HomeEditorial({devices}:{devices:Device[]}){
  const featured=featuredIds.flatMap(id=>{const device=devices.find(item=>item.id===id);return device?[device]:[]})
  return <>
    <section className="homeCatalogue" aria-labelledby="home-catalogue-title">
      <header className="editorialHeading"><h2 id="home-catalogue-title">Inside the device catalogue</h2><Link to="/devices">All devices<ArrowRight/></Link></header>
      <p className="editorialIntro">Ports, support, and specifications. Start with the details, then choose your next step.</p>
      <div className="editorialDevices">{featured.map(device=><article className="editorialDevice" key={device.id}>
        <header><span className="editorialDeviceIcon" aria-hidden="true">{device.category==='monitor'?<Monitor/>:<Smartphone/>}</span><div><small>{categoryById.get(device.category)?.label}</small><h3>{device.brand} {device.model}</h3></div></header>
        <dl><div><dt>Released</dt><dd>{device.releaseYear}</dd></div><div><dt>Ports</dt><dd>{device.ports.join(', ')}</dd></div><div><dt>{device.display?'Display':'Charging input'}</dt><dd>{device.display?`${device.display.maxResolution} / ${device.display.maxRefreshHz} Hz`:device.maxInputWatts?`${device.maxInputWatts} W`:'Not verified'}</dd></div><div><dt>{device.softwareSupportUntil?'Support reference':'Data reviewed'}</dt><dd>{device.softwareSupportUntil||device.updatedAt}</dd></div></dl>
        <ChipApproved deviceId={device.id}/>
        <Link to={devicePath(device)}>View device details<ArrowRight/></Link>
      </article>)}</div>
    </section>
    <section className="homeEditorialPair" aria-label="Compare and connect">
      <article className="homeCompareFeature"><GitCompareArrows aria-hidden="true"/><div><h2>Put two devices side by side</h2><p>Compare the categories that matter, then inspect the specifications behind the answer.</p><Link to="/tools/compare?device=samsung-galaxy-s25&second=apple-iphone-15">Galaxy S25 vs iPhone 15<ArrowRight/></Link></div></article>
      <article className="homeCommunityFeature"><MessageCircle aria-hidden="true"/><div><h2>Good questions deserve real answers</h2><p>Ask about your device, share what you tried, and learn from the WhatTech community.</p><Link to="/forum">Visit the forum<ArrowRight/></Link></div></article>
    </section>
    <section className="homeAdvice" aria-labelledby="home-advice-title"><header className="editorialHeading"><h2 id="home-advice-title">Tech advice, in plain terms</h2></header><p className="editorialIntro">Practical next steps, without the jargon.</p><div>
      <Link to="/tools/fix-my-device"><Wrench/><span><b>Start with the symptom</b><small>Work through focused checks before considering a repair.</small></span><ArrowRight/></Link>
      <Link to="/tools/what-do-i-need"><Cable/><span><b>Get the connection right</b><small>Match ports, power, and protocols—not just the plug.</small></span><ArrowRight/></Link>
      <Link to="/tools/compare"><GitCompareArrows/><span><b>Compare before you buy</b><small>See strengths and compromises side by side.</small></span><ArrowRight/></Link>
    </div></section>
  </>
}
