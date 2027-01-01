import {debutObject} from './debut-objects.js'
// Miniatures in local coordinates ±110. The same vector objects are used
// on the cover, in the playing album inset and in the sticky header.
const {sin,cos,PI}=Math
const tau=2*PI
const white='#fff8df'
const red='#f34354'
export function vintageObject(d,slug,scene,t){
  const {c,group:g,path:p,oval:o,rect,linear:L,radial:R,star,glow}=d
  const {style,colors:[ink,mid,light,gold]}=scene
  const sway=sin(t*.66),bob=3*sin(t*.81)
  const disk=(x,y,r,fill,stroke,w=1)=>o(x,y,r,r,fill,stroke,w)
  const line=(s,color=gold,w=1.3)=>p(s,null,color,w)
  const both=fn=>{
    for(const side of [-1,1])g(0,0,0,1,()=>{c.scale(side,1);fn(side)})
  }
  const rays=(n,angle,fn)=>{
    for(let i=0;i<n;i++)g(0,0,i*tau/n+angle,1,()=>fn(i))
  }
  const plate=(x,y,w,h,r,fill,stroke=gold,size=1.3)=>{
    c.beginPath();c.roundRect(x,y,w,h,r)
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke()}
  }
  const label=(str,x,y,size,fill,font='Georgia')=>{
    c.fillStyle=fill;c.textAlign='center';c.font='bold '+size+'px '+font
    c.fillText(str,x,y)
  }
  g(855,324,0,2.07,()=>{
    const silk=L(-68,-72,54,88,gold,white,light,mid,gold,white)
    const brass=L(-63,0,64,0,mid,gold,white,mid,gold,white,mid)
    const paper=L(0,-82,12,88,white,white,gold,light)
    const shade=R(-31,-46,128,light,mid,ink)
    const enamel=L(-60,-72,59,91,light,mid,ink,mid)
    const glass=L(-42,-70,43,82,white+'a1',mid+'55',light+'61',gold+'bb')
    const face=(s,col=silk,stroke=gold,w=1.4)=>p(s,col,stroke,w)
    const halo=(radius=95)=>{
      disk(0,0,radius,null,light+'79',.68)
      disk(0,0,radius+5,null,gold+'a1',.76)
      rays(3,t*.28,()=>star(0,-radius,6,white))
    }
    const heart=(x,y,k,fill=red)=>g(x,y,0,k,()=>{
      face('M0 38C-14 25-42 6-42-11C-42-34-12-44 0-22C12-44 42-34 42-11C42 7 13 25 0 38Z',fill)
      line('M-32-12Q-29-29-16-23',white,2.4)
    })
    const moon=(x,y,r)=>g(x,y,-.37,r,()=>{
      glow(0,0,1.9,gold+'a1')
      p('M0-1A1 1 0 1 1-1 0A.93.93 0 0 0 0-1',white)
    })
    const cloud=(x,y,k)=>g(x,y,0,k,()=>{
      face('M-56 18C-78 12-76-11-51-11C-48-33-17-39-4-22C15-50 43-35 44-11C76-16 72 18 50 18Z',paper)
      line('M-49 9H23M28 9H43',mid,.9)
    })
    const leaf=(x,y,a,k)=>g(x,y,a,k,()=>{
      face('M0 0Q-54-30-10-82Q33-42 0 0',L(-21,-55,14,-30,gold,mid,ink))
      line('M0 0Q-8-32-10-75M-3-30L-17-46M-5-43L5-58')
    })
    const rose=(x,y,k)=>g(x,y,t*.06,k,()=>{
      for(let j=0;j<3;j++)rays(5,j*.45,()=>{
        g(0,0,0,1-j*.24,()=>face('M0 7C-45-9-25-40-14-36Q0-33 14-36C34-39 38-8 0 7Z',L(0,-36,0,7,j%2?white:light,mid,ink),gold,.84))
      })
      disk(0,0,5,gold)
    })
    const dial=(r,angle)=>{
      g(0,0,0,r/80,()=>{
        disk(0,0,84,brass,gold,2)
        disk(0,0,77,shade,white,1)
        disk(0,0,57,null,light+'9e')
        rays(60,0,i=>line(i%5?'M0-69V-72':'M0-61V-72',i%5?light:gold,i%5?1:3))
        g(0,0,angle+t*.012,1,()=>face('M0 10L-5-26L0-46L5-26Z',gold))
        g(0,0,t*.14-.68,1,()=>line('M0 14V-61',white,3.4))
        g(0,0,t*1.2,1,()=>line('M0 14V-65',light,1.25))
        disk(0,0,6,silk,ink,1.2)
      })
    }
    const keys=(x,y,w,h,n)=>{
      const step=w/n
      rect(x-2,y-2,w+4,h+4,ink)
      for(let j=0;j<n;j++)rect(x+step*j,y,step-1,h,white)
      for(let j=0;j<n-1;j++)if(![2,6].includes(j%7))rect(x+step*(j+.7),y,step*.62,h*.6,ink)
    }
    const mic=()=>{
      plate(-6,45,12,49,3,brass)
      plate(-45,91,90,9,4,silk)
      line('M-54-18V2A54 54 0 0 0 54 2V-18',gold,8)
      plate(-42,-91,84,133,41,brass,white,1.7)
      for(let j=0;j<6;j++)both(()=>plate(10,-66+j*14,24,6,3,ink,null))
      plate(-8,-82,16,116,8,enamel)
      disk(0,16,4,light)
      star(22,-82,11,white)
    }
    const pairWings=()=>{
      both(()=>g(0,0,.07*sway,1,()=>{
        for(let i=0;i<4;i++)g(18,10,.34*i,1-i*.1,()=>face('M0 0Q38-15 86-77Q94-26 0 0',paper))
      }))
    }
    const tools={c,g,p,o,rect,L,R,star,glow,ink,mid,light,gold,sway,bob,t,disk,line,both,rays,plate,label,
      silk,brass,paper,shade,enamel,glass,face,halo,heart,moon,cloud,leaf,rose,dial,keys,mic,pairWings}
    if(scene.debut)debutObject(slug,style,tools)
    else if(style==='deco')theatre(slug,tools)
    else if(style==='piano')jazz(slug,tools)
    else if(style==='castle')fantasy(slug,tools)
    else if(style==='mail'||style==='film')keepsakes(slug,style,tools)
    else stage(slug,tools)
  })
}

