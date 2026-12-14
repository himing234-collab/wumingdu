// World-path brush strokes. Only position samples are retained.
export function inkWake(g,x,y,scale,path,tilt,time,strength){
 if(path.length<3||strength<.01)return
 const {sin,cos,PI}=Math
 const ct=cos(tilt),st=sin(tilt)
 g.save();g.translate(x,y);g.scale(scale,scale)
 const samples=path.map(([a,b],i)=>{
   const [u,v]=path[Math.min(path.length-1,i+1)],len=Math.hypot(u-a,v-b)||1
   const t=i/(path.length-1)
   return {a,b:b*st,t,nx:-(v-b)/len,ny:(u-a)/len}
 })
 samples.at(-1).nx=samples.at(-2).nx;samples.at(-1).ny=samples.at(-2).ny
 function pos(i,layer,d){
  const {a,b,t,nx,ny}=samples[i]
  const rise=layer===0?.69:.32
  const curl=.065*sin(8.6*t-9*time+layer*2)*t
  return [a+nx*d,b-ct*(rise-.15*t+curl)+d*(ny*st+ct)]
 }
 function stroke(layer,offset,w,opacity,seed,light=false){
  const far=Math.min(samples.length-1,Math.ceil((samples.length-1)*(.79+.2*sin(seed*5.3))))
  g.fillStyle=light?'#fffef5':'#12191b'
  const band=[]
  for(let i=0;i<=far;i++){
   let t=i/far,spread=.2+.8*sin(PI*t**.82)
   let mid=offset*(.6+.9*t)+.012*sin(seed+t*15-time*7)*t
   let thick=w*spread*(1-.98*t)*(1+.16*sin(seed+i*2.6))
   band.push([pos(i,layer,mid-thick),pos(i,layer,mid+thick)])
  }
  g.globalAlpha=strength*opacity*.76
  g.beginPath()
  for(let i=0;i<=far;i++)g.lineTo(...band[i][0])
  for(let i=far;i>=0;i--)g.lineTo(...band[i][1])
  g.fill()
 }
 for(let l=0;l<2;l++){
  stroke(l,0,l?.12:.174,.215,5)
  for(let n=0;n<17;n++)stroke(l,.126*sin(n*21.7+l),.005+.02*cos(n)**2,.19,n+1)
  for(let n=0;n<6;n++)stroke(l,.079*sin(n*7.5),.006+.009*cos(n)**2,.86,n+2,true)
 }
 for(let i=0;i<29;i++){
  let t=(i*.618+time*.86)%1
  let p=pos(Math.floor(t*(samples.length-1)),i%2,.205*sin(i*77.4))
  g.globalAlpha=.43*strength*sin(PI*t)*(1-t)
  g.fillStyle=i%5?'#182124':'#fff'
  g.beginPath();g.ellipse(...p,.008+.021*sin(i)**2,.006+.006*cos(i)**2,0,0,7);g.fill()
 }
 g.restore()
}
