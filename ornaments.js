import {buttonFor} from './play-keys.js'
import {cutPin,enamel,charm,vintageHeader,vintageRail} from './vintage-controls.js?v=25'
import {archiveHeader,archiveRim,archiveRail} from './archive-decoration.js'
import {painter} from './artwork.js?v=25'
import {drawMotif} from './motifs.js?v=25'
import {lyricArt} from './lyric-art.js?v=25'

// Line engravings in a 20-unit square. The same stamp marks the play
// medallion, the moving position on the timeline and its smaller waypoints.
const engravings={
  planet:'M7 0A7 7 0 1 0-7 0A7 7 0 1 0 7 0M5-5C21-9-9 8-10 5Q-11 4-6 2',
  twins:'M-1-2A4 4 0 1 0-9-2A4 4 0 1 0-1-2M9 2A4 4 0 1 0 1 2A4 4 0 1 0 9 2M-7 7L7-7',
  sail:'M-9 4H9L5 8H-6ZM-1 1V-9L-7 1ZM2 1V-6L7 1Z',
  bow:'M0 0C-13-16-13 5 0 0C13-16 13 5 0 0Q-2 6-6 8M0 0Q2 6 6 8',
  book:'M0-4Q-4-7-9-6V6Q-4 5 0 8Q4 5 9 6V-6Q4-7 0-4V8',
  maple:'M0-9L3-3L7-5L6 0L10 1L4 5H0V10V5H-4L-10 1L-6 0L-7-5L-3-3Z',
  film:'M-9-7H9V7H-9ZM-9-4H9M-9 4H9M-4-4V4M4-4V4',
  rose:'M0 1Q5-1 1-5Q-5-6-6-1Q-9 6 0 9Q9 7 8-1Q8-7 3-8Q-4-10-7-4Q-10 2-4 5Q3 8 6 2Q9-4 2-6',
  tile:'M0-10L10 0L0 10L-10 0ZM-4-4H4V4H-4Z',
  gem:'M-9-3L-5-7H5L9-3L0 9ZM-9-3H9M0 9L-4-3L0-7L4-3Z',
  seed:'M-7 9Q0 4 1-3M-4-7Q-5 0 1-3Q8-2 7-7M1-3V-9M-5 7Q-6 2-9 1',
  feather:'M-7 10L4-4M-4 6Q-8-6 8-9Q9-3 5 0L1 1L4 2Q1 6-4 6Z',
  heart:'M0 9C-18-4-6-13 0-5C6-13 18-4 0 9Z',
  crown:'M-7 5L-9-5L-4 0L0-8L4 0L9-5L7 5ZM-6 8H6',
  mask:'M-8-7Q0-4 8-7Q10 6 0 9Q-10 6-8-7ZM-6-1L-3 0M6-1L3 0M-3 4Q0 6 3 4',
  clock:'M8 0A8 8 0 1 0-8 0A8 8 0 1 0 8 0M0-5V0L4 2',
  crystal:'M0-10V10M-9-5L9 5M9-5L-9 5M-3-8L0-5L3-8M-3 8L0 5L3 8',
  wings:'M0 2Q-11-13-9-1Q-7 3-3 3Q-8 9 0 4Q8 9 3 3Q7 3 9-1Q11-13 0 2Z',
  seal:'M-9-6H9V6H-9ZM-9-6L0 1L9-6M-9 6L-3 0M9 6L3 0',
  moon:'M4-9A9 9 0 1 0 9 4A8 8 0 0 1 4-9ZM5-5V0M2-2H8',
  lilac:'M-3-4C-4-12 4-12 3-4C10-8 13 0 5 2C11 8 3 12 0 5C-3 12-11 8-5 2C-13 0-10-8-3-4Z',
  pulse:'M-10 1H-6L-3-5L0 8L3-9L6 1H10',
  token:'M9 0A9 9 0 1 0-9 0A9 9 0 1 0 9 0M0-6L4 0L0 6L-4 0Z',
  bud:'M0 6Q-9 5-9-5Q-2-4 0 4Q2-4 9-5Q9 5 0 6V10M-4-4L0-9L4-4',
  star:'M0-10L2-3L9-3L4 1L6 8L0 4L-6 8L-4 1L-9-3L-2-3Z',
  cassette:'M-9-6H9V6H-9ZM-5 6L-3 2H3L5 6M-2-1A2 2 0 1 0-6-1A2 2 0 1 0-2-1M6-1A2 2 0 1 0 2-1A2 2 0 1 0 6-1',
  cup:'M-8-6H5Q6 6-1 6Q-8 6-8-6ZM5-4Q13-6 9 1L5 2M-7 9H6',
  wave:'M-10 5C-2 7-7-10 9-6Q-1-3 6 2Q10 5 9 5Q4 7 0 4Q-5 7-10 5Z',
  fluke:'M0-2Q-4-6-10-6Q-10 1-3 2L0 8L3 2Q10 1 10-6Q4-6 0-2Z',
  note:'M-5 5V-5L6-8V3M-5 5A3 2.5 0 1 0-11 5A3 2.5 0 1 0-5 5M6 3A3 2.5 0 1 0 0 3A3 2.5 0 1 0 6 3'
}
const defaults={cosmos:'planet',petal:'lilac',snow:'crystal',paper:'seal',meter:'pulse',leaf:'bud',foam:'wave',glow:'heart',confetti:'gem'}
const {PI,sin,cos}=Math
const tau=2*PI
const ivory='#fff8e5'
let design,views
function setup(){
  views=['headerArt','railArt','playArt','sleeveArt','lyricArt'].map(id=>document.getElementById(id))
  const observer=new ResizeObserver(()=>{
    paintOrnaments(design.frame??0,design.progress,true)
  })
  for(const canvas of views)observer.observe(canvas)
  observer.observe(document.querySelector('nav'))
  observer.observe(document.querySelector('.brand'))
}

