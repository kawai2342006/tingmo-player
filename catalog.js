// Catalogue order and the selected versions on the reference site were checked in
// its album and video selectors. Audio IDs link to Kakao/EDAM releases on YouTube.
// Only factual time markers are stored. No lyrics or translations are bundled.
import {lilac, guideId, mvId} from './core.js'

import {archiveAlbums,archivePins} from './archive.js'
const album=(year,name,cover,tracks)=>({year,name,cover,tracks})
const song=(title,ko,slug,audio,more=[],aliases=[])=>({title,ko,slug,aliases,versions:[...more,{id:audio,kind:'audio',label:'官方音源'}]})
const mv=(id,start,channel='IU Official')=>({id,kind:'mv',label:'官方 MV',start,channel})
const live=(id,start,label='官方現場')=>({id,kind:'live',label,start,channel:'IU Official'})
const clip=(id,start)=>live(id,start,'Live Clip')
const songVideo=(id,start)=>({id,kind:'lyrics',label:'歌詞影片',start,channel:'IU Official'})
const audioFirst=(track)=>{track.versions.unshift(track.versions.pop());return track}
export const albums=[
  album(2026,'Unknown Planet','KHqDMwHpdy8',[
    song('Unknown Planet','이 별로부터','unknown-planet','KHqDMwHpdy8',[mv('nP1xjFX86Po',31.1),clip('ezRoEK2ttw0',30)]),
    song('Dear my crazy soulmate','','dear-my-crazy-soulmate','IHIt9S2DWcQ',[mv('RdUV9Ms5GM4',52.8),clip('3RwRrxiG5j4',12.1)])
  ]),
  album(2025,'Bye, Summer','AlNEtjBX1wU',[
    song('Bye, Summer','바이, 썸머','bye-summer','AlNEtjBX1wU',[songVideo('Hsuy_xzPyWQ',23.5),live('pDvBiB1waBk',49.7)],['Bye Summer'])
  ]),
  album(2025,'A Flower Bookmark 3','CY9NrL3Szvg',[
    song('Red Sneakers','빨간 운동화','red-sneakers','CY9NrL3Szvg'),
    song('Never Ending Story','','never-ending-story','SkDtXB_3nFI',[mv('6J9ixwhDYSM',30.5)]),
    song('October 4th','10월 4일','october-4th','ULhVF6UeRtA',[],['October 4']),
    song('Last Scene','마지막 장면','last-scene','Ah6V8_bFIjU'),
    song('Beauty','미인','beauty','qghhwB1V3Ss',[mv('l5Z1PBJLUss',.2)],['A Beautiful Person']),
    audioFirst(song('Square Dream','네모의 꿈','square-dream','Loo11mn5mE0',[live('r3WS1BOpgk4',5.4)],["Square's dream"]))
  ]),
  album(2024,'The Winning','2dVlwcviCwQ',[
    song('Shopper','쇼퍼','shopper','2dVlwcviCwQ',[mv('kHW-UVXOcLU',60),live('9WKzt9QEmD4',null)]),
    song('Holssi','홀씨','holssi','vXm52ToV8_c',[mv('mFbILexYSQg',25.1),live('QKDjE-rqmSs',34.5)]),
    audioFirst(song('Shh..','','shh','fZ2WGp5EshM',[mv('VIDQTyNmkN4',null),live('Ukzv8TceZIM',45.6)],['Shh'])),
    song('Love wins all','','love-wins-all','Wu5FY8J6P8Q',[mv('JleoAppaxi0',55.9),live('-_14Lhw0y1A',24.7,'安可場'),live('ax1csKKQnns',28.4,'首爾場')]),
    audioFirst(song('I stan U','관객이 될게','i-stan-u','_ZfT3M6ZKEM',[live('O-1FpjPP6_c',4.3)]))
  ]),
  album(2021,'Pieces','AkugjXUj5sM',[
    song('Drama','드라마','drama','AkugjXUj5sM'),
    song('Next Stop','정거장','next-stop','bJYW68ogcaA',[],['Station']),
    audioFirst(song('Winter Sleep','겨울잠','winter-sleep','FXfvbMEWkhk',[live('SmQhRHS9-YA',4.7)],['Winter Slumber'])),
    song('You','너','you','HP4kVAiQLEw'),
    song('Love Letter','러브레터','love-letter','4x7BrWTUmZo')
  ]),
  album(2021,'strawberry moon','Kevp2lFKSOg',[
    song('strawberry moon','','strawberry-moon','Kevp2lFKSOg',[mv('sqgxcCjD04s',19.9,'1theK')])
  ]),
  album(2021,'LILAC','04tYkKUPPv4',[
    song('LILAC','라일락','lilac','04tYkKUPPv4',[mv(mvId,20,'1theK')]),
    song('Flu','','flu','E787kCVAeL8'),
    song('Coin','','coin','dk22oBpplKA',[mv('86BST8NIpNM',8.5,'1theK')]),
    song('Hi Spring Bye','봄 안녕 봄','hi-spring-bye','PLDH-rcYd8c'),
    song('Celebrity','','celebrity','ZThVobEtp_o',[mv('0-q1KafFCLU',2.2,'1theK')]),
    song('Troll','돌림노래','troll','hiUPJaHjuUk'),
    song('Empty Cup','빈 컵','empty-cup','2sQznc9CQxg'),
    audioFirst(song('My Sea','아이와 나의 바다','my-sea','TqIAndOnd74',[live('nn1pbxe8bAI',5)],['My sea'])),
    song('Ah Puh','어푸','ah-puh','7n9D8ZeOQv0',[],['Ah puh']),
    audioFirst(song('Epilogue','에필로그','epilogue','uAyZZLL3faY',[mv('c9E2IT1jHQY',null)]))
  ]),
  ...archiveAlbums
]
// Keep saved release selections and searches working across title changes.
const releaseAliases={
  'Unknown Planet': ['Unknown Person'],
  'A Flower Bookmark 3': ['花書籤三','A flower bookmark, Pt. 3'],
  'Pieces': ['碎片集'],
  'A Flower Bookmark 2': ['花書籤二','A flower bookmark, Pt. 2'],
  'A Flower Bookmark': ['花書籤'],
  'The Spring of Twenty': ['二十歲的春天'],
  'Aishiteru (Live)': ['愛してる (Live)'],
  'Ice Flower': ['얼음꽃'],
  'Nagging': ['잔소리']
}
for(const release of albums)release.aliases=releaseAliases[release.name]??[]
export const videoIndex=new Map()
export const tracks=[...new Set(albums.flatMap(a=>a.tracks))]
export const trackAlbums=new Map(tracks.map(t=>[t,albums.filter(a=>a.tracks.includes(t))]))
for(const a of albums)for(const [position,track] of a.tracks.entries()){
  for(const version of track.versions){
    version.channel??='Kakao Entertainment'
    videoIndex.set(version.id,{album:a,number:position+1,track,version})
  }
}
// The older personal player linked the teaching video. Keep existing bookmarks
// working without placing that video among official album versions.
const lilacRecord=videoIndex.get(mvId)
videoIndex.set(guideId,{album:lilacRecord.album,track:lilacRecord.track,version:{id:guideId,label:'教學版',kind:'guide',channel:'IU Official',start:12}})
export const physicalId=id=>id.split('@')[0]
export const startAt=id=>{
  const v=videoIndex.get(id)?.version
  return v?.start>45&&v.kind!=='audio'?Math.max(0,Math.floor(v.start-7)):0
}
export const youtube=id=>'https://www.youtube.com/watch?v='+physicalId(id)+(startAt(id)?'&t='+startAt(id)+'s':'')
export function segmentId(id,at){
  if(!at)return id
  let result=id
  for(const [key,item] of videoIndex)if(key.startsWith(id+'@') && at>=startAt(key))result=key
  return result
}
export const coverFor=id=>'https://i.ytimg.com/vi/'+id+'/mqdefault.jpg'
export function catalogSong(id){
  const c=videoIndex.get(id)
  return c?{id,title:c.track.title,artist:'IU',kind:'none',rows:[],offset:0}:null
}
export const timeline=new Map(Object.entries(lilac))
timeline.set('nP1xjFX86Po',[31.1,40,52,61,67,72,76,81,86,93,97,103,113,122,134,142,149,154,158,162,168,174,178,184,190,195,198])
timeline.set('RdUV9Ms5GM4',[52.8,57,61,67,70,73,76,79,82,86,92,96,100,105,108,113,116,119,122,126,128,132,135,141,145,150,154,158,162,167,170,173,176,179,182,187])
timeline.set('Hsuy_xzPyWQ',[23.5,29,34,44,50,53,64,69,74,80,108,113,118,128,133,141,146,151,156,162,167,172,178,184,193,195,206,211])
timeline.set('CY9NrL3Szvg',[1.9,9,16,25,29,36,44,51,58,65,72,81,85,92,100,107,114,121,128,137,146,153,174,181,188,196,202])
timeline.set('6J9ixwhDYSM',[30.5,39,46,54,62,70,74,82,89,98,106,129,137,141,149,156,165,172,181,187,196,204])
timeline.set('ULhVF6UeRtA',[9.3,15,21,26,32,50,59,66,88,98,108,118,128,135,138,143,148,153,167,172,177,187,194,197,202,207,212])
timeline.set('Ah6V8_bFIjU',[19.1,23,27,31,35,39,43,47,51,58,67,71,75,79,86,90,98,102,106,110,114,121,130,134,138,142,146,150,154,158,165,169,177,181,185,189,193,197,201,205,212,216])
timeline.set('l5Z1PBJLUss',[0.2,3,11,13,21,24,32,34,42,48,53,58,84,86,94,97,105,110,115,121,167,178,188,198])
timeline.set('r3WS1BOpgk4',[5.4,10,14,19,22,26,30,37,42,46,50,54,58,62,67,71,79,83,87,92,104,108,112,117,121,125,129,133,138,142,146,150,156,161,165,169,177,181,186,190])
timeline.set('kHW-UVXOcLU',[60,63,65,67,69,71,74,76,78,81,83,85,87,89,92,94,96,98,101,103,105,107,113,115,122,124,130,135,140,142,146,154,159,161,163,165,168,170,172,174,178,179,181,183,189,191,198,200,205,209,211,217,225,227,234,236,242,247,252,254,258,261])
timeline.set('mFbILexYSQg',[25.1,28,31,33,36,39,42,44,48,51,54,57,59,63,65,68,70,73,75,77,78,79,81,84,86,87,89,90,92,95,98,100,103,106,109,110,112,115,117,120,123,126,129,131,134,136,139,141,143,144,145,147,150,152,154,155,157,180,182,185,188,191,193,196,199,201])
timeline.set('Ukzv8TceZIM',[45.6,48,49,52,54,56,59,62,65,66,68,71,73,77,79,84,88,92,98,102,104,109,112,115,117,122,123,125,128,130,131,134,137,140,142,144,147,152,157,158,163,166,171,176,179,182,185,188,190,191,194,196,198,200,204,207,209,210,213,228,232,240,251])
timeline.set('JleoAppaxi0',[55.9,60,65,70,75,80,84,89,94,98,103,106,110,115,125,129,134,139,163,168,172,175,179,184,195,199,204,210,214,218,224,229,243,248,253,262,266,271,276])
timeline.set('O-1FpjPP6_c',[4.3,8,11,14,17,20,23,26,29,32,35,39,41,44,47,53,55,59,62,65,67,71,74,81,83,86,89,93,96,99,103,108,111,114,120,122,126,129,133,136,139,143,147,160,163,165,171,174,177,181,184,185,189,193,195])
timeline.set('AkugjXUj5sM',[9.0,14,18,23,28,33,37,42,45,50,54,59,82,87,91,96,100,104,109,113,118])
timeline.set('SmQhRHS9-YA',[4.7,12,18,25,33,40,47,53,61,68,75,82,89,97,103,109,114,132,139,145,155,160,167,174,180,188,195,202,209,216,224,230,236,241])
timeline.set('HP4kVAiQLEw',[15.3,23,30,35,57,64,79,86,93,100,106,128,134,149,157,164,171,176])
timeline.set('4x7BrWTUmZo',[13.9,26,37,49,61,73,87,99,134,146,161,172,183,195,207,213])
timeline.set('sqgxcCjD04s',[19.9,26,31,37,42,48,53,59,64,67,70,75,78,81,93,99,105,110,116,121,126,132,137,140,143,149,152,154,161,164,173,178,183,185,188,194,197,199])
timeline.set('E787kCVAeL8',[0.7,5,8,11,13,17,22,27,33,37,41,47,51,53,58,62,64,68,71,73,76,78,82,89,92,96,101,105,108,113,117,118,122,126,131,137,145,148,154,157,160,165,169,170,175,176,180,181,185])
timeline.set('86BST8NIpNM',[8.5,13,17,21,24,30,33,39,41,45,49,53,56,62,64,69,72,75,76,78,79,81,83,84,87,88,90,96,98,104,106,110,115,118,121,126,129,134,137,139,143,147,152,154,159,162,167,170,173,178,182,186])
timeline.set('PLDH-rcYd8c',[7.8,19,27,32,50,60,69,74,95,106,116,126,144,154,162,168,179,189,199,210,222,225,230,236,244,254,265,275,286,296])
timeline.set('0-q1KafFCLU',[2.2,6,8,13,15,18,22,24,27,30,32,34,37,40,42,47,52,57,59,69,78,80,82,85,90,92,95,99,102,104,106,109,111,114,117,120,124,129,134,136,139,142,148,152,158,162,167,172,174,184,194])
timeline.set('hiUPJaHjuUk',[11.0,16,25,31,37,43,48,56,59,63,68,71,74,77,81,84,87,89,92,95,101,104,112,115,119,124,127,131,133,138,146,151,155,161,164,168,173,176,180,182])
timeline.set('2sQznc9CQxg',[4.5,18,23,27,32,37,46,50,54,56,58,60,62,63,65,67,69,72,82,87,91,96,100,102,104,106,108,109,111,113,115,117,119,122,123,126,129,130,133,135])
timeline.set('TqIAndOnd74',[0.5,8,15,22,30,37,44,49,58,64,72,79,87,93,100,107,119,126,133,138,146,153,160,168,177,184,191,198,205,212,219,226,263,288,295,303])
timeline.set('7n9D8ZeOQv0',[3.1,6,7,11,19,22,23,27,35,37,42,45,47,51,53,55,57,59,61,63,67,69,71,75,77,79,81,87,89,91,95,103,105,107,110,118,120,125,129,130,134,136,138,140,142,144,146,150,155,161,164,166,171,174,178,180,182,184,186,190,192,194,196])
timeline.set('uAyZZLL3faY',[21.6,27,32,38,42,48,53,59,65,70,75,81,107,112,118,123,127,133,139,144,150,155,160,166,172,176,181,187])

