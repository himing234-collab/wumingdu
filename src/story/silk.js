import {cycleLength} from './stride.js';
import {bindContact,contactAge,fracture} from './cadence.js';
import {makeJourney} from './journey.js';
import {createTasks} from './missions.js';
import {aspect} from './aspects.js';
import {addCollection,oldOrder} from './archive.js';
import {sects,vows,trials,createSects} from './sects.js';
import {createOldArts} from './oldarts.js';
import {gallery} from './exhibit.js';
import {schools} from './styles.js';
import {inkStroke} from './traces.js';
import {drawA} from './auras-a.js';
import {drawB} from './auras-b.js';
import {relics,sequence as classicMoves} from './legends.js';
import {plate} from './plates.js';
import {drawSeals} from './seals.js';
import {drawBrush} from './brush.js';
import {makeShadows} from './softsilk.js';
import {glyph} from './icons3.js';
import {drawArts} from './inkarts.js';
import * as T from 'three';
import {fighter,warmCast} from './cast-silk.js';
import {createInk} from './tide-fx.js';
import {setupFeel} from './feel.js';
import {grove} from './grove-fast.js';
const $=id=>document.getElementById(id),stage=$('stage'),c=$('game'),overlay=$('fx'),ctx=overlay.getContext('2d');
const V=(x=0,z=0)=>new T.Vector3(x,0,z),{sin,cos,PI,exp,min,max,abs,hypot}=Math,TAU=2*PI,clamp=T.MathUtils.clamp;
const rad=(a,l=1)=>V(cos(a)*l,sin(a)*l),angle=d=>Math.atan2(d.z,d.x),toward=(a,b)=>b.p.clone().sub(a.p).normalize(),dist=(a,b)=>a.p.distanceTo(b.p);
if(!c.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})){$('folio').innerHTML='<div style="padding:12vh 9vw"><h2>无名渡 · 归名夜</h2><p>当前浏览器无法启动 WebGL 2。请启用硬件加速，使用支持 WebGL 2 的浏览器重新打开。</p></div>';throw Error('WebGL2')}
const renderer=new T.WebGLRenderer({canvas:c,antialias:true,alpha:false,powerPreference:'high-performance'}),scene=new T.Scene(),cam=new T.PerspectiveCamera(40,16/9,.1,95);
scene.background=new T.Color(0xdeddd7);scene.fog=new T.Fog(0xe1e0d9,15,32);
const bamboo=grove(scene),proj=new T.Vector3();
const emitInk=createInk(scene),stroke=inkStroke(scene);
let sequence=classicMoves,demonstrating=false,autoplay=false;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let viewReset=true,W,H,scale,settings,level=0,low=false,windowTime=0,nframes=0,cold=0,warm=0,slowFrames=0,maxTime=0;
const stats=$('meter');
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight,manual=settings.quality==='fast',fine=settings.quality==='fine';
 low=manual||level>0;
 // Budget the full-screen colour/depth, MSAA and ink buffers before a swarm.
 // Leave the canvas CSS, view angle, material detail and manual Fine mode intact.
 const crowd=stage.dataset.view==='1';
 const widthLimit=manual?1220:fine?2200:(crowd?[1600,1400,1240]:[1850,1520,1240])[level];
 const m=min(1.65,devicePixelRatio,widthLimit/w,(manual?800:fine?1450:1280)/h);
 const width=Math.round(w*m),height=Math.round(h*m);
 if(width!==W||height!==H){
  viewReset=true;stats.textContent='··· FPS';nframes=windowTime=slowFrames=maxTime=0;
  W=overlay.width=width;H=overlay.height=height;
  renderer.setSize(W,H,false);cam.aspect=W/H;cam.fov=cam.aspect<1?44:33;cam.updateProjectionMatrix();scale=W/1500
 }
 bamboo.setQuality(low?0:1)
}
const feel=setupFeel(s=>{
 const was=settings;settings=s;stats.hidden=!s.stats;
 if(!was||s.quality!==was.quality){level=cold=warm=0;resize()}
});
addEventListener('resize',resize);
function pace(ms){
 if(ms<=0||ms>300)return;
 windowTime+=ms;nframes++;maxTime=max(maxTime,ms);if(ms>22)slowFrames++;
 if(windowTime<780)return;
 const fps=nframes*1e3/windowTime;
 if(settings.stats)stats.textContent=Math.round(fps)+' FPS  ·  '+(windowTime/nframes).toFixed(1)+' ms  ·  '+W+'×'+H;
 if(settings.quality==='auto'){
  cold=(fps<50||slowFrames>nframes*.24)?cold+1:0;
  warm=fps>57&&maxTime<28?warm+1:0;
  if((cold>=2&&level<2)||(warm>=11&&level>0&&state==='ready')){
   level+=cold?1:-1;cold=warm=0;resize()
  }
 }
 nframes=maxTime=windowTime=slowFrames=0
}
function screen(p,y=0){
 proj.copy(p);proj.y+=y;proj.project(cam);
 return [(1+proj.x)*W/2,(1-proj.y)*H/2,proj.z]
}
const red='#a12b20',black='#1e2121',blue='#295b70';
const keys=new Set(),stick=V(),pool={},fx=[],shots=[],shadowPass=makeShadows(scene);
let ac,noise,mode=0,hero,foes,all,state,previous,elapsed,clock,hold,shake,pulse,focus=V(),pitch,distance,yaw,targetYaw,manual=0;
let zoom=1;let combo,maxCombo,lastHit,hits,taken,top,issued,queued,notice,until,beat,ending,lock=false,debug=false,slow=0,target,seq;
const canvasMode=['夜渡竹坞','群魔渡江','一灯镇魇','风过竹坞'],subtitle=['五影拦路','十八墨祟','掌簿入魔','漫行试步'];
const blades=[
 {name:'还潮',type:'寒',id:0,kind:'hero',color:'#195d68',l:'圈潮',short:'走位引潮，去回各一击',desc:'潮线穿过敌阵后追随你折返。横移改变回程，命中的敌人减速两秒。',paths:[['溯潮','回程追击去程首个目标，只伤这一人。'],['分汊','回潮分赴起点和身边。各伤 95，同一人只中一股。']]},
 {name:'借灯',type:'炎',id:3,kind:'fire',color:'#a13f1c',l:'焚轮',short:'双灯分照，火线穿阵',desc:'两灯各伤 102，分照两人时以火线贯穿其间，额外伤 75。首个目标持续灼烧三秒。',paths:[['同心','两灯合击一人，一秒后原地迸开，范围伤害 65。'],['引路','火线化作三秒灯径。沿径移动快 30%，火线不再造成伤害。']]},
 {name:'听雨',type:'雷',id:4,kind:'rain',color:'#49438a',l:'鸣雷',short:'看准亮拍，再按一次 K',desc:'雷音传向四米内另一人。起招后 0.6 至 0.8 秒再按 K，免费追加 65 伤害。',paths:[['停云','合拍后，三秒内以连斩击中原目标，追加 65 并回 6 气。换目标失效。'],['满檐','合拍后，末音只传向周围至多三人，每人受 45 伤害。']]}
];
blades.push(...relics);
addCollection(blades,classicMoves);
const noble=i=>i>=3&&i<13;
const shelf=i=>noble(i)?0:blades[i].old<10?1:2;

const progKey='wumingdu.river.armory.1',cleared=blades.map(()=>0),styles=blades.map(()=>0),tryout=blades.map(()=>0);
let gear=3,route=0,pick,chosen;
try{
 const fresh=localStorage.getItem(progKey)||localStorage.getItem("wumingdu.ten.1"),data=JSON.parse(fresh||localStorage.getItem('wumingdu.three.1'));
 if(fresh&&Number.isInteger(data?.gear)&&blades[data.gear])gear=data.gear;
 for(let i=0;i<blades.length;i++){
  cleared[i]=Number(data?.cleared?.[i])&7;
  if(cleared[i]&&[1,2].includes(data?.styles?.[i]))styles[i]=data.styles[i];
  tryout[i]=styles[i]
 }
}catch{}
function remember(){
 if(bookUI)return bookUI.saveGear();
 try{localStorage.setItem(progKey,JSON.stringify({gear,cleared,styles}))}catch{}
}
const affinities=[
 '震断小怪和精英的蓄势。','回复 40 气血。','留下两秒灼烧，每秒至少 18 伤害。',
 '加强击退，首领也会后退。','仅命中一人时额外获得 15 剑意。','半秒后，原地追加一道 56 伤害的回斩。',
 '令敌人减速 2.4 秒。','击败敌人时恢复一次闪避。','4 秒内下次格挡延长至 0.4 秒。','收招时隐入竹影，免伤 0.48 秒。'
];
const swordBox=$('vault'),order=[3,4,5,6,7,8,9,10,11,12,...oldOrder];
const serial=i=>String(noble(i)?i-2:blades[i].old+1).padStart(2,'0');
const artFor=i=>noble(i)?plate(i-3):glyph(blades[i].id,blades[i].color);
const card=i=>{
 const b=blades[i];
 return '<button style="--tone:'+b.color+'" data-blade="'+i+'" aria-label="'+b.name+'"><small>'+serial(i)+'</small><b>'+b.name+'</b>'+artFor(i)+'</button>'
};
// Keep the richly engraved thumbnails out of the live fight until needed.
let previewGear=-1;
const viewer=gallery(swordBox,blades,showBook,()=>pick);
function markGear(section,i){
 for(let b of section.querySelectorAll('[data-blade]')){
  const n=+b.dataset.blade;
  b.hidden=shelf(i)!==shelf(n);
  b.setAttribute('aria-pressed',String(n===i))
 }
}
function nameOf(i,p){return p?blades[i].paths[p-1][0]:'初式'}
function routeChoices(i,p,locked){
 return [0,1,2].map((v)=>'<button data-path="'+v+'" aria-pressed="'+(p===v)+'"'+(v&&locked?' disabled':'')+'><b>'+nameOf(i,v)+'</b><span>'+(v?blades[i].paths[v-1][1]:blades[i].short)+'</span></button>').join('')
}
function equipUI(){
 let b=blades[gear];
 stage.style.setProperty('--tint',b.color);
 $('stamp').textContent=b.name;$('activeBlade').textContent=b.name+(route?' · '+nameOf(gear,route):'');
 $('kTitle').textContent=b.k||b.name;$('lTitle').textContent=b.l;
 $('quickHint').textContent=route?nameOf(gear,route)+' · '+b.paths[route-1][1]:b.short;
 $('details').textContent='武装 B';
 if(previewGear!==gear){
  $('options').innerHTML='<button data-cycle="-1" aria-label="上一把">‹</button>'+card(gear)+'<button data-cycle="1" aria-label="下一把">›</button>';
  previewGear=gear
 }
 $('options').classList.toggle('classic',!noble(gear));
 $('choices').hidden=true;$('quick').hidden=false;$('tempo').hidden=true;$('strokes').hidden=true;$('strokes').dataset.index=''
}
function styleFor(i,m){return m===3?tryout[i]:styles[i]}
function choose(i,p,m=mode){
 gear=i;
 if(m===3)tryout[i]=p;
 else if(!p||cleared[i])tryout[i]=styles[i]=p;
 remember();reset(m)
}
function showBook(i){
 pick=i;chosen=styleFor(i,mode);
 let b=blades[i],locked=!cleared[i]&&mode!==3;
 swordBox.style.setProperty('--tone',b.color);markGear($('collection'),i);
 $('spread').hidden=false;$('hall').hidden=true;
 swordBox.classList.toggle('classic',!noble(i));swordBox.dataset.shelf=shelf(i);
 $('inspect').textContent=noble(i)?'立体赏剑　↗':'立体赏鉴　↗';
 ['royal','old','odd','dojo'].forEach((id,n)=>$(id).setAttribute('aria-pressed',String(shelf(i)===n)));
 $('number').textContent=noble(i)?'名剑　'+serial(i)+' / 10':'旧藏　'+serial(i)+' / 24';
 $('fullName').textContent=b.name;
 $('virtue').textContent=noble(i)?b.type:b.archive.type;
 $('dye').textContent=noble(i)?b.tone:b.element+'系';
 $('verseLine').textContent=b.poem||b.archive.match;
 $('portray').innerHTML=artFor(i);
 const school=schools[b.ix];$('record').hidden=true;$('method').title='';
 $('audition').hidden=$('method').hidden=!school;
 if(!school){
  const a=b.archive;
  $('method').hidden=false;
  $('method').innerHTML='<span>原谱　轻招 '+a.light+'%　重招 '+a.heavy+'%　削势 '+a.stance+'　 <small>详录 ▾</small></span>';
  $('record').innerHTML='<p><strong>轻招</strong> '+a.weak+'</p><p><strong>特性</strong> '+a.trait+'</p><p><strong>取舍</strong> '+a.cost+'</p><p><strong>'+b.element+'系</strong> '+a.elementText+'</p><p><strong>原设获取</strong> '+a.source+'</p>';
  $('method').onclick=()=>{$('record').hidden=!$('record').hidden}
 }else{
  $('method').onclick=null;
  $('method').innerHTML='<header><b>J　'+school.name+'</b><span>'+school.element+' · '+school.motif+'</span><em>五式　'+lengthText(school)+' 秒</em></header><div>'+
    school.moves.map(m=>'<span style="flex:'+m.ticks+'" title="'+(m.duration.toFixed(2))+' 秒">'+m.form+'</span>').join('')+'</div>';
  $('method').title=school.desc
 }
 $('about').innerHTML='<b>K　'+(b.k||b.name)+'</b>'+b.desc+(noble(i)?'<div id="fifth"><b>五式　'+school.moves[4].form+'</b>'+affinities[b.ix]+'</div>':'');
 $('routes').innerHTML=routeChoices(i,chosen,locked);
 $('rule').textContent=mode===3?'游走可试用全部进化。按 T 切换墨靶。':locked?'携此武装获胜一次，解锁两条进化。':'试炼印记　'+['小队','群战','首领'].map((m,j)=>((cleared[i]&(1<<j))?'◆ ':'◇ ')+m).join('　');
 $('try').hidden=mode===3&&!demonstrating;
 $('take').textContent=state==='running'?'换装并重开':'携装出战'
}
function openVault(){
 if(feel.isOpen()||!['ready','running'].includes(state))return;
 if(!$('collection').children.length)$('collection').innerHTML=order.map(card).join('');
 keys.clear();queued=null;acc=0;stick.set(0,0,0);$('stick').style.transform='none';
 showBook(gear);swordBox.showModal();swordBox.scrollTop=0
}
$('details').onclick=$('vaultButton').onclick=openVault;
$('closeVault').onclick=()=>swordBox.close();
$('royal').onclick=()=>showBook(noble(gear)?gear:3);
$('old').onclick=()=>showBook(shelf(gear)===1?gear:0);
$('odd').onclick=()=>showBook(shelf(gear)===2?gear:oldOrder[10]);
const lengthText=s=>(Math.round(s.seconds*100)/100).toFixed(2);
function rehearse(i=gear){
 if(voyage)return;
 if(!noble(i)||!['ready','running'].includes(state))return;
 if(swordBox.open){if(!$('viewer').hidden)viewer.hide();swordBox.close()}
 gear=i;route=styleFor(i,3);
 reset(3,true,true);start()
}
$('audition').onclick=()=>rehearse(pick);
$('again').onclick=()=>rehearse();
$('prevArt').onclick=()=>cycleSword(-1);
$('nextArt').onclick=()=>cycleSword(1);
function cycleSword(step){
 if(swordBox.open&&!$('hall').hidden){browse=(browse+step+9)%9;paintSchool();return}
 if(demonstrating&&!swordBox.open&&state==='running')return rehearse(3+(gear-3+step+10)%10);
 if(!$('viewer').hidden){viewer.change(step);return}
 const from=swordBox.open?pick:gear;
 const i=order[(order.indexOf(from)+step+order.length)%order.length];
 if(swordBox.open){const list=order.filter(n=>shelf(n)===shelf(from));showBook(list[(list.indexOf(from)+step+list.length)%list.length])}
 else if(state==='ready')choose(i,styleFor(i,mode))
}
$('options').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-cycle'))cycleSword(+b.dataset.cycle);else openVault()
};
$('collection').onclick=e=>{const b=e.target.closest('[data-blade]');if(b)showBook(+b.dataset.blade)};
$('routes').onclick=e=>{
 const b=e.target.closest('[data-path]');if(!b||b.disabled)return;
 chosen=+b.dataset.path;
 for(let el of $('routes').children)el.setAttribute('aria-pressed',String(+el.dataset.path===chosen))
};
$('try').onclick=()=>{swordBox.close();training=true;choose(pick,chosen,3)};
$('take').onclick=()=>{swordBox.close();choose(pick,chosen)};

