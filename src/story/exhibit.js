import * as T from 'three';
import {showcaseSword} from './cast-silk.js';

const patina=[
 ['日月山河','金箔斑驳，山脊的起伏藏在一线赤金里。'],
 ['沧海蓝钢','涟漪隐在深蓝里。转动时，一道冷光从护手漫向锋端。'],
 ['朱漆流火','朱漆之下，熔金沿赤色纹路明灭，像凤羽里未熄的余烬。'],
 ['玄铁金章','宽厚的玄铁留下锤痕，冷银与钝金分出深浅。'],
 ['七星连珠','靛色如夜，北斗七星以细金线相连，星芒随光依次亮起。'],
 ['双燕古铜','暖铜之间浮着斑驳青锈，燕纹交叠，暗处仍留一线炉火。'],
 ['月下梅影','暗紫泛青，月白与梅色相映，和干将的暖铜遥相呼应。'],
 ['乌银绛鳞','剑短而弧，乌银间露出一点绛红，细鳞时隐时现。'],
 ['霜银冰棱','霜白之下泛出冰蓝，晶面随转动折出碎光。'],
 ['青玉留影','翠色愈近末端愈淡，剑尖渐渐消融在竹影里。']
];
export function gallery(vault,blades,select,pick){
 const $=id=>document.getElementById(id),canvas=$('jade'),frame=$('viewer');
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,16);
 cam.position.z=4;
 let renderer,mesh,raf=0,last=0,zoom=1,pan=0,spin=0,auto=true,angle=.12;
 // One field of view for all ten models preserves their relative lengths.
 let span=2.35;
 let targetZoom=1,targetPan=0,width=0,height=0,grip=null,length=2,extent=.4;
 const clamp=T.MathUtils.clamp;
 function setZoom(z,p){
  targetZoom=clamp(z,1,6);
  const limit=.5-.408/targetZoom;
  targetPan=targetZoom===1?0:clamp(p,-limit,limit);
  for(const b of $('parts').querySelectorAll('button'))b.setAttribute('aria-pressed','false')
 }
 function moveTo(btn){
  const j=+btn.dataset.place;
  const center=mesh.material.uniforms.offset.value.x;
  const ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  const fit=Math.max(1,span*.99/(extent*ratio));
  const options=[[1,0],[Math.min(4,fit*1.83),(-.17-center)/span],
    [Math.min(fit,3.35),(.14-center)/span],
    [Math.min(3.8,fit*1.87),length*.101/span],[Math.min(3.75,fit*1.87),length*.392/span]];
  setZoom(...options[j]);btn.setAttribute('aria-pressed','true')
 }
 function orbit(a){auto=a;$('orbit').textContent=a?'定格':'流转';$('orbit').setAttribute('aria-pressed',String(a))}
 function live(now){
  if(!vault.open||frame.hidden){raf=0;return}
  const dt=last?Math.min(.064,(now-last)/1000):0;
  last=now;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(w>0&&h>0){
   if(width!==w||height!==h){
    width=w;height=h;
    const scale=Math.min(2,2350/w,Math.max(1.4,devicePixelRatio));
    renderer.setSize(Math.round(w*scale),Math.round(h*scale),false)
   }
   if(auto){
    spin+=dt;
    const d=.13+.51*Math.sin(spin*1.04)-angle;
    angle+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-10*dt))
   }
   mesh.rotation.x=angle;
   const k=1-Math.exp(-12*dt);
   zoom+=(targetZoom-zoom)*k;pan+=(targetPan-pan)*k;
   span=pick()>=3&&pick()<13?2.35:Math.max(2.35,length*1.08,extent*w/h*1.06);
   const x=span*.555/zoom,y=x*h/w;
   cam.left=-x;cam.right=x;cam.top=y;cam.bottom=-y;cam.position.x=span*pan;cam.updateProjectionMatrix();
   mesh.userData.tick(spin);renderer.render(scene,cam)
  }
  raf=requestAnimationFrame(live)
 }
 function clear(){
  if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh=null}
 }
 function show(id){

  const b=blades[id],i=b.ix??(10+b.old);
  $('exTitle').textContent=b.name;
  $('exDesc').textContent=patina[i]?.[1]||b.archive.trait;$('exInk').textContent=patina[i]?.[0]||b.archive.type;
  $('mount').textContent=i>=10?'携装出战':'携剑出匣';
  $('parts').querySelectorAll('button').forEach((n,j)=>n.textContent=(i<10?['全貌','剑首','剑格','剑身','剑锋']:['全貌','左端','左侧','中央','右侧'])[j]);
  $('exSerial').textContent=(i>=10?'旧藏    /    ':'神器    /    ')+String(i>=10?i-9:i+1).padStart(2,'0');
  frame.style.setProperty('--light',b.accent);
  clear();
  mesh=showcaseSword(i);
  scene.add(mesh);
  const dims=mesh.geometry.boundingBox.getSize(new T.Vector3());
  length=dims.x;extent=Math.hypot(dims.y,dims.z);
  width=0;last=0;zoom=1;pan=spin=0;angle=.13;
  vault.classList.add('viewing');frame.hidden=false;
  if(!renderer)renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  orbit(true);moveTo($('parts').firstElementChild);
  if(!raf)raf=requestAnimationFrame(live)
 }
 function hide(){
  if(frame.hidden)return;
  frame.hidden=true;vault.classList.remove('viewing');
  cancelAnimationFrame(raf);raf=0;grip=null;clear()
  // The inspection canvas can use more pixels than the arena. Release its
  // large colour and depth buffers as soon as combat resumes.
  if(renderer)renderer.setSize(1,1,false)
 }
 function change(dir){
  const a=blades[pick()],group=blades.map((b,id)=>id).filter(i=>a.old===undefined?blades[i].old===undefined:blades[i].old!==undefined&&(a.old<10)===(blades[i].old<10)).sort((x,y)=>(blades[x].old??x)-(blades[y].old??y));
  const id=group[(group.indexOf(pick())+group.length+dir)%group.length];
  select(id);show(id)
 }
 $('inspect').onclick=()=>show(pick());
 $('backToBook').onclick=hide;$('exPrev').onclick=()=>change(-1);$('exNext').onclick=()=>change(1);
 $('mount').onclick=()=>{hide();$('take').click()};
 $('orbit').onclick=()=>orbit(!auto);
 $('parts').onclick=e=>{const btn=e.target.closest('button');if(btn)moveTo(btn)};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);grip={x:e.clientX,y:e.clientY,angle,pan:targetPan};orbit(false)};
 canvas.onpointermove=e=>{
  if(!grip||!canvas.hasPointerCapture(e.pointerId))return;
  angle=grip.angle+(e.clientY-grip.y)*.017;
  setZoom(targetZoom,grip.pan-(e.clientX-grip.x)/width*1.11/targetZoom)
 };
 canvas.onlostpointercapture=()=>grip=null;
 canvas.onwheel=e=>{
  e.preventDefault();
  const z=clamp(targetZoom*Math.exp(-e.deltaY*.0016),1,6);
  setZoom(z,targetPan+1.11*(e.offsetX/width-.5)*(1/targetZoom-1/z))
 };
 canvas.ondblclick=()=>{moveTo($('parts').firstElementChild);orbit(true)};
 vault.addEventListener('close',hide);
 vault.addEventListener('cancel',e=>{if(!frame.hidden){e.preventDefault();hide()}});
 return {change,hide}
}