export function setOrnaments(scene,slug,seed){
  if(!views)setup()
  const mark=scene.mark??defaults[scene.motion]??'star'
  // Recent releases retain their original rail and lyric engravings.
  const button=buttonFor(scene,slug)
  const pin=button?cutPin(button):null
  const symbol=scene.cut?pin.symbol:new Path2D(scene.glyph??engravings[mark])
  design={...scene,...pin,symbol,slug,seed,mark,progress:0}
  document.body.toggleAttribute('data-enamel',!!pin)
  document.body.dataset.mark=mark
}

function draw(canvas,drawPart,t){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const ratio=Math.min(2,devicePixelRatio)
  if(canvas.width!==Math.round(w*ratio))canvas.width=Math.round(w*ratio)
  if(canvas.height!==Math.round(h*ratio))canvas.height=Math.round(h*ratio)
  const d=painter(canvas,design.seed)
  d.c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
  d.c.clearRect(0,0,w,h)
  d.c.save()
  drawPart(d,w,h,t,design)
  d.c.restore()
}

// All decoration runs off the same clock as the lyrics. Moving the real
// range input still updates its position when animation is disabled.
export function paintOrnaments(frame,progress=design?.progress,resized=false){
  if(!design)return
  const [header,rail,play,sleeve,lyrics]=views
  const redraw=resized||frame!==design.frame
  const moved=design.progress!==progress
  design.progress=progress
  if(!redraw&&!moved)return
  const t=frame/20
  if(redraw){
    design.frame=frame
    draw(header,panorama,t)
    draw(play,medallion,t)
    draw(sleeve,medallion,t)
    // The softer movement behind the text needs fewer frames than the controls.
    const lyricFrame=Math.floor(frame/2)
    if(resized||design.lyricFrame!==lyricFrame){
      design.lyricFrame=lyricFrame
      draw(lyrics,lyricArt,lyricFrame/10)
    }
  }
  if(redraw||moved)draw(rail,timeline,t)
}