$('choices').onclick=e=>{
 const b=e.target.closest('[data-path]');if(!b)return;
 route=styles[gear]=tryout[gear]=+b.dataset.path;remember();
 for(let el of $('choices').querySelectorAll('[data-path]'))el.setAttribute('aria-pressed',String(+el.dataset.path===route));
 $('reward').textContent=blades[gear].name+' · 已选'+nameOf(gear,route)+'　下场生效'
};
// A loadout has three independent slots. The original 13 gear IDs stay stable.
const people=['江照夜','杜雁回','傅小满','陶青禾','桑砚','祝凭风'];
let avatar=0;
function changeRobe(entry,look){
 const prior=entry.model;
 if(prior.userData.look===look)return;
 entry.model=fighter(hero.kind,look);scene.add(entry.model);scene.remove(prior);
 prior.traverse(mesh=>{if(mesh.isMesh){
   mesh.material.dispose();
   if(prior.userData.look)mesh.geometry.dispose()
 }});
 stroke.clear()
}
function nextRobe(index=(avatar+1)%people.length){
 avatar=index;
 const entry=pool[hero.kind].find(a=>a.busy);
 changeRobe(entry,avatar);hero.model=entry.model;hero.model.userData.resetMotion();hero.model.userData.gait=hero.cycle||0;
 saveSchool();sectUI();viewReset=true
}
let master=-1,inkMode=true,form=0,browse=-1,lookPick=0,attempt=false;
const ranks=Array(9).fill(false);
const schoolColor={玄:'#94632d',风:'#23664e',寒:'#265e78',炎:'#ac3823',蚀:'#763968',雷:'#4c5696'};
let cached;
try{cached=JSON.parse(localStorage.getItem('wumingdu.river.1'));
 if(cached){
  if(Number.isInteger(cached.avatar)&&people[cached.avatar])avatar=cached.avatar;
  if(sects[cached.master])master=cached.master;
  ranks.forEach((_,i)=>ranks[i]=!!cached.ranks?.[i]);inkMode=cached.inkMode!==false;
  form=clamp(Number(cached.form)||0,0,3)
 }
}catch{}
const saveSchool=()=>{if(bookUI)return bookUI.saveGear();try{localStorage.setItem('wumingdu.river.1',JSON.stringify({ranks,master,inkMode,form,avatar}))}catch{}};
const awakened=()=>master>=0&&(ranks[master]||mode===3&&attempt);
const forms=['本相','留白','复笔','飞渡'];
const formDesc=['白笠提灯，保留原式。','鹭羽 · 完美闪避时掠过白羽，3 秒内重招命中返 15 气，间隔 5 秒。','墨臂 · 重招命中 1 秒后，原处再现 35% 基础重招伤害。','双鲤 · 重招命中后 2 秒内闪避，获得 100 护盾 4 秒，间隔 6 秒。'];
const api={impact,clampPos,get settings(){return settings},
 get hero(){return hero},get time(){return elapsed},get foes(){return foes},get mode(){return mode},
 get idx(){return master},get evolved(){return awakened()},get target(){return target},
 get id(){return blades[gear].old??-1},get route(){return route},get moves(){return sequence},
 get isHeavy(){return isHeavy},keys,moveDirection,effect,ring,sound,announce,byPath,inside,act,connect,
 hurt,mark:brandHit,useMark:breakMark,isMarked:e=>!!e&&e.branded>elapsed
};
import {pathScroll,pathNames} from './path-scroll.js'
let discipline=0
const branchView=pathScroll($('hud'),selectDiscipline)
function selectDiscipline(id){
 if(demonstrating||bookUI?.blocked||!['ready','running'].includes(state)||discipline||!Number.isInteger(id)||id<1||id>3)return
 discipline=id
 if(voyage)bookUI.bindPath(id)
 paths.reset()
 branchView.show(discipline,!!voyage,state,demonstrating)
 announce('门派进化　·　'+pathNames[id]+(voyage?'　此行已定':'　本场已定'),1.2)
 sound(431,778,.21,.16)
}
import {createInkPaths} from './inkpaths.js';
const paths=createInkPaths(api,scene,()=>demonstrating?0:discipline);
const old=createOldArts(api),sect=createSects(api);
let isHeavy=false;
function brandHit(e,id,h,brushID=h.brushID){
 if(!e||!e.hp)return;
 const b=blades[gear],el=b.element;
 e.branded=elapsed+3;e.hue=el;sect.mark(e);
 if(id!==undefined&&id>0&&id!==3&&id!==4){
  if(el==='寒')e.slow=max(e.slow,2);
  if(el==='玄')e.extraSta=(e.extraSta||0)+8;
  if(el==='风')for(const q of neighbors(e.p,2,e))if(q.kind==='mob')q.kick.addScaledVector(toward(q,e),8);
  if(el==='蚀'){e.rot=elapsed+3;e.waitNext=true}
  if(el==='雷'){
   const q=neighbors(e.p,4,e)[0];
   if(q){art('bolt',e.p,q.p,.31);later(.045,()=>{if(q.hp)hurt(q,35,0,toward(h,q),1,false,.65,b.color)})}
  }
  if(el==='炎'){
   const brand=Symbol();e.flame=brand;
   for(let i=1;i<=3;i++)later(i,()=>{if(e.hp&&e.flame===brand)hurt(e,10,0,toward(h,e),0,false,.38,b.color)})
  }
 }
 if(form===1&&h.blank>elapsed&&(h.whiteCd||0)<=elapsed){
  h.qi=min(100,h.qi+15);h.whiteCd=elapsed+5;h.blank=0;art('ward',h.p,e.p,.5);announce('留白 · 回气 15',.92)
 }
 if(form===2&&h.written!==brushID){
  h.written=brushID;
  const p=e.p.clone(),power=Math.round(.35*(+(b.archive?.heavy)||195));
  later(1,()=>{
   ring(p,1.73,black);art('beat',p,p,.35);
   for(const q of foes)if(q.hp&&q.p.distanceTo(p)<=1.73+q.r)hurt(q,power,0,toward(h,q),2,false,.98,black)
  })
 }
 if(form===3)h.fish=elapsed+2
}
function breakMark(e){
 if(!api.isMarked(e)||master<0)return false;
 const same=e.hue===sects[master][1];e.branded=0;
 if(same)hero.qi=min(100,hero.qi+15);
 else e.extraSta=(e.extraSta||0)+12;
 ring(e.p,.89,schoolColor[e.hue]);old.consumed(e);
 announce(same?'同印　·　回气 15':'异印　·　削势 12',1.17);return true
}
function dodgeWard(h){
 if(form!==3||!(h.fish>elapsed)||(h.fishCD||0)>elapsed)return;
 h.fish=0;h.fishCD=elapsed+6;sect.protect(100,4);art('ward',h.p,h.p,.47);
 announce('飞渡 · 双鲤护身',1.1)
}
function sectUI(){
 $('actorName').textContent=people[avatar];
 $('roleSwap').title=people[avatar]+' · 仅切换外观，保留武装和门派';
 $('washMode').textContent=inkMode?'水墨 C':'彩绘 C';
 $('washMode').setAttribute('aria-pressed',String(inkMode));
 $('lineage').textContent=(master<0?'九派':sects[master][0]+(awakened()?' · 进阶':''))+'　M';
 $('lineage').style.setProperty('--inkline',master<0?'#252b27':schoolColor[sects[master][1]]);
 $('schoolSkills').hidden=master<0;
 if(master>=0){
  $('schoolName').textContent=sects[master][6];
  $('secretName').textContent=sects[master][9]
 }
}
function updateSectHUD(h){
 if(master>=0){
  label('schoolCD',sect.active?'续招':sect.cd>.04?sect.cd.toFixed(1)+'s':'N');
  $('sectN').classList.toggle('dim',!sect.active&&sect.cd>.04);
  $('sectO').classList.toggle('dim',h.energy<100);
 }
 const tut=master>=0&&!awakened()&&mode!==3;
 label('lineHint',sect.shield>0?'护盾 '+Math.ceil(sect.shield):tut?(sect.trialWon?'试炼达成 · 获胜后进阶':trials[master].goal):form?forms[form]+' · '+['','鹭羽','墨臂','双鲤'][form]:'');
}
function schoolKey(k){
 if(master<0){openSchools();return}
 if(!['ready','running'].includes(state)||['hurt','dash','ultimate','counter'].includes(hero.a)||old.airborne())return;
 if(hero.a==='heavy'&&!hero.hit){announce('正在蓄势',.55);return}
 autoplay=false;target=aim(moveDirection());start();
 if(sect.cast(k==='KeyO')){queued=null;hero.last=-2;hero.displayEnd=0}
}
function openSchools(){
 if(!swordBox.open)openVault();
 if(!swordBox.open)return;
 browse=master<0?0:master;lookPick=form;
 $('spread').hidden=true;$('hall').hidden=false;
 for(const b of swordBox.querySelectorAll('.shelves button'))b.setAttribute('aria-pressed',String(b.id==='dojo'));
 paintSchool()
}
function paintSchool(){
 const row=sects[browse],tr=trials[browse],won=ranks[browse];
 $('hall').style.setProperty('--sect',row?schoolColor[row[1]]:'#36403c');
 $('masters').innerHTML=[...sects,['散人','无','自在']].map(([name,el,kind],i)=>{
  const n=i===9?-1:i;
  return '<button data-master="'+n+'" aria-pressed="'+(n===browse)+'"><i style="background:'+(schoolColor[el]||'#4a4c4a')+'">'+el+'</i><b>'+name+'</b><small>'+(ranks[n]?'已进阶':kind)+'</small></button>'
 }).join('');
 const desc=(label,name,txt)=>'<div><span>'+label+'</span><b>'+name+'</b><p>'+txt+'</p></div>';
 $('doctrine').innerHTML=row?'<h2>'+row[0]+'<small>'+row[2]+' · '+row[1]+'系</small></h2>'+
 desc('心法',row[4],tr.passive)+desc('N',row[6],tr.active)+desc('O',row[9],tr.ultimate+' 消耗全部剑意。')+
 '<div class="oath"><b>'+vows[browse][0]+'　'+(won?'已进阶':'师门试炼')+'</b><p>'+(won?'':tr.goal+'，并赢下本场。')+'进阶后，'+tr.evolve+'</p></div>':
 '<h2>散人</h2><p>保持当前武装，自在试招。按 I 施展万墨归宗。</p>';
 $('awakening').innerHTML=forms.map((f,i)=>'<button data-form="'+i+'" aria-pressed="'+(lookPick===i)+'">'+f+'</button>').join('');
 $('aspectText').textContent=formDesc[lookPick];
 $('join').textContent=mode===3?'携此心法去小队':state==='running'?'换门并重开':'携此心法出战';
 $('trial').textContent=browse>=0?'试用进阶':'游走试招'
}
$('lineage').onclick=$('dojo').onclick=openSchools;
$('masters').onclick=e=>{const b=e.target.closest('[data-master]');if(b){browse=+b.dataset.master;paintSchool()}};
$('awakening').onclick=e=>{const b=e.target.closest('[data-form]');if(b){lookPick=+b.dataset.form;paintSchool()}};
function adopt(test){
 master=browse;form=lookPick;attempt=test;swordBox.close();
 if(!test)saveSchool();
 if(test)training=true;
 reset(test?3:mode===3?0:mode)
}
$('trial').onclick=()=>adopt(true);$('join').onclick=()=>adopt(false);
$('washMode').onclick=()=>key('KeyC');const figureBook=document.createElement('dialog')
figureBook.id='figureBook';figureBook.setAttribute('aria-labelledby','figureTitle')
figureBook.innerHTML='<header><h2 id="figureTitle">六侠入墨</h2><small>无名渡　·　行装卷</small><button>收卷</button></header>'+
 '<div class="portraits">'+people.map((n,i)=>'<button style="grid-column:'+(i+1)+'" data-actor="'+i+'"><span>'+n+'</span></button>').join('')+'</div>'+
 '<footer><span>点选人物，保留武装、门派与本局进化。</span><b>Z　轮换　　C　水墨与彩绘</b></footer>'
stage.append(figureBook)
const figureButtons=figureBook.querySelectorAll('[data-actor]')
$('roleSwap').onclick=()=>{
 if(figureBook.open||bookUI?.blocked||contextDown)return
 keys.clear();queued=null;stick.set(0,0,0);$('stick').style.transform='none'
 figureButtons.forEach((b,i)=>{b.classList.toggle('chosen',i===avatar);b.setAttribute('aria-pressed',String(i===avatar))})
 figureBook.showModal();figureButtons[avatar].focus({preventScroll:true})
}
figureBook.onclick=e=>{
 const button=e.target.closest('button')
 if(!button)return
 if(button.hasAttribute('data-actor'))nextRobe(Number(button.dataset.actor))
 figureBook.close()
}
figureBook.onclose=()=>{last=0;viewReset=true}
figureBook.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.code)){
  e.preventDefault()
  const i=Number(document.activeElement?.dataset.actor??avatar)
  figureButtons[(i+(e.code==='ArrowRight'?1:5))%6].focus()
 }
 if(e.code==='KeyZ'){e.preventDefault();nextRobe();figureBook.close()}
}

function markBrush(){
 for(const e of foes)if(e.hp&&e.branded>elapsed){
  const [x,y]=screen(e.at,e.size*2.76),s=clamp(scale*15,8,29);
  ctx.save();ctx.translate(x,y);ctx.rotate(PI/4);ctx.fillStyle=schoolColor[e.hue];
  ctx.fillRect(-s*.68,-s*.68,s*1.36,s*1.36);ctx.rotate(-PI/4);
  ctx.textAlign='center';ctx.fillStyle='#fff9ea';ctx.font='bold '+s+'px KaiTi,serif';ctx.fillText(e.hue,0,s*.34);ctx.restore()
 }
}


function prize(){
 if(master>=0&&!ranks[master]&&sect.trialWon){
  ranks[master]=true;saveSchool();
  $('text').innerHTML+='<br><strong>师门进阶　·　'+sects[master][0]+'　'+vows[master][0]+'</strong>'
 }

 cleared[gear]|=1<<mode;remember();
 $('choices').innerHTML='<h3 id="reward">'+blades[gear].name+' · 选择下场招式</h3><div class="routeList">'+routeChoices(gear,route,false)+'</div>';
 $('choices').hidden=false
}
function hudArt(){
 const show=state==='ready',on=!!inBeat();
 if($('quick').hidden===show)$('quick').hidden=!show;
 label('kTitle',on?'合拍':blades[gear].k||blades[gear].name);
 label('kPrice',on?'K · 免费':old.cost()?'K · '+old.cost():'K · 续招');
 $('return').classList.toggle('chime',on);
 $('return').classList.toggle('dim',hero.qi<old.cost()&&!on);
 const active=!!(rhythm||stored);
 if($('tempo').hidden===active)$('tempo').hidden=!active;
 if(active){
  const hasEcho=stored&&!rhythm;const t=hasEcho?(stored.end-elapsed)/3:Math.min(1,beatAge()/.8);
  fill('progress',t);$('tempo').classList.toggle('echo',!!hasEcho);$('tempo').classList.toggle('now',on);
  label('tap',hasEcho?'J　连斩放音':on?'K　再按一次':'听雨　·　等亮拍')
 }
}

// Stationary echoes are optional. They use the combat hit tests and can never clear a trial.
let voyage=null,bookUI=null,muteEffects=false
const tasks=createTasks({
 V,actor,scene,rig:fighter,screen,ring,sound,announce,lose,
 get foes(){return foes},get hero(){return hero},
 found:n=>bookUI?.found(n),collect:n=>bookUI.collect(n),clampPos,
 sync(){all=[hero,...foes]},
 finish(win){if(state!=='running')return;state=win?'won':'lost';slow=.4;impact(1.45)}
})
function land(info){
 discipline=info?.path??0
 voyage=info;document.body.classList.toggle('onRoad',!!info)
 stage.classList.toggle('campaign',!!info)
 $('landingBtn').textContent=info?'渡程':'题页'
 stage.classList.remove('inactive');$('veil').hidden=true
 reset(info?.mode??0);draw(0)
}
const resets={stop(){
 stage.classList.add('inactive');$('veil').hidden=true
 keys.clear();acc=0;queued=null;stick.set(0,0,0);state='end';tasks.clear()
},isCampaign:()=>!!voyage,start:land,volume(v){muteEffects=v},full:fullscreen,
 loadout(){return people[avatar]+' · '+blades[gear].name+' · '+(sects[master]?.[0]||'散人')},
 export(){return {gear,styles,cleared,ranks,master,avatar,form,inkMode}},
 prepare(o){
  const inRange=(v,l,h=0)=>Number.isInteger(v)&&v>=h&&v<l
  const ints=(a,l)=>Array.isArray(a)&&a.length===blades.length&&a.every(v=>inRange(v,l))
  if(!o||!ints(o.styles,3)||!ints(o.cleared,8)||!inRange(o.gear,blades.length)||
    !inRange(o.avatar,6)||!inRange(o.master,9,-1)||!inRange(o.form,4)||!Array.isArray(o.ranks)||
    o.ranks.length!==9||!o.ranks.every(x=>typeof x==='boolean')||typeof o.inkMode!=='boolean')throw Error('save')
  return ()=>{
   gear=o.gear;master=o.master;avatar=o.avatar;form=o.form;inkMode=o.inkMode;attempt=false
   o.ranks.forEach((r,i)=>ranks[i]=r)
   o.cleared.forEach((u,i)=>{cleared[i]=u;styles[i]=tryout[i]=u?o.styles[i]:0})
  }
 }}
