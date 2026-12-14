// Historical Wumingdu schools (independent of the three combat paths).
// Cast times are in combat seconds. Each active phase samples live targets.
export const clans=[
 ['少林','镇潮钟','落钟震慑近敌，短暂护身。',8,'#a46c1d',7,.70],
 ['武当','两仪归流','阴环聚敌，阳环再震。',7,'#324a57',3,.76],
 ['丐帮','打狗棍法','两段棍影连击，接降龙十八掌。',6,'#286849',5,.90],
 ['峨眉','照雪台','寒梅绽放，缓敌并恢复 32 气血。',10,'#387c98',7,.64],
 ['逍遥','凌波微步','随方向穿阵，沿途留波，可避开来袭。',5,'#187974',1,.51],
 ['天山','雪过关','踏雪绕至敌后，寒锋定身。',7,'#4178a0',2,.62],
 ['大理','六脉神剑','六道指芒接力追击，自动转向下一目标。',8,'#644585',6,.78],
 ['星宿','寄萤','点亮至多三敌，萤火三次复燃。',8,'#597334',0,.60],
 ['明教','照夜火','向前铺火，气血不足一半时增强。',7,'#b84221',4,.69]
].map(([name,skill,desc,cd,color,pose,sec],id)=>({name,skill,desc,cd,color,pose,sec,id}))

const {sin,cos,hypot,atan2,PI,max,min}=Math
const clamp=n=>max(0,min(1,n))
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
const dist=(p,q)=>hypot(q.x-p.x,q.z-p.z)
const face=(p,q)=>atan2(q.z-p.z,q.x-p.x)
const pos=p=>({x:p.x,z:p.z})
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
const lock=(f,secs)=>{f.stun=max(f.stun,secs);f.wind=0}
const eligible=(p,f,r)=>f.hp>0&&dist(p,f)<=r+(f.boss?.32:0)

export function castClan(d){
 const p=d.p,def=clans[d.clan]??clans[2]
 if(d.finished||!p.hp||p.stun>0||d.mode===0)return false
 if(d.skillCD[9]>0){d.note('门派技调息中',.45);return false}
 if(d.act&&(d.act.charging||d.act.u<.48)){d.note('收势后再出招',.38);return false}
 const id=def.id,focus=d.nearest()
 let dir=focus?face(p,focus):p.dir
 if(id===4){const [dx,dz]=d.direction();if(dx||dz)dir=atan2(dz,dx)}
 const sec=def.sec
 d.guard=0;d.buffer=0;d.combo=0;d.window=0;d.skillCD[9]=def.cd
 d.lastMove=9;d.lastMoveAt=d.clock
 d.act={m:9,serial:++d.serial,sec,u:0,pose:def.pose,id,from:p.dir,dir,origin:pos(p),focus,step:0}
 if(id===0||id===2||id===4||id===5)p.ifr=max(p.ifr,id===0?1.08:id===2?.56:sec+.11)
 if(id===4)d.sound('dodge',.71,-1)
 return true
}
const trail=(d,a,point=a.origin,dir=a.dir,life=.54,extra={})=>
 d.push('clan',point,dir,9,life,1,{clan:a.id,...extra})

function beggar(d,a,i){
 const p=d.p,last=i===2
 trail(d,a,p,a.dir,last?.53:.30,{beat:i})
 if(!last){
  d.arc(p,a.dir,2.56,1.8,i?23:18,9,.77)
  return
 }
 d.note('降龙十八掌',.77)
 // One palm wave with eighteen scale marks. Each enemy is tested only once.
 const start=pos(p),dx=cos(a.dir),dz=sin(a.dir),seen=new Set()
 const pulse=r=>{
  for(const f of d.foes){
   if(!f.hp||seen.has(f))continue
   const x=f.x-start.x,z=f.z-start.z,along=x*dx+z*dz
   if(along<-.18||along>r+.25||Math.abs(x*dz-z*dx)>1.16+(f.boss?.28:0))continue
   seen.add(f);d.hurtEnemy(f,58,a.dir,9,1.21)
  }
 }
 pulse(1.4)
 for(let i=1;i<=6;i++)d.after(.036*i,()=>pulse(1.4+.84*i))
}

