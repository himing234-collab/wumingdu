"""A bounded history test of two cooperating pages; requires a Web Locks browser."""
from persistence_test import sync_playwright, action, raw, expect, URL, KEY, sys, json
args=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
with sync_playwright() as pw:
 b=pw.chromium.launch(args=args)
 observed=[]
 for first in (0,1):
  c=b.new_context()
  tabs=[c.new_page(),c.new_page()]
  for t in tabs:
   t.set_default_timeout(8000)
   t.goto(URL);t.wait_for_selector('.folio-home')
   assert t.evaluate('!!navigator.locks')
   action(t,'bag')
  a,z=tabs[first],tabs[1-first]
  assert raw(a)==raw(z)==None
  a.evaluate("""key=>new Promise(ok=>{
   navigator.locks.request(key,()=>new Promise(done=>{window.unhold=done;ok(1)}))
  })""",KEY)
  for t,idx in ((a,first),(z,1-first)):
   t.evaluate("i=>document.querySelector('[data-do=rank'+i+']').click()",idx*2)
  queued=a.evaluate("""async k=>(await navigator.locks.query()).pending.filter(r=>r.name===k).length""", KEY)
  assert queued==2 and raw(a)==None,queued
  a.evaluate('unhold()')
  expect(z.locator('.save')).to_contain_text('其他页面')
  assert raw(z)==raw(a)
  d=json.loads(raw(a))
  assert d['diff']==first*2 and d['at']=='new' and len(d['gear']['styles'])==34
  assert a.evaluate("""async k=>(await navigator.locks.query()).pending.filter(r=>r.name===k).length""", KEY)==0
  observed.append((first,queued,d['diff']))
  c.close()
 assert len(observed)==2 and {x[2] for x in observed}=={0,2}
 print('Observed two competing writers (winner, queued, difficulty)',observed)
 # The fallback must still reject an already stale snapshot without Web Locks.
 c=b.new_context()
 c.add_init_script("Object.defineProperty(navigator,'locks',{value:undefined})")
 p,q=c.new_page(),c.new_page()
 for t in (p,q):
  t.goto(URL);t.wait_for_selector('.folio-home');action(t,'bag')
  assert t.evaluate('!navigator.locks')
 action(p,'rank2')
 action(q,'rank0')
 expect(q.locator('.save')).to_contain_text('其他页面')
 assert json.loads(raw(p))['diff']==2
 print('Fallback stale writer rejected')
 b.close()
