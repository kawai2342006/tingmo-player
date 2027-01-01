// The first five sleeves. Only the static plate is drawn at cover resolution.
// The two narrow compositions share the album materials at control scale.
const {PI,sin,cos}=Math
const pearl='#fff9e7'
function staff(d,w,phase,colors,k){
  const {c,path,group,oval}=d
  const [,,light,gold]=colors
  const height=x=>k*(sin(x*6.4/w+phase)*13+cos(x*13/w+phase)*5)
  for(let j=-2;j<=2;j++){
    c.beginPath()
    for(let i=0;i<=w;i+=4)c.lineTo(i,height(i)+j*6*k)
    c.lineWidth=k*.75
    c.strokeStyle=(j%2?light:gold)+'a0'
    c.stroke()
  }
  for(let i=0;i<w/(43*k);i++){
    const x=(19+i*43)*k
    group(x,height(x)+3*k*(i%5-2),.19,k,()=>{
      oval(0,0,4,3,i%2?gold:pearl)
      path('M3 0V-16Q10-13 10-9L3-11',gold,gold,1.6)
    })
  }
}

function pine(d,x,y,k,fill,ice){
  d.group(x,y,0,k,()=>{
    d.path('M-2 0V-10H-26L-10-35H-21L-8-56H-15L0-88L15-56H8L21-35H10L26-10H2V0Z',fill)
    d.path('M-13-57L0-86L12-57L0-69ZM-19-36L-6-55L-10-42ZM5-35L23-12L13-17Z',ice)
  })
}
function sprout(d,x,y,k,a,colors){
  const [ink,mid,light,gold]=colors
  d.group(x,y,a,k,()=>{
    d.path('M0 0Q4-24-5-52',null,gold,1.8)
    for(let j=0;j<4;j++)d.group(0,-10-j*11,j%2?-.96:.91,1-j*.11,()=>{
      d.path('M0 0Q-16-15 0-30Q17-14 0 0Z',d.linear(-10,-31,12,-3,light,mid,ink),gold,1)
      d.path('M0 0V-21',null,gold,1)
    })
  })
}
function stitch(d,w,phase,color,k){
  const {c}=d
  c.beginPath()
  for(let u=0;u<=w;u+=3){
    const a=u/(k*16)+phase
    c.lineTo(u+cos(a)*13*k,sin(a)*9*k)
  }
  c.lineWidth=1.3*k
  c.strokeStyle=color
  c.stroke()
}
function bubble(d,x,y,k,col,edge,a=0){
  d.group(x,y,a,k,()=>{
    d.path('M-20-11Q-20-17-12-17H12Q20-17 20-10V5Q20 12 13 12H4L-8 20L-6 12H-13Q-20 12-20 6Z',col,edge,1.4)
    for(const k of [-1,0,1])d.oval(k*9,-2,2.5,2.5,edge)
  })
}

