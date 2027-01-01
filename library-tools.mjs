// Read-only catalogue and timing checks. Run from a local clone with Node 24.
import {readFileSync} from 'node:fs'
import {deepStrictEqual, ok} from 'node:assert/strict'
import {tracks, albums, physicalId} from './catalog.js'
import {songKey, materialise} from './offline.js'
import {keepOriginal} from './language.js'
import {concertId, concertLength, chapters} from './medley.js'
import {activeAt} from './core.js'

function verify(data){
  const versions=tracks.flatMap(t=>t.versions.map(v=>v.id))
  const keys=[...versions,concertId].map(songKey)
  ok(keys.every(Boolean),'Missing track mapping')
  const bySlug=new Map(data.map(d=>[d.slug,d]))
  ok(data.length===bySlug.size,'Duplicate slug')
  deepStrictEqual(new Set(bySlug.keys()),new Set(keys))
  let lines=0,kept=0,beats=0
  for(const d of data){
    const rows=d.original
    ok(Number.isSafeInteger(d.revision)&&d.revision>0&&rows.length>0&&rows.length===d.translated.length,d.slug)
    rows.forEach((row,i)=>{
      const msg=d.slug+' line '+(i+1)
      ok(Number.isSafeInteger(row.at)&&row.at>=0&&(!i||row.at>rows[i-1].at),msg)
      ok(row.end==null||Number.isSafeInteger(row.end)&&row.end>row.at,msg)
      ok(row.text.trim()&&d.translated[i].trim(),msg)
      if(keepOriginal(row.text)){ok(d.translated[i]===row.text,msg);kept++}
      if(row.beats?.length)beats++
      lines++
    })
  }
  for(const id of [...versions,concertId]){
    const item=bySlug.get(songKey(id))
    const result=materialise({id,rows:[]},item,item.revision)
    ok(result?.auto.complete&&result.rows.length,id)
    result.rows.forEach((row,i)=>{
      const at=row.at+result.offset
      ok(activeAt(result.rows,at,result.offset)===i,id+' seek '+i)
    })
    if(id===concertId){
      const seen=new Set()
      for(const r of result.rows){
        seen.add(r.part)
        ok(chapters[r.part]&&r.at>=chapters[r.part].at&&r.end<=(chapters[r.part+1]?.at??concertLength),'Chapter '+r.part)
      }
      ok(seen.size===chapters.length,'Missing chapter')
    }
  }
  console.log({albums:albums.length,tracks:tracks.length,versions:versions.length,videos:new Set(versions.map(physicalId)).size,chapters:chapters.length,records:data.length,lines,kept,beats})
}
const records=JSON.parse(readFileSync(new URL('./library.json',import.meta.url),'utf8'))
verify(records)
if(process.argv[2]){
  const source=JSON.parse(readFileSync(process.argv[2],'utf8'))
  ok(JSON.stringify(records)===JSON.stringify(source),'Source snapshot differs')
  console.log('Matches source snapshot.')
}
