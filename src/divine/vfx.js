import {imperial} from './imperial'
import {inkguard} from './inkguard'
/* Water-ink animation. Local origin is at the feet. No timers or DOM state in
   the timeline: replay, time scaling and seeking sample the same effect. */
const C=['#b38731','#317891','#c13a1b','#d1ad62','#404b98','#a34e32','#764788','#8e1f28','#77b8c5','#1e8169','#141517']
const I='#0e1114', W='#fffae8', PI=Math.PI, TAU=2*PI, {sin,cos,abs,min,max,sqrt,pow}=Math
const clip=x=>max(0,min(1,x)),sat=(a,b,x)=>clip((x-a)/(b-a)),ease=x=>1-(1-clip(x))**3
const rnd=i=>{let s=sin(i*163.39+87.21)*46374.91;return s-Math.floor(s)}
function polygon(g,c,a,p){
 if(a<=0)return
 g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
 g.closePath();g.globalAlpha=a;g.fillStyle=c;g.fill()
}
function blade(g,x,y,r,l,w,c,a,bend=0){
 const X=cos(r),Y=sin(r),xx=x+X*l,yy=y+Y*l
 g.beginPath();g.moveTo(x,y)
 g.quadraticCurveTo(x+X*l*.29-Y*(w+bend),y+Y*l*.29+X*(w+bend),xx,yy)
 g.quadraticCurveTo(x+X*l*.4-Y*(bend-w*.67),y+Y*l*.4+X*(bend-w*.67),x,y)
 g.globalAlpha=a;g.fillStyle=c;g.fill()
}
function blot(g,x,y,r,c,a,seed=0){
 if(r<.001||a<=0)return
 g.beginPath()
 for(let i=0;i<9;i++){
  let q=i*.69813,d=r*(.58+.55*rnd(seed+i))
  g.lineTo(x+d*cos(q),y+d*sin(q))
 }
 g.closePath();g.globalAlpha=a;g.fillStyle=c;g.fill()
}
function ring(g,x,y,r,ratio,c,a,w=.015,from=0,to=TAU){
 g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w
 g.beginPath();g.ellipse(x,y,max(.001,r),max(.001,r*ratio),0,from,to);g.stroke()
}
function line(g,c,a,w,p){
 g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
 g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
// Build dry-brush masks once. Long bristles stay coherent along the sweep,
// broken hairs and edge blooms give the same stroke a wet and dry side.
let masks
function makeMasks(){
 const make=(size)=>{const c=document.createElement('canvas');c.width=c.height=size;return c}
 const c=make(512),g=c.getContext('2d',{willReadFrequently:true})
 g.translate(256,256);g.scale(204,204)
 for(let j=0;j<170;j++){
  const a=rnd(j+3),b=rnd(j+715),d=rnd(j+131),q=rnd(j+72)
  let r=.652+.348*a,lo=-2.22+q*q*2.7,hi=1.79-b**3*2.47
  if(j<15){lo=-2.16+d*.4;hi=1.65+q*.15;r=.79+.12*b}
  if(hi<lo+.12)hi=lo+.24
  const width=j<15?.102+b*.064:j<48?.02+d*.055:.002+d**3*.019
  const P=[],R=[]
  for(let n=0;n<=56;n++){
   let f=n/56,t=lo+(hi-lo)*f,k=sin(f*PI)
   const h=width*pow(k,.54)*(.73+.3*rnd(n*7+j))
   let rr=r+.036*sin(1.42*t+d)+.015*sin(t*3.7+a)+.005*(rnd(j+n)-.5)
   if(j>=48)rr+=.106*q-.022
   P.push(cos(t)*(rr+h),sin(t)*(rr+h));R.push(sin(t)*(rr-h),cos(t)*(rr-h))
  }
  polygon(g,I,j<15?.084:j<48?.134:.06+b*.55,P.concat(R.reverse()))
 }
 for(let i=0;i<250;i++){
  let t=-2.1+rnd(i)*3.7,r=.54+rnd(i+350)*.57
  blot(g,r*cos(t),r*sin(t),.002+.014*rnd(i+33)**4,I,.06+.54*rnd(i+32),i)
 }
 const cloud=make(72),p=cloud.getContext('2d',{willReadFrequently:true})
 const grad=p.createRadialGradient(36,36,0,36,36,36)
 grad.addColorStop(0,'#111419b0');grad.addColorStop(.54,'#16192045');grad.addColorStop(1,'#191b2000')
 p.fillStyle=grad;p.fillRect(0,0,72,72)
 return {base:c,cloud}
}
const colored=[]
// Idle-time preparation avoids paying the cost of rasterising bristles on hit.
export function warmBrush(sword=0){
 if(!masks)masks=makeMasks()
 colorArc(sword)
}
if(typeof document!=='undefined'){
 if(typeof requestIdleCallback==='function')requestIdleCallback(()=>warmBrush(),{timeout:700})
 else setTimeout(()=>warmBrush(),50)
}

function colorArc(sword){
 if(!colored[sword]){
  const c=document.createElement('canvas');c.width=c.height=512
  const g=c.getContext('2d',{willReadFrequently:true})
  g.drawImage(masks.base,0,0);g.globalCompositeOperation='source-in'
  const k=g.createLinearGradient(125,294,443,73)
  k.addColorStop(0,I);k.addColorStop(.61,C[sword]);k.addColorStop(1,I)
  g.fillStyle=k;g.fillRect(0,0,512,512)
  colored[sword]=c
 }
 return colored[sword]
}
function puff(g,x,y,r,a){
 g.globalAlpha=a;g.drawImage(masks.cloud,x-r,y-r,r*2,r*2)
}
function arc(g,sword,r,h,u,a,tone=true){
 if(a<=0||u>=1)return
 g.save();g.scale(r,r*h)
 const from=-2.24+3.91*sat(.43,1,u)**1.4,to=-2.13+3.99*ease(u/.49)
 if(to<=from){g.restore();return}
 // Fold both ends towards the central bristle as the stroke grows.
 const edge=Math.min(.48,(to-from)*.45)
 g.beginPath()
 g.arc(0,0,1.24,from+edge,to-edge)
 for(let i=1;i<=8;i++){
  const f=i/8,t=to-edge+edge*f,r=1.24-.29*f**1.55
  g.lineTo(r*cos(t),r*sin(t))
 }
 for(let i=1;i<=8;i++){
  const f=i/8,t=to-edge*f,r=.95-.54*f**.84
  g.lineTo(r*cos(t),r*sin(t))
 }
 g.arc(0,0,.41,to-edge,from+edge,true)
 for(let i=0;i<=10;i++){
  const f=i/10,t=from+edge*(1-Math.sin(f*PI)),r=.41+.83*f
  g.lineTo(r*cos(t),r*sin(t))
 }
 g.closePath();g.clip()
 g.globalAlpha=a;g.drawImage(tone?colorArc(sword):masks.base,-1.25,-1.25,2.5,2.5)
 if(tone){
  ring(g,0,0,1.025,1,C[sword],.62*a,.006,from,to)
  ring(g,0,0,.982,1,W,.89*a,.009,from,to)
  ring(g,0,0,.87,1,W,.56*a,.003,from,to)
 }
 if(u<.48){
  const t=to-.16
  blade(g,.62*cos(t),.62*sin(t),t,.437,.054,W,.92*a)
 }
 g.restore()
}
function spray(g,u,seed,c,n,r,a){
 const d=ease(u)
 for(let i=0;i<n;i++){
  const k=seed+17*i,q=TAU*rnd(k),l=r*(.15+.97*rnd(k+1))*d,f=rnd(k+2)
  const x=cos(q)*l,y=sin(q)*l*.84+u*u*r*.32
  if(i%4===1)blade(g,x,y,q,.07+f*.23,.008+.018*f,c,a*.82)
  else blot(g,x,y,r*(.006+.039*f**3)*(1-.28*u),c,a*(.37+.63*rnd(k+5)),i)
 }
}
function hit(g,u,seed,c,p,heavy){
 const d=ease(u),a=(1-u)**1.19,mag=(heavy?1.18:.79)*(.75+.45*p)
 g.scale(mag,mag)
 if(u<.33){
  let k=1-u/.33
  ring(g,0,0,.09+.59*d,.88,W,k,.063*k)
  for(let i=0;i<8;i++){
   const q=i*.785+seed*.2,span=i%2===0?.89:.49
   blade(g,0,0,q,span*(.6+d),.089*k,I,k)
   blade(g,0,0,q,span*(.68+d),.03*k,W,k)
  }
  blot(g,0,0,.15*k,W,1)
 }
 for(let i=0;i<(heavy?9:4);i++){
  const q=seed+i*2.4,r=.39*d
  puff(g,r*cos(q),r*sin(q),.14+d*.27,.58*a)
 }
 spray(g,u,seed,I,heavy?28:16,1.06,a)
 spray(g,u,seed+106,'#b42118',heavy?13:6,.75,a)
 for(let i=0;i<6;i++)blade(g,0,0,i*1.04+seed,.77*d,.03,i%2?c:W,a,.055)
}
function bolt(g,x,y,dx,dy,seed,c,a){
 const p=[x,y]
 for(let j=1;j<9;j++){
  const v=.092*(rnd(j+seed)-.5)
  p.push(x+dx*j/9-dy*v,y+dy*j/9+dx*v)
 }
 p.push(x+dx,y+dy);line(g,c,a*.84,.054,p);line(g,W,a,.016,p)
}
function frost(g,x,y,t,r,c,a){
 g.save();g.translate(x,y);g.rotate(t);g.scale(r,r)
 polygon(g,c,a,[0,0,.33,-.123,1,0,.23,.088])
 polygon(g,W,.95*a,[.03,0,.82,0,.28,.051])
 line(g,I,a*.64,.011,[0,0,.33,-.123,1,0]);g.restore()
}
// Each elemental language uses its own geometry and motion law.
function element(g,s,u,seed,d,a,count){
 let c=C[s]
 for(let i=0;i<count;i++){
  let t=-1.19+i*2.38/(count-1),h=rnd(i+seed+15),k=rnd(i+seed+3)
  const z=d*(.72+.39*k),x=z*cos(t),y=z*.72*sin(t)
  switch(s){
   case 0:polygon(g,c,a,[x-.045,y,x,y-.072,x+.045,y,x,y+.072]);break
   case 1:frost(g,x,y,t-.62,.12+.38*h,c,a);break
   case 2:blade(g,x,y,-1.8+k,.26+h*.56,.08,c,a,.1);blade(g,x,y,-1.8+k,.18+h*.28,.032,'#e89738',a,.06);break
   case 3:if(i%2===0)bolt(g,x,y,.3+.27*k,.45*sin(t),i+seed,c,a);break
   case 4:blade(g,x,y,-.9,.25,.021,c,a);blade(g,x,y,2.26,.25,.021,c,a);blot(g,x,y,.043,W,a);break
   case 5:blade(g,x,y,t+1.7,.31+h*.28,.06,c,a,.06);break
   case 6:ring(g,x,y,.075+h*.16,.72,c,a,.019,1.2+t,5.4+t);break
   case 7:blade(g,x,y,.24*sin(t),.15+h*.6,.031,c,a);break
   case 8:frost(g,x,y,t,.18+h*.44,c,a);break
   case 9:blade(g,x,y,t-1.57,.27+h*.59,.051,c,a,.18);break
   case 10:blot(g,x,y,.017+h*.048,I,a,i+seed);break
  }
 }
}
// Low-opacity smoke drifts outside the spline instead of extending its hard edge.
function bleed(g,r,h,u,a,seed){
 for(let j=0;j<13;j++){
  const k=j*17+seed,theta=-1.93+rnd(k+71)*3.47
  if(theta>-2+ease(u/.52)*3.95||theta<-2.1+sat(.42,.98,u)*3.5)continue
  const rad=r*(.64+rnd(k+73)*.36+.065*u)
  puff(g,cos(theta)*rad,sin(theta)*rad*h,r*(.09+rnd(k+12)*.17),a*(.12+.28*rnd(k+4)))
  const l=(.94+.17*rnd(k+77))*(1+.21*u)
  blot(g,cos(theta)*r*l,sin(theta)*r*l*h,r*(.002+.014*rnd(k+8)**2),I,.56*a,j)
 }
}
function slash(g,u,s,m,b,p,seed,heavy){
 const a=(1-sat(.34,1,u))**1.3,t=ease(u),c=C[s],d=(1.83+.17*min(4,m)+.33*p)*(.73+.27*t)
 g.rotate([-.21,.37,.04,-.25,.11,.06,-.01,0,0][m]+.06*(s%3-1))
 if((m+s)%2)g.scale(1,-1)
 if(b===2){
  g.save();g.translate(-.32,-.29);arc(g,s,d*.92,.72,clip(u*1.18),a*.51,false);g.restore()
 }
 if(m===2||s===7){
  for(let i=0;i<6;i++)blade(g,.03,.14*sin(i),.056*sin(i*7),d*(.62+rnd(i+seed)*.65),i===1?.17:.032,i===1?I:i%2?c:W,a*.85,.03)
 }
 const ratio=m===2?.31:s===3?.98:m===4?.91:b===0?.79:.66
 if(heavy||m>=3){
  g.save();g.rotate(.34);arc(g,s,d*.79,ratio,u,.48*a,false);g.restore()
 }
 bleed(g,d,ratio,u,a,seed)
 arc(g,s,d,ratio,u,a*.92)
 if(b===1)blade(g,.35,0,-.07,d*.95,.05,W,a,.08)
 if(u>.09)element(g,s,u,seed,d,a*.9,heavy?11:6)
}
function special(g,s,u,seed,p){
 const v=ease(u),c=C[s],a=clip((1-u)*2),r=2.45*(.23+.77*v)
 g.save()
 switch(s){
 case 1:{
  for(let i=0;i<3;i++){g.translate(.43,0);arc(g,s,r*.74,.76,u,a*(.29+.25*i))}
  element(g,s,u,seed,r*.78,a,13);break
 }
 case 2:{
  for(let i=0;i<26;i++){
   let x=-.17+rnd(i)*3*v,y=(rnd(i+43)-.5)*1.58,h=.12+rnd(i+seed)*.91
   puff(g,x,y,.35,a*.6)
   blade(g,x,y,-1.42,h,.13,c,a,.12);blade(g,x,y,-1.48,h*.7,.053,'#eb852b',a,.074)
  }
  arc(g,s,r,.73,u,a);break
 }
 case 3:{
  ring(g,0,.34,r,.4,c,a,.061)
  for(let i=0;i<5;i++){
   let x=(i-1.5)*.84
   bolt(g,x-.43,-3.4,x*.29+.44,3.72,i+seed+Math.floor(u*15),c,a)
   puff(g,x*1.28,.3,.58,a*.7)
  }break
 }
 case 4:{
  const stars=[[-1.75,-.82],[-1.52,.28],[-.62,.51],[-.28,-.52],[.68,-.75],[1.42,-.32],[2.34,-.66]]
  for(let i=0;i<7;i++){
   if(v<i*.14)break
   const [x,y]=stars[i]
   if(i){let [X,Y]=stars[i-1];line(g,I,.5*a,.056,[X,Y,x,y]);line(g,c,a,.029,[X,Y,x,y])}
   ring(g,x,y,.204,.99,c,a,.015);blot(g,x,y,.106,c,a)
   for(let j=0;j<4;j++)blade(g,x,y,j*PI/2,.26,.032,W,a)
  }break
 }
 case 5:
  g.rotate(4.9*u)
  arc(g,s,r,.78,u,a);g.rotate(PI);arc(g,s,r,.78,u,a);break
 case 6:
  for(const sign of [-1,1]){
   g.save();g.scale(sign,1);g.translate(-.93+.52*v,0);g.rotate(.34)
   arc(g,s,r*.88,.94,u,a);g.restore()
  }break
 case 7:
  for(let i=0;i<13;i++){
   const y=(rnd(i)-.5)*.76
   blade(g,-1,y,0,r*(1.04+rnd(i+17)),i%4?.048:.116,i%3?I:c,a)
  }
  blade(g,-1.35,0,0,r*2.15,.045,W,a)
  break
 case 8:
  for(let i=0;i<21;i++){
   const q=TAU*i/21,l=.24+rnd(i+seed)*.62
   frost(g,r*.36*cos(q),r*.36*sin(q),q,r*l,c,a)
  }
  ring(g,0,0,r,.87,W,a,.043);break
 case 9:
  for(let i=0;i<3;i++){
   g.save();g.translate(-.96+i*.83,-.27+i*.26);g.scale(i===1?-1:1,1)
   g.rotate(-.44);arc(g,s,r*.75,.64,clip(u*1.24-i*.119),a*(1-.14*i),i!==1);g.restore()
  }
 }
 g.restore()
 spray(g,u,seed,I,22,2.4,a*.76);spray(g,u,seed+141,c,16,2.61,a)
}
export function effects(g,o){
 const {type,angle=0,seed=0,sword=0,school=0,move=0,heavy=false}=o
 const u=clip(o.u??0),p=clip(o.power??.6),s=sword,c=C[s],v=ease(u),a=1-u
 if(u>=1&&type!=='charge'&&type!=='wave')return
 if(!masks)masks=makeMasks()
 g.save()
 try{
 if(type==='swing'||type==='hit'||type==='special'||type==='ward'){
  if(s===0&&!o.enemy)return imperial(g,o)
  if(s===10)return inkguard(g,o)
 }
 if(type==='gather'){
  const k=move===8?1.27:.92
  g.scale(k,k)
  const r=1.52-1.06*v
  ring(g,0,0,r,.45,'#8e5c1c',u*.76,.013)
  ring(g,0,0,r+.036,.45,'#ffdf7d',u,.024)
  for(let i=0;i<22;i++){
   let q=i*2.4+u,d=r*(1+rnd(i+seed)*.67),x=cos(q)*d,y=sin(q)*d*.45-.82*v
   blade(g,x,y,-1.53,.04+.19*rnd(i+5),.024,i%2?'#945014':'#ffdf79',u)
  }
  return
 }
 g.translate(0,type==='hit'?-.88:type==='armor'?-.26:-.78)
 g.rotate(angle)
 if(type==='swing')slash(g,u,s,move,school,p,seed,heavy)
 if(type==='hit')hit(g,u,seed,c,p,heavy)
 if(type==='special'){
  special(g,s,u,seed,p)
  if(school===2){
   for(let j=0;j<2;j++){
    g.save();g.translate(v*(j?1:-1)*1.48,j?.45:-.45);g.rotate(j?PI:0)
    arc(g,s,.94,.8,u,.37*a,false);g.restore()
   }
  }else if(school===1)ring(g,0,0,.2+2.2*v,.65,I,.58*a,.007+.046*a)
 }
 if(type==='charge'){
  const phase=(o.time??u)*4
  for(let i=0;i<15;i++){
   let b=phase+TAU*i/15,r=(phase*.49+i*.67)%1
   blade(g,r*cos(b),r*sin(b),b+PI,.09+.36*p,.024,i%2?I:c,.72,r*.21)
  }
  const orbitCount=school===2?3:school===0?2:1
  for(let i=0;i<orbitCount;i++){
   const th=phase+TAU*i/orbitCount,x=.82*cos(th),y=.78*sin(th)
   if(school===2)puff(g,x,y,.26,.86)
   if(school===0)blade(g,x,y,th+1.5,.46,.037,I,.81,.06)
   if(school===1)ring(g,0,0,.39+.25*p,.81,I,.68,.041,th,th+4.9)
  }
  ring(g,0,0,.5+.58*p,.94,c,.74,.024,phase,phase+4.7)
  ring(g,0,0,.54+.58*p,.94,I,.46,.013,-phase,4-phase)
 }
 if(type==='armor'||type==='guard'){
  let f=type==='guard',r=f?1.31:2.05,fade=f?a:min(1,5*a),phase=u*3
  if(!f){
   ring(g,0,0,r,.44,c,fade,.023)
   for(let i=0;i<2;i++){
    g.save();g.scale(1,.44);g.rotate(phase+PI*i);arc(g,s,r,.99,.41,.64*fade,i===0);g.restore()
   }
   spray(g,u,seed,c,15,r,fade)
   if(school===2){
    for(let i=0;i<3;i++){
     const t=phase+TAU*i/3
     const x=cos(t)*r,y=sin(t)*r*.44
     puff(g,x,y,.32,.86*fade);ring(g,x,y,.148,.93,c,fade,.022)
    }
   }else if(school===0){
    for(let i=0;i<7;i++)blade(g,r*cos(phase+i*.897),r*.44*sin(phase+i*.897),-1.57,.42+.21*sin(phase+i),.072,c,fade)
   }else{
    ring(g,0,0,r*.9,.44,I,fade,.056,phase,phase+5.65)
    ring(g,0,0,r*.72,.44,c,fade,.012)
   }
   g.save();g.scale(1,.57);g.rotate(phase);element(g,s,u,seed,1.88,fade,7);g.restore()
  }else{
   ring(g,0,0,r,.9,W,fade,.062,-1.1,1.1)
   ring(g,0,0,r+.05,.9,c,fade,.024,-1.1,1.1)
   g.translate(r,0);spray(g,u,seed,c,18,1.27,fade)
  }
 }
 if(type==='dash'){
  for(let i=0;i<18;i++){
   let y=(rnd(i+seed)-.5)*.79,l=1.3+rnd(7*i+seed)*1.42
   blade(g,-l,y,0,l,.012+.068*rnd(i+11),i%3?I:c,a*.85,.13*sin(i))
  }
  blade(g,-2.8,.12,0,2.86,.055,W,a,.05)
  if(school===0){g.translate(-.4,0);arc(g,s,.86,.95,u,.63*a)}
  if(school===1){g.translate(-.81,0);g.rotate(-.72);arc(g,s,1.42,.84,u,.72*a)}
  if(school===2){puff(g,-2.33,0,.68,a);puff(g,-.81,0,.41,a)}
  g.save();g.translate(-1.49,0);g.scale(1,.5);element(g,s,u,seed,1.07,a,6);g.restore()
 }
 if(type==='wave'){
  const appear=sat(0,.095,o.t??.095)
  if(!appear)return
  let r=(.95+.56*p)*(.46+.54*appear)
  g.translate(-.83*r,0)
  if(s===0){
   // A quieter double edge for flying waves so the main dragon stays legible.
   for(let side of [-1,1]){
    ring(g,0,0,r*(.85+.046*side),.75,side<0?'#7e3914':'#edb646',appear,.043,-1.6,1.5)
    blade(g,r*.71,side*.36,side*.16,.49,.051,'#fff7c0',appear)
   }
  }
  arc(g,s,r,.77,.46,.78*appear)
  if(school===0){g.translate(-.28,0);arc(g,s,r*.94,.78,.43,.35*appear,false)}
  if(school===1)blade(g,-.33,0,.02,1.55,.12,c,.78)
  if(school===2){puff(g,-.25,-.35,.51,.68);puff(g,-.25,.35,.53,.64)}
  element(g,s,u,seed,r,.8,7)
 }
 }finally{g.restore()}
}
