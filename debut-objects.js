// Themed miniatures for the first releases. Positions are functions of the
// player time so scrubbing and a paused frame always show the same drawing.
const {PI,cos,sin}=Math
const ivory='#fff8df'
const cherry='#f55168'
export function debutObject(slug,style,v){
  if(style==='score')stage(slug,v)
  if(style==='chat'||style==='yarn')patches(slug,v)
  if(style==='hills')meadow(slug,v)
  if(style==='forest')winter(slug,v)
}

function stage(slug,v){
  const {g,L,R,rect,o,glow,star,disk,line,face,plate,heart,rays,halo,moon,light,gold,ink,mid,silk,enamel,paper,brass,shade,t,sway,bob}=v
  switch(slug){
    case 'not-like-this':
      g(-10,8,.52+.05*sway,.89,()=>{
        face('M0-31C-38-52-59-25-36 4Q-15 18-43 39C-86 90-23 113 0 108C56 113 83 69 42 36Q15 20 38 1C61-21 32-49 0-31Z',L(-55,0,50,0,mid,light,mid,ink,mid))
        plate(-7,-108,14,140,2,enamel)
        plate(-12,-134,24,32,9,brass)
        face('M-14 59H14L6 103H-6Z',ink)
        for(const j of [-1,1]){
          for(const y of [-128,-115])disk(j*16,y,5,silk)
          g(j*25,14,.25,1,()=>line('M-2 33Q-9 39-3 18T-1 1',ink,3.5))
        }
        for(let i=-1;i<2;i++)rect(i*5,-120,.86,196,ivory)
        g(24+bob*3,0,1.4,1,()=>{plate(-125,-4,217,5,2,brass);rect(-122,4,208,1,ivory)})
        star(-31,64,10,ivory)
      })
      break
    case 'slowly-doing':
      face('M-36-89H36L78 82H-78Z',brass)
      face('M-27-81H27L60 74H-60Z',shade)
      plate(-82,73,164,20,5,enamel)
      for(let j=0;j<21;j++)rect(-9,-71+j*6,j%5?15:22,1,ivory)
      g(0,53,.52*sin(t*2),1,()=>{
        plate(-3,-161,6,175,3,silk)
        plate(-14,-105,28,33,2,brass)
        line('M-13-88H13',ink,2)
      })
      disk(0,53,10,silk)
      break
    case 'good-day':
      g(-2,2,-.32+.04*sway,.93,()=>{
        plate(-78,-5,126,62,29,enamel,gold,8)
        plate(-64,9,100,33,16,ink)
        face('M-106-12H32Q84-13 95-54V45Q75 11 32 10H-106Z',L(0,-28,0,35,mid,gold,ivory,light,mid))
        o(94,-4,13,53,shade,gold,3)
        for(const x of [-47,-20,7]){
          plate(x,-36,13,75,4,brass)
          plate(x-4,-42,21,8,4,paper)
        }
        rect(-112,-16,9,29,gold)
        star(83,-34,12,ivory)
      })
      for(let j=0;j<3;j++)g(-62+j*51,-61-j*16+4*sin(t*2+j),.21,1,()=>{
        o(0,0,8,5,ivory);line('M7 0V-20L18-16',ivory,3)
      })
      break
    case 'night-of-the-first-breakup':
      halo()
      g(-7-bob,0,-.09,1,()=>{
        face('M0-82A82 82 0 0 0 0 82L-19 25L7 10L-26-29L-9-37Z',shade)
        moon(-35,-8,26)
      })
      g(9+bob,4,.09,1,()=>{
        face('M0-82A82 82 0 0 1 0 82L-19 25L7 10L-26-29L-9-37Z',silk)
        for(let j=0;j<5;j++)disk(25+26*cos(j*5),41*sin(j*5),6+j,mid+'77')
      })
      star(3,-14,11+bob,ivory)
      break
    case 'in-a-room-alone':
      face('M-83-16L0-86L83-16V81H-83Z',shade)
      line('M-103-8L0-94L103-8',brass,9)
      plate(-46,-23,92,72,4,R(0,0,77,ivory,gold,mid))
      line('M0-24V50M-45 1H45',ink,5)
      glow(-22,9,47+6*sway,gold+'99')
      rect(-66,51,132,5,gold)
      g(57,-32,bob*.03,1,()=>{rect(-1,0,2,28,gold);face('M-6 26H6L14 42H-14Z',paper)})
      break
    case 'merry-christmas-ahead':
      for(let j=0;j<3;j++)g(0,36-j*41,0,1-j*.16,()=>{
        face('M-86 38L0-57L86 38Q42 55 0 38Q-42 55-86 38Z',L(-71,0,61,14,ink,'#308175','#133a3e'),gold)
        line('M-68 22Q-17 38 53 0',ivory,2)
        for(let i=0;i<5;i++)disk(-54+26*i,18+9*cos(i*.8),5+sin(t*2+i),i%2?cherry:gold)
      })
      plate(-14,78,28,22,3,brass)
      g(0,-86,t*.13,1,()=>rays(5,0,()=>face('M0-24L9-6L0 7L-9-6Z',paper)))
      break
  }
}