$('quest').onclick=()=>key('KeyT')
$('returnMap').onclick=()=>bookUI?.leave()


let training=false,dealt=0;
function switchTraining(){
 if(demonstrating){training=true;reset(3);return}
 if(mode!==3||!['ready','running'].includes(state))return;
 training=!training;reset(3)
}
$('tutor').onclick=switchTraining;
function trainActor(e,dt){
 if(e.broken>0){
  e.broken=max(0,e.broken-dt);
  if(e.broken===0){e.sta=e.original;act(e,'idle')}
 }
 if(e.a==='hurt'&&e.t>=e.dur&&!e.broken)act(e,'idle');
 if(e.a==='idle')e.d.copy(toward(e,hero));
 if(elapsed-e.lastDamage>2.2){e.hp=e.max;e.sta=e.original}
 e.p.lerp(e.stand,1-exp(-dt*5))
}
function deduct(e,dmg){
 e.hp=max(0,e.hp-dmg);
 if(mode===3){
  dealt+=dmg;e.lastDamage=elapsed;
  if(!e.hp)e.hp=e.max
 }
}

function audio(started=true){
 if(!ac&&window.AudioContext)try{
  ac=new AudioContext();noise=ac.createBuffer(1,Math.floor(ac.sampleRate*.37),ac.sampleRate);
  let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 }catch{}
 if(started&&ac?.state==='suspended')ac.resume()
}
function sound(freq,end,t,vol=.12,wind=false){
 if(muteEffects||!ac||ac.state!=='running')return;
 const a=wind?ac.createBufferSource():ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;
 let f=a;
 if(wind){a.buffer=noise;f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=.9;a.connect(f)}else a.type='triangle';
 f.frequency.setValueAtTime(freq,n);f.frequency.exponentialRampToValueAtTime(end,n+t*.85);
 g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(vol,n+(wind?.034:.005));g.gain.exponentialRampToValueAtTime(.0001,n+t);f.connect(g);g.connect(ac.destination);
 a.start();a.stop(n+t+.01)
}
function impact(weight){
 if(hold<.01){
  sound(156,36,.3,.22*weight);sound(2100,171,.2,.5*weight,true);sound(660+120*(combo%3),462,.174,.072)
 }
 hold=max(hold,.033*weight);shake=max(shake,.00079*settings.shake*weight);pulse=max(pulse,.00021*settings.shake*weight)
}
function actor(kind,x,z,id){
 let u=pool[kind]??=[];let inst=u.find(i=>!i.busy);
 if(!inst){
  let model=fighter(kind,id===-1?avatar:0);scene.add(model);inst={model};u.push(inst)
 }
 inst.busy=true;inst.model.visible=true;
 inst.model.userData.resetMotion()
 const seed=id<0?0:(id*2.39996)%TAU;inst.model.userData.gait=seed;
 let [size,hp,sta]=({hero:[1,1000,0],fire:[1,1000,0],rain:[1,1000,0],mob:[mode===0?1.02:.9,mode===0?425:266,58],elite:[1.1,585,63],boss:[1.46,1940,94]})[kind.startsWith('relic')||kind.startsWith('ware')?'hero':kind];
 return {...inst,cycle:seed,priorCycle:seed,px:0,pz:0,p:V(x,z),prev:V(x,z),at:V(x,z),heading:null,runWeight:0,d:V(0,-1),kick:V(),size,r:.47*size,id,hp,max:hp,sta,original:sta,kind,a:'idle',t:0,dur:1,hit:false,move:0,slow:0,broken:0,cd:.34+.08*id,pattern:0,flash:0}
}
function announce(s,t=1){notice=s;until=elapsed+t}
function act(a,type,dur=1){a.accent=null;a.swung=false;a.a=type;a.t=0;a.dur=dur;a.hit=false}
function newMatch(m=mode){
 if(!voyage)discipline=0
 reset(m)
}
function reset(m=mode,test=false,demo=false){
 if(test&&!demo&&!voyage)discipline=0
 if(voyage)m=voyage.mode;
 bamboo.chapter(voyage?.n??-1,voyage?.c[0]??0);
 tasks.clear()

 demonstrating=autoplay=demo;
 sequence=schools[gear-3]?.moves||blades[gear].moves||classicMoves;stroke.clear();
 if(!test)route=styleFor(gear,m);
 cleanArts();$('wound').style.opacity=.005;
 acc=0;
 Object.values(pool).flat().forEach(a=>{a.busy=a.model.visible=false});
 mode=m;zoom=1;state='ready';elapsed=clock=hold=shake=pulse=lastHit=manual=yaw=targetYaw=slow=0;
 hits=taken=combo=maxCombo=top=ending=issued=beat=seq=0;keys.clear();queued=null;stick.set(0,0,0);$('stick').style.transform='none';shots.length=fx.length=0;
 hero=Object.assign(actor(blades[gear].kind,mode===2?-2.45:0,mode===1?.7:mode===2?2.05:mode===3?-.85:3.45,-1),{qi:80,ifr:0,cds:[0,0],tint:blades[gear].color,chain:0,last:-2,completed:0,fives:0,displayEnd:0,contact:-1,strength:0,immune:0,...spiritState()});
 if(demo){hero.p.set(-1.32,0,.61);hero.prev.copy(hero.p);hero.at.copy(hero.p)}
 let coords=demo?[[1.32,-.36]]:mode===3?(training?[[-1.45,-4.65],[1.48,-4.65],[0,-6.61],[3.68,-6.3]]:[]):mode===2?[[2.4,-.44]]:mode===0?[[-1.03,.28],[1.09,.22],[-2.56,-1.83],[.22,-2.25],[2.72,-1.76]]:
 Array.from({length:18},(_,i)=>{
  let a=i*2.39996+.33,r=(i%3===2?10.5:3.24+(i%3)*1.78)+.42*sin(i);return [cos(a)*r,sin(a)*r+.22]
 });
 foes=voyage?[]:coords.map(([x,z],i)=>actor(m===2||demo?'boss':m===1&&(i===0||i===10)?'elite':'mob',x,z,i));
 dealt=0;$('tutor').hidden=m!==3||demo;
 $('tutor').setAttribute('aria-pressed',String(training));$('tutor').textContent=training?'收起墨靶  T':'唤出墨靶  T';
 if(m===3)for(let e of foes){e.stand=e.p.clone();e.max=e.hp=3000}
 if(voyage){
   tasks.init(voyage);
   label('questName',voyage.title);
   document.querySelector('#bossBar b').textContent=voyage.foe||'守关人';
 }else document.querySelector('#bossBar b').textContent='魇 · 掌簿使';
 all=[hero,...foes];target=foes[0];hero.d.copy(mode===2||demo?toward(hero,target):V(0,-1));foes.forEach(e=>e.d.copy(toward(e,hero)));
 $('veil').hidden=true;$('hud').hidden=false;$('bossBar').hidden=m!==2;
 $('chapter').textContent=canvasMode[m];$('verse').textContent=m===3&&training?'四影试招':subtitle[m];$('scroll').style.opacity=1;
 document.querySelectorAll('[data-mode]').forEach((b,i)=>b.classList.toggle('on',Number(b.dataset.mode)===mode));notice='';until=0;
 yaw=targetYaw=demo?.115:openingAngle(mode);
 const changedCrowd=(stage.dataset.view==='1')!==(mode===1);
 stage.dataset.view=String(mode);
 if(changedCrowd&&settings.quality==='auto')resize();
 $('rehearsal').hidden=!demo;
 if(demo){
  const school=schools[gear-3];
  $('chapter').textContent=school.name;$('verse').textContent=school.motif;
 }
 if(m!==3)attempt=false;
 const entry=pool[hero.kind].find(a=>a.busy);
 changeRobe(entry,avatar);hero.model=entry.model;hero.model.userData.resetMotion();hero.model.userData.gait=hero.cycle||0;
 isHeavy=false;old.reset();paths.reset();const extra=hero.max-1000;sect.reset();
 if(voyage&&master===0)hero.hp=hero.max=1200+extra;
 sectUI();hero.brushID=0;
 equipUI();viewReset=true;focus.copy(hero.p);camera(0,true);
}
const openingAngle=m=>m===0?.82:m===2?.34:0;
function camera(dt,snap=false){
 const h=hero;
 // Keep duels in three-quarter profile. The camera can cross the line of
 // action without chasing a 180-degree flip when the opponents trade sides.
 if(state==='running'&&manual<=0&&!lock&&mode===2&&dist(h,foes[0])>1.8){
  const delta=toward(h,foes[0]),theta=Math.atan2(-delta.z,delta.x);
  const diff=.5*Math.atan2(sin(2*(theta-targetYaw)),cos(2*(theta-targetYaw)));
  if(abs(diff)>.185)targetYaw+=Math.sign(diff)*min(dt*1.52,(abs(diff)-.185)*(1-exp(-dt*3.5)))
 }
 manual=max(0,manual-dt);yaw+=clamp((targetYaw-yaw)*(1-exp(-12*dt)),-dt*4,dt*4);
 let delta=V(),near=0,n=0,spread=0;
 for(const e of foes)if(e.hp){
  n++;const l=dist(h,e);
  spread+=min(7.4,l);
  if(l<7.8){near++;delta.x+=e.p.x-h.p.x;delta.z+=e.p.z-h.p.z}
 }
 if(near)delta.multiplyScalar(1/near);
 const far=target?dist(h,target):0;
 const look=h.p.clone(),duel=mode===2||demonstrating;
 if(duel){
  const rival=foes[0]
  look.lerp(rival.p,.5)
  // Anticipate a crossing before the opponent clears the hero. Reserve
  // lateral space for the silhouette, then drift back to the two-shot.
  if(!lock&&!demonstrating&&rival.what==='rush'){
   const reach=rival.a==='warn'?clamp(rival.t/rival.dur,0,1):rival.a==='strike'?1:
     rival.a==='idle'?clamp(1-rival.t/.32,0,1):0;
   look.addScaledVector(rival.d,reach*1.12)
  }
 }
 else if(mode===0)look.add(delta.multiplyScalar(.545).clampLength(0,2.62));
 else look.add(delta.multiplyScalar(.27).clampLength(0,1.22));
 const outward=clamp((spread/max(1,n)-2.42)/3.44,0,1);
 let a=demonstrating?26:mode===0?36+outward*6:mode===1?47+outward*6:duel?29:46;
 let height=demonstrating?6.84:duel?7.08+min(2.1,dist(h,foes[0])*.156):mode===0?8.68+outward*2.47:mode===1?11.8+outward*2.63:12.46;
 if(!duel&&h.a==='idle')height+=.53*min(h.move,1)
 if(duel&&!lock&&!demonstrating&&foes[0].what==='rush'){
  const rival=foes[0];
  if(rival.a==='warn'||rival.a==='strike'){
   const weight=rival.a==='warn'?clamp(rival.t/rival.dur,0,1):1
   height+=weight*2.42;a+=weight*5
  }
 }
 if(!duel&&!lock&&h.move>.1&&h.a==='idle')look.addScaledVector(h.d,(mode===3?1.72:1.09)*h.move);
 if(mode===3&&!demonstrating)look.addScaledVector(V(-sin(yaw),-cos(yaw)),.92);
 if(mode===0&&far>6&&h.move>.1){height=max(11.8,height);a=42}
 if(!lock&&manual<=0&&h.accent?.stage===4&&!calm.matches){
  const beatIn=clamp((h.t-h.accent.t)/.072,0,1),out=clamp((h.t-h.accent.t-.07)/.18,0,1);
  height*=1-(duel?.073:.043)*beatIn*(1-out)
 }
 if(lock){a=59;height=16.5;look.copy(h.p)}
 if(h.a==='ultimate'){
  const drawIn=clamp(h.t/.3,0,1)*(1-clamp((h.t-.32)/.17,0,1));
  const pullBack=clamp((h.t-.31)/.29,0,1)*(1-clamp((h.t-.94)/.22,0,1));
  look.lerp(h.p,.7*pullBack);height*=1-.074*drawIn+(mode===1?.45:.59)*pullBack;
  a+=pullBack*(mode===1?12:18)
 }
 const sy=sin(yaw),cy=cos(yaw),portrait=cam.aspect<1;
 // A smaller field of view gives the layered paper-cut depth of an ink scroll.
 height*=zoom;
 if(cam.aspect<1.32)height*=min(1.58,1+(1.32-cam.aspect)*.62);
 const lerp=snap?1:1-exp(-dt*5.3);
 pitch=snap?a:pitch+(a-pitch)*lerp;
 look.y=lock?.85:duel?1.845:mode===1?.94:mode===0?1.16:1.04;
 focus.lerp(look,snap?1:1-exp(-dt*(duel?11:12.7)));
 if(h.p.distanceTo(focus)>3.25&&!duel)focus.lerp(h.p,.32);
 const ang=pitch*PI/180,ct=cos(ang),st=sin(ang),lens=2*Math.tan(cam.fov*PI/360);
 // Project a world-space interval onto each edge of the safe area. A guarded
 // zoom-out covers fast retreats without coupling the lens to arm animation.
 function include(actor,head,margin,bottom,w){
  const x=actor.p.x-focus.x,z=actor.p.z-focus.z;
  const side=abs(cy*x-sy*z)+w,forward=sy*x+cy*z;
  const top=head-focus.y,deep=forward*ct;
  const high=(top*ct-forward*st)/margin+lens*(deep+top*st);
  const low=(focus.y*ct+forward*st)/bottom+lens*(deep-focus.y*st);
  return max(high,low,side/(cam.aspect*(portrait?.44:.426))+lens*(deep+.42*st))
 }
 let fit=include(h,2.51,.405,portrait?.278:.378,.46);
 if(duel)fit=max(fit,include(foes[0],3.73,.344,.367,.71));
 if(!duel&&target?.hp&&dist(h,target)<5.4&&mode!==3)
  fit=max(fit,include(target,2.1*target.size,.426,.444,.31));
 if(zoom<1)fit*=.91+.09*zoom;
 height=max(height,fit);
 distance=snap?height:distance+(height-distance)*(1-exp(-dt*(height>distance?9:4.6)));
 distance=max(distance,fit*.97);
 const d=distance/lens*(1-pulse*.66);
 scene.fog.near=d+2.75;scene.fog.far=d+16.9;
 let center=focus.clone();center.x+=shake*sin(clock*78);center.z+=shake*cos(clock*96);
 cam.position.copy(center).add(new T.Vector3(d*ct*sy,d*st,d*ct*cy));
 cam.lookAt(center);cam.updateMatrixWorld()
}


function effect(k,p,t,props={}){fx.push({k,p:p.clone(),t:0,life:t,n:++seq,...props})}
function splash(p,col,w){effect('burst',p,.42,{col,w});fx[fx.length-1].t=.034}
function cut(a,r,half,col,flip=1){effect('arc',a.p,.355,{r,half,col,flip,ang:angle(a.d)})}
function ring(p,r,col){effect('ring',p,.42,{r,col})}
function inside(a,b,r,half){
 let q=b.p.clone().sub(a.p),len=q.length();
 return len<=r+b.r&&(len<b.r||a.d.dot(q.normalize())>=cos(min(PI,half+Math.asin(min(1,b.r/len)))))
}
function clampPos(a){
  if(!voyage){a.p.clampLength(0,16.4);return}
  const n=voyage.n,limit=[11.5,9.3,8.14,6.91,10.5,8.2][n]
  const xCap=n===0?3.82:n===4?5.32:n===1&&voyage.c[0]===1?7.68:limit
  a.p.x=clamp(a.p.x,-xCap,xCap);a.p.clampLength(0,limit)
 }
