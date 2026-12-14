"""Headless 120 Hz regression checks. Use silktest.html from node build.mjs."""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright


CHECKS = r"""() => {
 const {stop, key, keys, get, step, draw, equip}=qa;
 stop();
 const tests=[], info={};
 const check=(name,actual,want)=>tests.push({name,actual,want,ok:JSON.stringify(actual)===JSON.stringify(want)});
 const tap=k=>{key('Key'+k);keys.delete('Key'+k)};
 let spots, enemies, h, count;
 const setup=(gear,route,positions=[[0,-4]])=>{
   equip(gear,route,0);
   ({hero:h,foes:enemies}=get());
   count=positions.length;
   spots=enemies.map((e,i)=>positions[i]||[2.15*(i-2),9.7]);
   h.p.set(0,0,0);h.d.set(0,0,-1);
   enemies.forEach(e=>{e.hp=e.max=3000});
   pin();
 };
 // Repeatable target dummies. Preserve combat effects, remove AI and recoil.
 function pin() {
   enemies.forEach((e,i)=>{
     e.p.set(spots[i][0],0,spots[i][1]);e.kick.set(0,0,0);
     if(e.hp){e.a='hurt';e.t=0;e.dur=99}
   })
 }
 function run(steps) {
   for(let i=0;i<steps;i++){pin();step(1/120)}
 }
 const damage=()=>enemies.slice(0,count).map(e=>e.max-e.hp);
 const poise=()=>enemies.slice(0,count).map(e=>e.original-e.sta);
 const arts=()=>get().arts.map(a=>a.type);
 const snap=()=>[damage(),h.qi];

 // The user moves after casting. The 2nd enemy only overlaps the redirected ray.
 for(const [route,want] of [[0,[84,140]],[1,[224,0]],[2,[179,95]]]) {
   setup(0,route,[[0,-4],[3.75,-4]]);
   tap('K');run(64);
   check('water/out/'+route,snap(),[[84,0],50]);
   h.p.x=6;run(125);
   check('water/steering/'+route,damage(),want);
   run(155);
   check('water/catch/'+route,get().shots.length,0)
 }
 setup(0,2);tap('K');run(190);
 check('water/shared return mark',damage(),[179]);
 check('water/poise once',poise(),[18]);
 setup(0,0);tap('K');run(190);
 check('water/full',damage(),[224]);
 check('water/slow',enemies[0].slow>0,true);run(250);
 check('water/slow ends',enemies[0].slow,0);
 setup(0,1,[[0,-4],[0,-6.2]]);tap('K');run(65);
 enemies[0].hp=0;run(210);
 check('water/no retarget after first dies',[damage()[1],get().shots.length],[84,0]);

 // Two hits on a single target, no line. Burn refresh should not stack.
 setup(1,0);tap('K');run(137);
 check('fire/solo',snap(),[[204],50]);
 check('fire/poise',poise(),[19]);
 check('fire/no solo line',arts().includes('thread'),false);
 run(380);check('fire/burn 3 x 10',damage(),[234]);
 setup(1,0);tap('K');run(93);tap('K');run(560);
 check('fire/refreshed burn',snap(),[[438],20]);
 setup(1,0,[[0,-4],[2.6,-4]]);tap('K');run(100);
 check('fire/link touches both endpoints',damage(),[177,177]);
 check('fire/link poise',poise(),[19,9]);
 check('fire/line drawn',arts().includes('thread'),true);
 run(400);check('fire/only first burns',damage(),[207,177]);
 setup(1,0);enemies[0].hp=210;
 enemies.slice(1).forEach(e=>e.hp=0);
 tap('K');run(146);check('fire/burn approaching last hit',enemies[0].hp,6);
 run(65);check('fire/burn ends fight',[enemies[0].hp,get().state],[0,'won']);
 setup(1,0,[[-2.2,-4],[2.2,-4],[0,-8]]);tap('K');run(50);
 spots[2]=[0,-4];run(48);
 check('fire/third enters line',damage(),[177,177,75]);
 setup(1,1,[[0,-4],[1.8,-4]]);tap('K');run(133);
 check('fire/merge before bloom',snap(),[[204,0],50]);
 run(380);check('fire/merge bloom',damage(),[299,65]);
 setup(1,1,[[0,-4],[1.8,-4]]);tap('K');run(133);
 spots[0]=[0,-8];run(380);
 check('fire/bloom fixed location',damage(),[234,65]);
 setup(1,1,[[0,-4],[1.8,-4]]);enemies[0].hp=72;tap('K');run(280);
 check('fire/two hits required for bloom',damage()[1],0);
 setup(1,2,[[0,-3.6],[3.6,-3.6]]);tap('K');run(130);
 check('fire/lit road replaces line',damage(),[102,102]);
 check('fire/road drawn',arts().includes('road'),true);
 const pace=()=>{
   // S follows the camera. Verify direction separately from ground speed.
   h.p.set(1.8,0,-3.6);
   const yaw=get().yaw;
   key('KeyS');run(4);keys.delete('KeyS');
   const dx=h.p.x-1.8,dz=h.p.z+3.6;
   check('fire/road camera-relative motion',Math.abs(Math.atan2(dx,dz)-yaw)<.001,true);
   return Math.round(Math.hypot(dx,dz)/(4*7.25/120)*100)
 };
 check('fire/road speed %',pace(),130);run(388);
 check('fire/after road %',pace(),100);
 check('fire/no stale events',arts(),[]);

 // Probe both timing boundaries against input-time simulation ticks.
 const two=[[0,-2.25],[3.6,-2.25]];
 const play=(route,targets=two,when=84)=>{
   setup(2,route,targets);tap('K');run(when);tap('K');run(12)
 };
 info.beat=[];
 for(const n of [68,71,72,73,84,95,96,97,100]) {
   play(0,two,n);
   info.beat.push([n,...snap()]);
   if(n<72)check('rain/early/'+n,snap(),[[212,35],50]);
   if(n>=72&&n<=96)check('rain/beat/'+n,snap(),[[277,35],50]);
 }
 setup(2,0,[[0,-3],[4.1,-3]]);tap('K');run(130);
 check('rain/outside chain range',damage(),[212,0]);
 check('rain/poise',poise(),[16,0]);
 setup(2,0);h.qi=30;tap('K');run(76);tap('P');run(440);
 tap('P');run(12);tap('K');run(12);
 check('rain/zero qi after pause',snap(),[[277],0]);
 setup(2,0);tap('K');run(12);tap('K');run(68);
 check('rain/premature input not buffered',snap(),[[212],50]);
 setup(2,0);tap('K');run(8);key('Space');keys.delete('Space');run(120);
 check('rain/evade interrupts windup',[damage(),!!get().rhythm],[[0],false]);
 play(1);check('rain/stored',snap(),[[212,35],50]);
 tap('J');run(49);
 check('rain/release and refund',snap(),[[355,35],67]);
 play(1);tap('K');run(84);draw(1/60);
 check('rain/new beat takes display priority',document.getElementById('tap').textContent.includes('K'),true);
 play(1);run(390);tap('J');run(49);
 check('rain/stored note expires',snap(),[[290,35],61]);
 play(1);[spots[0],spots[1]]=[spots[1],spots[0]];
 tap('J');run(49);
 check('rain/swapped target',snap(),[[212,113],61]);
 play(2,[[0,-3],[1.6,-3.7],[-1.67,-3.4],[2.6,-5.1],[-2.9,-5]]);
 run(62);
 let d=damage();
 check('rain/3 secondary notes',[d[0],d.slice(1).sort((a,b)=>a-b)],[212,[0,45,45,80]]);
 play(2,[[0,-3]]);run(62);check('rain/no secondary target',damage(),[212]);
 setup(2,0,[[0,-3],[4,-3]]);tap('K');run(98);
 check('rain/exactly 4m chains',damage(),[212,35]);

 for(let g=0;g<3;g++){
   setup(g,0,[[0,-1.8],[0,2]]);h.qi=0;
   key('KeyJ');run(135);
   check('combo/three forward strikes/'+g,snap(),[[270,0],33]);
   run(93);keys.delete('KeyJ');
   check('combo/5 hits with two circular finishers/'+g,snap(),[[582,312],55]);
   setup(g,0,[[0,-3],[0,3],[4,0],[-4,0],[0,6.2]]);
   tap('L');run(110);
   check('L/area and cost/'+g,snap(),[[196,196,196,196,0],30]);
   setup(g,0);h.qi=29;tap('K');run(132);
   check('insufficient qi/'+g,snap(),[[0],29]);
 }

 // Input, pause state, free movement and cleanup across all nine combinations.
 for(let g=0;g<3;g++)for(let p=0;p<3;p++){
   let name=g+'/'+p;
   setup(g,p);tap('K');run(65);draw(1/60);
   let before=JSON.stringify([get().elapsed,damage(),arts()]);
   tap('P');run(150);
   check('pause/'+name,JSON.stringify([get().elapsed,damage(),arts()]),before);
   tap('P');run(8);key('Digit3');keys.delete('Digit3');
   let s=get();
   check('reset/'+name,[s.state,s.mode,s.shots.length,s.arts.length,!!s.rhythm,s.hits,s.hero.qi],
                       ['ready',2,0,0,false,0,80]);
   tap('J');for(let i=0;i<300;i++)step(1/120);
   check('no delayed hit/'+name,get().hits,0);
   equip(g,p,3);tap('K');
   for(let i=0;i<220;i++){
     if(g===2&&i===84)tap('K');
     step(1/120);if(i%29===0)draw(1/60)
   }
   check('free/'+name,[get().hits,get().hero.qi,get().state],[0,80,'running']);
   for(const m of [0,1,2]){
     equip(g,p,m);tap('K');
     for(let i=0;i<510;i++){
       if(g===2&&i===84)tap('K');
       if(i===136)key('KeyJ');
       if(i===236)tap('L');
       step(1/120);
       if(i%40===0)draw(1/60)
     }
     s=get();
     check('live AI/'+name+'/'+m,s.hits>0&&s.hero.p.toArray().every(Number.isFinite)&&
           s.foes.every(e=>e.p.toArray().every(Number.isFinite)),true)
   }
 }
 // Fresh full encounters, no mutation of combat state. Use only game inputs.
 // Read warning windows for a precise dodge. This verifies reachability, not difficulty.
 info.clearSeconds=[];
 for(let g=0;g<3;g++)for(let r=0;r<3;r++)for(let m=0;m<3;m++){
   equip(g,r,m);key('KeyJ');
   for(let i=0;i<5400;i++){
     const {hero:h,foes,elapsed,state,rhythm}=get();
     if(state!=='running')break;
     let danger=foes.some(e=>e.hp&&(
       (e.a==='warn'&&e.dur-e.t<.05&&e.p.distanceTo(h.p)<e.range+1)||
       (e.a==='strike'&&e.what==='rush'&&e.p.distanceTo(h.p)<2.6)
     ));
     if(danger&&!h.ifr&&h.a!=='dash'&&h.cds.includes(0)){
       key('Space');keys.delete('Space');
     }else if(rhythm?.landed&&elapsed-rhythm.start>.651)tap('K');
     else if(h.a==='idle'||h.t>=h.dur-1/120){
       if(foes.filter(e=>e.hp&&e.p.distanceTo(h.p)<4.95).length>=3&&h.qi>=50)tap('L');
       else if(!rhythm&&h.qi>=30&&foes.some(e=>e.hp&&e.p.distanceTo(h.p)<6))tap('K');
     }
     step(1/120)
   }
   const {elapsed,state,foes}=get();
   info.clearSeconds.push(+elapsed.toFixed(1));
   check('complete/'+g+'/'+r+'/'+m,[state,foes.filter(e=>e.hp).length],['won',0]);
 }
 return {count:tests.length,bad:tests.filter(t=>!t.ok),info}
}"""


def main():
    args = ['--use-angle=d3d11', '--enable-gpu', '--disable-software-rasterizer',
            '--force_high_performance_gpu', '--ignore-gpu-blocklist']
    errors = []
    with sync_playwright() as pl:
        b = pl.chromium.launch(args=args)
        p = b.new_page(viewport={'width': 1280, 'height': 720})
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('console', lambda m: errors.append(m.text[:400]) if m.type == 'error' else None)
        p.goto(Path(__file__).resolve().with_name('silktest.html').as_uri())
        p.wait_for_function('window.qa', timeout=10000)
        report = p.evaluate(CHECKS)
        b.close()
    report['errors'] = errors
    print(json.dumps(report, ensure_ascii=False))
    return int(bool(errors or report['bad']))


if __name__ == '__main__':
    sys.exit(main())
