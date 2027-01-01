// A/B check on the exact local player, not a separate embed implementation.
// Only a short list of result codes is carried to the other loopback address.
const hosts=['localhost','127.0.0.1']
export const active=hosts.includes(location.hostname)&&new URLSearchParams(location.search).get('check')==='1'
const variants=['localhost · 加強私隱','127.0.0.1 · 加強私隱','localhost · 標準','127.0.0.1 · 標準']
const states=['ok','101','150','153','2','5','100','other']
const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
const current=hosts.indexOf(location.hostname)+(params.get('standard')==='1'?2:0)
const results=variants.map((_,i)=>states.includes(params.get('r'+i))?params.get('r'+i):'')
const score=x=>x==='ok'?'播到':x==='other'?'未能載入':x?'錯誤 '+x:'待測'
export function diagnose(r){
  const denied=x=>x==='150'||x==='101'
  const success=i=>r[i]==='ok'
  if((success(0)&&denied(r[1]))||(success(2)&&denied(r[3])))return '同一種播放器在 localhost 播到，但在 127.0.0.1 被拒。請使用 localhost。'
  if((success(1)&&denied(r[0]))||(success(3)&&denied(r[2])))return '只有 127.0.0.1 通過這組比較。請用對應的播放器。'
  if((success(2)&&denied(r[0]))||(success(3)&&denied(r[1])))return '同一網址改用標準播放器後播到。可以在使用說明開啟標準模式。'
  if((success(0)&&denied(r[2]))||(success(1)&&denied(r[3])))return '同一網址改用加強私隱模式後播到，請保留此模式。'
  if(r.every(denied))return '兩個本機網址及兩種播放器都被拒。若同片在 HTTPS 可播，本機來源或瀏覽器按站點套用的限制較可疑。'
  if(r.includes('153'))return '153 表示來源識別不足。請檢查瀏覽器的來源及內容封鎖設定。'
  if(success(0)&&success(1))return '兩個本機網址在預設模式都能播放，今次沒有重現原先問題。'
  return '請按影片中央播放，等下方顯示結果，再按另一個組合。標準模式會使用 youtube.com，可能使用 Cookie。'
}
export const standard=active&&current>=2
export function comparisonURL(id,index=0){
  const url=new URL(location.pathname,location.origin)
  url.hostname=hosts[index%2]
  url.searchParams.set('v',id)
  url.searchParams.set('check','1')
  if(index>=2)url.searchParams.set('standard','1')
  return url
}
let controls=[]
export function setupCheck(id){
  if(!active)return
  $('checkPanel').hidden=false
  $('checkExit').href=new URL(location.pathname+'?v='+id,location.origin).href
  controls=variants.map((name,i)=>{
    const a=document.createElement('a')
    a.className='testOption'
    if(i===current)a.setAttribute('aria-current','true')
    $('checkOptions').append(a)
    return a
  })
  results[current]=''
  const update=(value)=>{
    if(value)results[current]=value
    controls.forEach((a,i)=>{
      const u=comparisonURL(id,i)
      results.forEach((v,k)=>{if(v)u.searchParams.set('r'+k,v)})
      a.href=u.href
      a.textContent=variants[i]+'　'+(i===current&&!results[i]?'請播放':score(results[i]))
    })
    $('checkNote').textContent=diagnose(results)
  }
  update()
  render=update
}
let render=()=>{}
export function report(result){
  if(active&&result)render(states.includes(String(result))?String(result):'other')
}

