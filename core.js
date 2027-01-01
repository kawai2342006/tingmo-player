// The player is the only clock. Cue boundaries and offsets use integer milliseconds.
export const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value))
export const pad = n => String(n).padStart(2,'0')
export function clock(ms, precision=0, hours=false) {
  const t = Math.max(0, Math.floor(ms || 0))
  const whole = Math.floor(t/1000)
  const head = hours ? pad(Math.floor(whole/3600))+':' : ''
  const tail = precision ? '.' + String(t%1000).padStart(3,'0').slice(0,precision) : ''
  return head+pad(Math.floor(whole/60) % (hours?60:Infinity))+':'+pad(whole%60)+tail
}
export function toMs(s) {
  const a=s.trim().replace(',','.').split(':')
  if(a.length>3 || !a.every((v,i)=>i===a.length-1?/^\d+(?:\.\d+)?$/.test(v):/^\d+$/.test(v))) return null
  if(a.length>1 && +a.at(-1)>=60 || a.length===3 && +a[1]>=60) return null
  const n=Math.round(a.reduce((t,v)=>t*60+Number(v),0)*1000)
  return n<=604800000?n:null
}

export function videoFrom(value) {
  const v = value.trim()
  const valid = key => /^[\w-]{11}$/.test(key||'')
  if(valid(v)) return {id:v,start:0}
  let u
  try { u = new URL(/^[a-z]+:\/\//i.test(v)?v:'https://'+v) } catch {return null}
  if(!/^https?:$/.test(u.protocol))return null
  const host=u.hostname.replace(/^(www\.|m\.|music\.)/,'')
  const [a,b]=u.pathname.split('/').filter(Boolean)
  const id=host==='youtu.be'?a:
    ['youtube.com','youtube-nocookie.com'].includes(host)?(a==='watch'?u.searchParams.get('v'):['embed','shorts','live','v'].includes(a)?b:null):null
  if(!valid(id))return null
  const t=u.searchParams.get('t')||u.searchParams.get('start')||u.hash.match(/t=([^&]+)/)?.[1]||'0'
  const m=/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)(?:s)?)?$/.exec(t)
  return {id,start:m?clamp((+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0),0,604800):0}
}

