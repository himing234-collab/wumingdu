"""Verify the playable single-cycle preview and whiffs under the same fixed step."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

arg=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer','--force_high_performance_gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
with sync_playwright() as playwright:
    browser=playwright.chromium.launch(args=arg)
    page=browser.new_page(viewport=dict(width=1280,height=720))
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('console',lambda msg:errors.append(msg.text[:320]) if msg.type=='error' else None)
    page.goto(Path(__file__).with_name('silktest.html').resolve().as_uri())
    page.wait_for_function('window.qa')
    counts=page.evaluate("""()=>{
      const {stop,step,key,get,keys,draw,equip}=qa;
      stop();
      const tick=()=>step(1/120);
      function check(ok,why){if(!ok)throw Error(why+' '+get().gear+' '+get().elapsed)}
      let contacts=0,miss=0;
      const strokes=new Set();
      for(let i=0;i<10;i++){
        equip(3+i,0,0);key('KeyY');draw(0);
        const {hero:h,sequence,foes}=get();
        check(get().demonstrating&&foes.length===1,'setup');
        let j=0;
        for(let k=0;k<475;k++){
          tick();if(k%5===0)draw(5/120);
          if(j<h.completed){
            const a=get().arts.find(e=>e.type==='aura'&&e.stage===j);
            check(a&&a.ix===i&&a.landed&&a.form===sequence[j].form,'preview contact');
            strokes.add(a.form);contacts++;j++;
            const time=get().elapsed,age=a.t;
            key('KeyP');tick();tick();
            check(time===get().elapsed&&age===a.t,'paused clock');key('KeyP');
          }
        }
        check(h.fives===1&&h.a==='idle'&&h.completed===5&&!get().autoplay,'one replay');
        key('BracketRight');
        check(get().gear===3+(i+1)%10&&!get().hits&&get().arts.length===0,'clean switch');
        key('BracketLeft');check(get().gear===3+i,'return');
        key('KeyJ');check(!get().autoplay,'control');
        // One stationary target, deliberately well outside every authored volume.
        const enemy=get().foes[0],p=get().hero;
        enemy.stand.set(10,0,-4);enemy.p.copy(enemy.stand);p.p.set(-8,0,3);
        p.qi=0;
        j=0;
        for(let k=0;k<385&&j<5;k++){
          tick();
          if(p.completed>j){
            const a=get().arts.find(e=>e.type==='aura'&&e.stage===j);
            check(a&&!a.landed&&!get().hits&&!p.qi&&!p.energy&&enemy.hp===enemy.max,'whiff');
            check(!get().arts.some(e=>e.type==='seal'),'miss spawned impact seal');
            draw(1/60);miss++;j++
          }
        }
        keys.clear();check(j===5,'all whiffs');
        key('Digit1');check(!get().demonstrating&&get().foes.length===5,'resume');
      }
      return [contacts,miss,strokes.size]
    }""")
    assert counts==[50,50,50] and not errors,(counts,errors)
    print('50 unique contacts, 50 whiffs, pause, cycle and control OK')
    browser.close()