function theatre(slug,v){
  const {g,p,o,rect,L,star,glow,ink,mid,light,gold,sway,bob,t,disk,line,both,rays,plate,label,
    silk,brass,paper,shade,enamel,glass,face,halo,heart,moon,cloud,dial}=v
  switch(slug){
    case 'friday':
      g(0,0,-.1+.04*sway,1,()=>{
        plate(-84,-66,168,153,10,brass)
        plate(-84,-76,168,151,10,paper,white)
        plate(-84,-76,168,44,8,enamel)
        for(let i=-3;i<=3;i++)plate(i*22-3,-87,6,23,3,silk)
        label('FRIDAY',0,-43,19,white)
        for(let i=0;i<7;i++)for(let j=0;j<4;j++){
          const x=i*21-63,y=-14+j*21
          if(i===4&&j===1)heart(x,y,.26+sway*.04)
          else if(j!==3||i<5)disk(x,y,3,mid)
        }
        face('M'+(37+bob)+' 75L84 '+(29+bob)+'V75Z',mid)
        face('M'+(37+bob)+' 75Q61 53 44 37L84 '+(29+bob)+'Z',silk)
      })
      break
    case 'crayon':
      for(let i=0;i<5;i++)g(-13+i*6,72,(i-2)*(.26+.03*sway),1,()=>{
        const hue=[light,'#82cfee','#fbd281','#ea83a6','#85debc'][i]
        face('M-15-116L-9-148L-5-157H5L15-116Z',hue)
        plate(-16,-121,32,137,4,L(-16,0,16,0,mid,hue,white,hue,mid))
        rect(-16,-91,32,70,hue)
        for(const y of [-99,-94,-21,-16])rect(-15,y,30,2,ink)
        o(0,-59,10,24,mid,white);star(0,-59,10,white)
      })
      break
    case 'love-of-b':
      halo()
      g(0,0,.06*sway,1,()=>{
        face('M0-94L83 0L0 94L-83 0Z',silk)
        face('M0-83L70 0L0 83L-70 0Z',shade)
        label('B',-2,34,102,silk)
        line('M-52 28Q-16 61 27 30T44-43',white,1.2)
        star(34,-30,11+bob,white)
      })
      break
    case 'everybody-has-secrets':
      g(0,0,-.19+.08*sway,1,()=>{
        line('M67 6L49 107',brass,6)
        both(()=>{
          for(let i=0;i<4;i++)g(51,-23,.41*i-.48,1-i*.09,()=>{
            face('M0 0Q-42-41-5-84Q24-39 0 0Z',enamel)
            line('M0 0L-5-78M-1-23L8-47M-3-42L-15-57',gold,1.1)
          })
        })
        face('M0-22Q42-60 102-27Q93 58 36 42L0 59L-36 42Q-93 58-102-27Q-42-60 0-22Z',brass)
        both(()=>{
          face('M14 10Q38-26 78-8Q51 26 14 10Z',ink,white)
          for(let j=0;j<9;j++)disk(16+j*9,-24-9*sin(j*.42),2.5,light,ink)
        })
        face('M0-32L12-11L0 14L-12-11Z',light)
        star(0,-10,10,white)
      })
      break
    case 'between-the-lips':
      g(-13,0,.32,1,()=>{
        plate(-28,-26,56,109,4,brass)
        plate(-34,5,68,90,5,enamel)
        rect(-34,14,68,7,brass)
        face('M-23-25V-67Q-24-98 4-97L23-83V-25Z',L(-21,0,22,0,'#b0213a',light,red,'#861034'))
        g(0,-85,.36,1,()=>o(0,0,23,12,'#fd90a3',white))
        star(19,14,9+bob,white)
      })
      g(66,-49,-.35,.83,()=>{
        face('M-43 0Q-12-34 0-20Q12-34 43 0Q0 44-43 0Z',red)
        line('M-40 0Q-20-4 0 1T40 0',ink,2)
      })
      break
    case 'the-red-shoes':
      g(1,3,.09*sway,1,()=>{
        line('M-54-16Q-38-92-86-74C-122-55-29-30-14-72Q-9-93-34-81Q-74-62-36-20',light,6)
        face('M-93-26Q-87-46-61-42Q-39-8 7 8Q70-9 95 18Q110 45 56 50Q7 55-27 25L-61 3L-72 69H-81L-82 9Z',L(-35,-36,12,61,'#ffbfd0',red,'#a60c2f','#f8434f'))
        line('M-81 69H-71M-64-3Q-25 11 2 36Q29 56 88 42',gold,3)
        line('M-25-11Q-28 9-38 13M29 7L35 26',ink,3)
        star(49,6,13+bob,white)
      })
      break
    case 'modern-times':
      g(0,22,0,1,()=>{
        plate(-91,-55,182,111,6,shade)
        disk(0,0,45,null,gold)
        disk(0,0,39,null,light)
        g(0,0,t*1.2,1,()=>p('M0 0V-44A44 44 0 0 1 40 18Z',gold+'57'))
        label('3',0,21,62,white)
        line('M-88 0H-39M39 0H88M0-54V-41M0 41V55')
        g(-90,-55,-.22+.1*sway,1,()=>{
          plate(0,-26,182,26,4,ink)
          for(let j=0;j<6;j++)g(12+j*29,-13,.47,1,()=>rect(-7,-13,14,26,silk))
          disk(5,-8,3,gold)
        })
      })
      break
    case 'bad-day':
      face('M-74 87V-21A74 74 0 1 1 74-21V87Z',shade)
      moon(27,-47,18)
      for(let i=0;i<48;i++)g(-61+i*47%123,(t*43+i*37)%126-52,.25,1,()=>o(0,0,1,6,light+'be'))
      line('M0-94V84M-72-19H72M-72 32H72',brass,6)
      plate(-90,85,180,10,2,silk)
      break
    case 'obliviate':
      for(let j=0;j<3;j++)g((j-1)*31,6,(j-1)*(.54+.08*sway),1,()=>{
        plate(-47,-80,94,147,6,j===2?enamel:paper)
        plate(-41,-74,82,135,4,null,mid)
        heart(-28,-59,.19,j===2?gold:red)
        if(j===2){
          face('M0-42C23-14 50 16 9 14L17 27H-17L-9 14C-50 16-23-14 0-42Z')
          star(23,-50,6+bob,white)
        }
      })
      break
    case 'walk-with-me-girl':
      g(0,-93,.11*sway,1,()=>{
        disk(0,0,12,null,gold,4)
        face('M0 9L67 55H-67Z',brass)
        face('M-59 55H59L40 150H-40Z',shade)
        glow(0,93,96,'#ffd679e0');disk(0,96,22+bob,paper)
        line('M-36 55L-23 150M36 55L23 150',gold,4)
        face('M-47 150H47L0 190Z',enamel)
        star(0,96,38,white)
      })
      break
    case 'havana':
      disk(16,-7,74,L(0,-81,0,67,white,light,'#eb675e'))
      for(let j=0;j<8;j++)rect(-75,20+7*j,188,2+j*.39,ink)
      g(-65,81,.12,1,()=>{
        face('M-9 0Q-9-91 28-124Q2-66 7 0Z',ink)
        for(let j=0;j<7;j++)g(28,-124,j*.79-2.6+.09*sway,1,()=>{
          face('M0 0Q-9-65 75-55Q22-34 0 0Z',enamel,gold,.9)
          line('M5-10Q17-38 65-53',light,.9)
        })
      })
      break
    case 'a-gloomy-clock':
      plate(-54,-64,108,156,4,shade)
      plate(-63,85,126,14,4,brass)
      g(0,-26,.36*sway,1,()=>{
        rect(-2,0,4,86,gold)
        disk(0,87,17,silk)
      })
      g(0,-34,0,1,()=>dial(60,2))
      break
    case 'daydream':
      halo()
      moon(0,-4,77)
      star(-33+bob,-18,21,white)
      cloud(-21+bob,57,1)
      cloud(46-bob,68,.79)
      break
    case 'wait':
      face('M-52-78C-52-10-8-17-8 0S-52 10-52 78H52C52 10 8 17 8 0S52-10 52-78Z',glass)
      for(const s of [-1,1]){
        plate(-70,s*83-6,140,12,4,silk)
        plate(s*62-4,-76,8,152,2,brass)
      }
      p('M-41-57Q0-46 41-57Q36-19 0-5Q-36-19-41-57ZM-45 74Q0 23 45 74Z',paper)
      for(let j=0;j<8;j++)disk(0,(j*6+t*33)%50-5,1.5,white)
      break
    case 'voice-mail':
      face('M-51-30H51L64-3L92 54V78H-92V54L-64-3Z',enamel)
      g(0,-47+bob,.05*sway,1,()=>face('M-93 13Q-102-43 0-43T93 13L48 7L44-11Q0-22-44-11L-48 7Z',brass))
      g(0,22,.36*sway,1,()=>{
        disk(0,0,45,silk)
        rays(10,0,()=>disk(0,-33,6,ink));disk(0,0,19,mid)
        heart(0,0,.31,gold)
      })
      break
  }
}


