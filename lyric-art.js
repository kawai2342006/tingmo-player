import {charm,vintageMargin} from './vintage-controls.js?v=25'
import {archiveMargin} from './archive-decoration.js'
import {painter} from './artwork.js?v=25'

// The canvas is a sibling of the scrolling list. Compose from its edges,
// leaving a clear centre for long lines and karaoke fills. All changes are
// functions of the media position and the track's seeded drawing context.
const {sin,cos,PI}=Math
const tau=2*PI
const pearl='#fff6d8'

export function lyricArt(d,width,height,t,design){
  const {c,group,star,glow,random,oval,path}=d
  const {style,motion,mark,symbol,colors}=design
  const [night,mid,light,gold]=colors
  const size=Math.max(.62,Math.min(width/375,height/325,1.32))
  const w=width/size,h=height/size
  c.scale(size,size)
  const short=height<135
  const floral=['lilac','poppy','spring'].includes(style)||motion==='leaf'||motion==='petal'
  const sky=style==='orbit'||style==='moon'||(!style&&motion==='cosmos')
  const waves=motion==='foam'||style==='rail'
  const foil=style==='velvet'||style==='paper'||motion==='paper'
  const x=w-39,y=18.5+sin(t*.38)

  if(!short){
    // A fine chain with the song's own engraving in the upper margin.
    glow(x,y,87,light+'60')
    group(x,y,0,.81,()=>{
      path('M-245-28 Q-86 0 0 0 Q26-1 50-17',null,gold+'8a',.8)
      path('M-186-32 Q-60 2 0 5 Q36 4 55-12',null,light+'7a',.65)
      star(-62,-3.5,4+sin(t*.64),pearl)
      oval(-81,-6,1.4,1.4,gold)
      oval(25,-3.6,1.5,1.5,pearl)
      glow(0,0,29,gold+'73')
      if(design.cut)return charm(d,0,1,.48,t,design)
      oval(0,0,16,16,night+'a6',gold+'9c',.7)
      oval(0,0,19,19,null,light+'80',.55)
      if(mark==='lilac'){
        group(-1,-1,-.5,1,()=>path('M0-10A10 10 0 1 1-10 3A8.8 8.8 0 0 0 0-10',pearl))
        star(-7,-7,3,gold)
      }else{
        c.lineWidth=1.6
        c.strokeStyle=pearl
        c.stroke(symbol)
      }
      const a=-.66+.14*sin(t*.4)
      star(19*cos(a),19*sin(a),4.2,pearl)
    })
  }

  // The bottom of the page has a different silhouette for each material.
  group(0,h,0,1,()=>{
    glow(w*.08,-5,115,mid+'a6')
    if(design.cut&&!short)return vintageMargin(d,w,t,design)
    if(design.glyph&&!short)return archiveMargin(d,w,t,design)
    if(short||waves||floral||motion==='meter'||style==='pulse'){
      currents(d,w,t,colors,waves,short)
    }else if(sky){
      group(.27*w,53,-.13,1,()=>{
        for(let i=0;i<4;i++){
          const rx=w*(.54+i*.095),ry=67+i*6
          oval(0,0,rx,ry,null,i===2?gold+'a0':light+'7c',.75)
          const a=-1.98+i*.32+.08*sin(t*.23+i)
          star(rx*cos(a),ry*sin(a),3+i,pearl)
        }
      })
    }else if(foil){
      for(const direction of [-1,1])group(direction===1?0:w,0,0,1,()=>{
        c.scale(direction,1)
        path('M8-105V-45Q45-45 45-8H'+w*.5,null,gold+'be',.75)
        path('M13-71V-13H'+w*.43+'M8-60L60-8M12-63L63-12',null,light+'9b',.75)
        path('M27-34L32-27L27-20L22-27Z',gold+'86',pearl,.6)
        star(27,-27,5+sin(t*.42),pearl)
      })
      star(w*.5,-8,5,gold)
    }else currents(d,w,t,colors,false,false)

    if(short)return
    if(floral)branches(d,w,t,design)
    else if(style==='snow'||motion==='snow'){
      for(let i=0;i<26;i++){
        const x=random()*w,s=.23+random()*.63*Math.abs(2*x/w-1)
        group(x,2,0,s,()=>path('M0-80L-15-39H-9L-22-18H-15L-29 0H29L15-18H22L9-39H15Z',mid,light,1.2))
      }
    }else if(motion==='meter'||style==='pulse'){
      for(let x=1;x<w;x+=4){
        const level=4+(12+9*sin(.08*x+t*.6))*random()
        d.rect(x,-level,1.6,level,x%12===1?gold+'88':light+'9a')
      }
    }
  })

  if(short)return
  // Slow motion stays within the outer margins, including while scrubbing.
  for(let i=0;i<16;i++){
    const z=random(),phase=random()*tau
    const x=(i%2?w:0)+(i%2?-1:1)*(4+random()**2*36+4*sin(phase+t*.21))
    const v=(random()+t*(.014+z*.014))%1
    const y=(floral||motion==='snow'?v:1-v)*(h+32)-16
    const color=i%3?light:gold
    if(floral&&i%3===0){
      group(x,y,phase+t*.31,.65+z*.55,()=>path('M-5 1Q0-6 7-2Q1 5-5 1',color+'db'))
    }else if(waves&&i%3===0)oval(x,y,2+z*3,2+z*3,null,color+'c7',.75)
    else if(i%4===1)star(x,y,2+z*3+sin(t*.65+phase),pearl)
    else oval(x,y,1.2,1.2,color)
  }
}