function patches(slug,v){
  const {g,p,o,L,star,rect,ink,mid,light,gold,t,sway,bob,disk,line,both,rays,plate,
    silk,brass,paper,shade,enamel,glass,face,heart}=v
  function seam(s){
    v.c.setLineDash([5,4]);line(s,ivory,1.6);v.c.setLineDash([])
  }
  switch(slug){
    case 'nagging':
      both(s=>g(29,36*s+5*sin(t*1.7+s),s*.09,1,()=>{
        plate(-73,-43,146,83,26,s>0?silk:shade,ivory,2.6)
        face('M21 33L61 63L50 26Z',s>0?light:mid)
        if(s===1)heart(0,-2,.74+.07*sin(t*2),cherry)
        else for(let j=0;j<3;j++){
          const h=17+10*cos(t*2+j)
          plate(j*23-28,-h/2,10,h,5,gold)
          disk(j*23-23,22,5,light)
        }
      }))
      break
    case 'rain-drop':
      for(let j=0;j<4;j++)o(0,79,24+(j*21+11*t)%74,6+j*5,null,light+'b0',1)
      g(-3,-49+bob,0,1.22,()=>v.cloud(0,0,1.15))
      for(let j=-1;j<=1;j++)g(j*51,13+(t*24+(j+1)*23)%41,0,j ? .59 : .9,()=>{
        face('M0-44C-13-18-29-11-29 6A29 29 0 0 0 29 6Q30-6 0-44Z',glass)
        line('M-17 5Q-18 19-6 21',ivory,2)
      })
      break
    case 'love-attack':
      heart(0,bob,2.12,L(-65,-60,30,60,light,cherry,mid))
      seam('M0 68C-98-2-92-65-43-60Q-10-65 0-25Q36-91 70-42Q99-7 0 68Z')
      g(3*sway,1,-.64,1,()=>{
        rect(-116,-3,235,6,brass)
        face('M116 0L83-21L89 0L83 21Z',paper)
        for(let j=0;j<3;j++)g(-104+j*13,0,0,1,()=>face('M0 0L-11-17H1L12 0L1 17H-11Z',silk))
      })
      break
    case 'taking-a-train':
      g(0,13+bob*.35,0,1,()=>{
        plate(-88,-64,72,103,7,enamel)
        plate(-98,-75,92,13,6,silk)
        plate(-78,-51,48,36,3,paper)
        plate(-18,-27,98,66,8,silk)
        plate(33,-57,28,32,1,shade)
        plate(26,-64,42,12,3,brass)
        face('M82 31L104 62H63Z',enamel)
        for(let j=0;j<3;j++)g(-62+j*55,49,t*1.3,1,()=>{
          disk(0,0,24,shade,ivory,2)
          rays(7,0,()=>line('M0 0V-20',gold,2))
          disk(0,0,6,brass)
        })
        seam('M-80 24H73')
      })
      for(let i=0;i<4;i++)disk(46-i*19+bob,-65-i*12,6+i*2,ivory+'bf')
      break
    case 'marshmallow':
      g(0,bob,-.12+.1*sway,1,()=>{
        plate(-9,41,18,68,9,brass)
        plate(-74,-74,148,141,31,L(-72,-63,63,68,light,ivory,light,'#e28c99'))
        o(0,-56,69,24,paper,ivory,2)
        seam('M-61 30Q-56 52-29 52H39Q58 51 60 29')
        both(()=>{o(34,-5,5,9,ink);o(42,15,13,6,cherry+'7d')})
        line('M-11 10Q0 23 11 10',mid,3)
        star(56,-31,10,ivory)
      })
      break
    case 'morning-tears':
      g(0,-12+bob,0,1,()=>{
        rays(18,t*.12,()=>line('M0-80V-96',gold,3))
        disk(0,0,74,paper,ivory,2)
        both(()=>line('M21 6Q37 16 51 6',mid,4))
        seam('M-58-28Q0-100 58-28')
        g(-42,34+bob,0,1,()=>face('M0-19Q-32 24 0 23Q29 19 0-19Z','#9ccefa'))
      })
      v.cloud(41,74,.95)
      break
    case 'heart-beating-date':
      g(0,bob,.09*sway,1,()=>{
        heart(0,0,2.35,enamel)
        seam('M0 76C-150-31-50-106 0-35C44-106 148-37 0 76Z')
        line('M-108 0H-56L-40-22L-21 17L0-50L19 33L33-14L46 0H108',gold,5)
        star(91*sin(t*1.8),0,10,ivory)
      })
      break
  }
}


