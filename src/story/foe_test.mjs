// Node only. Sample the same joint palette that drives the in-game mesh.
// Floor probes sample boots, knee pivots and the tip axis, excluding death.
// Sole slip measures the rate-matched straight support phase in isolation.
import assert from 'node:assert/strict'
import { Quaternion, Vector3 } from 'three'
import { fighter } from './cast-silk.js'

const ids=['rig','body','head','u0','u1','v0','v1','a0','a1','j0','j1','sword']
const prev=ids.map(()=>new Quaternion()),u=new Vector3(),v=new Vector3()
const clips=[
 ['walk','idle',400,0],['sweep','warn',315,0],['sweep','strike',330,0],
 ['rush','strike',258,0],['quake','strike',330,0],['sweep','strike',276,0],
 ['front','hurt',190,0],['side','hurt',190,1],['side','hurt',190,-1],
 ['broken','hurt',510,0],['dead','dead',258,0],
]
const result={}
for(const kind of ['mob','elite','boss']){
 const root=fighter(kind),d=root.userData,n=d.nodes
 const palette=root.children[0].material.uniforms.inkBones.value
 const boss=kind==='boss',len=boss?2.127:kind==='elite'?1.57:1.29
 let peak=0,blade=Infinity,sep=0,toe=Infinity,slip=0,stanced=0,samples=0
 let guard=0,collapse=0,rollLeft=0,rollRight=0,low=Infinity,ready=0
 d.plant=[0,0];d.travelFront=1;d.travelSide=0
 for(const [intent,a,ticks,side] of clips){
  d.broken=intent==='broken'
  d.intent=intent;d.hitSide=side;d.hitFront=1-Math.abs(side)
  d.actionDuration=ticks/600
  let start=0
  for(let i=0;i<=ticks;i++){
   const p=i/ticks
   d.gait=p*Math.PI*2;d.breakProgress=p
   d.pose(i/600,a==='idle'?1:0,a,p,undefined,0)
   samples++
   for(let z=0;z<ids.length;z++){
    const j=n[ids[z]],dist=i?prev[z].angleTo(j.quaternion):0
    assert.ok(dist<.16,kind+' '+intent+' '+ids[z]+' at '+i+'/'+ticks+' changed '+dist)
    peak=Math.max(peak,dist)
    prev[z].copy(j.quaternion)
   }
   if(a!=='dead'){
    for(const k of ['f0','f1'])toe=Math.min(toe,v.set(.228,.004,0).applyMatrix4(n[k].matrixWorld).y)
    blade=Math.min(blade,v.set(len,0,0).applyMatrix4(n.sword.matrixWorld).y)
   }
   if(boss){
    const wrist=u.set(-.136,.008,.003).applyMatrix4(n.sword.matrixWorld)
    sep=Math.max(sep,wrist.distanceTo(v.set(.357*1.098,0,0).applyMatrix4(n.j0.matrixWorld)))
   }
   if(a==='idle'&&p<.4){
    const worldX=n.f0.position.x+d.gait/(boss?2.28:2.73)
    if(i===0)start=worldX
    slip=Math.max(slip,Math.abs(worldX-start))
    if(d.plant[0]>.98)stanced++
   }
   if(a==='warn')guard=Math.max(guard,Math.abs(n.body.rotation.y))
   if(a==='hurt'&&side===1)rollRight=Math.min(rollRight,n.body.rotation.x)
   if(a==='hurt'&&side===-1)rollLeft=Math.max(rollLeft,n.body.rotation.x)
   if(d.broken)low=Math.min(low,n.body.position.y)
   if(a==='dead')collapse=Math.max(collapse,Math.abs(n.rig.rotation.z))
  }
 }
 // Sample the action boundaries at identical wall time, with the same gait.
 d.broken=false;d.gait=0
 function checkJoin(a,p,b,q){
  d.pose(.31,0,a,p)
  const before=palette.slice()
  d.pose(.31,0,b,q)
  for(let i=0;i<palette.length;i++)assert.ok(Math.abs(before[i]-palette[i])<1e-5,kind+' '+d.intent+' '+a+' to '+b+' discontinuity')
 }
 for(const intent of ['sweep','rush','quake']){
  d.intent=intent
  checkJoin('idle',0,'warn',0)
  checkJoin('warn',1,'strike',0)
  checkJoin('strike',1,'idle',0)
 }
 d.pose(.31,0,'idle',0);ready=n.body.position.y
 assert.equal(samples,clips.reduce((total,c)=>total+c[2]+1,0))
 assert.equal(stanced,160)
 assert.ok(guard>.25&&rollLeft>.23&&rollRight<-.23&&ready-low>.42&&collapse>1.2,kind+' missing motion')
 assert.ok(toe>=0&&blade>.09&&slip<1e-6&&sep<1e-5,kind+' floor, foot support or hand separation')
 result[kind]={samples,stanced,peak,blade,toe,slip,sep}
}
console.log(JSON.stringify(result))

