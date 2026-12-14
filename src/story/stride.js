import {Vector3,Quaternion,Euler} from 'three'
const {min,max,sqrt,sin,cos,abs,floor,PI}=Math,TAU=2*PI
const clamp=x=>max(0,min(1,x)),lerp=(a,b,x)=>a+(b-a)*x
function smooth(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
// A full left-to-left cycle is 3.94 units at a run. Increase distance per
// step rather than cycling the feet faster when travel speed rises.
const runMix=s=>smooth(.455,.945,s)
export const cycleLength=s=>lerp(2.04,3.94,runMix(s))
// Steps are parametrised by distance. During stance the heel moves backwards
// at exactly root speed. The return consists of toe-off, fold, reach and catch.
// Relative swing time, toe elevation, roll, extra inward reach (stride units).
const run=[[0,0,0,0],[.106,.149,-.546,-.009],[.252,.396,-.954,-.032],
 [.379,.464,-.805,-.048],[.555,.35,-.421,-.013],[.71,.224,.008,.016],
 [.862,.122,.156,.009],[1,0,0,0]]
const walk=[[0,0,0,0],[.14,.04,-.17,-.012],[.36,.106,-.295,-.022],
 [.63,.098,-.059,.011],[.83,.043,.108,.01],[1,0,0,0]]
// Piecewise Hermite interpolation. Preserve local extrema and meet the floor
// with zero vertical velocity on either side of the support interval.
function curve(knots,t,k){
 let j=0
 while(j<knots.length-2&&knots[j+1][0]<t)j++
 const a=knots[j],b=knots[j+1],h=b[0]-a[0],u=(t-a[0])/h
 function tangent(i){
  if(!i||i===knots.length-1)return 0
  const l=knots[i-1],m=knots[i],r=knots[i+1]
  return (r[k]-m[k])*(m[k]-l[k])>0?(r[k]-l[k])/(r[0]-l[0]):0
 }
 return lerp(a[k],b[k],u*u*(3-2*u))+h*u*(1-u)*((1-u)*tangent(j)-u*tangent(j+1))
}
export function makeStride({root,rig,body,head,feet,arms,upper,lower,tails,lamp,season,sword,twin,bell,kit,relic,bone}){
 const ud=root.userData, [a0,j0]=arms[0],[a1,j1]=arms[1]
 const target=new Quaternion(),angles=new Euler(),q=new Quaternion(),v=new Vector3(),w=new Vector3()
 const broad=kit===1||kit===11||relic?.index===3,canopy=kit===13,pole=kit===12||kit===14
 const shape=ud.look,weight=shape===4?1:shape===5?-.5:0
 let cadence=0
 function orient(node,x,y,z,f){
  target.setFromEuler(angles.set(x,y,z));node.quaternion.slerp(target,f)
 }
 function carry(blade,a,j,yaw,pitch,f){
  // Interpolate authored, unwrapped bearings. A nearest-quaternion blend
  // can switch arcs at 180 degrees mid-step and flip the entire blade.
  const d=blade.userData
  target.setFromEuler(angles.set(0,lerp(d.yaw??yaw,yaw,f),lerp(d.pitch??pitch,pitch,f)))
  blade.quaternion.copy(body.quaternion).multiply(a.quaternion).multiply(j.quaternion).invert().multiply(target)
 }
 // Stabilise the tip during transitions between a forward and trailing carry.
 function clearGround(blade,a,j,length,margin){
  v.copy(blade.position).applyQuaternion(j.quaternion).add(j.position)
   .applyQuaternion(a.quaternion).add(a.position).applyQuaternion(body.quaternion).add(body.position)
  q.copy(body.quaternion).multiply(a.quaternion).multiply(j.quaternion)
  v.applyQuaternion(rig.quaternion).add(rig.position)
  target.copy(rig.quaternion).multiply(q)
  w.set(1,0,0).applyQuaternion(blade.quaternion).applyQuaternion(target)
  const bottom=(margin-v.y)/length
  if(w.y>=bottom)return
  w.y=0;if(w.lengthSq()<1e-6)w.x=1
  w.normalize()
  const yaw=Math.atan2(-w.z,w.x),pitch=Math.asin(min(.98,bottom))
  blade.quaternion.copy(target.invert()).multiply(q.setFromEuler(angles.set(0,yaw,pitch)))
 }
 function step(t,m,a,p,move){
  if(m<=.0001||ud.started===0){cadence=0;return}
  // During a stop the regular weight fades, but the last running pose
  // should fade intact. Routing a stop through a walking pose would whip
  // the blade forward. Preserve the same continuity into a moving attack.
  const live=ud.travelSpeed!==undefined&&ud.renderDelta!==undefined
  const speed=clamp(live?ud.travelSpeed:m)
  if(!live||!cadence)cadence=speed
  else if(speed>.012&&(a==='idle'||a===move?.action&&p>=move.contact)){
   cadence+=(speed-cadence)*(1-Math.exp(-ud.renderDelta*18))
  }
  const u=cadence,fast=runMix(u)
  const amount=ud.started===undefined?smooth(.01,.41,u):smooth(0,1,ud.started)
  let f=amount
  if(a!=='idle'){
   if(a!==move?.action)return
   const h=move.contact,r=p/h
   // Support already eases out of the previous visible pose. A second
   // ease-in would squeeze short attacks into just one or two frames.
   // Keep a soft landing at contact and let the authored recovery play.
   const release=ud.renderDelta===undefined?1-smooth(0,.79,r):
    (1-clamp(r))*(1-smooth(.68,.96,r))
   f*=release+smooth(.465,1,(p-h)/(1-h))
  }
  if(f<1e-6)return
  const stride=cycleLength(u),period=lerp(.555,.309,fast)
  const phase=(ud.gait??t*11.76)/TAU
  const trip=phase-floor(phase)
  const reach=cos(TAU*(trip-.05+.077*fast)),weightShift=sin(TAU*(trip+.061))
  // Settle over the landing ankle. The torso reaches its low point during
  // compression, then rises as that leg straightens into the push.
  const press=.5+.5*cos(2*TAU*(trip-.108-.018*fast))
  const sx=ud.travelFront??1,sz=ud.travelSide??0
  // Smaller vertical excursion than the feet. Keep the head stable, whip
  // the shoulders across the planted leg and bank gently into changes of line.
  const lean=.225+fast*.298+weight*.033
  const twist=(.118+.13*fast)*reach-.146+.086*fast
  body.position.x=lerp(body.position.x,.034+.029*fast-.027*press,f)
  body.position.y=lerp(body.position.y,1.222-.024*fast-(.056+.058*fast)*press-.03*weight,f)
  body.position.z=lerp(body.position.z,-(.058-.032*fast)*weightShift,f)
  orient(body,.032*weightShift-(ud.bank||0)*(.15+.102*fast),twist,-lean-.044*press,f)
  orient(head,0,-.854*twist,lean*.81+.018*press,f)
  // The free arm pumps across the chest. The carrying arm stays outside
  // the right thigh. Long items trail beside the body instead of sweeping it.
  const rhythm=cos(TAU*(trip-.103+.125*fast))
  const follow=cos(TAU*(trip-.103+.047*fast))
  orient(a0,.22,.16-.105*rhythm,-1.76+.042*fast-(.32+.61*fast)*rhythm,f)
  orient(j0,.08,-.11,1.13+.275*fast-.22*follow,f)
  orient(a1,-.242,-.317,-1.42-.314*fast+(.215+.098*fast)*rhythm,f)
  orient(j1,0,-.09,.87-.293*fast+.08*follow,f)
  const rear=broad?-2.16:pole?-2.74:-2.7
  carry(sword,a1,j1,canopy?-.61:lerp(-1.03,rear,fast)+.079*follow,
   canopy?.506:pole?-.099:broad?-.181:-.323+fast*.091+.07*follow,f)
  if(twin)carry(twin,a0,j0,2.19+.09*rhythm,-.288,f)
  if(bell)orient(bell,0,1.9,.42+.18*rhythm,f)
  orient(lamp,0,0,.233*weightShift,f)
  season.y=max(season.y,f*u)
  for(let k=0;k<tails.length;k++){
   const [r,l]=tails[k],drag=sin(TAU*trip-.56*k)
   orient(r,0,.157*(k-1)+.18*drag,.52+.122*k-.19*fast+.113*drag,f)
   orient(l,0,-.18*reach,-.34+.173*sin(TAU*trip-.8-.41*k),f)
  }
  for(let i=0;i<2;i++){
   const s=i?1:-1,ph=(trip+.5*i)%1,flight=clamp((ph-period)/(1-period))
   const y=lerp(curve(walk,flight,1),curve(run,flight,1),fast)
   const roll=lerp(curve(walk,flight,2),curve(run,flight,2),fast)
   const offset=lerp(curve(walk,flight,3),curve(run,flight,3),fast)
   const sweep=stride*(period*.5-ph+smooth(0,1,flight)+offset)
   const foot=feet[i],pt=foot.position
   const x=sweep*sx+.041-.069*fast, z=s*(.221+.022*weight+.105*y)+sz*sweep*.61
   pt.set(lerp(pt.x,x,f),lerp(pt.y,y,f),lerp(pt.z,z,f))
   orient(foot,0,-s*(.187-.054*fast+.032*press),roll,f)
   ud.plant[i]=lerp(ud.plant[i],1-smooth(0,.084,flight)+smooth(.951,1,flight),f)
   const top=upper[i].position
   // The landing side of the pelvis advances opposite the shoulder, so
   // the new reach comes from hip rotation and a folded heel, not leg scale.
   const hx=body.position.x-s*.089*reach*fast*f,hz=lerp(top.z,body.position.z+s*.167,f),hy=body.position.y
   const dx=pt.x-hx,dy=hy-pt.y-.09,dz=pt.z-hz
   const d2=dx*dx+dy*dy,slack=.658**2-.25*(d2+dz*dz)-.011
   const radius=sqrt(.011+.5*(slack+sqrt(slack*slack+.00065)))
   const bend=radius/sqrt(max(.01,d2))
   const kx=(pt.x+hx)*.5+dy*bend,ky=max(.15,(pt.y+.09+hy)*.5+dx*bend),kz=.5*(hz+pt.z)+s*.21*radius
   // Keep the authored attack knee at the boundary of the blend.
   const knee=lower[i].position,share=smooth(0,.95,f)
   const xK=lerp(knee.x,kx,share),yK=lerp(knee.y,ky,share),zK=lerp(knee.z,kz,share)
   bone(upper[i],hx,hy,hz,xK,yK,zK)
   bone(lower[i],xK,yK,zK,pt.x,.09+pt.y,pt.z)
  }
 }
 function clear(){
  clearGround(sword,a1,j1,ud.tip||1.65,canopy?.68:.065)
  if(twin)clearGround(twin,a0,j0,1.3,.06)
 }
 return {step,clear}
}