// Find the last line that actually started. Seeking backwards needs no reset.
// Each cue can optionally have an exclusive end. LRC blanks close the previous phrase.
export function lastStart(rows,time) {
  let low=0,high=rows.length
  while(low<high) {
    const mid=(low+high)>>>1
    if(rows[mid].at!==null && rows[mid].at<=time)low=mid+1
    else high=mid
  }
  return low-1
}
export function activeAt(rows,mediaMs,offset=0) {
  const t=mediaMs-offset
  const i=lastStart(rows,t)
  return i>=0 && (rows[i].end==null || rows[i].end>t) ? i : -1
}
const clean = txt=>txt.replace(/<[^>\n]*>/g,'').replace(/&nbsp;/gi,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').trim()
const err=msg=>{throw Error(msg)}
export function parseLyrics(input) {
  if(input.length>1500000)err('檔案太大，請使用 1.5 MB 以內的文字。')
  const raw=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim()
  if(!raw || raw.includes('\0'))err('請先貼上歌詞或選擇 UTF-8 文字檔。')
  const lines=raw.split('\n').map(v=>v.trim())
  const rows=[]
  let title='',artist='',format='',shift=0
  const add=(at,text,end=null)=>{if(at===null || end!=null && end<=at)err('時間碼有誤，請檢查開始與結束時間。');rows.push({at,text:clean(text),end})}
  if(raw.includes('-->')||/^WEBVTT\b/.test(raw)){
    format=raw.startsWith('WEBVTT')?'VTT':'SRT'
    for(let k=0;k<lines.length;k++){
      if(!lines[k].includes('-->'))continue
      const match=lines[k].match(/^((?:\d+:)?\d{1,3}:\d{1,2}(?:[.,]\d+)?)\s*-->\s*((?:\d+:)?\d{1,3}:\d{1,2}(?:[.,]\d+)?)(?:\s.*)?$/)
      if(!match||toMs(match[2])==null)err('第 '+(k+1)+' 行的字幕時間碼有誤。')
      const words=[]
      while(lines[k+1] && !lines[k+1].includes('-->') && !(/^\d+$/.test(lines[k+1])&&lines[k+2]?.includes('-->')))words.push(lines[++k])
      add(toMs(match[1]),words.join('\n'),toMs(match[2]))
    }
  } else {
    const content=[]
    for(const line of lines.filter(Boolean)){
      const tag=line.match(/^\[([a-zA-Z]+)\s*:(.*?)\]$/)
      if(!tag){content.push(line);continue}
      const key=tag[1].toLowerCase()
      if(key==='ti')title=tag[2].trim()
      if(key==='ar')artist=tag[2].trim()
      if(key==='offset' && /^[+-]?\d+$/.test(tag[2].trim()))shift=clamp(-Number(tag[2]),-604800000,604800000)
    }
    const stamp=/^\[(\d{1,4}:\d{1,2}(?::\d{1,2})?(?:[.,]\d{1,3})?)\]\s*/
    const transcript=/^((?:\d+:)?\d{1,3}:\d{2}(?:[.,]\d{1,3})?)(?:\s+|$)(.*)$/
    if(content.some(v=>stamp.test(v))){
      format='LRC'
      for(let text of content) {
        let m;const times=[]
        while((m=stamp.exec(text))) {times.push(toMs(m[1]));text=text.slice(m[0].length)}
        if(!times.length)err('有一行缺少時間碼「'+text.slice(0,15)+'」。請補上時間或改用純文字。')
        for(const t of times)add(t,text)
      }
    }else if(content.some(v=>transcript.test(v))){
      format='逐字稿'
      for(const line of content){
        const m=transcript.exec(line)
        if(m)add(toMs(m[1]),m[2])
        else if(rows.length)rows.at(-1).text+=(rows.at(-1).text?'\n':'')+line
      }
    }else{
      if(content.some(v=>/^\[\d+:/.test(v)))err('未能辨識時間碼，請用 [00:12.50] 這種格式。')
      if(!content.length)err('找不到歌詞內容。')
      if(content.length>5000)err('每首歌最多可載入 5,000 句。')
      return {title,artist,format:'純文字',rows:content.map(text=>({text,at:null,end:null}))}
    }
  }
  rows.sort((a,b)=>a.at-b.at)
  const out=[]
  for (const row of rows) {
    const prev=out.at(-1)
    row.at=Math.max(0,row.at+shift)
    if(row.end!=null)row.end=Math.max(0,row.end+shift)
    if(!row.text){if(prev && prev.at<row.at && !prev.end)prev.end=row.at;continue}
    if(prev?.at===row.at){
      if(!prev.text.split('\n').includes(row.text))prev.text+='\n'+row.text
      if(prev.end && row.end)prev.end=Math.max(prev.end,row.end)
    } else out.push(row)
  }
  if(!out.length)err('找不到歌詞，請檢查字幕內容。')
  if(out.length>5000)err('每首歌最多可載入 5,000 句。')
  return {rows:out,title,artist,format}
}

export function encodeLrc(rows,offset=0) {
  const output=[]
  for(let i=0;i<rows.length;i++){
    const row=rows[i]
    if(row.at==null) continue
    const ts='['+clock(row.at+offset,3)+']'
    for(const line of row.text.split('\n'))output.push(ts+line)
    if(row.end!=null && (rows[i+1]?.at==null || row.end<rows[i+1].at))output.push('['+clock(row.end+offset,3)+']')
  }
  return output.join('\n')
}
export function encodeCaptions(rows,offset=0) {
  return 'WEBVTT\n\n'+rows.map(r=>clock(r.at+offset,3,true)+' --> '+clock(r.end+offset,3,true)+'\n'+r.text).join('\n\n')
}
export function validMark(rows,i,ms) {
  if(ms<0 || !Number.isFinite(ms))return false
  for(let k=i-1;k>=0;k--)if(rows[k].at!==null){if(rows[k].at>=ms)return false;break}
  for(let k=i+1;k<rows.length;k++)if(rows[k].at!==null){if(rows[k].at<=ms)return false;break}
  return true
}
export function replaceLines(rows,lines) {
  if(lines.length!==rows.length)err('時間軸有 '+rows.length+' 句，目前有 '+lines.length+' 行。請調整行數，或改用逐句打點。')
  return lines.map((text,i)=>({...rows[i],text}))
}
export const demoId='sea'
export const guideId='LqfimuFAFJ8'
export const mvId='v7bnOxV4jAc'
// Approximate display times (nearest second) for the sung phrases only.
// Source: https://iu-fanchant.pages.dev/song/lilac, checked against both video tabs.
// No song text, translations or chant lines reproduced.
export const lilac = {
  [guideId]:[12,17,20,25,30,38,44,46,50,52,55,58,64,67,69,72,75,78,80,86,89,94,99,107,113,115,119,121,124,127,133,136,138,141,144,147,150,154,158,162,165,169,171,173,177,183,186,188,191,194,197,199,203,205,208,211,213],
  [mvId]:[20,25,28,34,38,47,52,55,58,61,63,67,72,75,78,80,84,86,89,94,97,103,107,115,121,123,127,130,132,136,141,144,147,149,153,155,158,163,166,170,173,178,180,182,186,191,194,197,199,203,205,208,211,213,216,220,222]
}
const words=[
  '月台上的鐘慢了半拍','夏天還在等一班車','你把沒說完的那句話','摺成紙船送給了我',
  '海風捎來一封信','字裡行間都是你','沿著鐵軌奔向天際','我聽見浪花的回音',
  '如果明天還有好天氣','讓我在終點站等你','看整片海染成橘紅色','看飛鳥把晚霞銜起',
  '海風捎來一封信','信上只寫了歸期','我把車票藏進手心','下一站就能遇見你'
]
export function freshSong(id) {
  if(id===demoId)return {id,title:'海風來信',artist:'I2U · 516Hz',kind:'demo',offset:0,rows:words.map((text,i)=>({at:i*3000,text,end:null}))}
  const isIU=!!lilac[id]
  return {id,title:isIU?'LILAC':'YouTube 影片',artist:isIU?'IU · '+(id===mvId?'官方 MV':'官方教學版'):'YouTube',kind:'none',offset:0,rows:[]}
}

// A timing-only preview for either IU video, usable before any translation exists.
const sections=[
  [0,'第一段主歌'],[4,'第一段預副歌'],[7,'第一段副歌'],[12,'第一段副歌尾段'],
  [18,'第二段主歌'],[22,'第二段預副歌'],[25,'第二段副歌'],[30,'第二段副歌尾段'],
  [36,'橋段'],[40,'最後一段副歌'],[45,'副歌尾段']
]
export function timingPreview(id){
  if(!lilac[id])return []
  const starts=lilac[id]
  const rows=starts.map((n,i)=>({
    at:n*1000,
    text:sections.findLast(([first])=>i>=first)[1],
    index:i+1
  }))
  return [{at:0,text:'前奏',index:null},...rows,{at:rows.at(-1).at+3500,text:'尾奏',index:null}]
}