function stamp(d,x,y,r,color,turn=0,width=1.8){
  d.group(x,y,turn,r/10,()=>{
    d.c.strokeStyle=color
    d.c.lineWidth=width
    d.c.stroke(design.symbol)
  })
}


function panorama(d,w,h,t){
  const {c,rect,linear,glow,star,random,oval,group}=d
  const {colors,slug,style,motion}=design
  const [dark,mid,light,gold]=colors
  const brand=document.querySelector('.brand').getBoundingClientRect()
  const nav=document.querySelector('nav').getBoundingClientRect()
  // Compose around the clear space between the brand and navigation links.
  const gap=nav.left-brand.right
  const compact=gap<110
  const scale=h/72
  const span=w/scale
  const cx=gap<28?span*.5:(nav.left+brand.right)*.5/scale
  c.scale(scale,scale)
  rect(0,0,span,72,linear(0,0,0,72,dark,mid,dark))
  group(cx,44,0,1,()=>{
    c.scale(5,1)
    glow(0,0,82,light+'72')
  })
  for(let i=0;i<span/7;i++){
    const x=random()*span,y=random()*70
    if(i%12===0)star(x,y,2+random()*3+sin(i+t)*1.2,ivory)
    else oval(x,y,.65,.65,i%3?light:ivory)
  }
  const train=style==='lilac'||style==='rail'
  const sea=motion==='foam'
  const botanical=style==='poppy'||style==='spring'
  if(design.cut)vintageHeader(d,span,cx,t,design)
  else if(design.glyph)archiveHeader(d,cx,t,design)
  else if(train)railway(d,span,cx,t,compact)
  else if(sea)water(d,span,cx,t)
  else if(style==='orbit'||style==='moon'){
    for(let j=0;j<5;j++){
      const rx=125+j*65,ry=20+j*8
      group(cx,36,-.09+j*.05,1,()=>{
        oval(0,0,rx,ry,null,gold+(j%2?'88':'50'),.7)
        const a=t*(.11+j*.018)+j*2
        star(rx*cos(a),ry*sin(a),j%2?5:3,ivory)
      })
    }
  }else if(style==='velvet'||style==='paper'){
    // Foil fan and letterpress rules, with fine perforations along the edges.
    for(const side of [-1,1])group(cx,36,0,1,()=>{
      c.scale(side,1)
      for(let i=0;i<11;i++){
        const base=(i-5)*(style==='velvet'?4:5)
        const top=style==='velvet'?base*6:base-22
        d.path('M44 '+base+' L440 '+top,null,gold+'67',.7)
      }
      for(let x=64;x<span/2;x+=24){
        oval(x,26,1,1,light+'88')
        if(x%72===16)stamp(d,x,1,6,gold+'bd')
      }
    })
  }else{
    for(let i=0;i<7;i++){
      c.beginPath()
      for(let x=0;x<=span;x+=3){
        const y=36+sin((x-cx)/61+t*.7+i*.24)*(14+i*3)+8*sin(x/107-t*.25)
        c.lineTo(x,y)
      }
      c.lineWidth=i===3?1:.65
      c.strokeStyle=i===3?gold+'b3':light+'7c'
      c.stroke()
    }
  }
  if(botanical||style==='lilac')blossoms(d,cx,style==='lilac'?190:118)
  if(style&&style!=='lilac'){
    // The main subject is drawn as vector geometry at header scale.
    const size=design.cut||design.glyph ? .133 : (sea||style==='rail'||style==='snow') ? .119 : .145
    const y=style==='moon'?267:style==='rail'?230:style==='spring'?195:325
    group(cx,36,0,compact?size*.82:size,()=>{
      c.translate(-855,-y)
      drawMotif(d,slug,design,t,true)
    })
  }else if(!style){
    glow(cx,36,42,light+'88')
    stamp(d,cx,36,20,ivory,0,1)
  }
  for(let i=0;i<span/43;i++){
    const x=(random()*span+t*(4+random()*10))%span
    const y=(random()*94+(t*(2+i%4))%94)%94-11
    const a=i+t*.64
    if(botanical||motion==='petal'||motion==='leaf'){
      group(x,y,a,.5+random()*.7,()=>d.path('M-5 0Q0-5 6-2Q2 4-5 0',i%3?light:gold))
    }else if(sea)oval(x,72-y,1+i%5,1+i%5,null,ivory+'89',.8)
    else star(x,72-y,1.8+i%4,ivory+'c0',a)
  }
  // Shading is tied to actual text widths, including when labels collapse.
  if(compact&&gap<28)rect(0,0,span,72,linear(0,0,0,72,dark+'49',dark+'dc',dark+'38'))
  else{
    const left=brand.right/scale,right=nav.left/scale
    const shadow=compact?dark+'99':dark+'f2'
    rect(0,0,cx,72,linear(left,0,cx,0,shadow,dark+'33',dark+'00'))
    rect(cx,0,span-cx,72,linear(cx,0,right,0,dark+'00',dark+'33',shadow))
  }
  rect(0,71,span,1,linear(0,0,span,0,gold+'00',gold+'a0',light+'00'))
}