function jazz(slug,v){
  const {g,o,rect,L,star,glow,ink,mid,light,gold,sway,bob,t,disk,line,both,rays,plate,
    silk,brass,paper,shade,enamel,face,dial,mic}=v
  switch(slug){
    case 'love-of-b':
      g(0,0,.7+.06*sway,1,()=>{
        face('M0-26C-46-39-51-3-39 18C-32 36-69 44-62 76C-53 125 53 125 62 76C69 44 32 36 39 18C51-3 46-39 0-26Z',L(-52,-32,43,107,gold,mid,ink,mid,light))
        disk(0,28,20,ink,gold,3)
        plate(-9,-90,18,100,1,enamel)
        plate(-14,-121,28,33,4,silk)
        for(let j=0;j<8;j++)rect(-9,-79+j*11,18,1,light)
        rect(-22,68,44,8,gold)
        for(let i=-2;i<=2;i++)rect(i*3,-106,.68,180,white)
        star(36,77,10,white)
      })
      break
    case 'everybody-has-secrets':
      g(0,2,.076*sway,1,()=>{
        line('M-37 0V-46A37 37 0 0 1 37-46V0',brass,18)
        plate(-64,-25,128,108,18,brass)
        plate(-56,-18,112,94,15,enamel)
        face('M-8 30A18 18 0 1 1 8 30L15 57H-15Z',ink)
        star(36,-56,12+bob,white)
      })
      break
    case 'between-the-lips':
      for(let j=0;j<3;j++)both(()=>g(60,0,0,1,()=>line('M'+(6+j*14)+' -43q'+(16+j*2)+' 31 0 67',light,1.5+sway)))
      g(0,0,.17+.06*sway,1,mic)
      break
    case 'the-red-shoes':
      both(s=>g(34,s*bob*3,.18,1,()=>{
        line('M-15-9Q-41-74 2-89Q13-97 18-70L-13-35Q9-9 15 3',light,7)
        face('M-21-8C-14-45 21-47 25-9Q36 38 19 85Q0 98-21 85Q-36 36-21-8Z',L(-25,0,26,0,mid,red,light,red))
        o(1,6,17,38,paper,gold)
        line('M-19-13L20 28M19-13L-20 28',red,6)
        line('M-16 45L20 62M16 45L-20 62',gold,2)
        star(12,71,9,white)
      }))
      break
    case 'modern-times':
      line('M65 41Q105 10 67-23L36-37',brass,15)
      g(-9,-36,-.28,1,()=>{
        face('M68 16Q14 31-47 60V-60Q4-19 68-12Z',brass)
        g(-41,0,0,1,()=>{
          o(0,0,46,62,shade,gold,3)
          for(let j=0;j<18;j++)line('M0 0L'+(45*cos(j*tau/18))+' '+(60*sin(j*tau/18)),gold+'83',.95)
          o(0,0,10,14,ink,gold)
        })
      })
      plate(-89,46,178,44,6,enamel)
      plate(-78,56,156,24,2,brass)
      o(-2,43,71,13,ink,light,2)
      o(0,43,23,5,light)
      disk(53*cos(t*2),43+8*sin(t*2),2.3,white)
      break
    case 'bad-day':
      for(let j=0;j<5;j++)o(0,64,24+(j*17+t*16)%79,6+j*6,null,light+'bc',1.3)
      g(0,-18+bob,0,1,()=>{
        face('M0-80C19-40 54-17 54 8A54 54 0 1 1-54 8Q-54-13 0-80Z',L(-51,0,53,0,white,mid,ink,light))
        line('M-21 42Q-54 15-30-15',white,4)
        star(26,21,12,white)
      })
      break
    case 'obliviate':
      g(0,26,-.17,1,()=>{
        face('M-88-49H88L72 55Q0 90-72 55Z',shade)
        face('M-76 35Q0 60 76 35L73 55Q0 89-73 55Z',silk)
        o(0,-48,103,29,brass)
        o(0,-48,86,21,ink,gold)
      })
      for(let j=0;j<12;j++){
        const v=(j*31+t*24)%90
        star(49*sin(j*5+v/99),-6-v,3+j%5*3,j%3?white:light,t*.3)
      }
      break
    case 'walk-with-me-girl':
      for(let j=0;j<3;j++)g(35*(j%2?1:-1),j*64-66,.24*(j%2?1:-1),.94,()=>{
        const col=sin(t*2-j*2)>.1?paper:silk
        face('M-23-24Q-17-57 12-46Q34-37 14 14H-13Z',col)
        face('M-12 24H13V39Q0 56-12 39Z',col)
        line('M-16-28L14-25M-16-18L14-15',mid,2)
      })
      break
    case 'havana':
      both(s=>g(29,0,.41+sway*.11*s,1,()=>{
        plate(-8,-2,16,104,7,brass)
        o(0,-39,39,56,L(-39,0,41,0,mid,light,gold,mid),white,1.4)
        line('M-39-54Q-17-33 0-54T39-54M-36-22Q-20-1 0-22T36-22',ink,5)
        line('M-37-40H37M-34-10H34',white,2)
        star(-14,-69,9,white)
      }))
      break
    case 'a-gloomy-clock':
      both(()=>g(53,-63,.67+.1*sin(t*4),1,()=>{
        face('M-36 0A36 31 0 0 1 36 0Z')
        line('M0 0V27',brass,6)
      }))
      line('M-61 88L-30 39M61 88L30 39',brass,12)
      g(0,11,0,1,()=>dial(63,-1.5))
      break
    case 'daydream':
      g(0,bob,0,1,()=>{
        for(const s of [-1,1])line('M'+s*39+' 19L'+s*18+' 72',gold,2)
        for(const k of [1,.74,.41,.13])g(0,-30,0,1,()=>{
          v.c.scale(k,1)
          face('M-20 75C-172-107 172-107 20 75Z',k===1||k===.41?enamel:silk)
        })
        plate(-25,68,50,29,4,brass)
        line('M-21 79H21',mid,2)
      })
      break
    case 'wait':
      o(0,73,81,17,brass)
      plate(-35,-28,70,100,5,paper)
      face('M-35-26Q0-38 35-26V6Q22 35 15-4Q1-19-11 14T-35 7Z',white)
      line('M0-28V-49',ink,4)
      glow(0,-61,69+bob,light+'c8')
      g(0,-41,.08*sin(t*3),1,()=>face('M0 0Q-32-16 0-60Q37-9 0 0Z',L(0,0,0,-60,white,light,gold)))
      break
    case 'voice-mail':
      g(0,0,-.17+.04*sway,1,()=>{
        plate(-104,-66,208,132,8,shade)
        plate(-95,-54,190,95,6,paper)
        plate(-83,-26,166,55,25,ink)
        for(let j=0;j<3;j++)rect(-69,-49+j*7,142,3,j?mid:ink)
        both(()=>g(51,2,t*.9,1,()=>{
          disk(0,0,20,silk)
          rays(7,0,()=>disk(0,-14,3,ink))
          disk(0,0,8,ink)
        }))
        face('M-72 62L-58 45H58L72 62Z',enamel)
        rect(-20,-5,40,13,light)
      })
      break
  }
}