function fall(e,dir){
  act(e,'dead',.43);e.kick.addScaledVector(dir,6);effect('ink',e.p,.89,{w:e.size});
  if(!voyage&&!foes.some(e=>e.hp)){state='won';slow=.46;impact(2.1)}
}
function hurt(e,amount,sta,dir,power,heavy=false,weight=heavy?1.6:.97,pigment=red,style=null){
 if(!e.hp)return;
 rememberHit(e,hero);
 const rot=e.rot>elapsed&&!e.waitNext&&!sect.source;
 if(rot)e.rot=0;e.waitNext=false;
 if(voyage?.c[1]===1)amount*=1.10;
 if(voyage?.c[3]===1)sta*=1.25;
 amount=sect.beforeHit(e,amount)*(rot?1.15:1);
 sta+=e.extraSta||0;e.extraSta=0;
 let dmg=Math.round(amount*(e.broken>0?1.25:1));
 if(voyage?.n===5&&voyage.leg===1){
  const limit=e.hp>e.max*.6?.6:e.hp>e.max*.25?.25:0;
  dmg=min(dmg,e.hp-Math.floor(e.max*limit))
 }
 const done=min(e.hp,dmg);
 if(sect.source!=='O'&&sect.source!=='echo')bankSpirit(done);
 deduct(e,dmg);sect.afterHit(e,done);hits++;combo++;lastHit=elapsed;maxCombo=max(combo,maxCombo);
 const tough=e.kind==='boss',elite=e.kind==='elite';
 e.flash=.18;e.kick.addScaledVector(dir,power*(tough?.23:elite?.61:1));splash(e.p,pigment,.48+.421*weight);
 if(debug||mode===3&&!demonstrating)effect('num',e.p,.7,{dmg});
 if(style){e.reactedAt=elapsed;e.reaction=style}else impact(weight);
 if(!e.hp){
  fall(e,dir);
  return
 }
 if(e.broken>0)return;
 e.sta=max(0,e.sta-sta);
 if(e.sta===0){
  e.broken=tough?2:.61;act(e,'hurt',.35);e.cd=.25;
  if(tough||elite)announce('破势　·　伤害提升 25%',1.4);
  ring(e.p,1.75,black);impact(1.65)
 }else if(!tough&&(!elite||e.a==='idle'||heavy)&&e.a!=='strike'&&e.a!=='warn'){
  act(e,'hurt',.075+.132*weight)
 }
}
function lose(e,dmg){
 if(voyage)dmg=Math.round(dmg*[.46,.93,1.22][voyage.diff]*(voyage.c[3]===0?.85:1));
 if(hero.ifr>0){sect.perfect();hero.blank=elapsed+3;hero.plumeAt=elapsed}
 dmg=old.incoming(e,dmg);if(dmg<0)return;

 if(hero.a==='ultimate'||blockHit(e))return;
 if(mode===3){announce('再试一次　·　金印亮起时按 U',1.21);return}
 if(hero.ifr>0||hero.immune>0){if(hero.ifr>0)announce('闪身避过',.5);return}
 dmg=sect.incoming(e,dmg);if(dmg<=0)return;
 let h=hero;loseGuard(h);if(!h.hit&&sequence[h.chain].action===h.a)h.chain=(h.chain+4)%5;h.hp=max(0,h.hp-dmg);taken++;combo=0;h.immune=.44;h.flash=.18;
 rememberHit(h,e);
 h.kick.copy(toward(e,h)).multiplyScalar(e.kind==='boss'?15:8);
 impact(1.69);splash(h.p,red,1.35);effect('num',h.p,.54,{dmg:'−'+dmg});act(h,'hurt',.212);
 if(!h.hp){act(h,'dead',.61);state='lost';slow=.38}
}
function moveDirection(){
 const key=(k,a)=>+(keys.has(k)||keys.has(a));
 let m=stick.clone().add(V(key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),key('KeyS','ArrowDown')-key('KeyW','ArrowUp'))).clampLength(0,1);
 if(voyage){
   if(m.lengthSq()>.01)tasks.cancel()
   else{const v=tasks.move();if(v)return v}
 }
 return V(m.x*cos(yaw)+m.z*sin(yaw),m.z*cos(yaw)-m.x*sin(yaw))
}
function aim(m){
 let best=1e6,out=null;
 for(let e of foes)if(e.hp){
  let x=e.p.x-hero.p.x,z=e.p.z-hero.p.z,len=Math.sqrt(x*x+z*z);
  let score=len-1.4*(m.x*x+m.z*z)/max(.0001,len);
  if(score<best){out=e;best=score}
 }
 return out
}
function connect(n){if(n>1)announce('一式命中 '+n+' 人',.79);top=max(n,top)}
// Guard and spirit share the fixed-step combat clock. Only incoming hit tests
// can open a riposte. The visual warning never grants a block on its own.
const GUARD=.24, REPLY=.95, ULT_RADIUS=7.4;
function spiritState(){
 return {guardLength:GUARD,frostUntil:0,energy:0,guards:0,replies:0,supers:0,guardCD:0,riposte:0,parried:null,bank:0,bankUntil:0,
   swingTarget:null,ultimateHits:new Set(),castOrigin:V(),readyBell:false,exercise:false,nextCue:0}
}
function bankSpirit(dmg,parry=false){
 const h=hero;
 if(h.energy>=100||h.a==='ultimate'||state!=='running')return;
 let gain=25;
 if(!parry){
  if(elapsed>=h.bankUntil){h.bankUntil=elapsed+.3;h.bank=0}
  gain=min(32-h.bank,3+Math.floor(.06*dmg));h.bank+=gain;
 }
 h.energy=min(100,h.energy+gain);
 if(h.energy===100){
  sound(523,528,.44,.075);sound(785,790,.49,.074);
  h.readyBell=true
 }
}
function loseGuard(h){
 h.riposte=0;h.parried=null
}
function blockHit(e){
 let h=hero;
 if(h.a!=='guard'||h.t>h.guardLength+1e-6)return false;
 if(!h.parried){
  // Do not promote a button buffered before contact to a riposte.
  if(queued?.k==='KeyJ'||queued?.k==='KeyU')queued=null;
  old.guarded(e);sect.guard(e);h.guards++;h.parried=e;h.riposte=REPLY;h.d.copy(toward(h,e));h.guardCD=.48;
  bankSpirit(0,true);art('ward',h.p,e.p,.48);
  sound(992,954,.37,.16);sound(1477,1452,.31,.093);sound(2320,665,.21,.22,true);
  shake=max(shake,.00073*settings.shake);
  announce('格挡成功　·　按 J 反击',REPLY)
 }
 h.immune=max(h.immune,.39);e.cd=max(e.cd,.72);
 rememberHit(e,h);act(e,'hurt',.37);e.kick.addScaledVector(toward(h,e),e.kind==='boss'?1.3:3.1);
 return true
}
function stopAttack(h){
 if((h.a==='heavy'||h.a==='spin'&&h.big)&&!h.hit&&mode!==3)h.qi=min(100,h.qi+(h.a==='heavy'?(h.oldCost??30):50));
 if(rhythm&&!rhythm.landed)rhythm=null;
 h.chain=0;h.last=-2;h.big=false;h.displayEnd=0
}
function startSuper(h){
 stopAttack(h);loseGuard(h);rhythm=stored=null;
 h.energy=0;h.supers++;h.ultimateHits.clear();h.kick.setScalar(0);
 act(h,'ultimate',1.08);h.castOrigin.copy(h.p);
 art('ascend',h.p,h.p,.48);
 sound(108,395,.51,.16);sound(290,1800,.43,.22,true);
 announce('万 墨 归 宗',1.1)
}
function superStep(h){
 if(h.t<.48)return;
 if(!h.hit){
  h.hit=true;h.castOrigin.copy(h.p);art('flood',h.p,h.p,.79);
  impact(2.05);sound(102,33,.63,.31);sound(658,494,.49,.105);sound(990,890,.48,.055);
 }
 if(h.t>.77)return;
 const grow=clamp((h.t-.48)/.28,0,1),r=ULT_RADIUS*grow*(2-grow);
 for(const e of foes)if(e.hp&&!h.ultimateHits.has(e)&&e.p.distanceToSquared(h.castOrigin)<=(r+e.r)**2){
  h.ultimateHits.add(e);
  hurt(e,520,96,toward(h,e),19,true);
  top=max(top,h.ultimateHits.size)
 }
}
function strikeBack(h){
 const t=h.parried?.hp?h.parried:target;
 stopAttack(h);loseGuard(h);h.swingTarget=t;
 act(h,'counter',.49);h.immune=max(h.immune,.39);
 if(t)h.d.copy(toward(h,t));sound(368,1724,.18,.28,true)
}
function counterStep(h,dt){
 let t=h.swingTarget;
 if(h.hit)return;
 if(t?.hp){
  const gap=dist(h,t);
  if(gap>1.63&&gap<7.5)h.p.addScaledVector(toward(h,t),min(gap-1.63,dt*23));
  h.d.copy(toward(h,t));clampPos(h)
 }
 if(h.t>=.118&&!h.swung){h.swung=true;cut(h,3.34,1.42,'#aa7622',-1)}
 if(h.t<.155)return;
 h.hit=true;
 if(!t?.hp||!inside(h,t,3.3,1.38)){announce('反击落空',.61);return}
 let n=0;
 bindContact(h,t,4,-1,'#bd892c',.155);h.replies++;art('reply',h.p,t.p,.38);
 for(const e of foes)if(e.hp&&(e===t||dist(e,t)<=2.25)){
  hurt(e,e===t?230:115,e===t?49:16,toward(h,e),e===t?13:8,true);n++
 }
 top=max(n,top);sound(683,121,.24,.145);
 announce(n>1?'回锋　·　一式击中 '+n+' 人':'回锋　·　反击命中',.8)
}
function skillStep(h,dt,k){
 h.guardCD=max(0,h.guardCD-dt);h.riposte=max(0,h.riposte-dt);
 if(!h.riposte)h.parried=null;
 if(h.a==='ultimate'){superStep(h);return true}
 if(h.a==='counter'){counterStep(h,dt);return true}
 if((k==='KeyU'||k==='KeyJ')&&h.riposte>0&&!['hurt','dash'].includes(h.a)){
  queued=null;strikeBack(h);return true
 }
 if(k==='KeyU'||k==='KeyI'){
  if(h.a==='hurt'||h.a==='dash')return false;
  if(k==='KeyU'&&h.guardCD>0&&h.guardCD<=.09)return h.a==='guard';
  queued=null;
  if(k==='KeyI'){
   if(h.energy===100){startSuper(h);return true}
   announce('剑意 '+h.energy+' / 100　·　命中和格挡均可蓄力',.95)
  }else if(!h.guardCD){
   stopAttack(h);act(h,'guard',.5);h.guardCD=.74;h.guardLength=h.frostUntil>elapsed?.4:GUARD+sect.guardBonus;h.frostUntil=0;
   if(target)h.d.copy(toward(h,target));
   sound(400,1115,.12,.104,true)
  }else if(h.a!=='guard')announce('收势中',.31)
 }
 if(h.a==='guard')return true;
 return false
}
// The same attack wind-up and collision function drive the safe practice drill.
function toggleExercise(){
 if(!['ready','running'].includes(state))return;
 if(mode!==3||!training||demonstrating){training=true;reset(3)}
 hero.exercise=!hero.exercise;hero.nextCue=elapsed+.41;
 if(!hero.exercise){
  for(const e of foes)if(e.spar){e.spar=false;act(e,'idle')}
  announce('墨靶停手',.8)
 }else{
  start();announce('演练　·　金印亮时按 U 格挡',1.14)
 }
}
function exerciseStep(dt){
 if(!hero.exercise)return;
 if(elapsed>=hero.nextCue){
  const e=aim(V());
  if(e&&!e.broken&&e.a==='idle'){
   hero.nextCue=elapsed+2.87;e.d.copy(toward(e,hero));e.range=min(6.5,dist(e,hero)+.81);
   e.half=.58;e.what='sweep';e.spar=true;act(e,'warn',1.07);
   if(dist(e,hero)>6.5)announce('靠近墨靶，再练一次',1.3)
  }
 }
}
function guardCue(e){
 if(e.what==='rush'&&(e.a==='warn'||e.a==='strike')){
  const lead=e.a==='warn'?e.dur-e.t:0;
  const closeIn=max(0,dist(e,hero)-1.42)*.265/max(.01,e.run);
  return !e.hit&&lead+closeIn<.225&&closeIn<.265-(e.a==='strike'?e.t:0)&&e.d.dot(toward(e,hero))>.77
 }
 if(e.a==='strike')return !e.hit&&e.t<.102&&inside(e,hero,e.range,e.half);
 return e.a==='warn'&&e.dur-e.t<.12&&inside(e,hero,e.range,e.half)
}


