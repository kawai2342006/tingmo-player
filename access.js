// No secrets in query parameters, public assets, or persistent storage.
// Strip the fragment before loading any third-party scripts.
export const local=['127.0.0.1','localhost'].includes(location.hostname)
// Pasting a complete link for the already open URL changes only its hash.
// The browser will not start a new module graph without an explicit reload.
window.addEventListener('hashchange',()=>{
  if(new URLSearchParams(location.hash.slice(1)).has('k'))location.reload()
})
const fragment=new URLSearchParams(location.hash.slice(1))
const hasKey=fragment.has('k')
const raw=fragment.get('k')
if(hasKey) window.history.replaceState(null,'',location.pathname+location.search)
const match=/^[A-Za-z0-9_-]{43}$/
export async function decodeLibrary(bytes,token){
  if(!match.test(token)||bytes.byteLength<29)throw Error('Invalid link')
  const bin=atob(token.replace(/-/g,'+').replace(/_/g,'/')+'=')
  if(btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').slice(0,-1)!==token)throw Error('Invalid key')
  const key=await crypto.subtle.importKey('raw',Uint8Array.from(bin,c=>c.charCodeAt(0)),{name:'AES-GCM'},false,['decrypt'])
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))
  const list=JSON.parse(new TextDecoder().decode(plain))
  if(!Array.isArray(list)||!list.length)throw Error('Missing library')
  return list
}
export const access=await (async()=>{
  if(local){
    const inline=document.getElementById('savedData')
    if(inline?.textContent.trim()){
      try{return {mode:'local',items:JSON.parse(inline.textContent)}}
      catch{return {mode:'local',error:'本機歌庫讀取失敗。請重新解壓縮完整資料夾。'}}
      finally{inline.remove()}
    }
  }
  if(!hasKey)return {mode:'public'}
  if(!match.test(raw))return {mode:'public',error:'連結不完整，請複製包括 #k= 在內的整條連結。'}
  try{
    const r=await fetch(new URL('./library.bin',import.meta.url),{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(18000)})
    if(!r.ok)throw Error('HTTP')
    const items=await decodeLibrary(await r.arrayBuffer(),raw)
    return {mode:'shared',items}
  }catch{return {mode:'public',error:'無法解鎖預存歌詞。請確認網絡及完整連結，然後重新開啟。'}}
})()
// Only an explicit share action can include the key. Never copy user edits.
export function shareURL(id,time=0,theater=false,include=false){
  if(!/^[A-Za-z0-9_-]{11}$/.test(id))throw Error('Invalid video id')
  const u=new URL(location.pathname,location.origin)
  u.searchParams.set('v',id)
  if(Number.isFinite(time)&&time>=1)u.searchParams.set('t',Math.min(604800,Math.floor(time)))
  if(theater)u.searchParams.set('theater','1')
  if(include&&access.mode==='shared')u.hash='k='+raw
  return u
}