function stage(slug,v){
  const {g,o,rect,L,R,star,glow,ink,mid,light,gold,sway,bob,t,disk,line,both,rays,plate,
    silk,brass,paper,shade,enamel,glass,face,halo,heart,moon,leaf,rose,mic}=v
  switch(slug){
    case 'monday-afternoon':
      o(0,73,104,20,silk,ink)
      o(0,69,79,11,mid,white)
      o(75,8,29,32,null,white,12)
      face('M-91-25H73Q67 78-9 78T-91-25Z',L(-91,0,73,0,mid,light,white,light,mid))
      o(-9,-25,82,19,white,gold,3)
      o(-9,-21,74,13,'#743d28',gold)
      o(-9,-21,46,8,null,'#df8a51',4)
      line('M-80 8Q-7 30 64 8M-76 17Q-8 37 61 17',mid,2)
      for(let j=0;j<3;j++)g(j*32-44,-43,.09*sin(j+t),1,()=>line('M0 0Q-14-17 0-34Q16-46 0-65',white+'b4',3))
      star(43,-6,13,white)
      break
    case 'beautiful-dancer':
      both(s=>g(27,10+bob*s*2,.28,1,()=>{
        line('M-12 0C-44-55 49-75 4-117M14-2Q33-31-2-54T-23-114',light,7)
        face('M-19-32Q-2-52 18-32Q34 10 17 84Q4 94-18 84Q-31 34-19-32Z',silk)
        o(0,0,17,29,shade)
        line('M-19-18L22 27M19-18L-22 27',white,4)
        line('M-17 36L18 52M17 36L-18 52M-17 77H17',mid,2)
      }))
      star(0,-75,11,white)
      break
    case 'truth-jp':
      g(0,bob,-.085*sway,1,()=>{
        for(let i=0;i<5;i++)g(26,2,.13*i,1,()=>rect(0,0,83,4,[gold,'#ff8796','#ffe597','#a4f7ea',light][i]))
        line('M-115 6L-23-12',white,4)
        face('M0-92L100 81H-100Z',glass,white,2)
        face('M0-92L60 51L100 81Z',silk)
        face('M60 51H-62L-100 81H100Z',brass)
        line('M-62 51L0-92',gold,2)
        star(-30,-11,14,white)
      })
      break
    case 'fairytale-jp':
      face('M0-41Q-40-77-98-58V77Q-39 60 0 93Q39 60 98 77V-58Q35-78 0-41Z',enamel)
      both(s=>g(0,0,s*.032*sway,1,()=>{
        face('M0-41Q38-84 88-68V65Q48 46 0 80Z',paper)
        for(let j=0;j<9;j++)g(0,j*10,0,1,()=>line('M11-32Q35-58 77-51',mid+'91',1.8))
      }))
      star(0,-58,19+bob,white)
      moon(-36,-82,20)
      break
    case 'voice-mail-jp':
      for(let j=1;j<4;j++)both(()=>g(66+j*9,0,0,1,()=>line('M0-16Q18 0 0 16',light,1.8+.7*sin(j+t*3))))
      face('M-72-14L0-78L72-14V68H-72Z',enamel)
      g(0,bob,0,1,()=>{
        plate(-55,-65,110,91,3,paper)
        heart(0,-32,.53,mid)
      })
      face('M-72-14L0 25L72-14V68H-72Z',silk)
      line('M-72 68L-8 17H8L72 68',mid,2.3)
      break
    case 'new-world':
      g(0,bob,-.38,1,()=>{
        for(let j=0;j<4;j++)o(0,0,101+j*5,22+j*4,null,gold+'a4',2)
        disk(0,0,74,R(-25,-34,94,white,light,mid,ink),white)
        for(let j=0;j<5;j++)g(0,j*6,0,1,()=>line('M-108-4C-89 41 92 36 109-4',j%2?light:gold,j===1?4:1.2))
        disk(94*cos(t*.26),70*sin(t*.26),9,silk)
        star(-50,-53,12,white)
      })
      break
    case 'age-of-cathedrals':
      face('M-96 86V-46L-75-92L-54-46V-34L0-90L54-34V-46L75-92L96-46V86Z',shade)
      both(()=>{
        face('M54-46L75-92L96-46Z',brass)
        for(let j=0;j<3;j++)plate(66,j*37-33,18,26,8,silk)
      })
      g(0,-14,t*.068,1,()=>{
        disk(0,0,44,ink,gold,2)
        rays(12,0,i=>o(0,-26,6,14,i%2?light:gold,white))
        disk(0,0,9,silk)
      })
      face('M-24 86V62Q-24 33 0 33Q24 33 24 62V86Z',brass)
      line('M0 35V86',ink,3)
      break
    case 'aishiteru':
      glow(0,0,108,light+'94')
      heart(0,0,2.4+.1*sway,enamel)
      g(0,0,.15,.77,mic)
      break
    case 'friend-jp':
      for(let j=0;j<3;j++)g(0,0,-.47+j*.15,1,()=>o(0,0,106,26+8*j,null,j%2?gold:light,1.3))
      both(s=>g(38,-19*s+bob*s,t*.12+s,.9,()=>{
        disk(0,0,49,shade,white)
        rays(5,0,()=>face('M0-72L16-19L0 0L-16-19Z',s>0?paper:silk))
        star(0,0,23,white)
      }))
      break
    case 'good-day-jp':
      // Folding fan with bamboo ribs and spring flowers.
      g(0,60,.06*sway,1,()=>{
        for(let i=-6;i<=6;i++)g(0,0,i*.19,1,()=>{
          face('M-12-116L-17-115L0-134L17-115L7-47H-7Z',i%2?paper:silk)
          line('M0 22V-128',mid,2)
        })
        disk(0,0,8,brass)
      })
      rose(-53,-8,.78);rose(-79,27,.6);rose(52,-57,.59)
      break
    case 'rain-drop-jp':
      g(0,bob,-.26,1,()=>{
        line('M0-87V73A17 17 0 0 0 34 73',brass,6)
        face('M-97 7A97 84 0 0 1 97 7Q71-11 48 7Q0-9-48 7Q-70-11-97 7Z',enamel)
        face('M-48 7Q-47-61 0-77Q47-61 48 7Q0-9-48 7Z',silk)
      })
      for(let j=0;j<16;j++)o(-91+j*53%182,-100+(j*17+t*46)%195,1.3,5,white+'cf')
      break
    case 'uaena-song':
      g(0,-8,.24*sway,1,()=>{
        plate(-12,17,24,98,8,silk)
        disk(0,59,5,ink)
        glow(0,-23,117,light+'bf')
        disk(0,-23,68,glass,gold,3)
        disk(0,-23,61,null,light)
        heart(0,-24,1.15+.09*sin(t*2),paper)
        star(46,-66,13,white)
      })
      break
    case 'peach':
      g(0,bob,-.08*sway,1,()=>{
        leaf(0,-47,1.13,.98)
        leaf(-5,-50,-.71,.7)
        face('M0-48C-111-95-118 50 0 91C103 71 118-84 0-48Z',R(-35,-9,113,'#fff4cd','#ffc398','#ec7e72','#ba3e4c'),white)
        face('M0-48C80-43 39 54 0 91C103 71 118-84 0-48Z',L(14,-42,66,47,white,light,'#ef8684'),light)
        o(-42,-13,11,6,white+'8c')
      })
      break
    case 'every-end-of-the-day':
      disk(0,-10,73,L(0,-70,0,54,white,light,mid))
      for(let j=0;j<8;j++)rect(-83,8+j*6,170,2+j*.5,ink)
      g(0,bob,.045*sway,1,()=>{
        face('M-107 12Q-29 67 101 5Q77 59 0 59T-107 12Z',shade)
        line('M-107 8Q-21 61 101 3',white,3)
        face('M-45 25L-37 2H8L27 27Z',brass)
        line('M30-21L73 75',gold,3)
      })
      for(let i=0;i<7;i++)g(0,64+i*5,.015,1,()=>line('M-95 0q19-4 38 0t38 0t38 0t38 0t38 0',light,.85))
      break
    case 'i-really-dont-like-her':
      line('M-31 95Q-43 31 16-21',gold,4)
      leaf(-26,64,-.98,.94);leaf(-22,58,1.04,.88)
      g(25,-40,.49,1.43,()=>rose(0,0,1))
      for(let i=0;i<4;i++)g(42+15*i,(i*53+t*13)%150-48,i+t*.23,1,()=>o(0,0,6,11,light))
      break
    case 'ice-flower':
      halo()
      rays(8,t*.073,()=>{
        face('M0 0L-11-67L0-98L11-67Z',silk,white,.9)
        line('M0 0V-90M-15-75L0-59L15-75M-23-64L0-39L23-64',white,2)
        face('M0 0L24-62L31-34Z',glass)
      })
      disk(0,0,24,shade,white)
      star(0,0,23+bob,white)
      break
  }
}


