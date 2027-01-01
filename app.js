import {access,local as localMode,shareURL} from './access.js?v=17'
import {active as comparing,standard as testStandard,report,setupCheck,comparisonURL} from './compare.js'
import {clamp,clock,toMs,videoFrom,activeAt,lastStart,parseLyrics,encodeLrc,encodeCaptions,validMark,replaceLines,freshSong,demoId,guideId,mvId,lilac,timingPreview} from './core.js'
import {drawIcons,icon} from './icons.js'
import {Player,playbackStart} from './player.js'
import {albums,tracks,trackAlbums,physicalId,startAt,segmentId,videoIndex,catalogSong,timeline,referenceRows,firstCue,initialShift,calibratedShift,coverFor,youtube,pinnedLyrics} from './catalog.js'
import {identify,readVideo,getJson,findLyrics,translatePublic,onDevice} from './lookup.js'

import {songKey,canPreferSaved,readCached,materialise,primeCache} from './offline.js'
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
const scope=localMode?'tingmo.1.':'tingmo.16.'+location.pathname+'.'+access.mode+'.'
// A shared session must not persist decrypted lyrics on the device.
const sessionOnly=key=>key==='songs'&&access.mode==='shared'
function get(key,fallback) {
  if(sessionOnly(key))return fallback
  try{return JSON.parse(localStorage.getItem(scope+key))??fallback}catch{return fallback}
}
function put(key,value) {
  if(sessionOnly(key))return true
  try{localStorage.setItem(scope+key,JSON.stringify(value));return true}
  catch{toast('瀏覽器無法儲存，請匯出 LRC 備份。');return false}
}
const builtins=[demoId,mvId,guideId]
const library=get('songs',{})
const prefs=get('prefs',{scale:1,stacked:false,autoSearch:access.mode!=='public'})
const known=id=>builtins.includes(id)||videoIndex.has(id)||/^[\w-]{11}$/.test(id||'')
const readSong=id=>Object.hasOwn(library,id)?library[id]:concertTitle(id,catalogSong(id)??freshSong(id))
let song,current=-2,nodes=[],draft=null,markIndex=0,history=[],editing,activeTab,searchToken=0,editorRows=[],incomingName='',pairRows=[],newPair=false,editorOrigin='',draftOriginalMode=false
let markers=[],previewIndex=-1
let job=null,showOriginal=false,undoPoint=null,videoTitle='',awaitingTitle=false
let selectedAlbum=albums[0],albumButtons=[],playingAlbum=null
let theater=false,featured=-1,returnToTop=false
let readySongs=new Map(),loadingIndex=null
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
  if(!draft&&current>=0&&useFill())paintFill(nodes[current],song.rows,current,ms-song.offset,player.duration*1000-song.offset)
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
async function libraryIndex(){
  if(!loadingIndex){
    loadingIndex=(async()=>{
      if(!document.querySelector('meta[name=tingmo]'))return
      try{
        const entries=primeCache(access.items||[])
        if(!Array.isArray(entries))return
        readySongs=new Map(entries.filter(t=>t.state==='ready'&&t.total===t.done).map(t=>[t.slug,t]))
        const count=tracks.filter(t=>readySongs.has(t.slug)).length
        $('readyCount').textContent='已預存 '+count+' / '+tracks.length
        $('readyCount').hidden=!count
        if(song)renderTracks()
      }catch{}
    })()
  }
  return loadingIndex
}
async function preferCached(){
  const controller=new AbortController()
  const {signal}=controller
  const initial=song
  job=controller
  const key=songKey(initial.id)
  let expired=false
  const timeout=setTimeout(()=>{expired=true;controller.abort()},18000)
  if(!initial.rows.length)setLookup('正在讀取已儲存歌詞…','',true)
  refreshOffset()
  try{
    await libraryIndex()
    signal.throwIfAborted()
    const entry=readySongs.get(key)
    if(entry && initial.auto?.saved&&initial.auto.languageMode===5&&initial.auto.revision===entry.revision){showSaved();return}
    if(entry){
      const recording=await readCached(key,entry.revision,signal)
      signal.throwIfAborted()
      if(song!==initial||draft||$('editor').open)return
      const updated=materialise(song,recording,entry.revision)
      if(updated){
        song=updated
        showOriginal=false
        save();renderLyrics();showSaved();tick()
        return
      }
    }
  }catch{}
  finally{
    clearTimeout(timeout)
    if(job===controller){job=null;refreshOffset()}
  }
  if((signal.aborted&&!expired)||song!==initial||draft||$('editor').open||job)return
  if(song.rows.length&&!song.auto?.interrupted)showSaved()
  else if(access.mode==='public'&&(inConcert()||prefs.autoSearch===false))setLookup('一般版 · 歌詞未開啟')
  else if(inConcert())setLookup('未能讀取現場合輯，請重新載入頁面或匯入歌詞。')
  else if(prefs.autoSearch!==false)autoLyrics()
  else setLookup('可搜尋中文歌詞或匯入你的版本。','自動搜尋')
}
const knownFirst=()=>liveTimings()?song.auto.original.find(r=>r.part===part.index)?.at:song.rows[0]?.at??firstCue(song.id)
const tipDefault='聽到第一句時按一下'
let scrubbing=false,playing=false,repeat=false,follow=true,browsing=false,scrollTimer,seekPreview=null,lastMs=0
const player=new Player({
  captions:()=>prefs.ccLanguage,
  standard:()=>comparing?testStandard:prefs.standardPlayer===true,
  test:report,
  recovery:updateRecovery,
  alert:toast,tick:()=>tick(),ended:()=>{if(repeat){jump(0);player.play()}},
  title:title=>{
    if(!title || /^(YouTube (video player|播放器)|YouTube)$/i.test(title))return
    videoTitle=title
    if(awaitingTitle && !draft && !$('editor').open && !song.rows.length){awaitingTitle=false;autoLyrics()}
    if(song.title!=='YouTube 影片')return
    song.title=title.replace(/ - YouTube$/,'').slice(0,160)
    updateTitle();save()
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
  const gap=theater&&!draft&&liveTimings()&&current<0&&!browsing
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
async function goChapter(ch){
  if($('program').open)$('program').close()
  if(inConcert()&&player.ready){
    if(!await leaveDraft())return
    jump(ch.at)
  }else if(!await load(concertId,ch.at/1000))return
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
  $('albumScene').hidden=!album
  $('playingAlbum').textContent=album?.name??''
  $('albumYear').textContent=album?'IU   /   '+album.year:''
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
  const c=videoIndex.get(song.id)
  $('artist').textContent=song.id===demoId?song.artist+' · 原創純音樂':c?'IU · '+(playingAlbum??c.album).name+' · '+c.version.label:song.artist||'YouTube'
  $('demoTag').hidden=song.id!==demoId
  if(part)$('artist').textContent='IU · Killing Voice · '+concertLabel(part)
  document.title=now+(part?' · Killing Voice':'')+' · 聽墨'
  $('favorite').setAttribute('aria-pressed',!!song.favorite)
  label($('favorite'),song.favorite?'取消收藏':'加入收藏')
}
async function leaveDraft(){
  if(!draft)return true
  if(!await ask('放棄這次打點？','目前的打點尚未儲存。原來的歌詞和時間軸會保留。'))return false
  finishMark(false)
  return true
}
async function load(id,start=null,remember=true,album=null){
  if(!known(id) || !await leaveDraft())return
  stopAuto()
  song=readSong(id)
  part=null
  lights=-1
  document.body.classList.toggle('medley',inConcert())
  $('cinemaParts').hidden=!inConcert()
  $('passage').hidden=true
  partButtons.forEach(b=>b.removeAttribute('aria-current'))
  if(inConcert()&&!song.keepManual&&(!song.rows.length||song.auto))song=concertTitle(id,song)
  showOriginal=false
  undoPoint=null
  videoTitle=''
  const record=videoIndex.get(id)
  const edition=album??selectedAlbum
  playingAlbum=record?(edition.tracks.includes(record.track)?edition:record.album):null
  if(inConcert()&&period!==0)period=1
  if(playingAlbum)selectedAlbum=playingAlbum
  if(!inConcert())renderAlbum(playingAlbum)
  if(record&&period!==0&&rangeOf(selectedAlbum)!==period)period=rangeOf(selectedAlbum)
  $('trackQuery').value=''
  renderTracks()
  renderVersions()
  $('lookup').hidden=true
  syncCinemaLanguage()
  seekPreview=null
  scrubbing=false
  lastMs=0
  playing=null
  $('url').value=''
  $('url').blur()
  updateTitle()
  if(remember){
    put('last',id)
    put('lastAlbum',playingAlbum?.name??null)
    if(id!==demoId)save()
    if(comparing){location.assign(comparisonURL(physicalId(id)).href);return false}
    if(location.search||location.hash)window.history.replaceState(null,'',location.pathname)
  }
  player.load(physicalId(id),start??startAt(id))
  stopBrowsing()
  renderLyrics()
  tick()
  if(id!==demoId){
    if(canPreferSaved(song)){
      if(song.rows.length)showSaved()
      preferCached()
    }else if(song.rows.length){
      if(song.auto?.interrupted && prefs.autoSearch!==false)autoLyrics()
      else showSaved()
    }
    else if(prefs.autoSearch!==false&&id!==guideId)autoLyrics()
    else setLookup('可搜尋中文歌詞或匯入你的版本。','自動搜尋')
  }
  return true
}
on('url','paste',async e=>{
  const item=videoFrom(e.clipboardData?.getData('text')||'')
  if(!item)return
  e.preventDefault()
  if(await load(segmentId(item.id,item.start),item.start||null))$('main').scrollIntoView({block:'start'})
})
on('urlForm','submit',async e=>{
  e.preventDefault()
  const item=videoFrom($('url').value)
  if(!item){toast('請貼上有效的 YouTube 影片連結或 11 位影片編號。');$('url').focus();return}
  await load(segmentId(item.id,item.start),item.start||null)
})
function setLayout(){
  $('main').classList.toggle('stacked',prefs.stacked&&!theater)
  document.body.classList.toggle('cinema',theater)
  $('theater').setAttribute('aria-pressed',String(theater))
  $('layout').querySelector('span').textContent=prefs.stacked?'左右排列':'上下排列'
  $('layout').querySelector('i').innerHTML=icon(prefs.stacked?'columns':'layout')
  document.documentElement.style.setProperty('--scale',prefs.scale)
}
click('layout',()=>{prefs.stacked=!prefs.stacked;put('prefs',prefs);setLayout();align(current,true);$('main').scrollIntoView({block:'start'})})
function setEffects(){
  const on=prefs.effects!==false
  document.body.classList.toggle('motion',on)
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
  if(draft){toast('請先完成或取消逐句打點。');return}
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
if(access.mode==='shared'){
  $('collection').querySelector('.fine').textContent='本次收藏、編輯及校準只保留到關閉或重新整理頁面。請先匯出想保存的歌詞。'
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
  if(song.id!==demoId)reloadEmbed()
}
on('standardPlayer','change',()=>changeEmbedMode($('standardPlayer').checked))
click('tryStandard',async()=>{
  const id=song.id
  if(await ask('試用標準 YouTube 播放器？','之後會使用 youtube.com，可能使用 Cookie 和個人化功能。可在「使用說明」切回加強私隱模式。')&&song.id===id)changeEmbedMode(true)
})
click('retry',reloadEmbed)
click('repeat',()=>{repeat=!repeat;$('repeat').setAttribute('aria-pressed',repeat);toast(repeat?'已開啟單曲循環':'已關閉單曲循環')})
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
function jump(ms){
  const target=clamp(ms,0,(player.duration||Infinity)*1000)
  if(!player.seek(target/1000))return
  seekPreview={target,until:performance.now()+750}
  stopBrowsing()
  tick()
  if(follow)align(current,true)
}
function byLine(direction) {
  if(draft){selectMark(clamp(markIndex+direction,0,draft.length-1));return}
  const rows=song.rows.length?song.rows:markers
  if(!rows.length){jump(lastMs+direction*5000);return}
  const i=lastStart(rows,lastMs-song.offset)
  const target=direction>0 ? i+1 : (current===-1 && song.rows.length ? i : i-1)
  if(target>=rows.length){toast('已經是最後一句');return}
  jump(target<0?0:rows[target].at+song.offset)
}
click('prev',()=>byLine(-1))
click('next',()=>byLine(1))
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
  if((!follow&&!theater) || browsing || draft || !nodes.length)return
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
  if((!follow&&!theater) || draft || (theater&&compactView.matches))return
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
  if(draft)return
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
  highlight(ms,hard)
  showPassage(ms)
}
setInterval(()=>{if(!document.hidden)tick()},50)
// Smooth color updates between slower UI refreshes. Always read media time, so
// browser throttling, buffering, pause and backwards seeks do not add drift.
if(typeof requestAnimationFrame==='function'){
  const frame=()=>{
    if(playing&&!scrubbing&&!seekPreview&&!document.hidden&&current>=0&&!draft&&useFill()){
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
  $('calibration').hidden=!!draft
  $('undoAlign').hidden=!undoPoint
  $('alignFirst').disabled=first==null&&(inConcert()||!job)
  $('alignTip').textContent=first==null?
    (song.anchor!=null?'首句已記錄 '+clock(song.anchor,2):job?tipDefault:'找到時間碼後即可校準'):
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
  if(draft)return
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
  if(value==null){
    if(!job)return
    undoPoint={anchor:song.anchor,offset:song.offset,empty:true}
    song.anchor=Math.round(player.time*1000)
    save();refreshOffset()
    return toast('已記錄第一句，找到同步歌詞後會自動套用。')
  }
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
  $('normalActions').hidden=false
  $('calibration').hidden=false
  $('lyricsTitle').textContent='同步歌詞'
  $('emptyTitle').textContent=preset?'套用中文譯詞':'同步中文歌詞'
  $('emptyDesc').textContent=access.mode==='public'?'有分享連結？按「開啟預存歌詞」即可載入整個歌庫。':preset?'這是演唱時間預覽。取得歌詞後會在這裡逐句顯示。':'可手動搜尋其他版本，或匯入 LRC、SRT、VTT 字幕檔。'
  $('import').innerHTML='<i>'+icon(preset?'translate':'upload')+'</i>'+(preset?'貼上譯詞':'匯入歌詞')
  $('edit').innerHTML='<i>'+icon('edit')+'</i>'+(empty?'編輯資料':'編輯歌詞')
  $('export').disabled=empty
  for(const k of ['early','late','delta'])$(k).disabled=knownFirst()==null
  $('follow').disabled=empty
  $('more').querySelector('[data-act=reset]').hidden=song.id!==demoId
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
  if(!song.rows.length || draft)return toast('請先儲存已標記時間的歌詞。')
  const raw=encodeLrc(song.rows,song.offset)
  const blob=new Blob(['\ufeff'+raw+'\r\n'],{type:'text/plain;charset=utf-8'})
  const a=el('a')
  a.href=URL.createObjectURL(blob)
  a.download=song.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').slice(0,90)+'.lrc'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
click('export',exportLyrics)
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
on('more','click',async e=>{
  const act=e.target.closest('[data-act]')?.dataset.act
  if(!act)return
  $('more').hidePopover()
  if(act==='tap')return song.rows.length?beginMark(song.rows,song.title,song.artist,true):openEditor('input')
  if(act==='file'){openEditor('input');$('file').click()}
  if(act==='text')openEditor('pair')
  if(act==='find')openEditor('find')
  if(act==='download')exportLyrics()
  if(act==='reset' && await ask('還原示範曲？','這會將示範曲的歌詞和時間回復至預設值。')){
    library[demoId]={...freshSong(demoId),favorite:song.favorite}
    put('songs',library);load(demoId)
  }
})

/* Editing is isolated from playback until the user accepts a complete draft. */
const error=msg=>{$('editError').hidden=!msg;$('editError').textContent=msg||''}
function rawFor(rows) {
  if(rows.length && rows.every(r=>r.end!=null))return encodeCaptions(rows)
  return encodeLrc(rows)
}
function openEditor(tab='input'){
  if(draft)return
  stopAuto(true)
  editing=song.id
  incomingName=''
  editorOrigin=rawFor(song.rows)
  $('raw').value=editorOrigin
  $('translation').value=''
  $('editTitle').value=song.title
  $('editArtist').value=song.artist
  $('query').value=videoIndex.has(song.id)?'IU '+videoIndex.get(song.id).track.title:song.title==='YouTube 影片'||song.id===demoId?'':song.title
  $('results').replaceChildren()
  $('pairPreview').hidden=true
  if(!$('editor').open)$('editor').showModal()
  updateInput()
  showTab(tab)
}
function updateInput() {
  error()
  const value=$('raw').value
  editorRows=[]
  if(!value.trim()) {
    $('parseHint').textContent='支援 LRC、SRT、VTT、TXT 及逐字稿'
    $('apply').textContent='儲存資料'
  }else try{
    const data=parseLyrics(value)
    const timed=data.format!=='純文字'
    if(timed)editorRows=data.rows
    $('parseHint').textContent=data.format+' · '+data.rows.length+' 句'+(timed?' · 已有時間碼':' · 邊聽邊標記時間')
    $('apply').textContent=timed?'儲存歌詞':'開始打點'
  }catch(err){$('parseHint').textContent=err.message;$('apply').textContent='檢查歌詞'}
}
function pairLines(){return $('translation').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)}
function updatePair(){
  const lines=pairLines()
  $('pairCount').textContent=lines.length+' 行譯詞 ／ '+pairRows.length+' 個時間點'
  $('pairPreview').hidden=true
  $('previewPair').textContent='預覽時間'
  $('previewPair').disabled=!pairRows.length||!lines.length
  error()
}
function showTab(tab){
  activeTab=tab;error()
  const isPair=tab==='pair'
  $('editInput').hidden=tab!=='input'
  $('editPair').hidden=!isPair
  $('editSearch').hidden=tab!=='find'
  $('editorFoot').hidden=tab==='find'
  $('editTabs').querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.tab===tab))
  if(tab==='input'){updateInput();$('raw').focus()}
  else if(isPair){
    const preset=timeline.get(song.id)
    const useSavedMap=song.pairMap?.length && ($('raw').value===editorOrigin||!editorRows.length)
    pairRows=useSavedMap?song.pairMap:editorRows.length?editorRows:song.rows.length?song.rows:preset?preset.map(n=>({text:'',at:Math.round(n*1000),end:null})):[]
    if(useSavedMap && !$('translation').value){
      const wordsByTime=new Map(song.rows.map(r=>[r.at,r.text]))
      const last=song.rows.at(-1)?.at
      $('translation').value=pairRows.filter(r=>r.at<=last).map(r=>wordsByTime.get(r.at)||'-').join('\n')
    }
    newPair=editorRows.length>0 && $('raw').value!==editorOrigin || !song.rows.length
    const isTemplate=!!preset && !editorRows.length&&!song.rows.length
    $('apply').textContent='套用譯詞'
    $('pairHint').textContent=pairRows.length?(isTemplate?'使用《'+song.title+'》'+videoIndex.get(song.id).version.label+'的參考時間。':'沿用現有歌詞的時間碼。')+'按原來順序貼上，可先試前幾行。缺句請以半形減號「-」佔一行。':'請先在「貼上或匯入」加入有時間的歌詞，或在「搜尋歌詞」選用一個同步版本。'
    $('useEditorText').hidden=!$('raw').value.trim()||!!editorRows.length
    updatePair()
    $('translation').focus()
  }else $('query').focus()
}
click('import',()=>openEditor(timeline.has(song.id)?'pair':'input'))
click('edit',()=>openEditor())
click('find',()=>openEditor('find'))
on('editTabs','click',e=>{if(e.target.dataset.tab)showTab(e.target.dataset.tab)})
click('clearText',()=>{$('raw').value='';incomingName='';updateInput();$('raw').focus()})
on('raw','input',updateInput)
on('translation','input',updatePair)
click('useEditorText',()=>{$('translation').value=$('raw').value;updatePair()})
click('previewPair',()=>{
  const preview=$('pairPreview')
  if(!preview.hidden){preview.hidden=true;$('previewPair').textContent='預覽時間';return}
  const lines=pairLines()
  preview.replaceChildren(...pairRows.slice(0,Math.min(lines.length+1,pairRows.length)).map((r,i)=>{
    const item=el('div','pairLine')
    item.append(el('time','',clock(r.at,2)),el('b','',lines[i]||'…'))
    if(r.text)item.append(el('span','',r.text))
    return item
  }))
  preview.hidden=false
  $('previewPair').textContent='收起預覽'
  $('pairPreview').scrollIntoView({block:'nearest'})
})
function clearAutomatic(){
  stopAuto()
  delete song.auto
  song.keepManual=true
  delete song.anchor
  undoPoint=null
  showOriginal=false
  $('lookup').hidden=true
}
function storeEdit(rows,title,artist,kind,offset=0){
  clearAutomatic()
  song={...song,rows,title,artist,kind,offset}
  const saved=save();updateTitle();stopBrowsing();renderLyrics();tick()
  if(saved)toast('已套用 '+rows.length+' 句歌詞')
}
click('apply',async()=>{
  if(editing!==song.id)return
  try{
    let title=$('editTitle').value.trim()||incomingName||song.title
    let artist=$('editArtist').value.trim()
    if(activeTab==='pair'){
      if($('translation').value.length>1500000)throw Error('譯詞太長，請使用 1.5 MB 以內的文字。')
      const text=pairLines()
      if(!pairRows.length)throw Error('目前未有時間碼。請先匯入同步歌詞或使用純文字逐句打點。')
      if(!text.length||text.every(s=>s==='-'))throw Error('請先輸入中文譯詞。')
      if(text.length>pairRows.length)throw Error('譯詞比時間點多 '+(text.length-pairRows.length)+' 行。請合併分行，或改用逐句打點。')
      const partial=text.length<pairRows.length
      if(partial && !await ask('只套用前 '+text.length+' 行？','時間軸有 '+pairRows.length+' 句。其餘時間不顯示歌詞。若中途有缺句，請先用「-」佔位，以免後續歌詞錯位。'))return
      const translated=replaceLines(pairRows.slice(0,text.length),text)
      let rows=[]
      translated.forEach((r,i)=>{
        if(r.text!=='-'){
          if(!r.end && pairRows[i+1] && (i===text.length-1 || text[i+1]==='-'))r.end=pairRows[i+1].at
          if(!r.end && Math.round(timeline.get(song.id)?.at(-1)*1000)===r.at && !pairRows[i+1])r.end=r.at+3500
          rows.push(r)
        }
      })
      const originalMap=pairRows.map(r=>({at:r.at,end:r.end,text:''}))
      const oldOffset=newPair&&editorRows.length?0:song.offset
      $('editor').close()
      song.pairMap=originalMap
      storeEdit(rows,title,artist,'paired',oldOffset)
      return
    }
    const raw=$('raw').value
    if(!raw.trim()){
      if(song.rows.length && !await ask('移除這首歌的歌詞？','此影片的原有歌詞及微調將一併清除。'))return
      delete song.pairMap
      $('editor').close()
      clearAutomatic()
      song={...song,rows:[],title,artist,offset:0,kind:'none'}
      save();renderLyrics();updateTitle();setLookup('可按歌名重新搜尋。','自動搜尋');toast('已儲存影片資料')
      return
    }
    const parsed=parseLyrics(raw)
    if(parsed.title && title===song.title)title=parsed.title.slice(0,160)
    if(parsed.artist && artist===song.artist)artist=parsed.artist.slice(0,100)
    $('editor').close()
    if(parsed.format==='純文字')return beginMark(parsed.rows,title,artist,false)
    const sameTimeline=parsed.rows.length===song.rows.length && parsed.rows.every((r,i)=>r.at===song.rows[i].at)
    if(!sameTimeline)delete song.pairMap
    storeEdit(parsed.rows,title,artist,parsed.format,sameTimeline?song.offset:0)
  }catch(e){error(e.message)}
})
click('pick',()=>$('file').click())
async function receiveFile(file){
  if(!file || draft)return
  if(!$('editor').open)openEditor()
  showTab('input')
  if(file.size>1500000 || !/\.(txt|lrc|vtt|srt)$/i.test(file.name)){error('請選擇 1.5 MB 以內的 LRC、SRT、VTT 或 TXT 文字檔。');return}
  const id=song.id
  try{
    const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
    if(id!==song.id || !$('editor').open)return
    $('raw').value=raw
    incomingName=file.name.replace(/\.[^.]+$/,'').slice(0,160)
    if($('editTitle').value==='YouTube 影片')$('editTitle').value=incomingName
    updateInput()
  }catch{error('無法辨識這個檔案。請另存為 UTF-8 或直接貼上文字。')}
}
on('file','change',()=>{receiveFile($('file').files[0]);$('file').value=''})
window.addEventListener('dragover',e=>{
  if(e.dataTransfer.types.includes('Files')){e.preventDefault();if(!draft)document.body.classList.add('dragging')}
})
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('dragging')})
window.addEventListener('drop',e=>{
  if(!e.dataTransfer.files.length)return
  e.preventDefault();document.body.classList.remove('dragging')
  if(!document.querySelector('dialog[open]:not(#editor)'))receiveFile(e.dataTransfer.files[0])
})
let searchAfter=get('cooldown',0),queue=Promise.resolve()
function searchAPI(query,signal){
  const task=queue.then(async()=>{
    signal.throwIfAborted()
    const pause=searchAfter-Date.now()
    if(pause>800)throw Error('LRCLIB 暫時繁忙，請稍後再試。')
    if(pause>0)await new Promise(r=>setTimeout(r,pause))
    signal.throwIfAborted()
    try{
      const endpoint=query.id?'get/'+query.id:'search?'+new URLSearchParams(query)
      const data=await getJson('https://lrclib.net/api/'+endpoint,signal,{'Lrclib-Client':'Tingmo v2.0 ('+location.origin+')'})
      if(query.id)return data?.id===query.id?[data]:[]
      if(!Array.isArray(data))throw Error('LRCLIB 暫時無法回應。')
      return data
    }catch(e){
      if(e.status===429||e.status===503){
        const delay=Number(e.retry)*1000 || (Date.parse(e.retry)-Date.now()) || 60000
        searchAfter=Date.now()+Math.max(1000,delay)*1.15
        put('cooldown',searchAfter)
        throw Error('LRCLIB 暫時繁忙，請稍後再試。')
      }
      throw e
    }finally{searchAfter=Math.max(searchAfter,Date.now()+400)}
  })
  queue=task.catch(()=>{})
  return task
}
on('searchForm','submit',async e=>{
  e.preventDefault()
  if($('runSearch').disabled)return
  const q=$('query').value.trim()
  if(!q){error('請先輸入歌名。');return}
  if(Date.now()<searchAfter){error('請在 '+Math.ceil((searchAfter-Date.now())/1000)+' 秒後再搜尋。');return}
  error()
  const token=++searchToken
  $('runSearch').disabled=true
  $('results').textContent='正在搜尋同步歌詞…'
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),12000)
  try{
    const matches=await searchAPI({q},controller.signal)
    if(token!==searchToken)return
    const results=matches.filter(t=>t.syncedLyrics?.trim()||t.plainLyrics?.trim()).sort((a,b)=>Number(!!b.syncedLyrics)-Number(!!a.syncedLyrics))
    $('results').replaceChildren()
    if(!results.length){$('results').textContent='找不到歌詞。請嘗試簡短歌名，或自行貼上歌詞。';return}
    for(const item of results){
      const b=action('result','','',()=>{
        $('raw').value=item.syncedLyrics||item.plainLyrics
        $('editTitle').value=(item.trackName||song.title).slice(0,160)
        $('editArtist').value=(item.artistName||'').slice(0,100)
        showTab('input')
      })
      const name=el('span','',item.trackName)
      name.append(el('small','',[item.artistName,item.albumName,clock(item.duration*1000)].filter(Boolean).join(' · ')))
      b.append(name,el('span','',item.syncedLyrics?'已同步':'純文字'))
      $('results').append(b)
    }
  }catch(err){
    if(token===searchToken){
      $('results').textContent=''
      error(err.message.startsWith('LRCLIB')?err.message:'未能連接 LRCLIB。可改用貼上歌詞或匯入字幕檔。')
    }
  }finally{
    clearTimeout(timer)
    searchAfter=Math.max(searchAfter,Date.now()+400)
    $('runSearch').disabled=false
  }
})
on('editor','close',()=>{searchToken++})

