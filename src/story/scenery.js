import * as T from 'three';

// One sheet of hand-drawn ground, one batched silhouette and one weather
// pass. Only the current chapter owns GPU resources. The free grove is kept
// separately so passing through the camp does not rebuild its bamboo.
const palettes=[
 ['#a9bdc0','#dde5e2','#c6bab0','#383d40','#915339'],
 ['#bfccc4','#ebede0','#ccc5a6','#384233','#af7c3f'],
 ['#d3d4ce','#e8ecec','#babdb9','#242c37','#215374'],
 ['#c7c8c9','#e5e5e7','#c1bfb9','#363538','#813e34'],
 ['#d5b599','#ecdacc','#c9b095','#402d2c','#ba4225'],
 ['#bcb3ab','#e6dfd4','#e9ddbf','#2b2425','#952e26'],
 ['#c4beb1','#e7ded2','#979c9d','#292e31','#a74128']
]
const {sin,cos,PI,hypot,max}=Math,tau=PI*2
export function chapterSet(scene,floor,far,drift,canopy,ghosts){
 const original=floor.material.map,base=far.material.color.clone()
 const sky=scene.background.clone(),fog=scene.fog.color.clone()
 let live=null,id=-1
 return {
  isActive:()=>id!==-1,
  select(n=-1,route=0){
   const k=n===1&&Number(route)===1?6:n
   if(k===id)return
   const next=palettes[k]?stage(k):null
   if(live){
    scene.remove(live.props,live.wind)
    live.texture.dispose()
    for(const m of [live.props,live.wind]){m.geometry.dispose();m.material.dispose()}
   }
   id=next?k:-1;live=next
   floor.material.map=live?live.texture:original
   canopy.visible=drift.visible=!live
   if(live){
    for(const g of ghosts)g.visible=false
    scene.add(live.props,live.wind)
    scene.background.set(palettes[id][1]);scene.fog.color.copy(scene.background)
    far.material.color.set(palettes[id][0])
   }else{
    scene.background.copy(sky);scene.fog.color.copy(fog);far.material.color.copy(base)
   }
  },
  update(hero,cam,time,full){live?.tick(hero,cam,time,full)}
 }
}

