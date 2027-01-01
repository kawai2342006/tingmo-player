// Colour, typography and motion belong to the release, not to a video ID.
// Shared tracks can therefore appear on different sleeves.
const type={
  book: ['Georgia, "Iowan Old Style", "Noto Serif TC", "Songti TC", "PMingLiU", "Yu Mincho", serif',550,'.045em'],
  etched:['"Bodoni 72", Didot, "Times New Roman", "Songti TC", "Noto Serif CJK TC", serif',600,'.09em'],
  ink:['"Snell Roundhand", "Monotype Corsiva", "Kaiti TC", DFKai-SB, KaiTi, "Noto Serif TC", Georgia, serif',550,'.04em'],
  round:['"Arial Rounded MT Bold", ui-rounded, "Hiragino Maru Gothic ProN", "PingFang TC", "Microsoft JhengHei", sans-serif',650,'.012em'],
  bold:['"Avenir Next", Futura, "Century Gothic", "PingFang TC", "Microsoft JhengHei", sans-serif',800,'.016em'],
  wide:['"Trebuchet MS", "Gill Sans", "PingFang TC", "Noto Sans CJK TC", sans-serif',600,'.11em'],
  print:['"Courier New", "Kaiti TC", "Noto Serif TC", "Songti TC", monospace',600,'.035em'],
  classic:['"Palatino Linotype", Palatino, "Book Antiqua", "Songti TC", "Yu Mincho", "Noto Serif CJK TC", serif',600,'.025em']
}
const release=(scene,dark,mid,accent,second,face,motion)=>({
  scene,dark:'#'+dark,mid:'#'+mid,accent:'#'+accent,second:'#'+second,
  font:type[face][0],words:face==='ink'?'Georgia, "Kaiti TC", "DFKai-SB", "Noto Serif TC", serif':type[face][0],weight:type[face][1],tracking:type[face][2],motion
})
export const themes={
  'Unknown Planet':release('orbit','080e1e','294580','8ceaff','bc9afa','wide','cosmos'),
  'Bye, Summer':release('tide','0c1b24','256676','ffbc86','6fd5c4','ink','foam'),
  'A Flower Bookmark 3':release('poppies','1e1116','853e48','ffaaa1','e9d494','book','petal'),
  'The Winning':release('queen','19090f','7a182b','ff959e','ffcf80','etched','confetti'),
  'Pieces':release('letters','171716','675443','edcca1','afc9cb','print','paper'),
  'strawberry moon':release('moon','160f2d','733968','ffa3cf','d4b4ff','round','cosmos'),
  'LILAC':release('lilac','160f28','614394','dbacff','ffaecd','etched','petal'),
  'eight':release('sunset','201425','924337','ffbd7b','ff8589','wide','confetti'),
  'Love Poem':release('poem','071128','1d438c','91caff','d1dbfc','ink','cosmos'),
  'BBIBBI':release('signal','1c1710','86580c','ffdc58','fb8d49','bold','meter'),
  'A Flower Bookmark 2':release('fern','0e1b1a','396657','b5e298','ffdda4','ink','leaf'),
  'Palette':release('paint','12172a','3f4d7e','8cd6ff','ffafbd','round','paint'),
  'CHAT-SHIRE':release('cat','150f25','683f79','e6a6ff','8ce2c0','classic','paint'),
  'A Flower Bookmark':release('daisy','1b1713','71503e','ffda98','fda69e','book','petal'),
  'Monday Afternoon':release('monday','121925','3f6687','a9e8fa','ffd9a6','wide','foam'),
  'Modern Times – Epilogue':release('deco','110e19','64442a','ffda80','efa881','etched','confetti'),
  'Modern Times':release('piano','1a110f','774326','ffbf72','ffe4bc','classic','meter'),
  'Can You Hear Me?':release('radio','111527','334896','96b6ff','e6a0fb','round','meter'),
  'Aishiteru (Live)':release('lights','200f21','813253','ffb0c3','ffdf9f','ink','glow'),
  'Friend (Live)':release('twins','0b1926','286b84','8de9f9','ddb8fe','classic','glow'),
  'Good Day (Japanese Version)':release('sunrise','220f19','933149','ffa1aa','fde4b0','bold','petal'),
  'Uaena Song':release('hearts','150d2e','5e3da0','ccb6ff','f6aacd','round','glow'),
  'The Spring of Twenty':release('peach','1c1318','92513c','ffba9b','bedc9b','ink','petal'),
  'Ice Flower':release('crystal','0a1723','2d536e','afe6ff','b6bfff','etched','snow'),
  'I□U':release('mail','16162a','453965','f9b7e2','ade2ff','print','paper'),
  'Last Fantasy':release('castle','110e20','4a376f','d7b7ff','ffda97','classic','cosmos'),
  'Real+':release('film','0a1a1e','235e61','83e6d2','d7d9af','wide','paper'),
  'Real':release('score','210d13','791d33','ff8f9c','f5c19e','book','meter'),
  'Nagging':release('chat','201522','813956','ffb1cc','9fe7ed','round','confetti'),
  'IU...IM':release('yarn','1a161e','5c486a','efaed7','ffdd93','print','paper'),
  'Growing Up':release('hills','101b1b','446850','bded9b','ffca8f','round','leaf'),
  'Lost and Found':release('forest','0b1320','33486a','a4c9f6','dbc0a4','book','snow')
}
const fallback=release('harbor','0b1621','244964','79f2d4','ffb886','round','foam')
const stageThemes={
  night:release('night','08132a','293f78','ffde9a','acdcff','ink','glow'),
  chips:release('chips','16110b','624017','ffd474','f18a6e','etched','confetti'),
  hands:release('hands','241027','90386d','ffc4da','ffdf9c','classic','petal')
}
export const themeFor=album=>stageThemes[album?.stage]??themes[album?.name]??fallback
const sleeves=new Map()
export function dress(node,album){
  const t=themeFor(album)
  if(node.dataset.scene===t.scene)return t
  node.dataset.scene=t.scene
  node.dataset.motion=t.motion
  if(!sleeves.has(t.scene)){
    sleeves.set(t.scene,'url("data:image/svg+xml,'+encodeURIComponent(illustration(t))+'")')
  }
  const vars={bg:t.dark,wash:t.mid,mint:t.accent,foil:t.second,face:t.font,words:t.words,
    weight:t.weight,tracking:t.tracking,illustration:sleeves.get(t.scene)}
  for(const [k,v] of Object.entries(vars))node.style.setProperty('--'+k,v)
  return t
}

