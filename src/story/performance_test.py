from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
args=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer','--force_high_performance_gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
w=Path(__file__).parent
with sync_playwright() as pl:
 b=pl.chromium.launch(args=args)
 p=b.new_page(viewport={'width':1920,'height':1080})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:240]) if m.type=='error' else None)
 p.goto((w/'silktest.html').resolve().as_uri());p.wait_for_function('window.qa')
 print(p.evaluate("""()=>{const gl=game.getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"""),flush=True)
 runs=[]
 for i in range(10):
  s=p.evaluate("""async i=>{
    const {get,equip,key,keys}=qa;equip(i+3,0,1);
    let rows=[],last=0;
    const entries=[];
    const po=new PerformanceObserver(l=>{for(let e of l.getEntries())entries.push([e.startTime,e.duration,e.scripts.map(s=>[s.invoker,s.duration,s.sourceFunctionName,s.forcedStyleAndLayoutDuration])])});
    po.observe({type:'long-animation-frame'});
    window.spikes=entries;
    for(let j=-23;j<217;j++){
     const ts=await new Promise(r=>requestAnimationFrame(r));
     if(j===0){key('KeyK');keys.delete('KeyK')}
     if(j===28)key('KeyJ');
     if(j===164&&get().hero.energy===100){key('KeyI');keys.delete('KeyI')}
     const {hero,hits,state,draws,elapsed}=get();
     if(j>=0&&state==='running')rows.push([ts-last,elapsed,hits,draws,hero.fives,game.width,hero.supers]);
     last=ts
    }po.disconnect(); return rows
   }""",i)
  runs.append(s)
  if max(v[0] for v in s)>35: print('slowtimings',p.evaluate('spikes')[:4],flush=True)
  a=sorted(v[0] for v in s)
  print(['轩辕', '湛卢', '赤霄', '泰阿', '七星龙渊', '干将', '莫邪', '鱼肠', '纯钧', '承影'][i],len(a),round(1000*len(a)/sum(a),2),'fps p95 max',[round(a[k],2) for k in (int(len(a)*.95),-1)],'over25',sum(n>25 for n in a),'draws',max(v[3] for v in s),'min width',min(v[5] for v in s),'hits',s[-1][2],'5th',s[-1][4],'supers',s[-1][-1],flush=True)
 assert not errors,errors[:3]
 b.close()