function fantasy(slug,v){
  const {g,p,o,rect,L,star,glow,ink,mid,light,gold,sway,bob,t,disk,line,both,rays,plate,label,
    silk,brass,paper,shade,enamel,glass,face,halo,heart,moon,cloud,rose,dial,pairWings}=v
  switch(slug){
    case 'secret':
      halo()
      g(0,0,.71+.08*sway,1,()=>{
        plate(-7,-27,14,137,4,brass)
        face('M5 64H38V97H26V83H18V97H5Z',silk)
        g(0,-52,0,1,()=>{
          rays(3,PI,()=>disk(0,22,22,enamel,gold,5))
          disk(0,0,20,brass)
          face('M0-16L12 0L0 16L-12 0Z',light)
          star(0,0,11,white)
        })
      })
      break
    case 'sleeping-prince':
      cloud(-3,70,1.48)
      moon(74,-60,31)
      g(-5,bob,-.12,1,()=>{
        face('M-83-47L-36-12L0-67L36-12L83-47L56 42H-56Z',brass)
        for(let j=-1;j<=1;j++){
          disk(j*83,j?-47:-67,7,silk)
          face('M'+(j*38)+'-5l11 15-11 15-11-15Z',enamel,white)
        }
        plate(-64,32,128,14,5,silk)
        star(0,-67,18,white)
      })
      break
    case 'holding-a-star':
      pairWings()
      heart(0,11,1.94,shade)
      g(0,10,.18*sway,1,()=>{
        glow(0,0,81,light+'9d')
        rays(5,0,()=>{
          face('M0-65L17-20L0 0L-17-20Z',paper,light)
          p('M0-65V0L17-20Z',gold)
        })
        star(0,0,19+bob,white)
      })
      break
    case 'you-and-i':
      for(const [x,y,r] of [[-67,32,32],[67,-37,31],[-59,-58,26],[52,58,36]]){
        g(x,y,t*(y>0 ? .25 : -.32),r/35,()=>{
          rays(12,0,()=>rect(-5,-38,10,13,brass))
          disk(0,0,31,enamel,gold,5)
          rays(6,0,()=>rect(-2,-23,4,21,gold))
          disk(0,0,9,ink,gold,2)
        })
      }
      disk(0,-88,14,null,brass,6)
      plate(-16,-78,32,11,3,silk)
      dial(68,1)
      star(36,-56,12+bob,white)
      break
    case 'wallpaper-pattern':
      halo()
      g(0,0,t*.046,1,()=>{
        rays(8,0,()=>{
          face('M0-91Q43-64 0-29Q-43-64 0-91Z',glass)
          face('M0-80Q16-61 0-44Q-16-61 0-80Z',paper)
          line('M0-28Q51-49 29-68Q20-76 21-64Q27-55 34-64')
          disk(0,-94,4,white)
        })
        rose(0,0,.91)
      })
      break
    case 'uncle':
      g(0,-10,.12*sway,1,()=>{
        face('M-58-85Q0-71 58-85L47-14H-47Z',enamel)
        face('M-50-36Q0-23 50-36V-18H-50Z',brass)
        o(0,-13,79,9,shade,gold,2)
        both(()=>{
          disk(27,14,20,glass,gold,3)
          line('M47 14L68 4M0 13H7',gold,3)
          face('M0 45Q12 26 34 41Q58 55 66 31Q63 71 0 56Z',ink)
          face('M0 81L35 67L37 95Z')
        })
        disk(0,81,9,brass)
      })
      break
    case 'wisdom-tooth':
      halo()
      g(0,bob,.13*sway,1,()=>{
        face('M0-52C-62-96-95-38-58 19C-45 41-44 82-25 82C-11 82-19 25 0 25C19 25 11 82 25 82C44 82 45 41 58 19C95-38 62-96 0-52Z',L(-46,-45,44,78,white,light,white,mid),white)
        line('M-20-59Q-4-56 14-40M-50-12Q-65-56-33-52',mid,1.8)
        star(44,-59,19,white)
      })
      break
    case 'everythings-alright':
      cloud(-56,64,.83)
      g(0,-16+bob,.29+.16*sway,1,()=>{
        line('M0 66Q16 81 2 102T-4 126',white,2)
        face('M-69-20L0-85L69-20L0 79Z')
        face('M0-85V79L-69-20H69Z',enamel)
        line('M-69-20H69M0-85V79',white,1.7)
        for(let j=0;j<2;j++)g(j?-1:7,j?105:85,.22,1,()=>face('M-17-8L17 8V-8L-17 8Z',gold))
      })
      cloud(69,20,.55)
      break
    case 'last-fantasy':
      moon(54,-55,45)
      for(let j=-2;j<=2;j++)g(j*36,Math.abs(j)*22,0,1-.13*Math.abs(j),()=>{
        plate(-21,-26,42,108,0,brass)
        face('M-29-24L0-82L29-24Z',enamel)
        line('M0-82V-106',gold,2)
        face('M0-105Q18-'+(117+bob)+' 34-99L0-92Z',light)
        for(let i=0;i<2;i++)plate(-5,-12+i*26,10,17,5,ink)
        if(!j)plate(-12,43,24,44,8,shade)
      })
      cloud(-52,84,.87);cloud(49,92,.94)
      break
    case 'teacher':
      g(-22,49,0,1,()=>{
        plate(-50,-22,100,67,14,enamel)
        plate(-38,-39,76,18,4,brass)
        label('A+',0,26,31,white)
      })
      g(-20,11,.66+.06*sway,.86,()=>{
        face('M0 6C-40-47-32-105 0-148Q40-81 23-48L9-38L23-37Q17-9 0 6Z',paper)
        line('M0 12V-133',mid,2)
        for(let j=0;j<8;j++)g(0,-13-j*12,0,1,()=>line('M0 0L-17-19M0 1L16-17',mid,1))
      })
      break
    case 'the-abandoned':
      g(-13,0,.065*sway,1,()=>{
        disk(0,-92,12,null,gold,3)
        for(const a of [68,47,21])line('M-'+a+' 75V-7A'+a+' 72 0 0 1 '+a+'-7V75',gold,2)
        for(const y of [-12,27,73])o(0,y,70,10,null,light,2)
        plate(-76,73,152,15,5,silk)
        g(23,-10,-.19+.06*sway,1,()=>face('M0 0L58-13V41L0 56Z',glass))
        line('M36-8V37M53-10V32',gold,2)
      })
      line('M38-64Q59-66 60-44Q68-63 92-49M69-87Q76-88 83-78Q92-88 99-80',white,3)
      break
    case '4am':
      disk(0,0,91,shade,gold,2)
      moon(-14,-26,46)
      for(let j=0;j<11;j++){
        const x=j*16-83,h=12+47*(.5+.5*cos(j*12.9))
        rect(x,67-h,15,h,ink)
        rect(x+4,73-h,3,4,gold)
      }
      plate(-76,34,152,53,11,enamel)
      label('04',-33,73,39,white,'monospace')
      label('00',33,73,39,white,'monospace')
      for(const y of [53,68])disk(0,y,3,2*sin(t*3)>0?light:mid)
      star(42,-44,8+bob,white)
      break
    case 'lamant':
      both(()=>g(0,bob,0,1,()=>{
        face('M3-47C33-110 95-40 49 7Q29 30 42 46C-34 38 73-54 33-55Q18-58 16-43Z',paper)
        face('M7 47Q32 14 102 26Q95 82 15 69Z',silk)
        line('M32 59Q78 57 90 34M63 59L83 49',mid)
        disk(16,-55,2.6,ink)
      }))
      for(let i=0;i<4;i++)o(0,71,76+i*9,6+i*6,null,gold)
      heart(0,-18,.46,light)
      break
  }
}


