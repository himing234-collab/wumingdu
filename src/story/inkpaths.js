import {fighter} from './cast-silk.js'
import {Vector3} from 'three'

// Each branch adds a distinct contact rule. No event is scheduled by rendering.
// All timers use the same fixed-step clock as the original move that spawned it.
const {min,max,sin,cos,PI,hypot}=Math, ink='#14191a', seal='#9e3525'
const cap=t=>max(0,min(t,1)),ease=t=>{t=cap(t);return t*t*(3-2*t)}
const rand=n=>{const f=sin(n*132.19+1.137)*1924.23;return f-Math.floor(f)}
const side=d=>new Vector3(-d.z,0,d.x)
export function createInkPaths(api,scene,choice){
 const strokes=[],echoes=[],pool=[],marks=[]
 let serial=0,landed=false,branch=0
 function reset(){
  echoes.length=strokes.length=marks.length=0;serial=0;landed=false
  branch=choice()
  for(const m of pool)m.visible=false
 }
 function selected(){
  if(branch!==choice())reset()
  return branch
 }
 function point(v){api.clampPos?.({p:v});return v}
 function aim(p,d,maxD){
  let len=maxD*maxD,foe
  for(const e of api.foes)if(e.hp){
   const dist=p.distanceToSquared(e.p)
   if(dist<len&&dist>.001){foe=e;len=dist}
  }
  return foe?foe.p.clone().sub(p).normalize():d.clone()
 }
 function slash(e,d,damage,power,weight,sign=1,heavy=false){
  const react={shape:'sweep',sign,w:weight,stage:heavy?4:1}
  api.hurt(e,Math.round(damage),heavy?12:5,d,power,heavy,weight,ink,react)
  marks.push({p:e.p.clone(),d:d.clone(),t:0,life:.28,k:++serial})
 }
 function sweep(h,stage,strong=false){
  const d=h.d.clone(),p=h.p.clone(),right=side(d)
  if(d.lengthSq()<.1)return
  const width=strong?2.86:1.85+stage*.15
  const speed=strong?17:16.8+stage
  const reach=strong?12:9+stage*.48
  strokes.push({p,d,right,k:++serial,sign:stage%2?1:-1,width,speed,reach,
    power:strong?124:[46,51,59,74,104][stage],size:strong?1.39:.9+.086*stage,
    t:0,life:reach/speed+.14,hit:new Set(),strong:strong||stage===4})
  api.sound(760,132,.34,.15,true)
 }
 function sweepTick(s,dt){
  const z=min(s.reach,s.t*s.speed),prev=max(0,(s.t-dt)*s.speed)
  if(prev>s.reach)return
  let n=0
  for(const e of api.foes){
   if(!e.hp||s.hit.has(e))continue
   const x=e.p.x-s.p.x,y=e.p.z-s.p.z,travel=x*s.d.x+y*s.d.z
   const across=Math.abs(x*s.right.x+y*s.right.z)
   if(across>s.width+e.r||travel<.55)continue
   // The visible bristles curl back at the tips. Sweep this same curved
   // front between simulation ticks, even when no frame was rendered.
   const depth=travel+1.11*s.size*cap(across/s.width)**2
   if(depth<prev-e.r-.11||depth>z+e.r+.11)continue
   s.hit.add(e)
   slash(e,s.d,s.power*(travel<2.65?.54:1),s.strong?2.15:.86,s.strong?1.08:.58,s.sign,s.strong)
   n++
  }
  if(n){
   if(s.hit.size===n){
    const h=api.hero;h.qi=min(100,h.qi+4)
    api.sound(388,81,.18,.13,true)
   }
   api.connect(s.hit.size)
  }
 }
 // A close hit seeds two (or three) real, time-separated cuts. The target
 // can leave the painted line before the next cut. A whiff never triggers it.
 function fold(h,e,stage){
  const d=e.p.clone().sub(h.p).normalize(),r=side(d),sign=stage===2?1:-1
  const start=h.p.clone(),a=point(e.p.clone().addScaledVector(d,.86).addScaledVector(r,1.05*sign))
  const b=point(e.p.clone().addScaledVector(d,-.61).addScaledVector(r,-1.86*sign))
  const list=stage===2?[start,a,b]:[start,a,b,start]
  for(let j=1;j<list.length;j++){
   strokes.push({from:list[j-1],to:list[j],sign,k:++serial,t:-(j-1)*.081,life:.34,
    stage,weight:stage===2?.77:1.12,damage:stage===2?28:42,hit:new Set()})
  }
 }
 function foldTick(s,dt){
  if(s.t<0||s.t-dt>=.078)return
  const a=s.from.clone().lerp(s.to,cap((s.t-dt)/.078)),b=s.from.clone().lerp(s.to,cap(s.t/.078))
  const d=s.to.clone().sub(s.from).normalize()
  for(const e of api.foes)if(e.hp&&!s.hit.has(e)&&api.byPath(e.p,a,b,e.r+.51)){
   s.hit.add(e);slash(e,d,s.damage,1.1,s.weight,s.sign,s.stage===4)
   if(s.hit.size===1)api.sound(1130,250,.115,.14,true)
  }
  if(s.hit.size>1&&s.t>=.078)api.connect(s.hit.size)
 }
 function close(h,e,m){
  if(selected()!==2||e.p.distanceToSquared(h.p)>(2.74+e.r)**2)return m.dmg
  const i=h.chain
  if(!landed){
   landed=true;api.impact(1.13+i*.31)
   api.sound(150+i*45,45,.16+i*.038,.12+.023*i)
   if(i===2||i===4)fold(h,e,i)
  }
  marks.push({p:e.p.clone(),d:h.d.clone(),k:++serial,t:0,life:.31})
  return m.dmg*(1.12+.052*i)
 }
 function spawn(index,p,d,time,rooted){
  const ghost={p:point(p),d:d.clone(),ttl:time,age:0,rooted,move:null}
  echoes[index]=ghost
  api.effect('ink',p,.33,{w:.54})
  return ghost
 }
 function summon(h,index,heavy){
  const p=h.p.clone().addScaledVector(h.d,heavy?1.97:.81).addScaledVector(side(h.d),index?-1.53:1.53)
  return spawn(index,p,h.d,heavy?1.82:1.21,false)
 }
 function order(g,m,delay,dmg,strong){
  g.d=aim(g.p,g.d,6)
  g.move=m;g.t=0;g.contact=delay;g.end=delay+.245;g.hit=false
  g.damage=dmg;g.strong=strong
  if(!g.rooted)g.ttl=max(g.ttl,.97)
 }
 function echoTick(g){
  if(g.hit||!g.move||g.t<g.contact)return
  g.hit=true
  const span=g.strong?3.75:2.92,half=g.strong?1.32:1.05,sign=g.move.sign||1
  api.effect('arc',g.p,.29,{r:span,half,ang:Math.atan2(g.d.z,g.d.x),flip:sign,col:ink,w:.88,tilt:.12})
  api.sound(811,134,.24,.097,true)
  let n=0
  for(const e of api.foes)if(e.hp&&api.inside(g,e,span,half)){
   slash(e,g.d,g.damage,1.03,g.strong?1.02:.68,sign,g.strong);n++
  }
  if(n>0)api.connect(n)
 }
 function light(h,m){
  landed=false
  switch(selected()){
   case 1:sweep(h,h.chain);break
   case 3:{
    let g=echoes[0]
    if(!g||!g.rooted&&g.p.distanceToSquared(h.p)>8||g.ttl<.21)g=summon(h,0,false)
    order(g,m,.138,m.dmg*(g.rooted?.55:.34),false)
    if(echoes[1]?.ttl>.21)order(echoes[1],m,.184,m.dmg*.24,false)
   }
  }
 }
 function heavy(h){
  switch(selected()){
   case 1:sweep(h,4,true);break
   case 3:
    for(let i=0;i<2;i++)order(summon(h,i,true),api.moves[i?4:2],i?.295:.164,i?86:72,true)
    break
  }
 }
 function dash(h){
  if(selected()!==3)return
  const g=spawn(0,h.p.clone(),h.d,3.2,true)
  order(g,api.moves[1],.156,58,false)
 }
 function tick(dt){
  if(!selected())return
  for(let j=strokes.length-1;j>=0;j--){
   const s=strokes[j];s.t+=dt
   if(s.from)foldTick(s,dt);else sweepTick(s,dt)
   if(s.t>=s.life)strokes.splice(j,1)
  }
  for(let j=marks.length-1;j>=0;j--)if((marks[j].t+=dt)>marks[j].life)marks.splice(j,1)
  for(let j=0;j<echoes.length;j++){
   const g=echoes[j];if(!g)continue
   g.ttl-=dt;g.age+=dt
   if(g.ttl<=0){echoes[j]=null;continue}
   if(g.move){g.t+=dt;echoTick(g);if(g.t>=g.end)g.move=null}
  }
 }
 // Shadow partners own independent bones. Their meshes are pooled; only
 // changing the source silhouette replaces them, never an individual cast.
 function model(i,h){
  let body=pool[i],look=h.model.userData.look
  if(body?.userData.look===look&&body.userData.sourceKind===h.kind)return body
  if(body){
   scene.remove(body)
   body.traverse(o=>{if(o.isMesh){o.material.dispose();if(body.userData.look)o.geometry.dispose()}})
  }
  body=pool[i]=fighter(h.kind,look);scene.add(body)
  body.userData.sourceKind=h.kind;body.userData.wash.set(1,-1,look)
  return body
 }
 function pose(){
  if(selected()!==3)return
  const h=api.hero
  for(let i=0;i<2;i++){
   const g=echoes[i]
   if(!g){if(pool[i])pool[i].visible=false;continue}
   const b=model(i,h),f=ease(g.age/.096)*ease(g.ttl/.192)
   b.visible=f>.015
   if(!b.visible)continue
   b.position.copy(g.p);b.rotation.set(0,-Math.atan2(g.d.z,g.d.x),0,'YXZ')
   b.scale.set(.91,.91*f,.91)
   const m=g.move
   const p=!m?0:g.t<g.contact?m.contact*g.t/g.contact:m.contact+(1-m.contact)*(g.t-g.contact)/(g.end-g.contact)
   b.userData.pose(api.time,0,m?.action||'idle',p,m)
  }
 }
 function draw(c,screen,low){
  if(!branch)return
  c.save()
  const density=cap((api.settings?.ink??75)/90),trail=cap((api.settings?.trail??70)/85)
  for(const g of echoes)if(g)shadow(c,screen,g)
  for(const s of strokes)if(s.t>0){
   if(s.from)slashLine(c,screen,s,low,trail)
   else bow(c,screen,s,low,trail)
  }
  if(density)for(const m of marks)splatter(c,screen,m,low,density)
  c.restore()
 }
 return{reset,light,close,dash,heavy,tick,pose,draw}
}

