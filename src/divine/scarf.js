// One folded cloth. The length is conserved as the pitch and yaw change.
export function scarf(g,c,head,angle,tilt,time,lift,lag,lineage=0){
 const {sin,cos,PI}=Math,ct=cos(tilt),st=sin(tilt),N=60
 const x0=c[0]*.6+head[0]*.4,y0=c[1]*.6+head[1]*.4
 let x=x0,y=y0,points=[]
 const speed=lift,phase=time*8.8,length=[1.57,1.11,1.42][lineage]
 for(let i=0;i<=N;i++){
  let u=i/N,q=phase-8.6*u,turn=angle-.47*(1-speed)*cos(angle)-lag*(1-cos(PI*u))*.59
  let yaw=turn+.16*sin(q*.52)+.16*sin(q)*u+.075*(1-speed)
  let pitch=(1-speed)*(.12+.98*u)-speed*(.055+.42*Math.exp(-u*6))+
    (.22+.46*u)*sin(q)*(.42+.73*speed)+.12*sin(3.1*time-6*u)
  let dx=-cos(yaw)*cos(pitch),dy=ct*sin(pitch)-st*sin(yaw)*cos(pitch)
  const twist=.53+.47*Math.abs(cos(1.42*q+.51))
  const width=(.079+.014*sin(q))*(1-.84*u*u)*twist
  const len=Math.max(.32,Math.hypot(dx,dy))
  points.push([x,y,-dy*width/len,dx*width/len])
  x+=dx*length/N;y+=dy*length/N
 }
 function band(start,end,low,high,clr,rough,torn=0){
  g.beginPath()
  function edge(i,f){
   const [a,b,n,m]=points[i],u=(i-start)/(end-start)
   const v=f*(1-u*u*(torn?.96:.07))+rough*sin(37*i+f*16)+torn*u*u
   g.lineTo(a+n*v,b+m*v)
  }
  for(let i=start;i<=end;i++)edge(i,low)
  for(let i=end;i>=start;i--)edge(i,high)
  g.closePath();g.fillStyle=clr;g.fill()
 }
 band(0,43,-1,1,'#0c0d0f',.034)
 band(1,39,-.9,-.49,'#282a2c',.06)
 band(12,31,-.76,-.68,'#6b6b68',.045)
 if(lineage===0)band(6,33,-.71,-.56,'#b5b8b9',.082)
 if(lineage===1)band(18,34,.5,.74,'#702020',.022)
 if(lineage===2){
   band(21,51,-.88,-.58,'#111217',.04,-5)
   band(24,48,-.57,-.36,'#666576',.015,-4.7)
 }
 for(let i=0;i<19;i++){
  const w=-1+i*.106
  band(32+i%6,45+(i*11)%16,w,w+.19,i%5?'#0d0e10':'#28292a',.07,w*1.86+.3*sin(i))
 }
 band(17,48,1.09,1.16,'#141519bc',.07,2.9)
}