/* Line-by-line timing. Each mark can be reversed and edited before committing. */
let markMeta,markNodes=[],lineIndex=0
function beginMark(rows,title,artist,existing){
  if(theater)setTheater(false)
  $('theater').disabled=true
  stopAuto()
  $('lookup').hidden=$('calibration').hidden=true
  draft=rows.map(r=>({...r}))
  draftOriginalMode=existing
  markMeta={title,artist}
  history=[]
  stopBrowsing()
  $('normalActions').hidden=$('syncTools').hidden=$('list').hidden=$('empty').hidden=true
  $('tapActions').hidden=$('tapTools').hidden=$('draft').hidden=$('tapHint').hidden=false
  $('lyricsTitle').textContent='逐句打點'
  $('tapHint').textContent='先播放，聽到每句開頭便按空白鍵。點選句子可重標，點時間可輸入秒數。'
  $('export').disabled=true
  markNodes=draft.map((r,i)=>{
    const row=el('div','tapRow')
    const t=action('timing','','',()=>editTime(i))
    label(t,'更改第 '+(i+1)+' 句時間')
    const s=action('selectLine','',r.text,()=>selectMark(i))
    const preview=action('previewCue','play','',()=>{jump(draft[i].at+markOffset());player.play()})
    label(preview,'試聽第 '+(i+1)+' 句')
    row.append(t,s,preview)
    return row
  })
  $('draft').replaceChildren(...markNodes)
  selectMark(existing?Math.max(current,0):0)
  if(!existing){player.pause();if(player.ready)jump(0)}
  if(innerWidth<=900)$('tapTools').scrollIntoView({block:'nearest'})
}
const markOffset=()=>draftOriginalMode?song.offset:0
function selectMark(index) {
  markIndex=index
  $('undo').disabled=!history.length
  const complete=draft.every(r=>r.at!=null)
  const done=index>=draft.length
  $('stampText').textContent=done?'完成打點':'標記第 '+(index+1)+' / '+draft.length+' 句'
  $('saveTap').textContent='完成'
  if(done && complete)$('tapHint').textContent='所有句子已標記。可逐句試聽，或按「完成」儲存。'
  else if(!complete)$('tapHint').textContent='先播放，聽到每句開頭便按空白鍵。點選句子可重標，點時間可輸入秒數。'
  markNodes.forEach((node,i)=>{
    node.classList.toggle('selected',i===index)
    node.children[0].textContent=draft[i].at==null?'--:--.--':clock(draft[i].at,2)
    node.children[2].disabled=draft[i].at==null
  })
  const row=markNodes[Math.min(draft.length-1,index)]
  if(row)$('draft').scrollTop=row.offsetTop-$('draft').clientHeight*.38
}
function mark(i,ms,advance=true){
  if(!validMark(draft,i,ms))return '時間必須在前後兩句之間。請拖動影片或點選其他句子。'
  if(player.duration && ms+markOffset()>player.duration*1000+100)return '時間超出了影片長度。'
  history.push({i,old:{...draft[i]}})
  const row=draft[i]
  row.at=ms
  if(row.end!=null && row.end<=ms)row.end=null
  let next=advance?i+1:i
  if(next>=draft.length && draft.some(r=>r.at===null))next=draft.findIndex(r=>r.at===null)
  selectMark(next)
  return ''
}
function stamp(){
  if(!draft)return
  if(markIndex>=draft.length)return finishMark(true)
  if(!player.ready){toast('播放器尚未就緒，你可以點時間直接輸入。');return}
  const problem=mark(markIndex,Math.round(player.time*1000)-markOffset())
  if(problem)toast(problem)
}
click('stamp',stamp)
click('undo',()=>{
  if(!history.length)return
  const {i,old}=history.pop()
  draft[i]=old;selectMark(i)
})
function editTime(i){
  lineIndex=i
  $('lineWords').textContent=draft[i].text
  $('lineError').hidden=true
  $('lineTime').value=clock(draft[i].at??Math.max(0,Math.round(player.time*1000)-markOffset()),3)
  $('lineDialog').showModal();$('lineTime').select()
}
click('now',()=>$('lineTime').value=clock(Math.max(0,Math.round(player.time*1000)-markOffset()),3))
on('lineForm','submit',e=>{
  e.preventDefault()
  const ms=toMs($('lineTime').value)
  const problem=ms==null?'時間格式不正確，請輸入分:秒或秒數。':mark(lineIndex,ms,false)
  if(problem){$('lineError').hidden=false;$('lineError').textContent=problem;return}
  $('lineDialog').close()
})
function finishMark(accept){
  const rows=draft
  if(!rows)return
  const missing=rows.findIndex(r=>r.at==null)
  if(accept && missing!==-1){selectMark(missing);toast('第 '+(missing+1)+' 句還沒有時間，請先補上。');return}
  const offset=markOffset()
  draft=null
  $('theater').disabled=false
  markNodes=[];history=[]
  $('draft').replaceChildren()
  $('tapActions').hidden=$('tapTools').hidden=$('draft').hidden=$('tapHint').hidden=true
  $('syncTools').hidden=false
  if(accept){
    delete song.pairMap
    storeEdit(rows,markMeta.title,markMeta.artist,'tap',offset)
  }else {renderLyrics();showSaved()}
}
click('saveTap',()=>finishMark(true))
click('cancelTap',()=>leaveDraft())

