import {clamp} from './core.js'

// Extract only the numeric, nested time fields used by LRCLIB. Arbitrary YAML
// tags, aliases and scalar values are never evaluated. LRC supplies the text.
export function beatsFromFile(file){
  if(typeof file!=='string'||file.length>1500000)return []
  let started=false,base=-1,line,word
  const lines=[]
  for(const s of file.split(/\r?\n/)){
    if(!started){if(/^lines:\s*$/.test(s))started=true;continue}
    if(!s.trim()||s.trimStart().startsWith('#'))continue
    const indent=s.length-s.trimStart().length
    const body=s.trimStart(),item=body.startsWith('- ')
    if(indent===0&&!item)break
    if(base<0&&item)base=indent
    if(base<0)continue
    if(item && indent===base){
      line={words:[]}
      lines.push(line);word=null
    }else if(!line)continue
    else if(item && indent>base){word={};line.words.push(word)}
    else if(indent<=base+2)word=null
    const match=body.match(/^(?:-\s+)?(start|end)_ms:\s*['"]?(\d{1,8})['"]?\s*(?:#.*)?$/)
    if(match)(word||line)[match[1]]=Number(match[2])
  }
  return lines.filter(l=>Number.isFinite(l.start))
}
export function attachBeats(rows,file){
  const marks=beatsFromFile(file)
  if(!marks.length)return rows
  return rows.map((row,i)=>{
    const line=marks.find(l=>Math.abs(row.at-l.start)<=20)
    if(!line)return row
    const latest=Math.min(rows[i+1]?.at??Infinity,row.end??Infinity)
    const stop=Number.isFinite(line.end)&&line.end>row.at?Math.min(line.end,latest):latest
    const spans=[]
    for(const w of line.words){
      if(!Number.isFinite(w.start)||w.start<row.at-35||w.start>=stop||w.start<=spans.at(-1)?.[0])continue
      const start=Math.max(0,w.start-row.at)
      const end=w.end>w.start?Math.min(stop,w.end)-row.at:null
      spans.push([start,end])
    }
    const copy={...row}
    if(line.end>row.at && Number.isFinite(stop))copy.end=stop
    if(spans.length>1)copy.beats=spans
    return copy
  })
}

// Relative media time, never elapsed wall time. Holds a note's finished color
// across explicit gaps. Chinese units follow the original rhythmic positions.
export function cueProgress(row,next,position,duration=0){
  const t=position-row.at
  if(t<=0)return 0
  const beats=row.beats
  const maxEnd=duration>row.at?duration:Infinity
  const span=Math.min(row.end??Infinity,next?.at??Infinity,maxEnd)-row.at
  const fallback=clamp(Array.from(row.text).length*300,2200,6500)
  let end=Number.isFinite(span)?span:fallback
  // Some LRC files carry the end of an entire instrumental break on
  // a short vocal line. Let the colour finish while keeping the cue active.
  if((row.end==null && (end>9500 || !next)) || (!beats?.length && end>14000))end=Math.min(end,fallback)
  if(beats?.length){
    const tail=beats.at(-1)
    end=Math.min(span,tail[1]??Math.max(tail[0]+280,end))
  }
  if(t>=end)return 1
  if(!beats?.length)return clamp(t/end,0,1)
  let low=0,high=beats.length
  while(low<high){
    const m=(low+high)>>>1
    if(beats[m][0]<=t)low=m+1
    else high=m
  }
  if(!low)return 0
  const k=low-1,[from,until]=beats[k]
  const to=Math.min(until??Infinity,beats[k+1]?.[0]??end,end)
  return (k+clamp((t-from)/Math.max(1,to-from),0,1))/beats.length
}