export function referenceRows(id) {
  const starts=timeline.get(id)
  if(!starts)return []
  const rows=starts.map((n,i)=>({at:Math.round(n*1000),text:'演唱位置',index:i+1}))
  return [{at:0,text:'前奏',index:null},...rows,{at:rows.at(-1).at+3500,text:'尾奏',index:null}]
}
export const firstCue=id=>{
  const known=timeline.get(id)?.[0]??videoIndex.get(id)?.version.start
  return known!=null?Math.round(known*1000):null
}
export function initialShift(id,rows,anchor,sourceId){
  if(!rows.length)return 0
  if(anchor!=null)return anchor-rows[0].at
  // Prefer the more precise studio LRC on the original audio. Different
  // introductions on video versions need a separate reference point.
  const expected=firstCue(id)
  if(expected==null||videoIndex.get(id)?.version.kind==='audio')return 0
  if(sourceId && videoIndex.get(id)?.version.lyricsId===sourceId)return 0
  if(Math.abs(expected-rows[0].at)<1000)return 0
  return expected-rows[0].at
}
export function calibratedShift(firstMs,time){
  if(firstMs==null||!Number.isFinite(time)||time<0)return null
  return Math.round(time*1000)-firstMs
}

// Public LRCLIB record numbers and lengths checked in its search interface.
// These are look-up hints only. The fetched artist and title are revalidated.
const recordings={
  'unknown-planet':[38597524,225],'dear-my-crazy-soulmate':[38511289,158],
  'bye-summer':[24165773,219],'red-sneakers':[31667075,206],
  'never-ending-story':[22459717,224],'october-4th':[21951851,232],
  'last-scene':[31607447,243],beauty:[36930753,210],'square-dream':[21944097,201],
  shopper:[6634467,216],holssi:[8250569,191],shh:[6634481,227],
  'love-wins-all':[9706231,271],'i-stan-u':[6634475,193],
  drama:[2217326,128],'next-stop':[2217852,236],'winter-sleep':[2218340,262],
  you:[2218372,206],'love-letter':[2217678,238],'strawberry-moon':[11728476,206],
  lilac:[2118604,214],flu:[8221085,188],coin:[6702271,193],
  'hi-spring-bye':[2218472,324],celebrity:[7190619,196],troll:[2218228,190],
  'empty-cup':[2217343,140],'my-sea':[2217795,317],'ah-puh':[21492148,200],epilogue:[2700708,230]
}
for(const t of tracks){
  const [lyricsId,studioLength]=recordings[t.slug]||archivePins[t.slug]||[]
  Object.assign(t,{lyricsId,studioLength})
}
videoIndex.get(mvId).version.lyricsId=10846801
videoIndex.get(mvId).version.length=280
export function pinnedLyrics(id){
  const c=videoIndex.get(id)
  return c?.version.lyricsId??c?.track.lyricsId
}
