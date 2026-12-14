// One cached shanshui wash under the arena. All marks are in paper-space units.
export function ground(W,H){
 const canvas=document.createElement('canvas')
 canvas.width=W;canvas.height=H
 const g=canvas.getContext('2d'),U=Math.min(W,H)/1000,w=W/U,h=H/U
 let seed=95241
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rand=(a,b)=>a+(b-a)*r()
 const {sin,cos,PI,exp,abs,pow,max,min}=Math
 g.scale(U,U)
 const ink='#26302f',coal='#0f1616',fern='#36443e'
 function mark(c,a){g.fillStyle=c;g.globalAlpha=a;g.fill();g.globalAlpha=1}
 function blob(x,y,rx,ry,c,a,t=0){
  g.beginPath();g.ellipse(x,y,rx,ry,t,0,2*PI);mark(c,a)
 }
 // Low-frequency pigment blooms. The wet edge splits into lighter islands.
 function cloud(x,y,rx,ry,fade,c){
  const phase=rand(0,6.28),phase2=rand(0,6.28)
  for(let i=0;i<6;i++){
   g.beginPath()
   for(let j=0;j<=90;j++){
    const t=j*2*PI/90
    let q=.78+.2*cos(3*t+phase)+.108*sin(7*t+phase2)+.075*cos(13*t+phase)+.037*cos(29*t+phase2)+rand(-.032,.032)+i*.06
    g.lineTo(x+rx*cos(t)*q,y+ry*sin(t)*q)
   }
   g.closePath();mark(c,fade*.153)
  }
 }
 function pool(x,y,rx,ry,a,c=ink){
  g.save();g.translate(x,y);g.scale(rx,ry)
  const grad=g.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,c+'ab');grad.addColorStop(.56,c+'43');grad.addColorStop(1,c+'00')
  g.fillStyle=grad;g.globalAlpha=a;g.fillRect(-1,-1,2,2);g.restore()
 }
 // Slightly bowed bamboo brush, one stroke with a split nib.
 function leaf(x,y,angle,length,breadth,c,a,bend=0){
  g.save();g.translate(x,y);g.rotate(angle)
  g.beginPath();g.moveTo(0,0)
  g.quadraticCurveTo(length*.25,-breadth+bend,length*.58,-breadth*.34+bend*.78)
  g.lineTo(length,0)
  g.quadraticCurveTo(length*.74,breadth*.15+bend*.44,length*.39,breadth*.28+bend)
  g.quadraticCurveTo(length*.18,breadth*.37+bend*.55,0,0)
  mark(c,a)
  if(breadth>5){
   g.beginPath();g.moveTo(length*.3,bend*.55);g.lineTo(length*1.05,-.8)
   g.lineTo(length*.52,bend*.7+1.2);mark(c,a*.44)
  }
  g.restore()
 }
 function spray(x,y,t,n,size,opacity,c=coal){
  for(let j=0;j<n;j++)leaf(x+rand(-2,2),y+rand(-3,3),t+rand(-.75,.7),rand(.47,1.32)*size,rand(.07,.185)*size,c,opacity*rand(.48,.99),rand(-.13,.09)*size)
 }
 let base=g.createRadialGradient(w*.5,h*.47,0,w*.5,h*.47,Math.hypot(w,h)*.58)
 base.addColorStop(0,'#faf8ef');base.addColorStop(.47,'#eeece3');base.addColorStop(1,'#c1c2b9')
 g.fillStyle=base;g.fillRect(0,0,w,h)
 for(let i=0;i<54;i++){
  let x=rand(0,w),y=rand(0,h)
  cloud(x,y,rand(35,270),rand(21,120),rand(.006,.026),r()<.55?'#fffefe':fern)
 }
 const margin=Math.min(w*.133,218)
 for(let side of [0,1]){
  g.save()
  if(side){g.translate(w,0);g.scale(-1,1)}
  for(let i=0;i<16;i++){
   const x=rand(-45,margin*.93),y=(r()<.68?rand(.03,.43):rand(.77,1))*h
   cloud(x,y,rand(35,148),rand(35,155),rand(.015,.074),fern)
   pool(x,y,165,96,.058)
  }
  // Clustered silhouettes and pooled shadows.
  const clusters=side?[[.53,.32,5],[.22,.57,4]]:[[.61,.408,4],[.2,.297,4]]
  for(let [u,v,num] of clusters){
   const anchor=margin*u,H0=h*v
   for(let j=0;j<num;j++){
    let x=anchor+(j-num/2)*rand(19,33),y=H0+rand(-39,39),width=rand(7,16)
    const lean=rand(.065,.44),joint=rand(73,129),opacity=v>.32?rand(.5,.82):rand(.27,.52)
    pool(x,y,rand(33,73),rand(13,25),.29)
    cloud(x,y,rand(16,52),rand(12,31),.072,ink)
    let alpha=.033
    leaf(x,y,side?2.09:.92,212,width*1.8,ink,alpha*1.9,4)
    const sx=side?-.48:.67
    for(let k=0;k<5;k++){
     let depth=k*45
     let ax=x+depth*sx,ay=y+depth*.8
     if(k>1){spray(ax,ay,rand(-.6,2.7),5,49,alpha*1.25,ink);cloud(ax,ay,52,33,alpha,ink)}
    }
    g.save();g.translate(x,y);g.rotate(-lean)
    for(let z=0;z<y+80;z+=joint){
     const b=width*(1-.0005*z)
     const grad=g.createLinearGradient(-b,0,b,0)
     grad.addColorStop(0,coal);grad.addColorStop(.4,ink);grad.addColorStop(.72,'#495450');grad.addColorStop(.83,'#81847d');grad.addColorStop(1,fern)
     g.beginPath();g.moveTo(-b*.5,-z);g.lineTo(-b*.43,-z-joint*.4);g.lineTo(-b*.58,-z-joint+1)
     g.lineTo(b*.59,-z-joint+2);g.lineTo(b*.45,-z-joint*.28);g.lineTo(b*.56,-z-1);mark(grad,opacity)
     for(let n=0;n<6;n++)leaf(rand(-b*.6,b*.6),-z-rand(0,12),-PI/2,rand(.47,1.04)*joint,rand(.7,2),r()<.4?'#ece9da':coal,rand(.13,.31))
     if(z>0){
      leaf(-b*.84,-z-2,.06,b*1.7,4,coal,opacity,-1)
      leaf(-b*.73,-z-3,-2.05,10,2,coal,opacity)
      if(r()<.4){
       const length=rand(48,114),dir=rand(-1.15,.18)
       leaf(0,-z,dir,length,3.7,coal,opacity,-4)
       spray(length*cos(dir),-z+length*sin(dir),rand(.51,1.35),6,rand(28,70),opacity)
       spray(length*cos(dir)*.65,-z+length*sin(dir)*.65,rand(-1.45,-.1),4,rand(20,47),opacity*.78)
      }
     }
    }
    g.restore()
   }
  }
  // Sparse bank and reeds at the lower corners.
  let low=side?.803:.875
  for(let i=0;i<8;i++){
   const x=rand(-50,margin*.81),y=rand(low,.99)*h
   pool(x,y,84,23,.14)
   cloud(x,y,rand(25,68),rand(10,37),rand(.06,.21),fern)
   if(i<4)spray(x,y,-1.07,rand(3,7),rand(28,76),rand(.23,.62))
  }
  for(let i=0;i<8;i++){
   const x=rand(margin*.41,margin*1.65),y=rand(.27,.86)*h
   pool(x,y,29,10,.12)
   spray(x,y,rand(-2.1,-1.18),rand(3,5),rand(12,32),rand(.28,.6))
  }
  g.restore()
 }
 for(let i=0;i<84;i++){
  const x=r()*w,y=r()*h
  if(abs(x/w-.5)<.265&&abs(y/h-.53)<.32)continue
  const t=rand(-1.1,.44),l=rand(9,39)
  leaf(x,y,t,l,l*.14,i%17?fern:'#9a3021',i%17?rand(.13,.45):.73,l*.08)
 }
 // Fibres and granulation are baked once. Limit grain cost on high-DPI displays.
 for(let i=0;i<2200;i++){
  let x=r()*w,y=r()*h
  leaf(x,y,rand(-.6,.6),rand(1,13),.5,coal,.039,.2)
 }
 g.setTransform(1,0,0,1,0,0)
 const noise=document.createElement('canvas')
 noise.width=noise.height=192
 const ng=noise.getContext('2d'),pix=ng.createImageData(192,192)
 for(let i=0;i<pix.data.length;i+=4){
  const v=r()>.56?255:0
  pix.data[i]=pix.data[i+1]=pix.data[i+2]=v;pix.data[i+3]=r()*10
 }
 ng.putImageData(pix,0,0)
 g.fillStyle=g.createPattern(noise,'repeat');g.fillRect(0,0,W,H)
 return canvas
}
