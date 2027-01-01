// Album stationery. The static layer is rendered once at full resolution;
// fine etched borders are redrawn at the resolution of their own controls.
const {PI,cos,sin}=Math
const tau=2*PI
const cream='#fffae6'

function frond(d,x,y,angle,k,colors){
  const {group,oval,path,linear}=d
  const [dark,mid,light,gold]=colors
  group(x,y,angle,k,()=>{
    path('M0 1Q-8-40 0-88',null,gold+'b3',.95)
    for(let j=0;j<10;j++)for(const s of [-1,1]){
      group(-3,-j*7-3,s*(1.16-.061*j),1-j*.067,()=>{
        oval(0,-13,4,14,linear(-4,-19,4,0,light,mid,dark),gold+'68',.5)
      })
    }
  })
}
function daisy(d,x,y,a,k,colors){
  const {group,oval,linear}=d
  const [dark,mid,light,gold]=colors
  group(x,y,a,k,()=>{
    for(let i=0;i<10;i++)group(0,0,i*PI/5,1,()=>{
      oval(0,-13,4,12,linear(0,-23,1,-3,cream,gold,mid),light,.45)
    })
    oval(0,0,6,6,dark,gold,1)
  })
}

export function archiveGround(d,{style,colors,points}){
  const {c,random,oval,group,glow,path,rect,star,linear}=d
  const [dark,mid,light,gold]=colors
  if(style==='sunset'){
    for(let i=0;i<9;i++)group(108+i*121,405+sin(i*2)*39,-.17,.6+random(),()=>path('M-18-7Q-7-10 0 0Q6-11 16-9',null,dark,2))
    for(let i=0;i<45;i++){
      const x=i*32-32,h=95+random()*42
      path('M'+x+' 690l-7 -'+h+'l4 -12l13 97Z',dark+'ce')
    }
  }else if(style==='poem'){
    // Folds of ink over a star atlas.
    for(let i=0;i<4;i++)group(855,323,i*.34,1,()=>{
      oval(0,0,500+i*61,270+i*6,null,gold+'4f',.9)
    })
    for(let j=0;j<2;j++)group(0,j?715:-38,0,1,()=>{
      c.scale(1,j?-1:1)
      for(let i=0;i<34;i++){
        const h=70+2.2*i
        path('M-18 '+h+'Q324 '+(-125+i*3)+' 625 '+(70+i)+'T1300 '+(132+i*4),null,i%5?light+'38':gold+'83',.9)
      }
    })
    for(let i=0;i<39;i++){
      const x=random()*1200,y=i%2?random()*121:585+random()*90
      star(x,y,2+random()*8,cream)
      if(i%3===1)path('M'+x+' '+y+'l51 -27 23 42',null,light+'88',1)
    }
  }else if(style==='signal'){
    for(let i=-100;i<1350;i+=44){
      rect(i,0,1,675,light+'2c')
      rect(0,i,1200,1,light+'2c')
      for(const y of [32,602])group(i,y,0,1,()=>path('M0 0H22L-6 42H-28Z',i%3?light:gold))
    }
    for(let i=0;i<12;i++)oval(855,323,230+i*12,230+i*12,null,light+'60',1)
    for(let i=0;i<80;i++)rect(681+i*5,531,1+random()*3,21+random()*26,cream+'a8')
  }else if(style==='fern'){
    for(let i=0;i<95;i++){
      const x=random()*1180,y=random()*690
      glow(x,y,10+random()*49,gold+'15')
    }
    for(const side of [0,1])group(side?1200:0,0,0,1,()=>{
      c.scale(side?-1:1,1)
      for(let i=0;i<46;i++){
        const x=i*15
        frond(d,x,696,.3+random()*.8,(1.1+random()*2.8)*Math.exp(-x/420),colors)
      }
      for(let i=0;i<14;i++)frond(d,i*18,-5,2.35,2.8-i*.17,colors)
    })
    for(let j=0;j<4;j++)oval(858,329,245+j*6,260+j*6,null,light+'62',.8)
  }else if(style==='paint'){
    // Layer bristle marks and flecks of paint, leaving the lettering in shade.
    const pigments=[light,gold,'#ff926d','#628bff','#8adbc1','#e991d1']
    for(let i=0;i<13;i++){
      const x=i<8?875:random()*600,y=i<8?330+random()*262-131:i%2?645:22
      group(x,y,(random()-.5)*1.35,1,()=>{
        const pigment=pigments[(i+points)%6]
        for(let k=0;k<126;k++){
          const v=(random()-.5)*97,dx=225+random()*167
          path('M-'+dx+' '+v+'q'+dx+' -72 '+(2*dx-random()*69)+' -18',null,pigment+(k%4?'29':'54'),random()*3)
        }
        for(let j=0;j<25;j++)oval((random()-.5)*820,random()*173-122,random()*4,random()*4,pigment+'b9')
      })
    }
    glow(855,325,299,dark+'de')
  }else if(style==='cat'){
    // A curved chequerboard with a different vanishing point on each sleeve.
    const vx=395+points*39
    const tile=(i,j)=>{
      const v=j*j/81
      return [vx+i*(21+104*v),501+222*v+28*sin(i*.29+v*2)]
    }
    for(let j=0;j<9;j++)for(let i=-42;i<42;i++){
      const xy=[tile(i,j),tile(i+1,j),tile(i+1,j+1),tile(i,j+1)]
      path('M'+xy.join('L')+'Z',(i+j)%2?dark:light+'61',dark+'66',.6)
    }
    for(let j=0;j<10;j++){
      const x=j*132+random()*38,y=random()*97+28
      rect(x,0,1,y,gold+'ab')
      star(x,y,8+random()*18,cream)
    }
    for(let i=0;i<90;i++)group(855,323,i*tau/90,1,()=>path('M0-240V-'+(i%5?251:286),null,gold+'97',1))
  }else if(style==='daisy'){
    for(let i=0;i<40;i++)oval(855,324,232+i*3.5,232+i*3.5,null,i%5?light+'37':gold+'81',1)
    for(let i=0;i<5;i++)path('M0 '+(536+i*12)+'Q315 '+(420+i*12)+' 608 '+(566+i*12)+'T1230 '+(441+i*12),null,gold+'89',1)
    for(let j=0;j<34;j++){
      const x=random()*1200
      daisy(d,x,615+random()*63-160*Math.abs(x/600-1)**6,random(),.45+random()*1.34,colors)
    }
    for(let i=0;i<60;i++)rect(random()*1200,0,.6,675,gold+'15')
  }
  if(style!=='sunset'){
    glow(334,278,462,dark+'e6')
    if(style!=='signal')for(const n of [23,29]){
      path('M'+n+' '+n+'H'+(1200-n)+'V'+(675-n)+'H'+n+'Z',null,gold+'8d',1)
    }
  }
}

