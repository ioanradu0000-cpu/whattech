import { chipPointingAsset } from '../data/chip'

/** Original supplied artwork, including the owner's video face. */
export function ChipIllustration({className='',src=chipPointingAsset,alt='Chip, the WhatTech mascot, smiling and pointing while holding a screwdriver.'}:{className?:string;src?:string;alt?:string}){
  return <img className={className} src={src} alt={alt} width="990" height="990" loading="lazy" decoding="async"/>
}
