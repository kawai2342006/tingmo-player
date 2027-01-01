// Run with node --test player.test.mjs. The player tests need no live network.
import test from 'node:test'
import assert from 'node:assert/strict'
import {albums,videoIndex} from './catalog.js'
import {Player} from './player.js'
import {adjacent} from './sequence.js'
import {scenes} from './scenes.js'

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

test('every 2021–2026 track has a dedicated scene across all versions',()=>{
  const recent=albums.filter(a=>a.year>=2021&&a.year<=2026).flatMap(a=>a.tracks)
  assert.deepEqual(new Set(Object.keys(scenes)),new Set(recent.map(t=>t.slug)))
  for(const track of recent)for(const version of track.versions){
    assert.equal(scenes[videoIndex.get(version.id).track.slug],scenes[track.slug])
  }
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
  const plays=[]
  globalThis.window={YT:{Player:class{
    constructor(frame,{events}){
      this.id=new URL(frame.src).pathname.split('/').pop()
      this.events=events
    }
    loadVideoById({videoId,startSeconds}){
      this.id=videoId
      plays.push([videoId,startSeconds])
    }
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
  await player.play()
  const active=player.yt
  active.events.onReady({target:active})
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
