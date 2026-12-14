import {incarnation,FORM_TIME,formContact,formCast,formPower} from './awakening'
import {castClan,advanceClan} from './clans'
import {swords,sects,lengths,defaultSword,names} from './catalog'
import {smooth,cl,cycle,runSpeed} from './rig'
const {sin,cos,abs,max,min,hypot,PI,atan2}=Math
const delta=a=>atan2(sin(a),cos(a)),dist=(p,q)=>hypot(q.x-p.x,q.z-p.z),angle=(p,q)=>atan2(q.z-p.z,q.x-p.x)
function body(x,z,hp,dir){return {x,z,hp,full:hp,dir,run:0,stun:0,flash:0,vx:0,vz:0,move:false,dead:0,ifr:0,burn:0,ice:0,wind:0}}
const split=[.22,.48,.76],single=[.4]
const skills=['KeyQ','KeyE','KeyR','KeyF','KeyG']
const timers=['window','buffer','guard','counter','ward','dodge','msgTime','hitWindow']
const cancelAt=m=>m===5?.8:m===9?.95:m<5?.48:.62
export class Duel{
 constructor(mode=0,sword=defaultSword,school=1,sound=()=>{},clan=2){
  this.clan=clan;this.scene=null;this.pending=null;this.form=incarnation[sword]
  this.sound=sound;this.mode=mode;this.sword=sword;this.school=school;this.w=swords[sword];this.s=sects[school]
  this.clock=0;this.serial=0;this.events=[];this.queue=[];this.shots=[];this.ghosts=[];this.victims=[]
  this.p=body(-1.25,.28,160,-.23);this.foes=[];this.act=null;this.hold=0
  this.knock=0;this.stall=0;this.combo=0;this.window=0;this.hits=0;this.energy=mode<2?100:0;this.skillCD=Array(10).fill(0)
  this.guard=0;this.counter=0;this.ward=0;this.armor=0;this.keys=new Set();this.wait=0;this.msg='';this.msgTime=0;this.buffer=0;this.dodge=0;this.demoNext=.25;this.demoEnd=0
  this.total=0;this.score=0;this.finished='';this.lastMove=-1;this.lastMoveAt=-1;this.swings=0
  this.populate()
 }
 populate(){
  const points=this.mode===2?[[1,-.5],[2.9,-1.1],[4.5,1.8],[-3,-3.1],[1.45,3.7],[-4.8,1.7],[-.1,-4.6],[4,-3.4]]:this.mode===3?[[1.72,-.46]]:[[.88,-.21]]
  this.total=points.length
  this.foes=points.map(([x,z],i)=>({...body(x,z,this.mode===3?920:this.mode===2?100:400,angle({x,z},this.p)),boss:this.mode===3,cd:.64+.19*i,index:i}))
 }
 note(str,d=1){this.msg=str;this.msgTime=d}
 nearest(origin=this.p){let best=null,r=1e6;for(let f of this.foes)if(f.hp>0&&dist(origin,f)<r){best=f;r=dist(origin,f)}return best}
 push(type,from,dir,move,life,power=1,extra={}){
  this.events.push({type,x:from.x,z:from.z,dir,move,life,t:0,power,seed:++this.serial,...extra})
  if(this.events.length>65)this.events.shift()
 }
 after(delay,fn){this.queue.push({delay,fn})}
 input(code){
  if(this.finished||this.mode===0)return
  this.keys.add(code)
  if(code!=='KeyJ')this.pending=null
  if(code==='KeyJ'){this.buffer=.29;if(!this.act&&!this.guard)this.start(this.combo);return}
  if(code==='Space'&&this.dodge<=0&&(!this.act||this.act.u>.5||this.act.charging)){
   const [dx,dz]=this.direction()
   this.p.dir=dx||dz?atan2(dz,dx):this.p.dir
   this.act={m:-1,u:0,sec:.43,dir:this.p.dir,serial:++this.serial}
   this.p.ifr=.34;this.dodge=this.armor&&this.sword===9?.37:.55;this.guard=0;this.p.stun=0;this.buffer=0
   this.push('dash',this.p,this.p.dir,5,.34,.77)
   this.sound('dodge',.55,-1);return
  }
  if(code==='KeyK'&&(!this.act||this.act.u>.56)){
   this.act=null;this.guard=.42;this.counter=0;this.buffer=0
   let v=this.nearest();if(v)this.p.dir=angle(this.p,v)
   this.sound('guard',.45,-1);this.push('guard',this.p,this.p.dir,0,.42,.46);return
  }
  const idx=skills.indexOf(code)
  if(idx>=0){
   if(this.act?.charging)return
   const a=this.act
   if(a&&a.u<cancelAt(a.m)||this.p.stun>0){
    // Preserve the most recent command without spending energy in advance.
    this.pending={move:5+idx,ttl:.225}
    return
   }
   this.cast(5+idx)
  }
 }
 cast(m){
  if(m===9)return castClan(this)
  return this.start(m)
 }
 release(code){this.keys.delete(code);if(code==='KeyE'&&this.act?.charging)this.fire()}
 fire(){
  let a=this.act;if(!a?.charging)return
  a.charging=false;a.u=.11;this.skillCD[6]=3.4
  this.sound('release',a.charge,6)
 }
 direction(){let has=k=>+this.keys.has(k);return [has('KeyD')-has('KeyA'),has('KeyS')-has('KeyW')]}
 start(m){
  if(this.p.stun>0||this.finished)return false
  if(this.skillCD[m]>0){this.note('调息中',.45);return false}
  if(m===8&&this.energy<100){this.note('剑意未满 · 命中敌人或格挡蓄积');return false}
  if(m===8)this.energy=0
  const w=this.w,s=this.school,p=this.p,target=this.nearest(),dir=target&&dist(p,target)<(m>=5||s===0?10:4.7)?angle(p,target):p.dir
  const riposte=m<5&&this.counter>0
  if(riposte){m=4;this.counter=0;this.note('弹反 · '+names(this.sword,this.school)[4])}
  this.guard=0;this.buffer=0;this.lastMove=m;this.lastMoveAt=this.clock
  const rhythm=[1,.96,1.02,1,1.12][m%5]+.046*sin((this.sword+1)*(m+1))
  const sec=lengths[m]*w.tempo*rhythm*(s===1?.96:s===2?1.015:1.05)
  let step=m<5?[.39,.39,.66,.41,.68][m]*(s===1?1.34:s===0?.23:.9):0
  if(target)step=min(step,max(0,dist(p,target)-1.35))
  if(m===5)step=[2.4,4.25,3.1][s]*w.reach
  if(m===8&&this.sword===7)step=min(6,(target?dist(p,target):2.4)+.63)
  this.act={m,dir,sec,u:0,step,from:p.dir,serial:++this.serial,riposte,charging:m===6,charge:0}
  if(m>=5){
   this.combo=0;this.window=0;this.skillCD[m]=[2.85,0,18,1.2][m-5]
   if(m===7){
    this.armor=FORM_TIME;p.ifr=.52
    this.scene={type:'ascend',start:this.clock,life:1.12}
    this.note(this.sword===10?'墨守 · '+this.s.skills[2]:'请神 · '+this.form.name,.95)
    this.sound('ascend',1,7)
   }
   if(m===8){
    this.scene={type:'ultimate',start:this.clock,life:1.65}
    this.sound('ultimate',1,8)
   }
   if(m===5||m===8)p.ifr=sec*.86
  }
  if(m===6)this.sound('charge',0,6)
  return true
 }
 hurtEnemy(f,damage,dir,m,amount=1,style=''){
  if(!f||f.hp<=0||this.finished)return
  const boss=f.boss,p=this.p,weight=m<5?[.27,.4,.56,.78,1][m]:m===8?1:.74
  let strength=weight*amount*(this.sword===0&&m===4?1.19:1)
  const strong=strength>.85
  if(this.ultSet&&m===8&&amount>=.4)this.ultSet.add(f)
  f.hp=max(0,f.hp-Math.round(damage*(this.armor>0&&this.school===1?1.42:1)))
  f.flash=.12;f.recoil=dir;f.hurtTime=.22+.19*strength;f.hurt=f.hurtTime
  if(!boss||strong||style==='guard'){
    f.stun=max(f.stun,(.14+.18*strength)*(boss?.74:1));f.wind=0;f.cd=max(f.cd,.38)
  }
  const force=(.86+3.5*strength**2)*(boss?.36:1)*(m===8&&this.sword===3?3.6:1)
  f.vx=cos(dir)*force;f.vz=sin(dir)*force
  if(this.armor>0&&m<5&&amount>=.75)formContact(this,f,m,dir)
  this.hits++;this.hitWindow=1.35
  this.energy=min(100,this.energy+(m===8?0:boss?13:8))
  this.push('hit',f,dir,m,.27+weight*.18,strength,{heavy:strong})
  if(amount>=.75){
   this.knock=max(this.knock,strength*.103)
   // One impact accent per beat, independent of how many targets it touches.
   if(this.clock-(this.lastAccent??-1)>.085){
    this.stall=max(this.stall,min(.054,(m<5?[.008,.014,.021,.029,.045][m]:m===8?.032:.018)*amount))
    this.lastAccent=this.clock
   }
   if(this.clock-(this.lastSound??-1)>.048){this.sound('hit',strength,m);this.lastSound=this.clock}
  }
  if(!f.hp){
   if(this.mode<2){f.hp=f.full;this.note('墨偶复原',.6)}
   else{this.score++;f.dead=.55;this.push('hit',f,dir,m,.55,1,{heavy:true})}
  }
 }
 arc(o,a,length,spread,damage,m,amount=1,style=''){
  for(const f of this.foes){
   if(f.hp<=0)continue
   if(dist(o,f)<=length+(f.boss?.32:0)&&abs(delta(angle(o,f)-a))<=spread)
    this.hurtEnemy(f,damage,angle(o,f),m,amount,style)
  }
 }
 wave(o,dir,m,dmg,range=9,width=.94,scale=1,back=false){
  this.shots.push({x:o.x,z:o.z,dir,m,dmg,range,width,scale,back,speed:9.6/this.w.tempo,seen:new Set(),t:0})
 }
 echo(origin,dir,m,dmg,i){
  const a=dir+(i===0?1:-1)*PI/2,r=i<0?1.72:1.08
  const copy={x:origin.x+r*cos(a),z:origin.z+r*sin(a),dir:dir+(i===0?-.46:.46),m,t:0,sec:.45}
  if(m===7){
   // Open the two silhouettes away from the robe during the descent.
   copy.x=origin.x+(i?1:-1)*1.36;copy.z=origin.z-.53
   copy.dir=dir+(i?-.14:.14)
  }
  this.ghosts.push(copy)
  this.after(.18,()=>{
    this.push('swing',copy,copy.dir,m,.3,.56)
    if(m===6)this.wave(copy,copy.dir,m,dmg,8,.8,.8)
    else this.arc(copy,copy.dir,2.95,1.65,dmg,m,.48)
  })
 }
 unique(o,dir){
  const m=8,actor=this.p
  this.push('special',o,dir,8,1.02,1,{heavy:true})
  // Preserve the original centre and trajectory, then reach missed enemies
  // once with the screen-wide wake. Damage is independent of resolution.
  const struck=this.ultSet=new Set()
  this.after(.47,()=>{
   for(const f of this.foes)if(f.hp>0&&!struck.has(f)){
    this.hurtEnemy(f,Math.round(53*this.w.power),angle(o,f),8,.82,'sky')
   }
   this.ultSet=null
  })
  const zone=(r,d)=>this.arc(o,dir,r,PI,d,m,1.12)
  switch(this.sword){
   case 0:{
    // The arrest and the descending seal are two spatial tests. A late
    // arrival can take the second impact even if the opening pulse missed.
    this.arc(o,dir,3.8,PI,62,m,.79)
    for(let f of this.foes)if(f.hp>0&&dist(o,f)<3.8){f.stun=1.55;f.wind=0}
    this.after(.33,()=>this.arc(o,dir,4.12,PI,126,m,1.35))
    break
   }
   case 10:
    zone(2.9,98);this.ward=3;this.note('留白 · 可抵挡一次来袭',.84);break
   case 1:this.wave(o,dir,m,142,10,1.65,1.44);break
   case 2:this.wave(o,dir,m,88,9,1.33,1.36);break
   case 3:zone(3.25,173);break
   case 4:for(let i=0;i<7;i++)this.after(.087*i,()=>{let left=this.foes.filter(f=>f.hp&&dist(f,o)<7);let f=left[i%left.length];if(f)this.hurtEnemy(f,29,angle(o,f),m,.45)});break
   case 5:this.wave(o,dir,m,92,4.7,1.26,1.1,true);break
   case 6:for(let i of [-1,1])this.wave(o,dir+i*.14,m,78,7,1.32,1);break
   case 7:this.arc(o,dir,2.44,PI,this.foes.filter(f=>f.hp>0&&dist(f,o)<3).length===1?218:147,m,1.32);break
   case 8:this.after(.28,()=>{zone(3.72,152);for(let f of this.foes)if(dist(o,f)<3.72)f.stun=1.65});break
   case 9:zone(3.1,89);this.after(.31,()=>{const f=this.nearest(actor);if(f&&dist(f,o)<6){this.push('swing',f,dir+PI,8,.4,.92);this.hurtEnemy(f,117,dir+PI,8,1)}});break
  }
 }
 connect(a,i){
  const {dir,m,charge}=a,o={x:this.p.x,z:this.p.z},s=this.school,w=this.w,amp=m<5?(m+1)/5:1
  this.swings++
  if(m===8){this.unique(o,dir);return}
  if(m===7){
   this.push('armor',o,dir,7,.88,1);this.arc(o,dir,max(2.25,2.34*w.reach),PI,35*w.power,7)
   if(s===2)for(let k=0;k<2;k++)this.echo(o,dir,7,18,k)
   return
  }
  if(m===6){
   const dam=(31+charge*62)*w.power
   this.wave(o,dir,m,dam,6+charge*5,.86+charge*.5,.86+charge*.5)
   if(s===0&&charge>.68)for(let v of [-1,1])this.wave(o,dir+v*.34,m,dam*.52,7.4,1,.81)
   if(s===1)this.arc(o,dir,1.75+charge,1.42,dam*.61,m)
   if(s===2)for(let k=0;k<2;k++)this.echo(o,dir,6,dam*.45,k)
   return
  }
  if(this.armor&&m<5)formCast(this,o,dir,m)
  const heaven=this.sword===0&&m===4
  let damage=formPower(this,m)*(heaven?1.32:1)*(m===5?24:[14,18,23,29,44][m])*w.power*(a.riposte?2.18:1)
  if(s===0){
   this.wave(o,dir,m,damage*.97,7.2+amp, (heaven?1.5:.93)+.3*amp,.78+.32*amp)
   if(this.armor>0||m===4)for(let v of [-1,1])this.wave(o,dir+v*.33,m,damage*.39,6.8,.76,.68)
  }else{
   this.arc(o,dir,(m===5?2.75:heaven?(this.armor?3.35:2.96):2.24+.33*amp)*w.reach,m===3||m===5||a.riposte||heaven&&this.armor?PI:heaven?2.04:m===2?.81:1.64,damage*(s===1?1.24:.84),m,1,a.riposte?'guard':'')
   if(s===2){this.echo(o,dir,m,damage*.51,i%2);if(this.armor>0||m===4)this.echo(o,dir,m,damage*.45,1)}
  }
 }
 advanceMove(dt){
  const a=this.act,p=this.p,w=this.w
  if(!a)return
  if(a.charging){
   a.charge=min(1,a.charge+dt/1.03);a.u=.15*min(1,a.charge*6)
   if(!this.keys.has('KeyE'))this.fire()
   return
  }
  const {m}=a,old=a.u,u=a.u=min(1,old+dt/a.sec)
  if(m===9){advanceClan(this,a,old,u);return}
  if(m===-1){
   let d=2.62*(smooth(u/.79)-smooth(old/.79));p.x+=d*cos(a.dir);p.z+=d*sin(a.dir)
   if(u===1)this.act=null
   return
  }
  // Latch the transition once, so releasing a button during follow-through
  // does not warp the current pose. A single tap still settles into idle.
  if(m<4&&old<.695&&u>=.695)a.chain=!!(this.mode===0||this.keys.has('KeyJ')||this.buffer)
  p.dir=a.from+delta(a.dir-a.from)*smooth(u/.22)
  if(m===5){
   let leg=0
   for(let f of split){
    if(old<=f-.16&&u>f-.16){
     let target=this.nearest()
     if(target){a.dir=angle(p,target)+(this.school===1?(leg%2?-.22:.22):0);a.from=p.dir}
     p.dir=a.dir;this.push('dash',p,a.dir,m,.24,1)
    }
    const d=a.step/3*(smooth((u-f+.16)/.17)-smooth((old-f+.16)/.17))
    p.x+=d*cos(a.dir);p.z+=d*sin(a.dir);leg++
   }
  }else{
   const d=a.step*(smooth((u-.14)/.26)-smooth((old-.14)/.26))
   p.x+=d*cos(a.dir);p.z+=d*sin(a.dir)
  }
  for(let [i,point] of (m===5?split:single).entries()){
   const lead=m===5?.049:.112
   if(m!==6&&old<point-lead&&u>=point-lead)this.sound('swing',m<5?.26+.13*m:m===5?.73+.135*i:1,m)
   if(old<point-lead&&u>=point-lead&&m!==7&&m!==8)this.push('swing',p,a.dir,m,m===5?.234:.27+.018*m,m<5?.21+.19*m:1,{heavy:m>=4})
   if(old<point&&u>=point)this.connect(a,i)
  }
  if(u>=1){
   this.act=null
   if(m<5){this.combo=(m+1)%5;this.window=.4}
   if(this.mode===0&&m===4)this.demoEnd=.92
  }
 }

