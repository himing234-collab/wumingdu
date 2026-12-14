import {sky} from './sky'
import {clanFX} from './clans'
import {FORM_TIME} from './awakening'
import {paint} from './paint'
import {effects,warmBrush} from './vfx'
import {ground} from './arenaGround'
import {inkWake} from './wake'
import {rig,attack,blend,cl,smooth} from './rig'
const {sin,cos,atan2,PI,max,min,abs,exp}=Math
const arcdir=(a,st)=>atan2(st*sin(a),cos(a))
const copy=p=>Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v.clone()]))
function stagger(p,f){
 if(!(f.hurt||f.dead))return
 let r=f.dead?1-f.dead/.55:1-f.hurt/f.hurtTime
 let k=f.dead?r:.26+.74*sin((r**.58)*PI)
 const y=f.dead?-.75*r:.11*k
 for(let [key,v] of Object.entries(p)){
  if(['wind','fl','fr'].includes(key))continue
  let w=key==='h'?.25:key[0]==='k'?.1:1
  v.y+=y*w;v.z-=w*k*(f.boss?.16:.35)
 }
 p.head.z-=.18*k
}
function recoil(p){
 p.wr.set(-.19,1.14,.4);p.er.set(-.41,1.1,.22);p.tip.set(.49,2.03,.68);p.c.y-=.085;p.head.y-=.08
}
export class Stage{
 constructor(canvas){
  this.cv=canvas;this.g=canvas.getContext('2d',{alpha:false})
  this.view=0;this.fx=true;this.speed=1;this.resize();this.reset()
  // Let the GPU see both stretched colour ramps and the rotated solar disc
  // during initial scene setup. Never advance the simulation or emit sound.
  const o={type:'ascend',sword:0,u:.33,time:0,W:320,H:180,x:150,y:100,S:35}
  const image=document.createElement('canvas')
  image.width=o.W;image.height=o.H
  const brush=image.getContext('2d')
  sky(brush,{...o,layer:'back'});sky(brush,{...o,layer:'front'})
  brush.translate(135,98);brush.scale(32,32)
  clanFX(brush,{clan:2,beat:2,dir:.2,u:.47,st:.51})
  this.g.drawImage(image,0,0)
  this.g.drawImage(this.bg,0,0)
 }
 reset(){this.ox=0;this.oz=0;this.last=null;this.snap=null;this.seq=null;this.hist=[];this.rot=0;this.wind=0;this.zoom=1}
 resize(){
  const d=min(1.75,devicePixelRatio,2200/innerWidth)
  this.W=this.cv.width=Math.round(innerWidth*d);this.H=this.cv.height=Math.round(innerHeight*d)
  this.d=d;this.bg=ground(this.W,this.H)
 }
 draw(game,dt){
  const g=this.g,W=this.W,H=this.H,p=game.p,a=game.act,t=game.clock
  const target=game.nearest(),form=game.armor>0&&game.sword<10
  const duration=FORM_TIME-game.armor,empowered=form?smooth(duration/.24)*smooth(game.armor/.27):0
  let tilt=[.565,.82,.185][this.view],st=sin(tilt)
  const crowd=game.mode===2
  let s=[.148,.112,.186][this.view]
  if(crowd)s*=.84
  const seal=this.fx&&game.sword===0&&game.events.find(e=>e.type==='special')
  const timeline=this.fx&&game.scene,progress=timeline?cl((t-timeline.start)/timeline.life):0
  const pulse=sin(progress*PI)**2
  const focus=timeline?.type==='ascend'?.094*pulse:-.091*pulse
  const S=min(H*s,W*(crowd?.094:.135))*(1+focus)
  const mix=1-exp(-dt*6.8),look=target?min(.43,1.85/(.15+Math.hypot(p.x-target.x,p.z-target.z))):0
  this.ox+=(p.x+(target?(target.x-p.x)*look:0)-this.ox)*mix
  this.oz+=(p.z+(target?(target.z-p.z)*look:0)-this.oz)*mix
  let shake=this.fx?game.knock*S*.52:0
  const X=W*.5-S*this.ox+shake*sin(t*176),Y=H*(game.mode===3?.623:.565)-S*st*this.oz+shake*cos(t*133)
  const proj=b=>[X+b.x*S,Y+b.z*st*S]
  g.drawImage(this.bg,0,0)
  const backdrop=timeline?{layer:'back',type:timeline.type,sword:game.sword,u:progress,time:t,W,H,x:X+p.x*S,y:Y+p.z*st*S,S}:null
  if(backdrop)sky(g,backdrop)
  for(let n=0;n<44;n++){
   const u=(n*.619+t*.013)%1,v=(n*.412+.018*t)%1
   let x=u*W-this.ox*S*.38,y=v*H-this.oz*S*st*.35
   g.fillStyle=n%6?'#1f29272b':'#ac281c78'
   g.beginPath();g.ellipse((x+W)%W,(y+H)%H,.041*S,.007*S,sin(n+t),0,PI*2);g.fill()
  }
  const dofx=(e,u,scale=1)=>{
   const [x,y]=proj(e)
   if(x< -S*4||x>W+S*4||y< -S*5||y>H+S*5)return
   g.save();g.translate(x,y);g.scale(S*scale,S*scale)
   const render=e.type==='clan'?clanFX:effects
   render(g,{...e,st,sword:e.enemy?7:game.sword,school:game.school,u,time:t,angle:e.type==='special'&&[0,3,4].includes(game.sword)?0:arcdir(e.dir,st)})
   g.restore()
  }
  if(this.fx){
   // Keep the seal behind the hero, even at the apex of the twin dragons.
   for(let e of game.events)if(e===seal||['dash','armor'].includes(e.type))dofx(e,e.t/e.life)
   if(game.ward>0)dofx({type:'ward',move:8,dir:0,seed:22,power:game.ward,x:p.x,z:p.z},.18)
   if(game.sword===0&&a&&(a.m===4||a.m===8)&&a.u<.4)
    dofx({type:'gather',move:a.m,dir:0,seed:a.serial,power:1,x:p.x,z:p.z},a.u/.4)
   if(game.armor>0){
    if(!form)dofx({type:'armor',move:7,dir:0,seed:2,power:.49,x:p.x,z:p.z},.2+.04*sin(t*8),.64)
    else{
     // A thin seal leaves the robe and the enemy's telegraph readable.
     g.save();g.translate(...proj(p));g.scale(S,S*st);g.rotate(t*.78)
     const r=.67+.043*sin(5*t)
     g.strokeStyle=game.w.color;g.lineWidth=.024;g.globalAlpha=.71*empowered
     g.beginPath();g.arc(0,0,r,0,2*PI*game.armor/FORM_TIME);g.stroke()
     g.beginPath();g.arc(0,0,r*.89,0,PI*2);g.lineWidth=.008;g.stroke()
     g.fillStyle=game.w.color;g.beginPath()
     for(let j=0;j<10;j++){g.rotate(PI*.2);g.moveTo(r+.092,0);g.lineTo(r,-.024);g.lineTo(r-.05,0);g.lineTo(r,.024);g.closePath()}
     g.fill();g.restore()
    }
   }
   if(p.move){
    if(this.hist.length===0||t-this.hist[0].t>.011)this.hist.unshift({x:p.x,z:p.z,t})
    this.hist=this.hist.filter(q=>t-q.t<.42)
    inkWake(g,...proj(p),S,this.hist.map(q=>[q.x-p.x,q.z-p.z]),tilt,t,1)
   }else this.hist=[]
  }
  const actor=(b,isPlayer,clone=false)=>{
   const [x,y]=proj(b),boss=b.boss,scale=S*(boss?1.22:isPlayer?1+(clone?0:.092*empowered):.94)
   let po,dir=b.dir,alpha=1,wind=0
   if(clone){
    po=attack(b.m,cl(b.t/b.sec),t,game.sword,2)
    alpha=min(b.m===7?.53:.82,sin(PI*b.t/b.sec)*1.5);wind=.87
   }else if(!isPlayer){
    if(b.wind>0){
     let v=1-b.wind/b.windMax
     g.save();g.translate(x,y);g.scale(S,S*st);g.rotate(dir)
     let r=b.boss?2.95:1.84
     g.fillStyle='#b6321a25';g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-1.52,1.52);g.closePath();g.fill()
     g.fillStyle='#a8292044';g.beginPath();g.moveTo(0,0);g.arc(0,0,r*v,-1.52,1.52);g.closePath();g.fill()
     g.strokeStyle='#b43723';g.lineWidth=.018;g.stroke();g.restore()
     po=attack(boss?4:0,.04+.21*v,t,3,1)
    }else if(b.recover>0)po=attack(boss?4:0,.32+.68*(1-b.recover/.37),t,3,1)
    else po=rig(b.move?0:-1,b.run,t+b.index)
    stagger(po,b)
    if(b.dead)alpha=b.dead/.55
   }else{
    const seq=a?.serial??(p.move?'run':game.guard?'guard':'wait')
    if(seq!==this.seq){this.seq=seq;this.snap=this.last;this.snapT=t}
    po=a?(a.m===-1?rig(1,a.u,t):attack(a.pose??a.m,a.u,t,game.sword,game.school,a.chain,empowered)):rig(b.move?0:-1,b.run,t)
    if(game.guard)recoil(po)
    if(p.stun>0)stagger(po,{hurt:p.stun,hurtTime:.18})
    const v=(t-this.snapT)/(a?.m===5?.055:.082)
    if(v<1&&this.snap)po=blend(copy(this.snap),po,smooth(v))
    this.last=po
    this.rot+=atan2(sin(dir-this.rot),cos(dir-this.rot))*min(1,dt*11)
    this.wind+=((b.move||a?.m===-1?1:a?.m>=0?.59:.12)-this.wind)*min(1,dt*8)
    wind=this.wind+.14*empowered
   }
   if(crowd&&isPlayer&&!clone){
    g.save();g.translate(x,y);g.scale(S,S*st)
    g.strokeStyle='#94271c';g.lineWidth=.024;g.beginPath();g.arc(0,0,.57,.26,2.91);g.stroke()
    g.restore()
   }
   paint(g,po,x,y,scale,dir,tilt,t,false,[],alpha,b.move||false,0,wind,isPlayer?atan2(sin(dir-this.rot),cos(dir-this.rot)):0,{sword:game.sword,school:game.school,enemy:!isPlayer,boss,clone,divine:form&&isPlayer&&!clone?game.sword:undefined,divineTime:duration})
   if(b.flash>0&&this.fx){
    g.save();g.globalAlpha=min(.82,b.flash*6)
    g.fillStyle='#a91c10'
    for(let i=0;i<7;i++){
     g.beginPath();g.ellipse(x+(po.c.z*cos(dir)+.125*sin(i*8))*scale,y+(-po.c.y*cos(tilt)+po.c.z*sin(dir)*st+.125*cos(i*5))*scale,.036*scale,.079*scale,i,0,7);g.fill()
    }g.restore()
   }
   if(!isPlayer&&!boss&&!b.dead&&b.hp<b.full){
    g.fillStyle='#22232888';g.fillRect(x-.36*scale,y-1.97*scale,.72*scale,.032*scale)
    g.fillStyle=b.ice?'#3a778a':'#96281c';g.fillRect(x-.36*scale,y-1.97*scale,.72*scale*b.hp/b.full,.032*scale)
   }
  }
  let batch=[...game.foes.filter(f=>f.hp||f.dead),p,...game.ghosts]
  batch.sort((a,b)=>a.z-b.z)
  for(let b of batch)actor(b,b===p||!!b.sec,!!b.sec)
  if(this.fx){
   for(let e of game.events)if(e!==seal&&!['dash','armor','hit'].includes(e.type))dofx(e,e.t/e.life)
   for(let q of game.shots)if(q.t>.045)dofx({...q,type:'wave',move:q.m,power:q.scale,seed:3},.22+(q.t*.6)% .55,q.scale)
   // In a packed fight, reserve the elaborate ink burst for the closest
   // contacts. Other victims still flash, recoil, and get short sparks.
   let impacts=0
   for(let e of game.events)if(e.type==='hit'){
    if(!crowd||e.enemy||impacts++<3)dofx(e,e.t/e.life)
    else{
     const [x,y]=proj(e),u=e.t/e.life
     g.save();g.translate(x,y-S*.87);g.scale(S,S);g.rotate(e.seed)
     g.globalAlpha=(1-u)*.94;g.fillStyle=game.w.color;g.strokeStyle='#fffbe5'
     g.beginPath()
     for(let j=0;j<6;j++){
      g.rotate(1.047);g.moveTo(.18*u,-.032);g.lineTo(.3+.29*u,0);g.lineTo(.18*u,.028)
     }
     g.fill();g.lineWidth=.008;g.stroke();g.restore()
    }
   }
   if(backdrop){backdrop.layer='front';sky(g,backdrop)}
   if(a?.charging)dofx({...p,dir:a.dir,type:'charge',move:6,power:a.charge,seed:2},a.charge)
  }
 }
}
