// 墨守. One stroke, a split nib and a deliberately unpainted centre.
const {sin,cos,PI,pow,min,max}=Math, tau=PI*2
const ink='#0b0d0f',wash='#343a3c',white='#fffef6'
const limit=x=>min(1,max(0,x)),phase=(a,b,x)=>limit((x-a)/(b-a))
const random=x=>{const n=sin(34.87*x+7.916)*3555;return n-Math.floor(n)}
function dot(g,x,y,r,j,a){
 g.beginPath()
 for(let i=0;i<8;i++){
  const l=r*(.66+random(i+31*j)*.63)
  g.lineTo(x+l*cos(i*PI*.25),y+l*sin(i*PI*.25))
 }
 g.fillStyle=ink;g.globalAlpha=a;g.fill()
}
// Sample once at each station. All filaments share the same centre line.
function draw(g,trace,u,w,a,seed,still=false){
 const lo=still?0:phase(.46,.99,u)**1.65*.94
 const hi=still?1:1-(1-limit(u/.40))**2.17
 if(hi<=lo||a<.01)return
 const n=39,points=[]
 for(let i=0;i<=n;i++){
  const q=i/n,t=lo+(hi-lo)*q,b=trace(t),l=trace(t+.003)
  let dx=l[0]-b[0],dy=l[1]-b[1]
  let radius=w*(.42+.68*hi)*(sin(q*PI)**.61)*(.42+.83*q)*(1+.072*sin(20*t+seed))
  let length=Math.hypot(dx,dy)||1
  points.push([b[0],b[1],dy*radius/length,-dx*radius/length])
 }
 for(let k=0;k<22;k++){
  const r=random(k*7+seed),s=random(k*41+seed)
  const mid=k===0?0:k===1?-.045:k===2?.1:(r-.5)*2.28
  const width=k===0?1:k===1?.75:k===2?.38:k<9?.04+s*.134:.008+.03*s
  const low=k<3?0:Math.floor(11*s),high=k<3?n:n-Math.floor(11*random(k*9+seed))
  g.beginPath()
  for(let sign of [1,-1]){
   for(let i=low;i<=high;i++){
    const j=sign===1?i:high+low-i
    const p=points[j],o=mid+width*sign*(.81+.21*sin(j*3.5+k))+.053*sin(k+j*.39)
    g.lineTo(p[0]+p[2]*o,p[1]+p[3]*o)
   }
  }
  g.globalAlpha=a*(k===0?.21:k===1?.78:k===2?.81:.35+s*.61)
  g.fillStyle=k===0?wash:k===10||k===17?white:ink;g.fill()
 }
 for(let i=0;i<10;i++){
  const k=i*41+seed,r=random(k+14),p=points[Math.floor(r*n)]
  const d=(i%2?1:-1)*(1.14+1.9*random(k+44))
  dot(g,p[0]+p[2]*d,p[1]+p[3]*d+.16*u*u,w*(.026+.121*random(k)),k,.85*a)
 }
}
function burst(g,o,u){
 const power=.38+.6*o.power,reach=1-(1-u)**3,a=(1-u)**1.8
 g.translate(0,-.89);g.rotate(o.angle)
 for(let i=0;i<14;i++){
  const k=i*14+o.seed,r=random(k+7),az=(random(k+8)-.5)*4.5
  const t=(.21+reach)*(.35+r*.99)*power
  dot(g,t*cos(az),t*sin(az)*.76+u*u*.36,(.019+.058*random(k+12))*power*(1-.5*u),k,a)
 }
 if(u<.34){
  g.rotate(-.87)
  for(let i=0;i<4;i++){
   g.rotate(PI*.5)
   g.globalAlpha=(1-u/.34)**1.38;g.fillStyle=i%2?ink:white
   g.beginPath();g.moveTo(-.03,-.047);g.lineTo((i%2?.36:.85)*power*(1+reach),0);g.lineTo(0,.054);g.fill()
  }
 }
}
export function inkguard(g,o){
 const {type,move:m,u,seed,school}=o
 g.save()
 try{
  if(type==='hit')return burst(g,o,u)
  if(type==='ward'||type==='special'){
   const held=type==='ward',r=held?.82:1.1+1.54*(1-(1-u)**3)
   const opacity=held?.54*min(1,o.power*3):.93*(1-phase(.28,1,u))
   g.scale(1,.48)
   g.rotate(held?o.time*.86:-.8)
   draw(g,t=>[r*cos(5.77*t),r*sin(5.77*t)],u,held?.061:.258,opacity,seed,held)
   return
  }
  g.translate(0,-.81);g.rotate(o.angle)
  const force=m===5?.68:(m+1)/5, fade=(1-phase(.32,1,u))**1.42
  const radius=(1.68+.66*force)*(.86+.16*phase(0,.24,u))
  const width=(.113+.146*force)*(school===1?1:.83)
  let path
  if(m===2){
   path=t=>[.25+t*2.49,.18-.31*t-.045*sin(PI*t)]
  }else if(m===3){
   path=t=>[radius*cos(2.37-4.81*t),.47*radius*sin(2.37-4.81*t)]
  }else{
   const start=[-1.49,1.63,0,0,-1.86,-1.35,-1.38,1.44,-1.48][m],sweep=[2.93,-2.73,0,0,3.37,2.82,2.86,-2.91,3.05][m]
   g.rotate([-.17,.61,0,0,.24,-.25,0,0,0][m])
   path=t=>{let r=radius*(.73+.3*sin(t*2.16));return [r*cos(start+sweep*t),r*(m===4?.87:.64)*sin(start+sweep*t)]}
  }
  draw(g,path,u,width,fade,seed)
 }finally{g.restore()}
}
