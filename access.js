// Everyone receives the same public snapshot. Drop fragments from older
// invitation links before the YouTube script loads, including same-tab links.
export const local=['127.0.0.1','localhost'].includes(location.hostname)
function clearLegacyFragment(){
  if(new URLSearchParams(location.hash.slice(1)).has('k')){
    window.history.replaceState(null,'',location.pathname+location.search)
  }
}
clearLegacyFragment()
window.addEventListener('hashchange',clearLegacyFragment)
async function loadLibrary(){
  const inline=local&&document.getElementById('savedData')
  if(inline?.textContent?.trim()){
    try{return JSON.parse(inline.textContent)}
    finally{inline.remove()}
  }
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),18000)
  try{
    const response=await fetch(new URL('./library.json',import.meta.url),{
      credentials:'omit',cache:'no-cache',redirect:'error',signal:controller.signal
    })
    if(!response.ok)throw Error('HTTP '+response.status)
    const items=await response.json()
    if(!Array.isArray(items)||!items.length)throw Error('Empty song library')
    return items
  }finally{clearTimeout(timer)}
}
export const access=await loadLibrary().then(items=>({items}),()=>({
  items:[],error:'未能載入公開歌庫。請檢查網絡並重新整理，仍可使用播放器和匯入自己的字幕。'
}))
export function shareURL(id,time=0,theater=false){
  if(!/^[A-Za-z0-9_-]{11}$/.test(id))throw Error('Invalid video id')
  const u=new URL(location.pathname,location.origin)
  u.searchParams.set('v',id)
  if(Number.isFinite(time)&&time>=1)u.searchParams.set('t',Math.min(604800,Math.floor(time)))
  if(theater)u.searchParams.set('theater','1')
  return u
}

