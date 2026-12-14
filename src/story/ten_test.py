"""Fixed-step regression tests for the ten named swords.

Run 'node build.mjs' first. This script opens only the adjacent silktest.html.
Pinned targets remove AI movement and knockback between ticks, but attacks,
hit windows, status expiry, pending hits and damage use normal simulation code.
The final encounter checks run against unmodified live AI.
"""
import json
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright


CHECKS = r"""() => {
 const {stop, equip, step, draw, get, key, keys} = window.qa;
 stop();
 const bad=[], info={routes:0, cycles:0, encounters:0, forms:0};
 let count=0, tag, h, foes, spots;
 function check(label,actual,want){
   count++;
   if(JSON.stringify(actual)!==JSON.stringify(want))bad.push({name:tag+'/'+label,actual,want});
 }
 const tap=k=>{key('Key'+k);keys.delete('Key'+k)};
 const hp=4000, sta=500;
 function pin(){
   foes.forEach((e,i)=>{
     const [x,z]=spots[i]||[(i-2)*2,9];
     e.p.set(x,0,z);e.kick.set(0,0,0);
     if(e.hp){e.a='hurt';e.t=0;e.dur=99}
   })
 }
 function setup(g,r,positions=[[0,-4]]){
   equip(g,r,0);h=get().hero;foes=get().foes;spots=positions;
   h.p.set(0,0,0);h.d.set(0,0,-1);
   for(const e of foes){e.hp=e.max=hp;e.original=e.sta=sta}
   pin()
 }
 function run(n){for(let i=0;i<n;i++){pin();step(1/120)}}
 function until(predicate,maxTicks){
   for(let i=0;i<maxTicks&&!predicate();i++)run(1);
   return predicate()
 }
 const dmg=(n=spots.length)=>foes.slice(0,n).map(e=>hp-e.hp);
 const posture=(i=0)=>sta-foes[i].sta;
 const hasSeal=(ix,skill)=>get().arts.some(a=>a.type==='seal'&&a.ix===ix&&a.skill===skill);
 function cast(g,r,positions,prepare){
   setup(g,r,positions);
   if(prepare)prepare();
   tap('K');
   check('skillContact',until(()=>!!get().hits,60),true)
 }
 const names=['轩辕','湛卢','赤霄','泰阿','七星龙渊','干将','莫邪','鱼肠','纯钧','承影'];
 // Independent score at 120 Hz. The second array is the actual damage tick,
 // rounded UP from the intended time, not a value copied from qa.get().
 // The last list records stages that should also hit a target 2.1 m behind.
 const scores=[
  // 河山 is a forward burst. Its 3.35 m radius plus a mob's 0.4794 m
  // collider also clips the rear pin at 3.8 m from the burst's centre.
  ['圣','启明 开山 升阳 御天 河山',[42,47,45,53,77],[16,21,17,27,42],[83,99,118,147,211],[7,11,14,18,34],[4,5]],
  ['水','点波 引潮 分流 洄澜 沧海',[37,45,36,49,60],[12,20,13,23,26],[74,84,98,124,172],[5,7,9,13,23],[4]],
  ['炎','星火 卷焰 燎空 振翅 焚野',[36,33,30,47,63],[12,13,10,23,33],[72,86,100,124,177],[6,8,11,14,29],[5]],
  ['玄','沉锋 撼地 截岳 崩岩 天威',[54,59,48,65,83],[27,32,21,36,49],[106,125,146,181,253],[13,17,20,28,40],[5]],
  ['雷','天枢 天璇 星移 霹雳 北辰',[26,30,33,42,57],[9,12,14,20,30],[64,77,90,112,172],[5,7,9,14,24],[]],
  ['铸','初铸 回炉 双燕 锻火 熔金',[44,31,50,37,69],[18,10,23,14,37],[80,93,108,130,174],[8,10,13,16,24],[4]],
  ['蚀','含月 拂梅 钩魂 月缺 落梅',[40,35,48,43,59],[18,12,23,17,29],[78,88,101,123,171],[5,8,10,14,23],[5]],
  ['血','藏锋 破隙 游鳞 惊鲤 断潮',[23,25,28,31,45],[7,8,11,12,20],[53,64,76,95,155],[4,6,7,10,20],[]],
  ['寒','凝露 裁雪 玉衡 冰棱 冰轮',[41,43,52,39,66],[17,17,28,15,32],[77,92,112,138,184],[6,9,13,17,26],[5]],
  ['风','入竹 听风 无痕 回岚 隐竹',[29,34,26,38,51],[10,13,9,17,20],[62,76,87,107,151],[5,6,8,12,22],[4,5]]
 ];
 const left=[[0,-4],[1.8,-4],[4.15,-4]];
 for(let ix=0;ix<names.length;ix++)for(let r=0;r<3;r++){
   const g=ix+3,first=r===1,second=r===2;
   tag=names[ix]+'/'+r;
   info.routes++;
   // Universal contracts and clean restart. Reset while late hits are pending.
   cast(g,r);
   check('equipped',[get().gear,get().route,h.kind],[g,r,'relic'+ix]);
   check('costAndSeal',[h.qi,hasSeal(ix,true)],[50,true]);
   draw(1/120);
   const at=get().elapsed;
   tap('P');run(100);check('paused',get().elapsed,at);tap('P');
   tap('R');
   let after=get();
   check('reset',[after.state,after.hits,after.arts.length,after.shots.length,after.hero.qi,
     after.hero.energy,after.hero.fives,after.hero.completed],['ready',0,0,0,80,0,0,0]);
   h=after.hero;foes=after.foes;spots=[[0,-4]];h.p.set(0,0,0);
   tap('W');run(450);
   check('noLateHits',[get().hits,foes.every(e=>e.hp===e.max),get().arts.length],[0,true,0]);
   setup(g,r);h.qi=29;tap('K');run(125);
   check('insufficientQi',[dmg(),h.qi,get().arts.length],[[0],29,0]);
   switch(ix){
    case 0:
     cast(g,r,left);
     check('centerAndRim',dmg(),[first?344:266,218,second?218:0]);
     check('stance',posture(),31);
     break;
    case 1:
     cast(g,r,[...left,[-1.8,-4],[-4.1,-4]],()=>{h.hp=500});
     check('tideRadius',dmg(),[184,184,second?184:0,184,second?184:0]);
     check('healingCap',h.hp,first?662:596);
     run(250);check('slowAfterTwoSeconds',foes[0].slow>0,second);
     run(250);check('slowExpired',foes[0].slow,0);
     cast(g,r,undefined,()=>{h.hp=h.max-1});
     check('healingCeiling',h.hp,h.max);
     break;
    case 2:{
     cast(g,r,[[0,-3],[0,-6],[1.82,-5],[3,-4]]);
     const amount=first?35:18;
     for(let n=0;n<=3;n++){
       if(n)run(121);
       const total=202+n*amount;
       check('cinder'+n,dmg(),[total,total,second?total:0,0]);
     }
     run(130);check('cinderExpired',dmg(1),[202+3*amount]);
     break
    }
    case 3:
     cast(g,r,left);
     check('quakeRadius',dmg(),[188,188,second?188:0]);
     check('stance',posture(),first?100:76);
     check('recoil',foes[0].kick.length()>13,second);
     break;
    case 4:
     cast(g,r,[[0,-3],[1.7,-3]]);
     check('oneStarAtStart',[get().hits,dmg()],[1,[first?52:46,0]]);
     run(52);check('beforeLastStar',get().hits,6);
     run(2);check('sevenStars',[get().hits,dmg()],[7,first?[364,0]:[184,138]]);
     check('totalStance',posture()+posture(1),second?70:28);
     cast(g,r);run(75);
     check('singleTarget',dmg(),[first?364:322]);
     break;
    case 5:
     cast(g,r,[[0,-3],[1.9,-3]]);
     check('firstPass',dmg(),[156,156]);
     spots[0]=[0,-8];
     run(50);check('beforeReturn',dmg(),[156,156]);
     run(2);check('followingOrAnchored',dmg(),[first?278:156,first?156:second?351:278]);
     break;
    case 6:
     cast(g,r,[[0,-1.8]]);
     check('mark',dmg(),[162]);
     run(64);tap('J');run(50);
     check('detonate',[dmg(),h.qi],[[162+78+(first?187:124)],second?66:61]);
     tap('J');run(52);
     check('singleUse',dmg(),[162+78+(first?187:124)+88]);
     cast(g,r,[[0,-1.8]]);run(370);tap('J');run(48);
     check('expiry',dmg(),[162+78+(second?124:0)]);
     break;
    case 7:
     cast(g,r,[[0,-5],[1.8,-5]],()=>{foes[0].hp=hp/2;h.cds=[1.7,1.5]});
     check('halfHealth',[hp/2-foes[0].hp,dmg()[1]],[first?368:264,0]);
     // Compare with the contact point before this tick's recoil moves the foe.
     check('blinkDistance',Math.round(Math.hypot(h.p.x,h.p.z+5)*100),155);
     check('restoreEvade',h.cds.filter(x=>x===0).length,second?1:0);
     cast(g,r,undefined,()=>{foes[0].hp=hp*.3});
     check('lowHealth',hp*.3-foes[0].hp,368);
     break;
    case 8:
     cast(g,r,left,()=>{h.guardCD=.8});
     check('iceRadius',dmg(),[212,212,second?212:0]);
     check('guardReset',[h.guardCD,h.immune>.6,foes[0].slow>2.9],[0,first,true]);
     run(85);check('frostProtectionEnds',h.immune,0);
     break;
    case 9:
     cast(g,r,[[0,-3],[0,-6],[2,-4]]);
     check('shadowStart',[dmg(),h.immune>.8],[[152,152,0],second]);
     h.p.x=4;run(31);check('beforeEcho',dmg(),[152,152,0]);
     run(3);check('anchoredEcho',dmg(),[283,283,0]);
     run(32);check('extraEcho',[dmg(),h.immune>0],[[first?368:283,first?368:283,0],second]);
     break;
   }
 }
 // Read each primary contact and the rear target separately. A held J must
 // wrap to the first attack, whereas a delayed second press starts over.
 const actions=['light','light2','rise','whirl','finish','light'];
 const amounts=[78,88,104,128,184,78],reductions=[6,8,11,15,29,6];
 const wrap=values=>[...values,values[0]];
 const poses=new Set(),stancesSeen=new Set();
 function sampleCast(move){
   const {nodes,pose,tip}=h.model.userData;
   const matrices=()=>Object.values(nodes).flatMap(n=>n.matrixWorld.toArray());
   pose(1,.2,'idle',0);
   const guard=matrices();
   stancesSeen.add(guard.map(v=>v.toFixed(3)).join(','));
   let minY=Infinity,gap=0,finite=true;
   const frames=[];
   for(let f=0;f<=move.ticks;f++){
     pose(1,.2,move.action,f/move.ticks,move);
     const frame=matrices(),blade=nodes.sword.matrixWorld.elements;
     finite=finite&&frame.every(Number.isFinite);
     minY=Math.min(minY,blade[13]+blade[1]*tip);
     if(f===0||f===move.ticks)gap=Math.max(gap,...frame.map((v,i)=>Math.abs(v-guard[i])));
   }
   // Pose identity uses body joints only. Metal, length and shader colour
   // cannot make identical body animation pass this assertion.
   for(const p of [.22,move.contact,.62,.77]){
     pose(1,0,move.action,p,move);
     for(const n of ['body','a1','j1','a0','f0','f1'])
       frames.push(...nodes[n].matrixWorld.elements.map(v=>v.toFixed(3)));
   }
   poses.add(frames.join(','));
   check(move.form+'/finiteGrounded',finite&&minY>=0,true);
   check(move.form+'/return',gap<1e-6,true);
   info.forms++;
 }
 for(let g=0;g<13;g++){
   tag='sequence/'+g;
   setup(g,0,[[0,-1.7],[0,2.1]]);
   const score=scores[g-3],ticks=[],contacts=[],starts=[];
   if(score){
     const {sequence,schools}=get();
     check('forms',[schools[g-3].element,sequence.map(m=>m.form).join(' ')],score.slice(0,2));
     check('duration',sequence.map(m=>m.ticks),score[2]);
     for(const move of sequence)sampleCast(move);
   }
   h.qi=0;key('KeyJ');
   const moves=[],wounds=[],rear=[],stances=[],strengths=[],feedback=[];
   for(let i=0;i<390&&moves.length<6;i++){
     const before=dmg(),armor=posture();
     run(1);
     const now=dmg();
     if(before[0]===now[0])continue;
     moves.push(h.a);wounds.push(now[0]-before[0]);rear.push(now[1]-before[1]);
     starts.push(Math.round(h.last*120));ticks.push(Math.round(h.dur*120));contacts.push(Math.round(h.t*120));
     stances.push(posture()-armor);strengths.push(h.strength);feedback.push(h.completed);
     if(score){
       const stage=(moves.length-1)%5;
       const cue=get().arts.find(a=>a.type==='aura'&&a.ix===g-3&&a.stage===stage);
       check('aura'+moves.length,[cue?.landed,cue?.form],[true,score[1].split(' ')[stage]]);
     }
     if(moves.length===5){
       draw(1/120);
       if(g>=3)check('fifthSeal',hasSeal(g-3,false),true);
       check('finisherCount',h.fives,1)
     }
   }
   keys.delete('KeyJ');
   info.cycles++;
   check('actions',moves,actions);
   if(score){
     check('playedDuration',ticks,wrap(score[2]));
     check('intervals',starts.slice(1).map((v,i)=>v-starts[i]),score[2]);
     check('contactTicks',contacts,wrap(score[3]));
   }
   check('damage',wounds,score?wrap(score[4]):amounts);
   check('rearCoverage',rear,score?wrap(score[4].map((d,i)=>score[6].includes(i+1)?d:0)):[0,0,0,128,184,0]);
   check('stance',stances,score?wrap(score[5]):reductions);
   check('crescendo',strengths.slice(0,5).every((v,i)=>i===0||v>strengths[i-1]),true);
   check('hudStages',feedback,[1,2,3,4,5,1]);
   check('energyAndHits',[h.qi,get().hits],[66,score?6+score[6].length:8]);
   setup(g,0,[[0,-1.7]]);tap('J');run(130);tap('J');run(50);
   check('timeoutRestarts',dmg(),[score?2*score[4][0]:156]);
 }
 check('uniqueAnimation',poses.size,50);
 check('uniqueGuards',stancesSeen.size,10);
 // Check that the fifth stroke actually grants a different property on hit.
 for(let ix=0;ix<10;ix++){
   tag='fifth/'+names[ix];
   setup(ix+3,0,[[0,-1.75]]);
   h.hp=600;key('KeyJ');
   const lastTick=scores[ix][3][4],total=scores[ix][4].reduce((a,b)=>a+b,0);
   check('windup',until(()=>h.a==='finish'&&Math.round(h.t*120)===lastTick-1,350),true);
   check('notEarly',[h.fives,dmg(1)],[0,[total-scores[ix][4][4]]]);
   keys.delete('KeyJ');
   let e=foes[0];
   pin();const before=h.energy;
   if(ix===0){e.a='warn';e.dur=2;e.range=1;e.half=.2}
   if(ix===7){e.hp=100;h.cds=[.76,1.88]}
   step(1/120);
   check('contact',h.fives,1);
   switch(ix){
    case 0:check('disrupt',e.a,'hurt');break;
    case 1:check('heal',h.hp,640);break;
    case 2:run(245);check('burn',dmg(1),[total+36]);break;
    case 3:check('recoil',e.kick.length()>21,true);break;
    case 4:check('singleTarget',h.energy-before,28);break;
    case 5:run(70);check('echo',dmg(1),[total+56]);break;
    case 6:check('plumSlow',e.slow>2.3,true);break;
    case 7:check('evade',h.cds[0]>0&&h.cds[1]===0,true);break;
    case 8:
     tap('U');run(1);check('longGuard',[h.guardLength,h.frostUntil],[.4,0]);
     run(92);tap('U');run(1);check('onceOnly',h.guardLength,.24);break;
    case 9:check('invulnerable',h.immune,.48);break
   }
 }
 for(let g=3;g<13;g++)for(let mode=0;mode<3;mode++){
   tag='live/'+g+'/'+mode;
   equip(g,mode,mode);tap('K');
   for(let i=0;i<332&&get().state==='running';i++){
     if(i===81)key('KeyJ');
     step(1/120);
     if(i===33||i===142||i===271)draw(1/60)
   }
   keys.delete('KeyJ');
   const battle=get();
   check('realCombat',battle.hits>0&&[battle.hero,...battle.foes].every(
     a=>a.p.toArray().every(Number.isFinite)&&Number.isFinite(a.hp)&&a.hp>=0
   ),true);
   info.encounters++
 }
 return {count,bad,info}
}"""


def main():
    args = ['--use-angle=d3d11', '--enable-gpu', '--disable-software-rasterizer',
            '--force_high_performance_gpu', '--ignore-gpu-blocklist'] if sys.platform == 'win32' else []
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=args)
        page = browser.new_page(viewport={'width': 1280, 'height': 720})
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.on('console', lambda msg: errors.append(msg.text[:400]) if msg.type == 'error' else None)
        page.goto(Path(__file__).with_name('silktest.html').resolve().as_uri())
        page.wait_for_function('window.qa', timeout=12000)
        report = page.evaluate(CHECKS)
        browser.close()
    report['errors'] = errors
    print(json.dumps(report, ensure_ascii=False))
    return int(bool(errors or report['bad']))


if __name__ == '__main__':
    sys.exit(main())