function stage(k){
 let seed=(0x7ace+611*k)>>>0
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=(a,b)=>a+(b-a)*rnd(),sg=()=>rnd()<.5?-1:1
 const [river,sky,ground,dark,accent]=palettes[k]
 const N=1536,S=44,p=N/S,page=document.createElement('canvas')
 page.width=page.height=N
 const c=page.getContext('2d',{alpha:false,willReadFrequently:true})
 c.setTransform(p,0,0,p,N/2,N/2)
 const ink='#333537',white='#fff9e9'
 function rect(x,z,w,h,color,a=1){c.fillStyle=color;c.globalAlpha=a;c.fillRect(x,z,w,h)}
 function trace(x,z,u,v,col,w,a=.5){
  c.strokeStyle=col;c.lineWidth=w;c.globalAlpha=a;c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()
 }
 function ring(x,z,r,h,col,w,a,end=tau){
  c.beginPath();c.ellipse(x,z,r,h,0,0,end);c.strokeStyle=col;c.lineWidth=w;c.globalAlpha=a;c.stroke()
 }
 function stain(x,z,r,h,col,a){
  c.save();c.translate(x,z);c.scale(r,h)
  const grad=c.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,col);grad.addColorStop(.54,col+'88');grad.addColorStop(1,col+'00')
  rect(-1,-1,2,2,grad,a);c.restore()
 }
 function wash(x,z,r,h,col,a){
  stain(x,z,r,h,col,a)
  for(let j=0;j<48;j++){
   let q=pick(0,tau),d=rnd()**.71,w=pick(.03,.34)
   stain(x+cos(q)*r*d,z+sin(q)*h*d,r*w,h*w,col,a*pick(.17,.66))
  }
 }
 rect(-22,-22,S,S,river)
 if(k<=1){
  for(let i=0;i<1570;i++){
   let x=pick(-19,19),z=pick(-17,17)
   stain(x,z,pick(.32,3.5),pick(.04,.42),i%3?sky:dark,pick(.04,.14))
   trace(x,z,x+pick(.09,1.5),z+pick(-.07,.07),i%3?white:dark,pick(.016,.052),pick(.11,.47))
  }
  if(k===0){
   // Alternating offset planks, water stains, old pegs and open cracks.
   let b=4.24
   rect(-b-.12,-18,b*2+.24,36,ink,.59)
   for(let j=-34;j<=34;j++){
    let z=j*.53,x=-b+pick(-.047,.04),len=2*b+pick(-.048,.044)
    rect(x,z,len,.513,ground);rect(x,z,len,.513,j%2?white:ink,rnd()*.108)
    trace(x,z+.038,x+len,z+.023,white,.027,.44)
    const seam=j%3===0?pick(-2.2,2.2):4.2
    trace(seam,z,seam+.013,z+.519,dark,.022,.54)
    for(let n=0;n<41;n++){
     let a=x+rnd()*(len-1.2),q=z+pick(.04,.49)
     trace(a,q,a+pick(.09,1.2),q+pick(-.024,.019),n%3?ink:white,pick(.011,.036),pick(.046,.21))
    }
    for(const side of [-1,1])for(const dy of [.11,.39])ring((b-.2)*side,z+dy,.044,.048,ink,.055,.78)
    if(j%5===1)ring(pick(-3.78,3.78),z+.249,.24,.048,ink,.016,.28)
   }
   for(let side of [-1,1])for(let x of [3.85,4.06]){
    rect(side*x-.065,-18,.148,36,dark,.69)
    rect(side*x-.036,-18,.035,36,white,.27)
   }
   for(let i=0;i<165;i++){let s=pick(.064,.24);ring(pick(-12,12),pick(-13,13),s,s,white,.019,.5,pick(3,6))}
  }else{
   for(let j=0;j<26;j++){let q=pick(-13,13);wash(pick(-7,8),q,pick(1.1,5.2),pick(.52,1.64),ground,pick(.25,.68))}
   for(let j=0;j<72;j++){
    let x=pick(-10,10),z=pick(-11,11),r=pick(.16,.93)
    for(let d=0;d<3;d++)ring(x,z,r+.122*d,(r+.12*d)*.74,d?white:dark,.022,.32,pick(1.6,5.5))
   }
  }
 }else if(k===6){
  rect(-22,-22,S,S,ground)
  for(let j=-47;j<48;j++){
   let z=j*.375
   for(let i=-34;i<34;i++){
    const x=i*.545
    rect(x,z,.534,.363,j%3?ink:dark,pick(.035,.25))
    rect(x,z,.532,.066,dark,.23)
    rect(x,z+.321,.531,.04,white,.28)
    const xp=x+.087
    rect(x,z,.166,.373,dark,.39);rect(xp-.042,z,.053,.371,white,.49)
   }
  }
  for(const z of [-8,-4,4,8]){rect(-17,z,34,.28,dark,.77);rect(-17,z+.04,34,.055,white,.66)}
 }else{
  rect(-22,-22,S,S,ground)
  for(let j=-19;j<=19;j++){
   let x=-23+rnd(),z=j*1.01
   while(x<20){
    let w=pick(1.35,2.76)
    if(k!==5){
     rect(x,z,w,1,rnd()>.5?ink:white,pick(.018,.124))
     trace(x,z,x,z+.994,dark,.024,.31)
     trace(x,z,x+w,z,dark,.023,.42)
     trace(x,z+.035,x+w,z+.035,white,.031,.4)
     for(let d=0;d<7;d++){let v=pick(z+.02,z+.94),u=pick(x,x+w-.3);trace(u,v,u+pick(.09,.28),v+.014,ink,.015,.16)}
    }
    x+=w
   }
  }
  if(k===2){
   for(let j=0;j<14;j++){
    const x=pick(-9,9),z=pick(-10,9)
    wash(x,z,pick(.18,1.3),pick(.16,.94),accent,.62)
    for(let i=0;i<15;i++)stain(x+pick(-1.4,1.4),z+pick(-.74,.74),pick(.024,.091),pick(.02,.073),accent,.86)
   }
  }
  if(k===3){
   for(let i=0;i<83;i++){
    let x=pick(-14,14),z=pick(-11,11)
    for(let j=0;j<7;j++){
     const u=x+pick(.08,.31),v=z+pick(-.25,.2)
     trace(x,z,u,v,dark,.024,.42);x=u;z=v
    }
   }
  }
  if(k===4){
   for(const side of [-1,1])for(let x of [2.27,2.4,2.48]){
    rect(side*x-.05,-22,.098,44,accent,.39)
    rect(side*x-.02,-22,.025,44,white,.65)
   }
  }
  if(k===5){
   for(let i=-9;i<10;i++){let x=i*1.65;rect(x,-22,.032,44,accent,.18);rect(x-.095,-22,.023,44,accent,.23)}
   for(let r of [2.62,2.69,3.55,3.76,3.86,7.53,7.76,8.7])ring(0,0,r,r,r<3.8?accent:ink,.042,.46)
   for(let j=0;j<96;j++){
    let a=j*tau/96,r=j%4?3.43:3.18
    trace(cos(a)*r,sin(a)*r,cos(a)*3.55,sin(a)*3.55,accent,.034,.5)
   }
   c.font='bold 3px KaiTi,serif';c.textAlign='center';c.globalAlpha=.29;c.fillStyle=accent;c.fillText('渡',0,.94)
   for(let i=0;i<33;i++){
    let a=pick(0,tau),r=pick(4.58,14)
    wash(cos(a)*r,sin(a)*r,pick(.22,2.8),pick(.31,.84),dark,pick(.28,.73))
   }
  }
 }
 for(let i=0;i<725;i++)stain(pick(-15,15),pick(-15,15),pick(.12,2.9),pick(.1,1.6),i%2?dark:white,pick(.015,.067))
 stain(-.6,.1,8,6,white,k===6?.65:.37)
 for(let i=0;i<230;i++){
  let x=pick(-11,11),z=pick(-10,10)
  c.save();c.translate(x,z);c.rotate(pick(-1.8,.6))
  rect(0,0,pick(.09,.27),pick(.021,.068),i%3?accent:dark,pick(.12,.58));c.restore()
 }

 const xyz=[],cols=[],cache=new Map()
 function put(a,t){
  let v=cache.get(t)
  if(!v){v=new T.Color(t);cache.set(t,v)}
  xyz.push(...a);cols.push(v.r,v.g,v.b)
 }
 function tri(a,b,d,t,s=t,q=t){put(a,t);put(b,s);put(d,q)}
 function face(a,b,d,e,t,s=t){tri(a,b,d,t,t,s);tri(a,d,e,t,s,s)}
 function pole(x,y,z,r,h,col=ink,lit=dark,w=r){
  let t=r*1.04
  face([x-r,y,z+w],[x+r,y,z+w],[x+t,y+h,z+w],[x-t,y+h,z+w],col,lit)
  face([x-r,y,z-w],[x+r,y,z-w],[x+t,y+h,z-w],[x-t,y+h,z-w],col,lit)
  for(let i of [-1,1])face([x-r*i,y,z-w],[x-r*i,y,z+w],[x-t*i,y+h,z+w],[x-t*i,y+h,z-w],i>0?dark:col,i>0?col:lit)
  face([x-t,y+h,z+w],[x+t,y+h,z+w],[x+t,y+h,z-w],[x-t,y+h,z-w],lit)
 }
 function rod(x,y,z,u,v,w,r=.045,t=dark,s=t){
  for(let [a,b,h] of [[r,0,0],[0,r,r]]){
   face([x-a,y-b,z-h],[x+a,y+b,z+h],[u+a,v+b,w+h],[u-a,v-b,w-h],t,s)
  }
 }
 function lamp(x,y,z,s=1){
  const rows=[[0,.11,ink],[.043,.144,'#d4612c'],[.16,.26,'#f69846'],[.33,.277,'#ffe2a3'],[.493,.25,'#e27031'],[.6,.13,'#88351d'],[.65,.124,ink]]
  const point=([h,r],a)=>[x+s*r*cos(a),y+h*s,z+s*r*sin(a)]
  for(let j=1;j<rows.length;j++){
   let m=rows[j-1],n=rows[j]
   for(let i=0;i<12;i++){
    let a=tau*i/12,b=a+tau/12
    face(point(m,a),point(m,b),point(n,b),point(n,a),m[2],n[2])
    if(i%2===0)face(point(m,a),point(m,a+.036),point(n,a+.036),point(n,a),ink)
   }
  }
  rod(x,y,z,x+.038,y-.28*s,z,.036,accent)
  stain(x,z,1.52*s,1.3*s,'#efa047',.44)
 }
 function shed(x,z,h,w,tiers){
  pole(x,0,z,w*.72,h,'#655957',dark,w*.52)
  for(let j=-2;j<=2;j++){
   const u=x+j*w*.29
   pole(u,0,z+w*.54,.083,h,ink,dark)
   if(j<2)pole(u+.144*w,h*.31,z+w*.537,.11*w,h*.56,j%2===0?accent:ground,ground,.023)
  }
  for(let n=0;n<tiers;n++){
   if(n)pole(x,h-1,z,w*.75,1.1,dark,ground,w*.48)
   for(let sign of [-1,1]){
    for(let j=-9;j<9;j++){
     function pt(i,q){let a=i/9;return [x+w*a*(1-.36*q),h+w*(.17*a**6+.34*q*q)+.18*q,z+sign*.76*w*(1-q)]}
     for(let s=0;s<5;s++){
      let y=s/5,v=y+.2
      face(pt(j,y),pt(j+1,y),pt(j+1,v),pt(j,v),s%2?dark:'#4e5152',ink)
     }
     rod(...pt(j,0),...pt(j+1,0),.089,ink,ink)
     rod(...pt(j,.049),...pt(j+1,.049),.023,sky,ground)
     if(j%3===0)rod(...pt(j,.012),...pt(j,.85),.035,ink,dark)
    }
   }
   h+=w*.34+.96;w*=.78
  }
  rod(x,h-.9,z,x,h+1.57,z,.091)
  stain(x,z,w*2.7,w*1.72,dark,.8)
 }
 function drape(x,y,z,w,h,col,scroll=false){
  const angle=pick(-.49,.49)
  const at=(i,j)=>{
   let q=j/12,l=w*(i/10-.5),s=q*q,v=sin(i*1.82+1)+.7*sin(q*5)
   return [x+l+.22*s,y-q*h+.054*s*sin(i*.89),z+l*angle+(scroll?.018:.058)*v+.32*s]
  }
  rod(...at(-1,0),...at(11,0),.059,ink)
  for(let i=0;i<10;i++)for(let j=0;j<12;j++){
   let a=(i===0||i===9||j===0||j===11)?dark:i%3?col:scroll?'#ccc4b2':'#576d79'
   if(!scroll&&j===10)a=sky
   face(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),a,a)
  }
  if(scroll){
   rod(...at(-1,12),...at(11,12),.062,ink)
   // Calligraphic strokes on both faces of a hanging record. Parameterise
   // the marks along the rolled surface so they follow each bend.
   for(let t of [-1,1]){
    function brush(u,v,x,z,rad,col=ink){
     const a=at(u,v),b=at(x,z)
     a[2]+=t*.025;b[2]+=t*.025
     let dx=b[0]-a[0],dy=b[1]-a[1],scale=rad/max(.01,hypot(dx,dy))
     const q=(p,d)=>[p[0]+d*dy*scale,p[1]-d*dx*scale,p[2]+angle*d*dy*scale]
     face(q(a,-1),q(a,1),q(b,.23),q(b,-.23),col,col)
    }
    for(let x of [2.9,5,7.1])for(let v=1.6;v<9.5;v+=1.32){
     const scale=x===5?.047:.025
     brush(x-.83,v+.23,x+.73,v+.09,scale)
     brush(x-.1,v,x+.11,v+1,scale)
     brush(x-.77,v+.68,x+.79,v+.49,scale*.69)
     brush(x+.12,v+.42,x-.74,v+.98,scale*.67)
     if(rnd()>.38)brush(x+.12,v+.58,x+.68,v+.96,scale*.81)
    }
   }
   for(let i=0;i<2;i++)face(at(1+i*7,9),at(2+i*7,9),at(2+i*7,10),at(1+i*7,10),accent)
  }
  stain(x,z+.51,w*1.41,.57,dark,.4)
 }
 function reeds(x,z,n=13){
  for(let i=0;i<n;i++){
   let a=x+pick(-.18,.18),b=z+pick(-.22,.22),l=pick(.37,1.34),u=pick(-.42,.89),v=pick(-.31,.46)
   let p=[a,0,b],q=[a+.51*u,l*.78,b+.6*v],m=[a+.51*u-.061,l*.76,b+.6*v+.032],d=[a+u,l,b+v]
   tri(p,q,m,dark);tri(q,d,m,dark,i%4?ink:ground,dark)
   if(i%5===3)rod(...d,a+u+.084,l+.23,b+v,.032,ground,white)
  }
  stain(x,z,.92,.54,dark,.45)
 }
 function boat(x,z){
  for(let r of [-1,1])for(let i=-5;i<5;i++){
   const pt=(j,l)=>[x+j*.53,.056+j**4*.00094+l*.53,z+r*(1-j*j*.033)*(.54+.18*l)]
   face(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),ink,'#655044')
   rod(...pt(i,1),...pt(i+1,1),.051,ink)
   let a=i*PI/10,b=a+PI/10
   let p=(a,s)=>[x-.27+s*1.07,.49+1.27*cos(a),z+.74*sin(a)]
   face(p(a,-1),p(a,1),p(b,1),p(b,-1),i%2?ground:'#8f8272')
   rod(...p(a,r),...p(b,r),.052)
  }
  pole(x+1.61,0,z,.048,2.13);lamp(x+1.61,1.37,z+.15,.91)
  stain(x,z,4.16,.89,dark,.78)
  ring(x,z,3.42,1.09,white,.038,.6)
 }
 function stele(x,z,h){
  let r=.23+.096*h
  pole(x,0,z,r+.16,.23,ink,'#6a665f',.38)
  pole(x,.22,z,r,h,dark,'#8d877b',.177)
  pole(x,h+.195,z,r+.071,.157,dark,'#989792',.206)
  pole(x,h+.332,z,r*.78,.13,ink,'#706e66',.154)
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   let u=x+pick(-.112,.109),v=h-.11-h*i*.129
   rod(u,v,z+.185,u+pick(-.086,.084),v-.127,z+.198,.018,'#c6bca6')
  }
  stain(x,z,1.41,.88,dark,.58)
 }
 for(let s of [-1,1]){
  for(let j=-3;j<=3;j++){
   let x=j*5.62+pick(-1,1),z=s*pick(12.86,16.8)
   if(k===3)stele(x,z,pick(3,6))
   else if(k!==5&&k!==1||j%2===0)shed(x,z,pick(2.18,3.98),pick(2.8,4.4),j===2||j===-1?3:1)
   if(j%2)shed(z,x,pick(2.35,4.32),pick(3.2,4.8),2)
  }
  if(k===0){
   let x=s*4.29
   for(let j=-7;j<=7;j++){
    let z=j*2.16
    pole(x,0,z,.115,1.22,dark,'#675649')
    pole(x,1.20,z,.154,.082,dark,ink);pole(x,1.282,z,.095,.105,dark,ground)
    if(j%3===1||j%3===-1)lamp(x,1.38,z,.91)
    if(j<7&&j!==1&&j!==-3)for(let y of [.43,.92])rod(x,y,z,x,y,z+2.16,.057,ink,dark)
    stain(x-s*.24,z+.23,.79,.43,dark,.46)
   }
   boat(s*6.7,-8.43)
   for(let i=0;i<13;i++)reeds(s*pick(7.36,12),pick(-11,11))
  }
  if(k===1){
   boat(3.4*s,s*8.77);boat(10.84*s,-1.03)
   for(let i=0;i<35;i++)reeds(s*pick(4.8,11.56),pick(-12,12),15)
   for(let i=0;i<18;i++)reeds(pick(-6,6),s*pick(5.92,10.87),8)
  }
  if(k===2||k===5){
   for(let j=-4;j<=4;j++){
    let x=j*2.18,z=s*pick(8.8,10.7),h=pick(4.8,6.3)
    for(let t=0;t<2;t++){
     const a=t?z:x,b=t?x:z
     if(k===2){pole(a-1,0,b,.051,h+.35);rod(a-1,h,b,a+1.33,h,b,.036)}
     drape(a,h,b,pick(1.07,1.94),h-pick(.32,2.26),k===2?(j%3?accent:'#45677e'):ground,k===5)
    }
   }
  }
  if(k===3){
   for(let j=0;j<24;j++){
    let a=j*PI/24,r=pick(7.17,11),x=r*cos(a),z=s*r*sin(a)
    stele(x,z,pick(1.32,3.52));reeds(x-.58,z+.12,7)
   }
  }
  if(k===4||k===6){
   for(let j=-3;j<=3;j++){
    let z=j*3.28,x=s*(k===4?5.71:8.6)
    if(k===4){
     pole(x,0,z,.104,3.08,dark,accent);rod(x+.25*s,3,z,x-.89*s,3,z,.089)
     rod(x,2.36,z,x-.57*s,3,z,.07)
     lamp(x-.72*s,2.06,z,1.27)
     for(let i=0;i<4;i++)rod(x,2.83,z,x+pick(.32,.8),pick(1.79,2.61),z+pick(.18,.39),.033,accent)
    }else shed(x,z,1.67,2.63,1)
   }
   for(let i=-6;i<7;i++){
    let x=i*1.65,z=s*8.35,y=4+.038*i*i
    rod(x,y,z,x+1.65,4+.038*(i+1)**2,z,.038)
    lamp(x,y-.73,z,1.08)
   }
  }
 }

 c.resetTransform();c.globalAlpha=1
 const image=c.getImageData(0,0,N,N)
 for(let i=0;i<image.data.length;i+=4){
  const d=rnd()*13-6.5
  image.data[i]+=d;image.data[i+1]+=d;image.data[i+2]+=d
 }
 c.putImageData(image,0,0)
 const texture=new T.CanvasTexture(page);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=2
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 const dye=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const focus={value:new T.Vector4()},clock={value:0}
 // Cut away foreground silhouettes between the camera and the traveller.
 // Fade in world space rather than hiding entire buildings at a time.
 dye.onBeforeCompile=shader=>{
  shader.uniforms.uFocus=focus
  shader.vertexShader='uniform vec4 uFocus;varying float aVisibility;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   vec2 off=position.xz-uFocus.xy;
   float deep=dot(off,uFocus.zw);
   float side=abs(dot(off,vec2(-uFocus.w,uFocus.z)));
   aVisibility=smoothstep(-.35,1.5,deep)*(1.-smoothstep(2.3,3.9,side));
  `)
  shader.fragmentShader='varying float aVisibility;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   if(aVisibility>0. && aVisibility>fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;
  `)
 }
 const props=new T.Mesh(shape,dye)
 const count=k===0?710:122
 const dots=new T.InstancedBufferGeometry()
 dots.setAttribute('position',new T.Float32BufferAttribute(k===0?
  [-.008,0,0,.008,0,0,.104,.38,0]:[-.058,0,0,.046,.033,0,.049,.012,.036],3))
 const data=new Float32Array(count*4)
 for(let i=0;i<data.length;i++)data[i]=rnd()
 dots.setAttribute('aSeed',new T.InstancedBufferAttribute(data,4))
 const weather=new T.MeshBasicMaterial({color:k===0?0xffffff:k===3?0xfafafa:k===4?0xffc96d:k===1?0xfff7d4:k===2?0x234763:0x381f1e,
  side:T.DoubleSide,depthWrite:false,transparent:true,opacity:k===0?.47:.76,forceSinglePass:true})
 const speed={value:k===0?1:.065}
 weather.onBeforeCompile=shader=>{
  shader.uniforms.uClock=clock;shader.uniforms.uFall=speed
  shader.vertexShader='uniform float uClock;uniform float uFall;attribute vec4 aSeed;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   float t=uClock*(.84+aSeed.w*.47);
   vec3 transformed=position*(.61+aSeed.w*.87);
   float f=fract(aSeed.x-t*uFall);
   float a=t*2.83+aSeed.z*21.;
   if(uFall<.5)transformed.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*transformed.xy;
   transformed.x+=(aSeed.y-.5)*26.+(uFall>.5?1.63*f:sin(a)*.58);
   transformed.z+=(aSeed.z-.5)*25.;
   transformed.y+=6.*f;
  `)
 }
 const wind=new T.Mesh(dots,weather)
 props.frustumCulled=wind.frustumCulled=false
 return {props,wind,texture,tick(hero,cam,time,full){
  let x=cam.position.x-hero.x,z=cam.position.z-hero.z,d=max(.01,hypot(x,z))
  focus.value.set(hero.x,hero.z,x/d,z/d)
  dots.instanceCount=full?count:Math.round(count*.46);clock.value=time
 }}
}
