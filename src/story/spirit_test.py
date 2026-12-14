"""Integration checks for guarding, ripostes, and the expanding special.

Run after build.mjs has created silktest.html. This script does not build or
modify the game. The game clock advances in 1/120 s steps, independently of
the display, while the last scenarios also exercise the real input handlers.
"""
from pathlib import Path
import json
import sys

from playwright.sync_api import sync_playwright


CHECKS = r"""() => {
 const {get,equip,step,draw,key,keys,stop}=qa;
 stop();
 const tests=[], info={live:[],windows:[]};
 function check(name,actual,want=true) {
   tests.push({name,actual,want,ok:JSON.stringify(actual)===JSON.stringify(want)})
 }
 function press(code){key(code);keys.delete(code)}
 const tap=k=>press('Key'+k);
 const dt=1/120;
 let h,foes,points;
 const damage=()=>foes.map(e=>e.max-e.hp);
 const start=()=>tap('W');
 const stats=()=>[h.energy,h.guards,h.replies,h.supers,h.riposte];
 const sample=()=>[get().elapsed,get().taken,h.hp,h.a,h.t,...stats(),...damage()];
 function setup(positions=[[0,-2]],mode=0,gear=0){
   equip(gear,0,mode);
   ({hero:h,foes}=get());
   points=foes.map((e,i)=>positions[i]||[(i-2)*2.3,9.9]);
   h.p.set(0,0,0); h.d.set(0,0,-1);
   for(const e of foes){
     e.hp=e.max=5000;
     // Keep repeated hits from crossing the break threshold. Damage,
     // timing, energy, immunity and the hit tests remain the game's.
     e.sta=e.original=2000;
   }
   park();
 }
 function park(){
   foes.forEach((e,i)=>{
     e.p.set(points[i][0],0,points[i][1]);e.kick.set(0,0,0);
     if(e.hp){e.a='hurt';e.dur=20;e.t=0}
   })
 }
 function run(n,renderEvery=0){
   for(let i=0;i<n;i++){
     park();step(dt);
     if(renderEvery&&i%renderEvery===0)draw(renderEvery*dt)
   }
 }
 // Arms a genuine enemy attack just before its collision tick. No direct
 // calls to damage, block, parry, energy or success handlers are used.
 function incoming(ids=[0],what='sweep'){
   park();
   for(const id of ids){
     const e=foes[id];
     e.a='strike';e.what=what;e.hit=false;e.t=.100;e.dur=.55;
     e.range=what==='quake'?4.26:e.kind==='boss'?3.87:2.44;
     e.half=what==='quake'?Math.PI:1.2;
     e.d.copy(h.p).sub(e.p).normalize();
   }
   step(dt)
 }
 function block(code='KeyU',what='sweep'){
   press(code);run(9);incoming([0],what)
 }
 function freeze(name){
   const before=sample();tap('P');run(244);
   check(name+'/frozen',[get().state,...sample()],['paused',...before]);
   tap('P');check(name+'/resumed',get().state,'running');
 }
 function clean(name,code='Digit3'){
   press(code);
   ({hero:h,foes}=get());
   check(name,[get().state,get().taken,get().hits,h.hp,...stats()],
         ['ready',0,0,1000,0,0,0,0,0]);
   start();for(let i=0;i<100;i++)step(dt);
   check(name+'/no delayed events',[get().hits,h.guards,h.replies,h.supers],[0,0,0,0]);
 }
 setup();check('fresh',stats(),[0,0,0,0,0]);start();incoming();
 check('unguarded sweep',[h.hp,get().taken,h.guards],[916,1,0]);
 tap('U');run(8);check('too late cannot retroactively block',[h.hp,h.guards,h.riposte],[916,0,0]);
 for(const [ticks,ok] of [[1,true],[14,true],[28,true],[29,false],[48,false],[66,false]]){
   setup();tap('U');run(ticks);
   if(ticks===1)check('guard stance',[h.a,h.dur],['guard',.5]);
   if(ticks===48)check('guard recovery remains visible',h.a,'guard');
   if(ticks===66)check('guard recovery ends',h.a,'idle');
   incoming();
   info.windows.push([ticks,h.guards,h.hp]);
   check('guard/timing/'+ticks,[h.guards,h.hp,get().taken],ok?[1,1000,0]:[0,916,1]);
 }
 setup();tap('U');run(12);freeze('pause/guard');incoming();
 check('guard after pause',[h.hp,h.guards,h.energy],[1000,1,25]);
 check('riposte duration',Math.abs(h.riposte-.95)<.01);
 freeze('pause/riposte');clean('reset/guard');
 setup([[0,-1.95],[1.75,-1.65]]);press('ShiftLeft');run(6);incoming([0,1]);
 check('simultaneous attackers one reward',[h.hp,h.guards,h.energy,get().taken],[1000,1,25,0]);
 setup();tap('U');run(13);tap('U');run(18);incoming();
 check('repeated early guard does not renew',[h.guards,h.hp],[0,916]);
 setup();keys.add('KeyJ');block();run(65);keys.delete('KeyJ');
 check('holding J is not a new riposte press',[h.guards,h.replies],[1,0]);
 setup();tap('U');run(7);tap('J');run(9);incoming();run(33);
 check('J pressed and released before contact cannot riposte',[h.guards,h.replies],[1,0]);
 setup();tap('U');run(7);tap('U');run(9);incoming();run(33);
 check('U pressed and released before contact cannot riposte',[h.guards,h.replies],[1,0]);

 for(const [mode,code,reply,what] of [[0,'KeyU','J','sweep'],[0,'ShiftLeft','U','sweep'],[2,'KeyU','J','quake'],[2,'ShiftLeft','U','sweep']]){
   let tag='reply/'+mode+'/'+code+'/'+reply+'/'+what;
   setup([[0,-1.95],[1.65,-1.42],[0,-5.6]],mode);
   block(code,what);
   check(tag+'/guard',[h.hp,h.guards,get().taken],[1000,1,0]);
   tap(reply);run(1);
   check(tag+'/started',[h.a,h.dur,h.riposte],['counter',.49,0]);
   run(17);
   check(tag+'/windup',[h.replies,damage()[0]],[0,0]);
   run(3);
   check(tag+'/contact',[h.replies,damage()[0]],[1,230]);
   if(!mode)check(tag+'/splash',damage().slice(1,3),[115,0]);
   run(42);check(tag+'/settled',[h.replies,h.a],[1,'idle']);
   tap(reply);run(35);check(tag+'/consumed once',h.replies,1)
 }
 setup();block();run(110);tap('J');run(25);
 check('riposte accepted before expiry',h.replies,1);
 setup();block();run(118);tap('J');run(25);
 check('expired riposte becomes light attack',[h.replies,damage()[0]],[0,78]);
 setup();block();points[0]=[0,-10];tap('U');run(70);
 check('out of range riposte misses',[h.replies,get().hits],[0,0]);
 setup();block();tap('J');run(7);freeze('pause/counter');run(17);
 check('riposte survives pause',h.replies,1);clean('reset/counter','KeyR');

 // The outside target remains just beyond the maximum wave plus its radius.
 const radial=[[0,-1.92],[4,0],[0,7.25],[-8.7,0],[0,-10]];
 for(const e of [0,99]){
   setup(radial);h.energy=e;tap('I');run(148);
   check('special/insufficient/'+e,[h.supers,h.energy,get().hits],[0,e,0]);
 }
 for(let g=0;g<3;g++){
   setup(radial,0,g);h.energy=100;tap('I');run(1);
   let tag='special/'+g;
   check(tag+'/cast',[h.dur,h.supers,h.energy],[1.08,1,0]);
   run(24);incoming();
   check(tag+'/windup immune',[get().taken,h.hp],[0,1000]);
   run(31);
   check(tag+'/before .48',get().hits,0);
   run(14);
   check(tag+'/expansion',damage()[0]>0&&damage()[2]===0);
   run(27);
   check(tag+'/radius',damage(),[520,520,520,0,0]);
   check(tag+'/no self recharge',[h.energy,h.supers,get().hits],[0,1,3]);
   incoming();
   check(tag+'/recovery immune',[h.hp,get().taken],[1000,0]);
   run(39);incoming();
   check(tag+'/immunity ends',[h.hp,get().taken],[916,1]);
   check(tag+'/one hit per enemy',damage(),[520,520,520,0,0]);
 }
 setup(radial);h.energy=100;tap('I');run(39);freeze('pause/special');
 run(30);freeze('pause/wave');run(38);
 check('pause/wave stable',damage(),[520,520,520,0,0]);
 setup(radial);h.energy=100;tap('I');run(32);clean('reset/special');
 setup(radial);h.energy=100;tap('I');
 for(let i=0;i<18;i++){run(9);tap('I')}
 run(80);
 check('special/mashing I',[h.supers,h.energy,get().hits],[1,0,3]);
 setup([[0,-2.2]],2);h.energy=100;tap('I');run(165);
 check('special/boss once',[damage()[0],h.supers,h.energy,get().hits],[520,1,0,1]);

 const crowd=Array.from({length:18},(_,i)=>[4.68*Math.sin(i*Math.PI/9),4.68*Math.cos(i*Math.PI/9)]);
 setup(crowd,1);tap('L');run(50);
 check('energy/18 enemies one window',[h.energy,get().hits],[32,18]);
 run(48);h.qi=100;tap('L');run(58);
 check('energy/new window',h.energy,64);
 setup(crowd,1);h.energy=98;tap('L');run(58);
 check('energy/clamped',h.energy,100);
 setup(crowd,1);h.energy=100;tap('I');run(172);
 check('special/crowd exact hits',[get().hits,h.energy,h.supers],[18,0,1]);
 check('special/crowd uniform damage',damage().every(d=>d===520));
 setup(radial);h.energy=100;tap('I');run(75);points[0]=[2.4,-2.4];run(60);
 check('special/moving target still unique',damage()[0],520);
 // Detect any simulation being driven by draw calls or real time.
 let reference;
 for(const stride of [0,8,2]){
   setup(radial);h.energy=100;tap('I');run(148,stride);
   if(!stride)reference=sample();
   else check('render independence/'+stride,sample(),reference);
 }

 // Fresh live encounters, no changes to positions, health or energy.
 for(const m of [0,1,2]){
   equip(m,0,m);start();h=get().hero;
   for(let i=0;i<520&&!h.replies;i++){
     if(h.riposte>0&&h.a!=='counter')tap('J');
     else if(h.a==='idle'&&get().foes.some(e=>e.a==='warn'&&e.dur-e.t<.06&&
           e.p.distanceTo(h.p)<e.range+.28))tap('U');
     step(dt);
     if(i%13===0)draw(13*dt)
   }
   info.live.push([m,h.guards,h.replies,h.energy,get().taken]);
   check('live enemy guard/'+m,h.guards>0);
   check('live riposte/'+m,h.replies>0);
 }
 // A complete drill using only ordinary controls, including natural charging.
 equip(0,0,3);tap('G');h=get().hero;
 check('practice enabled',[h.exercise,get().mode,get().foes.length],[true,3,4]);
 for(let i=0;i<1620&&h.energy<100;i++){
   if(h.riposte>0)tap('J');
   else if(h.a==='idle'&&get().foes.some(e=>e.a==='warn'&&e.dur-e.t<.06))tap('U');
   step(dt);
 }
 check('practice charges naturally',[h.guards>=2,h.replies>=2,h.hp,h.energy],[true,true,1000,100]);
 tap('G');for(let i=0;i<90;i++)step(dt);
 check('practice stops',h.exercise,false);
 tap('I');for(let i=0;i<150;i++)step(dt);
 check('practice spends natural energy',[h.supers,h.energy,h.hp],[1,0,1000]);
 return {count:tests.length,bad:tests.filter(t=>!t.ok),info}
}"""


