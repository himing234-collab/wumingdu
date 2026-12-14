// Xuanyuan: layered dry ink, bright repoussé ridges and a long dragon.
// Everything is a function of event time; paused frames and scrubbing agree.
const {sin,cos,min,max,abs,PI,atan2,hypot}=Math, TAU=2*PI
const soot='#17120f',ox='#793011',ochre='#bf6013',gold='#ed9b15',sun='#ffda66',light='#fffddd'
const unit=t=>max(0,min(1,t)),out=t=>1-(1-unit(t))**3
const span=(a,b,t)=>unit((t-a)/(b-a))
const rand=k=>{let n=43751.24*sin(k*186.451+61.11);return n-Math.floor(n)}
function fill(g,color,alpha){
 g.fillStyle=color;g.globalAlpha=unit(alpha);g.fill()
}
function line(g,color,alpha,width){
 g.lineWidth=width;g.strokeStyle=color;g.globalAlpha=unit(alpha);g.stroke()
}
import {wash} from './plates.js'
const goldHalo=wash([[0,'#fffddb'],[.16,'#ffe681b0'],[.52,'#ffab1b54'],[1,'#ff8c0a00']],'radial')
const ridges=[0,1].map(j=>wash([[0,j?'#0d0e0f':'#772908'],[.55,j?'#1b100beb':'#c27e39aa'],[1,'#91733800']]))
function halo(g,x,y,r,a){
 g.globalAlpha=unit(a);g.drawImage(goldHalo,x-r,y-r,2*r,2*r)
}
function ray(g,x,y,t,r,w,c,a){
 let u=cos(t),v=sin(t)
 g.beginPath();g.moveTo(x,y)
 g.lineTo(x+r*.18*u-w*v,y+r*.18*v+w*u)
 g.lineTo(x+r*u,y+r*v)
 g.lineTo(x+r*.2*u+w*v,y+r*.2*v-w*u)
 g.closePath();fill(g,c,a)
}
function rim(g,r,h,c,a,w,lo=0,hi=TAU){
 g.beginPath();g.ellipse(0,0,r,h,0,lo,hi);line(g,c,a,w)
}
function scatter(g,u,seed,n,r,a){
 // Thin flakes present their dark edge briefly as they turn.
 for(let i=0;i<n;i++){
  let k=seed+13*i,t=rand(k)*TAU,d=(.11+out(u*1.32)*.89)*r*(.2+.87*rand(k+4))
  let x=d*cos(t),y=d*sin(t)*.74+u*(u-.42)*.81
  let f=rand(k+29),s=.016+f*.045,b=s*cos(t+u*(9+7*f))
  if(i%3===0)ray(g,x,y,t,s*(2+(1-u)**3*13),s*.29,rand(k+7)>.5?light:ochre,a)
  else{
   g.beginPath();g.moveTo(x-s,y);g.lineTo(x-.13*s,y-b*1.35)
   g.lineTo(x+s*.67,y-.3*b);g.lineTo(x+.23*s,y+b)
   fill(g,i%4===1?soot:b>0?gold:ox,a)
   if(b>0&&i%4!==1)line(g,sun,a,.008)
  }
 }
}