 projectiles(dt){
  for(let q of this.shots){
    let d=q.speed*dt
    q.x+=d*cos(q.dir);q.z+=d*sin(q.dir);q.range-=d;q.t+=dt
    for(let f of this.foes){
     if(!f.hp||q.seen.has(f))continue
     const x=f.x-q.x,z=f.z-q.z
     if(abs(x*cos(q.dir)+z*sin(q.dir))>.39+(f.boss?.2:0)||abs(z*cos(q.dir)-x*sin(q.dir))>q.width)continue
     q.seen.add(f)
     this.hurtEnemy(f,q.dmg,q.dir,q.m,q.m===4?1.1:q.scale)
     if(q.m===8&&this.sword===1){f.ice=3;this.p.hp=min(this.p.full,this.p.hp+19)}
     if(q.m===8&&(this.sword===2||this.sword===6))f.burn=3
    }
    if(q.range<=0&&q.back){q.back=false;q.range=6;q.dir=angle(q,this.p);q.seen.clear()}
  }
  if(this.shots.length)this.shots=this.shots.filter(q=>q.range>0)
 }
 incoming(f){
  let p=this.p,range=f.boss?2.95:1.84
  this.push('swing',f,f.dir,f.boss?4:0,.35,.68,{enemy:true})
  if(!p.hp||p.ifr>0||dist(f,p)>range||abs(delta(angle(f,p)-f.dir))>1.52)return
  if(this.guard>0||this.ward>0){
   if(!this.guard)this.ward=0
   p.ifr=.3;this.counter=.88;this.guard=0;this.energy=min(100,this.energy+26)
   this.push('guard',p,p.dir,0,.41,1);this.note('格挡成功 · 按 J 反击',.88)
   this.stall=.056;this.sound('block',1,-1);f.stun=.52;return
  }
  let dmg=(f.boss?22:9)*(this.armor>0?[.45,.2,.39][this.school]:1)
  p.hp=max(0,p.hp-Math.ceil(dmg));p.ifr=.44;p.flash=.17
  if(this.armor<=0){
   p.stun=.18;this.act=null;this.combo=0;p.vx=cos(f.dir)*2.5;p.vz=sin(f.dir)*2.5
  }
  this.knock=.078;this.stall=.041
  this.push('hit',p,f.dir,1,.29,.8,{enemy:true});this.sound('hurt',.76,-1)
 }
 ai(f,dt){
  if(f.stun>0||f.hp<=0)return
  let p=this.p,l=dist(f,p),reach=f.boss?2.31:1.34
  f.cd-=dt
  if(f.wind>0){
   f.wind=max(0,f.wind-dt)
   if(!f.wind){
    this.incoming(f);f.cd=f.boss?.88:1.12+.17*(f.index%3);f.recover=.37
   }
   return
  }
  if(f.recover>0){f.recover-=dt;return}
  f.dir=angle(f,p)
  if(l>reach){
   let d=dt*(f.boss?2.21:1.57)*(f.ice>0?.35:1)
   f.x+=d*cos(f.dir);f.z+=d*sin(f.dir);f.move=true;f.run=(f.run+d/2.55)%1
  }else if(f.cd<=0&&this.foes.filter(e=>e.wind>0).length<2)f.wind=f.windMax=f.boss?.72:.58
 }
 tick(dt){
  if(this.finished)return
  this.armor=max(0,this.armor-dt)
  if(this.armor<1e-8)this.armor=0
  if(this.stall>0){this.stall=max(0,this.stall-dt);dt*=.14}
  if(this.scene&&this.clock-this.scene.start>=this.scene.life)this.scene=null
  if(this.pending){
   const cmd=this.pending
   cmd.ttl-=dt
   if(cmd.ttl<0)this.pending=null
   else if(!this.p.stun&&(!this.act||this.act.u>=cancelAt(this.act.m))){
    this.pending=null
    this.cast(cmd.move)
   }
  }
  this.clock+=dt
  let p=this.p
  for(let k of timers)this[k]=max(0,(this[k]||0)-dt)
  this.knock=max(0,this.knock-dt*.83)
  if(!this.hitWindow)this.hits=0
  if(!this.window&&!this.act)this.combo=0
  for(let i=0;i<this.skillCD.length;i++)this.skillCD[i]=max(0,this.skillCD[i]-dt)
  const actors=[p,...this.foes],friction=Math.exp(-8*dt)
  for(let e of actors){
   e.flash=max(0,e.flash-dt);e.stun=max(0,e.stun-dt);e.ifr=max(0,e.ifr-dt);e.ice=max(0,e.ice-dt)
   e.move=false;e.hurt=max(0,(e.hurt||0)-dt);e.dead=max(0,e.dead-dt)
   e.x+=e.vx*dt;e.z+=e.vz*dt;e.vx*=friction;e.vz*=friction
   if(e.burn>0){
    let k=Math.floor(e.burn*2);e.burn=max(0,e.burn-dt)
    if(k>Math.floor(e.burn*2))this.hurtEnemy(e,10,e.recoil,8,.16)
   }
  }
  if(this.mode===0){
   if(this.demoEnd>0){
    this.demoEnd-=dt
    if(this.demoEnd<=0){
     this.p=body(-1.25,.28,160,-.23);this.populate();this.combo=0;this.hits=0;this.demoNext=.18;this.lastMove=-1
    }
   }else if(!this.act){
    this.demoNext-=dt
    if(this.demoNext<=0)this.start(this.combo)
   }
  }else if(!this.act&&!this.guard&&p.stun<=0){
   if(this.buffer||this.keys.has('KeyJ'))this.start(this.combo)
   else{
    const [dx,dz]=this.direction()
    if(dx||dz){
     const a=atan2(dz,dx),v=runSpeed*dt*(this.armor&&this.sword===9?1.25:1)
     p.dir+=delta(a-p.dir)*min(1,23*dt);p.move=true;p.run=(p.run+v/(cycle*runSpeed))%1
     p.x+=cos(a)*v;p.z+=sin(a)*v
    }
   }
  }
  this.advanceMove(dt)
  for(let e of this.events)e.t+=dt
  if(this.events.length)this.events=this.events.filter(e=>e.t<e.life)
  for(let c of this.ghosts)c.t+=dt
  if(this.ghosts.length)this.ghosts=this.ghosts.filter(c=>c.t<c.sec)
  for(let q of this.queue)q.delay-=dt
  if(this.queue.length){
   const tasks=this.queue.filter(q=>q.delay<=0)
   if(tasks.length){
    this.queue=this.queue.filter(q=>q.delay>0)
    for(let task of tasks)task.fn()
   }
  }
  this.projectiles(dt)
  for(const f of this.foes){
   if(!f.hp)continue
   if(this.mode>=2)this.ai(f,dt)
   else{
    f.dir=angle(f,p)
    if(this.mode===1&&dist(f,p)>2.24&&!f.stun&&!f.hurt){
     f.move=true;f.x+=cos(f.dir)*1.6*dt;f.z+=sin(f.dir)*1.6*dt;f.run=(f.run+.84*dt)%1
    }
   }
   for(let other of actors){
    if(other===f||!other.hp)continue
    // Lingbo crosses the formation. Keep enemy-to-enemy spacing intact.
    if(other===p&&this.act?.m===9&&this.act.id===4)continue
    let r=dist(other,f),space=f.boss?1:.8
    if(r<space){
     const a=angle(other,f),d=(space-r)*min(1,dt*18)
     f.x+=d*cos(a);f.z+=d*sin(a)
    }
   }
  }
  for(let e of actors){
   e.x=max(-7,min(7,e.x));e.z=max(-5.4,min(5.4,e.z))
  }
  if(!p.hp)this.finished='惜败'
  else if(this.score>=this.total&&this.mode>=2){
   if((this.wait+=dt)>.62)this.finished='破阵'
  }
  if(this.mode===1&&!this.act&&this.energy<100)this.energy=min(100,this.energy+dt*12)
 }
}


