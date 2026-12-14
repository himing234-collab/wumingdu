// Sword spirits. Cloth follows the projected hip and shoulder, the face
// follows the camera, the bracer follows the wrist. Units are millimetres.
import {ink,black,coal,paper,A,L} from './ink'
const {sin,cos,min,max,abs,atan2,hypot,PI}=Math
const paths=new Map()
const palette=[
 // jacket, shadow, piping, highlight, lining
 ['#201b1a','#100e12','#dc982f','#ffe693','#932411'],
 ['#183347','#0f1f2a','#639bb9','#ecfaff','#295b79'],
 ['#41171a','#1a1014','#da3716','#ffb445','#961e15'],
 ['#292827','#101215','#bd8c50','#ffe9ac','#604930'],
 ['#252849','#101122','#948fc7','#f4f3ff','#3c4b86'],
 ['#352629','#110f11','#c06738','#ffbe75','#832d20'],
 ['#32253c','#170e24','#bda1de','#f9e2ff','#6d4986'],
 ['#19191d','#0b0a0d','#b01421','#ff8171','#660f1c'],
 ['#fbfbf5','#404b54','#80a5af','#fffefa','#bdcfd1'],
 ['#152925','#0e1413','#569782','#dcf2d3','#325748']
]
export function regalia(g,j,angle,tilt,t,air,lag,id,age=0){
 const {line,cut,fill,ribbon,dot}=ink(g)
 const {h,c,ar,er,wr,head}=j
 const [body,deep,trim,glint,lining]=palette[id]
 const ca=cos(angle),sa=sin(angle),dir=ca<0?-1:1,back=sa<-.38,view=abs(ca)
 const lean=atan2(c[0]-h[0],h[1]-c[1])
 const wind=.085+air*.82+.17*max(0,1-age*2.5)
 const breath=sin(t*4.8)
 function form(col,d){
  let path=paths.get(d)
  if(!path){path=new Path2D(d);paths.set(d,path)}
  g.fillStyle=col;g.fill(path)
 }
 function mount(p,a=0,k=1,q=k){
  g.save();g.translate(...p);g.rotate(a);g.scale(k*.001,q*.001)
 }
 // Silk and hair have a heavy leading edge and a broken brush tail. Project
 // the trailing edge into depth during a turn rather than flipping the cloth.
 function silk(p,length,drop,width,col,edge,phase=0,cutoff=0){
  const points=[],seam=[],fly=sin(t*6.7+phase)
  const count=9
  for(let i=0;i<=count;i++){
   const u=i/count,theta=angle-lag*.76*u+.12*sin(phase+3*u)
   const push=length*u*(.59+.49*wind)
   const sway=sin(t*6.3+phase-5.2*u)
   const x=p[0]-cos(theta)*push+sa*u*(.15*sway+.061*fly)
   const y=p[1]+u*(drop*(1-.7*wind)*cos(tilt)-push*sin(theta)*sin(tilt)+sway*(.068+.019*wind))-.035*sin(PI*u)
   const w=width*(.69+.36*sin(PI*u)-(.665-cutoff)*u**3)
   points.push([x,y,w]);seam.push([x-.76*w*sa,y-.72*w*ca,.005+.052*w*(1-u)])
  }
  ribbon(col,points)
  if(edge)ribbon(edge,seam)
  for(let i=0;i<3;i++)cut(i===1&&edge?edge:col,points[6],A(points[9],.056*sin(i*13+phase),.077*cos(i*13+phase)),width*(i===1?.07:.22),0,.015*fly)
 }
 const root=L(head,c,.24)
 function train(){
  switch(id){
   case 0:
    silk(c,1.05,1.14,.236,deep,trim,.4,.12)
    silk(A(c,0,.046),1.12,.92,.103,lining,glint,1)
    silk(root,.71,.55,.084,black,'#807358',2)
    break
   case 1:
    silk(h,.95,.84,.176,lining,glint,.23)
    silk(root,1.44,.81,.124,trim,deep,.61)
    silk(root,1.21,.65,.117,glint,'#b3d8e3',.5)
    silk(A(head,0,-.05),1.4,.43,.043,paper,null,1.2)
    break
   case 2:
    for(let i=0;i<4;i++)silk(i===3?root:h,.61+.154*i,.75-.122*i,.112-.018*i,[deep,lining,trim,lining][i],i===2?glint:trim,.9*i)
    break
   case 3:
    silk(c,.82,.98,.208,deep,lining,1,.53)
    silk(h,.66,.66,.126,lining,trim,2,.23)
    break
   case 4:
    silk(c,.95,1.18,.225,body,glint,3,.32)
    silk(root,1.34,.61,.071,lining,trim,.6)
    silk(root,1.13,.48,.038,glint,trim,1.9)
    break
   case 5:
    silk(A(head,0,-.119),.73,.47,.118,black,'#625653',.1)
    silk(A(head,0,-.104),.95,.31,.029,lining,trim,1.2)
    silk(h,.49,.59,.121,deep,trim,1)
    break
   case 6:
    silk(h,1.27,.84,.148,lining,glint,2.6)
    silk(A(head,0,-.046),1.38,1.09,.169,deep,trim,.83)
    silk(root,1.72,.86,.087,body,trim,1.4)
    silk(root,1.51,.75,.024,trim,glint,.4)
    break
   case 7:
    silk(root,1.41,.28,.051,trim,null,.2)
    silk(root,.89,.19,.035,lining,null,1.31)
    break
   case 8:
    silk(h,.88,.77,.235,lining,deep,2.13,.2)
    silk(root,1.09,1.02,.13,body,trim,.6)
    silk(A(head,0,-.027),.9,.76,.102,deep,glint,2.6)
    break
   case 9:
    silk(h,.83,.51,.143,body,trim,2.7)
    silk(c,1.32,.49,.067,lining,glint,1.12)
    silk(c,1.01,.54,.037,black,null,2.2)
  }
 }
 // Hems pivot around the belt while their ends follow the forward knee.
 function hem(){
  const k=j.kl
  const long=[.57,.58,.34,.39,.64,.45,.54,.19,.68,.31][id]
  const sweep=(-ca*(.14+wind*.41)+.12*(k[0]-h[0])+sa*.053*breath)
  const down=long*(cos(tilt)-.22*wind)-sa*wind*.11
  const hem=A(h,sweep,down)
  const mid=L(h,hem,.56),w=id===7?.129:id===8?.211:.17
  const flap=A(hem,dir*(.08+.043*air),.043*sin(t*6.1))
  ribbon(deep,[[...h,.147],[...mid,w],[...hem,w*.77]])
  const a=A(h,-.13*dir,-.011),b=A(h,.127*dir,-.004)
  const e=A(flap,-w*dir,.038),f=A(flap,.102*dir,-.011)
  fill(body,[a,b,A(mid,.122*dir,0),f,A(flap,-.018*dir,-.009),e,A(mid,-.176*dir,.014)])
  cut(lining,a,e,.042,.066,-.04*dir)
  cut(id===8?glint:trim,b,f,.014,.006,.014*dir)
  cut(id===8?trim:lining,A(h,.019*dir,0),L(f,e,.72),.019,.008,.027*dir)
  if(id===3||id===5){
   for(let i=0;i<3;i++){
    const p=L(a,e,.23+.17*i),q=L(b,f,.26+.17*i)
    cut(deep,p,q,.034,.023,.025*dir)
    cut(trim,p,q,.007,.003,.025*dir)
   }
  }else if(id===0||id===4||id===8){
   cut(trim,e,f,.015,.007,.025*dir)
   cut(glint,L(a,e,.91),L(b,f,.91),.004,.003,.025*dir)
  }else if(id===2||id===9){
   for(let i=0;i<5;i++)cut(i%2?body:lining,mid,A(hem,dir*(i*.044-.17),i%2?.16:.064),.037,.001,.016*dir)
  }
 }
 function torso(){
  const len=max(.25,hypot(c[0]-h[0],c[1]-h[1]))
  mount(c,lean,dir,len/.5)
  // This panel has its own silhouette at each scale; the black keyline is
  // kept outside even for the white-jade costume.
  form(black,'M-42 -95Q-211 -68 -218 41L-195 188L-142 385L-174 558Q-35 586 164 530L143 354Q263 70 152 -14L44 -100Z')
  form(body,'M-43 -81Q-245 -58 -185 126L-133 398L-146 519L134 490L121 374Q218 107 162 35L45 -67Z')
  form(id===8?lining:deep,'M-205 39Q-137 239 -42 384L-18 485L-132 468L-128 369Z M168 68L71 394L139 366Z')
  if(!back){
   form(id===0||id===8?deep:lining,'M-112 -40L108 265L151 38L66 -39L48 64Z')
   form(id===8?deep:paper,'M-92 -71Q-30 18 123 221L43 106L-24 -68Z')
   form(trim,'M153 9Q124 168 -91 399L-55 350Q68 205 105 2Z')
   cut(id===8?deep:glint,[141,26],[-50,366],10,0,-23)
  }else{
   cut(lining,[-122,-51],[107,386],36,12,28)
   cut(trim,[-127,-43],[81,357],10,0,28)
  }
  if(id===0){
   form(deep,'M-246 -74Q-185 -10 -79 -47L34 22L-62 153L-226 185L-195 112Z')
   form(trim,'M-246 -74Q-136 8 -81 -51L56 30L-66 165L-206 185L-125 143L25 37L-86 -27Q-198 -10 -246 -74Z')
   form('#e8b14c','M-202 12L-118 37L-147 57L-84 42L-104 67L-58 57L-135 112Z')
   dot(trim,[-46,249],51);dot(deep,[-46,249],40);dot(glint,[-46,249],28)
   form(trim,'M-111 395L-70 329L-42 354L-12 302L36 360L80 302L126 391L75 338L31 379L-15 343L-47 375L-68 354Z')
  }else if(id===1||id===6||id===8){
   form(id===6?lining:paper,'M-179 -24Q-136 97 81 144Q-105 177 -238 77L-216 64L-252 2Z')
   cut(trim,[-211,42],[48,159],10,0,24)
   if(id===6){
    dot(glint,[-90,152],76);dot(body,[-68,131],67)
    dot(trim,[-122,239],12)
   }
   if(id===1){
    form(glint,'M-180 173Q-147 260 -82 239Q-108 238 -113 219Q-47 262 -10 227Q-40 297 -145 280L-99 294Q-181 306 -180 173Z')
    form(trim,'M-149 245Q-88 318 -4 268Q-83 356 -149 245Z')
   }
   if(id===8){
    for(let a=0;a<6;a++)dot(trim,[-94+41*cos(a*PI/3),116+41*sin(a*PI/3)],15,38,a*PI/3+PI/2)
    dot(paper,[-94,116],18)
   }
  }else if(id===2){
   form(lining,'M-229 -128Q-218 17 -80 13L-96 -46Q-32 19 85 48L-33 89L-158 158L-197 190L-185 118Q-270 97 -229 -128Z')
   form(trim,'M-232 -106Q-174 33 -44 24L-83 59L13 53L-196 174L-156 98Z M-126 330Q-57 296 -64 183L-37 229L20 194L-57 341L-57 292Z')
   cut(glint,[-184,24],[-36,71],12,1,16)
  }else if(id===3){
   for(let i=0;i<4;i++){
    let y=67+i*76,w=194-i*17
    fill(deep,[[-w,y],[w,y],[w-22,y+71],[10,y+110],[-w+18,y+71]])
    line(trim,9,[-w,y+12],[10,y+50],[w,y+12])
    cut(lining,[-w+19,y+37],[12,y+95],14,4)
   }
   form(glint,'M90 -11L-55 182L-7 173L-58 322L84 123L33 130Z')
  }else if(id===4){
   form(lining,'M-206 39Q-141 40 -100 -126Q-109 116 137 147L-196 213Z')
   const stars=[[-98,10],[-133,87],[-86,129],[-18,83],[-7,175],[-34,249],[11,323]]
   line(trim,6,...stars)
   for(let [x,y] of stars)dot(glint,[x,y],14)
  }else if(id===5){
   form(lining,'M-227 -45Q-116 35 -115 116L74 368L124 326L-22 54Z')
   cut(trim,[-193,-12],[129,337],14,5,-27)
   for(let i=0;i<4;i++)dot(glint,[-139+46*i,76+58*i],10)
   dot(trim,[-73,103],56);dot(deep,[-73,103],41);dot(glint,[-73,103],17)
  }else if(id===7){
   form(deep,'M-211 -47Q-109 -14 156 11L134 206Q-65 176 -228 74Z')
   for(let i=0;i<3;i++)cut(i===1?glint:trim,[-219,25+i*28],[128,98+i*23],14,0,14)
  }else{
   form(deep,'M-109 -60Q-177 26 -275 116L-227 92L-277 204L-189 143L-234 251L67 89L2 -66Z')
   for(let i=0;i<12;i++)cut(i%4?lining:trim,[-66+i*8,-29],[-285+i*14,139+57*sin(i*7)],9,0,-32)
   cut(glint,[-40,-13],[-225,137],6,0,-11)
  }
  form(deep,'M-157 385Q-51 427 144 371L152 465Q-52 522 -159 467Z')
  cut(trim,[-148,401],[148,391],13,8,26)
  cut(id===7?trim:glint,[-146,454],[147,436],9,3,27)
  dot(trim,[42,438],36);dot(deep,[42,438],21);dot(glint,[42,438],10)
  g.restore()
 }

 function sleeve(){
  // Align local Y to each bone, even when the sword points back.
  const axis=(a,b)=>atan2(a[0]-b[0],b[1]-a[1])
  const len=(a,b)=>max(.12,hypot(a[0]-b[0],a[1]-b[1]))
  mount(ar,axis(ar,er),dir,len(ar,er)/.32)
  if(id===0||id===3||id===5){
   const n=id===3?3:id===0?2:1
   for(let i=n-1;i>=0;i--){
    g.save();g.translate(0,i*75);g.scale(1-i*.084,1)
    form(deep,'M-152 -98Q-108 -60 -40 -88Q136 -181 154 60L126 169L-125 141Z')
    form(lining,'M-115 -55Q63 -113 117 0L132 107L-90 77Z')
    form(body,'M-95 -43Q66 -87 112 36L-108 14Z')
    form(trim,'M-149 -102Q-89 -58 -19 -96Q112 -144 154 40Q86 -107 -61 -56Z M-137 86L145 109L128 136L-91 104Z')
    if(!i){
     form(trim,'M-82 -27Q-40 -31 18 14L11 -17L97 55L-8 57L-63 8L-5 24Z')
     dot(glint,[28,31],12)
    }
    g.restore()
   }
  }else if(id===7||id===9){
   for(let i=0;i<3;i++)cut(i===2?glint:trim,[-101,78+26*i],[101,42+30*i],10,4,12)
  }else{
   form(deep,'M-93 -55Q-207 101 -132 249L-169 424L-109 363L76 313Q195 134 72 -42Z')
   form(body,'M-87 -39Q-199 51 -111 216L-146 382L39 300Q194 143 47 -39Z')
   cut(id===8?trim:lining,[-63,-7],[-122,306],42,0,48)
   cut(trim,[-129,332],[98,212],16,5,21)
   cut(glint,[-117,307],[94,199],7,1,17)
   if(id===1){
    form(glint,'M-119 180Q-66 224 -30 157Q0 114 53 153Q16 134 3 171Q-45 257 -119 180Z')
    cut(trim,[-75,228],[66,172],10,0,18)
   }else if(id===4){
    line(trim,6,[-117,116],[-55,96],[-35,147],[4,167],[31,115])
    for(const q of [[-117,116],[-55,96],[-35,147],[4,167],[31,115]])dot(glint,q,11)
   }else if(id===6){
    form(glint,'M-18 42A79 79 0 1 0 39 155A61 61 0 0 1 -18 42Z')
    dot(trim,[0,111],15)
   }else if(id===8){
    for(let i=0;i<6;i++)dot(trim,[-26+38*cos(i*PI/3),121+38*sin(i*PI/3)],11,37,PI/2+i*PI/3)
    dot(deep,[-26,121],11)
   }else if(id===2)form(trim,'M-89 -63Q-78 71 -4 103L-18 49Q76 158 38 258L-28 196L-27 238L-117 129Z')
  }
  g.restore()
  mount(er,axis(er,wr),dir,len(er,wr)/.32)
  form(deep,'M-74 64L51 17L73 55L39 282L-52 278Z')
  form(id===8?body:lining,'M-61 83L35 39L-22 236Z')
  cut(trim,[-74,58],[62,21],11,7,13)
  cut(trim,[-44,240],[48,249],12,9,9)
  cut(glint,[-63,73],[-39,176],6,0,3)
  g.restore()
 }
 function crown(){
  mount(head,lean*.16,dir,1)
  const q=sin(t*6.2),a=sin(tilt)
  const hair=id===1?'#c7e2eb':id===8?'#8999a0':id===5?'#271b1b':black
  // The lit cheek disappears under the hair as the player turns away.
  form(black,'M-111 -34Q-116 -184 11 -153Q126 -145 108 -13L76 73L33 115L-29 93L-92 50Z')
  if(!back){
   g.save();g.translate(view*39,18*a);g.scale(1-.29*view,1-.17*a)
   form(id===3?lining:'#8b8882','M-75 -75L56 -80L89 -5L62 58L18 96L-49 45Z')
   form(id===7?deep:paper,'M-28 -75L62 -68L72 -12L87 5L65 16L53 60L-9 62L-37 -12Z')
   form(black,'M-29 -68L69 -37L17 -27Z M-13 -50L-78 -25L-53 -12Z')
   if(id===7||id===3||id===2||id===9)form(id===7?lining:deep,'M-86 -3L71 -14L64 59L27 113L-68 56Z')
   if(id===3||id===7)form(trim,'M-52 -36L-13 -23L-45 -19Z M9 -26L74 -39L34 -17Z M13 0L50 1L26 82Z')
   if(id===0){
    form(black,'M-68 -5Q-11 50 34 17L70 12Q81 99 45 201L24 174L32 233L-53 101Z')
    cut('#755634',[-38,25],[43,174],12,0,15)
   }
   g.restore()
  }
  form(hair,'M-90 106Q-148 -15 -102 -110Q-11 -218 104 -98L131 -67L63 -84L91 -64Q9 -66 2 -106L-37 -34L-33 -59L-58 93L-71 37Z')
  cut(id===8?deep:hair,[-55,-98],[-87,119+12*q],19,0,19)
  cut(id===1?paper:lining,[-103,-55],[59,-121],11,1,-31)
  cut(id===1?trim:'#928f87',[-69,-79],[-88,82],7,1,18)
  switch(id){
   case 0:{
    form(deep,'M-89 -101L-114 -230L96 -228L83 -87Z')
    form(trim,'M-94 -118L81 -125L89 -90L-94 -88Z M-75 -189L51 -200L31 -143L-66 -136Z')
    form(deep,'M-190 -222L-131 -264L202 -250L186 -194L-128 -179Z')
    form(trim,'M-190 -223L-132 -266L202 -250L-113 -244Z M-184 -207L188 -225L188 -208L-147 -193Z')
    cut(glint,[-106,-217],[165,-229],5,1)
    for(let i=0;i<6;i++){
     const x=i<3?116+i*31:-167+27*(i-3),end=x+q*11-28*air
     line(trim,6,[x,-204],[end,-18+sin(i*2)*18])
     dot(glint,[end,-13+sin(i*2)*18],9)
     dot(i%2?trim:lining,[end,9+sin(i*2)*18],12)
    }
    break
   }
   case 1:
    form(deep,'M-132 -61Q-218 -159 -199 -253L-102 -144L-119 -203L-7 -139L-61 -83Z')
    form(glint,'M-116 -91Q-201 -172 -192 -229L-90 -119L-89 -163L25 -123Q117 -115 153 -38L58 -62L81 -45L-57 -76L-99 49Z')
    cut(paper,[-62,-139],[-236,-81+q*12],26,0,27)
    cut(trim,[-143,-121],[108,-65],14,2,32)
    dot(deep,[-88,-75],38);dot(glint,[-88,-75],26);dot(trim,[-91,-75],12)
    break
   case 2:
    g.save();g.rotate(.04*breath-.24*air)
    form(deep,'M-105 -96Q-63 -167 -175 -220L-97 -194Q-168 -310 -56 -363Q-97 -285 23 -263L81 -283Q124 -164 -7 -108Z')
    form(trim,'M-82 -133Q-82 -201 -129 -201L-58 -197Q-126 -263 -77 -323Q-68 -265 18 -242L45 -276Q76 -165 -82 -133Z')
    form(glint,'M-66 -174Q-36 -200 -52 -257L-6 -210L37 -236Q30 -190 -66 -174Z')
    g.restore()
    cut(trim,[-106,-101],[103,-68],20,3,-9)
    cut(glint,[-109,-117],[47,-76],7,0)
    break
   case 3:
    form(deep,'M-139 88L-158 -90L-114 -171L8 -230L102 -178L146 -62L68 -88L24 -47L-54 -69L-57 107Z')
    form(lining,'M-139 71L-139 -94L-88 -168L12 -201L65 -139L-61 -71L-83 106Z')
    form(trim,'M-65 -52L-147 -111L-216 -254L-108 -175L-101 -209L-28 -109L20 -61L118 -263L141 -164L85 -86L146 -62L25 -33Z')
    form(glint,'M-193 -221L-102 -147L-71 -91Z M24 -56L114 -226L67 -95Z')
    cut(trim,[-106,-39],[-124,57],11,2)
    break
   case 4:
    form(deep,'M-101 -88L-75 -164L-105 -252L-11 -310L73 -260L53 -122L120 -72L48 -89Z')
    form(lining,'M-79 -241L-12 -283L53 -245L39 -144L-57 -162Z')
    line(trim,12,[-64,-176],[-94,-251],[-15,-296],[66,-253],[46,-151])
    form(glint,'M-11 -280L2 -222L41 -210L-4 -198L-18 -149L-29 -192L-65 -201L-28 -217Z')
    cut(trim,[-187,-154],[119,-191],10,4)
    dot(glint,[-190,-154],18)
    break
   case 5:
    dot(black,[-51,-170],83,68,-.3)
    cut(trim,[-114,-124],[31,-197],14,11,13)
    cut(lining,[-116,-79],[108,-65],23,13,-6)
    line(glint,5,[-117,-96],[96,-84])
    dot(trim,[11,-79],27);dot(deep,[11,-79],14)
    break
   case 6:
    form(lining,'M-119 91Q-221 -86 -87 -160Q-46 -44 -119 91Z')
    form(trim,'M-53 -304A134 134 0 1 0 102 -133A117 117 0 0 1 -53 -304Z')
    form(glint,'M-52 -303A134 134 0 0 0 -168 -103Q-187 -246 -52 -303Z')
    dot(glint,[-109,-97],27)
    line(trim,5,[-109,-96],[-137,113+q*11])
    dot(glint,[-137,119+q*11],15,24)
    cut(trim,[8,-144],[116,-64],10,0,-19)
    break
   case 7:
    form(black,'M-268 -33L-102 -198Q-61 -250 21 -174L168 -42L118 -35L58 -59L-17 -1L-97 138L-186 72Z')
    form('#372d35','M-247 -35L-87 -197L24 -150L-33 -148L-198 16L-137 12L-122 76Z')
    form(trim,'M-115 110L-53 -23L88 -78L149 -43L77 -57L-34 -4Z')
    if(!back)cut(glint,[23,-24],[103,-35],8,1)
    break
   case 8:
    for(let i=0;i<5;i++){
     g.save();g.translate(-8,-108);g.rotate((i-2)*.58)
     form(deep,'M0 -181Q-88 -82 0 16Q73 -79 0 -181Z')
     form(i%2?lining:paper,'M0 -163Q-59 -87 0 8Q55 -57 0 -163Z')
     cut(trim,[0,-22],[2,-129],8,1)
     g.restore()
    }
    cut(deep,[-105,-76],[111,-71],19,5,-13)
    dot(glint,[-4,-87],26);dot(trim,[-4,-87],12)
    break
   case 9:{
    const r=35+a*99
    g.rotate(-.119+.036*breath)
    dot(deep,[0,-38],322,r+7)
    g.beginPath();g.moveTo(-320,-47)
    g.quadraticCurveTo(-59,-247,-12,-214)
    g.quadraticCurveTo(44,-226,318,-48)
    g.quadraticCurveTo(26,-29-r*1.44,-320,-47)
    g.fillStyle=paper;g.fill()
    dot(paper,[0,-49],300,r*.82)
    dot(deep,[-15,-95-r*.77],51,15)
    for(let i=-3;i<=3;i++)cut(i?lining:trim,[-15,-91-r*.77],[i*89,-44+r*(.89-.074*i*i)],i?2:5,1)
    cut(deep,[-211,-5],[299,-43],16,2,34)
    cut(trim,[-286,-8],[299,-41],6,0,46)
    break
   }
  }
  g.restore()
 }
 function gaiter(k,f){
  const t=atan2(k[0]-f[0],f[1]-k[1])
  mount(k,t,dir,max(.14,hypot(k[0]-f[0],k[1]-f[1]))/.45)
  if(id===0||id===3||id===5){
   form(deep,'M-84 144L0 82L66 135L31 351L-36 357Z')
   form(lining,'M-72 155L-6 98L-24 302Z')
   form(trim,'M-83 137L-12 100L67 134L-5 127L-27 236L-28 126Z')
  }
  if(id===1||id===8){
   form(lining,'M-62 148L21 104L63 150L32 379L-46 360Z')
   cut(glint,[-59,159],[53,225],15,6,9)
   cut(glint,[-53,222],[41,278],10,8,8)
  }
  cut(trim,[-58,290],[42,311],9,7,7)
  g.restore()
 }
 return {train,hem,torso,sleeve,crown,gaiter}
}
