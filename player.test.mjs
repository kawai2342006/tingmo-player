// Run with node --test player.test.mjs. The player tests need no live network.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {albums,videoIndex,timeline} from './catalog.js'
import {materialise,primeCache,songKey} from './offline.js'
import {activeAt} from './core.js'
import {Player} from './player.js'
import {adjacent,shuffledOrder} from './sequence.js'
import {buttonFor} from './play-keys.js'
import {scenes,sceneFor} from './scenes.js'
import {themeFor} from './albums.js'

const presets=primeCache(JSON.parse(readFileSync(new URL('./library.json',import.meta.url),'utf8')))
function loadPreset(id,anchor){
  const entry=presets.get(songKey(id))
  return materialise({id,anchor,rows:[]},entry,entry.revision)
}

test('video cues follow their own cuts without changing the studio recordings',()=>{
  for(const [id,at] of [['sqgxcCjD04s',17360],['9WKzt9QEmD4',10510],['VIDQTyNmkN4',39039],['86BST8NIpNM',8347]]){
    const song=loadPreset(id)
    assert.equal(song.offset,0)
    assert.equal(song.rows[0].at,at)
    assert.deepEqual(song.rows.map(r=>r.at),timeline.get(id).map(n=>Math.round(n*1000)))
    assert.equal(loadPreset(id,at+150).offset,150)
    for(const [i,row] of song.rows.entries()){
      assert.ok(row.at<row.end&&row.end<=(song.rows[i+1]?.at??Infinity))
    }
  }
  const shh=loadPreset('VIDQTyNmkN4')
  assert.equal(activeAt(shh.rows,215000,0),-1)
  assert.equal(shh.rows[59].at,221226)
  assert.equal(shh.rows.at(-1).at,241389)
  assert.equal(loadPreset('9WKzt9QEmD4').rows.at(-1).at,208750)
  assert.equal(loadPreset('kHW-UVXOcLU').rows[0].at,60120)
  for(const id of ['Kevp2lFKSOg','2dVlwcviCwQ','fZ2WGp5EshM','dk22oBpplKA']){
    const song=loadPreset(id)
    assert.equal(song.offset,0)
    assert.deepEqual(song.auto.original,presets.get(songKey(id)).original)
  }
  const coin=loadPreset('86BST8NIpNM')
  assert.equal(coin.rows.length,45)
  assert.equal(coin.rows[8].at,39898)
  assert.equal(coin.rows[14].at,73781)
  assert.notEqual(songKey('86BST8NIpNM'),songKey('dk22oBpplKA'))
})

test('shorter phrases keep original and translated seeks together in both editions',()=>{
  for(const [audio,video,count] of [['SkDtXB_3nFI','6J9ixwhDYSM',41],['Loo11mn5mE0','r3WS1BOpgk4',68]]){
    for(const id of [audio,video]){
      const song=loadPreset(id)
      assert.equal(song.rows.length,count)
      assert.equal(song.offset,0)
      for(const [i,row] of song.rows.entries()){
        assert.equal(song.auto.original[i].at,row.at)
        assert.equal(activeAt(song.rows,row.at,0),i)
        assert.ok(row.text.length<=13)
        for(const [beat] of row.beats??[])assert.ok(beat>=0&&row.at+beat<(row.end??Infinity))
      }
    }
  }
})

test('each recording follows its current release, including shared recordings',()=>{
  const all=albums.flatMap(album=>album.tracks.map(track=>({album,track})))
  for(const [position,{album,track}] of all.entries()){
    for(const {id} of track.versions){
      for(const direction of [-1,1]){
        const expected=all[position+direction]
        const result=adjacent(album,id,direction,true)
        assert.equal(result?.track,expected?.track,id)
        assert.equal(result?.album,expected?.album,id)
        assert.equal(result?.id,expected?.track.versions[0].id,id)
        assert.equal(adjacent(album,id,direction)?.track,expected?.album===album?expected.track:undefined,id)
      }
    }
  }
  assert.equal(adjacent(albums[0],'unknown',1,true),null)
})

test('shuffle starts with the selected recording and visits every track exactly once per release',()=>{
  const lilac=albums.find(a=>a.name==='LILAC')
  const original=lilac.tracks.slice()
  const first=original[3]
  const order=shuffledOrder(lilac,first.versions.at(-1).id,()=>.21)
  assert.equal(order(lilac)[0],first)
  for(const release of albums){
    const tracks=order(release)
    assert.equal(tracks.length,release.tracks.length)
    assert.deepEqual(new Set(tracks),new Set(release.tracks))
    assert.equal(order(release),tracks)
    for(const [i,track] of tracks.entries()){
      for(const {id} of track.versions){
        const preview=adjacent(release,id,1,false,order)
        assert.equal(preview?.track,tracks[i+1])
        assert.equal(adjacent(release,id,-1,false,order)?.track,tracks[i-1])
        if(preview)assert.equal(adjacent(release,preview.id,-1,true,order).track,track)
      }
    }
    const id=tracks.at(-1).versions[0].id
    const next=adjacent(release,id,1,true,order)
    const following=albums[albums.indexOf(release)+1]
    assert.equal(next?.album,following)
    if(next){
      assert.equal(next.track,order(following)[0])
      assert.equal(adjacent(next.album,next.id,-1,true,order).track,tracks.at(-1))
    }
  }
  assert.deepEqual(lilac.tracks,original)
})

