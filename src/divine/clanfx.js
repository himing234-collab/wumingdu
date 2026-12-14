// World-space calligraphy. Local origin is the point of the technique.
// The ground plane uses the same lens tilt as the actors.
const {sin,cos,PI,hypot,max,min}=Math,TAU=PI*2
const dark='#101719',paper='#fffdec',gold='#c98831'
const rand=k=>{const n=sin(13.81*k+82)*8728;return n-Math.floor(n)}
const cap=n=>max(0,min(1,n)),ease=n=>1-(1-cap(n))**3
const alpha=u=>1-cap((u-.32)/.68)**1.4
function line(g,c,a,w){g.globalAlpha=cap(a);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function fill(g,c,a){g.globalAlpha=cap(a);g.fillStyle=c;g.fill()}
function ray(g,x,y,t,l,w,c,a,curve=0){
 const X=l*cos(t),Y=l*sin(t),dx=w*sin(t),dy=w*cos(t)
 g.beginPath();g.moveTo(x,y)
 g.quadraticCurveTo(x+.37*X-dx*(1+curve),y+.37*Y+dy*(1+curve),x+X,y+Y)
 g.quadraticCurveTo(x+.31*X+dx*(1-curve),y+.31*Y-dy*(1-curve),x,y)
 fill(g,c,a)
}
function arc(g,x,y,r,h,c,a,w,from=0,to=TAU){
 g.beginPath();g.ellipse(x,y,r,h,0,from,to);line(g,c,a,w)
}
function drop(g,x,y,r,c,a){
 g.beginPath();g.arc(x,y,r,0,TAU);fill(g,c,a)
}
// Split quill: progressively narrower dry fibres at different offsets.
function brush(g,x,y,r,h,c,a,w,q,z){
 for(let i=0;i<6;i++){
  const u=i===0?0:(rand(i+3)-.5)*w*1.64
  const start=i?rand(i)*.28:0,end=i?rand(i+29)*.24:0
  arc(g,x,y,r+u,h+u*(h/r),i===2?paper:c,a*(i?.56:.79),w*(i?.08:.82),q+(z-q)*start,z-(z-q)*end)
 }
}
function runes(g,c,a,n,d,seed){
 for(let i=0;i<n;i++){
  const q=TAU*i/n,l=d*(.78+rand(i*7+seed)*.49)
  ray(g,l*cos(q),l*sin(q),q+1.38,.087+rand(i)*.22,.012+rand(i+13)*.035,i%3?c:dark,a,.37)
 }
}
function bell(g,st,u,a){
 const v=ease(u/.36),r=.62+2.48*ease(u/.65),w=1.14+.22*v
 const c='#97601e'
 brush(g,0,0,r,r*st,c,a,.076,.1,6.24)
 arc(g,0,0,r*.931,r*st*.931,dark,.71*a,.014)
 g.save();g.scale(1,st);runes(g,c,a,18,r,4);g.restore()
 g.save();g.translate(0,-.12-.36*(1-v));g.scale(w,w)
 g.beginPath();g.moveTo(-1,0);g.bezierCurveTo(-.67,-.34,-.92,-1.33,-.43,-1.49)
 g.quadraticCurveTo(0,-1.68,.43,-1.49);g.bezierCurveTo(.92,-1.33,.67,-.34,1,0)
 line(g,c,.89*a,.049);fill(g,'#ffbe49',.08*a)
 arc(g,0,-1.6,.16,.18,c,a,.039,PI,TAU)
 for(let y of [0,-.13,-1.16]){
  let k=y===0?1:y<-.9?.71:.94
  arc(g,0,y,k,k*.311,c,a,.026);arc(g,0,y-.029,k,k*.311,paper,a,.017)
 }
 for(let i=0;i<8;i++){
  const x=(i-3.5)*.251
  ray(g,x,-.14,-PI*.5,.3+rand(i)*.57,.019,i%2?gold:paper,a)
 }
 g.restore()
}
function mirrors(g,st,u,a){
 const c='#22434b',first=1-cap((u-.23)/.28),second=ease((u-.29)/.39)
 g.save();g.scale(1,st);g.rotate(.12+u*4.32)
 const r=1.01+first*2.32+second*1.93
 brush(g,0,0,r,r,c,a,.134,0,3.08)
 brush(g,0,0,r,r,paper,a,.158,PI,6.21)
 arc(g,0,0,r*1.04,r*1.04,dark,.66*a,.021)
 for(let i=0;i<2;i++){
  g.rotate(PI)
  const j=i?dark:paper
  brush(g,.5*r,0,.49*r,.49*r,j,a,.077,PI,6.2)
  drop(g,.5*r,0,.058*r,j,a)
  arc(g,.5*r,0,.101*r,.101*r,i?paper:c,.91*a,.03)
 }
 g.restore()
}
function staff(g,o,u,a){
 const dir=o.angle,v=ease(u/.38),c='#34694c'
 g.translate(0,-.83);g.rotate(dir)
 if(o.beat!==2){
  if(o.beat)g.scale(1,-1)
  const z=-1.53+3.02*v
  brush(g,0,0,2.2,1.09,c,a,.17,-1.6,z)
  brush(g,0,0,2.35,1.14,dark,a,.041,-1.57,z)
  const len=hypot(2.20*cos(z),1.09*sin(z))
  const peak=.3+.7*sin(v*PI)
  g.rotate(Math.atan2(1.09*sin(z),2.20*cos(z)))
  // A jade staff in the trail, separate from the equipped weapon.
  g.globalAlpha=.79*a*peak;g.fillStyle=c;g.fillRect(.14,-.054,len-.14,.108)
  g.fillStyle='#b9c874';g.fillRect(.19,-.03,len-.22,.017)
  for(let i=0;i<5&&.45+i*.438<len;i++){
   g.fillStyle=dark;g.fillRect(.4+i*.438,-.071,.049,.142)
   g.fillStyle='#b6ce8b';g.fillRect(.39+i*.438,-.062,.018,.124)
  }
  return
 }
 const st=o.st??.54
 const len=(1.12+5.22*cap(u/.44))*hypot(cos(o.dir),sin(o.dir)*st)
 const fade=cap((u-.41)/.56),start=.12+fade*len*.87
 const center=x=>sin(x*2.25-u*6.1)*.319-.083*sin(x*3.12-u*3)
 const pitch=x=>Math.atan((center(x+.024)-center(x))/.024)
 // Filaments taper continuously behind the head; all eighteen scales
 // lie on the same centreline, including during perspective foreshortening.
 for(let layer=0;layer<5;layer++){
  const off=[0,-.054,.064,-.11,.138][layer]
  const w=[.146,.091,.045,.016,.012][layer]
  g.beginPath()
  for(let side of [1,-1])for(let j=0;j<=46;j++){
   const t=side===1?j/46:1-j/46,x=start+(len-start)*t
   const taper=.086+.91*t**.66
   g.lineTo(x,center(x)+taper*(off+w*side*(.96+.07*rand(j))))
  }
  fill(g,[dark,c,'#9baf67',gold,paper][layer],a*(layer===0?.9:.86))
 }
 for(let i=0;i<18;i++){
  const t=i/18,x=start+(len-start)*t,y=center(x),theta=pitch(x)
  ray(g,x,y-.095*t,theta-2.29,.103+.215*t,.032+t*.067,i%2?gold:c,a,.48)
  ray(g,x,y+.076*t,theta-2.17,.072+.139*t,.016+t*.035,i%2?paper:'#88aa72',a)
 }
 g.translate(len,center(len));g.rotate(pitch(len)*.43)
 for(let side of [-1,1]){
  g.save();g.scale(1,side)
  ray(g,.13,-.071,-2.62,.81,.194,c,a,1.06)
  ray(g,.023,-.103,-2.29,.55,.074,gold,a,-.45)
  ray(g,-.09,-.16,-1.68,.14,.048,gold,a)
  ray(g,.33,-.045,-2.87,.89,.116,dark,a)
  g.restore()
 }
 g.beginPath();g.moveTo(-.31,-.092);g.lineTo(-.15,-.222);g.lineTo(.19,-.111)
 g.lineTo(.45,-.118);g.lineTo(.49,.049);g.lineTo(.23,.093);g.lineTo(.4,.157)
 g.lineTo(.092,.177);g.lineTo(-.168,.12);g.closePath();fill(g,'#113f31',a);line(g,gold,a,.021)
 ray(g,-.34,-.177,.29,.618,.065,gold,a)
 drop(g,.043,-.046,.05,paper,a);drop(g,.061,-.047,.025,dark,a)
 ray(g,.37,-.081,-.31,.53,.025,gold,a,3.38)
 ray(g,.32,.035,2.59,.614,.036,paper,a,-3.28)
 ray(g,.26,.057,2.55,.756,.038,c,a,-4.04)
}

function blossom(g,x,y,t,d,c,a){
 g.save();g.translate(x,y);g.rotate(t)
 for(let i=0;i<5;i++){
  g.rotate(TAU/5)
  g.beginPath();g.ellipse(d*.49,0,d*.51,d*.31,0,0,TAU)
  fill(g,paper,a);line(g,c,a,.011)
 }
 drop(g,0,0,d*.13,gold,a)
 g.restore()
}
function plum(g,st,u,a){
 const r=.43+2.43*ease(u/.73),c='#437b91'
 brush(g,0,0,r,r*st,c,.8*a,.047,-1.81,4.2)
 for(let i=0;i<13;i++){
  const t=i*TAU/13+u*.48,h=.7*rand(i+27)*u
  blossom(g,r*cos(t),r*st*sin(t)-h,t,.14+.16*rand(i+3),c,a)
  ray(g,r*cos(t),r*st*sin(t)-h,-1.64,.32+rand(i)*.57,.024,c,.46*a)
 }
}
function ripple(g,st,u,a){
 const r=.21+.74*ease(u),c='#13756d'
 brush(g,0,0,r,r*st,c,.91*a,.057,.35+2*u,5.83+2*u)
 arc(g,0,0,r*.68,r*.68*st,paper,a,.041)
 for(let i=0;i<7;i++){
  const t=i*TAU/7+u
  ray(g,r*cos(t),r*st*sin(t),t-1,.15+rand(i)*.24,.04,i%3?c:paper,a,1.11)
 }
}
function snow(g,o,u,a){
 const c='#397693'
 if(o.beat===0){
  g.translate(0,-.56);g.rotate(o.angle)
  let l=o.len*hypot(cos(o.dir),sin(o.dir)*(o.st??.54))
  for(let i=0;i<13;i++){
   const y=(rand(i+4)-.55)*.78
   ray(g,0,y,.01,l*(.58+rand(i)*.46),i%3?.025:.092,i%2?c:paper,a,y)
  }
 }else{
  g.translate(0,-.87)
  const v=ease(u/.41)
  for(let i=0;i<6;i++){
   g.rotate(TAU/6)
   ray(g,0,0,0,1.5*v,.132,c,a)
   ray(g,0,0,0,1.31*v,.072,paper,a)
   for(let j of [-1,1])ray(g,.71*v,0,j*.77,.45*v,.058,c,a)
  }
 }
}
function rays(g,o,u,a){
 const r=o.len*hypot(cos(o.dir),sin(o.dir)*(o.st??.54)),beat=o.beat
 const c=['#624696','#864c8c','#944578','#493373','#5e56bc','#69178e'][beat]
 g.translate(0,-.91);g.rotate(o.angle)
 const y=(beat-2.5)*.21
 ray(g,.12,y,Math.atan2(-y,r-.12),r+.54,.094,c,a,.41*sin(beat))
 ray(g,.12,y,Math.atan2(-y,r-.12),r+.39,.034,paper,a)
 for(let i=0;i<4;i++)ray(g,r,0,i*PI*.5,.35*(1-u),.047,c,a)
}
function fireflies(g,o,u,a){
 const r=(.28+ease(u)*.64)*(o.beat?.74:1),c='#4d6822'
 g.translate(0,-.65)
 for(let i=0;i<9;i++){
  const t=i*TAU/9+u*2.45,x=cos(t)*r,y=sin(t)*r*.67-u*.48
  drop(g,x,y,.122,c,.24*a);drop(g,x,y,.053,c,a)
  drop(g,x+.014,y,.027,'#e5ff88',a)
  ray(g,x,y,t-1.67,.28,.026,c,.77*a,.85)
 }
}
function flames(g,o,u,a){
 const st=o.st??.54,r=3.87*ease(u/.48),c=o.enraged?'#9f2212':'#c0451b'
 g.save();g.scale(1,st);g.rotate(o.dir)
 brush(g,0,0,r+.023,r+.023,c,a,.188,-1,1)
 g.restore()
 for(let i=0;i<21;i++){
  const t=o.dir-1+2*i/20,x=r*cos(t),y=r*st*sin(t)
  const h=(.42+rand(i+7)*.96)*(o.enraged?1.24:1)
  ray(g,x,y,-1.37,h,.197,c,a,.98)
  ray(g,x,y,-1.27,h*.72,.115,'#ffba4b',a,.77)
  ray(g,x,y,-1.37,h*.51,.065,paper,a,.87)
 }
}
export function clanFX(g,o){
 const u=cap(o.u),a=alpha(u),st=o.st??.54
 if(u>=1)return
 g.save()
 try{
  switch(o.clan){
   case 0:bell(g,st,u,a);break
   case 1:mirrors(g,st,u,a);break
   case 2:staff(g,o,u,a);break
   case 3:plum(g,st,u,a);break
   case 4:ripple(g,st,u,a);break
   case 5:snow(g,o,u,a);break
   case 6:rays(g,o,u,a);break
   case 7:fireflies(g,o,u,a);break
   case 8:flames(g,o,u,a);break
  }
 }finally{g.restore()}
}


