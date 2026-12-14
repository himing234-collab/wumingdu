"""Exercise story with only real gameplay inputs under the QA fixed tick clock."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
args=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer','--force_high_performance_gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
root=Path(__file__).resolve().parent
with sync_playwright() as pl:
 b=pl.chromium.launch(args=args)
 p=b.new_page(viewport={'width':1224,'height':688})
 p.set_default_timeout(7300)
 err=[]
 p.on('pageerror',lambda e:err.append(e.stack[:550]))
 p.on('console',lambda m:err.append(m.text[:250]) if m.type=='error' else None)
 p.goto((root/'silktest.html').as_uri()+'#story',timeout=15000);p.wait_for_function('window.qa');p.evaluate('qa.stop()')
 for ix,(picks,diff) in enumerate([('001111',0),('110001',0),('101000',1)]):
  if ix:
   p.evaluate("""()=>{localStorage.removeItem("ferry.guiming.v1")}""")
   p.reload();p.wait_for_function('window.qa');p.evaluate('qa.stop()')
  report=p.evaluate("""([picks,diff])=>{
   const {get,key,keys,step,draw}=qa,rows=[];
   function hit(id){
    const b=document.querySelector('[data-do="'+id+'"]');
    if(!b)throw Error('No '+id+' on '+get().bookUI.page);b.click()
   }
   function tap(k){key('Key'+k);keys.delete('Key'+k)}
   hit('resume');hit('start'+diff)
   for(let n=0;n<6;n++){
    if(n)hit('resume')
    hit('skip')
    for(let l=0;l<2;l++){
     if(l)hit('next')
     hit('play')
     const {voyage:v,tasks:t,hero:h}=get()
     if(v.n!==n||v.leg!==l)throw Error('Bad voyage')
     const samples=[]
     key('KeyJ')
     for(let s=0;s<8400;s++){
      if(get().state==='end')break
      if(!Number.isFinite(h.p.x)||!get().foes.every(e=>isFinite(e.p.x+e.p.z)))throw Error('NaN '+n+' '+l)
      if(s%12===0){
       const living=get().foes.filter(e=>e.hp>0)
       if(!living.length){
        keys.delete('KeyJ')
        if(t.next&&!t.move())tap('T')
       }else{
        if(!keys.has('KeyJ'))key('KeyJ')
        if(h.energy>=100&&h.a!=='ultimate')tap('I')
        if(s%360===0&&h.qi>46&&h.a!=='ultimate')tap('K')
       }
      }
      step(1/120)
      if(s%48===0){
       draw(1/60)
       if(!isFinite(get().cam.position.x))throw Error('NaN camera '+n+' '+l)
      }
      if(s%1200===0)samples.push([get().hits,h.hp,t.status().progress])
     }
     const {bookUI:q,elapsed}=get();keys.clear()
     rows.push([n,l,h.hp,Math.round(elapsed),q.page])
     if(q.page!==(l?'after':'half'))return {rows,samples,at:t.next,hero:h.p}
    }
    hit('skip');hit('pick'+picks[n]);hit('sail')
   }
   const {bookUI:g}=get();
   if(g.page!=='end'||g.save.c.join('')!==picks)throw Error('bad ending')
   hit('epilogue');hit('journal');hit('map')
   return {rows,paths:g.save.fragments}
  }""",[picks,diff])
  print(picks,report,err,flush=True)
  assert report.get('paths')==[2-ix] and len(report['rows'])==12 and not err
  # Checkpoint writes are asynchronous under Web Locks. Verify the committed ending
  # before resetting the same profile for the next route.
  p.wait_for_function("""choices=>{
   const copy=JSON.parse(localStorage.getItem('ferry.guiming.v1'))
   return copy?.at==='ended'&&copy.c.join('')===choices&&copy.gear?.styles.length===34
  }""",arg=picks)
 b.close()

