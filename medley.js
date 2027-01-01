// Dingo's chapter positions refer to the uncut video, including introductions.
// A chapter boundary and its first vocal cue are intentionally different.
export const concertId='wDfqXR_5yyQ'
export const concertKey='killing-voice'
export const concertRecord=-20210331
export const concertLength=1103000
export const chapters=[
  [0,'every-end-of-the-day','Every End of the Day','一天的盡頭'],
  [125,'friday','Friday','星期五見'],
  [189,'meaning-of-you','The Meaning of You','你的意義'],
  [295,'twenty-three','Twenty-three','二十三'],
  [378,'through-the-night','Through the Night','夜信','night'],
  [477,'palette','Palette','調色盤'],
  [550,'autumn-morning','Autumn Morning','秋日清晨'],
  [646,'bbibbi','BBIBBI','嗶嗶'],
  [707,'blueming','Blueming','藍色綻放'],
  [794,'eight','eight','八'],
  [855,'coin','Coin','硬幣','chips'],
  [932,'lilac','LILAC','丁香花'],
  [1027,'hold-my-hand','Hold My Hand','握住我的手','hands']
].map(([seconds,slug,title,zh,stage],index)=>({at:seconds*1000,index,slug,title,zh,stage}))
export function chapterAt(ms){
  let i=chapters.length-1
  while(i>0&&ms<chapters[i].at)i--
  return chapters[i]
}
export function chapterProgress(part,ms){
  const end=chapters[part.index+1]?.at??concertLength
  return Math.max(0,Math.min(1,(ms-part.at)/(end-part.at)))
}
export function concertSleeve(part,tracks,trackAlbums){
  const t=tracks.find(t=>t.slug===part.slug)
  const album=trackAlbums.get(t)?.at(-1)??{name:'The Greatest Love',year:2011,cover:concertId}
  return {...album,stage:part.stage}
}
export function concertTitle(id,s){
  if(id!==concertId)return s
  return {...s,title:'Killing Voice',artist:'IU · Dingo Music'}
}


// Keep each cue inside its own chapter. Switching parts uses the video
// clock, never a lyric offset. Bases stay immutable across edits and reloads.
export function nudgePart(song,index,delay){
  const base=song.auto.original
  const first=base.find(r=>r.part===index)
  const last=base.findLast(r=>r.part===index)
  if(!first||!Number.isFinite(delay))return false
  const start=chapters[index].at,end=chapters[index+1]?.at??concertLength
  if(first.at+delay<start||last.end+delay>end)return false
  song.partShifts={...song.partShifts,[index]:delay}
  base.forEach((r,i)=>{
    if(r.part===index)Object.assign(song.rows[i],{at:r.at+delay,end:r.end+delay})
  })
  return true
}
