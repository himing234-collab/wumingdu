"""Input, feedback, objective forgiveness and recovery with a real browser.
Run after node build.mjs. Optional second argument is a previous QA build for timing only.
"""
from pathlib import Path
import sys,statistics,math
from playwright.sync_api import sync_playwright
args=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer','--force_high_performance_gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
file=Path(__file__).resolve().with_name('silktest.html').as_uri()

def latency(page,uri,new):
 page.goto(uri);page.wait_for_function("window.qa")
 page.wait_for_timeout(900)
 page.keyboard.press('j');page.wait_for_timeout(650)
 page.evaluate("""()=>{
 const k=document.querySelector('[data-action=KeyJ]')
 window.times=[]
 const rig=qa.get().hero.model.userData,pose=rig.pose
 rig.pose=function(...v){
  const row=times.at(-1)
  if(row&&!('pose' in row)&&v[2]!=='idle'&&v[3]>0)row.pose=performance.now()-row.t
  return pose.apply(this,v)
 }
 addEventListener('keydown',event=>{
  if(event.code!=='KeyJ')return
  const t=performance.now()
  const row={};times.push(row)
  row.t=t
  function submitted(){
   if(qa.get().hero.a!=='idle')row.draw=performance.now()-t
   else if(performance.now()-t<500)requestAnimationFrame(submitted)
  }
  requestAnimationFrame(submitted)
 },true)
 addEventListener('keydown',event=>{
  if(event.code==='KeyJ'&&k.classList.contains('pressed'))times.at(-1).ack=performance.now()-times.at(-1).t
 })
 }""")
 for i in range(32):
  page.evaluate("qa.equip(3,0,3)")
  page.wait_for_timeout(37+(i*23)%41)
  page.keyboard.press("j")
  page.wait_for_function("Number.isFinite(times.at(-1)?.draw)&&Number.isFinite(times.at(-1)?.pose)")
  page.wait_for_timeout(155)
 rows=page.evaluate("times")
 assert len(rows)==32
 def quant(k):
  a=sorted(float(r[k]) for r in rows if k in r)
  return (len(a),round(statistics.median(a),2),round(a[math.ceil(len(a)*.95)-1],2),round(a[-1],2)) if a else (0,)
 print('updated' if new else 'prior','n,p50,p95,max ms',quant('ack'),quant('draw'),quant('pose'),flush=True)
 if new: assert quant('ack')[0]==32
 assert quant('draw')[0]==32 and quant('pose')[0]==32

with sync_playwright() as pw:
 b=pw.chromium.launch(args=args)
 p=b.new_page(viewport={'width':1366,'height':768});p.set_default_timeout(6000)
 errors=[];p.on('pageerror',lambda e: errors.append(e.stack[:400]))
 if len(sys.argv)>1 and sys.argv[1]!='--checks':latency(p,Path(sys.argv[1]).resolve().as_uri(),False)
 if '--checks' not in sys.argv:latency(p,file,True)
 p.goto(file);p.wait_for_function('window.qa')
 print(p.evaluate("""()=>{
 const {get,stop,step,draw,key,equip,keys}=qa;stop()
 let n=0
 function ok(x,msg){if(!x)throw Error(msg);n++}
 function run(ticks){for(let i=0;i<ticks;i++)step(1/120)}
 function tap(k){key(k);keys.delete(k)}
 function setup(){equip(3,0,3);return get().hero}
 let h=setup()
 tap('KeyJ');ok(!get().hits&&!h.accent,'optimistic damage');run(30)
 ok(h.hit&&!get().hits&&!h.accent,'whiff')
 equip(3,0,0);h=get().hero
 tap('KeyJ');run(16);ok(!get().hits&&!h.accent,'before contact');run(1);draw(1/120)
 ok(h.accent&&get().hits>0,'confirmed')
 let bone=h.model.userData.nodes.sword,first=bone.quaternion.clone(),t=get().elapsed
 run(2);draw(1/120);ok(first.angleTo(bone.quaternion)<1e-6&&get().elapsed>t,'hitstop')
 run(8);draw(1/120);ok(first.angleTo(bone.quaternion)>.005,'released')
 run(30);ok(!h.accent&&h.a==='idle','recovery')
 h=setup();h.guardCD=.078;tap('KeyU');tap('KeyJ');run(7);ok(h.a==='idle','guard did not start early')
 run(4);ok(h.a==='guard','guard priority')
 h=setup();h.guardCD=.15;tap('KeyU');run(31);ok(h.a==='idle','long cooldown refused')
 h=setup();h.cds=[.073,.31];tap('Space');run(6);ok(!h.ifr,'early iframe');run(4);ok(h.a==='dash'&&h.ifr>0,'buffered dash')
 h=setup();h.cds=[.22,.31];tap('Space');run(31);ok(h.a==='idle'&&!h.ifr,'long cooldown refused')
 h=setup();tap('KeyJ');run(5);tap('KeyU');window.dispatchEvent(new Event('blur'));run(3)
 ok(get().state==='paused'&&!keys.size,'blur');tap('KeyP');run(60);ok(h.a==='idle','no stuck guard')
 return {checks:n}
 }"""),flush=True)
 p.goto(file+'#story');p.reload();p.wait_for_function('window.qa');p.evaluate("qa.stop()")
 for action in ['resume','start1','skip','play']:p.click('[data-do="'+action+'"]')
 print(p.evaluate("""()=>{
 const {get,step,key,draw}=qa
 const {hero:h,tasks:t}=get(),g=t.next.p
 key('KeyT');if(!t.status().auto)throw Error('nav did not start')
 key('KeyT');if(t.status().auto)throw Error('nav did not stop')
 const run=(dx,n)=>{for(let i=0;i<n;i++){h.p.copy(g);h.p.x+=dx;step(1/120)}return t.status().part}
 let a=run(1.67,10),b=run(1.6,10),c=run(1.67,6),d=run(1.67,10),e=run(1.67,16),f=run(1.57,6),j=run(2.15,5)
 if(a!==0||b<=0||c<=b||d<=c||e!==d||f<=e||j!==f)throw Error(JSON.stringify({a,b,c,d,e,f,j}))
 return {a,b,c,d,e,f,j}
 }"""))
 p.goto(file.replace('silktest','index'));p.click('[data-do=free]')
 p.click('#tweak');p.wait_for_selector('#feelBtn');p.click('#feelBtn');p.click('.feelDone')
 p.click('#dress');p.wait_for_selector('#washMode');p.click('#washMode')
 p.keyboard.press('j')
 p.evaluate("""()=>{window.loss=document.querySelector('#game').getContext('webgl2').getExtension('WEBGL_lose_context');loss.loseContext()}""")
 p.wait_for_selector('#restGl[open]');p.wait_for_timeout(350);p.evaluate('loss.restoreContext()')
 p.wait_for_selector('#restGl',state='hidden')
 p.click('#resume');p.keyboard.down('j')
 p.wait_for_function("document.querySelector('#strokes').dataset.index==='3'")
 p.keyboard.up('j')
 assert not errors,errors
 print('Lost WebGL -> recovered -> resumed 3rd hit, no page errors')
 b.close()
