import {debutBorder,debutRail} from './debut-art.js'
// The two buttons, playhead and lyric pendant share the same die-cut.
const {sin,cos,PI}=Math
const silk='#fff9e8'

export function cutPin({cut,inlay,inset}){
  const outline=new Path2D(cut)
  const engraving=new Path2D(inlay)
  const small=new Path2D()
  small.addPath(outline,new DOMMatrix().scale(.21))
  return {outline,engraving,insert:inset?new Path2D(inset):null,symbol:small}
}

export function enamel(d,w,h,t,design){
  const {outline,engraving,colors,motion,style}=design
  const [dark,mid,light,gold]=colors
  const {c,linear,radial,star,rect,group,glow}=d
  c.translate(w/2,h/2)
  c.scale(w/100,h/100)
  const metal=linear(-31,-32,28,31,gold,silk,mid,gold,silk,light,mid,silk)
  const edge=(color,width)=>{
    c.strokeStyle=color
    c.lineWidth=width
    c.stroke(outline)
  }
  const phase=t*(motion==='meter' ? 1.25 : .6)
  // The physical hit area stays stationary as light moves across the enamel.
  glow(0,1,49,light+'68')
  group(0,2.3,0,1,()=>{
    edge(dark+'cc',4.5)
    edge(linear(-40,0,40,0,mid,gold,mid,light,mid),3)
  })
  edge(metal,4)
  edge(dark+'d0',1.85)
  c.fillStyle=radial(-7,-8,52,silk,style==='deco'?gold:light,light,mid,dark)
  c.fill(outline,'evenodd')
  group(0,0,0,1,()=>{
    c.clip(outline,'evenodd')
    const shine=60*sin(phase)
    rect(-48,-48,96,96,linear(shine-18,-15,shine+22,9,silk+'00',silk+'91',silk+'00',gold+'47',silk+'00'))
    edge(mid+'7c',6)
    edge(silk+'ee',2)
    group(0,0,0,.87,()=>edge(gold+'9f',.86))
  })
  if(design.insert){
    c.fillStyle=linear(-29,-29,30,33,mid,gold,mid,light,dark)
    c.fill(design.insert)
    c.lineWidth=1
    c.strokeStyle=silk+'df'
    c.stroke(design.insert)
    if(style==='yarn'){
      group(0,0,0,.78,()=>{
        c.setLineDash([2.5,3])
        edge(mid+'ba',1.1)
      })
    }
  }
  // Engraving is a separate path so it can extend outside the glazed edge.
  c.strokeStyle=dark+'cc'
  c.lineWidth=2.15
  c.stroke(engraving)
  c.translate(0,-.68)
  c.strokeStyle=silk
  c.lineWidth=1
  c.stroke(engraving)
  star(-26,-21,4.9+2.4*sin(phase),silk,.35)
  star(29,16,3.5+2*cos(phase),silk,.25)
}

export function charm(d,x,y,k,t,{outline,colors,engraving}){
  const [dark,mid,light,gold]=colors
  d.group(x,y,.06*sin(t*.8),k,()=>{
    const {c,linear,star}=d
    c.fillStyle=linear(-17,-31,26,30,gold,silk,light)
    c.strokeStyle=dark
    c.lineWidth=8
    c.stroke(outline)
    c.fill(outline,'evenodd')
    c.strokeStyle=mid
    c.lineWidth=4
    c.stroke(engraving)
    c.lineWidth=2.4
    c.strokeStyle=silk
    c.stroke(outline)
    star(-22,-16,8+4*sin(t),silk)
  })
}

function note(d,x,y,turn,k,color){
  d.group(x,y,turn,k,()=>{
    d.oval(0,0,3.8,2.6,color)
    d.path('M3 0V-14Q12-10 10-6Q9-9 3-9',color,color,1.4)
  })
}