// Draw compact, scalable illustrations. All geometry is local and deterministic.
const repeat=(n,build)=>Array.from({length:n},(_,i)=>build(i)).join('')
const g=(tr,s)=>'<g transform="'+tr+'">'+s+'</g>'
const at=(x,y,s,a=0,k=1)=>g('translate('+x+' '+y+') rotate('+a+') scale('+k+')',s)
const shape=(tag,props,f,a)=>'<'+tag+' '+props+' fill="'+f+'" opacity="'+a+'"/>'
const dot=(x,y,r,f,a=1)=>shape('circle','cx="'+x+'" cy="'+y+'" r="'+r+'"',f,a)
const box=(x,y,w,h,f,a=1,r=0)=>shape('rect','x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"',f,a)
const path=(d,f,a=1)=>shape('path','d="'+d+'"',f,a)
const line=(d,c,w=1,a=1,dash='')=>shape('path','d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+(dash?'stroke-dasharray="'+dash+'"':''),'none',a)
const ring=(x,y,r,c,w=1,a=1)=>shape('circle','cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+c+'" stroke-width="'+w+'"','none',a)
const oval=(x,y,rx,ry,f,a=1)=>shape('ellipse','cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"',f,a)
const roll=(i,n=100)=>Math.floor(Math.abs(Math.sin(i*23.03+1.07)*23883.375)%1*n)
const foil='url(#foil)',glaze='url(#glaze)',disc='url(#disc)',light='url(#light)'
const cream='#ffedcd',white='#fff9f5'
const heart='M0 27C-72-19-18-44 0-19C18-44 72-19 0 27Z'
const leaf='M0 0 Q-17-18 0-46Q14-19 0 0'
const sprig=(c,n=5)=>line('M0 0V-120',c,1.8,.84)+repeat(n,i=>[-1,1].map(s=>at(0,-14-i*18,path(leaf,c,.65+i*.046),s*(62-i*6),1-i*.09)).join(''))+at(0,-105,path(leaf,c),0,.68)
const blossom=(c,n=5,k=1)=>g('scale('+k+')',repeat(n,i=>g('rotate('+360*i/n+')',path('M0 1C-12-7-14-27 0-23C14-27 12-7 0 1',c,.84)+line('M0 0V-15',white,.65,.4)))+dot(0,0,4,cream)+dot(-1,-1,1.7,white))
const stars=(n,c=white)=>repeat(n,i=>dot(roll(i,400),roll(i+132,200),.5+roll(i+5,15)/10,c,.22+roll(i+98,73)/100))
const cloud=(x,y,k=1)=>at(x,y,path('M-130 9Q-131-13-82-12Q-49-44-26-19Q7-8 8 0Q51-13 91 8Z',foil,.55)+line('M-155 14H139M-90 19H54',white,.7,.45),0,k)
const ocean=(c,p)=>path('M0 110H400V200H0Z',c,.74)+repeat(24,i=>line('M'+(260+roll(i,120)-60)+' '+(112+i*4)+'h'+(10+roll(i+1,70)),p,1+roll(i,3),.55-i*.018))
const crescent=(x,y,r,c,bg)=>dot(x,y,r,c)+dot(x-r*.36,y-r*.34,r*.92,bg)
function design({scene,dark:d,mid:m,accent:p,second:q}){
  switch(scene){
    case 'night':
      return stars(72)+dot(309,61,73,light,.45)+crescent(305,55,37,foil,m)+
        at(266,130,box(-60,-34,120,68,glaze,1,5)+line('M-60 31L-12-4M60 31L12-4M-59-32L0 10L59-32',d,1.8,.88)+dot(0,9,7,d)+dot(0,9,4,p),-14)+
        line('M171 99Q245 32 244 66T177 64Q210 18 260 45',p,1.3,.76,'2 6')
    case 'chips':
      return repeat(3,i=>at(233+i*48,134-i*32,
        dot(0,5,52,d)+dot(0,0,51,glaze)+ring(0,0,44,d,3)+ring(0,0,35,d,1.4)+
        repeat(16,k=>at(0,0,box(-3,-43,6,7,d),k*22.5))+
        path('M0-28L18 1L0 28L-18 1Z',d)+path('M0-19L0 20L-12 0Z',q),-23+i*22,.86+i*.15))
    case 'hands':
      return stars(28)+dot(287,94,99,light,.57)+
        at(289,79,path(heart,glaze,.96),-9,.89)+
        line('M166 201L238 119Q245 111 260 112L281 116Q290 119 283 125L260 124M213 198L256 153Q267 146 277 144L319 117Q331 108 322 103Q317 101 303 112L282 123',p,4)+
        line('M401 177L348 125Q339 115 330 116L297 136Q286 144 300 147L328 134M372 205L343 167Q312 171 298 148L286 142',q,4)+
        repeat(4,i=>ring(289,78,53+i*9,q,1,.4-i*.08))
    case 'orbit':
      return stars(72)+dot(282,98,126,light)+dot(282,98,76,disc)+dot(275,104,73,d)+ring(282,98,82,p,1,.45)+
        g('rotate(-23 282 98)',line('M200 77C114 76 112 128 281 126S453 76 363 76',p,2,.9)+line('M197 72C91 76 102 134 281 132S480 75 367 71',q,.7,.7)+dot(172,118,9,p))+dot(371,26,6,q)
    case 'tide':
    case 'harbor':
      return dot(272,85,120,light)+dot(272,85,55,foil)+cloud(120,78,.9)+cloud(403,62,.66)+ocean(d,p)+
        repeat(7,i=>line('M75 '+(112+13*i)+'q56-13 121 1T330 '+(116+14*i)+'t130 0',q,1+i*.32,.75-i*.06))+
        at(339,124,path('M0 0V-51L-22 0ZM4 0V-35L18 0Z',cream)+path('M-28 3H24L13 11H-17Z',d))+line('M202 36q9-2 11 5q1-7 10-9m-48 21q6 0 9 5q2-6 7-7',white,1.8)
    case 'poppies':
      return at(276,78,box(-95,-87,190,218,cream,.15)+line('M-88 105V-78H85V105',cream,1,.49),12)+
        at(271,215,sprig(q,4),-30,1.09)+at(305,202,sprig(q,6),32,.8)+
        line('M276 226Q291 139 254 90M275 209Q335 122 327 48M296 227Q334 165 373 136',q,2)+
        [[253,80,-20,1.22],[327,49,11,1.5],[370,137,20,.94]].map(([x,y,a,k])=>at(x,y,blossom('#ff6256',5,1.6)+dot(0,0,10,d)+ring(0,0,6,q,1.3),a,k)).join('')
    case 'queen': {
      const card=(bg,fg,suit)=>box(-55,-78,110,156,bg,1,9)+line('M-49-71H49V71H-49Z',fg,1.6,.8)+path(suit,fg)+at(-36,-55,path(suit,fg),0,.25)+at(36,55,path(suit,fg),180,.25)
      return at(223,138,card('#2d121f',q,'M0-35 26 0 0 35-26 0Z'),-27)+at(272,100,card('#bc2545',cream,heart),-7)+
        at(330,96,card('#ffe3bb','#ae133d',heart)+line('M-16-35l-6-14 14 6L0-55 8-43 22-49 16-35Z','#ae133d',2.8),16)+at(380,180,dot(0,0,34,foil)+ring(0,0,28,d,2,.6)+path(heart,d,.64),18,.73)
    }
    case 'letters':
      return at(248,114,box(-96,-79,192,158,q,.55)+repeat(9,i=>line('M-88 '+(i*15-65)+'h170',d,1,.47)),-18)+
        at(297,88,box(-65,-85,130,170,cream)+path('M-56-74H56V44H-56Z',m)+dot(21,-39,24,p)+path('M-56 5-22-25 16 9 31-5 56 20V44H-56Z',d)+box(-28,-96,66,23,q,.66),10)+at(364,189,sprig(p,4),-11,.78)
    case 'moon':
      return stars(66)+dot(277,94,121,light)+dot(277,94,72,disc)+repeat(12,i=>dot(242+roll(i,70),60+roll(i+3,73),2+roll(i,5),m,.08))+
        cloud(194,128,1.1)+cloud(401,82,.7)+cloud(339,165,1.3)+line('M88 33Q142 25 197 41',white,1,.72)+dot(197,41,2.5,cream)
    case 'lilac': {
      const flowers=[q,'#c6a4fc','#aa90ec','#e6c5ff']
      const defs='<defs>'+flowers.map((c,i)=>'<g id="f'+i+'">'+blossom(c,4,.48)+'</g>').join('')+'</defs>'
      const lilacs=(n,key)=>repeat(n,i=>{
        const y=i*2.65
        return at(Math.round((roll(i,74)-36)*(1-i/n)),-y,'<use href="#f'+(i%4?key:0)+'"/>',roll(i,90),(1.45-i*.016).toFixed(2))
      })
      return defs+dot(298,80,142,light)+ring(285,100,78,q,1.1,.66)+ring(285,100,86,p,.65,.74)+
        at(343,229,sprig('#94aeaa',5),-51,1.1)+at(350,223,sprig('#afc8ba',6),22,.83)+
        line('M370 234L240 108M368 222L311 106M363 220L369 104','#afc8ba',2.3)+
        at(250,119,lilacs(30,1),-47,.97)+at(358,122,lilacs(37,2),16,.92)+at(303,119,lilacs(40,3),-13,1.13)+
        at(161,143,blossom(p,4,.45),43)+at(207,161,blossom(q,4,.55),16)
    }
    case 'sunset':
      return dot(289,93,134,light)+dot(289,93,64,foil)+cloud(168,73,.82)+cloud(374,95,.8)+
        path('M0 132L105 104 188 127 237 109 317 142 386 86 430 114V210H0Z','#863847')+path('M0 125Q98 86 231 138T410 114V208H0Z',d,.78)+
        path('M0 135Q76 103 229 166Q302 200 412 123V200H0Z',d)+line('M237 196Q278 158 365 160',p,2,.9)+at(286,48,path('M-49 5 0-3 16-4 25 0 14 3 0 4-21 2-42 14-33 4Z',cream),-12)
    case 'poem':
      return stars(92)+dot(303,75,133,light)+
        line('M135 85L211 35 258 84 312 63 350 118 371 77',p,1,.67)+[[135,85],[211,35],[258,84],[312,63],[350,118],[371,77]].map(([x,y])=>dot(x,y,3.1,white)).join('')+
        at(229,203,path('M0 0Q30-147 179-159Q170-112 130-86L147-87Q111-43 74-43L82-39Q23-17 0 0Z',glaze,.8)+line('M-22 26Q45-80 174-157',cream,2,.79),-9,.95)
    case 'signal':
      return at(302,81,box(-132,-54,260,128,p,1,16)+box(-119,-45,234,111,d,1,10)+repeat(16,i=>box(-105+i*14,-36+roll(i,35),8,85-roll(i,35)*2,i===4?q:p,1,3)),-9)+
        at(320,166,box(-128,-18,272,36,p)+repeat(12,i=>path('M'+(-126+i*24)+' -15l14 30h13l-14-30Z',d)),8)
    case 'fern':
      return dot(278,96,78,q,.22)+at(258,203,sprig(p,7),-25,1.22)+at(252,209,sprig('#8cc9a0',8),14,1.5)+at(262,206,sprig(q,7),52,1.16)+at(379,189,sprig(p,4),-8,.69)+line('M162 141Q249 205 365 38',white,.65,.72)
    case 'paint':
      return at(255,94,repeat(6,i=>line('M-95 '+(-71+28*i)+'q100 -22 '+(142+roll(i,55))+' -11',['#adc6ff','#aedcfe','#c4b0fc','#ffaec7','#ffc69a','#97dbc3'][i],24,.87)), -16)+
        at(333,101,box(-48,-73,102,146,cream,1,2)+box(-39,-63,84,97,'#91bfd3')+dot(3,-14,32,q)+line('M-28 48H9M-28 56H-12',d,1.6,.65),10)+at(359,182,box(-9,-74,18,147,'#7772bc')+path('M-9-74 0-103 9-74Z',cream),27)
    case 'cat':
      return stars(36)+crescent(271,91,65,q,m)+at(304,133,path('M-74 82Q-115 51-84-38L-77-102-30-71Q0-79 38-70L89-105 85-41Q125 37 68 77Z',d)+
        path('M-65-38Q-40-57-16-21Q-51-12-65-38ZM65-38Q40-57 16-21Q51-12 65-38Z',q)+oval(-40,-31,4,12,d)+oval(40,-31,4,12,d)+path('M-58 5Q-4 38 61 1Q14 79-58 5Z',p)+line('M-22 20l7 9M-1 20v16M19 20l-2 11M36 14l-6 9',d,2),-8,.95)
    case 'daisy':
      return at(281,112,box(-117,-87,229,173,cream,.22)+line('M-110-80H105V80H-110Z',q),-10)+at(244,215,sprig('#9cbb7e',6),8,1.03)+at(301,212,sprig('#b9b87a',5),32,.94)+
        [[243,69,1.26],[303,119,1.42],[348,55,.86],[376,163,.91],[202,138,.72]].map(([x,y,k])=>at(x,y,blossom(cream,11,1.36)+dot(0,0,11,'#ec9f30'),27,k)).join('')
    case 'monday':
      return cloud(154,75,1.2)+cloud(363,171,1.6)+at(287,95,dot(0,0,86,d,.78)+ring(0,0,81,p,2)+repeat(12,i=>g('rotate('+i*30+')',line('M0 -74v10',q,3)))+line('M0-53V0L39 13',white,4)+dot(0,0,5,q),-6)+cloud(202,151,.63)
    case 'deco':
      return box(0,0,400,200,'#100e15',.66)+repeat(6,i=>at(68+i*62,85,line('M-22 155V-2L0-32 22-2V155M-15 155V1L0-22 15 1V155',p,1.2,.82),0,1+Math.sin(i/2)*.34))+
        at(295,108,repeat(3,i=>g('scale('+(1-i*.1)+')',path('M0-101 85 0 0 104-85 0Z',i===0?q:i===1?d:m)))+repeat(7,i=>g('rotate('+(i-3)*17+')',path('M0 0L-5-45 0-66 5-45Z',foil))),0,.88)
    case 'piano':
      return at(276,83,box(-131,-69,262,139,d)+repeat(13,i=>box(i*20-129,-62,18,123,cream,1,2))+repeat(12,i=>[2,6].includes(i%7)?'':box(i*20-116,-64,13,75,d,1,2)),-27)+
        at(316,181,box(-150,-22,289,57,d)+line('M-150-17H145M-150-10H145',p,1.4),-21)
    case 'radio':
      return repeat(7,i=>ring(295,131,47+i*18,i%2?p:q,1.4,.68-i*.055))+
        at(292,109,box(-39,-91,78,119,p,1,39)+repeat(6,i=>line('M-39 '+(i*12-61)+'h22M39 '+(i*12-61)+'h-22',m,4.1))+
          line('M-53-24V-9A53 53 0 0 0 53-9V-24M0 47V112M-46 111H46',q,7),17,.82)
    case 'lights':
      return stars(45)+path('M160-24 352 202H229Z',glaze,.84)+path('M390-14 275 207H126Z',glaze,.89)+oval(266,184,130,14,q,.45)+
        at(289,91,path(heart,p,.87)+g('scale(.81)',path(heart,m))+g('scale(.61)',path(heart,q)),9,1.73)
    case 'twins':
      return stars(90)+dot(307,92,123,light)+repeat(2,i=>at(208+i*87,104,line('M-85-36L-32-6 12-48 46 0 74 54',i?p:q,1.4)+[[-85,-36],[-32,-6],[12,-48],[46,0],[74,54]].map(([x,y])=>dot(x,y,10,i?p:q,.19)+dot(x,y,3.8,white)).join(''),i?18:-24))
    case 'sunrise':
      return dot(280,96,82,'#ffe4bc')+dot(280,96,74,'#dc5460')+path('M116 228L294 76 359 129 410 100V204Z',d)+path('M239 123L294 76 335 109 311 107 299 116 284 109 273 119Z',cream)+
        repeat(3,i=>at(209+roll(i,170),26+roll(i,137),blossom(p,5,.84),i*45))
    case 'hearts':
      return stars(50)+repeat(6,i=>at(288,95, g('scale('+(3.55-i*.55)+')',path(heart,i%2?q:p,.64)+g('scale(.91)',path(heart,d))),5))
    case 'peach':
      return at(299,101,oval(-27,9,48,65,foil)+oval(25,9,48,65,glaze)+line('M0 -35Q-12-61 7-81',q,3)+path('M-4-52Q-16-104-76-81Q-49-35-4-52',q)+line('M-4-52L-62-77',d,1.3,.24),-5)+
        at(200,116,blossom(cream,5,1.15),45)+at(376,58,blossom(p,5,.82),15)+at(355,165,blossom(cream,5,.79),10)
    case 'crystal':
      return stars(70)+dot(286,91,126,light)+at(284,96,repeat(6,i=>g('rotate('+i*60+')',line('M0-93V0M-19-78L0-64 19-78M-25-60L0-44 25-60M-24-11L0-26 24-11',white,3,.87)+path('M0-38 7-14 0 0-7-14Z',p))),7)
    case 'mail':
      return at(277,107,box(-115,-70,230,140,cream,1,5)+line('M-113-68L0 23 113-68M-113 68L-23 9M113 68L23 9',q,4)+
        line('M-110 64H110M-110-64H110',m,4,.9,'13 12')+dot(0,17,28,m)+at(0,17,path(heart,p),0,.49),-14)+at(362,39,ring(0,0,35,p,4)+ring(0,0,29,p)+line('M-3 0q25-12 54 0m-54 8q25-12 54 0m-54-16q25-12 54 0',p,2),11)
    case 'castle': {
      const tower=box(-19,0,38,110,d)+path('M-27 3 0-54 27 3Z',glaze)+box(-3,13,6,20,q,.95,3)+line('M0-53V-71l19 5-19 6',q,2)
      return stars(58)+dot(282,97,85,disc)+cloud(196,108,.86)+at(286,90,tower,0,1.15)+at(247,116,tower,0,.88)+at(323,118,tower,0,.97)+at(217,153,tower,0,.59)+path('M80 210Q261 121 402 167V210Z',d)+cloud(359,182,.5)
    }
    case 'film':
      return at(278,102,box(-214,-75,428,150,d)+repeat(4,i=>box(-208+108*i,-53,100,106,glaze,.63,2)+dot(-158+108*i,0,15+i*7,cream,.5))+
        repeat(23,i=>box(-210+i*19,-70,12,10,q,1,2)+box(-210+i*19,60,12,10,q,1,2)),23)
    case 'score':
      return repeat(5,i=>line('M70 '+(97+i*14)+'C190 '+(-50+i*14)+' 224 '+(188+i*14)+' 442 '+(16+i*14),q,1.6,.75))+
        repeat(4,i=>at(169+i*65,[107,117,134,87][i],oval(-11,0,14,10,cream)+line('M0 0V-62q19 5 19 25',cream,4),i%2?7:-7))
    case 'chat':
      return at(221,77,path('M-52-39H55Q79-39 79-13V12Q79 39 53 39H-18L-54 65-50 39Q-80 39-80 11V-15Q-80-39-52-39Z',q)+repeat(3,i=>dot(-26+i*26,0,6,d)), -11)+
        at(324,117,box(-69,-44,138,88,p,1,26)+path('M7 40 48 66 39 40Z',p)+path(heart,m),12)
    case 'yarn':
      return at(274,104,ring(0,0,92,cream,7)+ring(0,0,86,d,3)+
        repeat(2,i=>at(0,0,line(heart,i?p:q,2.2,1,'4 2'),0,i?1.82:1.57))+
        line('M-43 9Q26 63 70-7T109 51T158 29',p,2.2)+line('M58 16l28-64',cream,3),-9)
    case 'hills':
      return dot(287,81,51,foil)+cloud(371,79,.56)+path('M68 153Q138 59 279 120Q356 96 412 68V220H33Z',p,.78)+
        path('M70 131Q180 188 404 95V209H0Z',m)+path('M0 159Q216 114 414 177V205H0Z',d)+at(289,139,line('M0 0V-41',d,6)+dot(0,-53,24,m)+dot(-15,-41,15,m)+dot(17,-40,17,m))+
        repeat(30,i=>dot(141+roll(i,256),156+roll(i+21,42),.9+roll(i,2),i%2?cream:p))
    case 'forest':
      return stars(40)+dot(276,76,65,disc)+repeat(20,i=>at(140+i*14,199,path('M0-142L-19-76H-12L-30-36H-20L-41 0H41L20-36H30L12-76H19Z',i%3?d:m,i%3?.93:.73),0,.51+roll(i+12,77)/100))+cloud(157,143,.7)+cloud(319,178,1)
    default:throw Error('Missing illustration')
  }
}
export function illustration(t){
  const gradient=(id,a,b,radial=false)=>{
    const name=radial?'radialGradient':'linearGradient'
    return '<'+name+' id="'+id+'" '+(radial?'':'x1="0%" x2="70%" y1="0%" y2="100%"')+'><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'" '+(id==='light'?'stop-opacity="0"':'')+'/></'+name+'>'
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200"><defs>'+
    gradient('foil',cream,t.second)+gradient('glaze',t.accent,t.second)+gradient('disc',white,t.accent)+gradient('light',t.second,t.second,true)+
    '</defs>'+design(t)+'</svg>'
}
