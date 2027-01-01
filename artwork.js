import {debutGround} from './debut-art.js'
import {vintageGround} from './vintage-ground.js'
import {archiveGround} from './archive-decoration.js'
// A 1200 × 675 design space shared by the cover and the live lyric panel.
// Draw the landscape, vegetation and printed textures once per track.
const tau=Math.PI*2
export function painter(canvas,seed){
  const c=canvas.getContext('2d')
  c.setTransform(canvas.width/1200,0,0,canvas.height/675,0,0)
  c.lineJoin=c.lineCap='round'
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function group(x,y,angle,scale,draw){
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(scale,scale)
    draw()
    c.restore()
  }
  function paint(fill,stroke,width,path){
    if(fill){c.fillStyle=fill;path?c.fill(path):c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;path?c.stroke(path):c.stroke()}
  }
  function path(data,fill,stroke,width=1){
    paint(fill,stroke,width,new Path2D(data))
  }
  function oval(x,y,rx,ry,fill,stroke,width=1){
    c.beginPath()
    c.ellipse(x,y,rx,ry,0,0,tau)
    paint(fill,stroke,width)
  }
  function rect(x,y,w,h,fill){
    c.fillStyle=fill
    c.fillRect(x,y,w,h)
  }
  function stops(gradient,colors){
    colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v))
    return gradient
  }
  const linear=(x,y,u,v,...colors)=>stops(c.createLinearGradient(x,y,u,v),colors)
  const radial=(x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors)
  function glow(x,y,r,color){
    rect(x-r,y-r,r*2,r*2,radial(x,y,r,color,color.slice(0,7)+'00'))
  }
  function star(x,y,r,color,turn=0){
    glow(x,y,r*1.8,color.slice(0,7)+'42')
    group(x,y,turn,r,()=>path('M0 -1 Q.04 -.04 .7 0 Q.04 .04 0 1 Q-.04 .04 -.7 0 Q-.04 -.04 0 -1',color))
  }
  return {c,random,group,path,oval,rect,linear,radial,glow,star}
}

function heavens(d,colors,open){
  const {rect,linear,glow,random,star,oval}=d
  const [night,mid,light,gold]=colors
  rect(0,0,1200,675,open?linear(0,0,0,570,night,mid,light,gold):linear(0,0,1150,730,night,mid,night))
  glow(880,open?430:318,550,light+'70')
  glow(360,230,470,night+'87')
  for(let i=0;i<650;i++){
    const x=random()*1200,y=random()*(open?410:660),r=random()**4
    oval(x,y,.45+r,.45+r,i%2?'#fff5dc9a':'#fffaff66')
    if(i%41===0)star(x,y,3+random()*9,'#fff3d7d4',.16)
  }
  if(!open)return
  // Wind-sheared banks of illuminated clouds, built from fine strata.
  for(let b=0;b<22;b++){
    const x=random()*1350-120,y=88+random()*348,w=50+random()*300
    for(let i=0;i<175;i++){
      const u=random()*2-1,v=(1-u*u)*(random()-.2)
      const r=(.25+random())*w/10
      oval(x+w*u,y-v*w*.1+u*10,r*2,r*.22,v<.06?gold+'14':light+'0c')
    }
  }
}

