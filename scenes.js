import {vintageScene} from './vintage-scenes.js'
import {archiveScenes} from './archive-scenes.js'
import {landscape,painter} from './artwork.js?v=24'
import {drawMotif} from './motifs.js?v=24'
import {setOrnaments,paintOrnaments} from './ornaments.js?v=24'

// Each track keeps the release's typeface and has its own light, materials,
// animated subject and particle behaviour. Versions share the same slug.
function plate(style,colors,motion,mark){
  return {style,colors:colors.split(' ').map(hex=>'#'+hex),motion,mark}
}
export const scenes={
  ...archiveScenes,
  'unknown-planet':plate('orbit','051328 1a4180 7deeff b4a1ff','cosmos','planet'),
  'dear-my-crazy-soulmate':plate('orbit','100e31 4e3692 f5a4fd 81dcff','glow','twins'),
  'bye-summer':plate('tide','052635 246080 ffab89 ffe2aa','foam','sail'),

  'red-sneakers':plate('poppy','220d18 8e2035 ff7269 ffe0af','petal','bow'),
  'never-ending-story':plate('poppy','1c1120 613142 dfa3ba ffde98','glow','book'),
  'october-4th':plate('poppy','291414 84402c ff946d ffe3a4','leaf','maple'),
  'last-scene':plate('poppy','100e1b 49263d f48d84 f8d7b8','paper','film'),
  beauty:plate('poppy','210f19 8c3856 ffa8b3 ffe0c2','petal','rose'),
  'square-dream':plate('poppy','151525 6d3d54 ff947b bce7d9','confetti','tile'),

  shopper:plate('velvet','220811 9b1630 ff747b ffd48c','confetti','gem'),
  holssi:plate('velvet','1b0c20 672042 ff9cac ffe6b9','snow','seed'),
  shh:plate('velvet','100912 491125 e48098 ffbd8e','glow','feather'),
  'love-wins-all':plate('velvet','1b121d 763441 ffc2bd ffe2b2','cosmos','heart'),
  'i-stan-u':plate('velvet','210611 82102e ff929e ffda79','meter','crown'),

  drama:plate('paper','211218 78372e f5aa76 ffe1ae','confetti','mask'),
  'next-stop':plate('rail','0d1826 2d475c d59481 ffdfa2','paper','clock'),
  'winter-sleep':plate('snow','0b1728 3b526c bbd5ef fde2bf','snow','crystal'),
  you:plate('paper','151825 665368 fbc2b6 ffe4cc','glow','wings'),
  'love-letter':plate('paper','211419 704534 f1b494 ffd99f','paper','seal'),
  'strawberry-moon':plate('moon','140f36 623b8a ff90bc ffe4ac','cosmos','moon'),

  lilac:plate('lilac','161031 6751a0 e6a4dd ffd4b0','petal','lilac'),
  flu:plate('pulse','1b1034 833b86 ff88c3 bbecff','meter','pulse'),
  coin:plate('velvet','1a102a 633579 d394ed ffcd79','confetti','token'),
  'hi-spring-bye':plate('spring','27163c 785e9c f7b8d3 ffe4c7','petal','bud'),
  celebrity:plate('orbit','0a1031 404597 c5abff ffe4bb','cosmos','star'),
  troll:plate('pulse','190f36 704390 ff9fba 97e5ec','paint','cassette'),
  'empty-cup':plate('paper','160f24 4e345e c194cf f6d3b7','glow','cup'),
  'my-sea':plate('sea','08162c 354f91 b0a0eb fde4e3','foam','wave'),
  'ah-puh':plate('pulse','071b37 226e9c 8de9ea e9b1ff','foam','fluke'),
  epilogue:plate('paper','20132c 63446b eaa2ca ffe0ac','paper','note')
}

// The same recording can belong to several releases, including older
// releases outside the illustrated range. Resolve by edition before caching.
export function sceneFor(album,slug,theme){
  if(album?.year>=2014)return scenes[slug]
  if(album?.year>=2011)return vintageScene(theme.scene,slug)
}

let current
const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)')
export function setScene(album,slug,theme){
  const body=document.body
  const banner=document.getElementById('sceneArt')
  const scene=sceneFor(album,slug,theme)
  banner.hidden=!scene
  const colors=scene?.colors??[theme.dark,theme.mid,theme.accent,theme.second]
  const [bg,wash,light,foil]=colors
  const mint=scene?'color-mix(in srgb,'+light+' 56%,'+theme.accent+')':light
  for(const [key,value] of Object.entries({bg,wash,mint,foil}))body.style.setProperty('--'+key,value)
  const key=slug??theme.scene
  const seedKey=scene?.cut?scene.mark:key
  const seed=Array.from(seedKey).reduce((s,ch)=>Math.imul(s,31)+ch.charCodeAt(0),0)
  setOrnaments(scene??{colors,motion:theme.motion},key,seed)
  if(!scene){
    delete body.dataset.track
    current=null
    return
  }
  body.dataset.track=slug
  body.dataset.motion=scene.motion
  if(current?.scene===scene)return
  const base=document.createElement('canvas')
  base.width=1600
  base.height=900
  landscape(base,scene,seed)
  const cover=document.getElementById('artwork')
  cover.width=base.width
  cover.height=base.height
  banner.width=640
  banner.height=360
  const dust=painter(base,seed).random
  const particles=Array.from({length:68},()=>[dust(),dust(),dust(),dust()])
  const echo=document.getElementById('sceneEcho').getContext('2d')
  current={slug,scene,base,cover,banner,echo,seed,particles}
  drawFrame(cover,0)
  paintScene(0)
}

function drawFrame(canvas,time){
  const {base,slug,scene,seed,particles}=current
  const d=painter(canvas,seed)
  const {c,group,path,star,glow}=d
  const [,,light,gold]=scene.colors
  // The last particle's alpha must not tint the next frame after a seek.
  c.save()
  c.drawImage(base,0,0,1200,675)
  drawMotif(d,slug,scene,time)
  const fall=['petal','leaf','paper','snow','confetti'].includes(scene.motion)
  particles.forEach(([u,v,z,a],i)=>{
    const phase=time*(.03+.055*z)
    const x=u*1200+Math.sin(phase*5+a*9)*42,y=((v+phase*(fall?1:-1))%1+1)%1*790-58
    const hue=i%2?light:gold
    c.globalAlpha=.48+.35*Math.sin(a*6+time*1.3)
    if(fall&&i%3){
      group(x,y,a*9+phase*6,.24+z*.9,()=>{
        c.scale(.35+Math.abs(Math.cos(a*2+phase*8)),1)
        if(scene.motion==='snow')star(0,0,7,'#ffffff')
        else if(scene.motion==='petal'||scene.motion==='leaf')path('M-10 1Q-1-13 12-4Q3 8-10 1',hue)
        else path('M-6-3L5-4L8 4L-4 3Z',hue)
      })
    }else if(i%4===0)star(x,y,4+z*10,'#fff6de',a+time*.2)
    else glow(x,y,3+z*9,hue+'be')
  })
  c.restore()
}

export function paintScene(ms,progress){
  const animate=document.body.classList.contains('motion')&&!reduced.matches
  const frame=animate?Math.floor(ms/50):0
  paintOrnaments(frame,progress)
  if(!current||frame===current.frame)return
  const {banner,echo}=current
  current.frame=frame
  drawFrame(banner,frame/20)
  echo.drawImage(banner,0,0)
}
