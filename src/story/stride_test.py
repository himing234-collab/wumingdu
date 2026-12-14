"""Sample actual heel displacement in the world, not motion relative to the hips.
Optional argument is the previous silktest.html for a same-input reference.
"""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
args=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer','--force_high_performance_gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
path=Path(__file__).with_name('silktest.html')
js="""walk=>{
 const {get,draw,stop,step,key,equip,keys,enroll}=qa;
 stop();equip(9,0,3);for(let i=0;i<5;i++)key('KeyZ')
 enroll(-1,1);draw(0)
 if(walk)key('Backquote')
 key('KeyD')
 const h=get().hero,m=h.model,n=m.userData.nodes,
   pts=[n.f0,n.f1],prev=[null,null],v=h.p.clone(),data=[],stride=[],left=[],angle=[],elevation=[];
 let speed=0,frames=0,first=0,starts=0
 for(let i=0;i<114;i++){
  step(1/120);step(1/120);draw(1/60)
  if(i===25)first=h.at.x
  if(i<25)continue
  for(let j=0;j<2;j++){
   v.setFromMatrixPosition(pts[j].matrixWorld).applyMatrix4(m.matrixWorld)
   if(!Number.isFinite(v.x+v.y+v.z))throw Error('invalid joint')
   if(prev[j]&&prev[j].y<=.012&&v.y<=.012)data.push(Math.hypot(v.x-prev[j].x,v.z-prev[j].z))
   if(prev[j]&&prev[j].y>.012&&v.y<=.012)starts++
   prev[j]=v.clone()
  }
  frames++
 }
 speed=(h.at.x-first)/(frames-1)*60
 data.sort((a,b)=>a-b)
 if(data.length<25||starts<3||speed<2.4)throw Error(JSON.stringify({count:data.length,starts,speed}))
 const res={at60:data.length,steps:starts,speed:+speed.toFixed(3),med:+data[Math.floor(.5*data.length)].toFixed(6),p95:+data[Math.floor(.95*data.length)].toFixed(6),max:+data.at(-1).toFixed(6)}
 keys.clear();for(let i=0;i<20;i++){step(1/120);step(1/120);draw(1/60)}
 if(h.runWeight>.01)throw Error('failed to stop')
 return res
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(args=args)
 p=b.new_page(viewport={'width':1280,'height':720})
 for old in ([True,False] if len(sys.argv)>1 else [False]):
  for walk in ([False] if old else [False,True]):
   p.goto((Path(sys.argv[1]) if old else path).resolve().as_uri())
   p.wait_for_function('window.qa')
   row=p.evaluate(js,walk)
   print(('old' if old else 'new'),('walk' if walk else 'run'),row,flush=True)
   if not old:
    assert row['p95']<.012 and row['med']<.003
    assert abs(row['speed']-(2.575 if walk else 7.25))<.02
 b.close()