function player(dt){
 let h=hero,m=moveDirection();h.t+=dt;h.move=0;h.ifr=max(0,h.ifr-dt);h.immune=max(0,h.immune-dt);
 h.cds=h.cds.map(n=>max(0,n-dt));target=aim(m);
 if(h.t+1e-8>=h.dur&&h.a!=='idle')act(h,'idle');
 if(queued&&queued.end<elapsed)queued=null;
 if(skillStep(h,dt,queued?.k))return;
 let k=queued?.k;
 if(k==='Space'&&!old.blockDash()&&!['hurt','dash'].includes(h.a)&&
     !(h.cds.every(n=>n>0)&&min(...h.cds)<=.09)){
  queued=null;let j=h.cds.findIndex(n=>!n);
  if(j<0)announce('闪避恢复中',.43);
  else{
   dodgeWard(h);h.cds[j]=2.65;h.ifr=.19;h.evade=m.lengthSq()?m.normalize():target?toward(target,h):h.d.clone();
   if(!h.hit&&sequence[h.chain].action===h.a)h.chain=(h.chain+4)%5;act(h,'dash',.23);paths.dash(h);ring(h.p,.87,black);sound(710,115,.21,.34,true)
  }
 }
 if(h.a==='idle'){
  let want=k|| ((keys.has('KeyJ')||autoplay&&elapsed>=.24)?'KeyJ':null);
  if(want&&['KeyJ','KeyK','KeyL'].includes(want)){
   queued=null;if(target)h.d.copy(toward(h,target));else if(m.lengthSq())h.d.copy(m.normalize());
   if(want==='KeyJ'){
    h.chain=elapsed-h.last<.39+sequence[h.chain].duration?(h.chain+1)%sequence.length:0;
    const move=sequence[h.chain];h.last=elapsed;h.big=false;
    old.beginLight(h);act(h,move.action,move.duration);
    if(move.ix!==undefined)accent(move,blades[gear],false);else sound(315+h.chain*49,1480+h.chain*236,.17+h.chain*.036,.16+h.chain*.049,true)
   }else{
    let cost=want==='KeyK'?old.cost():50;
    if(h.qi>=cost){h.last=-2;h.displayEnd=0;if(mode!==3)h.qi-=cost;h.big=cost===50;act(h,h.big?'spin':'heavy',h.big?.75:.58);
     if(!h.big){h.brushID++;old.start(h,target)}
     if(gear===2&&!h.big)rhythm={start:elapsed-dt,landed:false};
     const tone=blades[gear].note;sound(tone||[183,256,467][gear],tone?tone*3.12:[538,885,941][gear],.36)}
    else announce('真气不足　·　连斩命中回气',.72)
   }
  }
  if(h.a==='idle')h.d.copy(m.lengthSq()>.04?m.clone().normalize():target?toward(h,target):h.d)
 }
 if(h.a==='dash'){
  h.p.addScaledVector(h.evade,dt*4/.23);
  if(beat%4===0)effect('echo',h.p,.255,{d:h.evade.clone(),player:true,col:blades[gear].color})
 }else if(h.a!=='hurt'){
  let f=h.a==='idle'||h.a==='heavy'&&h.hit?1:.51;
  f*=old.speed(h)*sect.stride();
  const pace=h.a==='idle'?7.25:5.92
  if(keys.has('Backquote'))f*=2.575/pace;
  const x0=h.p.x,z0=h.p.z;
  h.p.addScaledVector(m,dt*pace*f*(gear===1?lampSpeed(h.p):1));clampPos(h);
  const stride=Math.hypot(h.p.x-x0,h.p.z-z0);
  h.px=h.p.x-x0;h.pz=h.p.z-z0;
  h.move=min(1.25,stride/(dt*pace));
  if(!h.hit&&h.a===sequence[h.chain].action){
   if(sequence[h.chain].ix!==undefined)footwork(h,sequence[h.chain],dt);
   else if(target&&dist(h,target)>1.85)h.p.addScaledVector(h.d,dt*(3.42+.23*h.chain))
  }
 }
 clampPos(h);
 const tint=blades[gear].color;
 if(h.a==='heavy'&&!h.hit){
  if(!h.swung&&h.t>=.19&&gear<13){h.swung=true;cut(h,2.53,gear===2?.53:1.14,tint)}
  if(old.ready(h)){h.hit=true;isHeavy=true;cast(h);isHeavy=false}
 }
 const move=sequence[h.chain];
 if(!h.hit&&h.a===move.action){
  const at=h.dur*move.contact;
  if(!h.swung&&h.t>=at-.045){h.swung=true;bladeCut(h,move)}
  if(h.t+1e-8>=at)normalHits(h,move)
 }
 if(!h.hit&&h.a==='spin'){
  const r=5.02,at=h.dur*.44;
  if(!h.swung&&h.t>=at-.038){h.swung=true;cut(h,r,PI,tint)}
  if(h.t>=at){
   h.hit=true;let n=0;
   ring(h.p,r,tint);effect('wave',h.p,.56,{r,col:tint});sound(204,49,.37,.31);
   if(gear===1)art('bloom',h.p,h.p,.43);
   if(gear===2)for(let e of neighbors(h.p,r).slice(0,4))art('bolt',h.p,e.p,.22);
   for(let e of foes)if(e.hp&&inside(h,e,r,PI)){
    hurt(e,196,27,toward(h,e),19,true,1.6,tint);n++
   }
   connect(n)
  }
 }
}
// Short-lived effects and pending contacts live on the fixed 120 Hz clock.
// Positions captured for delayed attacks are world points, never screen pixels.
const pending=[];
function later(delay,fn){pending.push({at:elapsed+delay,fn})}
function crest(from,to,skill=true){
 const b=blades[gear];if(b.ix===undefined)return;
 const a=art('seal',from,to,skill?.78:.68);
 Object.assign(a,{p:a.from,q:a.to,ix:b.ix,color:b.color,accent:b.accent,skill})
}
function signature(h,t){
 const b=blades[gear],ix=b.ix,origin=h.p.clone(),dir=h.d.clone();
 const q=t?.p.clone()||origin.clone().addScaledVector(dir,3.34);
 const end=origin.clone().addScaledVector(dir,9);
 const first=route===1,second=route===2;
 const hitList=new Set();let branded=false;
 function strike(e,dmg,sta,kick=5,weight=1.45){
  if(!e?.hp)return;
  if(!branded){brandHit(e,undefined,h);branded=true}
  hurt(e,dmg,sta,toward(h,e),kick,true,weight,b.color);
  hitList.add(e);top=max(top,hitList.size)
 }
 function line(width,dmg,sta,ignite=false){
  effect('streak',origin,.38,{dest:end,col:b.color,accent:b.accent,width});
  for(const e of foes)if(e.hp&&byPath(e.p,origin,end,width+e.r)){
   strike(e,dmg,sta);
   if(ignite){e.burn=3;e.ember=elapsed+1;e.cinder=first?35:18}
  }
 }
 function area(center,r,apply){
  ring(center,r,b.color);
  for(const e of foes)if(e.hp&&e.p.distanceToSquared(center)<=(r+e.r)**2)apply(e)
 }
 crest(origin,q);
 sound(b.note*2,b.note,.39,.125);
 switch(ix){
  case 0:
   area(q,second?4:2.75,e=>strike(e,218+(e.p.distanceTo(q)<=1.35?(first?126:48):0),31,8.7,1.8));
   break;
  case 1:
   area(q,second?4.45:3.3,e=>{strike(e,184,16);e.slow=second?4:2});
   h.hp=min(h.max,h.hp+min(3,hitList.size)*(first?54:32));
   break;
  case 2:line(second?1.76:.88,202,21,true);break;
  case 3:
   area(q,second?4.6:3.24,e=>strike(e,188,first?100:76,second?19:9.5,1.87));
   break;
  case 4:{
   let prev=origin;
   const seek=(i)=>{
    const list=neighbors(q,5.4);
    const who=first&&t?.hp&&t.p.distanceToSquared(q)<36?t:list[i%max(1,list.length)];
    if(!who)return;
    effect('streak',prev,.23,{dest:who.p.clone(),col:b.color,accent:b.accent,width:.3});
    prev=who.p.clone();strike(who,first?52:46,second?10:4,1.08,.83);
    sound(b.note*[1,1.122,1.26,1.5,1.682,2,2.244][i],b.note*2,.2,.072)
   };
   seek(0);for(let i=1;i<7;i++)later(i*.074,()=>seek(i));
   break
  }
  case 5:
   area(q,2.85,e=>strike(e,156,18,2.2));
   later(.42,()=>{
    const center=first&&t?.hp?t.p:q;
    cut({p:center,d:dir},2.85,PI,b.accent,-1);
    area(center,2.85,e=>strike(e,second?195:122,14,6));
    sound(675,310,.21,.1)
   });
   break;
  case 6:
   area(q,3.35,e=>{strike(e,162,17,2.8);e.plum=elapsed+(second?6:3)});
   break;
  case 7:
   if(t?.hp){
    h.p.addScaledVector(toward(h,t),max(0,dist(h,t)-1.55));clampPos(h);
    h.immune=max(h.immune,.21);
    effect('streak',origin,.37,{dest:q,col:b.color,accent:b.accent,width:.72});
    strike(t,t.hp<(first?.6:.4)*t.max?368:264,26,6.5,1.6);
    if(second)h.cds[h.cds[1]>h.cds[0]?1:0]=0
   }break;
  case 8:
   area(q,second?4.5:3.1,e=>{strike(e,212,23);e.slow=3});
   if(hitList.size){h.guardCD=0;if(first)h.immune=max(h.immune,.65)}
   break;
  case 9:
   h.immune=max(h.immune,second?.85:.36);
   line(.98,152,15);
   later(.27,()=>line(1.05,131,11));
   if(first)later(.54,()=>line(1.1,85,6));
   break
 }
 announce(b.name+'　·　'+b.k,.64)
}
function relicStep(){
 for(let i=pending.length-1;i>=0;i--){
  if(elapsed+1e-6<pending[i].at)continue;
  const event=pending.splice(i,1)[0];event.fn()
 }
}
// Timbre, attack, decay and weight are independent of damage and clip speed.
//       air sweep   pitch ratio  sustain   body   camera   tilt   lift
const voices=[
 [440,1560,1.5,.47,159,1.19,.32,.06], [318,980,1.33,.34,112,.81,.11,.04],
 [221,2320,.71,.24,127,1.1,.7,.12], [143,491,.5,.35,92,1.48,-.55,.14],
 [1100,4930,2.5,.12,208,.88,.17,.046], [466,1180,1.89,.29,181,1.22,.45,.072],
 [896,215,.69,.42,99,.71,-.28,.04], [1330,2710,1.93,.1,241,.61,.04,.025],
 [780,2930,3,.56,210,.96,.26,.056], [1560,470,1.12,.19,134,.68,-.17,.075]
];
function accent(m,b,onHit){
 const [air,end,k,sustain,body,j]=voices[m.ix],i=m.stage,q=.77+.133*i,v=.48+.4*m.w;
 const f=b.note*k*[1,1.12,1.25,1.5,2][i];
 if(!onHit){
  sound(air*q,end*q,clamp(m.duration*.72,.085,.31),.18*v,true);
  return
 }
 // One transient per stroke, even if the arc hits a crowd.
 sound(body*q,30+body*.092,.07+sustain*.36,.228*v);
 sound(end*1.3,air*.62,.059+sustain*.34,.32*v,true);
 sound(f*(m.ix===1||m.ix===9?.72:1.21),f,sustain*q,.076*v);
 if(m.ix===0||m.ix===5||m.ix===8)sound(f*1.504,f*1.495,.42*q,.054*v);
 if(i===4)sound(105,31,.43,.174);
 hold=max(hold,.03*m.w);
 shake=max(shake,settings.shake*.00087*j*m.w);
 pulse=max(pulse,settings.shake*(i===4?.00049:.00025)*m.w*j);
}
function pointOf(h,m){
 let len=m.r;
 if(m.shape==='burst'&&target)len=min(m.r,dist(h,target));
 return h.p.clone().addScaledVector(h.d,len)
}
function footwork(h,m,dt){
 const end=m.duration*m.contact;
 const ease=t=>{let x=clamp(t/end,0,1);return x*x*(3-2*x)};
 const f=ease(h.t)-ease(h.t-dt);
 const cap=target?max(0,dist(h,target)-1.77):m.advance;
 h.p.addScaledVector(h.d,min(cap,f*m.advance));
 h.p.x-=h.d.z*m.drift*f;h.p.z+=h.d.x*m.drift*f
}
function styleCut(h,m){
 const b=blades[gear],i=m.ix,d=voices[i][6],t=.12+m.duration*.23;
 const w=.31+.23*m.w,tilt=d*m.sign*(m.stage===2?1.4:.82);
 if(i===5&&m.stage===3){
  for(const sign of [-1,1])effect('arc',h.p,t*1.31,{r:m.r*.84,half:2.33,ang:angle(h.d),flip:sign,
    col:sign===1?'#b46423':b.color,w:.55,tilt:1.82});
  return
 }
 if(i===9&&m.stage===3){
  effect('arc',h.p,t*1.44,{r:m.r*.89,half:2.36,ang:angle(h.d)+.38,flip:m.sign,col:b.color,w:.45,tilt:1.96});
  return
 }
 if(m.shape==='line'){
  if(i===7||i===9)return;
  effect('streak',h.p,t,{dest:pointOf(h,m),width:.26+.4*m.half,col:b.color,accent:b.accent})
 }else if(m.shape!=='burst'){
  const a=angle(h.d);
  effect('arc',h.p,t*1.22,{r:m.r*.94,half:m.half,ang:a,flip:m.sign,col:b.color,w,tilt});
  if(i===1||i===5||i===6||i===9){
   const twin=i===5;
   effect('arc',h.p,t*1.52,{r:m.r*(i===6?.66:.83),half:m.half*.9,ang:a-.15*m.sign,
     flip:twin||i===6?-m.sign:m.sign,col:b.accent,w:twin?w*.82:.23,tilt:twin?-tilt:tilt+.17})
  }
 }
}
function schoolContact(h,m){
 const b=blades[gear],i=m.stage,ix=m.ix,end=pointOf(h,m),victims=[];
 h.hit=true;h.completed=i+1;h.displayEnd=elapsed+.69;
 if(i===4){h.fives++;autoplay=false}
 let nearest=null,range=Infinity;
 for(const e of foes)if(e.hp){
  const reached=m.shape==='burst'?e.p.distanceToSquared(end)<=(m.half+e.r)**2:
   m.shape==='line'?(e.p.x-h.p.x)*h.d.x+(e.p.z-h.p.z)*h.d.z>=0&&byPath(e.p,h.p,end,m.half+e.r):
   inside(h,e,m.r,m.half);
  if(!reached)continue;
  const l=e.p.distanceToSquared(h.p);
  if(l<range){range=l;nearest=e}
  victims.push(e)
 }
 const point=m.shape==='burst'?end:nearest?.p||end;
 const life=[.33,.355,.29,.365,.233,.302,.42,.193,.382,.32][ix]*(1+i*.134);
 const cue=art('aura',h.p,point,life);
 Object.assign(cue,{ix,stage:i,form:m.form,sign:m.sign,shape:m.shape,dir:h.d.clone(),r:m.r,color:b.color,
   accent:b.accent,landed:!!nearest,size:nearest?.size||1});
 if(!nearest)return;
 if(i===4)crest(h.p,point,false);
 accent(m,b,true);
 const pull=ix===6&&i===2||ix===1&&i===1;
 for(const e of victims){
  const dir=toward(h,e);if(pull)dir.negate();
  hurt(e,paths.close(h,e,m),m.sta,dir,m.kick,i>=3,m.w,b.color,m);
  if(e.hp&&e.plum>elapsed){
   e.plum=0;ring(e.p,1.1,b.color);hurt(e,route===1?187:124,13,toward(h,e),3.8,true,1.26,b.color);
   if(route===2)h.qi=min(100,h.qi+5)
  }
 }
 connect(victims.length);
 h.qi=min(100,h.qi+11);
 if(i===4){
  signatureFinish(h,b,victims);
  if(!demonstrating)announce(b.name+' · '+m.form+'　命中 '+victims.length+' 人',.77)
 }
 bindContact(h,nearest,i,m.sign||1,b.color,h.dur*m.contact);
 h.contact=elapsed;h.strength=m.w
}
// Facing directions are converted into actor-local coordinates once at impact.
function rememberHit(a,b){
 const dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,d=hypot(dx,dz)||1
 a.hitFront=(a.d.x*dx+a.d.z*dz)/d
 a.hitSide=(a.d.x*dz-a.d.z*dx)/d
}
function rigFrame(a,dt,alpha,turn){
 const data=a.model.userData
 data.gait=a.priorCycle+(a.cycle-a.priorCycle)*alpha
 data.renderDelta=dt;data.travelSpeed=a.move
 if(a===hero){
  const rate=a.move>.012?dt/.096:-dt/.118
  data.started=clamp((data.started||0)+rate,0,1)
 }
 data.intent=a.what
 data.actionDuration=a.dur
 data.hitFront=a.hitFront??1;data.hitSide=a.hitSide||0
 data.broken=a.broken>0;data.breakProgress=data.broken?1-a.broken/(a.kind==='boss'?2:.61):0
 const c=cos(a.heading),s=sin(a.heading)
 if(a.evade){
  data.dashFront=a.evade.x*c-a.evade.z*s;data.dashSide=a.evade.x*s+a.evade.z*c
 }
 const len=hypot(a.px,a.pz)
 if(len>.00001&&a.move>.11){
  const gain=1-exp(-dt*26)
  data.travelFront+=((a.px*c-a.pz*s)/len-data.travelFront)*gain
  data.travelSide+=((a.px*s+a.pz*c)/len-data.travelSide)*gain
 }
 data.bank+=(clamp(turn,-1,1)-data.bank)*(1-exp(-dt*12))
}
function reactPose(a){
 const m=a.reaction,age=elapsed-a.reactedAt;
 if(!m||!a.hp||age<0)return;
 const tone=voices[m.ix];
 const t=age/(.094+.092*m.w+.048*(tone?.[5]??.8));
 if(t>=1)return;
 const lift=sin(t*PI),p=lift*(1-t)*1.63*m.w*(a.kind==='boss'?.71:1);
 return p
}
function showRange(h,m){
 const end=pointOf(h,m);
 if(m.shape==='line'){
  const side=V(-h.d.z,h.d.x).multiplyScalar(m.half);
  polygon([h.p.clone().add(side),end.clone().add(side),end.clone().sub(side),h.p.clone().sub(side),h.p.clone().add(side)].map(p=>screen(p)),blue,2)
 }else if(m.shape==='burst')polygon(arc(end,0,m.half,PI),blue,2);
 else polygon([screen(h.p),...arc(h.p,angle(h.d),m.r,m.half),screen(h.p)],blue,2)
}


function bladeCut(h,move){
 if(move.ix!==undefined)return styleCut(h,move);

 const b=blades[gear],i=h.chain;
 effect('arc',h.p,.246+.041*i,{r:move.r,half:move.half,ang:angle(h.d),flip:move.sign,
   col:b.color,w:.68+i*.153,tilt:[.13,-.25,1.18,-.12,.36][i]});
 if(i>=2||gear===1)effect('arc',h.p,.215+i*.034,{r:move.r*(i===4?.84:.91),
  half:move.half*.94,ang:angle(h.d),flip:move.sign,w:i===4?.85:.43,col:b.accent||b.color,tilt:i===2?.89:i===4?-.41:.08});
 if(i===4){
  effect('arc',h.p,.55,{r:move.r*.72,half:PI,ang:angle(h.d),flip:-1,w:.84,col:b.color,tilt:-.7});
  sound(91,42,.32,.14)
 }
}
// Fifth-stroke properties resolve only for targets reached by the current stroke.
function signatureFinish(h,blade,victims){
 const alive=victims.filter(e=>e.hp);
 switch(blade.ix){
  case 0:
   for(const e of alive)if(e.kind!=='boss'&&e.a==='warn'){
    act(e,'hurt',.49);e.cd=.57
   }
   break;
  case 1:h.hp=min(h.max,h.hp+40);break;
  case 2:
   for(const e of alive){
    if(!e.burn){e.ember=elapsed+1;e.cinder=18}
    e.burn=max(e.burn||0,2)
   }break;
  case 3:
   for(const e of alive)e.kick.addScaledVector(toward(h,e),e.kind==='boss'?2.8:7.5);
   break;
  case 4:
   if(victims.length===1&&h.energy<100){h.energy=min(100,h.energy+15);if(h.energy===100)h.readyBell=true}
   break;
  case 5:{
   const center=h.p.clone(),d=h.d.clone();
   later(.56,()=>{
    cut({p:center,d},3.86,PI,blade.color,-1);
    for(const e of foes)if(e.hp&&e.p.distanceTo(center)<=3.86+e.r)
     hurt(e,56,5,toward({p:center},e),3.2,false,.86,blade.color)
   });
   break
  }
  case 6:
   for(const e of alive)e.slow=max(e.slow,2.4);break;
  case 7:
   if(victims.length>alive.length)h.cds[h.cds[1]>h.cds[0]?1:0]=0;
   break;
  case 8:h.frostUntil=elapsed+4;break;
  case 9:h.immune=max(h.immune,.48);break
 }
}

