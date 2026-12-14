"""Smoke test the actual offline release using the UI and real browser input."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
file=(Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name('index.html')).resolve().as_uri()
args=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer','--force_high_performance_gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
with sync_playwright() as pw:
 b=pw.chromium.launch(args=args)
 p=b.new_page(viewport={'width':1366,'height':768});p.set_default_timeout(6200)
 errors=[];remote=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:400]) if m.type=='error' else None)
 p.on('request',lambda req:remote.append(req.url) if req.url.startswith("http") else None)
 p.goto(file);p.wait_for_function("document.getElementById('game').width>800")
 assert p.evaluate('typeof window.qa==="undefined"')
 p.click('[data-do=free]')
 press=p.keyboard.press;wait=p.wait_for_function
 assert p.locator('#activeBlade').text_content()=='轩辕'
 press('b');p.wait_for_selector('#vault[open]')
 names=['轩辕','湛卢','赤霄','泰阿','七星龙渊','干将','莫邪','鱼肠','纯钧','承影']
 p.locator('#inspect').click()
 for i,name in enumerate(names):
  if i:press('ArrowRight')
  p.wait_for_function("n=>document.querySelector('#exTitle').textContent===n",arg=name)
  p.wait_for_timeout(105)
  assert p.locator('#jade').is_visible()
  p.locator('[data-place="2"]').click()
  assert p.locator('[data-place="2"]').get_attribute('aria-pressed')=='true'
  p.locator('[data-place="0"]').click()
 p.click('#mount')
 assert p.locator('#activeBlade').text_content()=='承影'
 p.reload();p.click('[data-do=free]');p.wait_for_function("document.querySelector('#activeBlade').textContent==='承影'")
 press('b')
 for shelf,n in [('old',10),('odd',14)]:
  p.click('#'+shelf)
  assert p.locator('#collection button:visible').count()==n
  p.click('#inspect')
  seen=set()
  for j in range(n):
   if j:press('ArrowRight')
   p.wait_for_timeout(85)
   seen.add(p.locator('#exTitle').text_content())
  assert len(seen)==n,seen
  p.click('#backToBook')
 print('3D archive OK',flush=True)
 p.click('#royal');assert p.locator('#collection button:visible').count()==10
 p.click('#collection [data-blade="3"]');p.click('#take')
 press('b');p.click('#collection [data-blade="10"]')
 assert '惊鲤潜渊' in p.locator('#method').inner_text()
 p.click('#audition')
 wait("!document.querySelector('#rehearsal').hidden && document.querySelector('#strokes').dataset.index==='5'")
 assert '断潮' in p.locator('#strokeName').inner_text()
 p.click('#nextArt')
 wait("document.querySelector('#chapter').textContent==='霜华映雪'")
 for i in range(2):press(']')
 wait("document.querySelector('#chapter').textContent==='山河敕令'")
 press('y')
 wait("document.querySelector('#strokes').dataset.index==='1'")
 press('1');p.keyboard.down('j')
 wait("document.getElementById('strokes').dataset.index==='5'");p.keyboard.up('j')
 print('fifth',p.locator('#strokeName').text_content(),flush=True)
 press('0');press('g')
 wait("!document.querySelector('#windowCue').hidden && document.querySelector('#windowWord').textContent.includes('格挡')")
 press('u')
 wait("!document.querySelector('#windowCue').hidden && document.querySelector('#windowWord').textContent.includes('反击')")
 press('j')
 wait("document.querySelector('#attack').textContent==='连斩' && parseInt(document.querySelector('#spiritVal').textContent)>25")
 press('2');p.keyboard.down('j')
 wait("document.querySelector('#spirit').classList.contains('charged')")
 p.keyboard.up('j');p.wait_for_timeout(115);press('i')
 wait("!document.querySelector('#scripture').hidden")
 # A surviving elite can be outside the opening sequence or the radius of the ultimate.
 p.keyboard.down('j')
 wait("!document.querySelector('#veil').hidden",timeout=11000)
 p.keyboard.up('j')
 result=p.locator('#text').inner_text()
 assert '大招 1 次' in result and '击败 18 人' in result,result
 p.locator('#choices [data-path="1"]').click()
 p.locator('#resume').click()
 assert '天命' in p.locator('#activeBlade').text_content()
 print(result,flush=True)
 press('b')
 for x,y in [(390,844),(844,390),(1280,720)]:
  p.set_viewport_size({'width':x,'height':y})
  p.click('#collection [data-blade="7"]')
  assert p.evaluate('vault.scrollWidth<=vault.clientWidth+1')
  p.click('#inspect');p.wait_for_timeout(280)
  assert p.locator('#exTitle').text_content()=='七星龙渊'
  p.click('#backToBook')
 press('b')
 press('0')
 for j in range(6):
  press('z')
  assert p.locator('#actorName').text_content()==['杜雁回','傅小满','陶青禾','桑砚','祝凭风','江照夜'][j]
  assert '轩辕' in p.locator('#activeBlade').text_content()
  press('c')
  assert p.locator('#washMode').get_attribute('aria-pressed')==('false' if j%2==0 else 'true')
 press('m')
 p.click('[data-master="4"]');p.click('[data-form="2"]');p.click('#trial')
 assert '逍遥' in p.locator('#lineage').text_content()
 assert '移花局' in p.locator('#schoolName').text_content()
 press('n');p.wait_for_timeout(500)
 assert not errors,errors
 assert not remote,remote
 print('Offline UI OK',flush=True)
 b.close()