export function vintageRail(d,w,x,t,design){
  const {group,rect,c,oval,path,star}=d
  const {style,colors,motion,seed}=design
  const [dark,,light,gold]=colors
  const size=16+Math.abs(seed%8)
  const beat=motion==='meter'?1.9:.65
  if(design.debut)debutRail(d,w,x,t,design)
  else if(style==='piano'||style==='film'||style==='mail'||style==='radio'){
    const pitch={piano:8,film:12,mail:14,radio:4}[style]
    for(let u=0,i=0;u<w;u+=pitch,i++){
      const tone=(u<x?gold:light)+(u<x?'cb':'87')
      const r=sin(u/size+t*beat)
      if(style==='piano'){
        const a=i%7
        rect(u,-3,7,8+2*r,tone)
        if(a!==2&&a!==6)rect(u+5,-6,4,7,dark)
        if(i%11===4)note(d,u,3,.3,.78,silk)
      }else if(style==='film'){
        rect(u,-7,5,3,tone)
        rect(u,4,5,3,tone)
        if(i%4===0)rect(u+7,-7,1,14,tone)
      }else if(style==='mail'){
        group(u,0,-.58,1,()=>rect(-2,-5,4,10,i%2?gold+'ba':light+'9c'))
      }else{
        const h=1+9*Math.abs(r*cos(t*.62+u/9))
        rect(u,-h,1.6,2*h,tone)
      }
    }
  }else if(style==='deco'){
    for(let i=0;i<w;i+=size){
      const y=4+sin(i*.06+t*beat)*2
      group(i,0,0,1,()=>{
        const tile='M0 0L'+size/2+' '+(-y)+'L'+size+' 0L'+size/2+' '+y+'Z'
        path(tile,i<x?gold+'32':null,i<x?silk+'de':gold+'a1',.8)
        if(i%(size*4)===0)star(0,0,5+sin(i+t),silk)
      })
    }
  }else{
    for(let j=0;j<3;j++){
      c.beginPath()
      for(let u=0;u<=w;u+=3){
        const a=u/size+t*beat+j*1.6
        const y=style==='crystal'?Math.asin(sin(a))*4:sin(a)*(3+j)
        c.lineTo(u,y)
      }
      c.lineWidth=j===1?1.3:.7
      c.strokeStyle=(j===1?gold:light)+'90'
      c.stroke()
    }
    for(let u=12;u<w;u+=size+12){
      const y=5*sin(u/size+t*beat)
      if(motion==='petal'||motion==='leaf')group(u,y,t*.32+u,1,()=>oval(0,0,1.8,4,gold))
      else if(motion==='foam')oval(u,y,2.5,2.5,null,silk,.9)
      else if(style==='hearts'||style==='lights')group(u,y,0,.5,()=>path('M0 7Q-15-5-6-7Q-2-8 0-4Q3-10 7-6Q12-3 0 7',gold))
      else star(u,y,3+sin(u+t),silk)
    }
  }
  // A fine tracer keeps the played part legible above every pattern.
  rect(0,-.8,x,1.6,d.linear(0,0,w,0,silk,gold,silk))
}