function railway(d,w,cx,t,compact){
  const {group,rect,glow,path,linear,star,random}=d
  const [night,mid,light,gold]=design.colors
  rect(0,0,w,72,linear(0,0,0,71,night+'44',mid+'88',light+'7c',gold+'94'))
  for(let i=0;i<2;i++){
    const x=cx+108-((t*23+i*216)%420),y=13+i*7+(cx+108-x)*.069
    path('M'+x+' '+y+'l115-24',null,linear(x,y,x+115,y,ivory,ivory+'00'),.85)
    star(x,y,3,ivory)
  }
  for(let i=0;i<2;i++){
    let ridge='M0 72'
    for(let x=0;x<w+8;x+=7)ridge+='L'+x+' '+(49+sin(x/52+i*1.6)*5+i*5-random()*3)
    path(ridge+'V72Z',i?night+'94':mid+'c3')
  }
  if(design.style==='lilac')group(cx+(compact?0:45),22,-.55,1,()=>{
    glow(0,0,32,gold+'bb')
    path('M0-12A12 12 0 1 1-11 4A10 10 0 0 0 0-12',ivory)
    star(7,-10,4,ivory)
  })
  for(let x=0;x<w;x+=107){
    rect(x,38,1.3,24,night)
    group(x,41,0,1,()=>path('M0 0Q55 8 107 0M0 4Q46 11 107 4',null,night+'d9',.7))
  }
  rect(0,60,w,3,night)
  for(let x=0;x<w;x+=50)group(x,62,0,1,()=>path('M0 10V0L21 10M50 0L29 10',null,night,2))
  for(let i=-3;i<=3;i++){
    const x=(t*14+i*60+480)%960-480
    group(cx+x,48,0,1,()=>{
      path('M-26 0H25Q29 0 29 11H-29Q-29 0-26 0',linear(0,0,0,11,light,mid,night),night,1)
      for(let j=0;j<10;j++)rect(-25+j*5.2,3,3.6,4,j%4?gold:ivory)
      rect(-25,8,50,.6,light)
      if(i===3){glow(29,7,18,gold);star(29,7,4,ivory)}
    })
  }
}

function blossoms(d,cx,offset){
  const {c,group,path,random,oval}=d
  const [night,mid,light,gold]=design.colors
  for(const side of [-1,1])group(cx+side*offset,70,0,1,()=>{
    c.scale(side,1)
    for(let i=0;i<13;i++){
      const x=8+random()*246,y=-7-random()*51
      path('M'+(x+62)+' 13Q'+(x+22)+' -6 '+x+' '+y,null,night+'af',1.2)
      group(x,y,random()*4,.52+random(),()=>{
        const color=[light,gold,mid,ivory][i%4]
        for(let k=0;k<5;k++)group(0,0,k*tau/5,1,()=>{
          path('M0 0Q-6-6-2-9Q0-10 1-8Q8-7 0 0',color+'d9',gold+'a8',.4)
        })
        oval(0,0,1.6,1.6,gold)
      })
    }
  })
}