export function archiveHeader(d,cx,t,design){
  const {group,oval,c,path,rect,star}=d
  const {colors,style,points}=design
  const [,,light,gold]=colors
  for(const s of [-1,1])group(cx,36,0,1,()=>{
    c.scale(s,1)
    if(style==='fern'||style==='daisy'){
      path('M40 3Q203-26 370 16T780 1',null,gold+'82',1)
      for(let j=0;j<9;j++){
        const x=65+j*41,y=cos(j*2)*12
        if(style==='fern')frond(d,x,y,1.15+.33*sin(j+t*.26),.51,colors)
        else daisy(d,x,y,t*.08+j,.34+.12*sin(j),colors)
      }
    }else if(style==='cat'){
      for(let i=0;i<27;i++)group(54+14*i,17*sin(i*.34+t*.27),.42*cos(i*.34+t*.27),1,()=>{
        rect(-7,i%2?0:-9,14,9,light+'74')
        if(i%4===0)star(0,-22,5,gold)
      })
    }else if(style==='paint'){
      for(let i=0;i<8;i++)group(195,15*sin(i+t*.33),.11*sin(i*2),1,()=>{
        const hue=[light,gold,'#ff957f','#9fe4d2'][i%4]
        path('M-149 0Q-7-23 211 7',null,hue+'69',i%3?1:5)
        oval(218,7,3,2,hue)
      })
    }else if(style==='signal'){
      for(let i=0;i<55;i++)rect(50+7*i,-7,4,7+18*Math.abs(sin(t+i/9)),i%4?light+'99':gold)
    }else{
      for(let i=0;i<5;i++){
        const y=34*sin(i*.57+t*.16)
        path('M44 '+(y*.35)+' Q162 '+(-2*y)+' 442 '+y,null,(i%2?gold:light)+'8b',.8)
        star(64+i*72,18*cos(t*.31+i*points),3+i%3,cream)
      }
    }
  })
}

