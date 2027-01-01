// Background plates are printed once per release/track pair. The brighter
// rim and atmosphere stay on the illustration side, away from the type.
const {PI,cos,sin}=Math
const milk='#fff6dd'
export function vintageGround(d,{style,colors}){
  const {c,group:g,path:p,star,rect,random,oval:o,glow,linear}=d
  const [ink,mid,light,gold]=colors
  const line=(s,color=gold+'b9',w=1)=>p(s,null,color,w)
  const sides=fn=>{
    for(const x of [0,1200])g(x,0,0,1,()=>{c.scale(x?-1:1,1);fn()})
  }
  const radial=(n,angle,fn)=>{
    for(let j=0;j<n;j++)g(855,325,j*PI*2/n+angle,1,()=>fn(j))
  }
  const flecks=(n,small,large)=>{
    for(let j=0;j<n;j++){
      const x=random()*1220,y=random()*680,r=small+random()**3*large
      o(x,y,r,r,(j%3?gold:light)+'13',milk+'1d',.8)
    }
  }
  function blossom(x,y,a,k){
    g(x,y,a,k,()=>{
      for(let i=0;i<5;i++)g(0,0,i*PI*.4,1,()=>{
        p('M0 0Q-22-23-4-35L0-29L4-35Q22-23 0 0',linear(0,0,0,-32,mid,light,milk),gold,.8)
        line('M0 0V-16',milk)
      })
      o(0,0,4,4,gold)
    })
  }
  function branch(){
    p('M-20 660Q130 646 250 488Q164 630 94 644Q245 595 376 631Q172 613 64 689H0Z',ink,light+'65',2)
    for(let j=0;j<30;j++){
      const x=random()*300,y=651-x*(j%2 ? .61 : .11)+random()*38-26
      if(j%3)blossom(x,y,random()*3,.36+random()*.9)
      else g(x,y,.4+random(),1,()=>p('M0 0Q-30-41 0-65Q17-33 0 0',mid,gold,1))
    }
  }
  if(style==='deco'){
    // Gilded towers and stepped borders of an Art Deco theatre.
    radial(96,.03,i=>{
      const r=i%4?322:445
      p('M0-112L-5-'+r+'L6-'+r+'Z',i%4?gold+'11':gold+'23')
    })
    for(const k of [1,1.035,1.26])g(855,325,0,k,()=>{
      line('M0-291L255 0L0 291L-255 0Z',gold+'91',1.25)
    })
    for(let i=0;i<23;i++){
      const h=43+random()*102
      g(i*58-45,674-h,0,1,()=>{
        p('M-27 170V1H-17V-16H-6L0-33L6-16H17V1H27V170Z',ink+'f1',gold+'8c',1.2)
        for(let j=-1;j<=1;j++)rect(j*12-1,4,2,h,gold+'53')
      })
    }
    sides(()=>{
      for(let i=0;i<5;i++){
        const n=i*7
        line('M'+(23+n)+' 650V'+(133-n)+'L'+(132+n)+' '+(24+n)+'H600',gold+'94',1.2)
      }
      for(let i=0;i<13;i++)line('M22 22L'+(26+i*11)+' '+(158-i*11),gold+'b1',1.1)
    })
  }else if(style==='piano'){
    for(let j=0;j<6;j++){
      const a=j*10
      line('M-10 '+(153-a)+'C280 '+(-89-a)+' 702 '+(285-a)+' 1210 '+(51-a),gold+'83',1.4)
    }
    for(let i=0;i<29;i++){
      const r=232+i*2.9
      o(855,327,r,r,null,i%6?gold+'38':milk+'9c',i%6 ? .8 : 1.3)
    }
    g(721,568,-.102,1,()=>{
      rect(-782,-12,1500,190,ink)
      rect(-782,-8,1500,2,gold)
      for(let j=-25;j<22;j++){
        rect(j*32,0,30,200,linear(0,0,0,153,mid,milk,light))
      }
      for(let i=0;i<46;i++)if(i%7!==2&&i%7!==6){
        const x=(i-24)*32-10
        rect(x,0,18,87,ink);rect(x+2,2,13,75,linear(0,0,0,69,mid,ink))
      }
    })
    flecks(64,3,36)
  }else if(style==='radio'){
    for(let i=0;i<11;i++)o(855,323,231+i*36,231+i*36,null,(i%2?gold:light)+'56',1.4)
    for(let j=0;j<2;j++)g(0,j?621:50,0,1,()=>{
      for(let x=0;x<1200;x+=8){
        const r=3+random()*39*Math.abs(sin(x/61+j))
        rect(x,-r,2.6,2*r,(x%3?light:gold)+'8a')
      }
    })
    for(let i=0;i<16;i++)g(855,323,.035*i,1,()=>o(0,0,588,99+i*5,null,light+'3c',1))
  }else if(style==='castle'){
    // Moonlit miniature proscenium, with tiny suspended stars.
    for(let i=0;i<3;i++)g(855,303,0,1+i*.062,()=>{
      line('M-237 288V-7Q-237-165 0-242Q237-165 237-7V288',i===2?gold:light+'84',1.3)
    })
    for(let j=0;j<24;j++){
      const x=j*53+random()*16,y=32+random()*94*(x>565&&x<1100 ? .34 : 1)
      rect(x,0,1,y,gold+'a1')
      star(x,y,3+random()*14,milk)
    }
    for(let i=0;i<3;i++)for(let j=-1;j<56;j++){
      const x=j*24,h=14+random()*62+137*Math.abs(x/600-1)**4
      g(x,601+i*34,0,1,()=>{
        const col=i===0?mid:i===1?ink+'bc':ink
        p('M-16 95V0L0-'+h+'L16 0V95Z',col,light+'32',.7)
        if(j%2)o(0,-h,1.2,1.2,gold)
      })
    }
    for(let j=0;j<3;j++)line('M0 '+(571+j*11)+'Q399 '+(663+j*8)+' 781 '+(587+j*11)+'T1250 582',gold+'72')
  }else if(style==='mail'){
    g(853,331,-.112,1,()=>{
      rect(-254,-258,508,516,ink+'8f')
      for(const s of [-1,1]){
        for(let j=-244;j<=244;j+=23){
          o(j,256*s,6,6,null,gold+'d2',1)
          o(251*s,j,6,6,null,gold+'d2',1)
        }
      }
      line('M-234-237H234V237H-234Z',gold+'cb',2)
    })
    for(let i=-1;i<39;i++)for(const y of [14,646])g(i*32,y,-.45,1,()=>rect(0,0,20,15,(i%2?gold:light)+'b4'))
    for(let i=0;i<6;i++)line('M0 '+(527+i*9)+'q75-31 150 0t150 0t150 0t150 0',gold+'88',2)
    for(const r of [69,77,88])o(133,545,r,r,null,light+'9e',2)
    star(132,549,44,light+'ad',.24)
  }else if(style==='film'){
    flecks(155,4,81)
    for(const y of [0,607]){
      rect(0,y,1200,68,ink)
      for(let i=0;i<24;i++)rect(i*50+9,y+20,30,27,linear(0,0,1270,0,mid,gold,light,mid))
    }
    for(let i=0;i<70;i++)rect(random()*1200,0,random()*1.2,675,milk+'18')
    for(let i=0;i<2;i++)for(let j=0;j<2;j++)g(44+i*1112,100+j*475,0,1,()=>{
      c.scale(i?-1:1,j?-1:1);line('M0 57V0H57',milk,2)
    })
  }else if(style==='monday'){
    o(855,290,235,235,light+'37',gold+'bd',1.5)
    radial(60,0,i=>line(i%5?'M0-260V-251':'M0-260V-235',gold,i%5?1:3))
    for(let i=0;i<27;i++){
      const x=i*50-32,h=random()*99+40
      rect(x,675-h,47,h,ink+'cf')
      for(let j=0;j<5;j++)rect(x+j*8+3,688-h,4,9,gold+'9e')
    }
  }else if(style==='sunrise'||style==='peach'){
    if(style==='sunrise'){
      o(855,322,250,250,'#d94455b8',gold,1.5)
      for(let j=0;j<5;j++)for(let i=-1;i<=14;i++)for(let r=1;r<=6;r++){
        o(i*100-j%2*50,566+j*32,8*r,8*r,ink+'b2',gold+'69',1)
      }
    }else{
      flecks(116,3,57)
      for(let i=0;i<5;i++)g(855,324,i*.3,1,()=>o(0,0,251+i*6,239,null,gold+'71',1.3))
    }
    sides(branch)
  }else if(style==='crystal'){
    radial(36,0,i=>{
      p('M-41-365L0-149L23-427Z',i%3?light+'14':gold+'32',milk+'62',.8)
    })
    for(const y of [0,675])for(let i=0;i<66;i++)g(i*20,y,y ? .1 : PI,random()*.96+.12,()=>p('M-35 0L0-158L33 0Z',light+'26',milk+'8e',1))
  }else if(style==='lights'||style==='twins'||style==='hearts'){
    for(const x of [48,570,1120])g(x,0,0,1,()=>{
      const u=842-x
      p('M-12 0H12L'+(u+320)+' 675H'+(u-320)+'Z',linear(0,0,0,675,milk+'67',gold+'13',light+'00'))
    })
    if(style==='twins')for(let i=0;i<3;i++)g(853,321,-.49+i*.49,1,()=>o(0,0,478,193,null,light+'8c',1.7))
    if(style==='hearts')for(let j=0;j<10;j++)g(855,305,0,1+j*.11,()=>line('M0 234C-511-90-162-342 0-170C162-342 511-90 0 234',gold+'6d',1))
    for(let i=0;i<400;i++){
      const x=random()*1200,y=589+random()*90
      glow(x,y,10+random()*22,(i%2?gold:light)+'70')
      o(x,y,2,3,milk)
    }
  }
  if(style==='sunrise'||style==='monday')glow(331,413,364,ink+'d0')
  if(style==='sunrise'||style==='monday')glow(331,413,364,ink+'d0')
  glow(335,300,486,ink+'f5')
  glow(855,328,286,ink+'af')
}
