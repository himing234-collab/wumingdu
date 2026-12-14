import {Vector3,Quaternion} from 'three'
const {min,max,abs}=Math
function ramp(x){x=max(0,min(1,x));return x*x*(3-2*x)}
// Retarget clip-space feet to short-lived anchors in world coordinates.
// No actor position or combat direction is changed by this pass.
export function makeSupport({root,rig,body,head,feet,arms,upper,lower,tails,lamp,sword,twin,bell,bone},hero){
 const u=root.userData,anchors=[new Vector3(),new Vector3()],pinned=[false,false]
 const point=new Vector3(),delta=new Vector3(),q=new Quaternion(),origin=new Vector3()
 const joints=[rig,body,head,...arms.flat(),...feet,lamp,...tails.flat(),sword,twin,bell].filter(Boolean)
 const last=joints.map(()=>new Quaternion()),source=joints.map(()=>new Quaternion())
 const positions=[rig,body,...feet,...upper,...lower],cache=positions.map(()=>new Vector3()),from=positions.map(()=>new Vector3())
 let prev='',remaining=0,span=0
 function reset(){
  prev='';remaining=0;pinned.fill(false)
  u.renderDelta=undefined;u.started=undefined;u.bank=0;u.travelFront=1;u.travelSide=0;u.hitSide=0;u.hitFront=1
 }
 function apply(a,p,move){
  const dt=u.renderDelta
  if(dt===undefined)return
  const switchPose=prev!==a
  if(switchPose&&prev&&hero){
   // Blend from the last visible pose. The blend must be over before
   // the next keyed hit, including the fastest attacks.
   span=remaining=a==='hurt'?.034:a==='idle'?.088:a==='dash'?.047:
    a==='guard'||a==='counter'?.043:min(.073,(move?.contact||.35)*(u.actionDuration||.3)*.72)
   for(let j=0;j<joints.length;j++)source[j].copy(last[j])
   for(let j=0;j<positions.length;j++)from[j].copy(cache[j])
  }
  prev=a
  if(remaining>0&&dt>=0){
   remaining=max(0,remaining-dt)
   if(a!=='idle'&&a===move?.action&&p>=move.contact)remaining=0
   const f=ramp(remaining/span)
   for(let j=0;j<joints.length;j++)joints[j].quaternion.slerp(source[j],f)
   for(let j=0;j<positions.length;j++)positions[j].position.lerp(from[j],f)
  }
  q.copy(root.quaternion).multiply(rig.quaternion)
  const size=max(.01,root.scale.x)
  origin.copy(rig.position).multiplyScalar(size).applyQuaternion(root.quaternion).add(root.position)
  for(let i=0;i<2;i++){
   const pt=feet[i].position,ankle=anchors[i]
   const level=u.plant[i]
   const free=a==='dash'||a==='dead'||level<.18||pt.y>.064||abs(origin.y)>.065||dt>.075
   if(free||switchPose&&a==='idle')pinned[i]=false
   if(!free){
    point.copy(pt).multiplyScalar(size).applyQuaternion(q).add(origin)
    if(!pinned[i]&&level>.68){ankle.copy(point);pinned[i]=true}
    if(pinned[i]){
     delta.subVectors(ankle,point);delta.y=0
     const d=delta.length()/size
     // A teleport, knockback or long turn must release the supporting foot.
     const maxGap=hero?.32:.21
     const f=level*(1-ramp((d-maxGap*.53)/(maxGap*.77)))
     if(d>=maxGap*1.3)pinned[i]=false
     else if(f>0){
      q.invert();delta.applyQuaternion(q).multiplyScalar(f/size);q.invert()
      pt.x+=delta.x;pt.z+=delta.z
     }
    }
   }
   // Refit both leg segments in the authored bend plane. The shift is
   // bounded so a turning root cannot drag the knee through the other leg.
   const top=upper[i].position,knee=lower[i].position
   if(pinned[i]||remaining>0){
    const old=lower[i],len=old.scale.y
    point.set(0,len,0).applyQuaternion(old.quaternion).add(knee)
    knee.x+=.46*(pt.x-point.x);knee.z+=.42*(pt.z-point.z)
    knee.y=max(.124,knee.y+.25*(pt.y+.09-point.y))
   }
   bone(upper[i],top.x,top.y,top.z,knee.x,knee.y,knee.z)
   bone(lower[i],knee.x,knee.y,knee.z,pt.x,pt.y+.09,pt.z)
  }
  if(hero){
   for(let j=0;j<joints.length;j++)last[j].copy(joints[j].quaternion)
   for(let j=0;j<positions.length;j++)cache[j].copy(positions[j].position)
  }
 }
 reset()
 return {reset,apply}
}
