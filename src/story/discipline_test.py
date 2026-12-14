"""Live WebGL tests for the three mutually exclusive free-battle disciplines.
Run after node build.mjs. Only target positions/HP are pinned in the damage
comparisons. Timing, attack ranges, cooldowns, hit effects and 3D poses are live.
"""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

args = ['--use-angle=d3d11', '--enable-gpu', '--disable-software-rasterizer',
        '--force_high_performance_gpu', '--ignore-gpu-blocklist'] if sys.platform == 'win32' else []
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=args)
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:400]) if m.type == 'error' else None)
    page.goto(Path(__file__).with_name('silktest.html').resolve().as_uri())
    page.wait_for_function('window.qa')
    page.evaluate('()=>{qa.stop();qa.equip(3,0,0);qa.draw(0)}')
    for branch in (1, 2, 3):
        page.locator(f'[data-discipline="{branch}"]').click()
        page.keyboard.press(str(7+branch%3))
        assert page.evaluate('qa.get().discipline') == branch
        page.keyboard.press('z')
        page.keyboard.press('b')
        gear = 4 if branch != 2 else 3
        page.click(f'#collection [data-blade="{gear}"]')
        page.click('#take')
        page.evaluate('qa.draw(0)')
        page.keyboard.press(str(7+branch%3))
        assert page.evaluate('[qa.get().discipline,qa.get().gear]') == [branch,gear]
        page.keyboard.press('r')
        page.evaluate('qa.draw(0)')
        assert page.evaluate('qa.get().discipline') == 0
    results = page.evaluate("""()=>{
      const {get, equip, key, keys, draw, step}=qa
      const ghosts=()=>get().hero.model.parent.children.filter(o=>o.visible&&o.userData.wash?.y<0)
      const check=(ok,why)=>{if(!ok)throw Error(why+' @ '+get().elapsed+' / '+get().discipline)}
      const frame=(n,pin)=>{for(let i=0;i<n;i++){
        for(let j=0;j<2;j++){if(pin)pin();step(1/120)}
        if(i%4===0||i===n-1)draw(1/60)
      }}
      function pick(id){
        equip(3,0,0)
        if(id)key('Digit'+(6+id))
        check(get().discipline===id,'first selection')
        draw(0);check(ghosts().length===0,'ghost left over between rounds')
      }
      function play(id,far=false,attack='KeyJ'){
        pick(id)
        const {hero:h,foes}=get()
        h.p.set(0,0,0);h.prev.copy(h.p)
        const pins=far?[[0,-4],[0,-6],[0,-8],[3,-8],[-4,-5]]:
          [[0,-1.8],[0,-2],[-1,-1.5],[4,-7],[-4,-4]]
        function pin(){
          foes.forEach((e,i)=>{
            e.p.set(pins[i][0],0,pins[i][1]);e.prev.copy(e.p)
            e.a='hurt';e.t=0;e.dur=6;e.kick.set(0,0,0)
          })
        }
        foes.forEach(e=>e.hp=e.max=10000)
        pin();key(attack)
        if(far||attack!=='KeyJ')keys.clear()
        frame(2,pin)
        if(id){
          key('Digit'+(7+id%3))
          check(get().discipline===id,'mid-combat lock')
        }
        frame(40,pin)
        const active=ghosts()
        for(const m of active)check(m!==h.model&&m.userData.sourceKind===h.kind,'wrong shade')
        frame(91,pin)
        const out={hits:get().hits,wounds:foes.map(e=>10000-e.hp),shades:active.length}
        if(attack!=='KeyJ'){
          frame(95,pin)
          check(!ghosts().length,'shade after expiry')
        }
        return out
      }
      const normal=play(0,true),wave=play(1,true)
      check(normal.wounds[1]===0&&normal.wounds[2]===0,'bad range control')
      check(wave.wounds[1]>0&&wave.wounds[2]>0&&!wave.wounds[3]&&!wave.wounds[4],'piercing lane')
      const base=play(0),fold=play(2),shade=play(3)
      check(fold.hits>base.hits&&fold.wounds[0]>base.wounds[0]&&!fold.shades,'close chain')
      check(shade.hits>base.hits&&shade.shades===1,'ordinary echo')
      const heavy=play(0,false,'KeyK'),twins=play(3,false,'KeyK'),dodge=play(3,false,'Space')
      check(twins.shades===2&&twins.hits>heavy.hits,'two attacking shadows')
      check(dodge.shades===1&&dodge.hits>0,'dodge creates striking shade')
      function rehearsal(id){
        pick(id);key('KeyY');frame(1);check(get().demonstrating,'demo not running')
        key('Digit'+(7+id%3))
        check(get().discipline===id,'lock during demo')
        let visible=0
        for(let i=0;i<45;i++){frame(4);visible+=ghosts().length}
        const {hits,foes}=get()
        check(!visible&&hits>0,'invalid demo')
        return [hits,...foes.map(e=>e.hp)]
      }
      const demo=rehearsal(0)
      for(let id=1;id<=3;id++)check(JSON.stringify(rehearsal(id))===JSON.stringify(demo),'branch leaked into demo '+id)
      return {normal,wave,base,fold,shade,heavy,twins,dodge,demo}
    }""")
    browser.close()
    assert not errors, errors
    print(results)

