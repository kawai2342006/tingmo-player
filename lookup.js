// Searches public recordings only. A user's own text and files never enter
// this module. Public rows retain timing through translation.
import {keepOriginal} from './language.js'
import {parseLyrics} from './core.js'
import {attachBeats} from './rhythm.js'
import {videoIndex,timeline,youtube,pinnedLyrics} from './catalog.js'

const trim=s=>String(s??'').replace(/\s+/g,' ').trim()
const norm=s=>trim(s).normalize('NFKC').toLocaleLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu,'')
const unique=items=>[...new Set(items.map(trim).filter(Boolean))]
const han=/\p{Script=Han}/u, hangul=/\p{Script=Hangul}/u, kana=/[\p{Script=Hiragana}\p{Script=Katakana}]/u
const isChinese=s=>han.test(s)&&!hangul.test(s)&&!kana.test(s)
const isIU=s=>['iu','아이유','iu아이유','아이유iu','iuofficial','이지금iuofficial','李知恩'].includes(norm(s))
const credit=/^(?:作詞|作曲|編曲|詞曲|作词|编曲|词曲|演唱|歌手|翻譯|翻译|製作人|填詞|作[詞词]人|譯者|詞|曲|작사|작곡|편곡|composer|arranger|artist|singer|producer|lyrics?(?: by)?|written by|translated by)\s*[:：]/i
const cleanTitle=s=>trim(trim(s)
  .replace(/(?:\b(?:Official(?:\s+(?:music|lyric|lyrics))?\s*(?:video|m\/?v|audio|visualizer)|music video|lyrics? video|official|m\/?v|audio|lyrics?|live clip|4k|hd|中字)\b|官方(?:完整版|版)?(?:音樂錄影帶|歌詞版|音源|MV)?|中文字幕|中韓字幕)/gi,' ')
  .replace(/\[\s*(?:\w{1,5}|繁體中文|中字|中文翻譯)?\s*\]/gi,' ')
  .replace(/(?:\(|（)\s*(?:feat\.?|ft\.?|prod\.?|with |featuring )[^\)）]*(?:\)|）)/gi,' ')
  .replace(/(?:\(|（)\s*(?:\)|）)/g,' ').replace(/\s+[|｜].*$/,'')
  .replace(/\s+(?:feat\.?|ft\.?|prod\.?)\s+.+$/i,'')
  .replace(/^[\s\-_'‘’"“”]+|[\s\-_'‘’"“”]+$/g,''))
function nameForms(text){
  const s=trim(text)
  const split=s.match(/^(.+?)\s*[(（]([^()（）]+)[)）]$/)
  const forms=split?[s,split[1],split[2]]:[s]
  if(/\([^()]*\([^()]*\).*\)$/.test(s))forms.push(s.split('(')[0])
  if(han.test(s))forms.push(s.replace(/[a-zA-Z]+(?:\s+[a-zA-Z]+)*/g,' '),s.replace(/\p{Script=Han}/gu,' '))
  return unique(forms).filter(x=>norm(x))
}
export function identify(id,title,channel=''){
  const record=videoIndex.get(id)
  if(record){
    const {title,ko,aliases}=record.track
    return {id,title,artist:'IU',titles:unique([title,ko,...aliases]),artists:['IU','아이유'],album:record.album.name}
  }
  let artist=trim(channel.replace(/\s*[-–—]\s*Topic$/i,'').replace(/\s*Official(?:\s+Channel)?$/i,''))
  let name=cleanTitle(title.replace(/ - YouTube$/,''))
  const bracket=name.match(/^(.*?)\s*[【《「『]([^】》」』]+)[】》」』]/)
  const quoted=name.match(/^(.+?)\s+['‘“"]([^‘’“”"]+)['’”"]/)
  const pair=name.match(/^(.+?)\s*(?:\s[-–—]\s|_)\s*(.+)$/)
  const iu=name.match(/^(?:IU\s*(?:\(아이유\))?|아이유\s*(?:\(IU\))?)\s+(.+)$/i)
  if(bracket||quoted||pair){
    const [,a,b]=bracket||quoted||pair
    artist=cleanTitle(a)||artist
    name=cleanTitle(b)
  }else if(iu){artist='IU';name=cleanTitle(iu[1])}
  if(isIU(artist))artist='IU'
  const artists=artist==='IU'?['IU','아이유']:nameForms(artist)
  const titles=nameForms(name)
  if(!titles.length||/^YouTube(?: 影片| 播放器| video player)?$/i.test(name))return null
  return {id,title:name.slice(0,160),artist:artist.slice(0,100),titles,artists}
}
export function searchTerms(meta){
  const queries=[],seen=new Set()
  function add(s,a){
    const params={track_name:s}
    if(a)params.artist_name=a
    if(!seen.has(JSON.stringify(params))){queries.push(params);seen.add(JSON.stringify(params))}
  }
  if(meta.artists.length) add(meta.titles[0],meta.artists[0])
  for(const title of meta.titles.slice(0,3))add(title)
  return queries
}
function stripVariant(s){
  return cleanTitle(s.replace(/(?:\s*[-–—]?\s*[(（\[]?(?:繁體中文|簡體中文|中文(?:翻譯|翻译|譯詞|歌词|歌詞|版)?|中韓雙語|中韩双语|chinese(?: translation)?|zh-(?:tw|cn|hant)|中字)[\])）]?)$/i,''))
}
function wordsOf(raw){
  return raw.split(/\r?\n/).map(l=>l.trim()).filter(s=>s&&!credit.test(s)&&!heading.test(s))
}
const heading=/^\[(?:verse|chorus|intro|outro|bridge|instrumental|interlude|pre-chorus|間奏|前奏|尾奏)[^\]]*\]$/i
const foreign=(s)=>hangul.test(s)||kana.test(s)
function preferZH(text){
  const parts=text.split(/\n|(?:\s+[/|｜]\s+)/).map(trim).filter(s=>s&&!credit.test(s)&&!heading.test(s))
  const zh=parts.filter(isChinese)
  if(zh.length && parts.length===2 && keepOriginal(parts[0]))return parts[0]
  return (zh.length?zh:parts).join('\n')
}
export function hasChinese(rows){
  const n=rows.filter(r=>isChinese(r.text)).length
  return n>0 && n>=Math.max(rows.length*.35,rows.filter(r=>foreign(r.text)).length)
}
// Keep an exact recording match. Never choose the first result solely on rank.
export function chooseLyrics(results,meta,duration=0){
  const aliases=meta.titles.map(norm)
  const who=meta.artists.map(norm)
  const recording=videoIndex.get(meta.id)
  const studio=recording?.version.kind==='audio'
  const preferred=pinnedLyrics(meta.id)
  const referenceLength=recording?.version.length||recording?.track.studioLength
  const grid=timeline.get(meta.id)
  const timed=[],plain=[]
  for(const result of results){
    if(!result||result.instrumental||!result.trackName||!result.artistName)continue
    const name=String(result.trackName)
    const script=result.syncedLyrics||result.plainLyrics||''
    if(recording?.track.lang==='ja'&&!kana.test(script))continue
    if(recording?.track.lang==='ko'&&(!hangul.test(script)||kana.test(script)))continue
    if(recording?.track.lang&&preferred&&preferred!==result.id&&/(?:japanese|pianist|acoustic|rock ver)/i.test(name))continue
    if(!nameForms(stripVariant(name)).some(s=>aliases.includes(norm(s))))continue
    if(/\b(?:live|cover|karaoke|remix|instrumental|slowed|sped up)\b/i.test(name)&&!/\b(?:live|remix)\b/i.test(meta.title))continue
    const artist=String(result.artistName)
    const artists=artist.split(/\s*(?:,|&|;|、| feat\.?\s| ft\.?\s| x )\s*/i)
    if(who.length&&!artists.concat(artist).some(s=>nameForms(s).some(a=>who.includes(norm(a)))||who.includes('iu')&&isIU(s)))continue
    const diff=duration>0&&result.duration>0?Math.abs(duration-result.duration):null
    if(!who.length&&(diff==null||diff>3))continue
    const studioDuration=referenceLength||duration
    if(studio && result.duration>0 && Math.abs(studioDuration-result.duration)>10 && result.id!==preferred)continue
    if(recording && result.duration!=null && result.duration<30)continue
    const byLength=referenceLength&&result.duration>0&&Math.abs(result.duration-referenceLength)<=3
    const score=(preferred&&result.id===preferred?55:0)+(byLength?15:0)+(norm(result.albumName)===norm(meta.album)&&meta.album?12:0)+(diff!=null&&diff<=3?10:0)+(norm(name)===aliases[0]?2:0)
    let rows
    try{
      if(result.syncedLyrics){
        const parsed=parseLyrics(result.syncedLyrics)
        if(parsed.format!=='純文字')rows=attachBeats(parsed.rows,result.lyricsfile).map(r=>({...r,text:preferZH(r.text)})).filter(r=>r.text)
      }
    }catch{}
    if(rows?.length>=2 && rows.length<=650){
      if(rows[0].at===0&&rows.length>2&&[...aliases,...aliases.map(n=>norm(artist)+n),...aliases.map(n=>n+norm(artist))].includes(norm(rows[0].text)))rows.shift()
      timed.push({rows,score,sourceId:result.id,zh:hasChinese(rows),duration:result.duration,artist})
    }
    if(typeof result.plainLyrics==='string'){
      const texts=wordsOf(result.plainLyrics)
      if(texts.length>=2 && texts.length<=650)plain.push({texts,score,zh:hasChinese(texts.map(text=>({text}))),sourceId:result.id,artist})
    }
  }
  const rank=(a,b)=>Number(b.zh)-Number(a.zh)||b.score-a.score
  timed.sort(rank);plain.sort(rank)
  const first=timed[0]
  if(first?.zh)return first
  // Reuse an exact-length Chinese transcription with a matched track's time map.
  for(const p of plain){
    const same=p.zh&&timed.find(s=>s.rows.length===p.texts.length&&norm(s.artist)===norm(p.artist))
    if(same)return {...same,zh:true,paired:true,rows:same.rows.map((r,i)=>({...r,text:keepOriginal(r.text)?r.text:p.texts[i]}))}
    if(grid?.length===p.texts.length && (p.zh||!first)){
      return {sourceId:p.sourceId,rows:p.texts.map((text,i)=>({text,at:Math.round(grid[i]*1000),end:null})),zh:p.zh,paired:true}
    }
  }
  return first??null
}

const abort=signal=>signal?.throwIfAborted()
const wait=(ms,signal)=>new Promise((resolve,reject)=>{
  abort(signal)
  const fail=()=>{clearTimeout(timer);reject(signal.reason)}
  const timer=setTimeout(()=>{signal?.removeEventListener('abort',fail);resolve()},ms)
  signal?.addEventListener('abort',fail,{once:true})
})
export async function getJson(url,signal,headers={},ms=10000){
  abort(signal)
  const controller=new AbortController()
  const cancel=()=>controller.abort()
  signal?.addEventListener('abort',cancel,{once:true})
  const timer=setTimeout(cancel,ms)
  try{
    const res=await fetch(url,{headers,signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'})
    if(!res.ok)throw Object.assign(Error('HTTP '+res.status),{status:res.status,retry:res.headers?.get('Retry-After')})
    return await res.json()
  }finally{
    clearTimeout(timer)
    signal?.removeEventListener('abort',cancel)
  }
}
export async function readVideo(id,signal){
  const url='https://www.youtube.com/oembed?'+new URLSearchParams({url:youtube(id),format:'json'})
  const data=await getJson(url,signal,{},5000)
  return data?.title?identify(id,data.title,data.author_name||''):null
}
export async function findLyrics(meta,search,signal,duration){
  let matches=[],best=null
  const queries=searchTerms(meta)
  const preferred=pinnedLyrics(meta.id)
  if(preferred>0)queries.splice(1,0,{id:preferred})
  for(const query of queries){
    abort(signal)
    if(query.id&&matches.some(x=>x?.id===query.id))continue
    try{
      const result=await search(query,signal)
      abort(signal)
      matches=matches.concat(result)
      best=chooseLyrics(matches,meta,duration())
      if(best && (best.zh || (preferred&&preferred===best.sourceId) || (!query.artist_name&&!query.id)))break
    }catch(e){
      abort(signal)
      if(e.status===404||e.status===400)continue
      // A failing full-text search need not mean an existing track is offline.
      if(preferred && query===queries[0] && ![429,503].includes(e.status) && !e.message?.startsWith('LRCLIB'))continue
      if(best)break
      throw e
    }
  }
  return best
}

export const language=s=>hangul.test(s)?'ko':kana.test(s)?'ja':isChinese(s)?'zh':/\p{Script=Latin}/u.test(s)?'en':null
const encode=new TextEncoder()
const translationCache=new Map(),nativeCache=new Map()
export function groups(lines){
  const batches=[]
  for(const line of lines){
    const last=batches.at(-1)
    if(last&&last.length<6&&encode.encode(last.concat(line).join('\n')).length<=480)last.push(line)
    else batches.push([line])
  }
  return batches
}
function cleanAnswer(text){
  return String(text??'').replace(/<br\s*\/?>/gi,'\n').replace(/&#(?:10|x[aA]);/g,'\n')
    .replace(/&(?:#39|apos);/g,"'").replace(/&quot;/g,'"').replace(/&amp;/g,'&')
    .replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim()
}
const nativeOptions=lang=>({sourceLanguage:lang,targetLanguage:'zh-Hant'})
export async function onDevice(lang,install=false){
  if(nativeCache.has(lang))return nativeCache.get(lang)
  const api=globalThis.Translator
  if(!api?.create||!api.availability)return null
  const options=nativeOptions(lang)
  try{
    const state=await api.availability(options)
    if(state!=='available'&&!(install&&['downloadable','downloading'].includes(state)))return null
    const translator=await api.create(options)
    nativeCache.set(lang,translator)
    return translator
  }catch{return null}
}
let cloudAfter=0
async function cloud(lines,lang,signal){
  const q=lines.join('\n')
  if(encode.encode(q).length>500)return []
  const waitMs=cloudAfter-Date.now()
  if(waitMs>1000)throw Error('quota')
  if(waitMs>0)await wait(waitMs,signal)
  const answer=await getJson('https://api.mymemory.translated.net/get?'+new URLSearchParams({q,langpair:lang+'|zh-TW',mt:'1'}),signal)
  cloudAfter=Date.now()+300
  if(answer.quotaFinished===true || Number(answer.responseStatus)===429){
    cloudAfter=Date.now()+60000
    throw Error('quota')
  }
  if(Number(answer.responseStatus)!==200)throw Error('translation')
  return cleanAnswer(answer.responseData?.translatedText).split(/\r?\n/).map(trim).filter(Boolean)
}
// One translation for each distinct public phrase. Never shift subsequent lines
// if a service joins or splits phrases, and keep the source for rejected output.
export async function translatePublic(source,{signal,online,progress,device=onDevice,remote=cloud}){
  abort(signal)
  const pending=new Map(),map=new Map()
  const textRows=source.map(r=>r.text.split('\n'))
  for(const text of new Set(textRows.flat())){
    const lang=language(text)
    if(!lang||lang==='zh'||keepOriginal(text))continue
    if(!pending.has(lang))pending.set(lang,[])
    pending.get(lang).push(text)
  }
  const total=[...pending.values()].flat().length,used=new Set()
  const snapshot=()=>({
    rows:source.map((r,i)=>({...r,text:textRows[i].map(s=>map.get(s)||s).join('\n')})),
    total,done:map.size,used:[...used]
  })
  let problem=''
  const update=()=>{abort(signal);progress?.(snapshot())}
  for(const [lang,lines] of pending){
    abort(signal)
    const accept=(line,answer,service)=>{
      const text=trim(cleanAnswer(answer))
      if(!isChinese(text)||text.length>Math.max(90,line.length*4)||/MYMEMORY WARNING|INVALID LANGUAGE/i.test(text))return
      map.set(line,text);used.add(service)
      translationCache.set(lang+':'+line,{text,service})
    }
    for(const line of lines){
      const hit=translationCache.get(lang+':'+line)
      if(hit)accept(line,hit.text,hit.service)
    }
    if(map.size)update()
    if(lines.every(s=>map.has(s)))continue
    const translator=await device(lang)
    if(translator){
      for(const line of lines){
        abort(signal)
        if(map.has(line))continue
        try{accept(line,await translator.translate(line,{signal}),'裝置翻譯');update()}
        catch{abort(signal);break}
      }
    }
    if(online && !problem){
      try{
        for(const batch of groups(lines.filter(s=>!map.has(s)))){
          abort(signal)
          const answers=await remote(batch,lang,signal)
          abort(signal)
          if(answers.length===batch.length){
            batch.forEach((s,i)=>accept(s,answers[i],'MyMemory'))
          }else if(batch.length>1){
            for(const line of batch){
              abort(signal)
              const single=await remote([line],lang,signal)
              if(single.length===1)accept(line,single[0],'MyMemory')
              update()
            }
          }
          update()
        }
      }catch(e){
        abort(signal)
        problem=e.message==='quota'||e.status===429?'翻譯用量已達上限':'翻譯服務未能連線'
      }
    }
  }
  return {...snapshot(),problem}
}