function coast(d,colors,seaLevel){
  const {c,rect,oval,linear,random,glow}=d
  const [night,mid,light,gold]=colors
  glow(844,seaLevel-42,206,gold+'bb')
  for(let n=0;n<4;n++){
    const baseline=seaLevel-83+n*24
    c.beginPath()
    c.moveTo(0,seaLevel+12)
    let jitter=0
    for(let x=0;x<=1200;x+=2){
      jitter=jitter*.93+(random()-.5)*4
      const y=baseline+Math.sin(x/115-n*2)*24+Math.sin(x/35+n)*9+Math.cos(x/12)*3+jitter
      c.lineTo(x,y)
    }
    c.lineTo(1200,seaLevel+12)
    c.fillStyle=linear(0,baseline-24,0,seaLevel,mid+'90',n===3?night:light+'77')
    c.fill()
  }
  rect(0,seaLevel,1200,680-seaLevel,linear(0,seaLevel,0,685,mid,night))
  glow(850,seaLevel+12,182,gold+'77')
  for(let i=0;i<1950;i++){
    const x=random()*1200,v=random(),y=seaLevel+v*190
    const sun=Math.abs(x-850)<(v+.25)*random()*150
    oval(x,y,1+random()*(sun?18:42),.25+v*.85,sun?gold+'ce':i%2?light+'44':night+'55')
  }
}

function railway(d,colors,evening){
  const {group,rect,path,linear,random,glow,oval}=d
  const [night,mid,light,gold]=colors
  const y=evening?511:506
  group(0,y,-.019,1,()=>{
    rect(0,0,1208,12,night)
    rect(0,16,1208,6,night)
    for(let i=0;i<14;i++){
      rect(i*100,-11,2,30,night)
      rect(i*100+22,7,11,176,night)
      path('M'+(i*100-36)+' 20l63 48 62-48',null,night,4)
    }
    for(let x=-125;x<1240;x+=265){
      path('M'+x+' 0v-142m-18 21h46m-33 18h25m-20-3 27-15m-26-4q140 26 265 0m-265 19q140 20 265 0',null,night+'cf',1.6)
      rect(x-1,-138,3,139,night)
    }
    rect(0,-12,1208,1.3,night)
    rect(0,-6,1208,1,night)
    // Lit carriages and windows against the last strip of daylight.
    for(let j=0;j<5;j++)group(1085-j*209,-6,0,1,()=>{
      path('M-205 1v-36q0-11 9-11H-23Q-11-46-7-36L0-10Q0-2-8 1Z',linear(0,-46,0,0,light,mid,night),night,2)
      rect(-201,-39,189,2,gold+'b0')
      rect(-194,-50,45,4,night)
      rect(-84,-51,52,5,night)
      rect(-203,-11,192,1.5,light)
      for(let i=0;i<12;i++){
        const x=-194+i*15
        rect(x,-32,11,16,i%4===1?night:linear(0,-35,0,-12,'#fffccf','#ffb26e'))
        if(random()>.4)oval(x+6,-18,3,5,night+'cc')
        if(i%4===1)rect(x+1,-28,9,9,gold)
        glow(x,-26,12,'#ffca6e45')
      }
      for(const x of [-182,-159,-51,-28])oval(x,2,5,5,night)
      rect(-205,-12,-7,9,night)
      if(!j){glow(-5,-17,38,'#ffba6cba');oval(-6,-16,4,3,'#fff8dc')}
    })
  })
}

