import { ArrowRight, BadgeCheck, ExternalLink } from 'lucide-react'
import { useId, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { activePrice, chipAssets, chipCategories, chipContent } from '../data/chip'
import { categoryById } from '../data/catalog'
import { devicePath } from '../data/staticRoutes'
import type { ChipCategory, ChipContent, ChipEntry } from '../types/chip'
import type { Device } from '../types/device'
import { AffiliateLink } from './AffiliateLink'
import { ChipIllustration } from './ChipIllustration'

const subscribeClock=(update:()=>void)=>{const timer=window.setInterval(update,60_000);return()=>window.clearInterval(timer)}
const clockSnapshot=()=>Math.floor(Date.now()/60_000)
const serverClockSnapshot=()=>0

export function ChipApproved({deviceId,content=chipContent}:{deviceId:string;content?:ChipContent}){
  const approved=content.entries.some(entry=>entry.deviceId===deviceId&&entry.approved&&entry.published&&entry.category==='choice'&&content.visibility.choice)
  return approved?<span className="chipApproved"><BadgeCheck aria-hidden="true"/>Chip Approved</span>:null
}

function EditorialImage({src,alt,className}:{src:string;alt:string;className?:string}){
  const [failed,setFailed]=useState(false)
  return failed?null:<img className={className} src={src} alt={alt} width="360" height="440" loading="lazy" decoding="async" onError={()=>setFailed(true)}/>
}

export function ChipSection({category,entries,devices,illustration=chipAssets[category],position='right',texture=true,title,description,tone,cta,children}:{category:ChipCategory;entries:ChipEntry[];devices:Device[];illustration?:string;position?:'right'|'upper-right';texture?:boolean;title?:string;description?:string;tone?:'sage'|'mustard'|'red'|'blue'|'peach';cta?:{to:string;label:string};children?:ReactNode}){
  const heading=useId()
  const config=chipCategories.find(item=>item.id===category)!
  const minute=useSyncExternalStore(subscribeClock,clockSnapshot,serverClockSnapshot)
  const now=minute*60_000
  const visible=entries.filter(entry=>entry.published&&(category==='advice'||devices.some(device=>device.id===entry.deviceId))&&(category!=='deal'||activePrice(entry,now)))
    .sort((a,b)=>Number(b.featured)-Number(a.featured)||a.order-b.order)
  if(!visible.length)return null
  return <section className={`chipSection tone-${tone||config.tone}${texture?' paperTexture':''}${illustration?' hasChip':''} pose-${position}`} aria-labelledby={heading}>
    <header><div><h2 id={heading}>{title||config.title}</h2><p>{description||config.description}</p></div>{illustration?<ChipIllustration className="chipIllustration" src={illustration} alt={`Chip, the WhatTech mascot, introducing ${title||config.title}`}/>:null}</header>
    <div className="chipRecommendationGrid">{visible.map(entry=>{
      const device=devices.find(item=>item.id===entry.deviceId)
      const price=activePrice(entry,now)
      return <article className={entry.featured?'chipRecommendation featured':'chipRecommendation'} key={entry.id}>
        {entry.image?<EditorialImage className="chipProductImage" src={entry.image} alt={entry.imageAlt||entry.title}/>:null}
        <small>{device?categoryById.get(device.category)?.label:'Buying advice'}</small>
        <h3>{entry.title}</h3>
        {device?<><Link className="chipDeviceName" to={devicePath(device)}>{device.brand} {device.model}<ArrowRight/></Link><dl><div><dt>Ports</dt><dd>{device.ports.slice(0,3).join(', ')}</dd></div><div><dt>Released</dt><dd>{device.releaseYear}</dd></div></dl></>:null}
        <p>{entry.explanation}</p>
        <a className="editorialSource" href={entry.evidenceUrl} target="_blank" rel="noopener noreferrer">Source / reviewed {entry.reviewedAt}<ExternalLink/></a>
        {price?<p className="chipPrice">{new Intl.NumberFormat('en',{style:'currency',currency:price.currency}).format(price.amount)} <a href={price.url} target="_blank" rel="sponsored nofollow noopener noreferrer">Check offer (paid link)<ExternalLink/></a><small>Verified {price.verifiedAt}; recheck seller availability and price.</small></p>:device?<AffiliateLink query={`${device.brand} ${device.model}`} compact/>:null}
        {device&&category==='choice'&&entry.approved?<ChipApproved deviceId={device.id} content={{version:1,visibility:{choice:true,budget:false,worst:false,deal:false,advice:false},entries:[entry]}}/>:null}
      </article>
    })}</div>{cta?<Link className="secondaryAction" to={cta.to}>{cta.label}<ArrowRight/></Link>:null}{children}
  </section>
}

export function ChipSections({devices,content=chipContent}:{devices:Device[];content?:ChipContent}){
  return <>{chipCategories.filter(category=>content.visibility[category.id]).map(category=><ChipSection key={category.id} category={category.id} entries={content.entries.filter(entry=>entry.category===category.id)} devices={devices}/>)}</>
}
