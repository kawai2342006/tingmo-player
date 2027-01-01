import {cueSheets} from './version-cues.js'

// Offsets in milliseconds, estimated from multiple vocal positions shown by
// iu-fanchant.pages.dev, compared with the selected studio recording. A count
// and first and last timestamps guard against applying them to a new LRC.
// Segments are [first row, offset]. They retain fractional studio timing and
// local word marks, including when a film edit inserts a pause between verses.
const plans=new Map([
  ['nP1xjFX86Po',[27,22030,188880,[[0,9400]]]], // unknown planet
  ['RdUV9Ms5GM4',[42,12400,147730,[[0,40600]]]], // dear my crazy soulmate
  ['Hsuy_xzPyWQ',[28,23560,210770,[[0,0]]]], // bye summer
  ['l5Z1PBJLUss',[14,160,198350,[[0,100]]]], // beauty
  ['kHW-UVXOcLU',[53,9920,208170,[[0,50200]]]], // shopper
  ['mFbILexYSQg',[40,10690,186020,[[0,14500]]]], // holssi
  ['Ukzv8TceZIM',[63,11780,211150,[[0,33900],[59,37100],[60,38400],[61,39100],[62,39850]]]], // shh
  ['JleoAppaxi0',[38,23250,243410,[[0,32900]]]], // love wins all
  ['O-1FpjPP6_c',[52,3350,186540,[[0,1250],[4,1450],[11,1650],[19,1850],[22,2050],[28,2500],[37,2750],[42,6250],[49,5950]]]], // I stan U live
  ['SmQhRHS9-YA',[34,1420,238080,[[0,3400]]]], // winter sleep
  ['0-q1KafFCLU',[36,1260,191330,[[0,2300]]]], // celebrity
  ['Cxzzg7L3Xgc',[44,18080,158270,[[0,71700]]]], // eight live
  ['TgOu00Mf3kI',[44,18080,158270,[[0,14100]]]], // eight mv
  ['o_nxIQTM_B0',[44,8770,208130,[[0,300]]]], // blueming live
  ['D1PvIWdJ8xo',[44,8770,208130,[[0,1400]]]], // blueming mv
  ['uGEhkY65YZ0',[62,1940,191980,[[0,1100]]]], // bbibbi live
  ['nM0xDI5R50E',[62,1940,191980,[[0,7200]]]], // bbibbi mv
  ['qLKTlSTdJ5U@last-night-story',[24,26360,202050,[[0,262900]]]], // last-night-story live
  ['cxcxskPKtiI',[24,26360,202050,[[0,-400]]]], // last-night-story mv
  ['FAI2wj2JGCI',[36,900,161000,[[0,32400]]]], // dlwlrma live
  ['FAI2wj2JGCI@jam-jam',[52,690,214580,[[0,214500],[48,211200]]]], // jam-jam live
  ['qLKTlSTdJ5U',[55,10180,198400,[[0,20900]]]], // black-out live
  ['BzYnNdJhZQw',[28,340,231550,[[0,24400]]]], // through-the-night mv
  ['DFzPmaNb7fk',[28,340,231550,[[0,8500],[6,7500],[12,8800],[14,7600],[19,7100],[23,6900],[25,8600],[27,11400]]]], // through-the-night live
  ['Xco5vbBmF5c@heart',[23,5500,158760,[[0,274600],[3,275100],[5,276100],[7,276750],[10,277200],[12,277700],[13,278800],[14,279300],[17,279800],[20,280200]]]], // heart live
  ['mcnFWBLrdCs',[28,12740,179680,[[0,5500],[4,6250],[13,7350],[21,8250],[23,6450],[24,32700],[25,33200],[26,33900],[27,35200]]]], // meaning-of-you live
  ['EiVmQZwJhsA',[38,13440,210180,[[0,-500]]]], // friday mv
  ['o0YWOA-kkiU',[38,13440,210180,[[0,400],[7,1000],[14,1500],[21,1950],[27,2200]]]], // friday live
  ['Hm-Ynk7QSpY',[42,16030,181730,[[0,900]],19]], // crayon live
  ['3mk-DIcvVGU',[36,33780,221890,[[0,900],[28,9800]]]], // havana live
  ['Xco5vbBmF5c',[46,13580,204080,[[0,39400]]]], // rain-drop live
  ['t0lus004uoc',[44,62490,320300,[[0,1100]]]], // last-fantasy live
  ['R3Fwdnij49o',[46,13530,284350,[[0,3300]]]], // above-the-time mv
  ['d9IxdwEFk1c',[39,19970,202360,[[0,-300]]]], // palette mv
  ['Rh5ok0ljrzA',[24,16680,214390,[[0,33400]]]], // ending-scene mv
  ['42Gtm4-Ax2U',[49,390,185300,[[0,27200]]]], // twenty-three mv
  ['js3PTlQFakk',[45,17420,231470,[[0,3500]]]], // the-red-shoes mv
  ['Ct8NZdYWOFI',[48,12500,222660,[[0,1035000]]]], // every-end-of-the-day mv
  ['8fCksQtuVek',[32,5320,196520,[[0,5000]]]], // ice-flower mv
  ['jeqdYqsrsA0',[35,16120,220430,[[0,79600]]]], // good-day mv
  ['0ZukHxqOA0o',[29,17490,209160,[[0,200]]]], // lost-child mv
  ['qGWZUtfV3IU',[26,26010,187860,[[0,0]]]], // only-i-didnt-know mv
  ['NJR8Inf77Ac',[40,17940,217760,[[0,100]]]], // you-and-i mv
  ['slT80EySpKk',[45,20020,188180,[[0,5100],[18,5250],[25,9500],[37,6700]]]], // marshmallow mv
  ['g3TP6XZ1Baw',[58,170,194910,[[0,400]]]], // boo mv
  ['7WINyXmPRAE',[27,2370,161420,[[0,0],[1,-2350],[9,-1700],[15,-1200],[19,-650]]]], // well-rock-ver mv
])
export function rendition(id,original){
  const sheet=cueSheets.get(id)
  let cues,segmented,excerpt=false
  if(sheet){
    const {times,first,last}=sheet
    if(original.length!==times.length||original[0].at!==first||original.at(-1).at!==last)return null
    cues=original.map((row,i)=>({...row,at:times[i][0],end:times[i][1]}))
    segmented=true
  }else{
    const plan=plans.get(id)
    if(!plan)return null
    const [count,first,last,segments,limit=count]=plan
    if(original.length!==count || original[0].at!==first || original.at(-1).at!==last)return null
    segmented=segments.length>1
    excerpt=limit<count
    cues=original.slice(0,limit).map((row,i)=>{
      const shift=segments.findLast(([start])=>start<=i)[1]
      const cue={...row,at:row.at+shift}
      if(row.end!=null)cue.end=row.end+shift
      return cue
    })
  }
  if(cues.some((r,i)=>r.at<0||i>0&&r.at<=cues[i-1].at))return null
  for(const [i,row] of cues.entries()){
    const next=cues[i+1]
    if(next&&row.end>next.at)row.end=next.at
    if(!next&&excerpt)row.end=Math.min(row.end??Infinity,row.at+4000)
    if(!row.beats?.length)continue
    const span=Math.min(next?.at??Infinity,row.end??Infinity)-row.at
    const tail=row.beats.at(-1)
    const length=tail[1]??tail[0]+200
    if(span>=length)continue
    const scale=n=>n==null?null:Math.round(n*span/length)
    row.beats=row.beats.map(([s,e])=>[scale(s),scale(e)])
  }
  return {cues,segmented,excerpt}
}