function vegetation(d,colors,kind){
  const {random,group,path,oval,linear,glow}=d
  const [night,mid,light,gold]=colors
  const lilac=kind==='lilac',red=kind==='poppy'
  const petal='M0 1C-6-2-13-15-5-18Q-2-21 0-17Q4-23 8-16Q14-9 0 1'
  function bloom(x,y,r){
    group(x,y,random()*tau,r,()=>{
      const pale=random()
      const hue=red?(pale>.5?'#ff5a47':'#e82739'):lilac?(pale>.55?'#ddbbff':'#a284ff'):'#ffb9d3'
      const n=lilac?4:5
      for(let i=0;i<n;i++)group(0,0,i*tau/n,random()*.36+.7,()=>{
        path(petal,linear(-4,0,4,-19,mid,hue,pale>.48?'#fff1dc':light),light+'52',.55)
        path('M0 0Q-3-6-2-14',null,'#fffcd856',.7)
      })
      oval(0,0,red?5:2.8,red?5:2.8,red?night:'#fff4b5')
      if(red)for(let i=0;i<12;i++)oval(Math.cos(i*3)*5,Math.sin(i*3)*5,.6,.6,gold)
    })
  }
  for(const side of [0,1]){
    for(let i=0;i<16;i++){
      const x=side?1200-random()*345:random()*310,h=(Math.abs(x-600)-230)*(.18+random()*.74)
      const u=x+(random()-.5)*110,v=710-h
      const leafColor=red?'#192425':night
      path('M'+x+' 686 Q'+(x-45)+' '+(v+100)+' '+u+' '+v,null,leafColor,2.5)
      for(let j=0;j<4;j++){
        group(x+(u-x)*j/4-14,699-j*h/4,(j%2?1:-1)*(.25+random()),.45+random()*.76,()=>{
          path('M0 0Q-52-31 0-108Q38-44 0 0',linear(-10,-85,16,-42,mid,leafColor))
          path('M0 0Q-4-34 0-94',null,light+'44',.8)
        })
      }
      if(lilac){
        const scale=.34+random()*.7
        group(u,v,(side?-1:1)*random()*.9,scale,()=>{
          glow(0,26,82,mid+'88')
          for(let n=0;n<81;n++){
            const a=random()*tau,r=Math.sqrt(random())
            const y=64*Math.sin(a)*r
            bloom((31+y*.22)*Math.cos(a)*r,y,.25+random()*.55)
          }
        })
      }else if(i%2===0)bloom(u,v,.6+random()*1.6)
    }
  }
}

function printFinish(d,colors,style){
  const {c,random,rect,radial,path,group,oval}=d
  const [night,,light,gold]=colors
  rect(0,0,1200,675,radial(610,312,710,night+'00',night+'04',night+'8c'))
  if(style==='velvet'||style==='paper'||style==='poppy'){
    for(const x of [0,1200])for(const y of [0,675]){
      group(x,y,0,1,()=>{
        c.scale(x?-1:1,y?-1:1)
        path('M25 336V85Q85 85 85 25H600 M31 338V31H600 M25 104L104 25 M42 64L64 42',null,gold+'92',1.2)
        oval(48,48,5,5,null,gold+'ca',1.4)
      })
    }
  }
  // Seeded monochrome grain, composited only once.
  const tile=document.createElement('canvas')
  tile.width=tile.height=170
  const ctx=tile.getContext('2d'),grain=ctx.createImageData(170,170)
  for(let i=0;i<grain.data.length;i+=4){
    const value=random()<.5?0:255
    grain.data.set([value,value,value,random()*23],i)
  }
  ctx.putImageData(grain,0,0)
  rect(0,0,1200,675,c.createPattern(tile,'repeat'))
}
export function landscape(canvas,scene,seed){
  const {colors,style}=scene
  const d=painter(canvas,seed)
  const water=['monday','sunrise','sunset','lilac','spring','rail','tide','moon','sea','snow'].includes(style)
  heavens(d,colors,water)
  if(water)coast(d,colors,style==='sea'?400:516)
  if(style==='lilac'||style==='rail')railway(d,colors,style==='rail')
  if(['lilac','spring','poppy'].includes(style))vegetation(d,colors,style)
  if(style==='paper'){
    for(let i=0;i<175;i++){
      const x=d.random()*1200,y=d.random()*675
      d.path('M'+x+' '+y+'l36-12',null,colors[3]+'12',.6)
    }
    for(let i=0;i<5;i++)d.path('M0 '+(i*12+544)+' Q365 406 673 531 T1230 401',null,colors[3]+'4a',1)
  }
  if(style==='velvet'){
    for(const x of [145,1089]){
      for(let i=0;i<26;i++)d.oval(x,332,120+i*4.1,664-i*14,null,colors[3]+'24',1)
    }
  }
  if(scene.debut)debutGround(d,scene)
  else if(scene.cut)vintageGround(d,scene)
  else if(scene.glyph)archiveGround(d,scene)
  printFinish(d,colors,style)
}
