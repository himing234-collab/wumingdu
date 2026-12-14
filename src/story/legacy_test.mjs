// Run with node legacy_test.mjs. Uses the animation rig without a GPU.
// Samples all twenty-four five-stroke sets and all shared action clips.
// The toe / knee checks sample two points each. They are not a mesh test.
import assert from 'node:assert/strict'
import {Quaternion,Vector3} from 'three'
import {fighter} from './cast-silk.js'
import {relics,sequence} from './legends.js'
import {addCollection} from './archive.js'

const loadouts=[{kind:'hero'},{kind:'fire'},{kind:'rain'},...relics.map(x=>({...x}))]
addCollection(loadouts,sequence)
assert.equal(loadouts.length,34)
const anchor=new Vector3(),rotation=new Quaternion()
let samples=0,basics=0,ordinary=0,matched=0,peak=0,minToe=Infinity,minKnee=Infinity
const equipped=new Set()
const directions=[[-1,0],[1,0],[0,1],[0,-1]]

for(const {kind,old,moves=sequence} of loadouts){
 const {userData:u}=fighter(kind,0)
 const n=u.nodes
 equipped.add(kind)
 u.plant=[0,0]
 const joints=['u0','u1','v0','v1','a0','a1','j0','j1','body','head','sword']
 if(n.twin)joints.push('twin')
 if(n.bell)joints.push('bell')
 const previous=joints.map(()=>new Quaternion())
 const pose=(time,action,p,move)=>{
  if(u.legacy){u.legacy(time,0,action,p,move);n.rig.updateMatrixWorld(true)}
  else u.pose(time,0,action,p,move)
 }
 function test(action,duration,move,side=0,front=1){
  u.actionDuration=duration
  u.dashSide=u.hitSide=side
  u.dashFront=u.hitFront=front
  const count=Math.ceil(duration*600),label=kind+' '+action
  let low=Infinity,high=-Infinity,major=0,prior
  for(let f=0;f<=count;f++){
   pose(f/count*duration,action,f/count,move)
   for(let i=0;i<joints.length;i++){
    const id=joints[i]
    n[id].getWorldQuaternion(rotation)
    const delta=previous[i].angleTo(rotation)
    if(f){
     assert.ok(delta<(id.startsWith('u')||id.startsWith('v')?.16:.28),label+' '+id+' discontinuity '+delta)
     peak=Math.max(peak,delta)
    }
    previous[i].copy(rotation)
   }
   for(let i=0;i<2;i++){
    const toe=anchor.set(.228,.004,0).applyMatrix4(n['f'+i].matrixWorld).y
    const knee=n['v'+i].matrixWorld.elements[13]
    assert.ok(toe>=-1e-6&&knee>.13,label+' crossed floor')
    assert.ok(u.plant[i]>=0&&u.plant[i]<=1,label+' invalid support')
    minToe=Math.min(minToe,toe);minKnee=Math.min(minKnee,knee)
   }
   const ty=n.body.position.y
   low=Math.min(ty,low);high=Math.max(ty,high)
   if(!f)prior=n.sword.matrixWorld.clone()
   for(const k of [12,13,14])major=Math.max(major,Math.abs(n.sword.matrixWorld.elements[k]-prior.elements[k]))
   samples++
  }
  assert.ok(high-low>.04&&major>.08,label+' missing animation')
  // Seek backwards from the release to the exact key. The same joint
  // transforms must result when starting from a different frame.
  const mark=move?.contact??.44
  pose(.25,action,mark,move)
  const reference=n.sword.matrixWorld.clone()
  pose(.026,action,.06,move)
  pose(.25,action,mark,move)
  const err=Math.max(...reference.elements.map((value,i)=>Math.abs(value-n.sword.matrixWorld.elements[i])))
  assert.ok(err<1e-6,label+' depends on previous samples')
  matched++
 }
 if(!kind.startsWith('relic')){
  assert.equal(moves.length,5)
  for(const move of moves){test(move.action,move.duration,move);basics++}
 }
 const channel={heavy:old===10?.99:.58,spin:.75,guard:.5,counter:.49,dash:.23,hurt:.212,dead:.61,ultimate:1.08}
 for(const [action,duration] of Object.entries(channel)){
  if(['dash','hurt','dead'].includes(action)){
   for(const [side,front] of directions)test(action,duration,null,side,front)
  }else test(action,duration,null)
  ordinary++
 }
 if([1,8,18,20].includes(old)){
  const held={1:1.06,8:.84,18:1.03,20:.74}
  test('heavy',held[old]);test('heavy',.49)
 }
 for(const action of ['hurt','dash']){
  const deflections=[]
  for(const sign of [-1,1]){
   u.dashSide=u.hitSide=sign;u.dashFront=u.hitFront=0
   pose(.083,action,action==='hurt'?.32:.47)
   deflections.push(n.body.position.z)
  }
  const shift=deflections[1]-deflections[0]
  assert.ok(action==='hurt'?shift<-.25:shift>.15,kind+' missing directional '+action)
 }
 assert.equal(!!n.twin,[3,10,15,16].includes(old))
 assert.equal(!!n.bell,old===4)
}
assert.equal(equipped.size,34)
assert.equal(basics,120)
assert.equal(ordinary,34*8)
assert.equal(matched,120+34*17+8)
console.log({loadouts:equipped.size,basics,ordinary,matched,samples,peak,minToe,minKnee})

