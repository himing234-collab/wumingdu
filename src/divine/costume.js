import {ink,black,coal,ash,silver,paper,A,L} from './ink'
const {sin,cos,PI}=Math
const palette=['#c79637','#478ea5','#bb3321','#bca572','#39467e','#b85833','#76578d','#8e1f28','#90bcc5','#23816d']
// Reuse the same calligraphic contours in the menu, movement and replay.
const marks=new Map()
function mark(g,color,shape){
 let p=marks.get(shape)
 if(!p){p=new Path2D(shape);marks.set(shape,p)}
 g.fillStyle=color;g.fill(p)
}
function moshou(g){
 // A loaded first stroke, a long lifted point and a few broken dry hairs.
 // Keep the rice-paper line inside the silhouette so it reads on dark ink too.
 const wash='#070708'
 mark(g,wash,'M-162 -21L-89 -15L64 -19L76 -37Q210 -44 407 -34L365 -32L828 -25Q924 -23 1007 -5Q920 1 867 16L889 10Q736 26 499 30L562 25Q339 38 82 40L68 19L-127 17L-158 23Z')
 mark(g,'#121314','M113 -35Q376 -46 715 -31L607 -29L807 -25L400 -27L142 -12Z M126 36L386 35L235 40L111 43Z M523 31L826 17L757 25Z')
 mark(g,'#dedbd0','M124 24Q187 14 422 10L366 14L516 9L332 20L357 17L232 24L257 20Z M456 14L575 8L549 12Z M649 7Q764 -1 963 -5L805 4L868 0Z')
 mark(g,'#8b8b82','M136 -32L220 -30L171 -28Z M619 -25L856 -20L713 -19Z M345 25L657 12L527 21Z')
 mark(g,wash,'M60 -83Q104 -67 114 -23Q109 37 83 92L80 69L69 86Q77 50 67 29Q54 -19 60 -83Z M75 -74Q128 -26 102 55Q116 -25 75 -74Z')
 mark(g,'#b4b3ab','M84 -54Q109 2 80 68Q98 -2 84 -54Z M-132 -20L-121 -20L-126 20L-132 20Z')
}
function xuanyuan(g,t){
 // The sun and black peaks stay legible even when the filigree disappears.
 const dark='#17110c',bronze='#92501a',light='#fff3b4'
 const gilt=g.createLinearGradient(109,-90,967,90)
 gilt.addColorStop(0,'#b76811');gilt.addColorStop(.19,'#ffe083')
 gilt.addColorStop(.32,'#e9991f');gilt.addColorStop(.61,'#fff1a2')
 gilt.addColorStop(.83,'#dc8415');gilt.addColorStop(1,'#ffcf5a')
 mark(g,dark,'M-163 -30L-134 -41L-109 -18L91 -22L121 -67L219 -57L770 -48L867 -43L1005 0L867 43L770 48L219 57L121 67L91 22L-109 18L-134 41L-163 30Z')
 mark(g,gilt,'M96 -46L166 -58L854 -37L981 0L855 37L166 58L96 46Z M-154 -23L-137 -32L-113 0L-137 32L-154 23Z M-104 -23L-88 -23L-88 23L-104 23Z')
 mark(g,bronze,'M125 31L854 17L981 0L855 37L166 58Z M163 -49L421 -42L315 -34Z')
 mark(g,light,'M146 -55L853 -37L954 -7L846 -27L720 -29L748 -32L178 -41Z M154 50L686 33L448 47Z')
 mark(g,dark,'M125 -40L792 -19L932 0L790 19L125 40Z')
 mark(g,gilt,'M156 24L221 -13L239 1L264 -17L294 9L310 4L384 20L297 12L282 16L265 1L252 8L279 25Z M404 16L462 -7L477 -2L532 -21L603 8L634 -2L681 7L704 1L768 11L641 9L625 14L544 -5L576 14L516 2L475 12L460 7Z')
 mark(g,light,'M206 -11L222 -17L237 -4L220 -10Z M490 -12L533 -24L594 2L531 -17Z M731 -8L890 -1L797 0Z')
 const {dot}=ink(g)
 dot('#f5ae24',[368,-8],19);dot(light,[365,-12],12)
 mark(g,dark,'M48 -99L153 -132L139 -86L107 -75L162 -40L198 0L162 40L107 75L139 86L153 132L48 99L31 53L48 0L31 -53Z')
 mark(g,gilt,'M56 -91L142 -120L129 -94L82 -75L123 -52L173 0L123 52L82 75L129 94L142 120L56 91L43 56L59 0L43 -56Z')
 mark(g,bronze,'M53 -51L60 -79L94 -93L72 -73L131 -32L107 -41L79 -37L67 -21Z M54 43L75 37L93 50L71 76L106 101L62 86Z')
 mark(g,dark,'M43 0L95 -47L156 0L95 47Z')
 mark(g,gilt,'M62 0L94 -29L134 0L94 29Z')
 mark(g,light,'M81 0L97 -14L110 0L97 14Z M51 -67L60 -91L130 -114L69 -84Z M128 41L169 0L128 -41L183 0Z')
 // Small moving glint follows the warm edge, never the character's body.
 const x=548+222*sin(3.7*t),y=-49+.024*x
 g.save();g.translate(x,y)
 mark(g,'#fff9cf','M-84 0L-6 -4L0 -15L6 -4L77 0L6 4L0 12L-6 4Z')
 g.restore()
}
// Independent marks are defined along the moving hand-to-tip axis.
export function relic(g,wr,tip,options,t){
 const dx=tip[0]-wr[0],dy=tip[1]-wr[1],d=Math.hypot(dx,dy)
 if(d<.01)return
 const {path,cut,dot,line,fill}=ink(g)
 const type=options.sword??0,c=palette[type]
 g.save();g.translate(...wr);g.rotate(Math.atan2(dy,dx));g.scale(d*.001,.001)
 cut(black,[-130,0],[142,0],22,27)
 if(options.enemy||options.boss){
  const amp=options.boss?1.26:1
  g.scale(amp,amp)
  path('#15101a','M55 -24 Q 755 25 1065 -123 L928 -15 Q677 64 99 27Z')
  path('#8a2730','M140 16 Q780 9 1014 -87 Q823 31 140 16')
  cut(black,[98,-82],[98,80],18,17,22)
 }else if(type===10){
  moshou(g)
 }else if(type===0){
  xuanyuan(g,t)
 }else if(type===1){
  path('#0e3246','M94 -32Q786 -67 1000 0Q787 32 94 30Z')
  cut('#91def1',[120,17],[987,0],9,0)
  cut(c,[90,-21],[960,-6],18,0,15)
  for(let side of [-1,1])cut('#2b4258',[74,0],[165,112*side],32,1,52*side)
  dot(paper,[106,0],20)
 }else if(type===2){
  path('#340e15','M79 -42L637 -31L680 -51L886 -29L1000 0L850 32L113 42Z')
  path(c,'M115 -22L830 -22L953 0L716 6L635 25L134 27Z')
  line('#ffbc6f',8,[112,7],[457,-15],[378,7],[886,-4])
  for(let side of [-1,1])cut(black,[95,0],[24,126*side],30,1,-24*side)
  dot('#d34020',[93,0],28)
 }else if(type===3){
  path(black,'M113 -56L719 -45L907 -31L1000 0L907 31L719 45L113 56Z')
  path('#a1a0a0','M121 -48L729 -36L963 0L709 37L121 47Z')
  path(paper,'M119 -45L931 -2L120 -8Z')
  for(let i=0;i<4;i++)cut('#615e57',[147+163*i,-35],[182+163*i,31],8,3)
  path('#755326','M65 -119L128 -119L149 0L128 119L65 119L85 0Z')
  line(c,10,[86,-101],[111,0],[86,101])
 }else if(type===4){
  path('#1d2443','M78 -36L735 -37L1000 0L743 37L80 36Z')
  cut('#8b90cd',[92,26],[971,0],7,1)
  for(let i=0;i<7;i++)dot('#ffe490',[165+i*100,sin(i*1.7)*13],12)
  for(let side of [-1,1])cut(c,[121,0],[85,107*side],17,2,29*side)
  dot('#c99849',[92,0],37);dot(black,[92,0],22)
 }else if(type===5){
  path('#3c2424','M92 -43Q306 -20 437 -45T847 -27L1000 0L840 34L196 42Z')
  line('#df8255',13,[146,23],[420,-19],[511,14],[707,-11],[881,0])
  line(c,8,[84,-23],[562,-3],[793,-23])
  path('#754124','M39 -71L165 -96L124 -36L102 92L63 82Z')
  dot('#ffc485',[99,0],21)
 }else if(type===6){
  path('#2d2440','M73 -23Q370 -68 604 -26Q850 3 1000 -24Q859 50 631 29Q330 11 94 33Z')
  cut('#d5baef',[148,17],[985,-20],8,1,19)
  cut(c,[97,-21],[862,-2],12,1,-20)
  cut('#302437',[68,-80],[94,89],15,14,-41)
  dot('#e3bee9',[112,0],21)
 }else if(type===7){
  path('#23161a','M69 -41Q382 -81 689 0Q498 68 77 39Z')
  cut('#d5c6ad',[89,28],[677,0],9,0,17)
  for(let i=0;i<5;i++)cut(c,[116+i*83,-23],[186+i*83,22],10,1,24)
  cut(black,[128,-93],[130,78],14,12,44)
 }else if(type===8){
  path('#2e424d','M112 -33L781 -30L1000 0L781 29L111 33Z')
  path('#c8e1e4','M121 -25L748 -22L965 0L741 21L111 22Z')
  cut(c,[89,9],[919,0],12,0)
  for(let side of [-1,1])fill('#527a84',[[46,0],[112,side*96],[167,side*16]])
  dot('#f1faff',[106,0],21)
 }else{
  path('#145851','M72 -26L535 -19L410 -2L999 0L686 12L102 27Z')
  cut('#89eacf',[81,16],[534,0],9,0)
  for(let i=0;i<3;i++)cut(c,[366+i*151,-19],[957+i*19,3],6,0,-13*sin(4*t+i))
  for(let side of [-1,1])cut('#16463d',[58,0],[152,93*side],20,1,33*side)
 }
 g.restore()
}

