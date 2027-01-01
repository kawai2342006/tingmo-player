import {cueProgress} from './rhythm.js'
const segmenter=globalThis.Intl?.Segmenter?new Intl.Segmenter('zh-Hant',{granularity:'grapheme'}):null
export const units=text=>segmenter?Array.from(segmenter.segment(text),s=>s.segment):Array.from(text)
const values=new WeakMap()
// Only split the active line. Inline graphemes remain in reading order across
// line breaks, including two-line subtitles. A single glyph has a partial fill.
export function startFill(node,text){
  if(!node||!text)return
  const word=node.querySelector('.word')
  const glyphs=[],children=[],wordStarts=[]
  let length=0,atWord=true
  for(const ch of units(text)){
    const span=document.createElement('span')
    span.textContent=ch
    children.push(span)
    if(/^\s+$/u.test(ch)){atWord=true;continue}
    if(atWord){wordStarts.push(length);atWord=false}
    const weight=/^[\p{P}\p{S}]+$/u.test(ch) ? .32 : /^[A-Za-z0-9]+$/.test(ch) ? .57 : 1
    span.className='lyricUnit'
    glyphs.push({span,from:length,width:weight,ratio:-1})
    length+=weight
  }
  word.replaceChildren(...children)
  // These boundaries are in the same typographic units as the glyphs.
  // Use them only for unchanged English lines with one mark per word.
  const words=wordStarts.length>1 && /[A-Za-z]/.test(text)&&!/[\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)
    ?[...wordStarts,length]:null
  values.set(node,{glyphs,length,text,word,words})
}
export function stopFill(node){
  const state=values.get(node)
  if(!state)return
  state.word.textContent=state.text
  values.delete(node)
}
export function paintFill(node,rows,index,position,duration){
  const state=values.get(node)
  if(!state||!rows[index])return
  const ratio=cueProgress(rows[index],rows[index+1],position,duration)
  let x=ratio*state.length
  const n=rows[index].beats?.length
  if(state.words && state.words.length===n+1 && ratio<1){
    const p=ratio*n,k=Math.floor(p+1e-10)
    if(k<n)x=state.words[k]+Math.max(0,p-k)*(state.words[k+1]-state.words[k])
    else x=state.length
  }
  for(const g of state.glyphs){
    const next=Math.min(1,Math.max(0,(x-g.from)/g.width))
    if(next===g.ratio)continue
    if(next===1||next===0)g.span.className=next?'lyricUnit sung':'lyricUnit'
    else{
      g.span.className='lyricUnit singing'
      g.span.style.setProperty('--sung',(next*100).toFixed(2)+'%')
    }
    g.ratio=next
  }
}