function keepsakes(slug,style,v){
  const {c,g,p,o,rect,L,star,ink,mid,light,gold,sway,bob,t,disk,line,both,plate,
    silk,brass,paper,shade,enamel,glass,face,heart,moon,keys}=v
  function letter(x,y,k){
    g(x,y,-.08, k,()=>{
      plate(-84,-55,168,110,4,paper)
      line('M-82-52L0 11L82-52M-82 52L-19 0M82 52L19 0',mid,3)
      heart(0,10,.6,red)
    })
  }
  if(style==='mail'){
    switch(slug){
      case 'good-day':
        g(0,bob,-.12,1,()=>{
          face('M-42 18L-98 3L-69 32L-87 61L-35 45Q57 54 62-20L85-34L63-39Q41-73 12-38Z',paper)
          g(0,0,.15*sway,1,()=>{
            face('M11-5Q-21-63-87-77Q-73-6-29 5Q-57 27 11 18Z',silk)
            line('M-70-57L-8-4M-49-20L-12-7',mid,2)
          })
          disk(44,-36,4,ink)
          line('M78-31L72 13',gold,2)
          letter(63,34,.44)
        })
        break
      case 'nagging':
        both(s=>g(27,s*34+s*bob,0,1,()=>{
          plate(-64,-39,128,77,25,s>0?paper:enamel)
          p('M25 29L62 56L53 27Z',s>0?light:mid)
          for(let j=-1;j<=1;j++)disk(j*26,4*sin(t*3+j),6,s>0?mid:white)
        }))
        break
      case 'rain-drop':
        g(0,bob,0,1,()=>{
          face('M0-95C22-55 71-19 71 16A71 71 0 0 1-71 16C-71-19-22-55 0-95Z',glass)
          line('M-49-5Q-72 49-14 72',white,3)
          letter(0,15,.53)
        })
        break
      case 'lost-child':
        moon(29,-39,43)
        g(0,14+bob,.07*sway,1,()=>{
          face('M-102-10L-42 4L-10-57L53-1L102-26L51 50L-48 56Z',paper)
          face('M-102-10L0 13L102-26L0 41Z',enamel)
          face('M-48 56L0 13L51 50Z',brass)
          line('M-10-56L0 13',mid)
        })
        for(let i=0;i<4;i++)g(-80+bob,76+i*7,0,1,()=>line('M0 0q12-6 24 0t24 0t24 0t24 0t24 0t24 0t24 0',light,1.2))
        break
      case 'only-i-didnt-know':
        both(s=>g(4+bob,s*bob,.07,1,()=>{
          face('M0-47C28-95 87-67 87-19Q76 18 0 76L18 25L0 2L20-33Z',s>0?paper:enamel)
          for(let j=0;j<4;j++)line('M30 '+(j*11-28)+'l'+(39-5*j)+' -6',s>0?mid:white,1.6)
        }))
        line('M-9-35L12-13L-12 3L14 18L-6 32L4 44',gold,2.3)
        break
      case 'last-fantasy':
        letter(0,40,1.06)
        for(let j=-1;j<=1;j++)g(j*48,-43+Math.abs(j)*24+bob,0,j ? .76 : 1,()=>{
          plate(-20,-18,40,76,1,enamel)
          face('M-27-18L0-62L27-18Z')
          plate(-6,-8,12,26,5,paper)
        })
        face('M-89-12L0 54L89-12V95H-89Z',paper)
        line('M-89 95L-18 42M89 95L18 42',mid,2)
        heart(0,53,.59,mid)
        break
    }
    return
  }
  switch(slug){
    case 'only-i-didnt-know':
      g(0,0,-.15+.03*sway,1,()=>{
        plate(-80,-95,160,190,3,paper)
        rect(-70,-85,140,136,L(0,-85,0,49,ink,mid,light))
        moon(24,-38,30)
        face('M-70 5L-36-28L21 30L50-24L70-3V51H-70Z',shade,light)
        line('M-45 73Q-13 57 3 73Q9 92 27 65T50 72',mid,1.5)
        star(-36,-52,6,white)
      })
      break
    case 'scary-fairy-tale':
      both(()=>g(0,0,.06*sway,1,()=>{
        face('M12 107Q72 57 71-67L87-94L83-54L104-64L78-32L78 0L107-11L77 23L101 22L64 41L60 81Z',ink,light)
      }))
      g(0,-15,0,1,()=>{
        c.scale(1,.82+.17*sin(t*.78))
        face('M-81 0Q0-95 81 0Q0 95-81 0Z',paper)
        disk(0,0,33,enamel)
        o(0,0,7,28,ink,gold)
        star(16,-13,11,white)
      })
      break
    case 'only-i-piano':
      face('M-91 0Q-20-99 61-88L94-12Z',enamel)
      line('M-64 17L36-77',brass,5)
      face('M-102-9L69-37L99-13V34H-102Z',shade)
      for(const x of [-81,64])plate(x,32,11,62,3,brass)
      keys(-96,12,177,27,19)
      for(let i=0;i<5;i++)g(20+i*19,-68+18*sin(i+t),.19,.67,()=>{
        o(0,0,7,4,gold)
        line('M6 0V-23Q18-19 16-14',white,2)
      })
      break
  }
}