// Project a ribbon in world space with independently tapering brush fibres.
// Its width rides on the same spatial curves as the targeting tests.
const point3=new Vector3()
function paint(c,F,key,radius,alpha,low,pressure){
 const steps=low?13:21,bristles=low?8:17
 c.fillStyle=ink
 const trace=(o,w,a,first,last,j)=>{
  c.globalAlpha=a*alpha
  c.beginPath()
  for(let s=1;s>=-1;s-=2)for(let i=0;i<=steps;i++){
   const t=first+(last-first)*(s===1?i:steps-i)/steps
   const wet=Math.pow(max(0,sin(PI*t)),.56)
   const brush=wet*(pressure?1.14-t*.41:1)
   const wobble=sin(t*11+key+j)*.026+(rand(i+j*109+key)-.5)*.053
   const width=radius*((o+w*s*(.96+wobble)+wobble)*brush)
   const p=F(t,width)
   if(s===1&&!i)c.moveTo(p[0],p[1]);else c.lineTo(p[0],p[1])
  }
  c.closePath();c.fill()
 }
 trace(-.21,.84,.095,0,1,0);trace(0,.63,.17,.02,.99,1)
 trace(.04,.336,.41,.02,.98,2);trace(.31,.103,.78,.045,.975,3)
 for(let j=0;j<bristles;j++){
  const f=key+j*53,a=rand(f+1),u=rand(f+6)
  const spare=rand(f+3)>.84
  if(spare)c.fillStyle='#fcf8eb'
  trace((a-.58)*1.86,.011+rand(f+8)**3*.086,.18+rand(f+5)*.54,
    .015+u**3*.47,.992-rand(f+9)**4*.403,j+5)
  if(spare)c.fillStyle=ink
 }
}
function bow(c,screen,s,low,trail){
 const z=min(s.reach,s.speed*s.t),f=ease(s.t/.08)*(1-ease((s.t-s.life+.152)/.152))
 const center=point3.copy(s.p).addScaledVector(s.d,z)
 const [x,y]=screen(center,1.04),[dx,dy]=screen(center.add(s.d),1.04)
 const axis=Math.atan2(dy-y,dx-x)
 const width=scaleAt(screen,center)*.91
 const vx=cos(axis)*width,vy=sin(axis)*width
 const F=(t,w)=>{
  const u=(t*2-1)*s.sign,bend=1.11*s.size*u*u
  point3.copy(s.p).addScaledVector(s.d,z-bend).addScaledVector(s.right,u*s.width)
  const a=screen(point3,1.04+.29*u+.07*sin(u*PI))
  a[0]+=w*vx;a[1]+=w*vy;return a
 }
 if(trail>.06){
  const ghost=(t,w)=>F(t,w-.81*s.size-.24*(1-t))
  paint(c,ghost,s.k+6,s.size*.32,.72*f*trail,true,true)
 }
 paint(c,F,s.k,s.size*.61,f*(.63+.36*trail),low||!trail,true)
}
function slashLine(c,screen,s,low,trail){
 const q=cap(s.t/.078),f=(1-ease((s.t-.085)/.255))*(.55+.45*trail)
 const d=s.to.clone().sub(s.from),r=side(d).normalize()
 const F=(t,w)=>{
  point3.copy(s.from).addScaledVector(d,t*q).addScaledVector(r,w)
  return screen(point3,.33+.13*sin(t*PI)+w*.23)
 }
 paint(c,F,s.k,s.weight*.29,f,low||!trail,false)
}
function scaleAt(screen,p){
 const a=screen(p),b=screen(p,1)
 return max(8,hypot(a[0]-b[0],a[1]-b[1]))
}
function shadow(c,screen,g){
 const [x,y]=screen(g.p),r=scaleAt(screen,g.p)
 c.fillStyle=ink;c.globalAlpha=.34*ease(g.ttl/.24)*ease(g.age/.13)
 c.beginPath();c.ellipse(x,y,r*.59,r*.122,0,0,2*PI);c.fill()
}
function splatter(c,screen,m,low,density){
 const t=m.t/m.life,f=ease(t*3.5),k=m.k*173
 const [x,y]=screen(m.p,1.02),s=scaleAt(screen,m.p)
 const [ax,ay]=screen(point3.copy(m.p).add(m.d),1.02),angle=Math.atan2(ay-y,ax-x)
 c.globalAlpha=.9*(1-t*t)*density
 for(let j=0;j<(low?6:15);j++){
  const h=k+j*13,a=angle+(rand(h)-.5)*4
  const len=s*(.12+(1-(1-t)**3)*(rand(h+2)*1.29+.11)),size=s*(.02+.06*rand(h+4))*(1-.54*t)
  c.fillStyle=j%5?ink:seal
  c.beginPath()
  c.ellipse(x+cos(a)*len,y+sin(a)*len+.31*s*t*t,size*(1.85-f*.69),size*.75,a,0,2*PI)
  c.fill()
 }
}

