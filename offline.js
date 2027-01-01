import {vocalTextForDisplay,keepOriginal} from './language.js'
import {videoIndex,initialShift,pinnedLyrics} from './catalog.js'
import {rendition} from './renditions.js'
import {nudgePart,concertId,concertKey,concertRecord} from './medley.js'
import {mvId,guideId} from './core.js'
export function songKey(id){
  if(id===concertId)return concertKey
  if(id===guideId)return null
  return id===mvId?'lilac-mv':videoIndex.get(id)?.track.slug
}
export const canPreferSaved=s=>songKey(s.id)&&(!s.rows.length||s.auto)&&!s.keepManual
export function materialise(song,data,revision){
  if(!canPreferSaved(song)||!data || songKey(song.id)!==data.slug||data.sourceId!==(song.id===concertId?concertRecord:pinnedLyrics(song.id)))return null
  if(!data.original?.length||data.translated?.length!==data.original.length)return null
  if(data.original.some((r,i)=>!Number.isFinite(r.at)||(i>0&&r.at<=data.original[i-1].at)||!r.text))return null
  const total=data.original.length
  const done=data.translated.filter(s=>typeof s==='string'&&s.trim()).length
  if(done!==total)return null
  const plan=rendition(song.id,data.original)
  const original=plan?.cues??data.original
  const rows=original.map((r,i)=>({...r,text:vocalTextForDisplay(r.text,data.translated[i])}))
  const offset=song.id===concertId?0:plan?(song.anchor==null?0:song.anchor-rows[0].at):initialShift(song.id,rows,song.anchor,data.sourceId)
  const result={...song,rows,kind:'auto',offset,auto:{saved:true,languageMode:5,edition:data.edition,onlyEnglish:original.every(r=>keepOriginal(r.text)),revision,
    done:rows.length,total:rows.length,original,alignment:plan?(plan.excerpt?'現場節錄':plan.segmented?'分段預校':'版本預校'):'',
    sourceId:data.sourceId,complete:true,shifted:!!offset,used:data.services||[]}}
  if(song.id===concertId){
    result.partShifts={}
    for(const [n,t] of Object.entries(song.partShifts||{})){
      if(Number.isInteger(t)&&Number.isInteger(+n)&&+n>=0&&+n<13)nudgePart(result,+n,t)
    }
  }
  return result
}
const stored=new Map()
export function primeCache(values){
  if(!Array.isArray(values))return []
  const result=[]
  for(const track of values){
    if(!track?.slug||!track.revision||!track.original?.length||track.translated?.length!==track.original.length||!track.translated.every(Boolean))continue
    const {slug,revision,sourceId}=track
    stored.set(slug+'@'+revision,track)
    result.push({slug,revision,sourceId,done:track.translated.length,total:track.original.length,edition:track.edition,state:'ready'})
  }
  return result
}
export async function readCached(key,rev,signal){
  const token=key+'@'+rev
  if(stored.has(token))return stored.get(token)
  throw Error('record not loaded')
}
