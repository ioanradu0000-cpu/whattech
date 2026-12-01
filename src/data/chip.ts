import bundled from './chip-content.json'
import type { ChipCategory, ChipContent, ChipEntry } from '../types/chip'

export const chipCategories: {id:ChipCategory;title:string;description:string;pose:string;tone:string}[] = [
  {id:'choice',title:"Chip’s Choice",description:'Thoughtful picks, with the reasons that matter.',pose:'/assets/chip/chip-choice.webp',tone:'sage'},
  {id:'budget',title:"Chip’s Budget Picks",description:'Spend on what matters. Understand the compromises.',pose:'/assets/chip/chip-budget.webp',tone:'mustard'},
  {id:'worst',title:"Chip’s Worst Picks",description:'The trade-offs to understand before you buy.',pose:'/assets/chip/chip-disappointed.webp',tone:'red'},
  {id:'deal',title:"Chip’s Deal of the Week",description:'A checked offer, not manufactured urgency.',pose:'/assets/chip/chip-excited.webp',tone:'blue'},
  {id:'advice',title:"Chip’s Advice",description:'A little perspective for your next tech decision.',pose:'/assets/chip/chip-thinking.webp',tone:'peach'},
]

// Original pointing artwork with the video face, supplied by the owner.
export const chipPointingAsset='/assets/chip/chip-original-face.png'
export const chipAssets: Partial<Record<ChipCategory,string>> = {
  choice:chipPointingAsset,
  advice:chipPointingAsset,
}

export function safeContentUrl(value:unknown):value is string {
  if(typeof value!=='string')return false
  try{return new URL(value).protocol==='https:'}catch{return false}
}

export function parseChipContent(value:unknown):ChipContent {
  if(!value||typeof value!=='object')throw new Error('Content must be a JSON object.')
  const content=value as ChipContent
  if(content.version!==1||!content.visibility||!Array.isArray(content.entries))throw new Error('Expected version 1, visibility, and entries.')
  if(chipCategories.some(({id})=>typeof content.visibility[id]!=='boolean'))throw new Error('Each category needs a visibility setting.')
  const ids=new Set<string>()
  for(const entry of content.entries){
    if(!entry||typeof entry!=='object'||typeof entry.id!=='string'||!entry.id||ids.has(entry.id))throw new Error('Each recommendation needs a unique ID.')
    ids.add(entry.id)
    if(!chipCategories.some(({id})=>id===entry.category)||typeof entry.title!=='string'||typeof entry.explanation!=='string'||typeof entry.evidenceUrl!=='string'||typeof entry.reviewedAt!=='string')throw new Error('Recommendation fields are incomplete.')
    if(![entry.published,entry.featured,entry.approved].every(item=>typeof item==='boolean')||!Number.isFinite(entry.order))throw new Error('Invalid publishing settings.')
    if(entry.deviceId!==undefined&&typeof entry.deviceId!=='string')throw new Error('Invalid device ID.')
    if(entry.published&&(!entry.explanation.trim()||!entry.title.trim()||!safeContentUrl(entry.evidenceUrl)||!/^\d{4}-\d{2}-\d{2}$/.test(entry.reviewedAt)||!Number.isFinite(Date.parse(entry.reviewedAt))))throw new Error('Published entries require a title, explanation, HTTPS evidence link, and review date.')
    if(entry.image&&(!safeContentUrl(entry.image)&&!/^\/assets\/[^?#]+\.(webp|png|jpe?g)$/.test(entry.image)))throw new Error('Use an HTTPS image or a local /assets/ image.')
    if(entry.image&&!entry.imageAlt?.trim())throw new Error('Images need descriptive alternative text.')
    if(entry.price&&(!Number.isFinite(entry.price.amount)||entry.price.amount<=0||!/^([A-Z]{3})$/.test(entry.price.currency)||!safeContentUrl(entry.price.url)||!Number.isFinite(Date.parse(entry.price.verifiedAt))||!Number.isFinite(Date.parse(entry.price.expiresAt))||Date.parse(entry.price.expiresAt)<=Date.parse(entry.price.verifiedAt)))throw new Error('Prices require a valid amount, currency, HTTPS offer URL, verification date, and later expiry date.')
    if(entry.published&&entry.category!=='advice'&&!entry.deviceId)throw new Error('Device recommendations must reference the existing catalogue.')
    if(entry.published&&entry.category==='deal'&&!entry.price)throw new Error('Published deals require a verified, expiring offer.')
  }
  return content
}

export const chipContent=parseChipContent(bundled)
export function activePrice(entry:ChipEntry,now=Date.now()){
  const price=entry.price
  return price&&Date.parse(price.verifiedAt)<=now&&Date.parse(price.expiresAt)>now?price:undefined
}