export function debutGround(d,{style,colors}){
  const {c,group:g,random,rect,oval,glow,path,star,linear:L}=d
  const [ink,mid,light,gold]=colors
  if(style==='score'){
    // Pleated velvet and the two layers of a brass proscenium.
    for(let i=0;i<21;i++){
      const x=i*60-30
      rect(x,0,62,675,L(x,0,x+60,0,ink+'86',light+'1e',ink+'66'))
    }
    for(const x of [0,1200])g(x,0,0,1,()=>{
      if(x)c.scale(-1,1)
      for(let j=0;j<6;j++){
        const h=j*19
        path('M0 '+(181-h)+'Q208 '+(20-h)+' 606 '+(76-h)+'L611-100H0Z',L(0,0,0,163-h*.24,mid,ink,mid),gold+'bc',1.35)
      }
      for(let j=0;j<8;j++)path('M'+(32+j*5)+' 0Q1 284 '+(95+j*6)+' 673',null,gold+'79',1.3)
    })
    for(const r of [235,244,269])oval(855,325,r,r*.97,null,gold+'7d',1.25)
    g(0,583,-.019,1,()=>staff(d,1250,random()*4,colors,3.7))
  }else if(style==='chat'){
    for(let i=0;i<64;i++)g(855,320,i*PI/32,1,()=>{
      path('M0-140L-23-1000H14Z',i%2?gold+'12':light+'16')
    })
    for(let j=0;j<42;j++)for(let i=0;i<78;i++){
      const x=i*16+(j%2)*8,y=j*17
      const r=4*Math.max(0,1-Math.min(y,675-y)/175)
      if(r>.1)oval(x,y,r,r,light+'52')
    }
    for(let j=0;j<18;j++){
      const x=j*79-26
      bubble(d,x,j%2?595+random()*56:random()*67,.75+random()*2,ink+'cc',j%3?gold:light,(random()-.5)*.6)
    }
    bubble(d,856,321,13,ink+'63',gold+'3e',-.11)
    glow(855,320,335,mid)
  }else if(style==='yarn'){
    // Crossed warp and weft, blanket stitching and a scalloped felt patch.
    for(let i=0;i<1200;i+=5){
      rect(i,0,1.4,675,pearl+'13');rect(0,i,1200,1,ink+'3a')
    }
    for(let i=0;i<30;i++)g(849,329,i*PI/15,1,()=>oval(0,-247,39,33,mid,gold+'9e',1.6))
    oval(849,329,256,256,L(639,151,1011,600,ink,mid,ink),light,2.5)
    c.setLineDash([9,6])
    oval(849,329,244,244,null,pearl,2.5)
    c.strokeRect(26,28,1148,619)
    c.setLineDash([])
    for(let i=0;i<3;i++)g(0,570+i*15,0,1,()=>stitch(d,1240,i*.48,(i?light:gold)+'c8',3))
    for(let i=0;i<32;i++)g(i*39,67+sin(i*.42)*25,.4,1,()=>path('M-6-6L6 6M-6 6L6-6',null,gold+'9d',3))
  }else if(style==='hills'){
    oval(853,298,252,252,L(0,40,0,567,gold+'6a',light+'18',ink+'51'),gold+'85',1.4)
    for(let j=0;j<3;j++)g(0,459+j*80,0,1,()=>{
      const h=95+random()*90
      path('M-48 0Q100-'+h+' 431 8T891-14T1276 41V291H-48Z',L(0,-68,0,171,[light+'a3',mid,ink][j],ink),gold+'9a',1.4)
    })
    for(let j=0;j<26;j++){
      const x=j*49+random()*25
      sprout(d,x,697,.9+random()*2,-.6+random(),colors)
      for(let i=0;i<4;i++)star(x+random()*48,530+random()*120,2+random()*7,gold)
    }
    for(let i=0;i<14;i++)g(i*97,0,0,1,()=>sprout(d,0,-12,.77+random()*.99,PI-.45,colors))
  }else if(style==='forest'){
    oval(860,300,251,251,L(0,44,0,521,pearl+'88',light+'52',mid+'29'),light+'ce',1)
    for(let j=0;j<3;j++){
      for(let i=0;i<36;i++){
        const x=i*37-18
        const height=(1+random())*(.83+Math.abs(x-600)**4/36500000000)
        pine(d,x,593+j*50,height,[mid,ink+'aa',ink][j],light+'6d')
      }
      path('M0 '+(560+j*36)+'Q245 '+(481+j*45)+' 627 '+(573+j*39)+'T1210 '+(546+j*43)+'V700H0Z',L(0,542+j*44,0,610+j*44,light+'92',ink),pearl+'a4',1)
    }
    for(let i=0;i<232;i++){
      const x=random()*1200,y=random()*660
      glow(x,y,4+random()*24,pearl+'45')
      oval(x,y,1.6,1.6,pearl+'ce')
    }
  }
  glow(319,311,467,ink+'f6')
  glow(853,317,271,ink+'ae')
}

export function debutBorder(d,w,t,{style,colors,seed}){
  const [ink,mid,light,gold]=colors
  const {random,group,star,path}=d
  const phase=t*.42+seed%13
  if(style==='score')staff(d,w,phase,colors,.91)
  if(style==='yarn'){
    for(let i=0;i<3;i++)group(0,i*6-5,0,1,()=>stitch(d,w,phase+i*.82,i%2?light:gold,1.3))
    for(let u=23;u<w;u+=46)group(u,20,.24,1,()=>path('M-3-3L3 3M3-3L-3 3',null,pearl,1.7))
  }
  if(style==='chat'){
    for(let i=0;i<w/38;i++){
      const a=i*2+phase
      bubble(d,i*38+20,12*sin(a),.5+random()*.44,i%2?ink:mid,i%2?light:gold,.26*cos(a))
    }
  }
  if(style==='hills'||style==='forest'){
    for(let x=0;x<w;x+=17){
      const y=20+7*sin(x/45+phase)
      if(style==='forest')pine(d,x,y,.28+random()*.39,random()<.5?ink:mid,light+'ce')
      else sprout(d,x,y,.44+random()*.4,.55*sin(x/17+phase),colors)
      if(x%51===0)star(x,y-34+7*cos(x+t),3+random()*4,gold)
    }
  }
}

export function debutRail(d,w,x,t,{style,colors,seed,motion}){
  const {group,rect,path,oval,star}=d
  const [ink,,light,gold]=colors
  const spacing=17+Math.abs(seed%14)
  const phase=t*(motion==='meter'?1.35:.55)
  if(style==='score'){
    for(const y of [-6,-3,3,6])rect(0,y,w,.67,gold+'84')
  }else if(style==='yarn'){
    stitch(d,w,phase,light,.67)
    stitch(d,w,phase+PI,gold,.67)
  }
  for(let u=8;u<w;u+=spacing){
    const a=phase+u/spacing,y=sin(a)*4,col=u<x?gold:light
    if(style==='score')group(u,Math.round(y/3)*3,.15,.7,()=>{
      oval(0,0,4.5,3,col);path('M4 0V-11L9-8',null,col,1.8)
    })
    if(style==='chat')bubble(d,u,y,.32,ink,col,.17*sin(a))
    if(style==='yarn')group(u,0,.22*sin(a),1,()=>path('M-3-3L3 3M-3 3L3-3',null,pearl,1.2))
    if(style==='hills')group(u,y,.52*cos(a),1,()=>path('M-5 0Q0-8 5 0Q0 5-5 0',col))
    if(style==='forest'){
      pine(d,u,7,.13+cos(a)*.035,col+'b4',pearl)
      star(u+8,-5+y,3,pearl)
    }
  }
}