// Friezes follow the edges of both the sticky header and the lyric sheet.
export function frieze(d,w,t,design){
  const {c,group,rect,path,oval,star,random}=d
  const {style,colors,seed}=design
  const [dark,mid,light,gold]=colors
  const span=Math.min(540,w)
  if(design.debut)return debutBorder(d,span,t,design)
  const step=25+Math.abs(seed%12)
  const sway=sin(t*.31)
  group(0,0,0,1,()=>{
    if(style==='deco'){
      for(let i=0;i<12;i++){
        const y=i*2.85-15
        const x=47+5*Math.abs(i-5)
        path('M0 0L'+x+' '+y+'L'+(x+16)+' '+y+'L'+(x+29)+' '+(y*1.6)+'H'+span,null,i%3?gold+'83':silk+'9b',.8)
      }
      for(let i=110;i<span;i+=step*2)group(i,0,0,1,()=>{
        path('M-12 0L0-17L12 0L0 17Z',dark,gold,1)
        star(0,0,5+sin(i+t)*2,silk)
      })
    }else if(style==='piano'){
      for(let j=0;j<5;j++){
        const h=7*j-14
        path('M0 '+h+'C150 '+(h+56*sway)+' 270 '+(h-64*sway)+' 540 '+h,null,gold+'8a',.9)
      }
      for(let i=21;i<span;i+=step*1.45)note(d,i,5+sin(i+t*.35)*8,.19,.84+random()*.54,i%3?gold:silk)
    }else if(style==='film'||style==='mail'){
      c.rotate(.036*sway)
      for(let i=0;i<span;i+=16){
        if(style==='film'){
          for(const y of [-17,14])rect(i,y,9,5,gold+'98')
          if(i%80===0)rect(i,-10,.9,22,light)
        }else group(i,0,.4,1,()=>rect(0,-6,9,12,i%32===0?gold+'84':light+'94'))
      }
      if(style==='mail')for(let i=0;i<3;i++)path('M0 '+(i*4-19)+'q27-8 54 0t54 0t54 0t54 0t54 0',null,gold+'be',1)
    }else if(style==='radio'){
      for(let u=0;u<span;u+=5){
        const h=2+Math.abs(24*sin(t+u/step)*cos(u/15-t*.7))
        rect(u,-h,2,h*2,u%3?gold+'8d':light+'be')
      }
      for(let i=0;i<5;i++)oval(0,0,38+i*25+8*sway,20+i*14,null,light,.74)
    }else if(style==='castle'||style==='crystal'){
      for(let u=0;u<span;u+=step*2){
        group(u,0,0,1,()=>{
          const y=11+sin(u+t*.48)*6
          path('M0 '+(-y)+'Q'+step+' '+(28+y)+' '+(step*2)+' '+(-y),null,gold+'a5',.87)
          rect(step,14,1,8,light)
          star(step,22,5,gold)
          if(style==='crystal')for(let j=0;j<6;j++)group(0,0,j*PI/3+t*.16,1,()=>path('M0 0V-16M-4-12L0-8L4-12',null,silk,1))
          else path('M-5 0L0-14L5 0L0 13Z',light+'97',gold,1)
        })
      }
    }else{
      for(let j=0;j<5;j++){
        c.beginPath()
        for(let u=0;u<=span;u+=3)c.lineTo(u,(10+j*3)*sin(u/(step*1.82)+t*.38+j*.28))
        c.strokeStyle=(j%2?gold:light)+'92'
        c.lineWidth=j===1?1.35:.72
        c.stroke()
      }
      for(let u=20;u<span;u+=step*1.6){
        const y=17*sin(t*.38+u/(step*1.82)+.7)
        group(u,y,sin(u+t*.31)*.4,.72+random()*.45,()=>{
          if(style==='peach'||style==='sunrise'){
            for(let j=0;j<5;j++)group(0,0,j*PI*.4,1,()=>oval(0,-6,3.6,6,gold+'dc'))
            oval(0,0,3,3,mid)
          }else if(style==='hearts'||style==='lights')path('M0 9C-20-5-5-13 0-5C7-14 18-4 0 9',light,gold)
          else star(0,0,8,silk)
        })
      }
    }
  })
}

export function vintageHeader(d,w,cx,t,design){
  for(const side of [-1,1])d.group(cx+side*39,36,0,1,()=>{
    d.c.scale(side,1)
    frieze(d,w*.58,t,design)
  })
}

export function vintageMargin(d,w,t,design){
  d.group(0,-10,0,.72,()=>frieze(d,w/.72,t,design))
  const {c,group,star}=d
  group(20,-25,.18*sin(t*.34),.65,()=>{
    c.globalAlpha=.68
    c.strokeStyle=design.colors[3]
    c.lineWidth=1.7
    c.stroke(design.outline)
    c.stroke(design.engraving)
    star(26,-21,6,silk)
  })
}