export function fiend(g,head,c,h,a,tilt,t,boss){
 const {dot,path,cut,fill}=ink(g),ca=cos(a),sa=sin(a)
 const mass=boss?1.37:1
 const pt=(x,y)=>A(c,x*mass,y*mass)
 // A ragged triangular mantle and a hanging second sleeve.
 const arm=pt(.228*sa-.11*ca,.064),elbow=A(arm,.149*sa+.062*ca,.245*mass)
 const fist=A(elbow,.16*ca+.07*sa,.15*mass+.041*sin(t*5))
 cut('#15121a',arm,elbow,.131*mass,.101*mass)
 cut('#211c25',elbow,fist,.118*mass,.064)
 dot('#0b0b0d',fist,.077*mass)
 for(let side of [-1,1]){
  cut('#16131b',c,pt(.21*side,.1),.147*mass,.138*mass,.01)
  for(let i=0;i<4;i++){
   const start=pt(side*.06,.048*i),end=pt(side*(.355-i*.021),.068+.072*i)
   cut(i%2?'#28232e':'#100f14',start,end,.072*mass,.016,.044*side)
   cut('#5c5561',start,end,.007,.001,.028*side)
  }
  if(boss)cut('#16141b',pt(.177*side,.005),pt(.389*side,-.194),.08,.001,.025*side)
 }
 if(boss){
  fill('#17121c',[pt(-.226,.161),pt(.235,.161),A(h,.153,.08),A(h,-.154,.08)])
  for(let s of [-1,1]){
   cut('#463442',pt(.179*s,.163),A(h,0,.017),.058,.008,.024*s)
   cut('#8d262d',pt(.19*s,.202),A(h,0,-.095),.016,.007,.013*s)
  }
  dot('#ab9a7e',pt(0,.201),.054)
  dot('#401427',pt(0,.201),.037)
  dot('#f23724',pt(0,.201),.015,.031)
 }
 for(let i=0;i<5;i++)cut('#15111a',A(h,.04*(i-2),0),A(h,(i-2)*.126-.22*ca,.42+.069*sin(t*4+i)),.084,.002,.03*sin(i))
 cut('#752e35',A(h,-.17,.01),A(h,.161,-.012),.028,.023,.013)
 g.save();g.translate(...head);g.scale(mass*(ca<0?-1:1)*.001,mass*.001)
 dot('#0f0c12',[0,4],141,162)
 for(let i=0;i<7;i++){
  let h=-130+i*33
  cut('#141018',[-44,h],[-167-74*cos(i*7+t*3),116+i*14],46,1,63)
 }
 for(let sign of [-1,1]){
  cut('#0e0c11',[68*sign,-59],[sign*(boss?173:123),boss?-305:-192],49,1,sign*39)
  cut('#6b6263',[74*sign,-72],[sign*(boss?172:121),boss?-293:-189],9,1,sign*31)
 }
 if(sa>-.72){
  g.translate(Math.abs(ca)*55,44*sin(tilt))
  path(boss?'#baa790':'#b5b0a6','M -99 -68 L-24 -98 L0 -60L24 -98L99 -68L68 34L0 111L-68 34Z')
  path('#554d54','M0 -73L-95 -62L-67 30L0 111Z')
  for(let s of [-1,1]){
   cut(black,[s*105,-52],[s*5,0],24,11)
   cut('#e22526',[s*94,-42],[s*13,-9],10,3)
   cut('#690d20',[s*64,12],[s*16,68],9,1)
  }
  dot('#f32a31',[0,-43],12,26)
 }
 g.restore()
}