// Repeat a cut or cabochon from the release along the rim and seek rail.
export function archiveRim(d,t,{points:n,style,colors,motion},rim){
  const {group,path,oval,star}=d
  const [,,light,gold]=colors
  const width=104/n
  const turn=motion==='meter'?t*.19:motion==='foam' ? .18*sin(t*.7) : t*.085
  for(let j=0;j<n;j++)group(0,0,turn+j*tau/n,1,()=>{
    const r=39+1.5*sin(t*.7+j)
    if(style==='fern'||style==='daisy'){
      group(0,-r,style==='fern' ? .89 : .18,1,()=>oval(0,0,2.7,6,light+'ab',rim,.9))
      oval(width,-37,1.3,1.3,gold)
    }else if(style==='poem'||style==='sunset'){
      path('M-'+width+' -37Q0-'+(r+6)+' '+width+' -37',null,rim,.84)
      star(0,-r-2,3.8,cream)
    }else if(style==='paint'){
      oval(0,-r,3.2,3.2,[light,gold,'#ee8877','#88e4d2'][j%4],rim,.7)
    }else{
      group(0,-r-1,style==='cat'?PI/4:0,1,()=>path('M-3-3H3V3H-3Z',j%2?light:gold,rim,.6))
    }
  })
}

// Coordinates here are relative to the bottom edge of the lyric sheet.
export function archiveMargin(d,w,t,design){
  const {group,c,star,path,oval,random}=d
  const {style,colors,points}=design
  const [,,light,gold]=colors
  if(style==='daisy'||style==='fern'){
    for(const side of [-1,1])group(side<0?w:0,1,0,1,()=>{
      c.scale(side,1)
      path('M0-32Q90 9 201-4',null,gold+'aa',.8)
      for(let i=0;i<6;i++){
        const a=.12*sin(t*.42+i+points)
        if(style==='fern')frond(d,i*20,5,i*.19+.28+a,.79-i*.11,colors)
        else daisy(d,12+i*22,-29+5*i,a+i,.68-.084*i,colors)
      }
    })
  }else if(style==='poem'){
    let chain='M0 0'
    for(let i=0;i<=points;i++){
      const x=i*w/points,y=-6-random()*10-21*(2*x/w-1)**2
      chain+='L'+x+' '+y
      star(x,y,3+sin(t*.52+i)*1.4,cream)
    }
    path(chain,null,gold+'a4',.75)
    path('M0-48Q'+w*.4+' 31 '+w+' -31',null,light+'96',.8)
  }else if(style==='cat'){
    for(let i=0;i<w+10;i+=10)group(i,-8+4*sin(i/45+t*.28),.08*cos(i/45+t*.28),1,()=>{
      for(let j=0;j<3;j++)if((i/10+j)%2)d.rect(0,5-10*j,10,10,j===2?gold+'74':light+'a8')
    })
  }else{
    group(0,-10,0,1,()=>archiveRail(d,w,0,t,design))
    if(style==='paint')for(let i=0;i<34;i++){
      const x=random()*w
      oval(x,-12-random()*25+sin(i+t*.5)*3,random()*3,random()*2,i%3?gold+'8e':light)
    }
    if(style==='sunset')path('M0-36L42-16L69-24L133 0H0Z',light+'73')
  }
}

export function archiveRail(d,w,x,t,{points,style,colors,motion}){
  const {c,oval,star,rect}=d
  const [,,light,gold]=colors
  if(style==='signal'||style==='cat'){
    for(let i=0;i<w;i+=6){
      const h=style==='cat'?4+2*sin(t+i/points):2+6*Math.abs(cos(t+i*.1))
      rect(i,i%12?-h:0,4,h,i<x?gold:light+'94')
    }
    return
  }
  const leaves=style==='fern'||style==='daisy'
  const tracks=style==='daisy'?5:3
  const speed=motion==='meter'?1.6:motion==='paper' ? .33 : .5
  for(let j=0;j<tracks;j++){
    c.beginPath()
    for(let u=0;u<=w;u+=3){
      const y=sin(u/(21+points*1.6)+j*.75+t*speed)*sin(u*PI/w)
      c.lineTo(u,(j-(tracks-1)/2)*2.1+y*(leaves?3:5))
    }
    c.lineWidth=style==='paint'?1.7:.7
    c.strokeStyle=(j%2?gold:light)+'78';c.stroke()
  }
  for(let u=23;u<w;u+=27+points){
    const y=5*cos(u/12+t*.5)
    if(motion==='foam')oval(u,y,2.7,2.7,null,gold+'be',.9)
    else if(motion==='meter')rect(u,-7,1.5,14,gold+'99')
    else if(motion==='petal')d.group(u,y,t*.4+u,1,()=>d.path('M-5 0Q0-5 5-1Q0 5-5 0',gold+'cf'))
    else if(leaves)d.group(u,y,y*.17,1,()=>oval(0,0,3,1.4,gold+'94'))
    else if(style==='paint')oval(u,y,1.8,1.8,u%3?light:gold)
    else star(u,y,3,cream+'c1')
  }
}