function currents(d,w,t,[night,mid,light,gold],waves,short){
  const count=waves?6:3
  for(let j=0;j<count;j++){
    const y=short?-5:-12-j*4
    const amplitude=short?3:waves?8:11
    const wavelength=waves?31:73
    const {c}=d
    c.beginPath()
    for(let x=0;x<=w+3;x+=3){
      const phase=x/wavelength+j*.57+t*(waves ? .37 : .18)
      c.lineTo(x,y+amplitude*sin(phase)+3*sin(phase*1.7+j))
    }
    c.lineWidth=j===1?1:.75
    c.strokeStyle=j===1?gold+'b0':light+'75'
    c.stroke()
    if(waves){
      c.lineTo(w,0)
      c.lineTo(0,0)
      c.fillStyle=d.linear(0,y,0,0,mid+'4a',night+'22')
      c.fill()
    }
  }
}

// Cache the flower clusters on the current design. Only their sway and the
// few loose petals change during playback.
function branches({group,c},w,t,design){
  design.sprigs??=[sprig(design,0),sprig(design,1)]
  design.sprigs.forEach((image,i)=>{
    const side=i?-1:1
    group(i?w+4:-4,5,.018*sin(t*.36+side),i ? .55 : .72,()=>{
      c.scale(side,1)
      c.drawImage(image,0,-110,130,110)
    })
  })
}

function sprig({style,colors,seed},i){
  const image=document.createElement('canvas')
  image.width=260
  image.height=220
  const {group,c,random,oval,linear,path}=painter(image,seed+i)
  c.setTransform(2,0,0,2,0,image.height)
  const [night,mid,light,gold]=colors
  const lilac=style==='lilac'
  path('M0 4Q6-35 38-76M0 0Q45-7 94-30M12-9Q35-19 57-45',null,light+'bc',1.2)
  for(let i=0;i<11;i++){
    const x=random()*69,y=-random()*(58-x*.6)
    group(x,y,(i%2?-.55:1.12)+random()*.3,.5+random()*.8,()=>{
      path('M0 0Q-14-13 0-33Q13-16 0 0',linear(0,-32,0,0,light+'a6',mid,night),light+'95',.55)
      path('M0 0L0-30',null,gold+'8a',.55)
    })
  }
  for(const [x,y,a] of [[30,-68,.23],[57,-44,.76],[86,-26,1.22],[14,-28,-.23]]){
    group(x,y,a,1,()=>{
      const count=lilac?16:3
      for(let i=0;i<count;i++){
        const py=random()*32-18,px=(random()-.5)*(24+.45*py)
        group(px,py,random()*tau,(lilac ? .44 : .88)+random()*.5,()=>{
          const n=lilac?4:5
          const color=random()<.45?light:gold
          for(let k=0;k<n;k++)group(0,0,k*tau/n,1,()=>{
            path('M0 0C-8-4-3-12 0-9C4-12 7-5 0 0',linear(0,-10,0,0,color,light,mid),gold+'92',.5)
          })
          oval(0,0,1.25,1.25,pearl)
        })
      }
    })
  }
  return image
}
