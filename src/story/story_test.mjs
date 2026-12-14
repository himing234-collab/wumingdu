// Pure data checks. Run with node story_test.mjs, no browser or save needed.
import assert from 'node:assert/strict'
import {chapters,chapter,witnessCount,ending} from './script.js'
import {mission,prizes} from './missions.js'

const names=['许棠','闻九']
const speakers=['许棠','杜雁回','陶青禾','桑砚','祝凭风','掌簿使']
const outcomes=['一灯长明','无名渡','两岸相认']
const counts=[0,0,0], endings=new Set(), places=new Set(), stages=new Set()
const text=s=>{
  assert.ok(typeof s==='string' && s.trim() && !/undefined|null|NaN|�/.test(s),String(s))
}
assert.equal(chapters.length,6)
assert.equal(prizes.length,chapters.length)
let legs=0
for(let path=0;path<64;path++){
  const picks=Array.from({length:6},(_,i)=>(path>>i)&1)
  const route=picks[0], name=names[route]
  const expected=[['rescue','escort'],['paper',route?'battle':'duel'],['rescue','hold'],
    ['rub','duel'],['paper','escort'],['rub','duel']]
  for(let n=0;n<6;n++){
    // Reconstruct the choice history at each checkpoint, without future answers.
    const c=Object.freeze(picks.slice(0,n))
    const witnesses=[0,1,1,1].filter((answer,i)=>c[i+1]===answer).length
    assert.equal(witnessCount(c),witnesses)
    const row=chapter(n,c)
    places.add(row.place)
    assert.ok(Number.isInteger(row.hero)&&row.hero>=0&&row.hero<6)
    for(const field of ['title','place','lead','question','relic','memory'])text(row[field])
    assert.ok(row.intro.length>=3&&row.after.length>=2)
    for(const [who,line] of [...row.intro,...row.after]){text(who);text(line)}
    assert.equal(row.choices.length,2)
    assert.equal(prizes[n].length,2)
    row.choices.forEach(({label,detail,echo},i)=>[label,detail,echo,prizes[n][i]].forEach(text))
    if(n===0)assert.ok(row.choices[route].label.includes(name))
    if(n===1)assert.equal(row.place,route?'戏楼屋脊':'问潮滩')
    if(n===5){
      assert.ok(row.choices[0].detail.includes(name))
      assert.ok(row.choices[1].detail.includes(witnesses+'份证词'))
    }
    for(const leg of [0,1]){
      const job=mission(n,leg,c)
      legs++;stages.add(job.title)
      text(job.title);text(job.hint)
      if(leg===1||job.speaker!=null||job.line!=null){text(job.speaker);text(job.line)}
      if(leg===1)assert.equal(job.speaker,speakers[n])
      assert.equal(job.kind,expected[n][leg])
      assert.ok([0,1,2].includes(job.mode))
      assert.ok(job.waves.length&&job.waves.every(w=>/^[meb]+$/.test(w)))
      if(job.kind==='duel'){assert.equal(job.mode,2);assert.deepEqual(job.waves,['b']);text(job.foe)}
      assert.equal(job.points.length===0,['duel','battle'].includes(job.kind))
      for(const [x,z,label,id] of job.points){
        assert.ok(Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x,z)<=12)
        text(label)
        if(job.kind==='rescue')assert.ok(Number.isInteger(id)&&id>=0&&id<6)
      }
      if(n===0&&leg===0)assert.deepEqual(job.points.map(p=>p[2]),names)
    }
  }
  const result=ending(picks)
  const id=picks[5]===0 ? 0 : witnessCount(picks)>=2 ? 2 : 1
  assert.equal(result.id,id);assert.equal(result.title,outcomes[id])
  assert.equal(result.lines.length,3);assert.equal(result.epilogue.length,4)
  for(const paragraph of [result.lead,...result.lines,...result.epilogue])text(paragraph)
  if(id===0)assert.ok(result.lead.includes(name))
  endings.add(JSON.stringify(result))
  counts[id]++
}
assert.deepEqual(counts,[32,10,22])
assert.equal(endings.size,64)
assert.equal(places.size,7)
assert.equal(stages.size,14)
assert.equal(legs,768)
console.log({paths:endings.size,places:places.size,stages:stages.size,legs,counts})