function normalHits(h,move){paths.light(h,move);
 if(move.ix!==undefined)return schoolContact(h,move);


 let n=0;const b=blades[gear],i=h.chain;
 h.hit=true;h.completed=i+1;h.displayEnd=elapsed+.68;
 if(i===4){
  crest(h.p,target?.p||h.p,false);
  effect('wave',h.p,.42,{r:move.r,col:b.color,light:true});
  h.fives++
 }
 const src=old.origin(h)||h;let nearest=null;
 const recoil={w:move.w,stage:i,shape:move.r>3.5&&i<3?'line':'sweep',sign:move.sign||1};
 if(gear>=13&&move.r>3.5&&i<3)effect('streak',src.p,.24,{dest:src.p.clone().addScaledVector(src.d,move.r),col:b.color,accent:b.accent,width:.57});
 for(const e of foes)if(e.hp&&inside(src,e,move.r,move.half)){

  e.reaction=recoil;e.reactedAt=elapsed;
  if(!nearest||e.p.distanceToSquared(h.p)<nearest.p.distanceToSquared(h.p))nearest=e;
  hurt(e,paths.close(h,e,move),move.sta,toward(h,e),move.kick,i>=3,move.w,b.color);old.light(e,h);n++;
  if(stored?.t===e)resolveEcho(e);
  if(e.hp&&e.plum>elapsed){
   e.plum=0;
   ring(e.p,1.1,b.color);hurt(e,route===1?187:124,13,toward(h,e),3.8,true,1.26,b.color);
   if(route===2)h.qi=min(100,h.qi+5)
  }
 }
 connect(n);
 if(!n)return;
 h.qi=min(100,h.qi+11);

 bindContact(h,nearest,i,move.sign||(i%2?1:-1),b.color,h.dur*move.contact);
 h.contact=elapsed;h.strength=move.w;
 const pitch=(b.note||264)*[1,1.122,1.26,1.50,2][i];
 sound(pitch*1.5,pitch,.135+i*.046,.055+.016*i);
 if(i===4){
  sound(128,34,.51,.23);sound(pitch*1.5,pitch*1.499,.64,.096);
  pulse=max(pulse,.00094*settings.shake);shake=max(shake,.00173*settings.shake);
  announce((b.ix!==undefined?b.name+' · '+b.l:'五式 · 归一')+'　命中 '+n+' 人',.77)
 }
}


// State that is local to the round. Timers follow the fixed simulation clock.
const arts=[],lanterns=[],roads=[],sparks=[];
let rhythm=null,stored=null;
function art(type,from,to,life){
 const cue={type,from:from.clone(),to:to.clone(),life,t:0,seed:++seq};
 arts.push(cue);return cue
}
function cleanArts(){
 pending.length=arts.length=lanterns.length=roads.length=sparks.length=0;
 rhythm=stored=null;
}
function neighbors(p,range,except){
 return foes.filter(e=>e.hp&&e!==except&&e.p.distanceToSquared(p)<=range**2)
    .sort((a,b)=>a.p.distanceToSquared(p)-b.p.distanceToSquared(p))
}
const guideLine=new T.Line3(),foot=V();
function byPath(p,a,b,width){
 return a.distanceToSquared(b)<.0001?p.distanceToSquared(a)<width*width:
 guideLine.set(a,b).closestPointToPoint(p,true,foot).distanceToSquared(p)<width*width
}
function lampSpeed(p){
 for(let r of roads)if(byPath(p,r.a,r.b,1))return 1.3;
 return 1
}
function lightLamps(h,first){
 const firstPoint=first?.p||h.p.clone().addScaledVector(h.d,4);
 const second=route===1?first:neighbors(h.p,9,first)[0]||first;
 const side=V(-h.d.z,h.d.x);
 const bundle={lamps:[],seen:new Set(),points:[],lit:0,landed:0};
 for(let i=0;i<2;i++){
  let target=i?second:first,hand=h.p.clone().addScaledVector(side,i?.5:-.5);
  const point=target?.p.clone()||firstPoint.clone().addScaledVector(side,route===1?0:(i?1.7:-1.7));
  const fly=art('flame',hand,point,.32);if(i)fly.t=-.105;
  bundle.lamps.push({target,point,fly})
 }
 lanterns.push(bundle);sound(312,890,.35,.11)
}
function ignite(g,l){
 const t=l.target,p=l.point;
 g.points.push(p);g.lit++;
 art('lantern',p,p,route===1?1.08:route===2?3.2:.78);
 sound(g.lit===1?635:886,356,.24,.14);
 if(t?.hp){
  const fresh=!g.seen.has(t);
  if(!g.landed)brandHit(t,3,hero);
  hurt(t,102,!fresh?0:(g.lit===1?19:9),toward(hero,t),1.1);
  g.seen.add(t);g.landed++;
  if(g.lit===1){t.burn=3;t.ember=elapsed+1}
 }
 if(g.lit<2)return;
 const [a,b]=g.points,twins=g.lamps[0].target===g.lamps[1].target;
 if(route===1&&(g.landed===2||mode===3&&!training)){
  sparks.push({p:b,at:elapsed+1});ring(b,2,blades[1].color);
  announce('同心　·　一秒后迸开',.8)
 }else if(!twins&&g.seen.size===2||mode===3&&!training&&route!==1){
  if(route===2){
   art('road',a,b,3);roads.push({a,b,end:elapsed+3});announce('引路　·　沿灯径疾行',1.1)
  }else{
   art('thread',a,b,.52);
   for(let e of foes)if(e.hp&&byPath(e.p,a,b,.42+e.r)){
    hurt(e,75,0,toward(hero,e),3.4);g.seen.add(e)
   }
  }
 }
 connect(g.seen.size)
}
function fireStep(){
 for(let i=lanterns.length-1;i>=0;i--){
  let g=lanterns[i];
  for(let j=g.lit;j<2;j++){
   const l=g.lamps[j];
   if(l.target?.hp){l.point.copy(l.target.p);l.fly.to.copy(l.point)}
   if(l.fly.t+.00001>=l.fly.life)ignite(g,l)
  }
  if(g.lit===2)lanterns.splice(i,1)
 }
 for(let i=roads.length-1;i>=0;i--)if(elapsed>=roads[i].end)roads.splice(i,1);
 for(let i=sparks.length-1;i>=0;i--){
  const b=sparks[i];if(elapsed<b.at)continue;
  art('bloom',b.p,b.p,.48);sound(192,70,.35,.2);
  let n=0;for(let e of foes)if(e.hp&&e.p.distanceTo(b.p)<=2+e.r){
   hurt(e,65,0,e.p.clone().sub(b.p).normalize(),4.5,true);n++
  }
  connect(n);sparks.splice(i,1)
 }
 for(let e of foes)if(e.hp&&e.burn&&elapsed>=e.ember){
  e.burn--;e.ember+=1;
  // Small periodic ticks don't cause flinch or interrupt enemy attack cues.
  deduct(e,e.cinder||10);splash(e.p,'#b45818',.4);
  if(debug||mode===3)effect('num',e.p,.52,{dmg:e.cinder||10});
  if(!e.hp)fall(e,toward(hero,e))
 }
}
function thunder(h,t){
 const p=t?t.p:h.p.clone().addScaledVector(h.d,4);
 rhythm.tgt=t;rhythm.p=p.clone();rhythm.landed=true;
 art('bolt',h.p,p,.32);art('beat',p,p,.58);sound(1160,140,.25,.26,true);sound(740,680,.21,.11);
 if(!t)return;
 brandHit(t,4,h);hurt(t,212,16,toward(h,t),3.6,true);
 const n=neighbors(p,4,t)[0];
 if(n){art('bolt',p,n.p,.27);hurt(n,35,0,toward(h,n),1.3)}
 connect(n?2:1)
}
const beatAge=()=>rhythm?elapsed-rhythm.start:Infinity;
const inBeat=()=>rhythm?.landed&&beatAge()>=.6-1e-6&&beatAge()<=.8+1e-6;
function answerBeat(){
 if(!inBeat()){
  if(rhythm)announce('早了一拍　·　亮起时再按 K',.38);
  return
 }
 const {tgt:t,p}=rhythm;rhythm=null;
 sound(1024,1330,.28,.15);
 if(route===2){
  let n=neighbors(t?.p||p,4,t).slice(0,3);
  for(let q of n){art('bolt',t?.p||p,q.p,.3);art('beat',q.p,q.p,.32);hurt(q,45,0,toward(hero,q),3)}
  if(!n.length&&mode===3&&!training)for(let i=0;i<3;i++)art('bolt',p,p.clone().add(rad(TAU*i/3,2.2)),.32);
  connect(n.length);announce(n.length||mode===3&&!training?'满檐　·　'+(n.length||3)+' 道回音':'满檐　·　附近无人应和',1)
 }else if(!t?.hp&&mode!==3){
  announce('合拍　·　目标已离场',.8)
 }else if(route===1){
  stored={t,end:elapsed+3};art('beat',hero.p,hero.p,.46);announce('停云　·　三秒内以连斩击中原目标',1.5)
 }else{
  art('bolt',hero.p,t?.p||p,.28);if(t)hurt(t,65,0,toward(hero,t),4,true);
  announce('合拍　·　末音再响',.75)
 }
}
function resolveEcho(t){
 stored=null;art('bolt',hero.p,t.p,.32);sound(878,1180,.35,.11);
 if(t.hp)hurt(t,65,0,toward(hero,t),3.5);
 hero.qi=min(100,hero.qi+6);announce('停云　·　末音回气 +6',.92)
}
function cast(h){paths.heavy(h);
 const t=target&&dist(h,target)<=9?target:null;
 if(gear>=13)old.cast(api.id,route,h,t);
 else if(gear>=3)signature(h,t);
 else if(gear===0){
  shots.push({p:h.p.clone(),origin:h.p.clone(),d:h.d.clone(),t:0,back:false,mark:new Set(),touched:new Set(),tail:[]});
  sound(328,1300,.27,.26,true)
 }else if(gear===1)lightLamps(h,t);
 else if(rhythm)thunder(h,t)
}
function artStep(dt){
 for(let i=arts.length-1;i>=0;i--)if((arts[i].t+=dt)>=arts[i].life)arts.splice(i,1);
 if(state!=='running')return;
 old.tick(dt);paths.tick(dt);sect.tick(dt);
 if(gear===0)tides(dt);
 if(gear===1||gear===5)fireStep();
 if(pending.length)relicStep();
 if(gear===2){
  if(rhythm&&!rhythm.landed&&hero.a!=='heavy')rhythm=null;
  if(rhythm&&beatAge()>.800001)rhythm=null;
  if(inBeat()&&!rhythm.cue){rhythm.cue=true;sound(990,985,.144,.12)}
  if(stored&&(elapsed>stored.end||(mode!==3||training)&&(!stored.t?.hp||target!==stored.t)))stored=null
 }
}
function tides(dt){
 for(let j=shots.length-1;j>=0;j--){
  let s=shots[j],prev=s.p.clone();s.t+=dt;
  let chase=s.back&&route===1&&s.first?.hp&&!s.mark.has(s.first);
  let stop=chase?s.first.p:s.home||hero.p,gap=s.p.distanceTo(stop);
  if(s.back)s.d.copy(stop).sub(s.p).normalize();
  s.p.addScaledVector(s.d,s.back?min(gap,dt*16):dt*18);
  s.tail.push(s.p.clone());if(s.tail.length>19)s.tail.shift();
  for(let e of foes)if(e.hp&&!s.mark.has(e)&&(!s.back||route!==1||s.first===e)&&byPath(e.p,prev,s.p,1.05+e.r)){
   if(!s.back&&!s.first)s.first=e;
   if(!s.touched.size)brandHit(e,0,hero);
   hurt(e,s.back?(route===2?95:140):84,s.touched.has(e)?0:18,s.d,s.back?6.4:2.8,s.back);
   e.slow=2;s.mark.add(e);s.touched.add(e);connect(s.touched.size);
   if(s.back)art('tide',e.p,e.p,.38)
  }
  if(s.back&&!chase&&gap<=.14||s.t>3.2)shots.splice(j,1);
  else if(!s.back&&(s.t>=.58||s.p.length()>12.6)){
   s.back=true;s.mark.clear();ring(s.p,1.23,blue);art('tide',s.p,s.p,.45);
   if(route===2)shots.push({...s,p:s.p.clone(),d:s.d.clone(),home:s.origin,tail:[]})
  }
 }
}

