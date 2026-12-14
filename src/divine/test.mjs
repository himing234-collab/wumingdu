/** Offline regression tests. Same esbuild module graph as the playable page, without canvas or DOM. */
import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const {Duel}=await import('data:text/javascript;base64,'+Buffer.from(buildSync({
 entryPoints:['duel.js'],bundle:true,write:false,format:'esm',platform:'node'
}).outputFiles[0].contents).toString('base64'))
const hz=120,dt=1/hz
let ticks=0,suites=0,checks=0
const ok=(v,msg)=>{checks++;assert.ok(v,msg)}
function tick(d){
 d.tick(dt);ticks++
 for(const unit of [d.p,...d.foes]){
  if(!Number.isFinite(unit.x+unit.z+unit.hp+unit.dir)||unit.hp<0||unit.hp>unit.full)
    throw Error('Invalid actor state')
 }
 if(!Number.isFinite(d.energy+d.clock)||d.energy<0||d.energy>100)throw Error('Invalid energy')
}
function until(d,criterion,seconds,label){
 for(let i=0;i<Math.ceil(seconds*hz);i++){
  if(criterion())return
  tick(d)
 }
 ok(criterion(),label+' did not finish within '+seconds+'s')
}
function run(d,seconds){for(let i=0;i<Math.round(seconds*hz);i++)tick(d)}
function tap(d,code){d.input(code);d.release(code)}
function observe(d){
 let contacts=[]
 const original=d.hurtEnemy.bind(d)
 d.hurtEnemy=(f,damage,angle,m,...rest)=>{
  let hp=f.hp;original(f,damage,angle,m,...rest)
  if(hp>f.hp)contacts.push({m,damage:hp-f.hp,at:d.clock})
 }
 return contacts
}
function checkAwakening(d,label){
 const {x,z}=d.p
 tap(d,'KeyR')
 ok(d.armor===10&&d.scene?.type==='ascend'&&d.form?.name,label+' transformation')
 run(d,1)
 ok(!d.act&&d.p.x===x&&d.p.z===z,label+' stationary cast')
 d.input('KeyW');run(d,.2);d.release('KeyW')
 ok(d.p.z<z-.5&&d.p.move,label+' free movement while transformed')
 tap(d,'KeyJ')
 ok(d.act?.m===0,label+' attack while transformed')
 // Hitstop slows the combat clock, but never extends the ten-second form.
 run(d,8.8-dt)
 ok(Math.abs(d.armor-dt)<1e-8&&!d.scene,label+' last transformed frame')
 tick(d);tap(d,'KeyR')
 ok(!d.armor&&!d.act&&d.skillCD[7]>0,label+' form expiration and cooldown')
}
function checkScreenStrike(d,label){
 const far=d.foes.at(-1)
 Object.assign(far,{x:-7,z:5.4})
 for(const f of d.foes)f.stun=3
 d.energy=100
 tap(d,'KeyF')
 ok(d.scene?.type==='ultimate'&&d.energy===0,label+' ultimate start')
 run(d,1.9)
 ok(d.foes.every(f=>f.hp<f.full)&&!d.scene,label+' full-arena coverage')
 ok(far.full-far.hp===Math.round(53*d.w.power),label+' missed flank struck once')
}
function checkClan(d,label){
 const id=d.clan,f=d.foes[0],hits=observe(d)
 if(id===3||id===8)d.p.hp=60
 tap(d,'KeyG')
 ok(d.act?.m===9&&d.act.id===id&&d.skillCD[9]>0,label+' trigger')
 run(d,1.1)
 ok(!d.act,label+' recovery')
 if(id===0)ok(f.stun>0,label+' stun')
 if(id===3)ok(d.p.hp===92&&f.ice>0,label+' healing and slow')
 if(id===4||id===5)ok(d.p.x>f.x,label+' crossed target')
 if(id===5)ok(f.ice>0,label+' frost')
 if(id===8)ok(f.burn>0&&hits[0]?.damage===94,label+' low-health bonus')
 run(d,1.2)
 const count=[1,2,3,1,1,1,6,4,1][id]
 ok(hits.filter(h=>h.m===9).length===count,label+' complete sequence')
 tap(d,'KeyG')
 ok(!d.act&&d.skillCD[9]>0,label+' cooldown')
 until(d,()=>d.skillCD[9]===0,8,label+' ready')
 tap(d,'KeyG');ok(d.act?.m===9,label+' recast')
}
for(let school=0;school<3;school++)for(let sword=0;sword<11;sword++){
 let label='school '+school+', sword '+sword
 const make=(mode=1)=>new Duel(mode,sword,school)
 checkAwakening(make(),label)
 checkScreenStrike(make(2),label)
 for(let clan=0;clan<9;clan++)checkClan(new Duel(1,sword,school,undefined,clan),label+', clan '+clan)
 const d=make(),contacts=observe(d)
 d.input('KeyJ')
 until(d,()=>d.swings===5,6,label+' chain')
 d.release('KeyJ');run(d,1)
 assert.deepEqual([...new Set(contacts.map(c=>c.m))],[0,1,2,3,4],label)
 ok(d.swings===5&&d.combo===0&&!d.act,label+' released combo')
 ok(contacts.find(c=>c.m===4).damage>contacts[0].damage,label+' stronger finisher')
 const demo=make(0)
 until(demo,()=>demo.swings>=10,13,label+' autoplay')
 for(const [key,move] of [['KeyQ',5],['KeyE',6],['KeyR',7],['KeyF',8]]){
  const a=make(),hits=observe(a)
  if(move===6){
   a.input(key);run(a,1.18)
   ok(a.act?.charging&&a.act.charge===1&&hits.length===0,label+' charge')
   a.release(key)
  }else tap(a,key)
  if(move===8)ok(a.energy===0,label+' ultimate consumption')
  run(a,1.45)
  ok(hits.some(c=>c.m===move),label+' no registered hit '+key)
  if(move===5)ok(a.swings===3,label+' triple dash')
  if(move===7)ok(a.armor>0,label+' armor')
  if(move<8){tap(a,key);ok(!a.act&&a.skillCD[move]>0,label+' cooldown '+key)}
 }
 const squad=make(2)
 tap(squad,'KeyF')
 ok(!squad.act&&squad.energy===0,label+' unearned special')
 squad.input('KeyJ')
 until(squad,()=>!!squad.finished,35,label+' squad liveness')
 ok(squad.score>0&&squad.score<=squad.total,label+' squad combat')
 const boss=make(3)
 run(boss,2.1)
 ok(boss.p.hp<boss.p.full,label+' boss aggression')
 until(boss,()=>!!boss.finished,35,label+' loss state')
 ok(boss.p.hp===0,label+' loss')
 suites++
}
for(let school=0;school<3;school++){
 const d=new Duel(3,0,school)
 const f=d.foes[0]
 until(d,()=>f.wind>0&&f.wind<.17,4,'telegraph')
 tap(d,'KeyK')
 until(d,()=>d.counter>0,.4,'parry')
 ok(d.p.hp===d.p.full&&d.energy>0,'blocked boss hit')
 tap(d,'KeyJ');ok(d.act?.riposte&&d.act.m===4,'counter action')
 run(d,1);ok(f.hp<f.full,'counter damage')
 for(let step=0;step<60*hz&&!d.finished;step++){
  if(!d.act&&!d.guard&&f.wind>0&&f.wind<.17)tap(d,'KeyK')
  if(!d.act&&d.counter>0)tap(d,'KeyJ')
  tick(d)
 }
 ok(d.finished&&d.p.hp>0&&f.hp===0&&d.score===1,'victory via timed parries')
 const at=d.clock
 run(d,.5);ok(at===d.clock,'terminal state remains fixed')
}
const pending=new Duel(1,0,1)
tap(pending,'KeyR')
until(pending,()=>pending.act.u>=.5,1,'R follow-through')
tap(pending,'KeyF')
ok(pending.pending?.move===8&&pending.energy===100,'queued F reserves no energy')
until(pending,()=>pending.act?.m===8,.225,'buffered F')
ok(!pending.pending&&pending.energy===0&&pending.armor>9,'F during transformation')
const step=new Duel(1,0,1,undefined,4)
step.input('KeyW');tap(step,'KeyG');step.release('KeyW');run(step,.7)
ok(step.p.z<-3.5&&Math.abs(step.p.x+1.25)<.001&&!step.hits,'direction overrides G auto-target')
const miss=new Duel(1,0,1);miss.foes[0].x=6
tap(miss,'KeyJ');run(miss,1)
ok(miss.swings===1&&!miss.hits&&miss.foes[0].hp===miss.foes[0].full&&!miss.stall,'whiff')
const roll=new Duel(3,0,1)
until(roll,()=>roll.foes[0].wind>0&&roll.foes[0].wind<.17,4,'dodge window')
roll.input('KeyA');tap(roll,'Space');run(roll,.25)
ok(roll.p.hp===roll.p.full&&roll.p.x<-2.5&&roll.dodge>0,'dodge')
const base=new Duel(1)
ok(base.w.name==='墨守','starter')
tap(base,'KeyF');run(base,.88)
ok(base.ward>0,'ward granted')
const enemy=base.foes[0];enemy.x=base.p.x+1;enemy.z=base.p.z;enemy.dir=Math.PI
base.incoming(enemy)
ok(base.counter&&base.p.hp===base.p.full&&base.ward===0,'ward blocks once')
tap(base,'KeyJ');ok(base.act.riposte,'ward counter')
const seal=new Duel(1,0,1),res=observe(seal)
tap(seal,'KeyF');run(seal,1.35)
ok(res.length===2&&res[1].damage>res[0].damage&&res[1].at-res[0].at>.3,'second seal')
const silent=[],cues=new Duel(1,10,1,(...a)=>silent.push(a))
cues.input('KeyJ');until(cues,()=>cues.swings===5,6,'audio cues');cues.release('KeyJ')
ok(silent.map(a=>a[0]+a[2]).join(',')==='swing0,hit0,swing1,hit1,swing2,hit2,swing3,hit3,swing4,hit4','synchronous impact cues')
console.log('Battle tests passed / '+suites+' loadouts / '+checks+' checks / '+ticks+' ticks at '+hz+' Hz')