function showLibrary(view='all'){
  $('libraryTabs').querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.view===view))
  const ids=[...new Set([...builtins,...Object.keys(library).filter(known)])]
  const items=ids.map(readSong).filter(x=>view==='all'||x.favorite).sort((a,b)=>(b.updated||0)-(a.updated||0))
  const container=$('songs')
  container.replaceChildren()
  if(!items.length&&q&&matchConcert)return
  if(!items.length){container.append(el('p','','按歌曲旁邊的愛心，就可以在這裡快速找到它。'));return}
  for(const s of items){
    const row=el('div','song')
    const open=action('songPick','','',()=>{$('collection').close();load(s.id)})
    open.setAttribute('aria-current',s.id===song.id)
    const left=el(s.id===demoId?'img':'div','songIcon')
    if(s.id===demoId){left.src='sea.webp';left.alt=''}
    else left.innerHTML='<i>'+icon('music')+'</i>'
    const info=el('span')
    info.append(el('b','',s.title),el('small','',[
      s.title==='YouTube 影片'?s.id:s.artist,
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
        if(song.id===s.id && !await leaveDraft())return
        delete library[s.id];put('songs',library)
        if(song.id===s.id)await load(demoId)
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
  if(e.code==='Space' && e.target.closest('button') && e.target.matches(':focus-visible') && !draft && e.target.closest('nav,footer,.lyricsHead,.under,.albums,.lookup,.calibration,.notice,.versions,.theaterButton,.cinemaTools,.albumScene'))return
  const commands={Space:()=>{if(!e.repeat)draft?stamp():togglePlay()},ArrowLeft:()=>jump(lastMs-5000),ArrowRight:()=>jump(lastMs+5000),ArrowUp:()=>byLine(-1),ArrowDown:()=>byLine(1)}
  if(commands[e.code]){e.preventDefault();commands[e.code]()}
})
window.addEventListener('beforeunload',e=>{if(draft&&history.length){e.preventDefault();e.returnValue=''}})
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
async function openRecording(id,album){
  if(id!==song.id){
    if(!await load(id,null,true,album))return
  }else if(album&&album!==playingAlbum&&album.tracks.includes(videoIndex.get(id)?.track)){
    playingAlbum=album
    renderAlbum(album)
    put('last',id)
    put('lastAlbum',album.name)
    updateTitle()
    renderVersions()
    align(current,true)
  }
  $('main').scrollIntoView({block:'start'})
}
function versionButton(track,v,album){
  const btn=action('chooseVersion','',v.label,()=>openRecording(v.id,album))
  label(btn,'載入 '+track.title+' · '+v.label+'（'+v.channel+'）')
  btn.setAttribute('aria-pressed',String(v.id===song.id))
  return btn
}
// Complete links are bearer access to the whole collection. Only read the
// fragment. Never follow a pasted URL, send the file, or persist its content.
function linkKey(text){
  for(const line of text.split(/\s+/)){
    if(!line.startsWith('https://'))continue
    try{
      const source=new URL(line)
      if(source.origin!==location.origin||source.pathname!==location.pathname)continue
      const key=new URLSearchParams(source.hash.slice(1)).get('k')
      if(/^[\w-]{43}$/.test(key))return key
    }catch{}
  }
  return null
}
function clearUnlock(){
  $('unlockLink').value=''
  $('linkFile').value=''
  $('linkError').hidden=true
}
click('openLyrics',()=>{clearUnlock();$('unlockPanel').showModal()})
on('unlockPanel','close',clearUnlock)
on('unlockLink','input',()=>{$('linkFile').value='';$('linkError').hidden=true})
on('linkFile','change',()=>{$('unlockLink').value='';$('linkError').hidden=true})
on('unlockForm','submit',async e=>{
  e.preventDefault()
  const file=$('linkFile').files?.[0]
  let token
  try{
    if(!file||file.size<=32768)token=linkKey(file?await file.text():$('unlockLink').value)
  }catch{}
  if(!$('unlockPanel').open)return
  if(!token){
    $('linkError').textContent='請使用這個網站的完整分享連結，或原本的連結文字檔。'
    $('linkError').hidden=false
    return
  }
  const dest=shareURL(physicalId(song.id),player.resume||startAt(song.id),theater)
  dest.hash='k='+token
  clearUnlock()
  $('unlockPanel').close()
  location.replace(dest.href)
})
function sharePreview(){
  const include=access.mode==='shared'&&$('shareWords').checked
  const at=$('sharePosition').checked?Number($('sharePosition').value):startAt(song.id)
  $('shareAddress').value=shareURL(physicalId(song.id),at,theater,include).href
  $('shareDetails').textContent=include?'任何取得此連結的人都可讀取、下載及轉發整個預存歌庫。個人修改不會分享。':'只分享這首歌及播放器。連結不包括預存歌詞或個人設定。'
}
function openShare(){
  $('shareTrack').textContent=part?.title??song.title
  $('shareWordsRow').hidden=access.mode!=='shared'
  $('shareWords').checked=false
  $('sharePosition').value=String(player.resume)
  $('sharePosition').checked=inConcert()||segmentId(physicalId(song.id),0)!==song.id
  sharePreview()
  $('sharePanel').showModal()
}
on('sharePosition','change',sharePreview)
on('shareWords','change',sharePreview)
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
  if(!localMode)group.append(action('shareTrack','','分享歌曲',openShare))
  else if(!comparing){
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
    return [t.title,t.ko,...trackAlbums.get(t).flatMap(a=>[a.name,a.year]),...t.aliases].some(n=>simplify(String(n)).includes(q))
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
    [albums[0],'沿用原站分組名稱。YouTube 的正式發行名稱為《Unknown Planet》。'],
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

function setLookup(text,action='',busy=false){
  $('lookup').hidden=!text||!!draft
  $('statusText').textContent=text
  $('openLyrics').hidden=access.mode!=='public'||busy||!songKey(song.id)||!!song.rows.length
  const link=$('recordLink')
  const referenceId=song.auto?.sourceId||pinnedLyrics(song.id)
  link.hidden=inConcert()||!referenceId||busy||!!draft
  if(!link.hidden){
    const fan=referenceId===-2012
    link.href=fan?'https://imchosun.blogspot.com/2013/01/lyric-iu-uaena-song.html':'https://lrclib.net/tracks/'+referenceId
    link.title=fan?'查看韓文分行來源':'查閱 LRCLIB 記錄'
  }
  $('lookup').classList.toggle('busy',busy)
  $('runAuto').hidden=!action
  $('runAuto').textContent=action
  $('langSwitch').hidden=!song.auto?.done||!!song.auto?.onlyEnglish
  $('langSwitch').textContent=showOriginal?'繁中＋英文':'原文'
  syncCinemaLanguage()
}
function syncCinemaLanguage(){
  $('cinemaLang').hidden=$('lookup').hidden||$('langSwitch').hidden
  $('cinemaLang').textContent=showOriginal?'繁中':'原文'
}
function showSaved(){
  const a=song.auto
  if(!a){
    if(song.rows.length||song.id===demoId)setLookup('')
    else setLookup('尚未搜尋中文歌詞。','自動搜尋')
    return
  }
  if(a.saved){
    if(inConcert())return setLookup((showOriginal?'原文':'繁中重譯 · 保留英文')+' · 已預存 · 現場估時')
    const rhythm=song.rows.some(r=>r.beats?.length)?'原唱節奏':'逐句計時'
    const label=a.onlyEnglish?'英文原句':showOriginal?'原文':a.edition==='context-v1'?'繁中重譯 · 保留英文':'繁中機譯 · 保留英文'
    return setLookup(label+' · 已預存 · '+rhythm+(a.alignment?' · '+a.alignment:''))
  }
  const note=a.paired?' · 參考時間':''
  const adjusted=a.shifted && song.anchor==null?' · 已預校首句':''
  if(a.noTranslation)return setLookup('英文原句 · 同步歌詞')
  if(a.zh)return setLookup('LRCLIB · 中文歌詞'+note+adjusted)
  if(a.complete)return setLookup('LRCLIB · '+(showOriginal?'原文':a.used.join('、')+' 機譯')+note+adjusted)
  const progress=a.done?'已翻譯 '+a.done+' / '+a.total+' 句':'保留同步原文'
  setLookup([a.problem||'LRCLIB',progress].join(' · '),'重試翻譯')
}
function stopAuto(report=false){
  awaitingTitle=false
  if(!job)return
  job.abort()
  job=null
  if(report){showSaved();refreshOffset()}
}
function updateWords(){
  const rows=showOriginal?song.auto.original:song.rows
  stopFill(nodes[current])
  nodes.forEach((node,i)=>{node.querySelector('.word').textContent=rows[i].text})
  beginPainting()
  align(current,true)
  $('langSwitch').hidden=!song.auto.done
  $('langSwitch').textContent=showOriginal?'繁中＋英文':'原文'
  syncCinemaLanguage()
}
click('langSwitch',()=>{
  showOriginal=!showOriginal
  updateWords()
  if(!job)showSaved()
})
async function getMeta(signal){
  if(videoIndex.has(song.id))return identify(song.id,'')
  if(song.artist&&song.artist!=='YouTube'&&song.title!=='YouTube 影片')return identify(song.id,song.title,song.artist)
  try{
    const info=await readVideo(song.id,signal)
    if(info)return info
  }catch{signal.throwIfAborted()}
  for(let i=0;i<15;i++){
    signal.throwIfAborted()
    const data=player.yt?.getVideoData?.()
    const title=data?.title||videoTitle||(song.title==='YouTube 影片'?'':song.title)
    if(title)return identify(song.id,title,data?.author||'')
    await new Promise(r=>setTimeout(r,200))
  }
  return null
}
async function autoLyrics(){
  if(inConcert()){if(canPreferSaved(song)&&!job)preferCached();return}
  if(draft||song.id===demoId||song.rows.length&&!song.auto)return
  stopAuto()
  const controller=new AbortController(),signal=controller.signal
  job=controller
  refreshOffset()
  try{
    if(!song.rows.length){
      setLookup('正在辨認歌名及歌手…','',true)
      const meta=await getMeta(signal)
      signal.throwIfAborted()
      if(!meta){
        awaitingTitle=true
        setLookup('暫時讀不到歌名。可先播放影片，或在「編輯資料」填寫歌名和歌手。','重試')
        return
      }
      song.title=meta.title
      song.artist=meta.artist||'YouTube'
      updateTitle();save()
      setLookup('正在 LRCLIB 尋找同步中文歌詞…','',true)
      const match=await findLyrics(meta,searchAPI,signal,()=>player.duration)
      signal.throwIfAborted()
      if(!match){
        setLookup('未找到相符的同步歌詞。可按「搜尋歌詞」選擇其他版本。','重試')
        return
      }
      delete song.keepManual
      song.kind='auto'
      song.rows=match.rows
      song.offset=initialShift(song.id,song.rows,song.anchor,match.sourceId)
      song.auto={zh:match.zh,sourceId:match.sourceId,paired:match.paired,shifted:!!song.offset,
        original:match.zh?null:match.rows,done:0,complete:match.zh,interrupted:!match.zh}
      save();renderLyrics();tick()
      if(match.zh){showSaved();return}
    }
    const a=song.auto
    if(!a?.original)return
    const online=prefs.cloudTranslate!==false
    setLookup(online?'正在翻譯 · 裝置或 MyMemory':'正在嘗試裝置翻譯…','',true)
    const result=await translatePublic(a.original,{signal,online,progress:p=>{
      if(signal.aborted)return
      if(p.done>=(a.done||0)){
        a.done=p.done;a.total=p.total;a.used=p.used
        song.rows=p.rows
        updateWords()
      }
      setLookup('正在翻譯 · '+(p.used.join('、')||'中文')+' '+p.done+' / '+p.total,'',true)
    }})
    signal.throwIfAborted()
    if(result.done>=a.done){
      a.done=result.done;a.total=result.total;a.used=result.used;song.rows=result.rows
    }
    a.interrupted=false
    a.noTranslation=!a.total
    a.complete=a.done===a.total
    a.problem=result.problem||(!online&&!a.complete?'線上翻譯已關閉':!a.done?'暫無合適譯文':'')
    updateWords();save();showSaved()
  }catch(err){
    if(signal.aborted)return
    if(song.auto){song.auto.problem='翻譯暫時中斷';save();showSaved()}
    else setLookup(err.message.startsWith('LRCLIB')?err.message:'未能連接歌詞庫，請稍後再試。','重試')
  }finally{
    if(job===controller){job=null;refreshOffset()}
  }
}
click('runAuto',autoLyrics)
$('ccLanguage').value=prefs.ccLanguage||'zh-Hant'
on('ccLanguage','change',()=>{
  prefs.ccLanguage=$('ccLanguage').value
  put('prefs',prefs)
  $('ccInfo').textContent='已儲存，下次載入影片時生效。現在播放的影片可直接按 YouTube 的 CC 或設定。'
})
for(const key of ['autoSearch','cloudTranslate']){
  $(key).checked=prefs[key]!==false
  on(key,'change',()=>{
    prefs[key]=$(key).checked
    put('prefs',prefs)
    if(!prefs[key]&&job)stopAuto(true)
    if(prefs[key]&&song.id!==demoId&&!draft&&!job&&((!song.rows.length&&key==='autoSearch')||(song.auto&&!song.auto.complete)))autoLyrics()
  })
}
$('deviceKo').hidden=!globalThis.Translator?.create
click('deviceKo',async()=>{
  $('deviceKo').disabled=true
  $('deviceStatus').textContent='正在準備裝置翻譯，首次使用可能需要下載模型。'
  const ko=await onDevice('ko',true)
  $('deviceStatus').textContent=ko?'韓文翻譯已就緒。':'此瀏覽器未能啟用韓文翻譯。'
  $('deviceKo').disabled=!!ko
  if(ko&&song.auto&&!song.auto.complete&&!draft)autoLyrics()
})

libraryIndex()
setLayout()
const params=new URLSearchParams(location.search)
const target=videoFrom(params.get('v')||'')
if(target)target.start=playbackStart(params,target,target.id===concertId?concertLength/1000-1:604800)
const firstSong=mvId
setupCheck(target?.id??firstSong)
const last=get('last',firstSong)
const rememberedAlbum=get('lastAlbum','')
const lastAlbum=target?null:albums.find(a=>a.name===rememberedAlbum)
load(target?segmentId(target.id,target.start):(known(last)&&!comparing?last:firstSong),target?.start||null,false,lastAlbum).then(()=>{
  if(params.get('theater')==='1'&&location.hash!=='#albums')setTheater(true)
  const year=Number(params.get('year'))
  const album=albums.find(a=>a.year===year)
  if(!target&&album){
    selectedAlbum=album
    period=rangeOf(album)
    renderTracks()
    if(location.hash==='#albums')$('albums').scrollIntoView({block:'start'})
  }
})
