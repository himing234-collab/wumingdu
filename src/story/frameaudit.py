"""Usage: python frameaudit.py [path/to/instrumented.html]. 16:9, default zoom."""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright

AUDIT = r"""() => {
 const {get,key,keys,stop,step,draw,equip}=qa;stop();
 const r=n=>Math.round(n*10)/10, up=get().hero.at.clone().set(0,1,0);
 const report={},start=m=>{equip(0,0,m);draw(0)},tap=k=>{key(k);keys.delete(k)};
 // All coordinates are percentages, measured from the upper left. The main
 // readability figure spans crown/hat to the lower of the two shoe soles.
 function measure(a){
   const nodes=a.model.userData.nodes,cam=get().cam,p=a.at.clone();
   let l=100,t=100,b=0,d=0;
   function sample(n,x=0,y=0,z=0){
     p.set(x,y,z).applyMatrix4(nodes[n].matrixWorld).multiplyScalar(a.size)
       .applyAxisAngle(up,a.heading).add(a.at).project(cam);
     const u=50*(1+p.x),v=50*(1-p.y);
     t=Math.min(t,v);b=Math.max(b,v);l=Math.min(l,u);d=Math.max(d,u);
     return v
   }
   const head=sample('head',a===get().hero?0:-.132,a.kind==='boss'?.51:.48);
   const feet=Math.max(sample('f0'),sample('f1'));
   for(let i=0;i<2;i++){
     sample('f'+i,.22,.024);sample('f'+i,-.105);
     sample('j'+i,.44);sample('a'+i,.08,.09,i?.14:-.14);
   }
   if(a===get().hero)for(let i=0;i<12;i++)
     sample('head',.6*Math.cos(i*Math.PI/6),.2,.6*Math.sin(i*Math.PI/6));
   const margin=Math.min(l,t,100-d,100-b),box=b-t;
   if(a.kind==='boss'){sample('sword',2.127,.28);sample('sword',-.249)}
   return {head:r(head),feet:r(feet),span:r(feet-head),box:r(box),margin:r(margin),
           all:r(Math.min(l,t,100-d,100-b))}
 }
 for(const [m,name] of ['squad','swarm','boss','walk'].entries()){
   start(m);
   const {hero:h,foes}=get(),row=report[name]={hero:measure(h),pitch:r(get().pitch)};
   if(foes.length)row.enemy=measure(foes[0]);
   const log=[];
   // First let the AI approach. Then retreat, sidestep and dodge past it.
   tap('KeyW');
   for(let i=0;i<186;i++){
     if(i===39)key('KeyS');
     if(i===55||i===126)tap('Space');
     if(i===75){keys.delete('KeyS');key('KeyD')}
     if(i===109){keys.delete('KeyD');key('KeyW')}
     if(i===145){keys.delete('KeyW');key('KeyA')}
     for(let j=0;j<4;j++)step(1/120);
     draw(1/30);
     const s=get(),e=foes.filter(f=>f.hp).sort((a,b)=>a.at.distanceToSquared(h.at)-b.at.distanceToSquared(h.at))[0];
     if(s.state!=='running')break;
     const me=measure(h),them=e&&measure(e);
     log.push({time:r(s.elapsed),gap:e?r(h.at.distanceTo(e.at)):0,me,them});
     if(i===35)row.approach=log.at(-1);
   }
   row.samples=log.length;
   for(let who of (foes.length?['me','them']:['me'])){
     const samples=log.map(o=>o[who]),spans=samples.map(o=>o.span).sort((a,b)=>a-b);
     row[who]={span:[spans[0],spans[spans.length>>1],spans.at(-1)],
       minMargin:Math.min(...samples.map(o=>o.margin)),outside:samples.filter(o=>o.margin<0).length};
     if(row[who].outside)row[who].clip=log.filter(o=>o[who].margin<0).map(o=>[o.time,o[who].head,o[who].feet]);
   }
   if(m===2){
     row.closest=log.reduce((a,b)=>a.gap<b.gap?a:b);
     row.worstHero=log.reduce((a,b)=>a.me.margin<b.me.margin?a:b);
     row.worst=log.reduce((a,b)=>a.them.all<b.them.all?a:b);
     row.edgeWithProp=log.filter(o=>o.them.all<0).length;
   }
 }
 return report
}"""

if __name__ == '__main__':
    path = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name('silktest.html')
    with sync_playwright() as pl:
        b = pl.chromium.launch(args=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer',
                                     '--force_high_performance_gpu','--ignore-gpu-blocklist'])
        p = b.new_page(viewport={'width':1280,'height':720})
        p.goto(path.resolve().as_uri())
        p.wait_for_function('window.qa', timeout=12000)
        for name,row in p.evaluate(AUDIT).items():
            print(name, json.dumps(row,separators=(',',':')))
        b.close()