function meadow(slug,v){
  const {g,p,o,L,R,star,rect,ink,mid,light,gold,t,sway,bob,disk,line,both,rays,plate,
    silk,brass,paper,shade,enamel,glass,face,halo,heart,leaf,cloud}=v
  switch(slug){
    case 'looking-at-you':
      plate(-40,-24,80,22,6,brass)
      both(s=>g(48,1,s*.14,1,()=>{
        plate(-26,-62,52,46,5,silk)
        face('M-44 23L-29-43H29L44 23Z',enamel)
        disk(0,22,45,brass,ivory)
        disk(0,22,38,shade,gold,2)
        o(-10,11,16,9,ivory+'7f')
        star(-22+bob,2,9,ivory)
      }))
      break
    case 'boo':
      g(0,bob*2,.12*sway,1,()=>{
        face('M-71-8C-71-113 69-116 69-8Q73 43 96 52Q80 85 48 66Q27 94 0 67Q-30 96-51 72Q-73 87-97 47Q-76 47-71-8Z',R(-24,-45,124,ivory,light,'#918bdf'),ivory,2)
        both(()=>{o(33,-10,8,13,ink);o(43,12,12,5,'#f7819f')})
        line('M-10 6Q0 23 10 6',ink,3)
        g(43,-61,.45,1,()=>{
          face('M0 0Q-39-38-32 1Q-42 35 0 0Q37 37 31 2Q41-42 0 0Z',gold)
          disk(0,0,8,mid,ivory)
        })
      })
      break
    case 'pitiful':
      line('M-41 91Q-93-119 22-54',gold,4)
      leaf(-45,51,-.69,.85);leaf(-40,82,1.28,.81)
      g(19,-53,-.11+.16*sway,1,()=>{
        line('M0 0L0 90',gold,3)
        disk(0,92,10,paper)
        face('M-65 65Q-46 51-41 18Q-4-40 37 15Q47 51 65 65Q49 88 32 66Q0 95-32 66Q-52 87-65 65Z',L(-55,15,56,65,mid,light,ivory,light,mid))
        both(()=>line('M0 1Q21 12 23 67',light,2))
        face('M0 0L32-15L22 0L37 13Z',enamel)
      })
      break
    case 'a-dreamer':
      cloud(-42,70,.79)
      g(0,bob*2,-.09,1,()=>{
        face('M-41 4L-26 58H23L48 7Z',glass)
        plate(-33,45,64,21,6,brass)
        face('M65-24L104-59L97-18L106 14L61 2Z',enamel)
        o(-7,-15,92,56,silk,ivory)
        for(const r of [36,14])o(-7,-15,91,r,null,mid,1.6)
        for(let j=-2;j<=2;j++)disk(-10+j*16,-14,4,ink,gold)
        g(100,-17,t*3,1,()=>o(0,0,4,21,gold))
      })
      break
    case 'every-sweet-day':
      plate(-64,-43,128,129,26,R(-28,0,90,'#fffac6','#eca235','#a64b18'))
      plate(-58,-57,116,18,7,brass)
      face('M-61-39H61L60-11Q48 13 43-5V-16Q25-32 24-5V4Q9 30 5 2Q4-28-21-10Q-30 9-38-15Q-61-4-61-39Z',paper)
      for(let j=0;j<4;j++)rect(-55,50+j*6,111,2,gold+'ab')
      heart(-12,32,.48,cherry)
      g(38+34*sway,-74+bob,.38,1,()=>{
        both(()=>o(8,-13,7,12+3*sin(t*6),ivory))
        o(0,0,17,11,gold,ink,2)
        rect(-6,-10,6,20,ink);disk(10,-2,2,ink)
      })
      break
    case 'lost-child':
      disk(0,-92,13,null,brass,6)
      disk(0,1,84,brass,gold,2);disk(0,1,74,shade,ivory,2)
      rays(32,0,j=>line(j%4?'M0-68V-63':'M0-70V-52',gold,j%4?1:3))
      g(0,0,.47+.43*sway,1,()=>{
        face('M0-64L15 0H-15Z',cherry)
        face('M0 64L15 0H-15Z',paper)
        p('M0-59L13 0L0 57Z',ink+'60')
        disk(0,0,8,brass)
      })
      star(54,-57,10,ivory)
      break
    case 'four-without-me':
      line('M-64 94Q-13 73 0 0',gold,4)
      for(let i=0;i<4;i++)g(-12,5,PI*.25+i*PI*.5,1,()=>{
        const loose=i===0
        g(0,loose?-62-bob*2:-41,loose ? .18*sway : 0,loose ? .81 : 1,()=>{
          heart(0,0,.99,loose?paper:L(0,-36,0,35,light,'#5cb975',ink))
          line('M0 24V-16',ivory)
        })
      })
      break
    case 'well':
      both(()=>plate(51,-32,12,92,2,brass))
      plate(-68,-11,136,12,5,silk)
      g(0,-11,.14*sway,1,()=>{
        line('M0 0V25M-20 41Q0 3 20 41',ivory,2)
        face('M-21 31H21L17 58H-17Z',enamel)
      })
      plate(-77,42,154,50,6,shade)
      for(let j=0;j<3;j++)for(let i=0;i<5;i++)plate(-75+30*i,43+16*j,29,15,2,i%2?brass:paper)
      face('M-97-25L0-91L97-25Z',enamel)
      line('M-74-31L0-78L74-31',ivory,2)
      break
    case 'graduation-day':
      g(0,-18+bob,-.12,1,()=>{
        face('M-53-17H53V49Q0 86-53 49Z',shade)
        face('M-107-18L0-70L107-18L0 31Z',enamel)
        line('M0-18L81-5V42',gold,4)
        g(81,41,.19*sway,1,()=>face('M0 0L11 37H-11Z',silk))
        disk(0,-18,7,silk)
      })
      g(-19,78,.23,1,()=>{
        plate(-70,-13,140,26,6,paper)
        rect(-7,-15,14,30,cherry)
        o(69,0,6,13,mid,ivory)
      })
      break
    case 'ugly-duckling':
      for(let i=0;i<5;i++)o(0,59,89+i*4,10+i*6,null,light+'9e')
      g(0,bob,0,1,()=>{
        face('M-93-8Q-71 1-35-11Q0-20 16-14C-19-96 95-108 80-34Q80-18 60-8C86 27 61 62-3 62Q-88 58-93-8Z',R(28,-41,120,ivory,light,'#ee9945'))
        face('M65-44Q91-46 99-30L67-28Z','#ff9f47')
        disk(46,-53,6,ink);disk(44,-55,2,ivory)
        face('M-66 10Q-32 1 5 22Q-38 58-66 10Z',paper)
      })
      break
    case 'face-to-face':
      for(const s of [1,-1])g(0,0,(s<0?PI:0)+t*.32,.98,()=>{
        g(0,-50,0,1,()=>{
          face('M-55 0C-14-49 61-24 78 19Q39 49-55 0Z',s>0?paper:enamel)
          face('M-54 0Q-76-29-92-17L-83-1L-94 19Q-71 25-54 0Z',silk)
          disk(55,9,4,ink,ivory)
          line('M37-6Q27 3 29 20')
        })
      })
      break
    case 'lost-child-acoustic':
    case 'well-rock-ver':{
      const rock=slug==='well-rock-ver'
      g(0,3,.77+.064*sway,.91,()=>{
        if(rock)face('M-10 10L-76-42L-48 28L-86 95L22 61L58 92L43 29L91-9L16 9Z',L(-69,0,66,0,ink,mid,cherry,light))
        else{
          face('M0-11C-53-25-60 5-49 24Q-42 35-64 52C-104 139 104 139 64 52Q42 35 49 24C60 5 53-25 0-11Z',R(-29,42,102,gold,light,mid))
          disk(0,39,21,ink,gold,3)
        }
        plate(-11,-112,22,132,3,shade)
        plate(-15,-141,30,35,4,brass)
        for(let i=0;i<12;i++)rect(-11,-91+i*9,21,1,light)
        if(rock)for(let y=21;y<=44;y+=16)plate(-18,y,36,10,3,ink)
        plate(-23,rock?55:78,46,9,1,brass)
        for(let j=-2;j<=2;j++)rect(j*3,-121,.73,rock?184:201,ivory)
        star(36,59,9,ivory)
      })
      break
    }
  }
}