let attackSlots=0;
function enemy(e,dt){
 const boss=e.kind==='boss',arm=e.kind==='elite',rage=boss&&e.hp<=e.max*.5,l=dist(e,hero);
 e.move=0;e.t+=dt;
 if(!e.hp)return;
 if(mode===3){
  if(e.spar&&e.a==='warn'&&e.t>=e.dur)act(e,'strike',.46);
  if(e.spar&&e.a==='strike'){
   if(!e.hit&&e.t>=.102){
    e.hit=true;cut(e,e.range,e.half,black);
    if(inside(e,hero,e.range,e.half))lose(e,0)
   }
   if(e.a==='strike'&&e.t>=e.dur){act(e,'idle');e.spar=false}
  }
  trainActor(e,dt);return
 }
 e.cd=max(0,e.cd-dt);e.slow=max(0,e.slow-dt);
 if(e.broken>0){
  e.broken=max(0,e.broken-dt);if(!e.broken){e.sta=e.original;act(e,'idle')}return
 }
 if(e.a==='warn'&&e.t>=e.dur)act(e,'strike',e.what==='rush'?.43:.55);
 if(e.a==='strike'){
  if(e.what==='rush'&&e.t<=.265){
   e.p.addScaledVector(e.d,dt*e.run/.265);clampPos(e);
   if(beat%3===0)effect('echo',e.p,.25,{d:e.d.clone()});
   if(!e.hit&&dist(e,hero)<1.42){e.hit=true;lose(e,214)}
  }
  if(e.what!=='rush'&&!e.hit&&e.t>=.102){
   e.hit=true;cut(e,e.range,e.half,boss?'#8a392c':black);
   if(e.what==='quake'){ring(e.p,e.range,red);effect('wave',e.p,.54,{r:e.range})}
   if(inside(e,hero,e.range,e.half))lose(e,boss?e.what==='quake'?228:179:arm?126:84);
   sound(820,160,.17,.22,true)
  }
  if(e.t>=e.dur){e.cd=boss?(rage?.28:.64):1.05+.09*(e.id%5);act(e,'idle')}
 }
 if(e.a==='hurt'&&e.t>=e.dur)act(e,'idle');
 if(e.a!=='idle')return;
 const available=attackSlots>0&&!sect.hidden;
 const rank=toward(e,hero);e.d.copy(rank);
 // Six outliers in the free battle circle the flank. They are live from
 // tick one. Close the distance or fight at range to break the formation.
 if(mode===1&&!voyage&&e.id%3===2&&elapsed<3.6+.13*(e.id%5)&&l>7.3&&!e.pattern){
  const turn=e.id%2?.74:-.74;
  e.p.x+=dt*(turn*rank.z+.24*rank.x);e.p.z+=dt*(.24*rank.z-turn*rank.x);e.move=.37;return
 }
 if(!boss&&elapsed<(mode===0?2.05:1.8)&&e.id>=2&&e.id%3!==0&&l>2.75){
  let side=V(rank.z, -rank.x).multiplyScalar(e.id%2?1:-1);
  e.p.addScaledVector(side.addScaledVector(rank,.62).normalize(),dt*2.93);e.move=1;return
 }
 let what=boss?(l>5.2&&l<9.5?'rush':(rage?['sweep','quake','rush','sweep']:['sweep','sweep','quake','rush'])[e.pattern%4]):'sweep';
 let range=what==='quake'?4.26:what==='rush'?9:boss?3.87:arm?3.12:2.44;
 if(available&&!e.cd&&elapsed>=issued&&l<range-.22){
  e.range=range;e.half=what==='quake'?PI:boss?1.35:.94;e.what=what;e.run=min(8.65,l+1.52);
  attackSlots--;e.pattern++;issued=elapsed+(mode===0?.3:.225);act(e,'warn',boss?(what==='sweep'?.64:what==='quake'?.97:.79)*(rage?.85:1):arm?.79:.61);
  if(boss)sound(116,188,.33,.13);
  return
 }
   let aim=rank.clone();
 if(!boss&&l<5.1){
  let side=(e.id%2?1:-1),slip=available&&!e.cd?.12:.68;
  aim.x+=rank.z*side*slip;aim.z-=rank.x*side*slip;
  if(l<(available?1.71:2.68))aim.addScaledVector(rank,-1.25)
 }else if(l<2.45)return;
 e.move=e.slow?(boss?.9:.7):1;
 e.p.addScaledVector(aim.normalize(),(boss?3.65:arm?2.2:2.61+(e.id%4)*.21)*dt*e.move)
}
function solve(){
 for(let i=0;i<all.length;i++){
  const a=all[i];if(!a.hp||a.a==='dash')continue;
  for(let j=i+1;j<all.length;j++){
   const b=all[j];if(!b.hp)continue;
   const sq=a.p.distanceToSquared(b.p),space=a.r+b.r+(a===hero?.46:.30);
   if(sq<space*space){let l=Math.sqrt(sq);
    let n=l<.001?rad(i+j):toward(a,b),q=a===hero?.21:.5;
    a.p.addScaledVector(n,(l-space)*q);b.p.addScaledVector(n,(space-l)*(1-q))
   }
  }
  clampPos(a)
 }
}
function step(dt){
 if(state==='paused'||state==='end')return;
 clock+=dt;
 shake*=exp(-19*dt);pulse*=exp(-16*dt);
 if(state==='ready')return;
 hold=max(0,hold-dt);
 for(let a of all){a.prev.copy(a.p);a.px=a.pz=0;a.priorCycle=a.cycle;}
 if(slow>0){slow-=dt;dt*=.32}
 for(let i=fx.length-1;i>=0;i--)if((fx[i].t+=dt)>=fx[i].life)fx.splice(i,1);
 if(state==='running'){
  elapsed+=dt;beat++;
  if(elapsed-lastHit>1.8)combo=0;
  player(dt);
  artStep(dt);
  if(mode===3)exerciseStep(dt);
  attackSlots=mode===1?3:mode===2?1:2;
  for(let e of foes)if(e.a==='warn'||e.a==='strike')attackSlots--;
  for(let e of foes)if(state==='running'){
   const px=e.p.x,pz=e.p.z;
   enemy(e,dt);
   if(e.move>0){
    e.px=e.p.x-px;e.pz=e.p.z-pz
   }
  }
  if(voyage&&state==='running')tasks.tick(dt)
 }else{
  artStep(dt);ending+=dt;
  for(let a of all)if(!a.hp||a===hero)a.t+=dt;
  if(ending>.73){summary();return}
 }
 for(let a of all){
  a.p.addScaledVector(a.kick,dt);a.kick.multiplyScalar(exp(-9*dt));clampPos(a);a.flash=max(0,a.flash-dt)
 }
 solve()
 // Exclude scripted knockback, dashes and cast lunges from locomotion.
 for(const a of all)if(a.move>0&&a.hp){
  const dx=a.p.x-a.prev.x,dz=a.p.z-a.prev.z
  const len=hypot(a.px,a.pz)
  const advance=min(len,max(0,(a.px*dx+a.pz*dz)/max(.001,len)))
  a.cycle+=advance*(a===hero?TAU/cycleLength(a.move):(a.kind==='boss'?2.28:2.73)/a.size)
  if(a===hero&&a.a==='idle'&&Math.floor(a.cycle/PI)!==Math.floor(a.priorCycle/PI)){
   const left=Math.floor(a.cycle/PI)%2,wood=voyage?.n===0||voyage?.n===4
   const force=clamp(a.move,.2,1)
   sound((wood?146:112)+left*11,46,.089,force*(wood?.046:.029))
   sound((wood?1330:810)+left*121,180,.117,force*(wood?.085:.07),true)
  }
 }
}
function polygon(points,col,width=0){
 ctx.beginPath();for(let p of points)ctx.lineTo(p[0],p[1]);
 if(width){ctx.strokeStyle=col;ctx.lineWidth=max(.6,width*scale);ctx.stroke()}
 else{ctx.fillStyle=col;ctx.fill()}
}
function arc(p,d,r,h,y=0,n=37){let out=[];for(let i=0;i<=n;i++)out.push(screen(p.clone().add(rad(d-h+2*h*i/n,r)),y));return out}
function spot(x,y,r,col){
 if(r<=0)return;
 ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,r,r*.81,.4,0,TAU);ctx.fill()
}
// Draw the combat alphabet once. No font lookup, text outlining or new
// full-viewport layer on the first impact in a newly opened browser.
const symbols='0123456789−横扫震地突进';
const sheet=document.createElement('canvas');
sheet.width=64*symbols.length;sheet.height=72;
{
 const g=sheet.getContext('2d');
 g.font='bold 48px KaiTi,serif';g.textAlign='center';
 g.lineWidth=5;g.strokeStyle='#f4f1e9';g.lineJoin='round';g.fillStyle=red;
 for(let i=0;i<symbols.length;i++){
  const ch=symbols[i],x=64*i+32;
  if(ch==='−'){
   g.fillStyle='#f4f1e9';g.fillRect(x-14,32,28,9);g.fillStyle=red;g.fillRect(x-12,34,24,5)
  }else{
   g.strokeText(ch,x,51);g.fillText(ch,x,51)
  }
 }
}
function txt(s,x,y,col,z=25){
 const str=String(s),f=max(14,z*scale)/48,dx=f*(symbols.indexOf(str[0])<11?26:48);
 let left=x-(str.length-1)*dx*.5;
 for(let i=0;i<str.length;i++){
  let j=symbols.indexOf(str[i]);
  if(j>=0)ctx.drawImage(sheet,j*64,0,64,72,left-32*f,y-51*f,64*f,72*f);
  left+=dx
 }
}

function hint(e){
 let p=e.p,a=angle(e.d),r=e.range,h=e.half,t=e.a==='strike'?1:e.t/e.dur;
 if(e.what==='rush'){
  let y=rad(a+PI/2,1.42),A=p.clone().add(y),B=p.clone().sub(y),q=f=>[screen(A),screen(A.clone().addScaledVector(e.d,e.run*f)),screen(B.clone().addScaledVector(e.d,e.run*f)),screen(B),screen(A)];
  polygon(q(1),red+'21');polygon(q(t),red+'26');polygon(q(1),red,2.35)
 }else{
  let o=screen(p),pts=[o,...arc(p,a,r,h),o];
  polygon(pts,red+'18');polygon([o,...arc(p,a,r*t,h)],red+'22');polygon(pts,red+'bf',2.3);
  for(let j=-6;j<=6;j++){
   let b=a+h*j/6;
   polygon([screen(p.clone().add(rad(b,r-.19))),screen(p.clone().add(rad(b,r)))],red+'dd',2.7)
  }
 }
 let [x,y]=screen(e.p,2.6*e.size);
 if(e.kind==='boss')txt(({sweep:'横扫',quake:'震地',rush:'突进'})[e.what],x,Math.max(H*.237,y-4),red,27)
}
function ink(o){
 let t=o.t/o.life,fade=1-t,kind=o.k;
 let [x,y]=screen(o.p,kind==='ink'?.58:.99);ctx.save();ctx.globalAlpha=min(1,1.6*fade);
 if(kind==='num')txt(o.dmg,x,y-(86+60*t)*scale,red,32);

 if(kind==='echo'&&!o.player){
  let [X,Y]=screen(o.p.clone().addScaledVector(o.d,-1.6),.6);
  for(let j=0;j<7;j++){
   let a=scale*(j-3)*4;
   polygon([[X,Y+a],[x,y+a+14*scale],[x,y+a+21*scale]],'#25292137')
  }
 }
 if(kind==='ring')polygon(arc(o.p,0,o.r*(.15+Math.sqrt(t)),PI),o.col+'aa',4*fade);
 if(kind==='wave'&&!o.light){
  let rr=o.r*(.27+.8*(1-(1-t)**5));
  for(let j=0;j<4;j++){
   polygon(arc(o.p,PI*j*.5+.22*t,rr-.25*j,.78,.16+j*.08),j===0?(o.col||blue):black+'ac',9*fade)
  }
 }
 ctx.restore()
}
function draw(dt){
 const blend=clamp(acc*120,0,1),ts=state==='ready'?clock:elapsed;
 camera(dt,viewReset);viewReset=false;bamboo(hero.p,cam,dt,clock);
 for(let a of all){
  let s=a.hp?a.size:a.size*max(0,1-max(0,a.t-.29)*2.9);
  a.model.visible=s>.01;if(!a.model.visible)continue;
  a.at.lerpVectors(a.prev,a.p,blend);
  const raw=-angle(a.d);
  if(a.heading===null)a.heading=raw;
  const turn=Math.atan2(sin(raw-a.heading),cos(raw-a.heading));
  a.heading+=turn*(1-exp(-dt*(a.a==='idle'?25:49)));
  rigFrame(a,dt,blend,turn);
  a.model.userData.exhibit=demonstrating&&a!==hero;
  a.model.userData.wash.set(inkMode?1:0,a===hero?(sect.hidden?1:avatar===0?0:[0,.19,.06,.22,.11,.1,.13,.05,.12][master]||0):0,a===hero?avatar:0);
  a.model.position.copy(a.at);
  if(a===hero&&hero.cloudLift)a.model.position.y+=hero.cloudLift;
  a.model.rotation.set(0,a.heading,0,'YXZ');const response=a!==hero?reactPose(a):0;a.model.scale.setScalar(s);
  a.runWeight+=(a.move-a.runWeight)*(1-exp(-dt*(a===hero?18:21)));
  let age=max(0,a.t-(1-blend)/120);
  let action=a.a,p=a.broken>0?.63:min(1,age/a.dur);
  if(a.a==='hurt'&&!a.broken&&a!==hero){
   // Ease the recoil into a very short pose accent, never stop the simulation.
   const stretch=a.dur>.24?.115:.085;
   p=p<.15?p:.15+.85*Math.pow((p-.15)/.85,1+stretch*4);
  }
  // Show the start of anticipation on the accepted tick. Fade the visual
  // lead to zero before contact. The hit test always runs on simulation time.
  if(a===hero&&!a.hit&&action===sequence[a.chain].action){
   const wind=sequence[a.chain].contact*a.dur
   p=min(wind,(a.t+blend/120)+(1-clamp(a.t/(wind*.8),0,1))/120)/a.dur;
   p=min(p,sequence[a.chain].contact*.995)
  }
  if(a===hero&&a.accent){
   p=clamp(contactAge(a,max(age,a.accent.t))/a.dur,0,1)
  }
  a.model.userData.pose(ts+acc,a.runWeight,action,p,a===hero?sequence[a.chain]:a.reaction,response||0);
 }
 stroke.update(hero,sequence[hero.chain],blades[gear],clock,settings,low);
 tasks.pose();shadowPass(all,low);
 emitInk(fx,shots,settings,low,mode);
 paths.pose();renderer.render(scene,cam);
 ctx.clearRect(0,0,W,H);ctx.lineCap=ctx.lineJoin='round';
 drawBrush(ctx,screen,hero,foes,arts,clock,scale,settings,low,gear);
 old.draw(ctx,screen,low);paths.draw(ctx,screen,low);sect.draw(ctx,screen,low);markBrush();aspect(ctx,screen,hero,elapsed,form,low);
 if(arts.length){drawArts(ctx,screen,arts,scale,settings,low);if(settings.trail||settings.ink){
  for(const e of arts)if(e.type==='aura'){
   ctx.save();ctx.globalAlpha=min(1,.35+.006*(settings.trail+settings.ink));
   (e.ix<5?drawA:drawB)(ctx,screen,e,low);ctx.restore()
  }
 }
 drawSeals(ctx,screen,arts,clock,scale,low)}
 fracture(ctx,screen,hero,scale,settings);
 let h=hero;
 if(stored?.t?.hp)polygon(arc(stored.t.at,clock*3,.84,PI*.86),blades[2].color,4);
 if(h.a==='guard'&&h.t<=h.guardLength)polygon(arc(h.p,angle(h.d),1.15,PI,.14),'#a8792e',4.2);
 if(debug&&h.a==='ultimate')polygon(arc(h.p,0,ULT_RADIUS,PI),'#ab7c27',2);
 if(debug){
  const move=sequence[h.chain];showRange(h,move);polygon(arc(h.p,0,5.02,PI),blue+'aa',1.6);
  for(let a of all)if(a.hp)polygon(arc(a.p,0,a.r,PI),a===hero?blue:red,2)
 }
 if(h.ifr>0)polygon(arc(h.p,0,1.08,PI),blue,5);
 for(let e of foes)if(e.hp){
  if(e.a==='warn'||(e.a==='strike'&&e.t<.1&&e.what!=='rush'))hint(e);
  let [x,y,z]=screen(e.at,e.size*2.53);
  if(e.plum>elapsed){
   const u=screen(e.at,e.size*2.25);
   for(let i=0;i<5;i++)spot(u[0]+cos(i*TAU/5)*6*scale,u[1]+sin(i*TAU/5)*6*scale,4.85*scale,'#823971');
   spot(u[0],u[1],3*scale,'#ffdf9b')
  }
  if(e.kind!=='boss'&&e.hp<e.max){
   let r=scale*28*e.size;
   polygon([[x-r,y],[x+r,y]],'#e8e6dbca',6);polygon([[x-r,y],[x+r*(e.hp/e.max*2-1),y]],e.broken?'#a57943':red,4)
  }
  if(z>1||x<0||x>=W||y<0||y>H){
   let a=angle(toward(hero,e))+yaw,ux=cos(a),uy=sin(a),len=min(.46*W/abs(ux),.43*H/abs(uy));
   ctx.save();ctx.translate(W/2+ux*len,H/2+uy*len);ctx.rotate(a);ctx.scale(scale,scale);
   polygon([[11,0],[-10,-8],[-5,0],[-10,8]],'#a43228ab');ctx.restore()
  }
 }
 for(let s of shots){

  if(settings.trail)polygon(s.tail.slice(-Math.ceil(settings.trail*.19)).map(q=>screen(q,.89)),blue+'68',7);

  if(debug)polygon(arc(s.p,0,1.05,PI),blue,2)
 }
 for(let f of fx)if(f.k!=='burst'&&f.k!=='ink'&&f.k!=='arc')ink(f);
 if(hero.flash||flashOn){flashOn=hero.flash>0;$('wound').style.opacity=Math.max(.005,hero.flash/.18)}
 if(voyage)tasks.paint(ctx,W,H);
 updateHUD()
}
let flashOn=false;const label=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value};
const values={};
const fill=(id,n)=>{if(values[id]!==n){values[id]=n;$(id).style.transform='scaleX('+n+')'}};
const coarseMedia=matchMedia('(pointer:coarse)');let savedPrompt;
function spiritHUD(h){
 const counter=h.riposte>0,open=h.a==='guard'&&h.t<=h.guardLength;
 const danger=!counter&&!h.guardCD&&h.a!=='ultimate'&&h.a!=='counter'&&foes.some(guardCue);
 const full=h.energy>=100;
 $('spirit').classList.toggle('charged',full);$('ward').classList.toggle('gold',danger||counter);
 $('ward').classList.toggle('recover',!open&&!counter&&h.guardCD>0);
 label('wardText',counter?'反击':open?'架势':h.guardCD>0?h.guardCD.toFixed(1)+'s':h.frostUntil>elapsed?'霜护':'格挡');
 label('attack',counter?'反击':'连斩');
 label('spiritVal',full?'已满':h.energy+'%');fill('spiritInk',h.energy*.01);
 const note=$('windowCue');
 const display=state==='running'&&(counter||danger||open);
 if(note.hidden===display)note.hidden=!display;
 if(display){
  label('windowWord',counter?'反击　J / U':open?'格挡中':'格挡　U');
  fill('windowTime',counter?h.riposte/REPLY:open?1-h.t/h.guardLength:1);
  const [x,y]=screen(h.at,2.83);
  const left=clamp(100*x/W,13,87),top=clamp(100*y/H,mode===2?27:14,72);
  note.style.left=left+'%';note.style.top=top+'%'
 }
 $('scripture').hidden=h.a!=='ultimate'||h.t>h.dur;
 $('drill').hidden=mode!==3||demonstrating;
 label('drill',h.exercise?'停下演练 G':'练格挡 G');
 if(h.readyBell&&state==='running'&&!counter&&!rhythm&&h.a!=='guard'&&elapsed>=until){
  h.readyBell=false;announce('剑意已满　·　按 I 施展万墨归宗',1.75)
 }
}

