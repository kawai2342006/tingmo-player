import {access,local as localMode,shareURL} from './access.js?v=19'
import {active as comparing,standard as testStandard,report,setupCheck,comparisonURL} from './compare.js'
import {clamp,clock,videoFrom,activeAt,lastStart,encodeLrc,freshSong,demoId,guideId,mvId,lilac,timingPreview} from './core.js'
import {drawIcons,icon} from './icons.js?v=20'
import {Player,playbackStart} from './player.js?v=20'
import {albums,tracks,trackAlbums,physicalId,startAt,segmentId,videoIndex,catalogSong,timeline,referenceRows,firstCue,initialShift,calibratedShift,coverFor,youtube} from './catalog.js'
import {adjacent,shuffledOrder} from './sequence.js?v=20'
import {setScene,paintScene} from './scenes.js?v=24'
import {songKey,canPreferSaved,materialise,primeCache} from './offline.js?v=22'
import {paintFill,startFill,stopFill} from './karaoke.js'
import {concertId,concertLength,concertRecord,chapters,chapterAt,chapterProgress,concertSleeve,concertTitle,nudgePart} from './medley.js'
import {dress} from './albums.js'
drawIcons()
const $=id=>document.getElementById(id)
const on=(id,event,fn)=>$(id).addEventListener(event,fn)
const click=(id,fn)=>on(id,'click',fn)
function el(tag,cls,content) {
  const node=document.createElement(tag)
  if(cls)node.className=cls
  if(content!==undefined)node.textContent=content
  return node
}
function label(btn,text){btn.setAttribute('aria-label',text);btn.title=text}
function action(cls,ico,text,fn) {
  const btn=el('button',cls)
  btn.type='button'
  if(ico)btn.innerHTML='<i>'+icon(ico)+'</i>'
  if(text)btn.append(text)
  btn.onclick=fn
  return btn
}
let toastTimer
function toast(msg){
  clearTimeout(toastTimer)
  $('toast').textContent=msg
  $('toast').hidden=false
  toastTimer=setTimeout(()=>$('toast').hidden=true,3200)
}
function ask(title,body) {
  $('confirmTitle').textContent=title
  $('confirmBody').textContent=body
  const d=$('confirm')
  d.returnValue='no'
  d.showModal()
  return new Promise(resolve=>d.addEventListener('close',()=>resolve(d.returnValue==='yes'),{once:true}))
}
const scope=localMode?'tingmo.1.':'tingmo.16.'+location.pathname+'.public.'
function get(key,fallback) {
  try{return JSON.parse(localStorage.getItem(scope+key))??fallback}catch{return fallback}
}
function put(key,value) {
  try{localStorage.setItem(scope+key,JSON.stringify(value));return true}
  catch{toast('瀏覽器無法儲存，請匯出 LRC 備份。');return false}
}
const builtins=[demoId,mvId,guideId]
const library=get('songs',{})
const prefs=get('prefs',{scale:1})
let shuffleOrder
const known=id=>builtins.includes(id)||videoIndex.has(id)||id===concertId||(/^[\w-]{11}$/.test(id)&&Object.hasOwn(library,id))
const readSong=id=>Object.hasOwn(library,id)?library[id]:concertTitle(id,catalogSong(id)??freshSong(id))
let song,current=-2,nodes=[],markers=[],previewIndex=-1
let showOriginal=false,undoPoint=null
let selectedAlbum=albums[0],albumButtons=[],playingAlbum=null
let theater=false,featured=-1,returnToTop=false
const readySongs=primeCache(access.items)
const count=tracks.filter(t=>readySongs.has(t.slug)).length
$('readyCount').textContent='已預存 '+count+' / '+tracks.length
$('readyCount').hidden=!count
const useFill=()=>prefs.karaoke!==false
function displayText(i){return showOriginal&&song.auto?.original?.[i]?song.auto.original[i].text:song.rows[i]?.text}
function beginPainting(){
  const node=nodes[current]
  if(!node)return
  stopFill(node)
  if(useFill()){
    startFill(node,displayText(current))
    paintCurrent(lastMs)
  }
}
function paintCurrent(ms){
  if(current>=0&&useFill())paintFill(nodes[current],song.rows,current,ms-song.offset,player.duration*1000-song.offset)
}
function setPaintMode(){
  $('karaoke').setAttribute('aria-pressed',String(useFill()))
  $('list').classList.toggle('karaoke',useFill())
  label($('karaoke'),useFill()?'關閉唱 K 逐字填色':'開啟唱 K 逐字填色')
  if(song)beginPainting()
}
click('karaoke',()=>{
  prefs.karaoke=!useFill();put('prefs',prefs);setPaintMode()
  toast(useFill()?'已開啟逐字填色':'已改用整句亮起')
})
setPaintMode()
function presetSong(id){
  const saved=readSong(id)
  const entry=readySongs.get(songKey(id))
  if(!entry||!canPreferSaved(saved))return saved
  // A video cut can change independently of the shared studio record.
  // Rebuild from memory, retaining the listener's anchor and favourite.
  return materialise(saved,entry,entry.revision)??saved
}
const knownFirst=()=>liveTimings()?song.auto.original.find(r=>r.part===part.index)?.at:song.rows[0]?.at??firstCue(song.id)
const tipDefault='聽到第一句時按一下'
let scrubbing=false,playing=false,repeat=false,follow=true,browsing=false,scrollTimer,seekPreview=null,lastMs=0
const player=new Player({
  captions:()=>prefs.ccLanguage,
  standard:()=>comparing?testStandard:prefs.standardPlayer===true,
  test:report,
  recovery:updateRecovery,
  alert:toast,tick,ended(){
    if(repeat){jump(0);player.play()}
    else if(!inConcert()&&!comparing)changeTrack(1,true)
  }
})
function save(){
  song.updated=Date.now()
  library[song.id]=song
  return put('songs',library)
}
let currentPick=null,part=null,segmentProgress=-1,lights=-1,partButtons=[]
const inConcert=()=>song?.id===concertId
const liveTimings=()=>inConcert()&&part&&song.auto?.sourceId===concertRecord
const partShift=()=>liveTimings()?(song.partShifts?.[part.index]||0):song.offset
const partNo=ch=>String(ch.index+1).padStart(2,'0')
const concertLabel=ch=>partNo(ch)+' / 13'
function selectChapter(ms){
  if(!inConcert())return
  const next=chapterAt(ms)
  if(next!==part){
    if(part&&$('offsetDialog').open){
      $('offsetDialog').close()
      toast('已轉到下一首，請重新選擇微調時間。')
    }
    part=next
    undoPoint=null
    playingAlbum=concertSleeve(part,tracks,trackAlbums)
    renderAlbum(playingAlbum)
    renderSequence()
    updateTitle()
    refreshOffset()
    partButtons.forEach((b,i)=>b.setAttribute('aria-current',i===part.index?'true':'false'))
    $('cinemaParts').title='選曲 · '+concertLabel(part)+' · '+part.title
    currentPick.querySelector('span').textContent='選曲 · '+concertLabel(part)
    if(!player.errorCode)$('original').href=youtube(concertId)+'&t='+part.at/1000+'s'
    $('albumYear').textContent='IU   /   '+playingAlbum.year+'   ·   '+part.zh
    segmentProgress=-1
  }
  const progress=Math.floor(1000*chapterProgress(part,ms))
  if(segmentProgress!==progress){
    segmentProgress=progress
    currentPick.style.setProperty('--part',progress/10+'%')
  }
}
// Thin engraved curves drawn once. They sit beneath every interactive layer.
$('overtone').innerHTML=Array.from({length:29},(_,n)=>{
  const first=407+n*5,peak=886-n*13,trough=283+n*14
  return '<path d="M-40 '+first+'C330 '+peak+' 642 '+trough+' 942 '+(598+n*5)+'S1320 '+(328+n*16)+' 1460 '+(288+n*9)+'" opacity="'+(.23+.68*Math.sin(.11*n)).toFixed(2)+'"/>'
}).join('')
function lightStage(ms,duration){
  const phase=part?chapterProgress(part,ms):clamp(ms/(duration*1000||1),0,1)
  const position=Math.round(phase*1000)
  if(lights===position)return
  lights=position
  // All light positions are a function of playback time. Pausing, seeking or
  // changing speed needs no timers or independent clock for the colour sweep.
  const angle=phase*2*Math.PI
  const stage=$('silk').style
  stage.setProperty('--dx',(-10+phase*20).toFixed(2)+'%')
  stage.setProperty('--dy',(6*Math.sin(angle)).toFixed(2)+'%')
  stage.setProperty('--strength',(.54-.23*Math.cos(angle)).toFixed(3))
  stage.setProperty('--tilt',(-8+phase*16).toFixed(2)+'deg')
}
function showPassage(ms){
  const text=$('passage')
  const gap=theater&&liveTimings()&&current<0&&!browsing
  if(!gap){if(!text.hidden)text.hidden=true;return}
  const upcoming=song.rows[lastStart(song.rows,ms)+1]
  const title=upcoming?(upcoming.part===part.index?(song.rows[lastStart(song.rows,ms)]?.part===part.index?'間奏 · ':'前奏 · ')+part.title:'下一首 · '+chapters[upcoming.part].title):'演出結束 · 重新播放'
  if(text.textContent!==title){
    text.textContent=title
    label(text,upcoming?'跳至下一句歌詞':'從頭播放合輯')
  }
  text.hidden=false
}
click('passage',()=>{
  const next=song.rows[lastStart(song.rows,lastMs)+1]
  jump(next?.at??0)
  if(!next)player.play()
})
function goChapter(ch){
  if($('program').open)$('program').close()
  if(inConcert()&&player.ready){
    jump(ch.at)
  }else if(!load(concertId,{start:ch.at/1000}))return
  if(!theater)$('main').scrollIntoView({block:'start'})
}
function showProgram(){
  $('program').showModal()
  partButtons[part?.index??0].focus()
}
function prepareProgram(){
  $('concertCover').onerror=()=>{$('concertCover').hidden=true}
  $('concertCover').src=coverFor(concertId)
  partButtons=chapters.map(ch=>{
    const button=action('chapter','','',()=>goChapter(ch))
    const chip=el('span','chapterStamp',partNo(ch))
    const swatch=el('span')
    const album=concertSleeve(ch,tracks,trackAlbums)
    dress(chip,album);dress(swatch,album)
    $('miniSet').append(swatch)
    const name=el('span','chapterName')
    name.append(el('strong','',ch.title),el('small','',(ch.index===12?'安歌 · ':'')+ch.zh))
    button.append(chip,name,el('time','',clock(ch.at)))
    label(button,clock(ch.at)+' · '+ch.title+' · '+ch.zh)
    $('partList').append(button)
    return button
  })
  const marks=chapters.slice(1).map(c=>{
    const mid=c.at/concertLength*100
    return 'transparent '+(mid-.14)+'%,var(--bg) '+(mid-.14)+'% '+(mid+.14)+'%,transparent '+(mid+.14)+'%'
  })
  $('seek').style.setProperty('--divisions','linear-gradient(90deg,'+marks.join(',')+')')
}
click('setlist',showProgram)
click('concertStart',()=>goChapter(chapters[0]))
click('cinemaParts',showProgram)