function schoolHit(d,a){
 const p=d.p,dir=a.dir,o=pos(p),target=d.nearest(),zone=(r,dmg,q)=>d.arc(o,dir,r,PI,dmg,9,q)
 switch(a.id){
  case 0:
   trail(d,a,o,0,.86)
   zone(3.13,77,1.14)
   for(const f of d.foes)if(eligible(o,f,3.13))lock(f,f.boss?.47:1.12)
   break
  case 1:
   trail(d,a,o,0,.82)
   zone(3.74,34,.78)
   for(const f of d.foes)if(eligible(o,f,3.74)){
    const back=face(f,o),v=f.boss?2:min(12,5*max(0,dist(f,o)-1))
    f.vx=cos(back)*v;f.vz=sin(back)*v
   }
   d.after(.28,()=>zone(3.04,51,1.06))
   break
  case 3:
   trail(d,a,o,0,.85)
   zone(3.32,52,.82)
   for(const f of d.foes)if(eligible(o,f,3.32))f.ice=max(f.ice,2.5)
   {const heal=min(32,p.full-p.hp);p.hp+=heal
    d.note(heal?'照雪台 · 气血 +'+heal:'照雪台 · 寒梅',.75)}
   break
  case 5:
   trail(d,a,o,dir,.47,{beat:1})
   d.arc(p,dir,2.63,1.71,86,9,1.08)
   for(const f of d.foes)if(eligible(o,f,2.63)&&Math.abs(turn(dir,face(o,f)))<=1.71){
    f.ice=max(f.ice,2.4);lock(f,f.boss?.49:1)
   }
   break
  case 6:{
   const point=i=>{
    const enemy=d.nearest(o)
    if(!enemy||dist(o,enemy)>8){
     trail(d,a,o,dir,.24,{beat:i,len:6});return
    }
    const q=face(o,enemy)
    trail(d,a,o,q,.225,{beat:i,len:dist(o,enemy)})
    d.hurtEnemy(enemy,i===5?24:16,q,9,i===5?1:i?.47:.75)
   }
   point(0)
   for(let i=1;i<=5;i++)d.after(.076*i,()=>point(i))
   break
  }
  case 7:{
   const inRange=target&&dist(o,target)<6.5
   if(!inRange){trail(d,a,o,dir,.62);break}
   const marked=d.foes.filter(f=>eligible(target,f,3.4))
    .sort((l,r)=>dist(l,target)-dist(r,target)).slice(0,3)
   const pulse=i=>{
    for(const f of marked)if(f.hp>0){
     const q=face(o,f)
     trail(d,a,f,q,i?.44:.64,{beat:i})
     d.hurtEnemy(f,i?14:40,q,9,i?.27:.78)
    }
   }
   pulse(0)
   for(let i=1;i<=3;i++)d.after(i*.54,()=>pulse(i))
   break
  }
  case 8:{
   const enraged=p.hp<p.full*.5
   trail(d,a,o,dir,.8,{enraged})
   d.arc(p,dir,3.85,1.04,enraged?94:58,9,enraged?1.23:1)
   for(const f of d.foes)if(eligible(o,f,3.85)&&Math.abs(turn(dir,face(o,f)))<=1.04)f.burn=max(f.burn,1.54)
   break
  }
 }
}

export function advanceClan(d,a,old,u){
 const p=d.p,at=t=>old<t&&u>=t
 p.dir=a.from+turn(a.from,a.dir)*smooth(u/.15)
 if(a.id===2){
  // Contacts share the three beats used by the rush pose.
  for(let i=0;i<3;i++){
   const t=[.22,.48,.76][i]
   if(at(t-.16)){
    const f=d.nearest()
    a.dir=f?face(p,f):a.dir;a.from=a.dir
    a.step=f?min(.74,max(0,dist(p,f)-1.36)):.43
   }
   const dx=a.step*(smooth((u-t+.16)/.16)-smooth((old-t+.16)/.16))
   if(dx){p.x+=dx*cos(a.dir);p.z+=dx*sin(a.dir)}
   if(at(t-.049))d.sound('swing',.63+.19*i,5)
   if(at(t))beggar(d,a,i)
  }
 }else if(a.id===4){
  a.passed??=new Set()
  const dx=4.14*(smooth((u-.035)/.75)-smooth((old-.035)/.75))
  p.x=max(-7,min(7,p.x+cos(a.dir)*dx));p.z=max(-5.4,min(5.4,p.z+sin(a.dir)*dx))
  if(at(.045)||at(.275)||at(.48)||at(.75))trail(d,a,p,0,.50)
  for(const f of d.foes)if(!a.passed.has(f)&&eligible(p,f,1.24)){
   a.passed.add(f);d.hurtEnemy(f,64,a.dir,9,.77)
  }
 }else{
  if(a.id===5&&at(.205)){
   const f=a.focus
   if(f?.hp&&dist(p,f)<=5.1){
    const l=dist(p,f)+1.14
    p.x=max(-7,min(7,p.x+l*cos(a.dir)));p.z=max(-5.4,min(5.4,p.z+l*sin(a.dir)))
    const length=dist(a.origin,p)
    trail(d,a,a.origin,face(a.origin,p),.43,{beat:0,len:length})
    a.dir=face(p,f);a.from=a.dir;p.dir=a.dir
   }
  }
  if(at(.29))d.sound('swing',.89,a.pose)
  if(at(.4))schoolHit(d,a)
 }
 if(u>=1)d.act=null
}

export {clanFX} from './clanfx'

