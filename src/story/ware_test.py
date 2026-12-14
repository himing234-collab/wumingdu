"""Run after node build.mjs. The older three slots have their own regressions."""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright

CHECKS=r"""()=>{
 const {stop,equip,step,draw,get,key,keys}=window.qa;
 stop();
 equip(0,0,3);
 if(!get().foes.length)key("KeyT");
 const names='还潮 见山 迟雪 借灯 听雨 青崖 断章 无弦 扶疏 晦明 裂帛 吞霞 照江 栖鹭 赶月 叩天 双鲤 柳信 远汀 醒狮 悬丝 碎星 照骨 点睛'.split(' ');
 const slots=names.map((_,i)=>i===0?0:i===3?1:i===4?2:i<3?i+12:i+10);
 let h,foes,bad=[],checks=0,runs=0,tag,spots;
 const check=(what,ok,value)=>{checks++;if(!ok)bad.push([tag,what,value])};
 const hp=20000;
 const tap=k=>{key('Key'+k);keys.delete('Key'+k)};
 function pin(){
  for(let j=0;j<foes.length;j++){
   const e=foes[j];
   const [x,z]=spots[j]||[(j-2)*2.7,10.5];
   e.stand.set(x,0,z);e.p.copy(e.stand);e.kick.set(0,0,0)
  }
 }
 function setup(id,route,positions=[[0,-1.85]]){
  const g=slots[id];
  tag=names[id]+'/'+route;
  equip(g,route,3);draw(0);
  h=get().hero;foes=get().foes;spots=positions;
  h.p.set(0,0,0);h.d.set(0,0,-1);
  h.qi=100;
  for(const e of foes){e.hp=e.max=hp;e.original=e.sta=2000}
  pin();
  check('equipped',get().route===route&&get().gear===g&&get().mode===3&&foes.length===4,[get().gear,get().route,foes.length]);
  check('name',document.querySelector('#activeBlade').textContent.includes(names[id]),document.querySelector('#activeBlade').textContent)
 }
 function run(n,viz=false){
  for(let j=0;j<n;j++){
   pin();step(1/120);
   if(viz&&(j===9||j===31||j===47||j===75||j===92||j===135||j===206))draw(1/60)
  }
 }
 function dmg(j=0){return hp-foes[j].hp}
 // Hard-coded independent damage totals against a single held neutral dummy.
 // By 1.92 s, the two faster flame casts have one tick of 10 bonus damage.
 const expected=[null,[193,193,193],[258,258,258],null,null,
  [196,196,156],[183,183,183],[201,276,135],[216,216,216],[278,188,188],
  [242,242,242],[252,252,160],[215,215,150],[172,172,110],[191,191,191],
  [180,180,180],[214,214,156],[175,175,135],[238,238,238],[186,186,146],
  [208,208,145],[240,240,148],[169,169,169],[128,128,128]];
 for(let id=1;id<24;id++){
  if(!expected[id])continue;
  for(let route=0;route<3;route++){
   setup(id,route);
   key('KeyK');run(230,true);keys.delete('KeyK');
   check('damage',dmg()===expected[id][route],[dmg(),expected[id][route]]);
   check('imprint',foes[0].branded>get().elapsed,foes[0].branded);
   check('finite',[h,...foes].every(a=>a.p.toArray().every(Number.isFinite)&&Number.isFinite(a.hp)),h.a);
   check('stable',get().mode===3&&get().state==='running'&&h.a==='idle',[get().mode,get().state,h.a]);
   runs++;
   key('KeyJ');run(79,true);keys.delete('KeyJ');
   check('basic',h.completed>0,h.a);
  }
 }
 for(const [id,route,want] of [[1,0,90],[18,0,132],[18,2,95]]){
  setup(id,route);tap('K');run(54);check('tap',dmg()===want,[dmg(),want])
 }
 for(const route of [0,1,2]){
  setup(2,route);foes[0].snow=3;tap('K');run(105);
  check('early blossom',dmg()===(route===1?223:58),dmg());
  run(115);check('full blossom',dmg()===[258,223,203][route],dmg())
 }
 for(const route of [0,1,2]){
  setup(17,route,[[0,-2],[-2,-3],[2,-3],[0,-5]]);
  tap('K');run(62);
  const marks=foes.filter(e=>e.branded>get().elapsed);
  check('letter limit',marks.length===(route===1?1:3),marks.length)
 }
 setup(7,0,[[0,-2.1]]);tap('K');run(290);check('one string per target',dmg()===201,dmg());
 setup(22,1);tap('K');run(88);tap('K');run(49);
 check('reflection',dmg()===274,dmg());
 setup(12,1,[[0,-6]]);tap('K');run(82);tap('K');run(48);
 check('followup',dmg()===215&&h.p.z< -3,[h.p.z,dmg()]);
 // The sparring dummy heals its first hit after 2.2 s. Only the second remains.
 setup(6,1);tap('K');run(543);check('expiry',get().hits===2&&dmg()===110,[get().hits,dmg()]);
 setup(10,0);tap('K');run(52);key('Space');keys.delete('Space');run(114);
 check('cancel',dmg()<232&&dmg()>=58,dmg());
 setup(11,0);tap('K');run(38);
 setup(8,0);tap('J');run(26);const before=dmg();run(149);
 check('reset removed sun',before>0&&dmg()===before,[before,dmg()]);
 // Secondary routes that share a solo-dummy total must still differ in a group.
 for(const route of [0,1,2]){
  setup(8,route,[[0,-1.85],[2,-2.5],[-2,-2.5]]);
  key('KeyK');run(116);keys.delete('KeyK');
  const split=[dmg(),dmg(1),dmg(2)];
  check('three branches',split.join() === (route===1?'216,0,0':'72,72,72'),split);
  setup(9,route,[[0,-1.85],[2,-2.5],[-2,-2.5]]);
  tap('K');run(71);const sunlight=[dmg(),dmg(1),dmg(2)];
  check('three rays',sunlight.join()===(route===2?'188,100,100':route===1?'188,0,0':'278,0,0'),sunlight);
  setup(12,route,[[0,-1.85],[0,-4]]);
  tap('K');run(71);const wave=[dmg(),dmg(1)];
  check('wave depth',wave.join()===(route===2?'150,150':route===1?'215,0':'215,160'),wave);
  setup(18,route,[[0,-7]]);
  h.qi=30;key('KeyK');run(140);keys.delete('KeyK');
  check('distance refund',h.qi===(route===1?30:36),h.qi);
 }
 setup(20,1,[[0,-7]]);
 tap('K');run(102);const blast=dmg();tap('J');run(42);
 check('puppet source',blast===208&&dmg()>blast,[blast,dmg()]);
 setup(10,2);tap('K');run(52);key('Space');keys.delete('Space');run(114);
 check('retained circles',dmg()===242,dmg());
 setup(2,0);key('KeyJ');run(125);keys.delete('KeyJ');
 check('snow stacks',foes[0].snow===3,foes[0].snow);
 setup(5,0);tap('K');run(48);check('cloud arc',h.cloudLift>.7,h.cloudLift);
 run(55);check('grounded',h.cloudLift===0,h.cloudLift);
 return {checks,runs,bad}
}"""

def test():
    argv=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer','--force_high_performance_gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
    errors=[]
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(args=argv)
        page=browser.new_page(viewport={'width':1120,'height':630})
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
