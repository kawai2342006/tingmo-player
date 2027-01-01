import {vintageObject} from './vintage-objects.js?v=25'
import {archiveScenes} from './archive-scenes.js'
import {drawArchiveMotif} from './archive-motifs.js'
// Small vector subjects painted at the media clock's absolute position.
// Keeping transforms local lets a backwards seek reconstruct the same frame.
const tau=Math.PI*2
const {sin,cos}=Math
export function drawMotif(d,slug,scene,t,panoramic=false){
  if(scene.cut)return vintageObject(d,slug,scene,t)
  const [night,mid,light,gold]=scene.colors
  if(archiveScenes[slug])return drawArchiveMotif(d,slug,[night,mid,light,gold],t)
  const {c,group,path,rect,oval,linear,radial,glow,star,random}=d
  const pearl='#fff6df'
  const metal=linear(-160,-125,147,183,gold,pearl,light,gold,mid,gold,pearl)
  const line=(data,color=gold,width=2)=>path(data,null,color,width)
  const circle=(x,y,r,fill,stroke,width)=>oval(x,y,r,r,fill,stroke,width)
  const ring=(r,color=gold,width=1.6)=>circle(0,0,r,null,color,width)
  const spokes=(n,turn,draw)=>{for(let i=0;i<n;i++)group(0,0,i*tau/n+turn,1,()=>draw(i))}
  const stamp=(draw,angle=0,scale=1)=>group(855,325,angle,scale,draw)
  const gleam=(r,phase,size)=>star(cos(phase)*r,sin(phase)*r,size,pearl,.2)
  const halo=(r=192)=>{
    ring(r,gold+'88')
    ring(r+9,gold+'44')
    gleam(r,t*.38-.74,18)
  }
  function moon(x,y,r,rose=false){
    glow(x,y,r*2.4,(rose?light:gold)+'9c')
    circle(x,y,r,radial(x-r*.3,y-r*.36,r*1.28,pearl,rose?light:'#ffe8d4',rose?mid:gold),pearl,2)
    for(let i=0;i<85;i++){
      const a=random()*tau,u=random()*r*.86
      circle(x+cos(a)*u,y+sin(a)*u,r*random()*.12,i%2?'#ffffff25':mid+'13')
    }
  }
  function grooves(radius){
    circle(0,0,radius,radial(-40,-50,radius*1.36,mid,night,'#0d0714'),gold,2)
    for(let j=.46;j<1;j+=.032)ring(radius*j,light+'55',1.1)
    circle(0,0,radius*.41,metal)
    circle(0,0,radius*.07,night)
    spokes(2,.27,()=>path('M-18 -59L-54 -144L-1 -153L1 -60Z','#fff3da25'))
  }
  function flower(){
    spokes(5,0,()=>path('M0 0Q-85-93-30-126Q-12-133 0-118Q23-146 45-112Q72-72 0 0',linear(0,-142,0,-8,pearl,light,mid),gold,1.4))
    spokes(26,t*.03,i=>{
      line('M0 0L0 -48',gold,1.2)
      circle(0,-48,2+i%3,pearl)
    })
    circle(0,0,13,gold)
  }
  function gulls(){
    for(let i=0;i<5;i++){
      const a=sin(t*1.5+i)*10-11
      group(615+i*73+sin(t*.2)*94,160+56*cos(i*3+t*.25),.1,.5+.22*(i%3),()=>{
        line('M-25 '+a+'Q-6 -9 0 0Q9 -10 25 '+a,pearl,3)
      })
    }
  }
  switch(slug){
    case 'unknown-planet':
      stamp(()=>{
        glow(0,0,304,light+'a2')
        circle(0,0,154,radial(-52,54,220,night,night,mid,light),light,2)
        for(let i=0;i<6;i++)oval(0,0,227+i*9,33+i*6,null,i===2?light:gold+'77',i===2?4:1.2)
        path('M-153 -4A153 153 0 0 1 153 -4Z',radial(-52,54,220,night,night,mid,light))
        const x=cos(.35*t-2.35)*255,y=sin(.35*t-2.35)*78
        glow(x,y,48,light);circle(x,y,12,pearl)
        gleam(155,-.5+.4*sin(t*.32),25)
      },-.42)
      break
    case 'dear-my-crazy-soulmate':
      stamp(()=>{
        for(let i=0;i<2;i++)group(0,0,i*Math.PI,1,()=>{
          const color=i?light:gold
          oval(98,0,124,80,null,color,1.8)
          for(let n=0;n<32;n++){
            const a=t*.6-n*.035
            circle(98+124*cos(a),80*sin(a),4-n/9,color)
          }
          glow(120,0,108,color)
          circle(120,0,52,radial(104,-22,73,pearl,color,mid,night))
        })
        star(0,0,28,pearl)
      },-.5+sin(t*.19)*.48)
      break
    case 'bye-summer':
      moon(867,325,109)
      gulls()
      group(877+sin(t*.27)*62,535+sin(t)*6,sin(t*.9)*.05,1,()=>{
        path('M-90-4L81-4L53 22H-68Z',night,gold,2)
        path('M-5-186L-86-14H-6ZM4-162Q68-89 74-14H4Z',linear(-55,-151,30,-12,pearl,gold,'#cd7262'),pearl,2)
        line('M0 -6V-193',night,3)
        for(let j=0;j<8;j++)oval(-j*11,25+j*6,100-j*7,1.5,gold+'9a')
      })
      break
    case 'red-sneakers':
      stamp(()=>{
        halo()
        path('M-156 53Q-147 35-79 22L-12-74L114-107L134 58H-154Z',linear(0,-93,0,69,'#ff8273','#c41437','#650b23'),gold,3)
        path('M-156 53Q-152 29-98 26L-63 57H135V86H-155Z',pearl)
        line('M-152 73H131',mid,4)
        for(let i=0;i<5;i++)group(-65+i*14,15-i*18,-.1,1,()=>{
          circle(0,0,7,night,pearl,2)
          line('M0 0L-13 -11',pearl,6)
        })
        circle(77,-29,33,pearl)
        star(77,-29,31,mid)
        group(-10,-67,.17*sin(t),1,()=>{
          line('M0 0C-133-96-158 65 0 0C154-149-41-129 0 0Q-76-111-183-41T-335-68',gold,6)
        })
      },-.17+.04*sin(t),1.04)
      break
    case 'never-ending-story':
      stamp(()=>{
        halo()
        for(const s of [-1,1])group(0,0,0,1,()=>{
          c.scale(s,1)
          path('M0 74Q55 31 177 74L164-94Q82-140 0-78Z',metal,pearl,3)
          for(let j=-63;j<64;j+=16)line('M14 '+j+'q42-36 133-7',mid,1)
          path('M0 68Q28 26 97 8L70-158Q20-128 0-78Z',pearl+'ab',gold)
        })
        const turn=Math.cos(t*.86)
        group(0,0,0,1,()=>{
          c.scale(turn,1)
          path('M0 67L6-89Q70-182 158-159L171 28Q80-9 0 67',linear(0,0,171,-80,gold,pearl),pearl)
        })
        star(0,-116,32,pearl)
      },-.11)
      break
    case 'october-4th':
      stamp(()=>{
        halo(156)
        spokes(60,0,i=>line('M0 -148v'+(i%5?6:17),gold,i%5?1.5:4))
        c.font='italic 79px Georgia,serif';c.fillStyle=pearl;c.textAlign='center'
        c.fillText('10',-54,-20);c.fillText('04',54,64)
        line('M-82 89L82-89',gold,2)
        group(0,0,t*.12+.76,1,()=>line('M0 24V-144',light,2))
        circle(0,0,6,pearl)
      })
      break
    case 'last-scene':
      stamp(()=>{
        rect(-153,-202,306,404,night)
        c.beginPath();c.rect(-153,-202,306,404);c.clip()
        for(let j=-1;j<3;j++)group(0,j*179-(t*20)%179,0,1,()=>{
          rect(-116,-82,232,161,linear(0,-85,0,85,mid,light,gold))
          circle(54,-19,31,pearl)
          path('M-116 1L-32 32L37 4L116 44V80H-116Z',mid)
          path('M-116 65L116 34V80H-116Z',night)
          for(let i=-4;i<=4;i++)for(const x of [-145,128])rect(x,i*20-7,15,12,gold)
        })
      },.2)
      break
    case 'beauty':
      stamp(()=>{
        halo(190)
        for(let i=0;i<4;i++)group(0,0,i*.52+sin(.5*t+i)*.22,1.34-i*.26,flower)
        gleam(100,-t*.35,20)
      },0,.98)
      break
    case 'square-dream':
      stamp(()=>{
        for(let j=0;j<10;j++)group(0,0,j*.135+sin(t*.5+j*.12)*.4,1-j*.075,()=>{
          path('M-166-166H166V166H-166Z',night+'23',j%2?gold:light,3)
        })
        star(0,0,48,pearl,t*.25)
      },.68)
      break
    case 'shopper':
      stamp(()=>{
        halo(202)
        path('M-184 -50L-93 -137H93L184 -50L0 157Z',metal,pearl,3)
        path('M-184-50H184L84-11L0 157L-78-50L0-137L77-50L0 157L-184-50',mid+'a3',pearl,2)
        path('M-93-137L-78-50H77L93-137L0-89Z',gold+'bc',pearl,2)
        path('M-78-50L0 157L22-50',light+'ce')
        star(86,-123,37+16*sin(t),pearl)
        star(-134,-50,28,pearl)
      },.08*sin(t*.8))
      break
    case 'holssi':
      stamp(()=>{
        line('M77 363Q-77 160 0 0',gold,5)
        spokes(56,.1,i=>{
          const r=115+29*sin(i*2.2)
          group(0,0,0,1,()=>{
            if(i%6===1)c.translate(0,-(t*18+i*9)%192)
            line('M0 0V-'+r,gold+'aa',1.4)
            for(let j=-4;j<=4;j++)line('M0 -'+r+'l'+j*3+' -21',pearl,1.7)
          })
        })
        glow(0,0,91,gold)
        circle(0,0,19,pearl)
      },sin(t*.63)*.15)
      break
    case 'shh':
      stamp(()=>{
        grooves(177)
        path('M0-50A50 50 0 1 1-44 24A56 56 0 0 0 0-50',night)
      },t*.25)
      stamp(()=>{
        circle(187,-134,26,metal)
        line('M187 -134L163 50L101 106',pearl,8)
        group(98,109,-.78,1,()=>rect(-25,-10,50,20,gold))
      })
      break
    case 'love-wins-all':
      stamp(()=>{
        for(const s of [-1,1])group(s*(69+sin(t*.71)*16),0,s*.47,1,()=>{
          oval(0,0,103,148,null,metal,16)
          oval(0,0,107,152,null,pearl,2)
          gleam(108,s*3,17)
        })
        star(0,0,24+sin(1.2*t)*12,pearl)
      },-.22)
      break
    case 'i-stan-u':
      stamp(()=>{
        for(let j=0;j<5;j++)group(0,282,sin(.86*t+j)*.62,1,()=>{
          path('M0 0L-57-620H57Z',linear(0,0,0,-612,gold+'68',gold+'00'))
        })
        halo()
        path('M-132 62L-181-98L-76-30L0-148L76-30L181-98L132 62Z',metal,pearl,3)
        rect(-131,77,262,17,gold)
        for(let i=-2;i<=2;i++)circle(i*50,33,11,mid,pearl,2)
        star(0,-148,34,pearl)
      },-.085)
      break
    case 'drama':
      stamp(()=>{
        path('M-200 174V-14A200 200 0 0 1 200-14V174Z',night,metal,8)
        for(const s of [-1,1])group(0,0,0,1,()=>{
          c.scale(s,1)
          for(let j=0;j<6;j++)group(j*6,0,0,1,()=>{
            const x=139+j*10+sin(t*.73)*12
            path('M'+x+' 171Q65 62 129 27Q-1-24-8-206Q190-190 190-8V171Z',linear(85,70,162,-139,mid,night,mid),light+'99',2)
          })
          for(let i=0;i<18;i++)circle(212*cos(i*.09),-14-212*sin(i*.09),3+sin(i+t*2)*2,gold)
        })
        rect(-207,170,414,7,gold)
        glow(0,102,140,gold+'99')
        star(0,52,65+sin(t*.95)*12,pearl)
      })
      break
    case 'next-stop':
      moon(849,176,60)
      group(1010,239,0,1,()=>{
        rect(-6,0,12,343,night)
        rect(-66,-10,132,16,night)
        circle(0,0,80,mid,gold,4)
        circle(0,0,74,pearl,night,6)
        spokes(12,0,()=>line('M0 -62V-54',night,3))
        line('M-33 -9L0 0V-43',night,5)
        group(0,0,t*tau/60-.74,1,()=>line('M0 -55V18',mid,2))
        circle(0,0,5,night)
      })
      break
    case 'winter-sleep':
      moon(910,206,88)
      for(let i=0;i<26;i++)group(650+random()*528,537,0,.4+random(),()=>{
        path('M0-119L-29-54H-18L-39-22H-25L-48 0H48L25-22H39L18-54H29Z',mid,light,1.4)
      })
      group(862,511,0,1,()=>{
        rect(-99,-97,198,104,night)
        rect(55,-159,18,62,night)
        path('M-126-79L-2-185L126-79Z',night,pearl,11)
        for(let i=0;i<15;i++){
          const a=(i/15+t*.12)%1
          circle(64+sin(a*5)*30,-167-a*109,9+a*22,'#fff5eb25')
        }
        glow(3,-52,121+sin(t*2)*10,'#ffbb6680')
        for(const x of [-52,38])for(let i=0;i<4;i++)rect(x+i%2*16,-68+Math.floor(i/2)*16,13,13,gold)
      })
      break
    case 'you':
      stamp(()=>{
        halo()
        for(const s of [-1,1])group(s*109,36*s+16*sin(t+s),.2*s,.8,()=>{
          c.scale(-s,1)
          path('M-130-78L-38 2L61-138L32-43L97-95L61-3L156-53L68 27L-20 69Z',metal,pearl,2)
          path('M-130-78L-47 25L61-138L-29 48L61-3L-20 69',light+'aa',pearl,2)
          line('M-29 48L97-95',mid,2)
        })
        star(0,0,26,gold,t*.24)
      },-.3)
      break
    case 'love-letter':
      stamp(()=>{
        path('M-169-70L0-208L169-70V126H-169Z',mid,gold,3)
        group(0,-54+sin(t*.74)*22,0,1,()=>{
          rect(-138,-91,276,187,pearl)
          for(let i=0;i<6;i++)line('M-101 '+(i*17-56)+'q14-13 30 1t30 1t30 1t30-1t30-3t30 1',mid+'99',1.8)
        })
        path('M-169 -73L0 33L169-73V126H-169Z',metal,pearl,2)
        path('M-169 126L0 1L169 126',gold,pearl,2)
        circle(0,26,34,'#8e2322',mid,4)
        circle(0,26,26,null,gold,1.5)
        star(0,26,18,gold)
      },-.21)
      break
    case 'strawberry-moon':
      moon(846,267+sin(.4*t)*12,154,true)
      group(846,268,-.39,1,()=>{
        line('M-154-38C-304-48-337 56 0 56S292-41 154-38',pearl,3)
        line('M-170-44C-321-40-299 69 0 69S308-45 170-44',gold,1.4)
        star(244*cos(t*.45),62*Math.abs(sin(t*.45)),24,pearl)
      })
      break
    case 'lilac':
      group(844,174,-.48+.05*sin(t*.43),1,()=>{
        glow(0,0,125,'#fff7e49a')
        path('M0 -54A54 54 0 1 1-52 15A47 47 0 0 0 0-54',pearl)
        star(34,-43,18+5*sin(t),pearl)
      })
      for(let i=0;i<3;i++){
        const p=(t*.16+i*.33)%1,x=993-p*550,y=38+p*222+i*44
        line('M'+x+' '+y+'l173-70',linear(x,y,x+173,y-70,pearl,pearl+'00'),1.7)
        star(x,y,8,pearl)
      }
      break
    case 'flu':
      stamp(()=>{
        halo()
        for(let i=0;i<84;i++){
          const x=5*i-206,f=sin(.19*i+t*1.46)*sin(i*.038)*121
          rect(x,-f,1,2*f,light+'6b')
          circle(x,f,3,gold)
          circle(x,-f,3,light)
        }
        line('M-236 0H-85L-48-43L-22 85L9-156L48 58L81 0H229',pearl,4)
      },-.26)
      break
    case 'coin':
      stamp(()=>{
        halo(219)
        c.scale(.22+.78*Math.abs(cos(.85*t)),1)
        circle(0,0,187,metal,night,6)
        ring(165,mid,5)
        ring(132,mid,2)
        spokes(68,0,()=>line('M0-140V-158',mid,5))
        path('M0-109L79 0L0 109L-79 0Z',mid,pearl,3)
        path('M0-85V85L-59 0Z',gold)
        gleam(169,t*.85,28)
      },.28)
      break
    case 'hi-spring-bye':
      group(894,176,sin(t*.5)*.09,1,()=>{
        path('M340-114Q195 70-11 68L147 38L7-71L169 23L309-127Z',night)
        for(let i=0;i<19;i++)group(271-i*18,52+sin(i)*29-i*i*.35,i+t*.04,.18+.16*random(),flower)
        group(-70,71,-.46,.72,flower)
      })
      gulls()
      break
    case 'celebrity':
      stamp(()=>{
        halo(201)
        glow(0,0,249,gold+'9a')
        spokes(48,t*.06,i=>line('M0-84V-'+(160+i%4*32),gold+'92',1.3))
        spokes(8,-t*.09,i=>{
          const y=i%2?-105:-185
          path('M0 0L-37 -37L0 '+y+'L37 -37Z',metal,pearl,1.5)
          path('M0 0L0 '+y+'L37-37',mid+'af')
        })
        star(0,0,48+14*sin(1.1*t),pearl)
      })
      break
    case 'troll':
      stamp(()=>{
        for(const s of [-1,1])group(s*112,s*56,s*t*.71,.76,()=>{
          grooves(138)
          group(0,0,0,1,()=>gleam(94,s*1.6,20))
        })
        line('M-112-170C215-237-170 223 120 170',gold,5)
      },sin(.4*t)*.3)
      break
    case 'empty-cup':
      stamp(()=>{
        oval(0,125,193,32,metal,pearl,3)
        oval(119,19,60,55,null,gold,14)
        path('M-133-54Q-134 118 0 119Q134 118 133-54Z',metal,pearl,3)
        oval(0,-54,133,38,mid,pearl,5)
        oval(0,-54,121,28,night,gold,2)
        for(let i=0;i<5;i++){
          const drift=sin(.74*t+i*.43)*96
          line('M'+(i*14-29)+' -58c'+drift+' -80 '+(-drift*1.8)+' -94 0 -207',linear(0,-61,0,-265,pearl+'ab',light+'00'),5)
        }
      },-.09)
      break
    case 'my-sea':
      group(891,281,0,1,()=>{
        const a=.41*sin(t*.73)
        group(0,0,a,1,()=>path('M0 0L-570-101V99Z',linear(0,0,-570,0,pearl,pearl+'00')))
        path('M-17 19L-41 171H41L17 19Z',pearl,mid,3)
        rect(-31,-25,62,49,night)
        path('M-43-25L0-64L43-25',night)
        glow(0,0,84,gold)
        rect(-19,-17,38,34,pearl)
      })
      if(panoramic)break // The header has its own edge-to-edge waves.
      for(let i=0;i<8;i++){
        const y=434+i*38
        group(0,y,0,1,()=>{
          const offset=sin(.93*t+i*.8)*60
          group(offset,0,0,1,()=>path('M-84 0q108 -53 218 0t218 0t218 0t218 0t218 0t218 0t218 0v75H-84Z',linear(0,-26,0,58,mid,night),light,2.3))
        })
      }
      break
    case 'ah-puh':
      stamp(()=>{
        for(let i=0;i<30;i++){
          const r=12+random()**3*62,x=480*random()-230,y=380-((random()*760+t*(27+r*.72))%760)
          circle(x,y,r,radial(x+r*.16,y-r*.16,r*1.33,mid+'00',light+'12',gold+'a0'),light,1.9)
          oval(x-r*.42,y-r*.55,r*.16,r*.074,pearl)
        }
        group(0,25+sin(t*.92)*31,.2*sin(t*.7),1,()=>{
          path('M-183-85Q-89-100 0-21Q81-99 176-81Q140 15 54 13Q20 24 17 98H-20Q-30 17-61 11Q-163 17-183-85',metal,pearl,3)
          line('M-147-65Q-30-27-5 63M138-63Q33-25 8 71',mid,3)
        })
      })
      break
    case 'epilogue':
      stamp(()=>{
        rect(-165,96,330,78,mid)
        rect(-170,96,340,9,metal)
        rect(-172,167,344,11,gold)
        oval(0,87,141,18,night,gold,3)
        star(110*sin(t*1.2),86,10,pearl)
        line('M-107 83Q-152-72-18-88',gold,19)
        path('M-67-84Q51-72 55-206L179-20Q33-80-36-61Z',metal,pearl,2)
        group(88,-127,-.62,1,()=>{
          oval(0,0,98,125,radial(14,23,140,night,mid,gold),pearl,4)
          spokes(24,0,()=>line('M0 0V-93',gold+'73',1))
          circle(0,0,22,night)
          for(let i=0;i<4;i++){
            const r=(t*25+i*50)%200
            oval(0,0,r,r*1.26,null,pearl+'86',1.4)
          }
        })
      })
      break
  }
}
