// Tapered strokes in projected space. A nib has its own width at every knot.
export const black='#0b0c0f', coal='#191b20', ash='#37383c', silver='#b8b7ac', paper='#fffbee'
export const A=([x,y],a,b)=>[x+a,y+b], L=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f)
export function ink(g){
 function fill(c,ps){
  g.beginPath();for(const p of ps)g.lineTo(p[0],p[1]);g.closePath();g.fillStyle=c;g.fill()
 }
 function dot(c,p,w,h=w,t=0){
  g.beginPath();g.ellipse(p[0],p[1],w,h,t,0,Math.PI*2);g.fillStyle=c;g.fill()
 }
 function line(c,w,...points){
  g.beginPath();for(let [x,y] of points)g.lineTo(x,y)
  g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function path(c,d){g.fillStyle=c;g.fill(new Path2D(d))}
 function cut(c,a,b,w,v=0,bow=0){
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)||1
  let x=-dy/length,y=dx/length
  const m=(a[0]+b[0])/2,n=(a[1]+b[1])/2
  g.beginPath()
  g.moveTo(a[0]+x*w,a[1]+y*w)
  let h=bow*2+.64*(w+v)
  g.quadraticCurveTo(m+x*h,n+y*h,b[0]+x*v,b[1]+y*v)
  g.lineTo(b[0]-x*v,b[1]-y*v)
  h=bow*2-.58*(w+v)
  g.quadraticCurveTo(m+x*h,n+y*h,a[0]-x*w,a[1]-y*w)
  g.closePath();g.fillStyle=c;g.fill()
 }
 function ribbon(c,knots,rough=0){
  let top=[],bottom=[],n=knots.length
  for(let i=0;i<n;i++){
   const a=knots[Math.max(0,i-1)],b=knots[Math.min(n-1,i+1)],p=knots[i]
   const dx=b[0]-a[0],dy=b[1]-a[1],k=p[2]/Math.max(.0001,Math.hypot(dx,dy))
   top.push(A(p,-dy*k,dx*k));bottom.push(A(p,dy*k,-dx*k))
  }
  if(rough){fill(c,top.concat(bottom.reverse()));return}
  g.beginPath()
  for(let side of [top,bottom.reverse()]){
   g.lineTo(...side[0])
   for(let i=1;i<n-1;i++){let p=side[i],q=side[i+1];g.quadraticCurveTo(...p,(p[0]+q[0])/2,(p[1]+q[1])/2)}
   g.lineTo(...side[n-1])
  }
  g.closePath();g.fillStyle=c;g.fill()
 }
 return {fill,dot,line,path,cut,ribbon}
}