test('release titles retain search aliases and theme mappings',()=>{
  assert.equal(albums.find(a=>a.aliases.includes('花書籤三')).name,'A Flower Bookmark 3')
  assert.equal(albums.find(a=>a.aliases.includes('碎片集')).name,'Pieces')
  for(const release of albums){
    assert.doesNotMatch(release.name,/\p{Script=Han}/u)
    assert.notEqual(themeFor(release).scene,'harbor',release.name)
  }
})

test('every 2014–2026 track has a dedicated scene across all versions',()=>{
  const recent=albums.filter(a=>a.year>=2014&&a.year<=2026).flatMap(a=>a.tracks)
  assert.deepEqual(new Set(Object.keys(scenes)),new Set(recent.map(t=>t.slug)))
  const marks=recent.map(t=>scenes[t.slug].mark)
  assert.ok(marks.every(Boolean))
  assert.equal(new Set(marks).size,recent.length)
  for(const track of recent)for(const version of track.versions){
    assert.equal(scenes[videoIndex.get(version.id).track.slug],scenes[track.slug])
  }
})

test('2014–2020 engravings are unique and match their album artwork',()=>{
  const glyphs=new Set()
  for(const album of albums.filter(a=>a.year>=2014&&a.year<=2020)){
    for(const track of album.tracks){
      const {style,glyph}=scenes[track.slug]
      assert.equal(style,themeFor(album).scene,track.slug)
      assert.ok(glyph&&!glyphs.has(glyph),track.slug)
      glyphs.add(glyph)
    }
  }
})

test('every album and track pair has its own scene and play key across versions',()=>{
  const marks=new Set(),cuts=new Set()
  for(const album of albums){
    const theme=themeFor(album)
    for(const track of album.tracks){
      const scene=sceneFor(album,track.slug,theme)
      const key=album.name+' / '+track.title
      assert.ok(scene,key)
      if(album.year<=2013)assert.equal(scene.style,theme.scene,key)
      const button=buttonFor(scene,track.slug)
      assert.ok(button?.cut&&button.inlay&&!cuts.has(button.cut),key)
      assert.ok(scene.mark&&!marks.has(scene.mark),key)
      cuts.add(button.cut)
      marks.add(scene.mark)
      for(const version of track.versions){
        assert.equal(sceneFor(album,videoIndex.get(version.id).track.slug,theme),scene,key)
      }
    }
  }
  assert.equal(cuts.size,165)
})

test('a transition retains the active embed and ignores late or duplicate endings',async t=>{
  const elements=new Map()
  const node=()=>({classList:{toggle(){}},addEventListener(){},append(){},replaceChildren(){},pause(){}})
  globalThis.document={
    createElement:node,
    getElementById(id){
      if(!elements.has(id))elements.set(id,node())
      return elements.get(id)
    }
  }
  globalThis.location=new URL('http://localhost/')
  const plays=[],seeks=[]
  globalThis.window={YT:{Player:class{
    constructor(frame,{events}){
      this.id=new URL(frame.src).pathname.split('/').pop()
      this.events=events
    }
    loadVideoById({videoId,startSeconds}){
      this.id=videoId
      plays.push([videoId,startSeconds])
    }
    seekTo(seconds){seeks.push(seconds)}
    playVideo(){this.state(1)}
    getVideoData(){return {video_id:this.id}}
    state(data){this.events.onStateChange({target:this,data})}
  }}}
  let ended=0
  const player=new Player({tick(){},ended(){ended++}})
  t.after(()=>{
    clearTimeout(player.monitor)
    clearTimeout(player.slow)
    for(const key of ['window','document','location'])delete globalThis[key]
  })
  await player.load('v7bnOxV4jAc',0,{poster:true})
  assert.equal(player.yt,null)
  assert.equal(player.seek(20.72),true)
  await new Promise(resolve=>setImmediate(resolve))
  const active=player.yt
  active.events.onReady({target:active})
  assert.deepEqual(seeks,[20.72])
  active.state(0)
  active.state(0)
  assert.equal(ended,1)
  await player.load('E787kCVAeL8',0,{autoplay:true})
  assert.equal(player.yt,active)
  assert.deepEqual(plays,[['E787kCVAeL8',0]])
  active.state(0)
  assert.equal(ended,1)
  active.state(1)
  active.events.onStateChange({target:{getVideoData:()=>({video_id:'v7bnOxV4jAc'})},data:0})
  assert.equal(ended,1)
  active.state(0)
  assert.equal(ended,2)
  active.state(1)
  active.events.onError({target:active,data:5})
  active.state(0)
  assert.equal(ended,2)
})
