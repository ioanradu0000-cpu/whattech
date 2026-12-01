import { useState } from 'react'
import { chipCategories, chipContent, parseChipContent } from '../data/chip'
import type { ChipContent, ChipEntry } from '../types/chip'
import type { Device } from '../types/device'
import { ChipSections } from './ChipSection'

const DRAFT_KEY='whattech.chip.draft.v1'

export function ChipContentEditor({devices}:{devices:Device[]}){
  const [content,setContent]=useState<ChipContent>(chipContent)
  const [raw,setRaw]=useState(()=>JSON.stringify(chipContent,null,2))
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  const [preview,setPreview]=useState(false)
  const [deviceId,setDeviceId]=useState('')
  const [category,setCategory]=useState<ChipEntry['category']>('choice')
  function update(next:ChipContent){setContent(next);setRaw(JSON.stringify(next,null,2));setError('');setMessage('Draft updated. Public content has not changed.')}
  function validatedRaw(){
    const next=parseChipContent(JSON.parse(raw))
    if(next.entries.some(entry=>entry.published&&entry.deviceId&&!devices.some(device=>device.id===entry.deviceId)))throw new Error('A published entry references a missing device.')
    return next
  }
  function perform(action:()=>void){try{action();setError('')}catch(caught){setError(caught instanceof Error?caught.message:'Invalid content.')}}
  function patch(id:string,values:Partial<ChipEntry>){update({...content,entries:content.entries.map(entry=>entry.id===id?{...entry,...values}:entry)})}
  function exportContent(){perform(()=>{
    const next=validatedRaw()
    const url=URL.createObjectURL(new Blob([JSON.stringify(next,null,2)+'\n'],{type:'application/json'}))
    const link=document.createElement('a');link.href=url;link.download='chip-content.json';link.click()
    window.setTimeout(()=>URL.revokeObjectURL(url),1000)
    setMessage('Exported. Review and replace src/data/chip-content.json, then build and deploy to publish for everyone.')
  })}
  return <section className="chipEditor" aria-labelledby="chip-editor-title">
    <h2 id="chip-editor-title">Chip editorial desk</h2>
    <p>This is a local draft editor, not an authenticated publishing service. Changes here affect this preview only. Export reviewed content into <code>src/data/chip-content.json</code> and deploy through the existing Git workflow to publish. No devices are duplicated.</p>
    <p>The original pointing pose with its smiling video face is available. Other poses and a separate face animation have not been supplied. Empty or unpublished categories are hidden.</p>
    <fieldset><legend>Visible categories</legend>{chipCategories.map(item=><label key={item.id}><input type="checkbox" checked={content.visibility[item.id]} onChange={event=>update({...content,visibility:{...content.visibility,[item.id]:event.target.checked}})}/>{item.title}</label>)}</fieldset>
    <div className="chipEditorFields"><label>Recommendation category<select value={category} onChange={event=>setCategory(event.target.value as ChipEntry['category'])}>{chipCategories.map(item=><option value={item.id} key={item.id}>{item.title}</option>)}</select></label><label>Existing device<select value={deviceId} onChange={event=>setDeviceId(event.target.value)}><option value="">No device (advice only)</option>{devices.map(device=><option value={device.id} key={device.id}>{device.brand} {device.model}</option>)}</select></label><button type="button" className="secondaryAction" disabled={!deviceId&&category!=='advice'} onClick={()=>{const device=devices.find(item=>item.id===deviceId);update({...content,entries:[...content.entries,{id:crypto.randomUUID(),category,...deviceId?{deviceId}:{},title:device?`${device.brand} ${device.model}`:'New advice',explanation:'',evidenceUrl:'',reviewedAt:'',published:false,featured:false,approved:false,order:content.entries.length}]})}}>Add draft entry</button></div>
    <div className="chipEditorEntries">{content.entries.map(entry=><article key={entry.id}><div><b>{entry.title}</b><small> / {entry.category} / {entry.published?'published in export':'draft'}</small></div><div><label>Order<input aria-label={`Order for ${entry.title}`} type="number" value={entry.order} onChange={event=>patch(entry.id,{order:Number(event.target.value)})}/></label><label><input type="checkbox" checked={entry.featured} onChange={event=>patch(entry.id,{featured:event.target.checked})}/>Featured</label><label><input type="checkbox" checked={entry.approved} disabled={entry.category!=='choice'} onChange={event=>patch(entry.id,{approved:event.target.checked})}/>Manually approved</label><button type="button" onClick={()=>update({...content,entries:content.entries.filter(item=>item.id!==entry.id)})}>Remove</button></div></article>)}</div>
    <p>Edit titles, explanations, evidence links, review dates, publication flags, images, and optional verified prices in the JSON below. For a deal, include <code>price</code> with <code>amount, currency, url, verifiedAt, expiresAt</code>. A price is never inferred from a catalogue value estimate. “Chip Approved” is reserved for a manually approved, published Choice entry.</p>
    <label htmlFor="chip-json">Editorial content JSON</label><textarea id="chip-json" spellCheck={false} value={raw} onChange={event=>{setRaw(event.target.value);setMessage('JSON changed. Validate to apply it to the local draft.')}}/>
    <div className="chipEditorActions"><button type="button" onClick={()=>perform(()=>{update(validatedRaw());setPreview(true);setMessage('Content validated. Preview refreshed; nothing was published.')} )}>Validate & preview</button><button type="button" onClick={()=>perform(()=>{const next=validatedRaw();localStorage.setItem(DRAFT_KEY,JSON.stringify(next));update(next);setMessage('Draft saved in this browser only.')} )}>Save browser draft</button><button type="button" onClick={()=>perform(()=>{const draft=localStorage.getItem(DRAFT_KEY);if(!draft)throw new Error('No saved draft in this browser.');update(parseChipContent(JSON.parse(draft)));setMessage('Browser draft restored.')} )}>Load browser draft</button><button type="button" onClick={exportContent}>Export reviewed JSON</button><button type="button" onClick={()=>{update(chipContent);setPreview(false)}}>Reset to bundled content</button></div>
    {error?<p role="alert" className="forumFormError">{error}</p>:null}{message?<p role="status">{message}</p>:null}
    {preview?<div aria-label="Local editorial preview"><ChipSections devices={devices} content={content}/>{!content.entries.some(entry=>entry.published)?<p>No published entries to preview.</p>:null}</div>:null}
  </section>
}
