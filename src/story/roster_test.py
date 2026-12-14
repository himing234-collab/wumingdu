"""Run after node build.mjs. Change outfit and ink mid-combo on every weapon."""
from pathlib import Path
import json
import sys

from playwright.sync_api import sync_playwright


CHECKS=r"""()=>{
 const {stop,get,equip,enroll,key,keys,step,draw}=qa;
 stop();
 enroll(4,2);
 const gl=document.querySelector('#game').getContext('webgl2');
 const names='江照夜 杜雁回 傅小满 陶青禾 桑砚 祝凭风'.split(' ');
 const bad=[],unique=new Set();
 let checks=0,pairs=0,frames=0;
 function check(what,ok,actual){
  checks++;
  if(!ok && bad.length<16)bad.push([get().gear,get().avatar,what,actual])
 }
 // Check the positions, normals and pigment of the non-cloth vertices.
 // Their order within the full mesh can move when the costume changes.
 function weapon(root){
  const mesh=root.children.find(m=>m.isMesh);
  const {position,normal,color,washTag}=mesh.geometry.attributes;
  const xyz=new Uint32Array(position.array.buffer),rgb=new Uint32Array(color.array.buffer);
  const nrm=new Uint32Array(normal.array.buffer);
  let count=0,h=2166136261;
  for(let i=0;i<washTag.count;i++)if(washTag.array[i]===0){
   count++;
   for(let k=i*3;k<i*3+3;k++){
    h=Math.imul(h^xyz[k],16777619);
    h=Math.imul(h^nrm[k],16777619);
    h=Math.imul(h^rgb[k],16777619)
   }
  }
  check('separate pigment masks',count>0&&count<washTag.count,[count,washTag.count]);
  return [mesh.material.uniforms.alloy.value,count,h,root.userData.tip].join('/')
 }
 function state(){
  const {hero:h,foes,gear,route,mode,state,elapsed,master,form,combo,hits}=get();
  return JSON.stringify([gear,route,mode,state,elapsed,master,form,combo,hits,
    h.kind,h.hp,h.qi,h.energy,h.p.toArray(),h.d.toArray(),h.a,h.t,h.chain,h.completed,
    foes.map(e=>[e.hp,e.a,e.t,e.p.toArray()])])
 }
 check('inventory size',get().blades.length===34,get().blades.length);
 for(let g=0;g<34;g++){
  equip(g,g%3,0);
  key('KeyJ');keys.delete('KeyJ');
  for(let i=0;i<9;i++)step(1/120);
  const start=get(),h=start.hero,before=state(),base=weapon(h.model);
  unique.add(base);
  check('running attack',start.state==='running'&&h.a!=='idle'&&start.gear===g,h.a);
  for(let i=1;i<=6;i++){
   key('KeyZ');
   const a=i%6,now=get(),root=h.model;
   check('look',now.avatar===a&&root.userData.look===a&&
      document.querySelector('#actorName').textContent===names[a],now.avatar);
   check('same mesh details',weapon(root)===base,base);
   for(let j=0;j<2;j++){
    if(j)key('KeyC');
    draw(0);frames++;
    const ink=root.userData.wash;
    check('shader mode',get().inkMode===(j===0)&&ink.x===1-j&&ink.z===a,ink.toArray());
    check('uninterrupted',get().hero===h&&h.model===root&&root.visible&&state()===before,h.a);
   }
   key('KeyC');
   pairs++
  }
  check('GPU',!gl.isContextLost()&&gl.getError()===gl.NO_ERROR,g);
 }
 check('distinct weapon signatures',unique.size===34,unique.size);
 return {checks,pairs,frames,distinct:unique.size,bad}
}"""


def test():
    args=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer',
          '--force_high_performance_gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(args=args)
        page=browser.new_page(viewport={'width':704,'height':396})
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        page.on('console',lambda msg:errors.append(msg.text[:400]) if msg.type=='error' else None)
        page.goto(Path(__file__).with_name('silktest.html').resolve().as_uri())
        page.wait_for_function("window.qa",timeout=12000)
        report=page.evaluate(CHECKS)
        browser.close()
    report['errors']=errors
    print(json.dumps(report,ensure_ascii=False))
    return int(bool(report['bad'] or errors))


if __name__=='__main__':
    sys.exit(test())