def main():
    args = ['--use-angle=d3d11', '--enable-gpu', '--disable-software-rasterizer',
            '--force_high_performance_gpu', '--ignore-gpu-blocklist']
    errors = []
    with sync_playwright() as pl:
        browser = pl.chromium.launch(args=args)
        page = browser.new_page(viewport={'width': 1280, 'height': 720})
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text[:400]) if m.type == 'error' else None)
        page.goto(Path(__file__).resolve().with_name('silktest.html').as_uri())
        page.wait_for_function('window.qa', timeout=12000)
        report = page.evaluate(CHECKS)
        # Walk the user-facing tutorial from a fresh squad screen. React to
        # the visible gold signal instead of reading the AI's hidden timers.
        page.evaluate("() => {qa.equip(0,0,0);qa.draw(0)}")
        page.keyboard.press('g')
        page.evaluate('window.drillHero=qa.get().hero;void 0')
        for label, action in [('格挡', 'u'), ('反击', 'j')]:
            cue = page.evaluate("""label => {
              for(let i=0;i<78;i++){
                for(let j=0;j<4;j++)qa.step(1/120);
                qa.draw(1/30);
                const word=document.getElementById('windowWord');
                if(!word.parentNode.hidden && word.textContent.startsWith(label)
                    && document.getElementById('ward').classList.contains('gold'))
                  return true;
              }
              return false
            }""", label)
            report['count'] += 1
            if not cue:
                report['bad'].append(dict(name='drill/visible cue '+action, actual=False, want=True))
            page.keyboard.press(action)
        actual = page.evaluate("""() => {
          for(let i=0;i<40;i++)qa.step(1/120);
          const {hero:h,mode}=qa.get();
          return [mode,h===window.drillHero,h.exercise,h.guards,h.replies,h.hp]
        }""")
        want = [3, True, True, 1, 1, 1000]
        report['count'] += 1
        if actual != want:
            report['bad'].append(dict(name='drill/same encounter', actual=actual, want=want))
        # This second pass reaches the DOM keyboard listeners, in addition to
        # the internal key dispatch used in the sub-frame timing assertions.
        for button in ('u', 'ShiftLeft', 'i', 'rightclick', '#ward', '#spirit'):
            page.evaluate("() => {qa.equip(0,0,0);qa.get().hero.energy=100;qa.draw(0)}")
            if button.startswith('#'):
                page.locator(button).click(timeout=2400)
            elif button == 'rightclick':
                page.mouse.click(640, 360, button='right')
            else:
                page.keyboard.press(button)
            actual = page.evaluate("""() => {
              for(let i=0;i<4;i++)qa.step(1/120);
              qa.draw(1/30);
              const h=qa.get().hero;
              return [h.a==='guard',h.supers]
            }""")
            special = button in ('i', '#spirit')
            want = [not special, int(special)]
            report['count'] += 1
            if actual != want:
                report['bad'].append(dict(name='input/'+button, actual=actual, want=want))
        browser.close()
    report['errors'] = errors
    print(json.dumps(report, ensure_ascii=False))
    return int(bool(errors or report['bad']))


if __name__ == '__main__':
    sys.exit(main())
