"""Check optional lanterns, checkpoint retries and hidden epilogue."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
args=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer','--force_high_performance_gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
with sync_playwright() as pl:
 b=pl.chromium.launch(args=args);p=b.new_page()
 url=Path(__file__).with_name('silktest.html').resolve().as_uri()+'#story'
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url);p.wait_for_function('window.qa')
 for i in range(6):
  p.evaluate("""i=>localStorage.setItem('ferry.guiming.v1',JSON.stringify({v:1,at:'first',diff:0,c:Array(i).fill(0),lights:Array.from({length:i},(_,j)=>j)}))""",i)
  p.reload();p.wait_for_function('window.qa')
  result=p.evaluate("""i=>{
   const {get,key,keys,step,draw,stop}=qa;
   stop();for(const id of ['resume','play'])document.querySelector('[data-do='+id+']').click()
   const [x,z]=[[2.55,3.9],[-3.2,2.6],[-3.3,3.65],[3.75,3.3],[-4.1,2.4],[3.45,2.25]][i];
   for(let j=0;j<600&&!get().bookUI.found(i);j++){
    const {hero:h,yaw}=get(),u=x-h.p.x,v=z-h.p.z,c=Math.cos(yaw),s=Math.sin(yaw);
    const a=Math.atan2(v*c+u*s,u*c-v*s)
    keys.clear()
    if(Math.abs(Math.cos(a))>.35)key(Math.cos(a)<0?'KeyA':'KeyD')
    if(Math.abs(Math.sin(a))>.35)key(Math.sin(a)<0?'KeyW':'KeyS')
    step(1/120);if(j%40===0)draw(.03)
   }
   if(i===5){
    keys.clear()
    for(let j=0;j<18000&&get().bookUI.page==='';j++)step(1/120);
    if(get().bookUI.page!=='loss')throw Error('Missing defeat');
    document.querySelector('[data-do=play]').click();
    if(get().state!=='ready'||get().voyage.n!==5)throw Error('Wrong retry')
    document.querySelector('#landingBtn').click();document.querySelector('[data-do=journal]').click();document.querySelector('[data-do=lamps]').click()
    if(!document.querySelector('.sheet h2').innerText.includes('等灯的人'))throw Error('Missing epilogue')
   }
   return get().bookUI.save.lights
  }""",i)
  assert result==list(range(i+1)),result
 print('Six lanterns collected, loss/retry, side story OK',errors,flush=True)
 assert not errors
 b.close()

