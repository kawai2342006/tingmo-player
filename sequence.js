import {albums, videoIndex} from './catalog.js'

// A recording can occur on multiple releases. Follow the playing release,
// independent of the album or search results the listener is browsing.
export function adjacent(album, id, direction, crossAlbum=false, order=a=>a.tracks) {
  const track=videoIndex.get(id)?.track
  if(!album?.tracks||!track)return null
  const tracks=order(album)
  const index=tracks.indexOf(track)
  if(index<0)return null
  let target=tracks[index+direction]
  if(!target){
    const position=albums.indexOf(album)
    if(!crossAlbum||position<0)return null
    album=albums[position+direction]
    if(!album)return null
    const nextOrder=order(album)
    target=direction>0?nextOrder[0]:nextOrder.at(-1)
  }
  return {album,track:target,id:target.versions[0].id}
}

// Keep one permutation per release for the entire listening session. A preview
// never consumes a track, and going back across a boundary retraces the queue.
export function shuffledOrder(album,id,random=Math.random){
  const first=videoIndex.get(id)?.track
  const orders=new Map()
  return release=>{
    if(!orders.has(release)){
      const tracks=release.tracks.slice()
      const start=release===album?tracks.indexOf(first):-1
      if(start>=0)tracks.splice(start,1)
      for(let i=tracks.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1))
        const tmp=tracks[i]
        tracks[i]=tracks[j]
        tracks[j]=tmp
      }
      if(start>=0)tracks.unshift(first)
      orders.set(release,tracks)
    }
    return orders.get(release)
  }
}
