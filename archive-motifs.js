// Detailed subjects in a 200-unit square. The same drawing appears at
// cover and header scale, with all moving parts driven by the media clock.
const {PI,sin,cos}=Math
const tau=2*PI
export function drawArchiveMotif(d,slug,[ink,mid,light,gold],t){
  const {c,group:g,path:p,oval:o,rect,linear,radial,glow,star}=d
  const ivory='#fff7df'
  const line=(s,col=gold,width=1)=>p(s,null,col,width)
  const disk=(x,y,r,fill,edge,width)=>o(x,y,r,r,fill,edge,width)
  const ring=(r,col=gold,width=.7)=>disk(0,0,r,null,col,width)
  const rays=(n,angle,fn)=>{for(let i=0;i<n;i++)g(0,0,i*tau/n+angle,1,()=>fn(i))}
  const orbit=(r,a,size=6)=>star(r*cos(a),r*sin(a),size,ivory,.18)
  const sway=sin(t*.63)
  g(855,323,0,2.04,()=>{
    const foil=linear(-73,-75,75,86,gold,ivory,light,mid,gold,ivory,light)
    const enamel=linear(0,-80,34,80,light,mid,ink,mid)
    const glass=linear(-70,-60,52,55,ivory+'ad',mid+'66',light+'40',gold+'9b')
    const steel=linear(-80,0,80,0,mid,ivory,gold,mid,light,gold,ivory,mid)
    const shade=radial(-30,-42,119,light,mid,ink)
    const face=(s,fill=enamel,width=1.3)=>p(s,fill,gold,width)
    const plate=(x,y,w,h,r,fill,stroke=gold,width=1)=>{
      c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()
      c.strokeStyle=stroke;c.lineWidth=width;c.stroke()
    }
    function halo(r=103){
      ring(r,gold+'82',.55);ring(r+4,light+'8a',.42)
      orbit(r,.32*t-1)
      orbit(r+4,.32*t+2.2,3)
    }
    function crescent(x,y,r){
      g(x,y,-.44,r,()=>{
        glow(0,0,2.3,gold+'aa')
        p('M0-1A1 1 0 1 1-1 0A.87.87 0 0 0 0-1',ivory)
      })
    }
    function petal(n,angle,color){
      rays(n,angle,i=>{
        const fill=linear(-15,-75,17,0,i%2?ivory:color,color,mid)
        p('M0 0C-6-24-36-67-7-76Q0-79 2-74C24-82 24-47 0 0Z',fill,gold,.6)
        line('M0-7Q-4-40-2-64',ivory+'ae',.7)
      })
    }
    function leaf(x,y,turn,k){
      g(x,y,turn,k,()=>{
        p('M0 0Q-38-25 0-73Q33-27 0 0',linear(-12,-56,20,-12,light,mid,ink),gold,1)
        line('M0 0V-64M0-16L12-34M0-27L-12-42M0-37L9-49',gold+'bb',.65)
      })
    }
    function dial(x,y,r,angle){
      g(x,y,angle,r/40,()=>{
        disk(0,0,40,foil,ivory,1.4);disk(0,0,36,ink)
        rays(32,0,i=>line(i%4?'M0-34V-31':'M0-34V-26',light,.9))
        disk(0,0,23,steel);line('M0-10V-23',ink,3)
      })
    }
    function paper(){
      face('M-91-41Q-41-69 0-36Q41-69 91-41V48Q32 23 0 52Q-32 23-91 48Z',foil)
      for(const sign of [-1,1])g(0,0,0,1,()=>{
        c.scale(sign,1)
        face('M0-37Q32-70 86-48V37Q30 20 0 49Z',ivory)
        for(let i=0;i<8;i++)g(0,9*i,0,1,()=>line('M10-29Q35-44 73-37',mid+'a9',.95))
      })
      line('M0-36V48',mid,2)
    }
    function wing(sign,k){
      g(0,0,sign*.16*sway,k,()=>{
        c.scale(sign,1)
        for(let i=0;i<5;i++)g(41,0,.18*i,1-i*.058,()=>{
          face('M0 7Q59-8 80-62Q85-7 0 18Z',foil)
          line('M6 10Q43-1 70-34',mid,.7)
        })
      })
    }
    function rain(){
      for(let i=0;i<32;i++){
        const x=sin(i*34)*103,y=((i*137+t*(32+i%5*7))%207)-105
        if(Math.abs(x)>62||y<0)g(x,y,.25,1,()=>line('M0-8V1',light+'ae',.8))
      }
    }
    glow(0,-4,151,light+'55')
    switch(slug){
      case 'eight':
        disk(0,1,94,linear(0,-93,0,95,ivory,gold,light,mid),ivory,1)
        for(let i=0;i<12;i++){
          const y=i*6+21,x=Math.sqrt(94*94-y*y)
          rect(-x,y,2*x,1+i*.27,mid+'9c')
        }
        g(0,-4,.11*sin(t*.5),1,()=>{
          line('M-22 11C-221-137-154 117-39 35S107-24 95 16C86 58 45 58 8 31',ink+'94',2)
          line('M-22 10C-221-138-154 116-39 34S107-25 95 15C86 57 45 57 8 30',ivory,1.1)
          g(11,-10+7*sway,-.17,.97,()=>{
            face('M-90-14L99-53L28 49L-7 19L-31 40L-29 3Z',ivory)
            p('M-29 3L99-53L-7 19L-31 40Z',mid)
            p('M-7 19L99-53L28 49Z',foil)
            star(96,-52,9,ivory)
          })
        })
        break
      case 'unlucky':
        for(let i=0;i<2;i++)g(i?38:-46,i?33:-32+.6*sway,(i?-.3:.4)+sway*.13,i?1:.87,()=>{
          face('M-46-33L-22-52H58L35-33Z',foil)
          face('M35-33L58-52V26L35 49Z',mid)
          plate(-46,-33,81,82,9,shade,ivory,1.7)
          for(const [x,y] of i?[[0,0]]:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]])disk(x*22-5,y*22+8,6.5,foil,ivory,.75)
          for(let j=0;j<3;j++)o(46,j*21-21,3.6,5,gold)
          for(let j=0;j<2;j++)o(j*38-11,-43,6,3,ink)
          star(35,-33,9,ivory)
        })
        break
      case 'the-visitor':
        face('M-64 63V-25A64 64 0 0 1 64-25V63Z',enamel)
        face('M-53 63V-23A53 53 0 0 1 53-23V63Z',linear(0,-67,0,70,ink,mid,light,ivory))
        crescent(20,-33,16)
        for(let i=0;i<5;i++)plate(-54-i*8,64+i*7,108+i*16,7,1,enamel,gold,.6)
        g(-53,0,0,1,()=>{
          c.scale(.72+.13*sway,1)
          face('M0 63V-23Q0-76 71-85V86Z',shade)
          line('M7 54V-22Q7-66 62-74V74Z')
          disk(51,8,4,foil)
        })
        for(let i=0;i<6;i++)star(17+30*cos(i*8+t*.2),-2+44*sin(i*7+t*.24),3,ivory)
        break
      case 'blueming':
        line('M-8-27Q9 28-10 103',light,2.6)
        leaf(-6,95,-.94,.95);leaf(-4,74,.99,1.1)
        g(0,-19,0,1,()=>{
          for(let i=0;i<4;i++)g(0,0,.3*i+t*.06*(i%2?1:-1),1.14-i*.22,()=>petal(7,0,i%2?'#518cff':light))
          disk(0,0,9,foil);star(0,0,15,ivory)
        })
        break
      case 'above-the-time':
        halo()
        rays(60,t*.045,i=>line(i%5?'M0-99V-96':'M0-99V-90',gold,i%5 ? .65 : 1.6))
        face('M-47-71C-44-13 39-1 47 71H-47C-39 0 44-13 47-71Z',glass)
        for(const sign of [-1,1])g(0,0,sign*PI/2,1,()=>{
          plate(70,-59,9,118,4,steel)
          plate(-70,-53,140,5,2,foil)
        })
        p('M-33-43Q0-53 33-43L0-4ZM-43 68Q0 24 43 68Z',foil)
        for(let i=0;i<10;i++)disk(.7*sin(t+i),(t*27+i*5)%49-4,.96,ivory)
        break
      case 'lullaby':
        g(0,0,sway*.13,1,()=>{
          crescent(0,0,77)
          for(let i=-1;i<=1;i++)g(i*52,-112,0,1,()=>{
            const h=82+sin(i*4)*24
            rect(0,0,.65,h,gold)
            star(0,h,12+i*4,gold)
          })
          for(let i=0;i<16;i++)disk(75*cos(i*.17-.74),75*sin(i*.17-.74),1.65,light)
        })
        break
      case 'love-poem':
        g(-4,34,-.09,1,paper)
        g(9+8*sway,44+sin(t*1.35)*3,.54,.91,()=>{
          face('M0 0L-15-30L-9-58H9L15-30Z',foil)
          line('M0 0V-35',ink,1.4)
          disk(0,-30,3,ink)
          plate(-11,-171,22,118,10,enamel)
          for(let i=0;i<4;i++)rect(-11,-68-i*6,22,2,gold)
          line('M10-161Q20-161 17-119',gold,3)
          star(0,0,9,ivory)
        })
        break
      case 'bbibbi':
        g(0,0,-.17+.045*sway,1,()=>{
          plate(-100,-59,200,139,20,ink)
          plate(-100,-70,200,138,20,linear(0,-80,42,70,ivory,light,'#ffae17',mid),gold,2)
          plate(-86,-54,172,72,8,ink)
          plate(-78,-46,156,55,6,linear(0,-41,0,8,'#5d6236','#18291f'))
          c.fillStyle=gold;c.font='bold 30px monospace';c.textAlign='center';c.fillText('BBIBBI',-12,-6)
          for(let i=0;i<4;i++)rect(51+i*5,-14-i*4,3,6+i*4,sin(t*3+i)>.4?light:ivory)
          for(let i=0;i<4;i++)plate(-82+i*31,33,24,14,6,enamel,ink,2)
          disk(66,40,15,'#e93928',ink,2)
          glow(66,40,16+6*sway,'#ffb54c')
          for(let i=0;i<3;i++)g(67,-64,-.36,1,()=>o(0,0,16+13*i,16+13*i,null,gold+'87',1))
        })
        break

      case 'autumn-morning':
        face('M-81 79V-9A81 81 0 0 1 81-9V79Z',linear(0,-94,0,64,mid,light,gold,ivory))
        disk(29,5+4*sway,24,ivory);glow(29,5,46,gold)
        face('M-80 34Q-48 2 0 38T80 36V78H-80Z',mid,.4)
        face('M-80 47Q-24 73 21 47T80 41V78H-80Z',ink,.4)
        line('M-80 23H80M0-90V77M-80-8H80M-58-64L0-8L58-64',ink,5)
        plate(-90,76,180,8,3,steel)
        for(let i=0;i<5;i++)leaf(-65+i*6,76,-.7+i*.32+.04*sway,.52)
        break
      case 'secret-garden':
        halo()
        g(-2,5,-.64+.08*sway,1,()=>{
          rays(4,0,()=>o(0,-74,11,17,null,light+'79',.9))
          o(0,-39,39,39,null,foil,7)
          for(let j=0;j<4;j++)g(0,-39,j*PI/2,1,()=>o(0,-16,15,18,null,gold,2))
          disk(0,-39,7,ivory)
          plate(-5,-3,10,104,4,foil)
          face('M4 60H30V71H22V78H30V91H4Z',foil)
          for(let i=0;i<3;i++)plate(-10,i*6+4,20,4,2,steel)
          star(-29,-67,9,ivory)
        })
        leaf(-62,66,-.64,.73);leaf(-74,52,.17,.53)
        break
      case 'sleepless-rainy-night':
        rain()
        g(0,-4,.17+.07*sway,1,()=>{
          line('M0-80V66C0 99 38 98 38 68',foil,5)
          for(let i=0;i<4;i++){
            const a=-98+i*49
            face('M0-68Q'+a+'-70 '+a+' 4q24-17 49 0Q'+(a+49)+'-70 0-68Z',i%2?foil:enamel)
          }
          for(let i=0;i<5;i++)disk(-98+i*49,5,2.6,ivory)
        })
        break
      case 'last-night-story':
        g(0,0,t*.53,1,()=>{
          disk(0,0,94,ink,gold,1.8)
          for(let i=41;i<93;i+=2.6)ring(i,light+'5d',.45)
          rays(2,.15,()=>p('M-9-39L-33-85L7-91L2-40Z',gold+'34'))
          disk(0,0,39,foil);ring(33,mid);disk(0,0,5,ink)
          star(0,-71,6,ivory)
        })
        line('M84-82L89 20L49 54',steel,6)
        disk(84,-82,13,foil)
        g(50,54,-.6,1,()=>plate(-14,-7,28,14,3,mid))
        break
      case 'by-the-stream':
        for(let i=0;i<3;i++)o(0,17,63+i*25,27+i*13,null,light+'96',.72)
        g(0,0,t*.19,1,()=>rays(2,0,i=>g(0,-44,sway*.21,1,()=>{
          face('M-68 0C-22-50 4-25 42 7L72-2Q57 10 63 25L40 13C-9 3-47 34-68 0',i?foil:ivory)
          p('M-45-16Q-14-32 4-12Q-8 8-36 12Z',i?light:'#ee753a')
          face('M-9 0Q10 4 23 23Q1 23-9 0',gold)
          disk(-52,-4,3,ink)
        })))
        break
      case 'everyday-with-you':
        for(const x of [-62,62])g(x,34,t*.49,1,()=>{
          ring(43,ink,6);ring(40,ivory,2);rays(18,0,()=>line('M0 0V-39',gold+'92',.85));disk(0,0,4,foil)
        })
        line('M-62 34L-22-19L-5 34ZM-5 34L42-23L-22-19L-28-38M62 34L34-52H58',light,4)
        plate(-46,-44,38,8,4,foil)
        face('M43-43H89L82-12H51Z',foil)
        for(let i=0;i<5;i++)g(53+i*8,-45+sin(i*3)*9,t*.22,.16,()=>petal(5,0,light))
        g(-5,34,t*.49,1,()=>{ring(12,ivory);line('M-12-11L11 12',gold,3)})
        break
      case 'dlwlrma':
        leaf(3,-56,-.81,.9);leaf(0,-55,.97,.81)
        g(-4,14,t*.07,1,()=>{
          disk(0,0,80,'#fa9138',ivory,2);disk(0,0,74,ivory)
          rays(10,0,i=>p('M0-9L-19-65Q0-74 19-65Z',i%2?'#ffa738':'#ff7a47',gold,.9))
          rays(70,.01,()=>line('M0-23V-59',ivory+'4b',.7))
          disk(0,0,9,gold)
        })
        star(63,-27+8*sway,8,ivory)
        break
      case 'palette':
        face('M-6 81C-116 91-147-75-6-88C111-99 139 19 70 19C-15 12 70 76-6 81Z',ivory,2)
        disk(12,5,14,ink,gold)
        ;['#f182ae','#ffad59','#a9db82','#4ad7d8','#5583e5','#ae7ce5'].forEach((v,i)=>{
          const a=2.44+i*.619
          disk(77*cos(a),62*sin(a),13,v);o(77*cos(a)-3,62*sin(a)-6,6,2,ivory+'b9')
        })
        g(38,37,.73+.12*sway,1,()=>{
          face('M0 92L-7-53H7Z',mid)
          plate(-9,-68,18,36,3,steel)
          face('M-8-68Q-15-79 6-104Q5-93 10-79L8-68Z',enamel)
        })
        break
      case 'ending-scene':
        for(const x of [-45,35])g(x,-40,t*.4,1,()=>{
          disk(0,0,39,foil);ring(36,ink)
          rays(6,0,()=>disk(0,-23,9,ink))
          disk(0,0,5,mid)
        })
        plate(-83,-2,146,77,9,enamel,ivory,1.5)
        face('M63 20L104 5V68L63 52Z',steel)
        line('M-36 76L-56 102M9 76L29 102',gold,5)
        plate(-68,14,77,45,4,ink)
        for(let i=0;i<4;i++)rect(-58,22+i*8,55,3,foil)
        disk(39,34,8,'#ff7965');glow(39,34,16+sway*6,light)
        break
      case 'cant-love-you-anymore':
        line('M-68-46C-148 83-35 121 4 57S157-107 67 38',ivory,1.4)
        for(const s of [-1,1])g(s*51,-s*13+s*5*sway,s*.32,.94,()=>{
          c.scale(s,1)
          face('M0-76Q59-26 10 74L-18 61L-12 35L3 32Q15-2-1-36L-19-38L-27-60Z',linear(0,-77,0,70,ivory,s===1?gold:light,mid))
          line('M-21-42L8-55M-10 40L17 55',ink,3)
        })
        face('M-1-8C-22-38-51-4-4 28L-11 9L-3 3ZM6-9C33-37 45-1 4 29L3 12L11 4Z',foil)
        break
      case 'jam-jam':
        plate(-64,-58,128,146,22,glass,ivory,2)
        face('M-56-15Q-20-32 15-15Q39-7 56-20V62Q56 80 38 80H-37Q-56 80-56 62Z',linear(0,-40,0,76,'#ff6d76','#bd1447','#670f2a'))
        plate(-65,-81,130,28,7,steel)
        for(let i=-55;i<60;i+=7)rect(i,-77,2,19,ink+'76')
        plate(-58,-5,116,62,6,ivory)
        g(2,21,.13*sway,1,()=>{
          p('M0-5C34-23 24 14 0 27C-24 14-34-23 0-5','#cf3056')
          for(let i=-1;i<=1;i++)leaf(0,-4,i,.26)
        })
        star(-48,-38,9+3*sway,ivory)
        break
      case 'black-out':
        g(-2,2,.27+.08*sway,1,()=>{
          line('M0 6V86M-43 87H43',foil,5)
          face('M-91-61H91L0 16Z',glass)
          p('M-53-32L61-41L0 10Z',linear(0,-40,0,12,gold,mid))
          line('M5-15L66-98',ivory,2)
          disk(43,-72,15,'#ec4c94',gold)
          for(let i=0;i<13;i++)disk(26*sin(i),-10-((t*12+i*41)%41),.9+i%3,ivory)
        })
        break
      case 'full-stop':
        plate(-63,-88,126,84,4,ivory)
        for(let i=0;i<4;i++)rect(-50,-74+i*8,90-i*6,1,mid)
        disk(27+5*sway,-50,4,ink)
        plate(-91,-33,182,65,9,enamel);plate(-105,-37,210,12,5,steel)
        face('M-87 10H87L105 65H-105Z',shade)
        for(let y=0;y<3;y++)for(let i=-5;i<6;i++)disk(i*(13+y)+2*(y%2),19+y*17,6,i===Math.round(sway*5)&&y===1?light:ink,ivory,1)
        plate(-104,65,208,15,5,steel);plate(-54,60,108,6,2,ivory)
        break
      case 'through-the-night':
        o(0,-63,29,43,null,foil,3)
        plate(-48,-36,96,104,24,glass,ivory)
        glow(0,24,104,gold+'d7')
        g(0,46,.07*sin(t*3),1+.07*sin(t*2),()=>p('M0 2Q-29-2 0-59Q29-4 0 2',ivory))
        face('M-59-34L-25-56V-71H25V-56L59-34ZM-61 84L-41 59H41L61 84Z',steel)
        line('M-47-33L44 59M47-33L-44 59',mid,3)
        for(let i=0;i<11;i++)star(sin(i+t*.2)*92,cos(i*7+t*.32)*89,3+i%4,gold)
        break
      case 'love-alone':
        g(0,0,-.065,1,()=>{
          line('M-50 93L-46-63Q0-99 46-63L50 93M-20-68V17M0-72V17M20-68V17',foil,5)
          plate(-59,13,118,18,6,steel)
          line('M-38 33L-33 78M38 33L33 78M-46 59H46',gold,3)
          g(0,0,sway*.035,1,()=>{
            line('M-33 11Q18 4 55-19',light,2)
            leaf(7,0,-.58,.42);g(55,-19,.13,.34,()=>petal(7,0,light))
          })
        })
        break
      case 'dear-name':
        g(0,sway*8,-.1,1,()=>{
          face('M-100-38L-39 3L23-93L37-6L82-60L102-45L82-47L44 32L-24 60Z',foil)
          face('M-43 20L23-93L1 20L-24 60Z',ivory)
          face('M-24 60L1 20L76-1L44 32Z',glass)
          line('M-100-38L1 20L44 32',mid)
          star(23,-93,10,ivory)
        })
        break

      case 'shoes':
        for(let i=0;i<2;i++)g(i?29:-42,i?23:-26,(i ? .16 : -.23)+.09*sway,.81,()=>{
          face('M-46-78H24L14 4Q30 48 86 35Q91 65 51 69H-5L-33 43L-37 69H-54L-59 27L-42 0Z',shade)
          plate(-57,-84,88,20,5,foil)
          line('M-57 24Q-25 32-3 60H62M-48-57L-51 13',ivory,1.5)
          for(let j=0;j<5;j++)g(4-j*1.5,j*14-54,0,1,()=>{
            line('M-10 0L9 10M9 0L-10 10',gold,1.5)
            disk(-10,0,2,ivory);disk(10,0,2,ivory)
          })
          star(67,36,12,gold)
        })
        break
      case 'zeze':
        g(0,55,0,.89,paper)
        line('M0 82Q-14-5 19-90M-4 5L-44-32M4-28L40-47',gold,3)
        for(let i=0;i<7;i++)leaf(i%2?5:-5,-i*12+26,(i%2?1:-1)*(1.09+.1*sway-i*.073),.98-i*.05)
        star(22,-91,10,ivory)
        break
      case 'twenty-three':
        o(0,72,94,17,foil)
        plate(-70,-13,140,88,11,enamel)
        for(let i=0;i<3;i++)rect(-70,17+i*19,140,6,i===1?light:gold)
        face('M-71-14H71V15Q59 46 48 11Q36-4 22 15T0 14T-26 14T-47 10T-71 15Z',ivory)
        c.textAlign='center';c.fillStyle=gold;c.font='bold 67px Georgia,serif';c.fillText('23',0,-22)
        for(const x of [-23,21])g(x,-79+.7*sway,x*.005*sway,1,()=>{
          glow(0,0,21,light)
          p('M0 4Q-10 0 0-14Q11 0 0 4',ivory)
        })
        break
      case 'the-shower':
        rain()
        for(let i=0;i<6;i++)g(i*26-66,4,0,1,()=>{
          const h=8+(t*14+i*17)%64
          p('M0 '+h+'q-10 15 0 17q10-2 0-17',foil)
        })
        g(0,-21+3*sway,0,1,()=>{
          face('M-64 24C-119 25-107-38-68-32C-81-63-32-83-9-61C25-99 72-65 64-35C112-46 120 23 69 24Z',linear(0,-72,0,26,ivory,light,mid))
          line('M-72-32Q-47-30-46-10M-11-61Q7-55 6-35M65-35Q46-31 48-15',ivory)
        })
        break
      case 'red-queen':
        halo()
        face('M-53-64L-24-45L0-79L24-45L53-64L32-26H-32ZM-29-19H29Q7 23 49 60H-49Q-7 23-29-19Z',linear(-42,0,42,0,ink,'#d11e42',light,'#ba1234',ink))
        for(const [y,w] of [[-28,75],[-15,63],[51,94],[61,111],[72,128]])plate(-w/2,y,w,9,4,steel)
        for(const x of [-53,0,53])disk(x,x?-65:-81,6,foil)
        p('M0-4L10 12L0 28L-10 12Z',foil)
        star(0,-83,10+sway*3,ivory)
        break
      case 'knees':
        g(0,0,.12*sin(t*.91),1,()=>{
          line('M-102 57Q0 120 102 57',foil,8)
          face('M-74-39L-49-81L-36-62Q-13-58-14-20Q2-5 39-13L62-25L47 18L68 67H46L17 28H-24L-50 67H-70L-46 7L-50-32L-73-23L-89-36Z',foil)
          face('M-25-17Q1 0 32-12L18 17H-13Z',mid)
          line('M49-15Q82-59 92 4L81 29',light,7)
          disk(-55,-49,3,ink);star(1,6,8,ivory)
        })
        break
      case 'glasses':
        g(0,1,-.21+.04*sway,1,()=>{
          line('M-99-12L-41-73Q-26-88-21-66M99-12L77-74Q63-86 58-65M-13-4Q0-13 13-4',foil,4)
          for(const s of [-1,1])g(s*53,0,0,1,()=>{
            disk(0,0,45,glass,foil,5)
            ring(41,ink);orbit(45,.5*t+s,9)
            line('M-25 14L8-28M-11 19L9-7',ivory+'95',3)
          })
        })
        break
      case 'heart':
        wing(1,1);wing(-1,1)
        g(0,0,0,1+.045*sin(t*2.5),()=>{
          const shape='M0 67C-119-18-33-83 0-39C33-83 119-18 0 67Z'
          face(shape,foil)
          g(0,0,0,.85,()=>face(shape,shade))
          line('M0-27V44M-12 8H12',gold,1.6)
          star(0,8,13,ivory);star(35,-49,7,ivory)
        })
        break
      case 'my-old-story':
        line('M-61-38L43-97',gold,2);disk(43,-97,3,ivory)
        plate(-100,-50,200,125,15,enamel,foil,3)
        plate(-89,-39,110,102,9,ink)
        for(let i=0;i<16;i++)rect(-81,-33+6*i,95,3,steel)
        plate(31,-37,57,28,5,ivory)
        for(let j=0;j<13;j++)rect(36+j*4,-34,1,j%3?6:11,ink)
        rect(57+18*sway,-34,2,21,'#ba2833')
        dial(59,30,25,sway)
        break
      case 'flower':
        line('M-6 102Q0 75 0 8',gold,3)
        leaf(-3,100,-1.2,.74);leaf(-1,91,1,.87)
        g(0,-11,0,1.06,()=>{
          petal(13,t*.03,light);petal(11,-t*.04,ivory)
          disk(0,0,23,shade,gold)
          rays(19,.04*t,()=>disk(0,16,1.7,gold))
        })
        break
      case 'pierrot-smiles-at-us':
        g(0,0,sway*.1,1,()=>{
          for(let i=-4;i<=4;i++)g(i*17,67-i*i,0,1,()=>o(0,0,12,21,i%2?light:ivory,gold,1))
          face('M-64-40Q0-93 64-40Q66 48 0 64Q-66 48-64-40',ivory)
          face('M-65-33L-14-95L49-50Z',shade)
          disk(-15,-96,9,foil)
          for(const x of [-25,25]){
            p('M'+x+'-35l9 24-9 16-9-16Z',ink)
            disk(x,-9,3,ivory)
          }
          disk(0,8,8,'#bc3c2d');line('M-27 21Q-1 46 27 21','#bf4029',4)
        })
        break
      case 'when-love-passes-by':
        g(0,5+4*sway,-.23,1,()=>{
          plate(-90,-58,180,116,3,ivory)
          line('M-90 58L0-8L90 58',mid,1.2)
          face('M-90-58H90L0 16Z',foil)
          disk(0,9,19,'#a62d31',ink);disk(0,9,14,null,gold)
          star(0,9,8,ivory)
          for(let j=0;j<4;j++)g(27,-40+j*5,0,1,()=>line('M0 0q10-6 18 0t18 0t18 0',mid))
        })
        break
      case 'meaning-of-you':
        g(0,0,.63+.06*sway,1,()=>{
          face('M0 100C-58 100-62 58-39 41C-24 21-47-4 0-7C47-4 24 21 39 41C62 58 58 100 0 100Z',foil)
          plate(-9,-88,18,107,2,ink)
          plate(-14,-117,28,36,5,steel)
          disk(0,38,17,ink,mid,3);disk(0,38,20,null,gold)
          plate(-21,70,42,6,1,ink)
          for(let i=0;i<13;i++)rect(-9,-77+7*i,18,1,light)
          for(let i=-2;i<=2;i++)rect(2.5*i,-99,.66,173,ivory)
          star(10,-94,7,ivory)
        })
        break
      case 'dreams-in-summer-night':
        plate(-56,-72,112,164,29,glass,ivory)
        plate(-49,-89,98,25,6,steel)
        crescent(0,6,35)
        for(let i=0;i<16;i++){
          const x=44*cos(i*4+t*.29),y=7+63*sin(i*17+t*.36)
          star(x,y,3+2*sin(i+t),gold)
        }
        break
      case 'boom-ladi-dadi':
        rect(-1,-124,2,44,gold)
        disk(0,5,87,shade,ivory,1.5)
        g(0,5,0,1,()=>{
          for(let j=0;j<11;j++){
            const angle=(j-5)*.26
            for(let i=0;i<24;i++){
              const a=i*tau/24+t*.44
              if(cos(a)<.04)continue
              const x=87*sin(a)*cos(angle),y=87*sin(angle)
              const bright=cos(6*a-j*3)
              rect(x-9*cos(a)*cos(angle),y-9*cos(angle),18*cos(a)*cos(angle),18*cos(angle),bright>.79?ivory:bright>.24?gold:bright>-.48?light:mid)
            }
          }
          orbit(86,t*.44,15);orbit(75,-t*.37+2.5,10)
        })
        break
    }
  })
}
