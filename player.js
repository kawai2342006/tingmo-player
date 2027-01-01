import {clamp, demoId} from './core.js'
const $=id=>document.getElementById(id)
let scriptPromise
function youtubeApi() {
  if(window.YT?.Player)return Promise.resolve(window.YT)
  if(scriptPromise)return scriptPromise
  scriptPromise=new Promise((resolve,reject)=>{
    const sdk=document.createElement('script')
    function fail(){
      clearTimeout(timeout)
      sdk.remove()
      scriptPromise=null
      reject(new Error('未能連接 YouTube API。請檢查網絡或瀏覽器的內容封鎖設定。'))
    }
    const timeout=setTimeout(fail,15000)
    window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);resolve(window.YT)}
    sdk.onerror=fail
    sdk.src='https://www.youtube.com/iframe_api'
    sdk.referrerPolicy='strict-origin-when-cross-origin'
    document.head.append(sdk)
  })
  return scriptPromise
}
const errors={
  2:'影片編號無效，請選擇其他版本。',
  5:'YouTube 未能在此瀏覽器播放，請試用另一個瀏覽器。',
  100:'這段影片已移除或設為私人影片。',
  101:'YouTube 在目前網址不允許嵌入這段影片。',
  150:'YouTube 在目前網址不允許嵌入這段影片。',
  153:'YouTube 未收到網頁來源。請直接在瀏覽器開啟此網站，並允許傳送來源資訊。'
}
export class Player {
  constructor(events) {
    this.events=events
    this.audio=$('audio')
    this.serial=0
    this.id=null
    this.ready=false
    for(const name of ['play','pause','seeking','seeked','timeupdate','ratechange','durationchange','loadedmetadata','ended']){
      this.audio.addEventListener(name,()=>{
        if(!this.demo)return
        if(name==='loadedmetadata' && this.initial!=null) {this.audio.currentTime=this.initial;this.initial=null}
        this.events.tick()
        if(name==='ended')this.events.ended()
      })
    }
  }
  get demo(){return this.id===demoId}
  get time(){
    if(this.switching)return this.initial??0
    if(!this.demo&&this.ready&&this.initial>0&&this.yt?.getPlayerState?.()===-1&&!(this.yt.getCurrentTime?.()>0))return this.initial
    const t=this.demo?this.audio.currentTime:this.ready?this.yt?.getCurrentTime?.():this.initial
    if(!this.demo&&this.ready&&Number.isFinite(t)&&(t>0||this.playing))this.lastPosition=t
    return Math.max(0,Number.isFinite(t)?t:0)
  }
  get duration(){
    if(this.switching)return 0
    const t=this.demo?this.audio.duration:this.ready?this.yt?.getDuration?.():0
    return Number.isFinite(t)?t:this.demo?52:0
  }
  get playing(){return this.demo?!this.audio.paused:!!(this.ready&&!this.switching&&this.yt?.getPlayerState?.()===1)}
  get rate(){return this.demo?this.audio.playbackRate:this.ready?this.yt.getPlaybackRate?.()||1:1}
  get rates(){return this.demo?[.5,.75,1,1.25,1.5,1.75,2]:this.ready?this.yt.getAvailablePlaybackRates?.()||[1]:[1]}
  setRate(n){
    if(this.demo)this.audio.playbackRate=n
    else if(this.ready)this.yt.setPlaybackRate(n)
    this.events.tick()
  }
  // A failed embed can return zero before it ever starts. Keep the requested
  // position until we have a real media time, including paused user seeks.
  get resume(){
    return this.time||this.lastPosition||0
  }
  async load(id,start=0,{autoplay=false,poster=false}={}){
    // Retain the activated iframe for song changes. Recreating it between
    // songs can lose permission to play with sound.
    const reuse=autoplay&&this.ready&&!this.errorCode&&this.yt?.loadVideoById&&id!==demoId
    if(!reuse)this.serial++
    const version=this.serial
    clearTimeout(this.slow)
    clearTimeout(this.monitor)
    this.id=id
    this.poster=poster
    this.started=false
    this.ready=false
    this.initial=start
    this.lastPosition=start
    this.errorCode=null
    this.events.recovery?.(null)
    $('poster').hidden=!poster
    $('playNotice').hidden=true
    $('original').href='https://www.youtube.com/watch?v='+id
    if(reuse){
      this.ready=true
      this.switching=true
      this.yt.loadVideoById({videoId:id,startSeconds:start})
      this.watchPlayback()
      return
    }
    this.switching=false
    this.audio.pause()
    this.audio.playbackRate=1
    this.yt?.destroy?.()
    this.yt=null
    $('youtubeMount').replaceChildren()
    $('youtubeMount').hidden=this.demo||poster
    $('cover').hidden=!this.demo
    $('loading').hidden=this.demo||poster
    $('screen').classList.toggle('youtubeMode',!this.demo&&!poster)
    if(poster)return
    if(this.demo){
      if(this.audio.readyState>0){this.audio.currentTime=start;this.initial=null}
      this.ready=true
      this.events.tick()
      return
    }
    const fail=(message,code=null)=>{
      if(version!==this.serial)return
      $('loading').hidden=true
      this.errorCode=code
      $('playMessage').textContent=message
      this.events.recovery?.(code)
      this.events.test?.(code??"other")
      $('playNotice').hidden=false
    }
    if(location.protocol==='file:'){fail('請透過網站或本機伺服器開啟，直接開啟 HTML 檔案無法連接 YouTube。');return}
    // Use the official, unmodified embedded player. All extra controls sit outside it.
    const frame=document.createElement('iframe')
    frame.id='ytPlayer'
    frame.title='YouTube 播放器'
    frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen'
    frame.allowFullscreen=true
    frame.referrerPolicy='strict-origin-when-cross-origin'
    const params=new URLSearchParams({playsinline:'1',rel:'0',enablejsapi:'1',controls:'1',origin:location.origin,hl:'zh-TW',start:String(Math.floor(start))})
    // YouTube owns caption availability and rendering. Only request the
    // preferred language; never infer that a video has a matching track.
    const language=this.events.captions?.()
    if(language!=='auto'){
      const allowed=['zh-Hant','zh','zh-HK','zh-TW','ko','ja','en']
      params.set('cc_lang_pref',allowed.includes(language)?language:'zh-Hant')
      params.set('cc_load_policy','1')
    }
    const host=this.events.standard?.()?'https://www.youtube.com':'https://www.youtube-nocookie.com'
    frame.src=host+'/embed/'+id+'?'+params
    $('youtubeMount').append(frame)
    try {
      const ytApi=await youtubeApi()
      if(this.serial!==version)return
      this.slow=setTimeout(()=>fail('播放器連線逾時。請重試，或在瀏覽器中直接開啟本頁。'),15000)
      const current=fn=>event=>{
        if(version!==this.serial)return
        const actual=event.target?.getVideoData?.()?.video_id
        if(actual&&actual!==this.id)return
        fn(event)
      }
      this.yt=new ytApi.Player(frame,{host,events:{
        onReady:current(e=>{
          this.yt=e.target
          this.ready=true
          clearTimeout(this.slow)
          if(this.errorCode==null)$('playNotice').hidden=true
          $('loading').hidden=true
          // The embed URL accepts only whole seconds. Restore the fractional
          // lyric cue when the first jump starts the player from the cover.
          if(autoplay&&this.errorCode==null&&!Number.isInteger(start))this.yt.seekTo(start,true)
          this.events.tick()
          if(autoplay&&this.errorCode==null)this.play()
        }),
        onError:current(e=>{
          clearTimeout(this.slow)
          clearTimeout(this.monitor)
          this.switching=false
          this.started=false
          const code=Number(e.data)
          fail((errors[code]||'YouTube 未能播放這段影片。')+'（'+code+'）',code)
        }),
        onStateChange:current(e=>{
          if(e.data===1||e.data===2||e.data===0)this.initial=null
          if(e.data===1){
            this.started=true
            this.switching=false
            this.events.test?.("ok")
            clearTimeout(this.monitor)
            this.errorCode=null
            this.events.recovery?.(null)
            $('playNotice').hidden=true
          }
          this.events.tick()
          if(e.data===0&&this.started){
            this.started=false
            this.events.ended()
          }
        }),
        onAutoplayBlocked:current(()=>{if(this.errorCode==null)fail('請直接按影片中央的播放鍵，讓瀏覽器開始播放。')}),
        onPlaybackRateChange:current(()=>this.events.tick())
      }})
    }catch(e){fail(e.message||'未能載入 YouTube，請重試。')}
  }
  play(){
    if(this.poster)return this.load(this.id,this.initial,{autoplay:true})
    if(!this.ready)return this.events.alert('請先按 YouTube 影片中央的播放鍵。')
    if(this.demo){this.audio.play().catch(()=>this.events.alert('未能播放示範音樂，請重新載入。'));return}
    this.yt.playVideo()
    this.watchPlayback()
  }
  watchPlayback(){
    clearTimeout(this.monitor)
    this.monitor=setTimeout(()=>{
      if(!this.playing && this.yt?.getPlayerState?.()!==2 && $('playNotice').hidden){
        $('playMessage').textContent='YouTube 尚未開始播放，請直接按影片中央的播放鍵。'
        $('playNotice').hidden=false
      }
    },7000)
  }
  pause(){
    clearTimeout(this.monitor)
    if(this.demo)this.audio.pause()
    else if(this.ready)this.yt.pauseVideo()
  }
  seek(seconds){
    if(this.poster){
      this.load(this.id,Math.max(0,seconds),{autoplay:true})
      return true
    }
    if(!this.ready){this.events.alert('播放器還未連接，請稍後再試。');return false}
    const t=clamp(seconds,0,this.duration||Infinity)
    if(this.demo)this.audio.currentTime=t
    else {this.initial=null;this.lastPosition=t;this.yt.seekTo(t,true)}
    return true
  }
}

export function playbackStart(params,target,max){
  const raw=params.get('t')
  if(!/^\d{1,6}s?$/.test(raw??''))return target.start
  return clamp(parseInt(raw,10),0,max)
}