function water(d,w,cx,t){
  const [night,mid,light,gold]=design.colors
  const {rect,linear,random,group,path}=d
  rect(0,0,w,72,linear(0,0,0,72,night+'88',mid+'66',light+'a0',mid))
  for(let i=0;i<6;i++){
    const y=47+i*5
    group(sin(t*.55+i)*26-65,y,0,1,()=>{
      path('M0 3q16-6 32 0'+'t32 0'.repeat(Math.ceil(w/32)+4)+'v10H0Z',i>3?night:mid,light+'aa',.8)
    })
    for(let j=0;j<14;j++)rect(cx+(random()-.5)*(100+i*41)+sin(t+j)*8,y+random()*5,5+random()*15,.75,gold+'bd')
  }
}


function medallion(d,w,h,t){
  if(design.outline)return enamel(d,w,h,t,design)
  const {c,group,oval,star,linear,radial,path}=d
  const {colors,style,motion,mark}=design
  const [night,mid,light,gold]=colors
  const floral=['petal','leaf'].includes(motion)||style==='poppy'
  const jewel=style==='velvet'||style==='paper'
  const space=['orbit','moon'].includes(style)
  const glass=c.canvas.id==='sleeveArt'
  const turn=t*.12
  c.translate(w/2,h/2)
  c.scale(w/100,h/100)
  const metal=linear(-30,-31,31,34,gold,ivory,light,gold,ivory)
  const rim=glass?ivory+'d9':metal
  if(!glass){
    oval(0,0,35,35,radial(-11,-19,59,ivory,light,light,mid),rim,1)
    oval(0,0,32,32,null,mid+'79',.9)
    oval(0,0,31,31,null,ivory+'ab',.65)
  }
  if(design.glyph)archiveRim(d,t,design,rim)
  else if(floral){
    const n=mark==='lilac'?8:mark==='bud'?5:12
    for(let i=0;i<n;i++)group(0,0,turn+i*tau/n,1,()=>{
      path('M-13-33Q-9-44-4-44L0-42Q6-49 13-33Q0-37-13-33Z',light+'56',rim,.84)
      oval(0,-39,1.6,1.6,ivory)
    })
  }else if(space){
    group(0,0,-.5+.26*sin(t*.6),1,()=>{
      oval(0,0,49,25,null,rim,1)
      oval(0,0,47,27,null,ivory+'82',.8)
      star(49*cos(turn),25*sin(turn),5,ivory)
    })
  }else if(jewel){
    const n=mark==='token'?24:12
    for(let i=0;i<n;i++)group(0,0,turn+i*tau/n,1,()=>{
      path('M-8-35L0-44L8-35Z',i%2?light+'50':gold+'44',rim,.7)
    })
  }else if(motion==='foam'){
    for(let i=0;i<10;i++)group(0,0,turn+i*tau/10,1,()=>{
      path('M-13-37Q4-49 13-37Q9-40 4-36',light+'58',rim,1)
      oval(-4,-44,1.4,1.4,gold)
    })
  }else{
    for(let i=0;i<56;i++)group(0,0,i*tau/56,1,()=>{
      const tip=39+2*cos(i*.55+t*2)+(i%4?0:3)
      path('M0-36V-'+tip,null,rim,1.3)
    })
  }
  oval(0,0,37,37,null,rim,.84)
  for(const sign of [-1,1]){
    const x=sign*38
    oval(x,0,8.3,8.3,night,rim,.9)
    stamp(d,x,0,5.8,ivory,0,2.1)
    star(-sign*20,sign*31,4.8+sin(turn*8),ivory)
  }
}