function winter(slug,v){
  const {g,o,rect,star,glow,ink,mid,light,gold,t,sway,bob,disk,line,both,plate,
    silk,brass,paper,shade,enamel,glass,face,moon}=v
  switch(slug){
    case 'lost-child':
      g(0,-84,.18*sway,1,()=>{
        disk(0,8,22,null,brass,4)
        plate(-49,24,98,15,4,brass)
        plate(-60,39,120,122,27,glass)
        plate(-65,159,130,20,4,brass)
        both(()=>line('M40 36L29 157M30 41L39 156',gold,3))
        plate(-29,134,58,22,6,enamel)
        glow(0,104,81+bob,gold+'e6')
        face('M0 135Q-36 124 3 63Q1 85 12 91Q34 121 0 135Z',paper)
        star(0,108,21+bob,ivory)
      })
      break
    case 'well':
      moon(40,-33,55)
      g(-12,bob,0,1,()=>{
        face('M-74 94L-56 40L-77 58L-56-14L-71-28L-31-94L-7-49L35-69L79-47L79-29L50-22L69-18L35-1L28 37L17 26L10 65L-9 54L-19 94Z',shade,light,1.9)
        face('M-43-60L-31-85L-22-45L-52-18Z',mid)
        face('M-41 80L-27-8L26-38L58-40L31-26L-7 31L-6 59Z',silk)
        disk(13,-41,4,ivory)
        line('M66-50L80-46L76-37',ink,6)
      })
      break
    case 'feel-so-good':
      g(0,bob*2,.07*sway,1,()=>{
        both(()=>line('M26-18Q52-59 43-98M44-73L75-85L86-103M39-52L66-63M45-81L26-102',brass,5))
        face('M-39-26L-7-43L31-26L45 11L22 44L10 74H-10L-22 44L-45 11Z',enamel)
        both(()=>{
          face('M32-19Q57-51 81-26Q68-2 38-1Z',silk)
          face('M15 7L34 1L25 16Z',ink)
        })
        o(0,52,24,26,paper)
        o(0,43,11,7,ink)
        star(0,-18,15,ivory)
      })
      break
    case 'every-sweet-day':
      plate(-75,-3,150,81,4,shade)
      plate(-60,-69,23,53,2,brass)
      for(let j=0;j<9;j++)rect(-73,4+j*9,146,1,light+'99')
      face('M-98 2L0-81L98 2Z',enamel)
      line('M-102 2L0-81L102 2',ivory,13)
      plate(-15,18,30,59,4,mid)
      both(()=>{
        plate(30,19,27,33,3,silk)
        line('M44 19V52M30 35H57',ink,2)
        glow(44,35,26+bob,gold+'8a')
      })
      o(0,83,108,11,paper)
      for(let i=0;i<4;i++)disk(-48-6*i+bob,-82-i*9,i*2.3+3,ivory+'b5')
      break
  }
}