function renderAlbum(album){
  const t=dress(document.body,album)
  const track=videoIndex.get(song.id)?.track
  const slug=part?.slug??track?.slug
  setScene(album,slug,t)
  const position=album?.tracks?.indexOf(track)??-1
  $('albumScene').hidden=!album
  $('playingAlbum').textContent=album?.name??''
  $('albumYear').textContent=album?'IU   /   '+album.year+(position<0?'':'     ·     '+String(position+1).padStart(2,'0')+' / '+String(album.tracks.length).padStart(2,'0')):''
  const art=$('nowCover')
  const cover=album?coverFor(album.cover):song.id===demoId?'sea.webp':''
  if(art.dataset.cover!==cover){
    art.dataset.cover=cover
    art.hidden=!cover
    art.onerror=()=>{art.hidden=true}
    if(cover)art.src=cover
  }
  $('recordArt').hidden=!cover
  if($('floaters').dataset.scene===t.scene)return
  $('floaters').dataset.scene=t.scene
  const bits=Array.from({length:18},(_,i)=>{
    const item=el('span')
    for(const [name,v] of Object.entries({
      x:((i*31+3)%99)+'%',y:((i*43+18)%96)+'%',
      size:(5+i*11%10)+'px',delay:-(i*19%23)+'s',
      cycle:(14+i*7%13)+'s',angle:(i*37%180)+'deg',
      drift:(i%2?-1:1)*(12+i*5%34)+'px'
    }))item.style.setProperty('--'+name,v)
    return item
  })
  $('floaters').replaceChildren(...bits)
}
function updateTitle(){
  const now=part?.title??song.title
  $('songTitle').textContent=now
  $('songTitle').title=now
  $('sleeveTitle').textContent=now
  $('sleeveTitle').style.setProperty('--letters',now.length)
  label($('poster'),'播放 '+now)
  const c=videoIndex.get(song.id)
  $('artist').textContent=song.id===demoId?'I2U · 516Hz · 原創純音樂':c?'IU · '+(playingAlbum??c.album).name+' · '+c.version.label:song.artist||'YouTube'
  $('demoTag').hidden=song.id!==demoId
  if(part)$('artist').textContent='IU · Killing Voice · '+concertLabel(part)
  document.title=now+(part?' · Killing Voice':'')+' · I2U · 516Hz'
  $('favorite').setAttribute('aria-pressed',!!song.favorite)
  label($('favorite'),song.favorite?'取消收藏':'加入收藏')
}
function load(id,{start=null,remember=true,album=null,autoplay=false}={}){
  if(!known(id))return false
  for(const name of ['offsetDialog','sharePanel']){
    if($(name).open)$(name).close()
  }
  const previousTrack=videoIndex.get(song?.id)?.track
  const previousAlbum=playingAlbum
  song=presetSong(id)
  part=null
  lights=-1
  document.body.classList.toggle('medley',inConcert())
  $('cinemaParts').hidden=!inConcert()
  $('passage').hidden=true
  partButtons.forEach(b=>b.removeAttribute('aria-current'))
  if(inConcert()&&!song.keepManual&&(!song.rows.length||song.auto))song=concertTitle(id,song)
  showOriginal=false
  undoPoint=null
  const record=videoIndex.get(id)
  const edition=album??selectedAlbum
  playingAlbum=record?(edition.tracks.includes(record.track)?edition:record.album):null
  if(prefs.shuffle&&playingAlbum&&!autoplay&&(previousAlbum!==playingAlbum||previousTrack!==record.track)){
    shuffleOrder=shuffledOrder(playingAlbum,id)
  }
  // Continue the queue without interrupting an album search or preview.
  const browsingAlbums=autoplay&&!theater&&($('trackQuery').value||$('albums').getBoundingClientRect().top<innerHeight/2)
  if(!browsingAlbums){
    if(inConcert()&&period!==0)period=1
    if(playingAlbum)selectedAlbum=playingAlbum
    if(record&&period!==0)period=rangeOf(selectedAlbum)
    $('trackQuery').value=''
  }
  if(!inConcert())renderAlbum(playingAlbum)
  renderTracks()
  renderVersions()
  renderSequence()
  syncLanguage()
  seekPreview=null
  scrubbing=false
  lastMs=0
  playing=null
  updateTitle()
  if(remember){
    put('last',id)
    put('lastAlbum',playingAlbum?.name??null)
    if(id!==demoId)save()
    if(comparing){location.assign(comparisonURL(physicalId(id)).href);return false}
    if(location.search||location.hash)window.history.replaceState(null,'',location.pathname+(browsingAlbums?location.hash:''))
  }
  const poster=!autoplay&&!comparing&&!inConcert()&&!!document.body.dataset.track
  player.load(physicalId(id),start??startAt(id),{autoplay,poster})
  stopBrowsing()
  renderLyrics()
  tick()
  return true
}
function setLayout(){
  document.body.classList.toggle('cinema',theater)
  $('theater').setAttribute('aria-pressed',String(theater))
  document.documentElement.style.setProperty('--scale',prefs.scale)
}
function setEffects(){
  const on=prefs.effects!==false
  document.body.classList.toggle('motion',on)
  paintScene(lastMs)
  $('effects').setAttribute('aria-pressed',String(on))
  label($('effects'),on?'關閉專輯播放特效':'開啟專輯播放特效')
}
click('effects',()=>{
  prefs.effects=prefs.effects===false
  put('prefs',prefs);setEffects()
  toast(matchMedia('(prefers-reduced-motion:reduce)').matches?'裝置已設定減少動態效果，背景會保持靜止':prefs.effects?'已開啟播放特效':'已關閉播放特效')
})
setEffects()
// Resize the same iframe in place. Fullscreen applies to the page, never
// moves the player in the DOM and leaves the captions in the same view.
const root=document.documentElement
const pageFull=()=>document.fullscreenElement===root
function showFullState(){
  const full=pageFull()
  label($('cinemaFull'),full?'離開全螢幕':'影片與歌詞全螢幕')
  $('cinemaFull').querySelector('i').innerHTML=icon(full?'unfull':'full')
}
$('cinemaFull').hidden=!(document.fullscreenEnabled&&root.requestFullscreen)
document.addEventListener('fullscreenchange',showFullState)
click('cinemaFull',async()=>{
  try{
    if(pageFull())await document.exitFullscreen()
    else await root.requestFullscreen()
  }catch{toast('目前無法進入全螢幕，可繼續用劇院模式觀看。')}
})
function setTheater(on){
  if(theater===on)return
  if(on)returnToTop=!window.scrollY
  theater=on
  if(!on&&pageFull())document.exitFullscreen().catch(()=>{})
  stopBrowsing()
  setLayout()
  tick()
  align(current,true)
  const control=$(on?(!$('passage').hidden?'passage':$('list').hidden?'cinemaExit':'list'):'theater')
  control.focus({preventScroll:true})
  if(on)window.scrollTo?.(0,0)
  else{
    const params=new URLSearchParams(location.search)
    if(params.has('theater')){
      params.delete('theater')
      window.history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash)
    }
    if(returnToTop)window.scrollTo?.(0,0)
    else $('main').scrollIntoView({block:'start'})
  }
}
click('theater',()=>setTheater(true))
click('cinemaExit',()=>setTheater(false))
click('cinemaLang',()=>$('langSwitch').click())
function resizeLyrics(increment){
  prefs.scale=clamp(Math.round((prefs.scale+increment)*10)/10,.8,1.7)
  put('prefs',prefs);setLayout();align(current,true)
}
click('smaller',()=>resizeLyrics(-.1))
click('larger',()=>resizeLyrics(.1))
click('help',()=>$('guide').showModal())
click('favorite',()=>{song.favorite=!song.favorite;save();updateTitle();toast(song.favorite?'已加入我的收藏':'已從收藏移除')})
$('localPlayback').hidden=false
$('standardPlayer').checked=comparing?testStandard:prefs.standardPlayer===true
$('standardPlayer').disabled=comparing
$('compareHelp').hidden=!localMode
$('accessHelp').hidden=localMode
if(access.error){
  $('accessWarning').textContent=access.error
  $('accessWarning').hidden=false
}
function recoveryVersion(){
  return videoIndex.get(song.id)?.track.versions.find(v=>physicalId(v.id)!==physicalId(song.id))
}
function updateRecovery(code){
  const blocked=[101,150,153].includes(code)
  const alternate=(blocked||code===100)&&recoveryVersion()
  $('compareHost').hidden=!localMode||!blocked||comparing
  $('tryStandard').hidden=comparing||!blocked||prefs.standardPlayer===true
  $('otherRecording').hidden=!alternate
  if(alternate)$('otherRecording').textContent='改播'+alternate.label
  if(!blocked)return
  const at=Math.floor(player.resume)
  $('original').href='https://www.youtube.com/watch?v='+physicalId(song.id)+(at?'&t='+at+'s':'')
  if(localMode&&!comparing){
    $('compareHost').href=comparisonURL(physicalId(song.id)).href
    if(code!==153)$('playMessage').textContent='YouTube 拒絕在 '+location.hostname+' 嵌入（'+code+'）。可比較兩個本機網址。'
  }
}
click('otherRecording',()=>{
  const other=recoveryVersion()
  if(other)openRecording(other.id,playingAlbum)
})
function reloadEmbed(){
  seekPreview=null
  scrubbing=false
  return player.load(physicalId(song.id),player.resume)
}
function changeEmbedMode(standard){
  if(comparing)return
  prefs.standardPlayer=standard
  $('standardPlayer').checked=standard
  put('prefs',prefs)
  if(song.id!==demoId&&!player.poster)reloadEmbed()
}
on('standardPlayer','change',()=>changeEmbedMode($('standardPlayer').checked))
click('tryStandard',async()=>{
  const id=song.id
  if(await ask('試用標準 YouTube 播放器？','之後會使用 youtube.com，可能使用 Cookie 和個人化功能。可在「使用說明」切回加強私隱模式。')&&song.id===id)changeEmbedMode(true)
})
click('retry',reloadEmbed)
click('repeat',()=>{repeat=!repeat;renderSequence();$('repeat').setAttribute('aria-pressed',repeat);toast(repeat?'已開啟單曲循環':'已關閉單曲循環')})
function setPlaying(state){
  if(playing===state)return
  playing=state
  const text=state?'暫停':'播放'
  label($('play'),text)
  label($('cover'),text+'示範曲')
  $('play').querySelector('i').innerHTML=icon(state?'pause':'play')
  document.body.classList.toggle('playing',state)
}
function togglePlay(){player.playing?player.pause():player.play()}
click('play',togglePlay)
click('cover',togglePlay)
click('poster',togglePlay)
function jump(ms){
  const target=clamp(ms,0,(player.duration||Infinity)*1000)
  if(!player.seek(target/1000))return
  seekPreview={target,until:performance.now()+750}
  stopBrowsing()
  tick()
  if(follow)align(current,true)
}
function byLine(direction) {
  const rows=song.rows.length?song.rows:markers
  if(!rows.length){jump(lastMs+direction*5000);return}
  const i=lastStart(rows,lastMs-song.offset)
  const target=direction>0 ? i+1 : (current===-1 && song.rows.length ? i : i-1)
  if(target>=rows.length){toast('已經是最後一句');return}
  jump(target<0?0:rows[target].at+song.offset)
}
function neighbor(direction,cross=true){
  return adjacent(playingAlbum,song.id,direction,cross,shuffleOrder)
}
function queueName(item){
  if(!item)return ''
  const {album,track:{title}}=item
  return album===playingAlbum||album.name===title?title:album.name+' · '+title
}
function renderSequence(){
  const available=!inConcert()&&videoIndex.has(song.id)
  const previous=available?neighbor(-1):null
  $('sequence').hidden=!available
  $('shuffle').hidden=!available
  $('shuffle').setAttribute('aria-pressed',String(!!prefs.shuffle))
  $('prev').disabled=inConcert()?!part?.index:!previous
  $('next').disabled=inConcert()?!chapters[part?.index+1]:!neighbor(1)
  if(!available)return
  $('previousTitle').textContent=$('previousTitle').title=queueName(previous)||'已是第一首'
  const cross=prefs.autoAlbum===true
  $('autoAlbum').setAttribute('aria-checked',String(cross))
  const next=neighbor(1,cross)
  const newAlbum=next&&next.album!==playingAlbum
  let label=next?'下一首':cross?'歌庫最後一首':'專輯最後一首'
  const title=queueName(next)
  if(newAlbum)label='下一張專輯'
  $('queueLabel').textContent=repeat?'單曲循環':label
  $('queueTitle').textContent=$('queueTitle').title=repeat?song.title:title
}
function changeTrack(direction,automatic=false){
  if(inConcert()){
    const chapter=chapters[part.index+direction]
    if(chapter)goChapter(chapter)
    return
  }
  const next=neighbor(direction,!automatic||prefs.autoAlbum===true)
  if(next)load(next.id,{album:next.album,autoplay:true})
}
click('shuffle',()=>{
  prefs.shuffle=!prefs.shuffle
  shuffleOrder=prefs.shuffle?shuffledOrder(playingAlbum,song.id):undefined
  put('prefs',prefs)
  renderSequence()
  toast(prefs.shuffle?'已開啟專輯隨機播放':'已恢復專輯曲序')
})
click('autoAlbum',()=>{
  prefs.autoAlbum=prefs.autoAlbum!==true
  put('prefs',prefs)
  renderSequence()
})
click('prev',()=>changeTrack(-1))
click('next',()=>changeTrack(1))
click('prevLine',()=>byLine(-1))
click('nextLine',()=>byLine(1))
click('back',()=>jump(lastMs-5000))
click('forward',()=>jump(lastMs+5000))
on('seek','input',()=>{
  scrubbing=true
  seekPreview=null
  stopBrowsing()
  tick()
})
on('seek','change',()=>{scrubbing=false;jump(+$('seek').value*1000)})
on('seek','pointercancel',()=>{scrubbing=false;tick()})
on('seek','blur',()=>{if(scrubbing){scrubbing=false;jump(+$('seek').value*1000)}})
function align(i,instant=false){
  if(i<0 && song?.rows.length)i=lastStart(song.rows,lastMs-song.offset)
  if((!follow&&!theater) || browsing || !nodes.length)return
  const list=$('list')
  const row=nodes[theater&&featured>=0 ? featured : Math.max(0,i)]
  if(!row)return
  const centre=theater ? .5 : .43
  const position=row.offsetHeight>list.clientHeight?row.offsetTop:row.offsetTop+row.offsetHeight*.5-list.clientHeight*centre
  const top=clamp(position,0,Math.max(0,list.scrollHeight-list.clientHeight))
  if(Math.abs(list.scrollTop-top)<1)return
  const smooth=!instant&&!theater&&!matchMedia('(prefers-reduced-motion:reduce)').matches
  list.scrollTo({top,behavior:smooth?'smooth':'instant'})
}
function stopBrowsing(){
  clearTimeout(scrollTimer);browsing=false
  $('returnLine').hidden=true
}
function browse(){
  if((!follow&&!theater) || (theater&&compactView.matches))return
  browsing=true
  $('returnLine').hidden=false
  clearTimeout(scrollTimer)
  scrollTimer=setTimeout(()=>{stopBrowsing();align(current)},4500)
}
on('list','wheel',browse)
on('list','touchmove',browse)
click('returnLine',()=>{stopBrowsing();align(current)})
click('follow',()=>{
  follow=!follow;$('follow').setAttribute('aria-checked',follow)
  stopBrowsing();if(follow)align(current)
})
function updateTimingPreview(ms){
  const k=Math.max(0,lastStart(markers,ms-song.offset))
  if(k===previewIndex || k<0)return
  previewIndex=k
  const start=clamp(k-1,0,markers.length-3)
  $('counter').textContent=k===0?'首句 '+clock(markers[1].at+song.offset):k>=markers.length-1?'已完成':k+' / '+(markers.length-2)+' 句'
  const items=markers.slice(start,start+3).map(row=>{
    const selected=row===markers[k]
    const at=row===markers[0]?0:row.at+song.offset
    const b=action('timeCue'+(selected?' selected':''),'','',()=>jump(at))
    if(selected)b.setAttribute('aria-current','true')
    b.append(el('time','',clock(at)),el('span','',row.text),el('small','',row.index?'第 '+row.index+' 句':''))
    return b
  })
  $('timeButtons').replaceChildren(...items)
}
const compactView=matchMedia('(min-aspect-ratio: 13/10) and (aspect-ratio < 19/10) and (height > 520px)')
function highlight(ms,hard){
  if(!song.rows.length){if(markers.length)updateTimingPreview(ms);return}
  const next=activeAt(song.rows,ms,song.offset)
  if(next===current){
    const upcoming=next<0?Math.min(lastStart(song.rows,ms-song.offset)+1,nodes.length-1):next
    if(featured===upcoming){paintCurrent(ms);if(hard)align(current,true);return}
  }
  const prev=nodes[current]
  if(prev){stopFill(prev);prev.classList.remove('current');prev.removeAttribute('aria-current')}
  const pivot=lastStart(song.rows,ms-song.offset)
  nodes[featured]?.classList.remove('featured')
  // A seek between two instrumental gaps can leave both active indices
  // at -1. Refresh the upcoming line even in that case.
  featured=next>=0?next:Math.min(pivot+1,nodes.length-1)
  nodes[featured]?.classList.add('featured')
  nodes.forEach((b,i)=>b.classList.toggle('past',i<pivot || (i===pivot && next===-1)))
  const row=nodes[next]
  if(row){row.classList.add('current');row.setAttribute('aria-current','true')}
  const old=current
  current=next
  beginPainting()
  align(pivot,hard || Math.abs(next-old)>1)
}
// Poll the real media position even when paused. A seek on YouTube's own progress
// bar may leave the player state unchanged. No wall-clock accumulation or timeout queue.
function tick(){
  if(!song)return
  const dur=player.duration
  let ms=Math.round(player.time*1000)
  if(seekPreview){
    if(performance.now()>=seekPreview.until || Math.abs(ms-seekPreview.target)<100)seekPreview=null
    else ms=seekPreview.target
  }
  if(scrubbing)ms=Math.round(+$('seek').value*1000)
  const hard=Math.abs(lastMs-ms)>680||scrubbing
  if(hard && browsing)stopBrowsing()
  lastMs=ms
  const seek=$('seek')
  if(!scrubbing){
    if(+seek.max!==(dur||1))seek.max=dur||1
    seek.disabled=!dur || !player.ready
    const value=ms/1000
    if(Math.abs(+seek.value-value)>.003)seek.value=value
  }
  const pos=dur?clamp(ms/10/dur,0,100):0
  const time=clock(ms),duration=dur?clock(dur*1000):'--:--'
  if(seek.style.getPropertyValue('--progress')!==pos+'%')seek.style.setProperty('--progress',pos+'%')
  if($('time').textContent!==time){$('time').textContent=time;seek.setAttribute('aria-valuetext',time)}
  if($('duration').textContent!==duration)$('duration').textContent=duration
  if($('speed').textContent!==player.rate+'×')$('speed').textContent=player.rate+'×'
  setPlaying(player.playing)
  if(inConcert())selectChapter(ms)
  lightStage(ms,dur)
  paintScene(ms,pos/100)
  highlight(ms,hard)
  showPassage(ms)
}
setInterval(()=>{if(!document.hidden)tick()},50)
// Smooth color updates between slower UI refreshes. Always read media time, so
// browser throttling, buffering, pause and backwards seeks do not add drift.
if(typeof requestAnimationFrame==='function'){
  const frame=()=>{
    if(playing&&!scrubbing&&!seekPreview&&!document.hidden&&current>=0&&useFill()){
      paintCurrent(Math.round(player.time*1000))
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){stopBrowsing();seekPreview=null;tick();align(current,true)}})
window.addEventListener('pageshow',()=>tick())
new ResizeObserver(()=>align(current,true)).observe($('list'))
function offsetLabel(ms){
  return (ms>0?'+':'')+(Number.isInteger(ms/100)?(ms/1000).toFixed(1):String(ms/1000))+' 秒'
}
function refreshOffset(){
  previewIndex=-1
  const first=knownFirst()
  $('undoAlign').hidden=!undoPoint
  $('alignFirst').disabled=first==null
  $('alignTip').textContent=first==null?
    (song.anchor!=null?'首句已記錄 '+clock(song.anchor,2):'暫無時間碼'):
    song.anchor!=null?'首句已對齊 '+clock(first+song.offset,2):tipDefault
  if(liveTimings())$('alignTip').textContent=partShift()?'本段已調整 '+offsetLabel(partShift()):'聽到本段第一句時按一下'
  label($('alignFirst'),liveTimings()?'把本段第一句移至目前位置':'把第一句移至目前位置')
  $('offsetNote').textContent=liveTimings()?'只會調整《'+part.title+'》這一段。':'只會調整這個影片版本。'
  $('delta').textContent=offsetLabel(partShift())
  $('delta').classList.toggle('shifted',!!partShift())
  for(let i=0;i<nodes.length;i++){
    const cue=clock(song.rows[i].at+song.offset,1)
    nodes[i].querySelector('.cue').textContent=cue
    nodes[i].title='跳到 '+cue
  }
}
function changeOffset(ms,remember=true){
  if(liveTimings()){
    const delay=Math.round(ms)
    if(!nudgePart(song,part.index,delay)){
      toast('超出本段範圍，請在這首歌的第一句開始時校準。')
      return
    }
    save();refreshOffset();tick()
    return true
  }
  song.offset=clamp(Math.round(ms),-3600000,3600000)
  if(remember && knownFirst()!=null)song.anchor=knownFirst()+song.offset
  save();refreshOffset();tick()
}
click('alignFirst',()=>{
  if(!player.ready)return toast('請先啟動播放器，聽到第一句時再按。')
  const value=calibratedShift(knownFirst(),player.time)
  if(liveTimings()){
    const prev=partShift()
    if(changeOffset(value)){
      undoPoint={concert:true,offset:prev}
      refreshOffset();stopBrowsing();align(current,true)
      toast('已對齊《'+part.title+'》 · '+offsetLabel(value))
    }
    return
  }
  if(value==null)return
  if(Math.abs(value)>3600000)return toast('偏移超過一小時，請先檢查歌詞版本。')
  undoPoint={anchor:song.anchor,offset:song.offset,empty:!song.rows.length}
  stopBrowsing()
  changeOffset(value)
  align(current,true)
  toast('已對齊第一句 · 全曲偏移 '+offsetLabel(song.offset))
})
click('undoAlign',()=>{
  if(!undoPoint)return
  const prev=undoPoint
  undoPoint=null
  if(prev.concert){changeOffset(prev.offset);toast('已復原本段校準');return}
  song.anchor=prev.anchor
  const offset=prev.empty&&song.rows.length?initialShift(song.id,song.rows,song.anchor,song.auto?.sourceId):prev.offset
  changeOffset(offset,false)
  toast('已復原校準')
})
click('early',()=>changeOffset(partShift()-100))
click('late',()=>changeOffset(partShift()+100))
click('delta',()=>{$('seconds').value=partShift()/1000;$('offsetDialog').showModal();$('seconds').select()})
click('resetOffset',()=>{$('seconds').value='0';changeOffset(0);$('offsetDialog').close()})
on('offsetForm','submit',e=>{e.preventDefault();changeOffset(+$('seconds').value*1000);$('offsetDialog').close()})
function renderLyrics(){
  const empty=!song.rows.length
  const preset=timeline.get(song.id)
  markers=empty && preset?(lilac[song.id]?timingPreview(song.id):referenceRows(song.id)):[]
  previewIndex=-1
  $('sampleTime').hidden=!markers.length
  $('empty').classList.toggle('preset',!!markers.length)
  $('empty').querySelector('.emptySymbol').hidden=!!markers.length
  $('emptyTitle').hidden=!!markers.length
  $('empty').hidden=!empty
  $('list').hidden=empty
  $('emptyTitle').textContent='暫無同步歌詞'
  $('emptyDesc').textContent=access.error?'歌庫暫時無法載入，請重新整理。':preset?'演唱時間預覽':'請選擇其他歌曲或版本。'
  $('prevLine').disabled=$('nextLine').disabled=empty&&!markers.length
  for(const k of ['early','late','delta'])$(k).disabled=knownFirst()==null
  $('follow').disabled=empty
  $('more').querySelector('[data-act=download]').disabled=empty
  nodes=song.rows.map((entry,i)=>{
    const b=action('verse','','',()=>jump(song.rows[i].at+song.offset))
    const bars=el('span','bars')
    bars.innerHTML='<b></b><b></b><b></b><b></b>'
    b.append(bars,el('span','word',entry.text),el('span','cue'))
    if(inConcert()&&entry.part!=null&&entry.part!==song.rows[i-1]?.part){
      const chapter=chapters[entry.part]
      b.dataset.song=partNo(chapter)+'  /  '+chapter.title
    }
    return b
  })
  $('list').replaceChildren(...nodes)
  featured=-1
  current=-2
  refreshOffset()
  highlight(lastMs,true)
}
function exportLyrics(){
  if(!song.rows.length)return
  const raw=encodeLrc(song.rows,song.offset)
  const blob=new Blob(['\ufeff'+raw+'\r\n'],{type:'text/plain;charset=utf-8'})
  const a=el('a')
  a.href=URL.createObjectURL(blob)
  a.download=song.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').slice(0,90)+'.lrc'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
for(const [id,control] of [['speedMenu','speed'],['more','moreButton']]){
  on(id,'toggle',e=>{
    if(e.newState!=='open')return
    const menu=$(id)
    if(id==='speedMenu'){
      const rates=player.rates
      menu.replaceChildren(...(rates.length?rates:[1]).map(n=>{
        const btn=action('','',n+'×',()=>{player.setRate(n);menu.hidePopover()})
        btn.setAttribute('aria-pressed',Math.abs(player.rate-n)<.01)
        return btn
      }))
    }
    const rect=$(control).getBoundingClientRect()
    menu.style.left=clamp(rect.right-menu.offsetWidth,10,window.innerWidth-menu.offsetWidth-10)+'px'
    menu.style.top=clamp(rect.bottom+menu.offsetHeight+12<innerHeight?rect.bottom+6:rect.top-menu.offsetHeight-6,10,innerHeight-menu.offsetHeight-10)+'px'
  })
}
on('more','click',e=>{
  if(e.target.closest('[data-act=download]')){
    $('more').hidePopover()
    exportLyrics()
  }
})
function showLibrary(view='all'){
  $('libraryTabs').querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.view===view))
  const ids=[...new Set([song.id,...builtins,...Object.keys(library).filter(known)])]
  const items=ids.map(id=>id===song.id?song:readSong(id)).filter(x=>view==='all'||x.favorite).sort((a,b)=>(b.updated||0)-(a.updated||0))
  const container=$('songs')
  container.replaceChildren()
  if(!items.length){container.append(el('p','','按歌曲旁邊的愛心，就可以在這裡快速找到它。'));return}
  for(const s of items){
    const row=el('div','song')
    const open=action('songPick','','',()=>{$('collection').close();openRecording(s.id)})
    open.setAttribute('aria-current',s.id===song.id)
    const left=el(s.id===demoId?'img':'div','songIcon')
    if(s.id===demoId){left.src='sea.webp';left.alt=''}
    else left.innerHTML='<i>'+icon('music')+'</i>'
    const info=el('span')
    info.append(el('b','',s.title),el('small','',[
      s.id===demoId?'I2U · 516Hz':s.title==='YouTube 影片'?s.id:s.artist,
      s.rows.length?s.rows.length+' 句':timeline.has(s.id)?timeline.get(s.id).length+' 個參考時間點':'尚未加入歌詞'
    ].filter(Boolean).join(' · ')))
    open.append(left,info)
    row.append(open)
    const fav=action('iconbtn','heart','',()=>{
      s.favorite=!s.favorite
      library[s.id]=s;put('songs',library)
      if(song.id===s.id){song=s;updateTitle()}
      showLibrary(view)
    })
    label(fav,(s.favorite?'取消收藏 ':'收藏 ')+s.title)
    fav.setAttribute('aria-pressed',!!s.favorite)
    row.append(fav)
    if(!builtins.includes(s.id)){
      const remove=action('iconbtn','trash','',async()=>{
        if(!await ask('從歌庫移除？','「'+s.title+'」的本機歌詞和時間設定也會移除。'))return
        delete library[s.id];put('songs',library)
        if(song.id===s.id)load(demoId)
        showLibrary(view)
      })
      label(remove,'移除 '+s.title);row.append(remove)
    }
    container.append(row)
  }
}
click('library',()=>{showLibrary();$('collection').showModal()})
on('libraryTabs','click',e=>{if(e.target.dataset.view)showLibrary(e.target.dataset.view)})
document.querySelectorAll('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close())
document.addEventListener('keydown',e=>{
  if(e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || document.querySelector('dialog[open]') || (document.body.showPopover && document.querySelector(':popover-open')))return
  if(e.code==='Escape'&&theater){e.preventDefault();setTheater(false);return}
  if(e.target.closest('input:not([type=range]),textarea,select,[contenteditable]'))return
  if(e.code==='KeyT'){if(!e.repeat)setTheater(!theater);e.preventDefault();return}
  if(e.target.closest('input'))return
  if(e.code==='Space' && e.target.closest('button') && e.target.matches(':focus-visible') && !e.target.matches('.verse,#play,#cover,#poster'))return
  const commands={Space:()=>{if(!e.repeat)togglePlay()},ArrowLeft:()=>jump(lastMs-5000),ArrowRight:()=>jump(lastMs+5000),ArrowUp:()=>byLine(-1),ArrowDown:()=>byLine(1)}
  if(commands[e.code]){e.preventDefault();commands[e.code]()}
})
// The song picker and per-recording controls share the same video IDs.
function external(version,title,compact=false){
  const a=el('a')
  a.href=youtube(version.id)
  a.target='_blank';a.rel='noopener'
  label(a,'在 YouTube 開啟 '+title+' · '+version.label+'（'+version.channel+'）')
  if(compact){
    a.innerHTML='<i><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="5" width="21" height="14" rx="4" fill="currentColor" stroke="none"/><path d="m10 8.5 6 3.5-6 3.5z" fill="#141b26" stroke="none"/></svg></i>'
  }else a.textContent='前往 YouTube'
  return a
}
function openRecording(id,album){
  if(id!==song.id){
    if(!load(id,{album}))return
  }else if(album&&album!==playingAlbum&&album.tracks.includes(videoIndex.get(id)?.track)){
    playingAlbum=album
    if(prefs.shuffle)shuffleOrder=shuffledOrder(album,id)
    renderAlbum(album)
    // A shared recording may cross the boundary between a custom sleeve
    // and a standard embed. Only switch the initial view before playback.
    const poster=!comparing&&!!document.body.dataset.track
    if(poster!==player.poster&&!player.started&&!player.playing){
      player.load(physicalId(id),player.resume,{poster})
    }
    renderSequence()
    put('last',id)
    put('lastAlbum',album.name)
    updateTitle()
    renderVersions()
    align(current,true)
  }
  window.scrollTo(0,0)
}
function versionButton(track,v,album){
  const btn=action('chooseVersion','',v.label,()=>openRecording(v.id,album))
  label(btn,'載入 '+track.title+' · '+v.label+'（'+v.channel+'）')
  btn.setAttribute('aria-pressed',String(v.id===song.id))
  return btn
}
function sharePreview(){
  const at=$('sharePosition').checked?Number($('sharePosition').value):startAt(song.id)
  $('shareAddress').value=shareURL(physicalId(song.id),at,theater).href
  $('shareDetails').textContent=songKey(song.id)?'朋友開啟連結即可看到預存歌詞。收藏和校準不會分享。':'連結只會開啟影片，不包括個人設定。'
}
function openShare(){
  $('shareTrack').textContent=part?.title??song.title
  $('sharePosition').value=String(player.resume)
  $('sharePosition').checked=inConcert()||segmentId(physicalId(song.id),0)!==song.id
  sharePreview()
  $('sharePanel').showModal()
}
on('sharePosition','change',sharePreview)
on('sharePanel','close',()=>{$('shareAddress').value=''})
click('copyAddress',async()=>{
  const input=$('shareAddress')
  try{
    await navigator.clipboard.writeText(input.value)
    $('sharePanel').close()
    toast('已複製分享連結')
  }catch{input.focus();input.select();toast('請複製已選取的連結')}
})
function renderVersions(){
  const group=$('versions')
  group.hidden=song.id===demoId
  group.replaceChildren()
  if(group.hidden)return
  const record=videoIndex.get(song.id)
  if(inConcert()){
    const pick=action('chooseVersion concertPick','lyrics','',showProgram)
    pick.setAttribute('aria-haspopup','dialog')
    const caption=el('span','','選曲')
    pick.id='currentPart'
    pick.append(caption)
    currentPick=pick
    group.append(pick,el('span','channel','Dingo Music'))
  }
  if(record){
    const versions=record.track.versions
    if(versions.length>1)group.append(...versions.map(v=>versionButton(record.track,v,playingAlbum)))
  }
  if(record)group.append(el('span','channel',record.version.channel))
  if(!localMode&&(record||inConcert()))group.append(action('shareTrack','','分享歌曲',openShare))
  else if(localMode&&!comparing){
    const check=el('a','shareTrack','播放對照')
    check.href=comparisonURL(physicalId(song.id)).href
    check.target='_blank';check.rel='noopener'
    group.append(check)
  }
  group.append(external(record?.version??{id:song.id,channel:'YouTube',label:'影片'},song.title))
}
let period=1
const rangeOf=a=>a.year>=2021?1:a.year>=2014?2:a.year>=2011?3:4
const ranges=['全部','2026 – 2021','2020 – 2014','2013 – 2011','2010 – 2008']
const filters=ranges.map((text,i)=>{
  const button=action('period','',text,()=>{
    period=i
    if(i&&rangeOf(selectedAlbum)!==i)selectedAlbum=albums.find(a=>rangeOf(a)===i)
    $('trackQuery').value=''
    renderTracks()
  })
  $('eras').append(button)
  return button
})
function makeCovers(){
  albumButtons=albums.map((album,i)=>{
    const btn=action('album','','',()=>{
      selectedAlbum=album
      $('trackQuery').value=''
      renderTracks()
      if(innerWidth<901||!period||period===3)$('albumName').scrollIntoView({block:'start',behavior:'instant'})
    })
    const art=el('span','art')
    dress(btn,album)
    const img=el('img')
    img.alt='';img.loading='lazy';img.decoding='async'
    img.onerror=()=>{
      if(img.src.endsWith('/mqdefault.jpg'))img.src=img.src.replace('mqdefault','hqdefault')
      else img.hidden=true
    }
    img.src=coverFor(album.cover)
    art.append(img)
    btn.append(art,el('b','',album.name),el('span','coverMeta',album.year+' · '+album.tracks.length+' 首'))
    label(btn,'選擇 '+album.year+' 年《'+album.name+'》')
    return btn
  })
  $('covers').replaceChildren(...albumButtons)
}
const simplify=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
function renderTracks(){
  const q=simplify($('trackQuery').value)
  const pick=selectedAlbum
  const matchConcert=q?['IU','Killing Voice','IU Killing Voice','Dingo Music','合輯','現場','2021','安歌','내 손을 잡아',...chapters.flatMap(c=>[c.title,c.zh,tracks.find(t=>t.slug===c.slug)?.ko||''])].some(s=>simplify(s).includes(q)):!period||period===1
  $('concert').hidden=!matchConcert
  $('concertStart').setAttribute('aria-pressed',String(inConcert()))
  dress($('albums'),q?playingAlbum:pick)
  $('albumFeature').classList.toggle('resultsOnly',!!q)
  const items=q?tracks.filter(t=>{
    const releases=trackAlbums.get(t).flatMap(a=>[a.name,a.year,...(a.aliases??[])])
    return [t.title,t.ko,...releases,...t.aliases].some(n=>simplify(String(n)).includes(q))
  }):pick.tracks
  filters.forEach((b,i)=>b.setAttribute('aria-pressed',String((q?0:period)===i)))
  albumButtons.forEach((b,i)=>{
    b.hidden=!!q||!!period&&rangeOf(albums[i])!==period
    b.setAttribute('aria-pressed',String(!q&&albums[i]===pick))
  })
  $('albumName').textContent=q?'搜尋結果':pick.name
  $('count').textContent=(q?'':pick.year+' · ')+items.length+' 首'+(q&&matchConcert?' · 1 套合輯':'')
  $('albumFeature').hidden=!!q&&matchConcert&&!items.length
  const notes=new Map([
    [albums[2],'《Square Dream》另收錄唱片公司發行的正式音源。'],
    [albums[3],'《Shh..》補上官方 MV 與音源，《I stan U》補上正式音源。'],
    [albums[4],'《Next Stop》選用正式發行音源。《Winter Sleep》可選音源或現場版。'],
    [albums[17],'《Truth》使用參考站的非官方影片。其餘歌曲提供唱片公司音源。'],
    [albums[21],'《Uaena Song》使用參考站的非官方影片及 18 個演唱時間。'],
    [albums[22],'《Every End of the Day》的長版 MV 會由歌曲開始前約 7 秒播起。'],
    [albums[24],'此合輯與原專輯共用相同錄音的歌詞及校準設定。']
  ])
  $('albumNote').textContent=!q?notes.get(pick)||'':''
  $('albumNote').hidden=!$('albumNote').textContent
  const container=$('trackList')
  container.replaceChildren()
  if(!items.length){container.append(el('p','catalogNote','找不到相符的曲目。可以試試英文、韓文歌名或年份。'));return}
  for(const track of items){
    const selected=track.versions.some(v=>v.id===song.id)
    const row=el('div','trackRow'+(selected?' playingSong':''))
    const main=track.versions[0]
    const c=videoIndex.get(main.id)
    const left=action('trackName','','',()=>openRecording(main.id,q?c.album:pick))
    const name=el('span')
    name.append(el('b','',track.title))
    const sub=[track.ko,q?trackAlbums.get(track).map(a=>a.name).join(' / '):''].filter(Boolean).join(' · ')
    const entry=readySongs.get(track.slug)
    if(entry){
      const badge=el('span','savedBadge','已預存')
      if(entry.edition==='context-v1')badge.title=track.lang==='en'?'保留英文原句':'已按全曲語境重譯繁體中文，保留英文原句'
      name.append(badge)
    }
    if(sub)name.append(el('small','',sub))
    left.append(el('span','order',String(q?c.number:pick.tracks.indexOf(track)+1).padStart(2,'0')),name)
    label(left,'載入 '+track.title+' · '+main.label)
    const right=el('div','renditions')
    for(const v of track.versions){
      const pair=el('span','edition')
      pair.append(versionButton(track,v,q?c.album:pick),external(v,track.title,true))
      right.append(pair)
    }
    row.append(left,right)
    container.append(row)
  }
}
on('trackQuery','input',renderTracks)
makeCovers()
prepareProgram()

function syncLanguage(){
  const hide=!song.auto?.original?.length||!song.auto.done||song.auto.onlyEnglish
  $('langSwitch').hidden=$('cinemaLang').hidden=!!hide
  $('langSwitch').textContent=$('cinemaLang').textContent=showOriginal?'繁中':'原文'
}
click('langSwitch',()=>{
  showOriginal=!showOriginal
  stopFill(nodes[current])
  nodes.forEach((node,i)=>{node.querySelector('.word').textContent=displayText(i)})
  beginPainting()
  align(current,true)
  syncLanguage()
})
$('ccLanguage').value=prefs.ccLanguage||'zh-Hant'
on('ccLanguage','change',()=>{
  prefs.ccLanguage=$('ccLanguage').value
  put('prefs',prefs)
  $('ccInfo').textContent='已儲存，下次載入影片時生效。現在播放的影片可直接按 YouTube 的 CC 或設定。'
})
setLayout()
const params=new URLSearchParams(location.search)
const requested=videoFrom(params.get('v')||'')
const target=requested&&known(requested.id)?requested:null
if(target)target.start=playbackStart(params,target,target.id===concertId?concertLength/1000-1:604800)
const firstSong=mvId
setupCheck(target?.id??firstSong)
const last=get('last',firstSong)
const rememberedAlbum=get('lastAlbum','')
const lastAlbum=target?null:albums.find(a=>a.name===rememberedAlbum||a.aliases?.includes(rememberedAlbum))
const initialId=target?segmentId(target.id,target.start):(known(last)&&!comparing?last:firstSong)
load(initialId,{start:target?.start||null,remember:false,album:lastAlbum})
if(params.get('theater')==='1'&&location.hash!=='#albums')setTheater(true)
const requestedAlbum=albums.find(a=>a.year===Number(params.get('year')))
if(!target&&requestedAlbum){
  selectedAlbum=requestedAlbum
  period=rangeOf(requestedAlbum)
  renderTracks()
}
if(location.hash==='#albums')$('albums').scrollIntoView({block:'start'})
