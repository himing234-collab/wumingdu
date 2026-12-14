"""Force a reload before an accepted request can acquire its lock."""
from persistence_test import sync_playwright, action, raw, expect, URL, KEY, sys, json
args=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
with sync_playwright() as pw:
 b=pw.chromium.launch(args=args)
 ctx=b.new_context()
 p=ctx.new_page();errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(URL)
 for expected in [2,0,1]:
  p.wait_for_selector('.folio-home')
  action(p,'bag')
  # One real exclusive lock and two queued changes, discarded with the document.
  result=p.evaluate("""async ([k,n])=>{
    await new Promise(ok=>navigator.locks.request(k,()=>new Promise(r=>{window.unlock=r;ok(1)})))
    for(const rank of [(n+1)%3,n])document.querySelector('[data-do=rank'+rank+']').click()
    const state=await navigator.locks.query()
    const pending=JSON.parse(sessionStorage.getItem(k+'.pending'))
    return [state.pending.filter(r=>r.name===k).length,JSON.parse(pending.raw).diff,pending.before===localStorage.getItem(k)]
  }""",[KEY,expected])
  assert result==[2,expected,True],result
  p.reload()
  p.wait_for_function("([k,n])=>JSON.parse(localStorage.getItem(k))?.diff===n&&!sessionStorage.getItem(k+'.pending')",arg=[KEY,expected],timeout=4000)
  assert json.loads(raw(p))['diff']==expected
 print('3 forced reloads restored latest queued value and cleared journal')
 p.wait_for_selector('.folio-home')
 data=json.loads(raw(p))
 p.evaluate("""([k,d])=>{
  const before=localStorage.getItem(k)
  sessionStorage.setItem(k+'.pending',JSON.stringify({before,raw:JSON.stringify({...d,diff:2})}))
 }""",[KEY,data])
 q=ctx.new_page();q.goto(URL)
 action(q,'bag');action(q,'rank0')
 q.wait_for_function("k=>JSON.parse(localStorage.getItem(k)).diff===0",arg=KEY)
 latest=raw(q);p.reload();p.wait_for_selector('.folio-home')
 assert p.evaluate("k=>!sessionStorage.getItem(k+'.pending')",KEY)
 assert raw(p)==latest
 assert not errors,errors
 print('Stale tab journal could not overwrite a real newer checkpoint')
 b.close()