function updateHUD(){
 branchView.show(discipline,!!voyage,state,demonstrating)
 let h=hero,b=foes[0],ready=state==='ready',n=foes.filter(e=>e.hp).length;
 updateSectHUD(h);label('hp',Math.ceil(h.hp)+' / '+h.max);fill('life',h.hp/h.max);fill('qi',h.qi/100);
 label('charges','真气 '+h.qi+'　闪避 '+h.cds.map(t=>t?'◇':'◆').join(' '));
 hudArt();spiritHUD(h);
 const liveStage=elapsed<h.displayEnd&&!ready;
 $('strokes').hidden=!liveStage;
 if(liveStage){
  const s=h.completed;
  if($('strokes').dataset.index!==String(s)){
   $('strokes').dataset.index=s;
   label('strokeName','一二三四五'[s-1]+'式 · '+sequence[s-1].name);
   for(let i=0;i<5;i++)$('ticks').children[i].classList.toggle('lit',i<s)
  }
 }
 $('aoe').classList.toggle('dim',h.qi<50);
 if(mode===2){
  fill('bossHP',b.hp/b.max);fill('stamina',b.sta/b.original);label('foeHP',b.hp+' / '+b.max);
  label('phase',b.broken?'破势 '+b.broken.toFixed(1)+' 秒':b.hp<=b.max/2?'二式 · 疾潮':'一式 · 断江')
 }
 label('count',mode===3&&(training||demonstrating)?'总伤害　'+dealt:mode>=2?'':('余敌　'+String(n).padStart(2,'0')+' / '+foes.length));
 label('combo',combo>1?combo+' 连击':'');
 $('scroll').style.opacity=demonstrating||ready||elapsed<1.42?'1':elapsed>=2?'0':((2-elapsed)/.58).toFixed(3);
 let coarse=coarseMedia.matches||innerWidth<=800;
 if(voyage){
   const s=tasks.status()
   const g=$('quest');
   if(g.disabled===s.goal)g.disabled=!s.goal;
   const desc=s.goal?(s.auto?'停止寻路':'自动前往')+tasks.next.name:'击退余敌'
   if(g.title!==desc){g.title=desc;g.setAttribute('aria-label',desc)}
   label('questProgress',s.progress+(s.goal?' · '+s.tip:''))
   label('questLeft',s.extra||'余敌 '+n)
   if(voyage.n===5&&mode===2)label('phase',b.broken?'破势':s.phase)
 }
 let prompt=ready?(coarse?'拨动左侧摇杆或点按招式开战':mode===3?'G 演练格挡　·　T 切换墨靶':noble(gear)?'WASD 移动　·　按住 J 连击　·　Y 试演':'WASD 移动开战　·　按住 J 打出五连击')+'<small>'+(coarse?'拖动画面转镜':'U 格挡　 J 反击　 I 大招　 空格闪避')+'</small>':
  h.riposte>0?'格挡成功　·　按 J 或 U 反击':elapsed<until?notice:roads.length&&lampSpeed(h.p)>1?'灯径　·　移速 +30%':debug?'蓝色示招式范围　·　红圈示敌人碰撞体':mode===3?'':elapsed<5.5?'金印亮起时按 U 格挡　·　命中蓄积剑意':'';
 if(ready&&hero.hintEnd>clock)prompt='命中和格挡蓄积剑意　·　满 100 后按 I';
 if(demonstrating){
  const s=schools[gear-3];
  prompt='<span class="auditionTitle">'+blades[gear].name+'　·　'+s.element+'　　五式 '+lengthText(s)+' 秒</span><small>'+(coarse?'点按两侧切换名剑':'按住 J 自行出招　　1 小队　2 群战　3 首领')+'</small>'
 }
 if(voyage&&ready)prompt=(tasks.next?'前往金圈　·　点上方任务牌或按 T 寻路':'按住 J 连击　·　K 专招　·　U 格挡')+'<small>'+voyage.hint+'</small>';
 if(voyage&&!ready&&!n&&tasks.next&&elapsed>until)prompt=tasks.status().edge?'留在圈内直到完成':tasks.status().auto?'正在前往'+tasks.next.name:'靠近'+tasks.next.name+'　·　按 T 寻路';
 if(savedPrompt!==prompt){savedPrompt=prompt;$('prompt').innerHTML=prompt}
}
function dialog(title,text,button){
 keys.clear();queued=null;stick.set(0,0,0);$('stick').style.transform='none';
 $('choices').hidden=true;$('end').textContent=title;$('text').innerHTML=text;$('resume').textContent=button;
 $('veil').hidden=false;$('next').hidden=state!=='end';$('retry').hidden=state==='end'
}
function summary(){
 let win=state==='won';state='end';
 if(voyage){
  const learn=master>=0&&!ranks[master]&&sect.trialWon,unlocked=!cleared[gear];
  if(win)prize()
  const reward=(unlocked?blades[gear].name+'解锁双进化':'本段已记下')+(learn?'　'+sects[master][0]+'进阶':'');
  bookUI.result(win,{kills:foes.filter(e=>!e.hp).length,combo:maxCombo,reward,out:tasks.light<=0});return
 }
 dialog(win?'渡路已开':'灯火暂熄',canvasMode[mode]+'　·　'+elapsed.toFixed(1)+' 秒　·　击败 '+foes.filter(f=>!f.hp).length+' 人<br>五式收招 '+hero.fives+' 次　·　最高 '+maxCombo+' 连击　·　单式最多命中 '+top+' 人　·　受击 '+taken+' 次<br>成功格挡 '+hero.guards+' 次　·　反击 '+hero.replies+' 次　·　大招 '+hero.supers+' 次','再战');
 if(win)prize();
 $('next').textContent='下一场 · '+['群战','首领','小队'][mode]
}
function pause(help=false){
 if(state==='end')return;
 if(state==='paused'){state=previous;$('veil').hidden=true;return}
 if(!['running','ready'].includes(state))return;
 previous=state;state='paused';
 if(voyage){
  dialog(voyage.title+'　·　暂歇',voyage.hint+
   '<br><b>门派进化</b>　按 7、8、9 选择飞白、破墨或墨骨。整轮主线只能选一次。<br><b>行走</b>　WASD 或左侧摇杆移动。点上方任务牌或按 T 寻路，接近金圈即可完成互动。青灯是可收集的旧物。'+
   '<br><b>出招</b>　按住 J 连斩，K 武装技，L 震退。金印亮起按 U 格挡，再按 J 反击。空格闪避。'+
   '<br><b>九派</b>　M 入门，N 门派技。剑意满后按 I 或 O。B 换装，Z 换侠，C 切换墨色。'+
   '<br><b>机位</b>　拖动转镜，滚轮缩放，V 切换俯视，双击回正。F 显示帧率。离开后从本段开头继续。','继续')
  return
 }
 dialog(help?'试锋手记':'暂歇','<b>进化</b>　按 7 飞白穿阵、8 破墨追斩或 9 墨骨分身，本场只能选一次。<br><b>走位</b>　WASD 或左侧摇杆移动，按住数字 1 左边的键缓行，空格向移动方向闪避。静止时闪避会后撤，最多存两次。<br><b>出招</b>　按住 J 连出五式，逐式增伤，十把名剑各有剑法，按 B 查看，Y 试演。K 耗 30 气。'+blades[gear].desc+' L 耗 50 气，震退周围敌人。<br><b>格挡</b>　出现金印时按 U、Shift 或鼠标右键。格挡成功后 0.95 秒内再按 J 或 U 反击。在游走中按 G 可反复练习。<br><b>大招</b>　命中和成功格挡积累剑意，满 100 后按 I 使出万墨归宗，起势至收招免伤。<br><b>机位</b>　X 切换全屏，Q / E 或拖动画面转镜，V 切换跟随与固定高俯角，滚轮调整远近，双击画面回正。<br><b>试招</b>　 B 选武装，C 切换墨色，Z 换侠，M 拜师与悟道，N 门派技，O 门派绝学。开场或试演按 [ 或 ] 换剑，F 查看帧率，0 游走可任选进化，T 切换墨靶，1 / 2 / 3 切换战斗，R 重开，H 显示判定，Tab 隐藏界面，P 暂停。切换模式会重开本场。','返回')
}
function start(){if(state==='ready'){state='running';audio()}}
const actionIcons=new Map();
for(const b of document.querySelectorAll('[data-action]')){
 actionIcons.set(b.dataset.action,b)
 b.addEventListener('animationend',e=>{if(e.animationName==='replyInk')b.classList.remove('pressed')})
}
function inspectControls(){
 for(const [name,selector] of [['tweak','.menu'],['dress','#tools']]){
  const box=document.querySelector(selector),button=$(name)
  function toggle(show){box.classList.toggle('shown',show);button.setAttribute('aria-expanded',String(show))}
  button.onclick=()=>toggle(!box.classList.contains('shown'))
  document.addEventListener('click',ev=>{if(box.classList.contains('shown')&&!button.contains(ev.target)&&!(name==='tweak'&&ev.target.closest('#dress')))toggle(false)})
  document.addEventListener('keydown',ev=>{
   if(ev.key==='Escape'&&box.classList.contains('shown')){
    ev.stopImmediatePropagation();ev.preventDefault();toggle(false);button.focus()
   }
  },true)
 }
}
inspectControls()
function buffer(k,life){
 // A rapid attack tap cannot replace an already pending defense.
 if(queued&&queued.end>=elapsed&&['KeyU','Space'].includes(queued.k)&&!['KeyU','Space'].includes(k))return;
 queued={k,end:elapsed+life}
}
let contextDown=false
const restore=$('restGl')
restore.oncancel=e=>e.preventDefault()
c.addEventListener('webglcontextlost',ev=>{
 ev.preventDefault();contextDown=true;keys.clear();queued=null;stick.set(0,0,0);acc=0
 if(!bookUI?.blocked&&state==='running')pause()
 if(!restore.open)restore.showModal()
})
c.addEventListener('webglcontextrestored',()=>{
 contextDown=false;last=0;viewReset=true;restore.close()
})
function key(k){
 if(contextDown||bookUI?.blocked)return;
 if(!swordBox.open&&(state==='ready'||state==='running'))actionIcons.get(k.startsWith('Shift')?'KeyU':k)?.classList.add('pressed');
 if(voyage&&!swordBox.open){
   if(['Digit0','Digit1','Digit2','Digit3','KeyG','KeyY'].includes(k))return;
   if(k==='KeyT'){
    if((state==='running'||state==='ready')&&tasks.next){start();tasks.toggle()}
    return
   }
 }
 if(k==='KeyZ'){nextRobe();return}
 if(k==='KeyC'){inkMode=!inkMode;saveSchool();sectUI();viewReset=true;return}
 if(k==='KeyM'){if(swordBox.open&&!$('hall').hidden)swordBox.close();else openSchools();return}
 if(k==='KeyN'||k==='KeyO'){if(!swordBox.open)schoolKey(k);return}
 if((k==='KeyU'||k.startsWith('Shift'))&&old.airborne())return;
 if(k==='KeyY'&&(state==='ready'||mode===3||swordBox.open)){rehearse(swordBox.open?pick:gear);return}
 if(swordBox.open){if(k==='KeyB'||k==='Escape')swordBox.close();return}
 if(k==='KeyG'){if(mode===3||state==='ready')toggleExercise();return}
 if(k==='KeyT'){switchTraining();return}
 if(k==='KeyB'){openVault();return}
 if(k==='BracketLeft'||k==='BracketRight'){cycleSword(k==='BracketLeft'?-1:1);return}
 if(k==='KeyK'&&rhythm&&state==='running'){answerBeat();return}
 if(/^Digit[789]$/.test(k)){selectDiscipline(+k[5]-6);return}
 if(k==='KeyR'){newMatch();return}
 if(k==='Digit0'){newMatch(3);return}if(/^Digit[123]$/.test(k)){newMatch(+k[5]-1);return}
 if(k==='Escape'||k==='KeyP'){pause();return}
 if(state==='paused'||state==='end')return;
 if(/^(Key[WASDJKLIU]|Space|ShiftLeft|ShiftRight|Arrow.+)$/.test(k))autoplay=false;
 if(k==='ShiftLeft'||k==='ShiftRight')k='KeyU';
 if(k==='KeyI'||k==='KeyU'){
  if(state==='ready'&&k==='KeyI'&&hero.energy<100){hero.hintEnd=clock+1.4;return}
  start();if(state==='running')buffer(k,.23);return
 }
 if(k==='Tab'){$('hud').hidden=!$('hud').hidden;return}
 if(k==='KeyH'){debug=!debug;return}
 if(k==='KeyX'){fullscreen();return}
 if(k==='KeyV'){lock=!lock;$('cam').textContent=lock?'高俯':'跟随';$('cam').classList.toggle('on',lock);return}
 if(['KeyQ','KeyE','Backquote'].includes(k)){keys.add(k);return}
 if(!/^(Key[WASDJKL]|Space|Arrow(Left|Right|Up|Down))$/.test(k))return;
 start();keys.add(k);if(['KeyJ','KeyK','KeyL','Space'].includes(k))buffer(k,k==='KeyJ'?.26:.22)
}
addEventListener('keydown',e=>{
 if(figureBook.open||bookUI?.blocked||e.altKey||e.ctrlKey||e.metaKey)return;
 if(swordBox.open){
  if(e.code==='KeyM'&&!e.repeat&&$('viewer').hidden)key('KeyM');
  if(e.code==='KeyY'&&!e.repeat&&$('viewer').hidden&&$('hall').hidden)key('KeyY');
  if(e.code==='KeyB'&&!e.repeat){if(!$('viewer').hidden)viewer.hide();else swordBox.close()}
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();cycleSword(e.code==='ArrowLeft'?-1:1)}
  return
 }
 if(e.code==='KeyF'&&!e.repeat){feel.toggleStats();return}
 if(feel.isOpen())return;
 if(['Tab','Space'].includes(e.code)||e.code.startsWith('Arrow'))e.preventDefault();
 if(!e.repeat)key(e.code)
});
addEventListener('keyup',e=>keys.delete(e.code));
function releaseKeys(){
 keys.clear();queued=null;stick.set(0,0,0);$('stick').style.transform='none'
 if(state==='running'&&!figureBook.open&&!swordBox.open&&!feel.isOpen()&&!bookUI?.blocked)pause()
}
addEventListener('blur',releaseKeys)
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)releaseKeys()})
$('cam').onclick=()=>key('KeyV');$('help').onclick=()=>pause(true);$('pause').onclick=()=>pause();$('reset').onclick=$('retry').onclick=()=>newMatch();
$('resume').onclick=()=>state==='end'?newMatch():pause();$('next').onclick=()=>newMatch((mode+1)%3);
document.querySelectorAll('[data-mode]').forEach((b,i)=>b.onclick=()=>newMatch(Number(b.dataset.mode)));
for(let b of document.querySelectorAll('[data-action]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);key(b.dataset.action)};
 b.onlostpointercapture=()=>keys.delete(b.dataset.action)
}
async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  else announce('请使用浏览器全屏功能',1.4)
 }catch{announce('请使用浏览器全屏功能',1.4)}
}
$('expand').onclick=fullscreen;
let drag;
$('drill').onclick=()=>key('KeyG');
c.oncontextmenu=e=>e.preventDefault();
c.onpointerdown=e=>{if(e.button===2){e.preventDefault();key('KeyU');return}drag=e.clientX;c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId)){targetYaw+=(drag-e.clientX)*.006;drag=e.clientX;manual=4}};
c.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.0011),.66,1.46)};c.ondblclick=()=>{zoom=1;targetYaw=TAU*Math.round(yaw/TAU)+openingAngle(mode);manual=3};
const pad=$('touch');
function drive(e){
 let r=pad.getBoundingClientRect();stick.set((e.clientX-r.left-r.width/2)/(r.width*.35),0,(e.clientY-r.top-r.height/2)/(r.height*.35)).clampLength(0,1);
 $('stick').style.transform='translate('+stick.x*70+'%,'+stick.z*70+'%)'
}
pad.onpointerdown=e=>{autoplay=false;pad.setPointerCapture(e.pointerId);start();drive(e)};
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))drive(e)};
pad.onlostpointercapture=()=>{stick.set(0,0,0);$('stick').style.transform='none'};
let last=0,acc=0;
$('feelBtn').addEventListener('click',()=>{keys.clear();stick.set(0,0,0);$('stick').style.transform='none';queued=null;acc=0});
// One-time setup, before input. No audio is played here.
audio(false);ctx.drawImage(sheet,0,0);
warmCast('fire');warmCast('rain');warmCast('boss');warmCast('elite');
reset();
emitInk([{k:'arc',p:V(),life:1,t:.13,r:1,ang:0,flip:1,col:black,half:1},{k:'burst',p:V(),life:1,t:.12,w:1,n:1}],[],{ink:70,trail:70},false,0);
stroke.prime();renderer.compile(scene,cam);
draw(0);stroke.clear();
if(true/*START_BOOK*/){bookUI=makeJourney(resets)}else{$('folio').hidden=true}

renderer.setAnimationLoop(ms=>{
 let msGap=last?ms-last:0,dt=min(.08,msGap/1e3);last=ms;
 if(contextDown||document.hidden||bookUI?.blocked)return;
 if(state==='paused'||state==='end'||feel.isOpen()||swordBox.open||figureBook.open){
  if(viewReset)draw(0);
  return
 }
 pace(msGap);
 if(keys.has('KeyQ')||keys.has('KeyE')){targetYaw+=dt*1.86*(Number(keys.has('KeyE'))-Number(keys.has('KeyQ')));manual=4}
 acc+=dt;while(acc>=1/120){step(1/120);acc-=1/120}
 draw(dt)
});
// QAHOOK