function timeline(d,w,h,t){
  const {c,rect,oval,glow,star,linear,group,random}=d
  const {colors,motion,mark,progress,style}=design
  const [night,,light,gold]=colors
  // Extra backing pixels at the ends keep the playhead glow clear of the time labels.
  c.translate(10,0)
  w-=20
  const x=12+(w-24)*progress
  const ink=linear(0,0,w,0,light,ivory,gold,light)
  const tide=motion==='foam'
  const pulse=motion==='meter'||mark==='cassette'
  const stars=motion==='cosmos'
  c.translate(0,h/2)
  rect(0,-1,w,2,light+'59')
  rect(0,-1.6,x,3.2,ink)
  if(design.cut)vintageRail(d,w,x,t,design)
  else if(design.glyph)archiveRail(d,w,x,t,design)
  else if(pulse){
    for(let i=0;i<w;i+=3){
      const r=1+Math.abs(sin(i/22+t)*cos(i/35))*random()*10
      rect(i,-r,1.5,2*r,i<x?light:light+'88')
    }
  }else if(style==='rail'||mark==='film'){
    for(let i=2;i<w;i+=7){
      const color=i<x?gold:light+'aa'
      if(mark==='film'){
        rect(i,-6,3,2,color)
        rect(i,4,3,2,color)
      }else rect(i,-3,.8,6,color)
    }
  }else if(style==='velvet'||style==='paper'){
    const cuts=style==='velvet'?24:7
    const count=Math.ceil(w/cuts)
    for(let i=0;i<count;i++){
      const a=w*i/count,b=w*(i+1)/count
      if(style==='velvet'){
        const y=3.5+sin(i*.7+t)
        d.path('M'+a+' 0L'+(a+b)/2+' '+y+'L'+b+' 0L'+(a+b)/2+' '+(-y)+'Z',null,i%2?gold+'70':light+'93',.8)
      }else rect(a,-4,b-a-3,.8,i%3?light+'a1':gold+'ac')
    }
  }else if(stars){
    for(let i=0;i<3;i++)oval(w*.5,0,w*(.3+i*.078),4+2*i+sin(t+i),null,i%2?light+'99':gold+'55',.7)
  }else{
    for(let j=0;j<3;j++){
      c.beginPath()
      for(let i=0;i<=w;i+=2){
        const amp=(tide?6:4)*sin(i*PI/w)
        const y=amp*sin(i/(tide?18:42)+t*(j+2)*.3+j*2.1)
        c.lineTo(i,y)
      }
      c.strokeStyle=(j===1?gold:light)+(tide?'89':'63')
      c.lineWidth=.8
      c.stroke()
    }
  }
  const steps=Math.max(3,Math.round(w/87))
  for(let i=1;i<steps;i++){
    const u=w*i/steps
    if(Math.abs(u-x)<22)continue
    if(i%2===1){
      oval(u,0,6,6,night+'cb')
      stamp(d,u,0,5.6,u<x?ivory:light,0,2.3)
    }else star(u,0,4,gold)
  }
  for(let j=0;j<w/16;j++){
    const u=(random()*w+t*4)%w
    const y=sin(random()*tau+t*.9)*7
    if(j%8===0||stars&&j%3===0)star(u,y,1.8+random()*2,ivory+'d6')
    else oval(u,y,.75,.75,light+'bb')
  }
  if(design.cut){
    glow(x,0,15,light+'a3')
    return charm(d,x,0,.28,t,design)
  }
  group(x,0,0,1,()=>{
    glow(0,0,15,light+'a3')
    oval(0,0,10,10,night,ink,1.2)
    oval(0,0,8.5,8.5,linear(-5,-7,5,7,ivory,light,gold))
    stamp(d,0,0,6.6,night,0,2)
    star(9*cos(t*.9-.85),9*sin(t*.9-.85),3.5,ivory)
  })
}