// Hand-drawn profile. Cache the detailed mane once at subpixel resolution.
let mask
function head(){
 if(mask)return mask
 mask=document.createElement('canvas');mask.width=492;mask.height=392
 const g=mask.getContext('2d',{willReadFrequently:true})
 g.translate(278,204);g.scale(210,210)
 g.lineJoin='round'
 function brush(d,c,k=null,w=.012){
  const p=new Path2D(d)
  if(c){g.fillStyle=c;g.fill(p)}
  if(k){g.strokeStyle=k;g.lineWidth=w;g.stroke(p)}
 }
 // Antlers and whiskers spiral back independently of the jaw.
 brush('M.16 -.13Q-.36 -.45 -.97 -.95L-.64 -.56L-.83 -.65Q-.39 -.25 .16 -.13Z',ox,sun)
 brush('M-.14 -.14Q-.78 -.44 -1.15 -.81Q-.73 -.54 -.57 -.55L-.68 -.81Q-.32 -.35 -.02 -.28Z',soot,gold,.032)
 brush('M-.02 -.06Q-.37 -.57 -1.19 -.47Q-.72 -.44 -.57 -.32Q-1 -.35 -1.27 -.19Q-.66 -.15 -.5 -.02Q-.91 .13 -1.24 .5Q-.59 .25 -.33 .29Q-.44 .49 -.65 .66Q-.04 .56 .15 .13Z',soot,ochre,.021)
 brush('M-.16 -.12Q-.47 -.39 -.94 -.39Q-.45 -.34 -.4 -.19Q-.8 -.24 -1.1 -.1Q-.57 -.12 -.41 .03Q-.94 .27 -1.12 .43Q-.41 .09 -.32 .2Q-.43 .35 -.5 .53L.06 .13Z',gold)
 brush('M-.52 .16L-.3 -.04L-.67 -.11L-.37 -.18L-.57 -.36L-.04 -.19Q.26 -.28 .39 -.092L.64 -.07Q.69 -.16 .79 -.09L.88 .05L.78 .14L.31 .09L.17 .15Q.43 .3 .76 .25L.62 .39L.26 .37L.36 .5L.14 .43Q-.16 .62 -.36 .73Q-.17 .46 -.25 .29L-.52 .3L-.32 .12Z',soot,gold,.022)
 brush('M-.36 -.18L-.13 -.13L-.28 -.25L.15 -.17L.01 -.29L.28 -.2L.39 -.12Q.55 -.07 .64 -.11L.71 -.18L.79 -.09L.88 .05L.59 .01L.69 -.037L.33 -.044L.3 .035L.13 -.018L.23 -.071Q-.19 -.05 -.36 -.18Z',gold,sun,.014)
 brush('M-.05 -.074Q.04 .036 .16 .017Q.11 -.053 -.05 -.074Z',light,sun)
 brush('M-.3 .04L-.16 .13L.18 .072L.07 .21L.24 .34L-.01 .28L-.29 .6L-.16 .3L-.23 .23L-.34 .27L-.22 .14Z',ochre,sun)
 brush('M.27 .109L.7 .15L.18 .162Q.45 .32 .71 .25L.49 .35Q.28 .3 .12 .153Z',ox)
 brush('M.71 .1L.64 .214L.63 .119L.57 .166L.56 .113L.47 .165L.48 .101ZM.68 .26L.68 .177L.61 .257Z',light)
 brush('M.68 .052C.37 .064 .19 .63 -.32 .51Q-.94 .34 -1.22 .77M.65 .029C.14 -.06 .27 -.68 -.42 -.59Q-.86 -.49 -.98 -.95',null,light,.018)
 brush('M.16 .39Q-.09 .74 -.74 .72Q-.16 .8 .24 .45ZM.52 .34Q.39 .56 .01 .69L.41 .42Z',gold)
 return mask
}

