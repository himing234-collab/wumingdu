import {regalia} from './divine'
import {relic,fiend} from './costume'
const cloneInk=new WeakMap()
function silhouette(ctx){
 if(!cloneInk.has(ctx))cloneInk.set(ctx,new Proxy(ctx,{
  get(target,key){let f=target[key];return typeof f==='function'?f.bind(target):f},
  set(target,key,v){target[key]=(key==='fillStyle'||key==='strokeStyle')?'#090b0f':v;return true}
 }))
 return cloneInk.get(ctx)
}
import {ink,black,coal,ash,silver,paper,A,L} from './ink'
import {portrait} from './portrait'
import {scarf} from './scarf'
import {V} from './rig'
const {sin,cos,PI}=Math
const inkColor='#0e1012',grey='#38393a',white='#fffced'
export function paint(g,p,x,y,S,angle,tilt,time,fx,trail,alpha=1,running=false,lag=0,lift=0,turnLag=0,options={}){
const foe=!!(options.enemy||options.boss)
const lineage=options.school??0
if(options.clone)g=silhouette(g)
g.save();g.translate(x,y);g.scale(S,S);g.globalAlpha=alpha
let ca=cos(angle),sa=sin(angle),ct=cos(tilt),st=sin(tilt)
function xy(v){return [v.z*ca+v.x*sa,-v.y*ct+(v.z*sa-v.x*ca)*st]}
let j={};for(let k in p)j[k]=xy(p[k])
function poly(pts,col){g.beginPath();for(let a of pts)g.lineTo(...a);g.closePath();g.fillStyle=col;g.fill()}
function oval([a,b],w,h,col,rot=0){g.beginPath();g.ellipse(a,b,w,h,rot,0,7);g.fillStyle=col;g.fill()}
let {h,c,head,wr,tip}=j,w=p.wind.x,sign=ca>=0?1:-1
if(alpha===1&&!options.clone){
 oval([0,.016],.46,.032+st*.056,'#22282818')
 for(let s of ['l','r']){
 let foot=p['f'+s],ground=xy(V(foot.x,0,foot.z)),weight=Math.max(0,1-(foot.y-.083)*5)
 oval(ground,.152,.022+st*.032,'rgba(21,28,27,'+(.04+.23*weight)+')')
 if(fx&&weight>.9&&running){
 g.lineWidth=.006;g.strokeStyle='#29332d66';g.beginPath();g.ellipse(...ground,.19,.012+st*.054,0,0,7);g.stroke()
 }
 }
}
if(fx&&trail.length>1){
 let edge=trail.map(a=>xy(a.tip)),inside=trail.map(a=>xy(a.tip.clone().lerp(a.wr,.41)))
 poly([...edge,...inside.reverse()],'#151f2354')
 for(let i=0;i<19;i++){
 let f=.38*(i/19)**2
 g.beginPath()
 trail.forEach((a,n)=>{let pt=xy(a.tip.clone().lerp(a.wr,f+.004*sin(n*15+i)));g.lineTo(...pt)})
 g.strokeStyle=i%4===0?'#f6f3dc69':'#101b1b5a';g.lineWidth=.002+.018*(.5+.5*sin(i*9));g.stroke()
 }
 for(let i=0;i<4;i++){
 g.beginPath();for(let a of trail)g.lineTo(...xy(a.tip.clone().lerp(a.wr,i*i*.008)))
 g.lineWidth=i===2?.018:.005;g.strokeStyle=i===1?white:'#16252799';g.stroke()
 }
}
// Projections are in world units. The limb silhouettes are drawn across joints.
const {cut,line,ribbon,dot,fill}=ink(g)
const {abs,max,min,hypot}=Math
const mix=L,offset=A
const wind=min(1,w), air=min(1,lift), front=max(0,sa)
const mark='#ae3928',stone='#6b6c68',chalk='#e9e4d8'
const side=ca>=0?1:-1
const point=(p,q,t,across=0)=>{
 let d=max(.015,hypot(q[0]-p[0],q[1]-p[1]))
 return A(L(p,q,t),(p[1]-q[1])*across/d,(q[0]-p[0])*across/d)
}
const band=(p,q,t,b,width,col,slope=0)=>{
 const B=(u,o)=>point(p,q,u,o)
 fill(col,[B(t-slope,b),B(t+slope,-b),B(t+width+slope,-b),B(t+width-slope,b)])
}
const flutter=sin(7.2*time)
const divine=!foe&&!options.clone&&Number.isInteger(options.divine)&&options.divine>=0&&options.divine<10
 ?regalia(g,j,angle,tilt,time,air,turnLag,options.divine,options.divineTime):null
function leg(s,near){
 let a=j['u'+s],k=j['k'+s],f=j['f'+s]
 const hip=(v,d=0)=>point(a,k,v,d),shin=(v,d=0)=>point(k,f,v,d)
 const cloth=near?'#18191d':'#0d0e12'
 const lifted=min(1,max(0,(p['f'+s].y-.095)*4))
 const pitch=lifted*min(1,max(0,-p['f'+s].z*4.7))
 const toeOut=(s==='l'?1:-1)*sa
 const step=ca+.43*toeOut
 const toe=A(f,step*(.149-.085*pitch),.055+.093*sa*st+.098*pitch)
 const heel=A(f,-step*.042,.063-.033*pitch)
 // Cloth shoes with a grounded heel and a slight turn at the toe.
 cut(black,shin(.28),f,.071,.035)
 dot(black,f,.036,.042)
 const toeWidth=.024+.019*(1-abs(ca))
 dot(black,heel,.028,.019)
 dot(black,toe,toeWidth,.018+.022*st)
 const ss=step<0?-1:1
 fill(black,[A(f,-ss*.035,0),A(heel,-ss*.024,.013),A(toe,ss*toeWidth,.012),A(toe,ss*toeWidth,-.011),A(f,ss*.033,-.009)])
 cut(black,L(heel,f,.4),toe,.04,.02,-.011*step)
 cut(black,f,L(heel,toe,.78),.036,.023,-.004)
 cut(stone,A(heel,0,.009),A(toe,0,.008),.005,0,.008)
 cut(near?ash:coal,shin(.41,-.02),shin(.93),.029,0,-.006)
 for(let i=0;i<3;i++)band(k,f,.42+i*.092,.059-i*.005,.04,i===0?stone:ash,(i%2?.062:-.032))
 // Broad linen at the upper leg. No separate knee cap.
 const bulge=hip(.54,-.035*ca)
 ribbon(cloth,[[...a,.113],[...bulge,.151],[...hip(.85),.136],[...k,.105],[...shin(.23),.074]])
 cut(cloth,a,hip(.77),.114,.112)
 cut(cloth,h,hip(.58),.11,.094)
 cut(black,hip(.3,-.064*side),hip(.96,-.066*side),.03,.004,-.023*side)
 cut(cloth,hip(.79),shin(.22),.104,.068)
 const knee=L(hip(.95),shin(.08),.46)
 dot(cloth,knee,.104,.104)
 cut(cloth,shin(.12),shin(.31),.082,.063)
 band(k,f,.228,.082,.089,black,.026*side)
  cut(black,shin(.16,-.086*side),shin(.26,.075*side),.017,.008,.01*side)
  cut(ash,shin(.163,-.079*side),shin(.219,.041*side),.006,0,.006)
  if(near){
    for(let i=0;i<4;i++)cut('#525459',hip(.42,.092*side),hip(.61+.05*i,.068*side+.005*i),.0025,.0001,.004*i)
  }
 if(near){
   ribbon('#2d2e32',[[...hip(.04,.038*side),.046],[...hip(.54,.081*side),.034],[...hip(.92,.068*side),0]])
   cut(black,hip(.19,-.044*side),hip(.82,-.084*side),.052,.002,.021*side)
   cut('#505052',hip(.37,.1*side),hip(.76,.08*side),.009,0,-.009*side)
   cut(ash,shin(.08,.071*side),shin(.19,-.055*side),.013,0,.009)
 }
 if(divine)divine.gaiter(k,f)
}
function sword(){relic(g,wr,tip,options,time)}
function arm(){
 const {ar:a,er:e,wr:b}=j
 const upper=(v,d=0)=>point(a,e,v,d),wrist=(v,d=0)=>point(e,b,v,d)
 cut(black,c,a,.112,.093,.012);cut(black,a,e,.096,.087,.012)
 dot(black,a,.105,.099)
 ribbon(coal,[[...upper(.02),.087],[...upper(.43),.112],[...upper(.77),.098],[...e,.081],[...wrist(.3),.061]])
 cut(black,upper(.18,-.065),wrist(.16,-.035),.038,.013,.024)
 cut('#555659',upper(-.05,.057),upper(.84,.079),.019,.001,.016)
 cut(ash,upper(.39,.057),upper(.85,-.028),.027,.003,.014)
  // Feather-like seam on the only sleeve.
  const seam=upper(.035,.063)
 if(!foe&&lineage===1){
  // Black lacquer with a single narrow cinnabar opening.
  band(a,e,.09,.108,.28,'#2a2527',-.04)
  band(a,e,.34,.107,.047,'#9a2e20',-.034)
  cut('#cc9d84',upper(.23,.086),upper(.54,-.057),.009,0,.009)
 }
 if(!foe&&lineage===2){
  dot('#beb8aa',upper(.28),.049)
  dot(black,upper(.28,-.012),.037)
  cut('#d4d3c9',upper(.21,.015),upper(.56,-.065),.012,0,.016)
 }
  cut('#878b8b',seam,upper(.57,.082),.008,0,.013)
  for(let i=0;i<4;i++)cut(foe?'#443438':i<2?'#a9aaa0':'#636667',upper(.11+i*.07,.081),upper(.33+i*.054,.034+i*.009),.009,0,-.008)
 cut(black,upper(.78),wrist(.4),.082,.066)
 cut(black,e,b,.072,.04)
 band(e,b,.15,.083,.092,coal,.086)
 cut(black,upper(.78,.055),wrist(.31,.068),.04,0,.009)
 cut(coal,upper(.75,-.073),wrist(.28,-.071),.03,0,.01)
 cut(ash,upper(.32,-.087),upper(.65,-.032),.014,.001,.005)
 cut(foe?'#311d2b':'#73767a',wrist(.276),wrist(.9),.063,.038)
 for(let i=0;i<4;i++){
  let u=.296+i*.145
  band(e,b,u,.061-.006*i,.095,foe?'#593440':i%2===1?silver:'#e7e3d7',.067)
 }
 cut('#27292d',wrist(.27,-.045),wrist(.88,-.032),.017,.004)
 band(e,b,.81,.051,.125,black,.009)
 dot(black,b,.056,.046)
 cut(ash,wrist(.93,.022),wrist(1.1,.024),.011,0)
 if(divine)divine.sleeve()
}
function skirts(){
 // Offset the two lower panels in depth, away from the sword.
 for(let i=0;i<2;i++){
  const knots=[],seam=[]
  const n=i?1:-1,base=A(h,n*sa*.093,.021)
  for(let k=0;k<=14;k++){
   let u=k/14,yaw=angle-turnLag*u*.72
   let drift=sin(time*7.1-3.7*u+i*2.4)
   let along=u*((i?.26:.34)+air*(i?.31:.37)+.05*drift)
   let down=u*((i?.39:.58)-air*(i?.15:.33))+.062*u*drift
   let P=A(base,-cos(yaw)*along+sa*u*(n*.069+.05*drift),down*ct-sin(yaw)*along*st)
   let width=(i?.102:.125)*(1-u**1.7)*(.9+.13*cos(5*u+time*6))
   knots.push([...P,width]);seam.push([...A(P,0,-width*.52),width*.12])
  }
  ribbon(i?coal:black,knots)
  ribbon(i?'#444549':'#27292e',seam)
  for(let k=0;k<5;k++){
   let end=knots[14]
   cut(i?coal:black,A(knots[9],0,.012*k-.024),A(end,.069*sin(k*8)*ca,.047*cos(k*14)),.01,.0005,.018*sin(k*7))
  }
 }
}
function jacket(){
 const T=(t,r=0)=>point(h,c,t,r)
 ribbon(black,[[...T(-.16),.156],[...T(.1),.132],[...T(.38),.145],[...T(.81),.208],[...T(1),.178],[...T(1.12),.098]])
 dot(black,c,.153,.107)
 // Join the jacket to the pelvis even on a very deep forward lean.
 dot(black,h,.149,.124)
 cut(black,h,T(.28),.143,.138)
 cut(coal,A(h,-.128*ca,.018),A(h,-.212*ca,.192),.076,.004,.03*ca)
 
 // Broad charcoal folds, one long white lapel and a line of exposed undercloth.
 cut(coal,T(.98,-.082),T(.04,-.06),.088,.055,.028)
 cut('#35363b',T(.84,-.16),T(.25,-.093),.019,.001,.027)
 cut(ash,T(.79,.12),T(.22,.028),.035,0,.018)
 cut('#27292e',T(.85,.115),T(.35,-.087),.046,.001,.008)
 const backView=min(1,max(0,(-sa+.12)*3.25))
 g.save()
 g.globalAlpha*=1-backView
 const yoke=T(.97,.154),waist=T(.12,-.096)
 ribbon(chalk,[[...yoke,.041],[...T(.73,.1),.042],[...T(.43,-.032),.023],[...waist,.001]])
 cut(silver,T(.81,.076),T(.24,-.086),.013,0,.013)
 cut(black,T(.76,.048),T(.23,-.058),.015,0,-.008)
 cut('#e7e2d5',T(.89,-.17),T(.52,.015),.016,0,.012)
 g.restore()
 if(backView>0){
  g.save();g.globalAlpha*=backView
  cut(black,T(.94,0),T(.17,0),.123,.125)
  cut('#878982',T(.95,-.14),T(.31,.115),.041,.007,-.008)
  cut('#cbc8ba',T(.89,-.14),T(.56,.027),.009,.001,.005)
  g.restore()
 }
 // Short mantle on the missing-arm side, ending well above the waist.
 cut(coal,T(1.06,.015),T(.72,.159),.084,.018,.017)
 cut('#393b3f',T(1.09,.003),T(.8,.15),.025,0,.016)
 for(let n=0;n<6;n++)cut('#47494c',T(1.07,-.005+n*.008),T(.87-n*.018,.14+n*.002),.003,0,.012)
 cut('#9b9a8e',T(.16,.132),T(.6,.14),.005,0,.012)
 const b0=T(.06,-.156),b1=T(.15,.15)
 cut(black,b0,b1,.044,.041,.004)
 cut('#777874',b0,b1,.021,.015,.009)
 cut(silver,T(.127,-.14),T(.143,.143),.01,.009,.02)
 const knot=T(.09,-.066)
 // The knot is readable from both the portrait and bird's-eye cameras.
 const tassel=[.32,.158,.248][options.school??0]
 for(let i=0;i<(options.school===2?2:1);i++){
  const end=A(knot,-ca*(.134+tassel*air)+.092*i,tassel+.061*sin(time*6+i))
  cut(i?'#78778c':mark,knot,end,.012,.003,.021*ca)
  dot('#9c3830',end,.014,.019)
 }
 if(backView<.68){dot(black,knot,.041);dot(mark,knot,.025)
 cut(mark,knot,T(-.12,-.119),.011,.003,-.009)}
}
const depth=v=>v.z*sa-v.x*ca
const rightFront=depth(p.kr)>depth(p.kl)
const nearArm=depth(p.ar)+depth(p.wr)>depth(p.c)+depth(p.h)-.06
if(divine)divine.train()
else if((alpha===1||options.clone)&&!foe)scarf(g,c,head,angle,tilt,time,air,turnLag,options.school??0)
if(!nearArm){sword();arm()}
leg(rightFront?'l':'r',false)
leg(rightFront?'r':'l',true)
if(divine)divine.hem();else skirts()
if(foe){
 if(options.boss){
  cut('#191720',h,c,.232,.306)
  for(const s of [-1,1]){
   const hp=A(h,.111*s,0)
   const knee=j[s===1?'kl':'kr']
   cut('#201b26',hp,knee,.149,.135,.036*s)
   cut('#413544',A(hp,.106*s,0),A(knee,.067*s,0),.035,.001,.022*s)
   dot('#15111a',knee,.116)
  }
 }else cut('#131018',h,c,.192,.245)
 fiend(g,head,c,h,angle,tilt,time,options.boss)
 if(nearArm){sword();arm()}
 g.restore()
 return
}
if(divine)divine.torso();else jacket()
cut(black,c,head,.092,.079)
if(nearArm){sword();arm()}
if(divine)divine.crown()
else portrait(g,head,angle,tilt,time,air)
const anchor=L(c,head,.44)
dot(black,anchor,.111,.067,.19*ca)
 cut(black,A(anchor,-.114*ca-.081*sa,-.031),A(anchor,.119*ca+.068*sa,.028),.034,.023,.019)
cut('#55585a',A(anchor,-.139*ca-.078*sa,-.052),A(anchor,.073*ca+.045*sa,.058),.013,0,.023*ca)
g.restore()
}
