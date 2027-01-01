import {albums, videoIndex} from './catalog.js'

// A recording can occur on multiple releases. Follow the playing release,
// independent of the album or search results the listener is browsing.
export function adjacent(album, id, direction, crossAlbum=false) {
  const track=videoIndex.get(id)?.track
  const index=album?.tracks?.indexOf(track)??-1
  if(index<0)return null
  let target=album.tracks[index+direction]
  if(!target){
    const position=albums.indexOf(album)
    if(!crossAlbum||position<0)return null
    album=albums[position+direction]
    if(!album)return null
    target=direction>0?album.tracks[0]:album.tracks.at(-1)
  }
  return {album,track:target,id:target.versions[0].id}
}