// A ribbon follows its own normal, so the gold rim tapers instead of
// ending at a rectangular clip plane. Fibres use stable sample noise.
function ribbon(g,points,off,w,c,a,id=0,start=0,end=points.length){
 if(end<=start+1)return
 g.beginPath()
 for(let side=1;side>=-1;side-=2){
  for(let j=start;j<end;j++){
   const i=side===1?j:end+start-1-j
   const p=points[i], r=p.r*(off+side*w+(id?(rand(i+id*51)-.5)*.105:0))
   g.lineTo(p.x+p.dx*r,p.y+p.dy*r)
  }
 }
 g.closePath();fill(g,c,a)
}
function stroke(g,path,w,a,dragon,seed,thin=false){
 let pts=[],n=dragon?49:33
 for(let i=0;i<n;i++){
  const f=i/(n-1),[x,y]=path(f)
  pts.push({x,y,r:w*(dragon?(.022+.98*sin(1.96*f)**.81):sin(f*PI)**.65)})
 }
 for(let i=0;i<n;i++){
  let l=pts[max(0,i-1)],r=pts[min(n-1,i+1)],x=r.x-l.x,y=r.y-l.y,d=hypot(x,y)||1
  pts[i].dx=-y/d;pts[i].dy=x/d
 }
 if(!thin){
  ribbon(g,pts,.13,1.72,soot,.124*a,2,4,n-2)
  ribbon(g,pts,.55,1.67,ochre,.106*a,6,7,n-4)
  for(let i=0;i<22;i++){
   let k=47*i+seed,p=pts[Math.floor(n*(.03+rand(k)*.89))]
   const d=(i%2?-1:1)*p.r*(1.31+rand(k+3)*1.41)
   let x=p.x+d*p.dx,y=p.y+d*p.dy
   ray(g,x,y,atan2(-p.dx,p.dy)+.15*rand(k),.036+rand(k+2)*.28,.007+.022*rand(k+7),i%3?ochre:soot,a*.76)
  }
 }
 ribbon(g,pts,0,1.22,ochre,.25*a,7)
 ribbon(g,pts,0,.96,soot,.92*a,9)
 ribbon(g,pts,-.61,.43,ox,.98*a,11)
 ribbon(g,pts,-.38,.32,ochre,.95*a,12)
 ribbon(g,pts,-.59,.19,gold,a,15)
 ribbon(g,pts,-.65,.124,light,a)
 ribbon(g,pts,.74,.113,gold,.87*a)
 for(let i=0;i<(thin?6:23);i++){
  let k=seed+i*17
  ribbon(g,pts,-1.43+rand(k)*2.96,.008+.048*rand(k+10),[soot,light,gold,ox][i%4],a*(.38+.52*rand(k+5)),k,Math.floor(rand(k+2)*n*.38),Math.floor(n*(1-.27*rand(k+1))))
 }
 let h=pts[n-1]
 if(dragon){
  for(let i=10;i<n-4;i+=2){
   const p=pts[i],f=pts[i-2]
   g.beginPath()
   g.moveTo(p.x-p.dx*p.r*.4,p.y-p.dy*p.r*.4)
   g.quadraticCurveTo(f.x,f.y,p.x+p.dx*p.r*.74,p.y+p.dy*p.r*.74)
   line(g,sun,.87*a,.009)
   if(i%4===2){
    ray(g,p.x-p.dx*p.r*.84,p.y-p.dy*p.r*.84,atan2(-p.dy,-p.dx)-.71,p.r*1.34,p.r*.18,ox,a)
   }
  }
  g.save();g.translate(h.x,h.y);g.rotate(atan2(-h.dx,h.dy))
  const s=w*3.67
  g.globalAlpha=a;g.drawImage(head(),-1.324*s,-.971*s,2.343*s,1.867*s);g.restore()
 }
 return h
}

