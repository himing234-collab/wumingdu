// Fixed clock, actual branch controller and real Three.js rig. Arena targets
// remain stationary unless explicitly moved to test a whiff or late escape.
import assert from 'node:assert/strict'
import {Line3, Scene,Vector3} from 'three'
import {createInkPaths} from './inkpaths.js'
import {sequence} from './legends.js'
const V=(x=0,z=0)=>new Vector3(x,0,z)
const hero={kind:'hero',p:V(),d:V(1),model:{userData:{look:0}},qi:0,chain:0}
let at=0,id=0
const scene=new Scene(),hits=[],impacts=[]
const api={hero,moves:sequence,foes:[],get time(){return at},
 hurt(e,n){hits.push([e.id,n])},impact(w){impacts.push(w)},
 clampPos(a){a.p.clampLength(0,12)},
 byPath(p,a,b,r){return new Line3(a,b).closestPointToPoint(p,true,V()).distanceTo(p)<=r},
 inside(a,e,range,half){
  const d=e.p.clone().sub(a.p)
  return d.length()<=range+e.r&&a.d.dot(d.normalize())>=Math.cos(half)
 },
 effect(){},sound(){},connect(){}}
const path=createInkPaths(api,scene,()=>id)
function start(i,positions){
 id=i;at=hits.length=impacts.length=0;hero.qi=0;hero.chain=0
 api.foes=positions.map(([x,z],id)=>({p:V(x,z),id,hp:10000,r:.47}))
 path.reset()
}
function advance(n){for(let j=0;j<n;j++){at+=1/120;path.tick(1/120)}path.pose()}
for(let i=0;i<4;i++){
 start(i,[[3,0],[6,0],[8,0],[5,4],[14,0],[-2,0]])
 path.light(hero,sequence[0]);advance(7);assert.equal(hits.length,0)
 advance(120)
 assert.deepEqual(hits.map(h=>h[0]),i===1?[0,1,2]:i===3?[0]:[])
}
start(1,[[8,0]]);path.heavy(hero);advance(8);path.reset();advance(99);assert.equal(hits.length,0)
path.heavy(hero);advance(75);assert.deepEqual(hits,[[0,124]])
start(2,[[1.7,0],[7,0]])
const weights=[]
for(let j=0;j<5;j++){
 hero.chain=j;path.light(hero,sequence[j])
 assert.equal(path.close(hero,api.foes[1],sequence[j]),sequence[j].dmg)
 const n=path.close(hero,api.foes[0],sequence[j])
 weights.push(n/sequence[j].dmg)
 path.close(hero,api.foes[0],sequence[j]);advance(42)
}
assert.equal(impacts.length,5);assert.ok(weights.every((w,i)=>i===0?w>1:w>weights[i-1]))
assert.ok(hits.length>=3&&hits.every(h=>h[0]===0))
start(2,[[1.7,0]])
hero.chain=4;path.light(hero,sequence[4]);path.close(hero,api.foes[0],sequence[4]);api.foes[0].p.z=7
advance(60);assert.equal(hits.length,0)
start(3,[[2,0]])
path.dash(hero);hero.p.z=4;advance(30);assert.equal(hits.length,1)
path.light(hero,sequence[0]);advance(24);assert.equal(hits.length,2)
hero.p.z=0;path.heavy(hero);advance(42)
assert.equal(hits.length,4)
assert.equal(scene.children.filter(s=>s.visible).length,2)
assert.ok(scene.children.every(s=>s.userData.wash.y<0))
advance(330);assert.ok(scene.children.every(s=>!s.visible))
path.heavy(hero);advance(3);id=0;advance(96);assert.equal(hits.length,4)
assert.ok(scene.children.every(s=>!s.visible))
console.log('Three paths passed: sweep, whiff, fold, cancellation, rooted shadow, twin rig, expiry.')
