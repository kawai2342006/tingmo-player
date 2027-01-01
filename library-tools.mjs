// Local maintenance only. Supply file paths, never the literal key or a share URL.
import {readFileSync, writeFileSync, realpathSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {isAbsolute, relative, resolve, sep} from 'node:path'
import {randomBytes, createCipheriv, createDecipheriv} from 'node:crypto'
import {deepStrictEqual, ok} from 'node:assert/strict'
import {tracks, albums, physicalId} from './catalog.js'
import {songKey, materialise} from './offline.js'
import {keepOriginal} from './language.js'
import {concertId, concertLength, chapters} from './medley.js'
import {activeAt} from './core.js'

const root=realpathSync(fileURLToPath(new URL('.',import.meta.url)))
const path=resolve(root,'library.bin')
const [op,keyFile,dataFile]=process.argv.slice(2)
if(!['check','pack','unpack'].includes(op)||!keyFile||(op!=='check'&&!dataFile)){
  console.error('Usage: node library-tools.mjs check|pack|unpack <key-file> [external-json-file]')
  process.exit(2)
}
function outside(file,creating=false){
  const f=creating?resolve(realpathSync(resolve(file,'..')),file.split(sep).at(-1)):realpathSync(file)
  const rel=relative(root,f)
  ok(isAbsolute(rel)||rel.startsWith('..'+sep),'Keep the key and plaintext JSON outside the repository')
  return f
}
const token=readFileSync(outside(keyFile),'utf8').trim()
const key=Buffer.from(token,'base64url')
ok(key.length===32&&key.toString('base64url')===token,'Expected a 32-byte base64url key')
function open(bytes){
  const d=createDecipheriv('aes-256-gcm',key,bytes.subarray(0,12))
  d.setAuthTag(bytes.subarray(-16))
  return Buffer.concat([d.update(bytes.subarray(12,-16)),d.final()])
}
function seal(data){
  const iv=randomBytes(12)
  const c=createCipheriv('aes-256-gcm',key,iv)
  const sealed=Buffer.concat([iv,c.update(data),c.final(),c.getAuthTag()])
  ok(open(sealed).equals(data),'Round-trip failed')
  return sealed
}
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
const plaintext=op==='pack'?readFileSync(outside(dataFile)):open(readFileSync(path))
const records=JSON.parse(plaintext)
verify(records)
if(op==='check'&&dataFile){
  const expected=JSON.parse(readFileSync(outside(dataFile),'utf8'))
  ok(JSON.stringify(records)===JSON.stringify(expected),'Source snapshot differs')
  console.log('Matches source snapshot.')
}
if(op==='unpack')writeFileSync(outside(dataFile,true),JSON.stringify(records,null,2)+'\n',{mode:0o600,flag:'wx'})
if(op==='pack'){
  // Refuse to overwrite a library belonging to another key.
  open(readFileSync(path))
  writeFileSync(path,seal(Buffer.from(JSON.stringify(records))))
}