function slash(g,o,u){
 const m=o.move,echo=o.school===2&&o.power===.56,f=1-span(.35,1,u)
 const a=f*(echo?.47:1),seed=o.seed
 g.translate(0,-.88);g.rotate(o.angle||0)
 if(cos(o.angle)<0)g.scale(1,-1)
 if(o.school===0)g.scale(.94,.8)
 if(echo)g.scale(.77,.73)
 const r=out(u/.42),t=out(u/.68)
 if(m===2){
  g.translate(.33,.17)
  // The third cut leaves a fast, straight comet between split clouds.
  const d=.58+2.72*r,z=span(.46,1,u)
  for(let i=-1;i<=1;i++){
   const path=v=>{
    let x=z+(1-z)*v
    return [.32+(d-.32)*x,i*(.35-.26*x)+.081*i*sin(4.7*x+u)-.07*x]
   }
   stroke(g,path,i?.052:.168,i?.79*a:a,false,seed+i,true)
  }
  ray(g,.5,0,-.046,d+.25,.025,light,a);halo(g,d-.24,-.08,.58,a)
 }else if(m===4&&!echo){
  // The beast rises behind the shoulder and breaks down on the target.
  let end=out(u/.56),tail=.89*span(.3,1,u)
  const p=v=>{
   let q=tail+(end-tail)*v,t=-3.2+3.82*q
   return [2.61*cos(t),1.49*sin(t)+.2*sin(8.2*q+.12)-.14]
  }
  g.save();g.translate(-.11,.13);g.scale(.91,.89)
  stroke(g,p,.083,.76*a,false,seed,true);g.restore()
  stroke(g,p,.206,a,true,seed)
  if(u>.19)scatter(g,span(.19,1,u),seed,19,2.83,a)
 }else if(m===3&&!echo){
  g.rotate(-.11)
  let end=out(u/.52),tail=.89*span(.39,1,u)
  const p=v=>{
   let t=-4.76+5.98*(tail+(end-tail)*v)
   return [2.43*cos(t),1.17*sin(t)-.12*cos(3*t+.2)]
  }
  g.save();g.scale(1.12,1.12);stroke(g,p,.044,.74*a,false,seed,true);g.restore()
  stroke(g,p,.142,a,true,seed)
 }else{
  let rise=m===1||m===5&&seed%2, q=rise?1:-1
  g.rotate(m===1?.32:m===0?-.09:m===5?-.24:.15)
  let reach=(m===0?2.07:m===1?2.21:2.46)*(.63+.37*t)
  let end=out(u/(m===5?.28:.425)),tail=.88*span(.34,1,u)
  const h=m===0?.49:m===1?.75:.54
  const path=v=>{
   let t=q*(1.86-3.22*(tail+(end-tail)*v))
   return [reach*cos(t),reach*h*sin(t)]
  }
  if(m!==0&&!echo){
   g.save();g.scale(1.12,1.14);stroke(g,path,.036,a*.95,false,seed,true);g.restore()
  }
  let p=stroke(g,path,m===0?.106:m===1?.14:.17,a,false,seed,echo)
  halo(g,p.x,p.y,.38,a*.84)
 }
 for(let j=0;j<(m<2?10:18);j++){
  let k=j*5+seed,y=(rand(k)-.5)*(m===2?.76:2.24),x=r*(.8+1.8*rand(k+1))
  ray(g,x,y*(.68+.4*t),.8*signAngle(y),.044+.22*rand(k+6),.007+.014*rand(k+3),j%2?ochre:gold,a*.82)
 }
}
function signAngle(y){return y<0?-1:1}
function hit(g,o,u){
 g.translate(0,-.87);g.rotate(o.angle||0)
 let p=unit(o.power),s=.62+p*.54,seed=o.seed
 g.scale(s,s)
 let a=1-u,v=out(u/.45),flash=(1-span(.04,.41,u))**2
 const angle=[-.22,-.81,-.08,.28,1.11,.46,0,.22,.93][o.move]??0
 if(flash>.004){
  halo(g,0,0,.72,flash)
  for(let i=0;i<8;i++){
   let t=angle+i*PI*.25+(i%2?.22:0),l=(i%4===0?1.33:i%2?.32:.69)*(.7+.47*v)
   ray(g,0,0,t,l,.071,soot,flash)
   ray(g,0,0,t,l*1.18,.039,gold,flash)
   ray(g,0,0,t,l*.98,.022,light,flash)
  }
  g.beginPath()
  for(let i=0;i<20;i++){
   let r=(i%2?.082:.21+.17*rand(i+seed))*flash
   g.lineTo(r*cos(i*PI/10),r*sin(i*PI/10))
  }
  fill(g,light,flash)
 }
 if(o.heavy)rim(g,.23+.57*v,.16+.5*v,gold,.86*(1-v),.024)
 scatter(g,u,seed,o.heavy?28:14,.71+.84*p,a)
}
function mountains(g,k,a,seed){
 // Stacked peaks drawn out from both ends of the seal.
 for(let j=0;j<2;j++){
  const n=100
  g.beginPath();g.moveTo(.65,0)
  for(let i=0;i<=n;i++){
   let f=i/n,x=.65+f*3.09,y=.51*sin(PI*f)**.54
   y*=1.35+.36*sin(13*f+j)+.62*sin(25*f+3*j)+rand(i+seed+j)*.42
   g.lineTo(x,-k*y*(j?.68:1))
  }
  g.lineTo(3.77,0);g.save();g.clip()
  g.globalAlpha=unit(a*(j?.93:.51));g.drawImage(ridges[j],.64,-1.31,3.16,1.31)
  g.restore();line(g,j?ochre:gold,a*.64,.01)
 }
 for(let i=0;i<13;i++){
  let d=.77+rand(seed+7*i)*2.64
  ray(g,d,0,-1.56,k*(.12+.67*rand(i+186)),.013,sun,a)
 }
}
function seal(g,u,a,school){
 // Mountain seal and stepped thunder-key border, seen in perspective.
 const pulse=out((u-.32)/.46),r=1.53+1.12*(1-out(u/.32))+2.1*pulse
 g.save();g.scale(1,.39);g.rotate(.19*u)
 rim(g,r,r,soot,a*.92,.051)
 rim(g,r*.992,r*.992,gold,a,.048)
 rim(g,r*.91,r*.91,ochre,a,.021)
 for(let i=0;i<24;i++){
  g.rotate(PI/12)
  const b=r*.024,x=r*.95
  g.beginPath();g.moveTo(x+b,-b*3.8);g.lineTo(x+b,b*3.5)
  g.lineTo(x-b,b*3.5);g.lineTo(x-b,-b*2.1)
  g.lineTo(x,-b*2.1);g.lineTo(x,b*1.3);line(g,i%3?ochre:soot,.9*a,.016)
  if(i%3===0)ray(g,r,0,0,.18+.18*pulse,.058,gold,a)
 }
 g.restore()
 g.save();g.translate(0,.63);g.rotate(-.048)
 let s=.29+.09*pulse;g.scale(s,s*.74)
 g.beginPath();g.rect(-1,-1,2,2);fill(g,'#932717',a*.85);line(g,sun,a,.07)
 for(let i=0;i<31;i++){
  ray(g,rand(i)*2-1,rand(i+15)*2-1,1.5,.08,.027,sun,a*.72)
 }
 g.beginPath();g.rect(-.84,-.84,1.68,1.68)
 g.moveTo(-.52,-.31);g.lineTo(-.52,.51);g.lineTo(.52,.51);g.lineTo(.52,-.31)
 g.moveTo(0,.51);g.lineTo(0,-.59);line(g,light,a,.116)
 g.restore()
}
function special(g,o,u){
 const a=1-span(.61,1,u),pass=span(.32,1,u),thump=out(pass/.39),seed=o.seed
 seal(g,u,a,o.school)
 if(u>=.32){
  for(let side of [-1,1]){
   g.save();g.scale(side,1)
   halo(g,2.77,-.67,.91,a*thump)
   mountains(g,thump,a,seed+(side+1)*11)
   g.restore()
  }
  for(let i=0;i<2;i++){
   let r=.17+3.48*out(pass/(i?.64:.41))
   rim(g,r,r*.43,i?gold:soot,a*(1-.87*pass),i?.033:.014)
  }
  if(thump<1){
   halo(g,0,.08,1.43,1-thump)
   for(let k=0;k<22;k++)ray(g,0,.08,k*TAU/22,1.14+rand(k+seed)*1.4,.031,k%2?light:gold,1-thump)
  }
  scatter(g,pass,seed,38,3.45,a)
 }
 for(let side of [-1,1]){
  g.save();g.scale(side,1)
  const gather=1-out(u/.32),d=1.32+.38*gather+1.61*thump
  const path=v=>{
   let t=1.87-(2.75+1.16*pass)*v
   let x=d*(.47+.66*cos(t))+.16*sin(t*5+8*u)
   let y=-.66+1.15*sin(t)+.16*sin(t*3+7*u)-.46*pass
   return [x,y]
  }
  stroke(g,path,.153+.029*thump,a,true,seed)
  g.restore()
 }
}
export function imperial(g,o){
 const u=unit(o.u??0)
 if(u>=1)return
 g.save()
 try{
  if(o.type==='special')special(g,o,u)
  else if(o.type==='hit')hit(g,o,u)
  else if(o.type==='swing')slash(g,o,u)
 }finally{g.restore()}
}
