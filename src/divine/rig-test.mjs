import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
let src=buildSync({entryPoints:['rig.js'],bundle:true,format:'cjs',write:false}).outputFiles[0].text
let m={exports:{}}
new Function('module',src)(m)
const {rig,attack}=m.exports
let peak=0,clip=null,diff=0
for(let school=0;school<3;school++)for(let sword=0;sword<11;sword++)
for(let divine=0;divine<=(sword<10?1:0);divine++)for(let j=0;j<9;j++){
 let prev
 for(let frame=0;frame<=240;frame++){
  let p=attack(j,frame/240,0,sword,school,false,divine)
  assert(Object.values(p).every(x=>x.toArray().every(Number.isFinite)))
  assert(p.tip.y>=.03599&&Math.abs(p.tip.distanceTo(p.wr)-1.23)<.00001)
  if(prev){
   let d=prev.tip.distanceTo(p.tip)
   if(d>peak){peak=d;clip={frame,school,sword,j,divine}}
  }
  if(frame===240)for(let k of Object.keys(p))diff=Math.max(diff,p[k].distanceTo(rig(-1,0,0)[k]))
  prev=p
 }
}
console.log({peak,clip,diff})
