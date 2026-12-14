// Original school dossier from the Wumingdu design project. The arena adaptations below describe what plays in this build.
export const sects=[
['少林','玄','护渡','赭金短褐，宽肩僧衣，腕上一圈乌木珠。起势低稳，地面浮现金色方印。','山门不移','最大气血 +20%。完美格挡回 12 气，内置间隔 2 秒。','镇潮钟','立一座持续 4 秒的钟影。落钟 110%，圈内友方减伤 30%。',12,'众生渡','钟声造成 280% 范围伤害。场内渡客和自己各获 240 点护盾，持续 6 秒。','守在渡客经过的交汇处，等第一波冲来再落钟。','队伍分散时很难一并照顾。','钟影消失时，仍留在圈内的每位渡客使你恢复 40 点气血，上限 120。'],
['武当','玄','借势','月白长衫外罩墨青道袍，宽袖慢于转身半拍。墨圆分阴阳两半。','虚实相生','完美格挡窗口由 0.15 秒延长至 0.22 秒。成功后 2 秒内下次重招削势 +12。','镜湖','先扫出 85% 的半圆。随后 0.7 秒内接住第一道可格挡攻击，回敬 170%。',9,'两仪归流','展开旋转双环，近环和远环各 190%。施放中可移动环心一次。','留意敌人动作，让回敬和重招赶在同一次攻势里。','没有人出招时，镜湖只有第一段。','回敬成功后，脚下留下 2 秒的静区，区内渡客免疫一次击退。'],
['丐帮','风','走阵','拼色短打，斜挎酒葫芦，赤脚绑腿。掠过人群时衣摆像一面破旗。','过百家','移速 +10%。4 秒内命中 3 个不同目标回 18 气，间隔 5 秒。','过街风','沿移动方向卷行 5 米，造成 145%，带走沿路小敌人，到终点散开。',8,'千门宴','向最近 5 个目标依次跃过，每次 95%。只剩一人时最多回访两次。','把分散的敌人带离渡客，再让他们挤进同一处。','首领无法被带走，空旷单挑回气慢。','过街风经过友方时为其加速 25%，持续 3 秒。'],
['峨眉','寒','留生','素青披帛，窄袖外覆半透明长纱。衣角如水面涟漪，足下开出白梅。','雪留春','治疗与护盾量 +20%。每场首次让濒危渡客保留 1 点气血，随后有 2 秒庇护。','照雪台','在指定处绽开寒梅，造成 115%。给范围内气血比例最低的友方或自己恢复 100 点。',10,'一夜花开','三次花潮各造成 100%，每次为范围内友方恢复 70 点气血。','预判渡客即将停下的位置，提前将花开在路上。','落点选错会同时丢失伤害和救援机会。','治疗溢出部分转为 5 秒护盾，单人最多 120 点。'],
['逍遥','风','布景','松石色外袍，一长一短的水袖，腰后悬卷。步过之处落下空白画框。','闲云','门派技冷却缩短 15%。脱离敌人 4 米以上时，轻招回气提高 25%。','移花局','在指定处留画框 4 秒，落框 100%。再按一次与画框交换位置，原位迸发 90%。',10,'山河入袖','画出两道折叠的长廊，各造成 185%，沿廊小敌人被移至远端。','把出口先放在安全处，等敌群靠拢后从画里脱身。','临时改道容易浪费预留的落点。','移花之后画框保留 2 秒，首个经过的渡客获得 100 点护盾。'],
['天山','寒','藏踪','灰白连帽短斗篷，深色束带，步法轻而紧。隐去时只剩地上的雪印。','踏雪无迹','完美闪避后隐去 1.5 秒，下一招直接伤害 +35%，出招即显形，间隔 4 秒。','雪过关','穿过一道雪幕，路径造成 130%。若施放前已隐去，终点再开一朵 85% 雪花。',8,'无人峰','以当前锁定者为中心落下四道雪影，各 100%。目标转阶段时余招落在原地。','先躲过一招，再决定把增伤留给武装重招还是雪过关。','隐身会让失去目标的敌人改追渡客。','隐去时原地留下一道人影，吸引附近小敌人 1.5 秒。'],
['大理','雷','点名','绛紫圆领袍，玉扣束腰，背后垂六条短绶。锁定目标时绶带逐一亮起。','不二门','锁定同一目标满 2 秒后，对其直接伤害 +15%。换目标重新计时。','落星指','指定目标受到 155%，并显出 4 秒星记。下次对它的重招额外削势 10 点。',9,'天南列宿','六颗星顺序落下，各 65%。期间若目标消失，余星按距离分给其他敌人。','让视线越过前排，持续盯住正在改写名册的目标。','频繁换目标会反复失去增益。','带星记者倒下，星记跳给最近敌人，保留原锁定计时。'],
['星宿','蚀','移灾','荧绿内衬藏在紫黑长衣中，腰佩小铜铃。施法时只有袖口的萤点发亮。','同病','对带有任意武装印的目标，轻招直接伤害 +18%。','寄萤','以一人为中心点亮至多 3 人，初击各 95%。4 秒内，对其中一人的直接伤害向其他人传递 20%。',11,'百草夜行','铺开 5 秒萤海，每秒 70%。被寄萤者在萤海中离场时，留下 1 次 50% 的余光。','先圈出彼此接近的目标，再集中照顾其中一个。','单独出现的首领没有传递对象。','只连到一人时，寄萤改为每秒额外削势 3 点，持续 4 秒。'],
['明教','炎','燃心','绯色披风只搭一肩，胸前一枚黯金日轮。气血降低时披风边缘亮如炭火。','余烬','气血低于 50% 时直接伤害 +22%。低于 25% 时受治疗量 +25%。','照夜火','向前铺出火幕，初击 155%。可再按一次消耗当前气血的 10%，追加 100% 火浪。',8,'长昼','日轮爆开造成 335%。若施放时气血低于一半，额外获得 220 点护盾，持续 5 秒。','选择何时压低气血，给下一次无法避开的攻势留下退路。','主动消耗气血很容易让一次失误变成败局。','追加火浪命中时，下一次完美闪避回 80 点气血，有效 4 秒。']
];

export const vows=[
['渡人无籍','少林主张船上不查身份。临时接纳一名无籍渡客，让他平安过桥。'],
['一字两证','武当认为每个名字都要两人互证。守住两处证词，听完彼此矛盾的供述。'],
['先还小名','丐帮要把无人登记的街巷小名写进正册。追上穿过市集的三名报信人。'],
['留人留忆','峨眉要保住被除名者最后的记忆。将三朵记忆之花送回原主，途中花瓣会逐渐褪色。'],
['去留由己','逍遥认定人有权主动隐去姓名。护送一位不愿归名的旧友避开两次查验。'],
['封存旧姓','天山要藏起被追索者的真名。潜入雪庭，敲响警钟前带走拓本。'],
['一人一名','大理要查清同名者的身世。擂台上让两名证人都活到最后一响。'],
['以伪存真','星宿主张用假名替真身承担诅咒。把三枚咒印转给纸人，不能落在渡客身上。'],
['烧掉渡籍','明教认为人人都应离开名册。守住三盏火，直到旧副本化为灰烬。']
];

// The second line of each trial is a single-player interpretation of the old escort scene.
export const trials=[
 ['气血上限 1200，格挡成功回 12 气，间隔 2 秒。','钟落造成 110 伤害。留在钟影中减伤 30%，持续 4 秒。','钟鸣造成 280 范围伤害，获得 240 护盾，持续 6 秒。','钟影散去时仍在圈内，回复 120 气血。','在钟影里命中一次'],
 ['格挡窗口延长 0.07 秒。格挡后 2 秒内，重招额外削势 12。','半圆扫出 85 伤害，随后 0.7 秒内接下第一击并回敬 170。','近远双环各 190 伤害。移动可带动第二环。','镜湖回敬后留下 2 秒静区，在区内免疫一次伤害。','镜湖回敬或成功格挡'],
 ['移速提高 10%。4 秒内命中三名敌人回 18 气，间隔 5 秒。','前行 5 米，沿途造成 145 伤害。卷起小敌人，在终点散开。','最多连跃五人，每次 95 伤害。一人至多承受三次。','过街风后移速再提高 25%，持续 3 秒。','命中三人或命中首领三次'],
 ['本门治疗与护盾增强 20%。每场一次，致命伤保留 1 气血并庇护 2 秒。','梅开造成 115 范围伤害，站在梅台内回复 120 气血。','三次花潮各 100 伤害，每次在圈内回复 84 气血。','本门溢出治疗转为 5 秒护盾，最多 120。','在梅台里命中一次'],
 ['本门招式冷却缩短 15%。距敌 4 米外，连斩命中额外回 3 气。','落框 100 伤害。4 秒内再按 N 交换位置，原地迸发 90 伤害。','画出两道折廊，各 185 伤害，将小敌人送到远端。','移花后旧画框保留 2 秒，折返穿框获得 100 护盾。','布下画框后再次按 N 换位'],
 ['完美闪避后隐去 1.5 秒，下一击增伤 35%，间隔 4 秒。','穿过雪幕，沿途 130 伤害。隐去时发动，落点再开 85 伤害的雪花。','锁定者身边落下四道雪影，各 100 伤害。','隐去时留下 1.5 秒人影，吸引附近小敌人。','完美闪避或雪过关命中'],
 ['持续锁定两秒，对该目标增伤 15%。','落星造成 155 伤害，星记持续 4 秒，下次重招额外削势 10。','六星依次落下，每颗 65 伤害，目标倒下时另择近敌。','带星记者倒下，星记转移给最近敌人，保留锁定进度。','持续锁定两秒后命中'],
 ['连斩命中带武装印的目标，伤害提高 18%。','点亮至多三人，各 95 伤害。4 秒内向另外的寄萤者传递 20% 伤害。','萤海持续 5 秒，每秒 70 伤害。寄萤者在圈内倒下时爆发 50 余光伤害。','仅点亮一人时，4 秒内每秒额外削势 3。','以寄萤命中一次'],
 ['气血不足一半时伤害提高 22%。低于四分之一时本门治疗提高 25%。','火幕 155 伤害。3 秒内再按 N 消耗当前气血 10%，追加 100 伤害。','日轮爆开造成 335 范围伤害。半血以下施放获得 220 护盾，持续 5 秒。','追加火浪命中后 4 秒内完美闪避，回复 80 气血。','再按 N 使追加火浪命中']
].map(([passive,active,ultimate,evolve,goal])=>({passive,active,ultimate,evolve,goal}));

const {sin,cos,PI,min,max,abs,hypot}=Math,TAU=PI*2;
const sat=x=>max(0,min(x,1)),ease=x=>1-(1-sat(x))**3;
const colors=['#946324','#393944','#297564','#548094','#2e756d','#437b99','#564491','#566f2b','#af361c'];
const glints=['#ffe4a1','#faf7e9','#b2d9a2','#cef3fd','#9bebbc','#d5f7ff','#d6c9ff','#e8ff8c','#ffba61'];
const pitch=[174,247,331,554,370,493,661,233,196];
const eps=1e-7;
const reach=(from,to,n)=>from.clone().lerp(to,min(1,n/max(eps,from.distanceTo(to)))).clampLength(0,16.4);
const dir=(a,b)=>b.clone().sub(a).normalize();
const inCircle=(p,q,r)=>p.distanceToSquared(q)<=r*r;
const pi2=PI/2;

// This object owns its own fixed-step timers. All area and path tests run
// against current positions, including delayed casts and advancing rings.
export function createSects(api){
 let idx=-1,s,source='',lastGroup=0;
 const queue=[],visuals=[];
 function reset(){
  queue.length=visuals.length=0;source='';lastGroup=0;idx=api.idx;
  s={cd:0,again:0,shield:0,until:0,guard:0,guardCD:0,mercy:true,trial:false,
   gust:0,bell:null,shieldZone:null,rewardFrame:null,plum:null,mirror:0,
   touches:new Map(),foes:new Set(),bossHits:0,refund:0,firstLight:-1,
   fog:0,mistCD:0,decoy:null,star:null,starEnd:0,locked:null,since:0,
   chain:[],chainEnd:0,sea:null,ember:0,frame:null,recall:null};
  if(idx===0&&api.hero){api.hero.max=1200;api.hero.hp=1200}
 }
 function win(){
  if(s.trial)return;
  s.trial=true;
  if(!api.evolved&&api.mode!==3)api.announce(vows[idx][0]+'　·　试炼达成，胜利后进阶',1.15)
 }
 const now=()=>api.time;
 const hero=()=>api.hero;
 const ready=x=>x>now()+eps;
 const later=(sec,fn)=>queue.push({at:now()+sec,fn});
 const center=(p,r)=>({p:p.clone(),r});
 const within=(z,p)=>z&&inCircle(z.p,p,z.r);
 const round=(p,r)=>api.foes.filter(e=>e.hp>0&&inCircle(p,e.p,r+e.r));
 function nearest(p,r=12,except=null){
  let target=null,best=r*r;
  for(const e of api.foes)if(e.hp>0&&e!==except){
   let d=e.p.distanceToSquared(p);
   if(d<best){best=d;target=e}
  }
  return target
 }
 function select(){
  const h=hero(),t=api.target;
  return t?.hp>0&&inCircle(h.p,t.p,12)?t:nearest(h.p)
 }
 const travel=(p,d,l)=>p.clone().addScaledVector(d,l).clampLength(0,16.4);
 function tint(k,p,n,life=.42,extra={}){
  if(visuals.length>30)visuals.shift();
  visuals.push({k,p:p.clone(),n,t:now(),life,...extra})
 }
 function protect(amount,seconds){
  if(amount<=0)return;
  if(!ready(s.until))s.shield=0;
  s.shield=max(s.shield,Math.round(amount*(idx===3?1.2:1)));
  s.until=now()+seconds;tint('guard',hero().p,1.3,.41)
 }
 function heal(n){
  const h=hero();if(!h.hp)return;
  const amount=Math.round(n*(idx===3?1.2:idx===8&&h.hp<h.max*.25?1.25:1));
  const over=h.hp+amount-h.max;
  h.hp=min(h.max,h.hp+amount);
  if(idx===3&&api.evolved&&over>0){
   s.shield=min(120,over+(ready(s.until)?s.shield:0));
   s.until=now()+5;tint('guard',h.p,1.25,.44)
  }
 }
 function chip(e,n){
  if(!e?.hp||e.broken>0)return;
  e.sta=max(0,e.sta-n);
  if(!e.sta){
   e.broken=e.kind==='boss'?2:.61;e.cd=.25;api.act(e,'hurt',.35);
   api.ring(e.p,1.75,'#302a26')
  }
 }
 function mark(e){
  if(!e?.hp)return;
  if(idx===1&&ready(s.guard)){chip(e,12);s.guard=0}
  if(idx===6&&e===s.star&&ready(s.starEnd)){chip(e,10);s.star=null;s.starEnd=0}
 }
 function guard(e){
  if(idx===0&&!ready(s.guardCD)){
   hero().qi=min(100,hero().qi+12);s.guardCD=now()+2;tint('guard',hero().p,1.6)
  }else if(idx===1){
   s.guard=now()+2;win();
   if(ready(s.mirror))reflect(e)
  }
 }
 function perfect(){
  if(idx===5&&!ready(s.mistCD)){
   const h=hero();s.fog=now()+1.5;s.mistCD=now()+4;
   tint('snow',h.p,1.6,.66);if(api.evolved)s.decoy={p:h.p.clone(),end:s.fog};
   win()
  }
  if(idx===8&&ready(s.ember)){s.ember=0;heal(80);tint('sun',hero().p,1.55,.61)}
 }
 function reflect(e){
  s.mirror=0;s.guard=now()+2;
  const h=hero();
  tint('taiji',h.p,2.1,.42);
  if(e?.hp>0)hit(s.mirrorMove,e,170,h.p,6);
  h.immune=max(h.immune,.26);
  if(api.evolved)s.shieldZone={p:h.p.clone(),r:2.32,end:now()+2};
  win()
 }
 function incoming(e,dmg){
  if(idx===1&&ready(s.mirror)){reflect(e);return 0}
  if(idx===1&&s.shieldZone&&ready(s.shieldZone.end)&&within(s.shieldZone,hero().p)){
   s.shieldZone=null;tint('guard',hero().p,1.68,.41);return 0
  }
  if(idx===5&&ready(s.fog))return 0;
  if(idx===0&&s.bell&&ready(s.bell.end)&&within(s.bell,hero().p))dmg=Math.round(.7*dmg);
  if(ready(s.until)&&s.shield>0){
   const take=min(s.shield,dmg);
   s.shield-=take;dmg-=take;tint('guard',hero().p,1.32,.32)
  }
  const h=hero();
  if(idx===3&&s.mercy&&dmg>=h.hp&&h.hp>0){
   s.mercy=false;h.immune=max(h.immune,2);h.hp=1;
   tint('lotus',h.p,2.1,.88);api.announce('雪留春　·　护住最后一点气血',1.25);
   return 0
  }
  return dmg
 }
 const lightHit=()=>!source&&api.moves?.[hero().chain]?.action===hero().a;
 function beforeHit(e,dmg){
  if(idx<0||source==='echo')return dmg;
  if(idx===5&&ready(s.fog)){s.fog=0;return dmg*1.35}
  if(idx===6&&s.locked===e&&now()-s.since>=2-eps)return dmg*1.15;
  if(idx===7&&lightHit()&&api.isMarked(e))return dmg*1.18;
  if(idx===8&&hero().hp<hero().max*.5)return dmg*1.22;
  return dmg
 }
 function afterHit(e,dmg){
  if(idx<0||source==='echo'||dmg<=0)return;
  const h=hero();
  if(idx===0&&s.bell&&ready(s.bell.end)&&within(s.bell,h.p))win();
  if(idx===2){
   s.foes.add(e);if(e.kind==='boss')s.bossHits++;
   if(s.foes.size>=3||s.bossHits>=3)win();
   if(!ready(s.refund)){
    for(const [a,t] of s.touches)if(now()-t>4)s.touches.delete(a);
    s.touches.set(e,now());
    if(s.touches.size>=3){
     s.touches.clear();s.refund=now()+5;h.qi=min(100,h.qi+18);
     tint('swirl',h.p,1.22,.42)
    }
   }
  }
  if(idx===3&&s.plum&&ready(s.plum.end)&&within(s.plum,h.p))win();
  if(idx===4&&lightHit()&&s.firstLight!==h.last&&!nearest(h.p,4)){
   s.firstLight=h.last;h.qi=min(100,h.qi+3)
  }
  if(idx===6&&s.locked===e&&now()-s.since>=2-eps)win();
  if(idx===7){
   if(ready(s.chainEnd)&&s.chain.includes(e)){
    const peers=s.chain.filter(a=>a!==e&&a.hp);
    for(const peer of peers){
     const amount=Math.round(dmg*.2);
     if(amount>0){
      tint('thread',e.p,.6,.29,{to:peer.p.clone()});
      echo(peer,amount,e.p)
     }
    }
    if(!e.hp&&s.sea&&ready(s.sea.end)&&within(s.sea,e.p)){
     const at=e.p.clone();
     later(.03,()=>{tint('flies',at,1.36,.44);for(const a of round(at,1.85))echo(a,50,at)})
    }
   }
  }
 }
 function impact(kind,e,dmg,sta,p,push){
  if(!e?.hp)return;
  const last=source;
  source=kind;
  try{
   const d=dir(p,e.p);
   if(d.lengthSq()<.001)d.copy(dir(hero().p,e.p));
   api.hurt(e,dmg,sta,d,push,kind==='O'||dmg>=150,kind==='echo'?.6:kind==='O'?1.42:1.07,colors[idx])
  }finally{source=last}
 }
 function echo(e,n,p){impact('echo',e,n,0,p,.08)}
 function hit(move,e,dmg,p,push=2.8){
  if(!e?.hp)return false;
  const first=!move.hit.has(e);
  move.hit.add(e);
  if(move.kind==='N'&&first&&!move.used&&api.useMark(e))move.used=true;
  impact(move.kind,e,dmg,first?(move.kind==='N'?10:26):0,p,push);
  api.connect(move.hit.size);return true
 }
 function area(move,p,r,dmg,push){
  let n=0;
  for(const e of round(p,r))if(hit(move,e,dmg,p,push))n++;
  return n
 }
 function swipe(move,p,d,r,span,dmg){
  const obj={p,d};let n=0;
  api.effect('arc',p,.37,{r,half:span,ang:Math.atan2(d.z,d.x),flip:1,col:colors[idx],w:1.26,tilt:.47});
  for(const e of api.foes)if(e.hp&&api.inside(obj,e,r,span)&&hit(move,e,dmg,p))n++;
  return n
 }
 function streak(p,to,width=.86,life=.31){
  api.effect('streak',p,life,{dest:to.clone(),width,col:colors[idx],accent:glints[idx]})
 }
 function rush(move,h,d,dist,duration,weight,mist){
  const p=h.p.clone(),to=travel(p,d,dist);
  s.rush={move,p,to,d,weight,mist,t:now(),end:now()+duration};
  h.immune=max(h.immune,duration);h.kick.setScalar(0);
  streak(p,to,.99,duration+.21)
 }

 function active(move,h,t,d){
  const p=h.p.clone(),to=t?reach(p,t.p,7.4):travel(p,d,3);
  switch(idx){
   case 0:{
    const origin=t?reach(p,t.p,1.2):p;
    s.bell={...center(origin,3.75),end:now()+4};
    tint('bell',origin,3.75,.82);
    later(.145,()=>area(move,origin,3.75,110));break
   }
   case 1:
    s.mirror=now()+.7;s.mirrorMove=move;
    tint('taiji',p,3.74,.7);
    swipe(move,p,d,3.74,pi2,85);break;
   case 2:
    rush(move,h,d,5,.32,145,false);
    if(api.evolved)s.gust=now()+3;
    break;
   case 3:{
    const at=t?reach(p,t.p,2.3):p;
    s.plum={...center(at,3.6),end:now()+1.7};
    tint('lotus',at,3.6,1.09);
    later(.18,()=>{
     if(inCircle(h.p,at,3.6))heal(100);
     area(move,at,3.6,115,1.45)
    });break
   }
   case 4:
    s.again=now()+4;s.frame=to.clone();s.recall=move;
    tint('gate',to,1.61,.53);area(move,to,2.68,100,1.55);break;
   case 5:
    rush(move,h,d,t?min(6.8,p.distanceTo(t.p)+1.24):4.5,.23,130,ready(s.fog));
    break;
   case 6:
    s.star=t;s.starEnd=now()+4;
    tint('star',to,2.12,.59);
    later(.14,()=>{if(t?.hp){tint('thread',p,1.3,.25,{to:t.p.clone()});hit(move,t,155,p)}});
    break;
   case 7:{
    const list=round(to,4.5).sort((a,b)=>a.p.distanceToSquared(to)-b.p.distanceToSquared(to)).slice(0,3);
    tint('flies',to,2.54,.92);
    s.chain.length=0;
    for(const e of list){
     tint('thread',p,1.02,.39,{to:e.p.clone()});
     hit(move,e,95,p,1.4)
    }
    if(list.length)win();
    s.chain=list;s.chainEnd=now()+4;
    if(api.evolved&&list.length===1)for(let i=1;i<=4;i++)later(i,()=>chip(list[0],3));
    break
   }
   case 8:
    s.again=now()+3;s.recall=move;
    tint('sun',reach(p,to,2.8),2.48,.66);
    swipe(move,p,d,5.4,1.09,155);break
  }
 }
 function follow(h,t,d){
  const p=h.p.clone();
  if(idx===4){
   h.p.copy(s.frame);h.kick.setScalar(0);h.immune=max(h.immune,.26);
   s.frame=null;
   tint('gate',h.p,2.31,.39);tint('gate',p,2.31,.56);streak(p,h.p);
   area(s.recall,p,2.98,90,6);
   if(api.evolved)s.rewardFrame={...center(p,1.72),end:now()+2};
   win()
  }else if(idx===8){
   h.hp=max(1,h.hp-Math.ceil(h.hp*.1));
   tint('sun',travel(p,d,2.33),3.12,.73);
   if(swipe(s.recall,p,d,5.95,1.34,100)){win();if(api.evolved)s.ember=now()+4}
  }
  api.sound(pitch[idx]*1.69,pitch[idx],.34,.11);s.again=0;s.recall=null
 }
 function ultimate(move,h,t,d){
  const p=h.p.clone(),q=t?reach(p,t.p,7.5):travel(p,d,2.5);
  h.immune=max(h.immune,1.04);
  switch(idx){
   case 0:
    protect(240,6);tint('bell',p,6.41,1.16);
    later(.27,()=>{area(move,p,6.4,280,11);api.sound(141,37,.48,.22)});
    break;
   case 1:
    tint('taiji',p,3.82,.68);
    later(.17,()=>area(move,p,3.82,190,1.8));
    later(.44,()=>{
     const q=h.p.clone();tint('taiji',q,6.52,.68);
     later(.17,()=>area(move,q,6.52,190,6))
    });break;
   case 2:{
    const visits=new Map();
    for(let i=0;i<5;i++)later(.1+.153*i,()=>{
     const targets=round(h.p,9).filter(e=>(visits.get(e)||0)<3);
     targets.sort((a,b)=>(visits.get(a)||0)-(visits.get(b)||0)||a.p.distanceToSquared(h.p)-b.p.distanceToSquared(h.p));
     const e=targets[0];if(!e)return;
     const origin=h.p.clone();
     const dirTo=dir(h.p,e.p);h.d.copy(dirTo);
     h.p.copy(e.p).addScaledVector(dirTo,-1.49).clampLength(0,16.4);
     streak(origin,e.p,.94);tint('swirl',e.p,1.8,.43);
     visits.set(e,(visits.get(e)||0)+1);hit(move,e,95,origin,3)
    });break
   }
   case 3:{
    const at=t?reach(p,t.p,2.06):p;
    for(let i=0;i<3;i++)later(.08+i*.315,()=>{
     const r=4.72+.76*i;tint('lotus',at,r,.69);
     area(move,at,r,100,2.1);if(inCircle(h.p,at,r))heal(70)
    });break
   }
   case 4:{
    const side=d.clone().set(-d.z,0,d.x);
    for(let i=0;i<2;i++)later(.13+i*.3,()=>{
     const a=p.clone().addScaledVector(side,i?1.95:-1.95).addScaledVector(d,-.72);
     const b=travel(p,d,8.35).addScaledVector(side,i?-1.8:1.8).clampLength(0,16.4);
     streak(a,b,2.11,.51);tint('gate',b,2.38,.69);
     tint('gate',a.clone().lerp(b,.51),1.19,.58);
     tint('thread',a,1.89,.53,{to:b});
     for(const e of api.foes)if(e.hp&&api.byPath(e.p,a,b,2.18+e.r)){
      hit(move,e,185,a,1.34);
      if(e.hp&&e.kind==='mob')e.p.lerp(b,i?.95:.55)
     }
    });break
   }
   case 5:{
    const at=q.clone();
    for(let i=0;i<4;i++)later(.11+.194*i,()=>{
     if(t?.hp)at.copy(t.p);
     const side=i*pi2+PI*.21;
     const from=at.clone();from.x+=cos(side)*2.28;from.z+=sin(side)*2.28;
     streak(from,at,.78);tint('snow',at,2.42,.43);
     area(move,at,2.42,100,1.6)
    });
    break
   }
   case 6:{
    let focus=t;
    for(let i=0;i<6;i++)later(.12+.115*i,()=>{
     if(!focus?.hp)focus=nearest(h.p);
     const at=focus?.p||q;
     tint('star',at,1.64,.46,{offset:i});
     if(focus)hit(move,focus,65,p,1.56)
    });break
   }
   case 7:
    s.sea={...center(q,5.45),end:now()+5};
    for(let i=0;i<5;i++)later(.24+i,()=>{tint('flies',q,5.45,.79);area(move,q,5.45,70,.54)});
    break;
   case 8:
    if(h.hp<h.max/2)protect(220,5);
    tint('sun',p,6.8,1.05);
    later(.31,()=>{area(move,p,6.8,335,10);api.sound(122,47,.45,.19)});
    break
  }
 }
 function cast(big=false){
  const h=hero();
  if(!h?.hp||idx<0||idx>=sects.length)return false;
  if(h.a==='ultimate'||h.a==='hurt'||h.a==='dead'||h.a==='dash')return false;
  const t=select(),m=api.moveDirection();
  const d=m.lengthSq()>.01?m.clone().normalize():t?dir(h.p,t.p):h.d.clone();
  if(!d.lengthSq())d.set(0,0,-1);
  if(!big&&ready(s.again)){follow(h,t,d);return true}
  if(big&&h.energy<100){api.announce('剑意满 100 可用门派绝学',.83);return false}
  if(!big&&ready(s.cd)){api.announce(sects[idx][6]+'　'+(s.cd-now()).toFixed(1)+' 秒',.61);return false}
  if(idx===6&&!big&&!t){api.announce('落星指需要目标',.61);return false}
  if(big){h.energy=0;h.supers++;h.readyBell=false}
  else s.cd=now()+sects[idx][8]*(idx===4?.85:1);
  // Spell casts overlay a live chain, preserving manual movement, guards and strikes.
  if(h.a==='idle'){
   h.d.copy(d);h.big=false;
   api.act(h,big?'spin':'heavy',big?.85:.42);h.hit=true;h.swung=true
  }
  api.announce(sects[idx][0]+' · '+sects[idx][big?9:6],.89);
  api.sound(pitch[idx],pitch[idx]*(big?2.52:1.54),big?.52:.32,big?.19:.125);
  api.sound(big?840:453,big?216:127,.36,.23,true);
  const move={kind:big?'O':'N',hit:new Set(),used:false};
  if(big)ultimate(move,h,t,d);else active(move,h,t,d);
  return true
 }
 function tick(dt){
  const h=hero(),time=now();
  if(idx<0||!h?.hp)return;
  for(let i=0;i<queue.length;){
   const task=queue[i];
   if(task.at>time+eps){i++;continue}
   queue.splice(i,1);task.fn()
  }
  for(let i=visuals.length-1;i>=0;i--)if(time>=visuals[i].t+visuals[i].life)visuals.splice(i,1);
  if(s.rush){
   const a=s.rush,u=sat((time-a.t)/(a.end-a.t));
   const prev=h.p.clone();h.p.lerpVectors(a.p,a.to,1-(1-u)**2);
   for(const e of api.foes)if(e.hp&&!a.move.hit.has(e)&&api.byPath(e.p,prev,h.p,1.21+e.r)){
    hit(a.move,e,a.weight,a.p,1.6);
    if(idx===5)win()
   }
   for(const e of a.move.hit)if(idx===2&&e.hp&&e.kind==='mob'){
    e.p.copy(h.p).addScaledVector(a.d,1.27);
    if(u>=1-eps){
     const phi=e.id*2.39996;e.kick.set(cos(phi)*12,0,sin(phi)*12)
    }
   }
   if(u>=1-eps){
    s.rush=null;tint(idx===2?'swirl':'snow',h.p,2.68,.58);
    if(a.mist&&idx===5){area(a.move,h.p,2.68,85,4);s.fog=0}
   }
  }
  if(s.bell&&!ready(s.bell.end)){
   if(api.evolved&&within(s.bell,h.p))heal(120);
   s.bell=null
  }
  if(s.rewardFrame&&ready(s.rewardFrame.end)&&within(s.rewardFrame,h.p)){
   protect(100,4);s.rewardFrame=null
  }
  if(s.decoy&&ready(s.decoy.end)){
   for(const e of api.foes)if(e.kind==='mob'&&e.hp&&inCircle(e.p,s.decoy.p,5.1)){
    e.cd=max(e.cd,.19);e.p.lerp(s.decoy.p,1-Math.exp(-dt*1.43))
   }
  }
  if(idx===6){
   const t=select();
   if(s.star&&!s.star.hp&&ready(s.starEnd)&&api.evolved){
    s.star=nearest(s.star.p,12,s.star);
    if(s.star)s.locked=s.star
   }
   if(s.locked!==t){s.locked=t;s.since=time}
  }
 }

 function draw(c,screen,low=false){
  if(idx<0||!hero()||!s)return;
  const h=hero(),time=now();
  const {p}=h;
  const ink='#1e2526',paper='#fffef4',tone=colors[idx],lit=glints[idx];
  const at=screen(p),unit=max(.001,hypot(screen({x:p.x+1,y:0,z:p.z})[0]-at[0],screen({x:p.x,y:0,z:p.z+1})[0]-at[0]));
  const flat=max(.28,min(.9,hypot(screen({x:p.x+1,y:0,z:p.z})[1]-at[1],screen({x:p.x,y:0,z:p.z+1})[1]-at[1])/unit));
  const style=(col,alpha,w=1)=>{
   c.globalAlpha=sat(alpha);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=w
  };
  function oval(x,y,w,r,col,alpha,theta=0){
   if(w<=0||r<=0)return;
   style(col,alpha);c.beginPath();c.ellipse(x,y,w,r,theta,0,TAU);c.fill()
  }
  function arc(x,y,w,r,phi,spread,pen,col,alpha){
   if(w<=0||r<=0)return;
   style(col,alpha,pen);c.beginPath();c.ellipse(x,y,w,r,0,phi,phi+spread);c.stroke()
  }
  function line(x,y,k,l,x1,y1,w,col,alpha){
   style(col,alpha,w);c.beginPath();c.moveTo(x,y);
   c.quadraticCurveTo(k,l,x1,y1);c.stroke()
  }
  function nib(x,y,k,l,x1,y1,w,col,alpha){
   const d=w/(hypot(x1-x,y1-y)||1),dx=(y-y1)*d,dy=(x1-x)*d;
   style(col,alpha);c.beginPath();c.moveTo(x,y);
   c.quadraticCurveTo(k+dx,l+dy,x1,y1);c.quadraticCurveTo(k-dx,l-dy,x,y);c.fill()
  }
  const actor=(world,lift=0)=>{
   const o=screen(world,lift);
   if(!Number.isFinite(o[0]+o[1]))return;
   c.translate(o[0],o[1]);c.scale(unit/100,unit/100)
  };
  function bristles(x,y,r,f,start,length,w,col,a){
   const z=low?5:11;
   for(let i=0;i<z;i++){
    const phi=start+length*i/z,t=phi+length*(1.09+.23*cos(i*23))/z,mid=(phi+t)*.5;
    const edge=r+w*.31*sin(7*phi+1),bend=(edge+w*.62*cos(i*3.91))/cos((t-phi)/2);
    const x0=x+edge*cos(phi),y0=y+edge*sin(phi)*f;
    nib(x0,y0,x+bend*cos(mid),y+f*bend*sin(mid),x+edge*cos(t),y+edge*sin(t)*f,w*(.75+.33*sin(i*19)),col,a*.83);
    if(!low){
     const r2=edge+w*(.63+.75*sin(8*i));
     line(x+r2*cos(phi),y+r2*sin(phi)*f,x+(bend+w*.23)*cos(mid),y+f*(bend+w*.23)*sin(mid),
      x+r2*cos(t),y+r2*sin(t)*f,1.6,col,a*.68)
    }
   }
  }
  function seal(n,alpha,speed=1){
   const ph=time*speed;
   oval(0,0,n,n*flat,tone,.075*alpha);
   for(let j=0;j<4;j++){
    const theta=ph+j*pi2;
    arc(0,0,n,n*flat,theta,1.32,2.41,tone,.78*alpha);
    arc(0,0,n-4,(n-4)*flat,theta+.08,1.22,1.46,lit,.76*alpha);
    oval(cos(theta)*n,sin(theta)*n*flat,2.72,3.52,lit,.79*alpha)
   }
  }
  function emblem(k,n,u,a,offset=0){
   const turn=u*TAU,sz=ease(u*3.5),radius=n*sz;
   if(k==='guard'){
    seal(radius,a,2);arc(0,-82,radius*.73,97,turn,PI,2.2,lit,a);return
   }
   if(k==='bell'){
    seal(radius,a*.91);
    c.save();c.scale(.6+.36*sz,.45+.54*sz);c.translate(0,-(1-sz)*127);
    for(const sign of [-1,1]){
     const x=sign*n*.33;
     nib(0,-154,x*.91,-158,x,-82,12,tone,a);
     nib(x,-96,x,-26,x*1.31,-18,16,lit,a);
     nib(x*.94,-106,x*.98,-27,x*1.31,-18,8,tone,a);
     nib(x*.38,-141,x*.53,-135,x*.61,-82,5,tone,a*.74);
     line(x*1.3,-18,x*.68,-29,0,-46,3,tone,a)
    }
    bristles(0,-19,n*.427,57/n,0,TAU,14,tone,a);
    arc(0,-19,n*.427,23,0,TAU,4,tone,a*.71);
    arc(0,-83,n*.333,15,-PI*.02,1.05*PI,3.9,tone,a*.93);
    arc(0,-91,n*.329,15,-PI*.02,1.05*PI,4.9,lit,a*.93);
    arc(0,-19,n*.427,26,0,TAU,1.9,lit,a);
    arc(0,-150,16,17,PI,PI,4,tone,a);
    c.restore();return
   }
   if(k==='taiji'){
    seal(radius,a*.79);
    c.save();c.scale(1,flat);c.rotate(turn*.74);
    for(let j=0;j<2;j++){
     c.rotate(PI);
     const col=j?paper:ink;
     arc(0,0,radius*.86,radius*.86,0,PI,max(2,n*.045),col,a*.82);
     bristles(0,0,radius*.86,1,0,PI,n*.086,col,a);
     arc(radius*.43,0,radius*.43,radius*.43,PI,PI,5,col,a);
     oval(radius*.42,0,n*.049,n*.049,col,a)
    }
    c.restore();return
   }
   if(k==='swirl'){
    const d=low?5:9;
    for(let j=0;j<d;j++){
     const ph=turn+j*TAU/d,r=radius*(.71+.21*sin(j*1.13));
     const y=-j*11*u+sin(ph)*r*flat;
     nib(cos(ph)*r,y,cos(ph+.49)*r*1.31,y-22,cos(ph+.84)*r,y-47,6,j%2?lit:tone,a)
    }
    bristles(0,-40*u,radius,flat,turn,PI*1.55,14,tone,a);
    arc(0,-40*u,radius,radius*flat,turn,PI*1.55,3,tone,a);return
   }
   if(k==='lotus'){
    const d=low?6:10;
    c.save();c.scale(1,flat);
    for(let i=0;i<d;i++){
     const phi=i*TAU/d+turn*.05;
     c.save();c.rotate(phi);
     const r=radius*(i%2?.78:1)*(.93+.105*cos(i*8.31));
     nib(0,0,r*.47,-r*.21,r,0,r*.25,lit,a*.41);
     nib(0,0,r*.54,-r*.39,r,0,6.4,tone,a*.83);
     nib(0,0,r*.31,-r*.07,r*.59,-r*.073,9,paper,a*.98);
     line(1,0,r*.52,-r*.44,r,0,2.5,tone,a*.73);
     line(1,0,r*.58,r*.03,r,0,2.3,paper,a);
     c.restore()
    }
    c.restore();
    for(let i=0;i<d;i++){
     const v=i*2.41;oval(cos(v+u)*radius*.5,sin(v)*radius*.46*flat-u*163,8,3,i%3?lit:tone,a,v+turn)
    }
    return
   }
   if(k==='gate'){
    const wide=n*(.45+.23*sz);
    c.save();c.transform(1,.05*sin(time*4),0,1,0,0);
    for(const sign of [-1,1]){
     const x=sign*wide;
     nib(x,7,x-2,-78,x,-185,10,tone,a);
     line(x+4,-4,x+3,-78,x+4,-178,1.9,lit,a);
     arc(x,-173,12,11,-pi2,PI*1.5,3,lit,a)
    }
    nib(-wide-14,-169,0,-172,wide+12,-169,7,tone,a);
    nib(-wide-9,-8,-7,-7,wide+4,-8,5,lit,a);
    c.restore();return
   }
   if(k==='snow'){
    const d=low?6:9;
    c.save();c.scale(1,.53+.39*flat);c.rotate(turn*.14);
    for(let j=0;j<d;j++){
     c.rotate(TAU/d);
     const r=radius*(j%2===0?.92:.77);
     nib(0,0,.43*r,-11,r,-17,8,lit,a);
     line(0,0,.34*r,-2,r,-17,1.65,tone,a);
     for(let sign of [-1,1])nib(r*.54,-9,.64*r,sign*12,.74*r,sign*20-9,4,paper,a)
    }
    c.restore();return
   }
   if(k==='star'){
    const dx=sin(offset*2.4+.31)*n*.61,h=156+min(150,n*.54);
    line(dx,-h,dx*.72,-102,0,0,6.47,tone,.68*a);
    nib(dx,-h,dx*.68,-102,0,0,4.5,lit,a);
    c.save();c.rotate(turn*.063);
    for(let i=0;i<6;i++){
     c.rotate(TAU/6);nib(0,0,8,0,radius*.54,0,9,tone,a);nib(0,0,13,0,radius*.49,0,5,lit,a)
    }
    oval(0,0,8,8,paper,a);
    c.restore();return
   }
   if(k==='flies'){
    seal(radius,a*.62,-.76);
    bristles(0,-7,radius*.69,flat,-turn*.35,PI*1.52,11,tone,a*.75);
    for(let i=0;i<(low?11:26);i++){
     const phi=i*2.388+turn*.37,r=radius*(.19+.29*(1+cos(i*4.48)));
     const x=cos(phi)*r,y=sin(phi)*r*flat-u*(43+91*abs(sin(i)));
     nib(x-15,y+47,x+17,y+18,x,y,7.2,tone,a*.91);
     oval(x,y,12,12,tone,a*.22);oval(x,y,7,7,ink,a*.78);oval(x,y,5,5,lit,a)
    }
    return
   }
   if(k==='sun'){
    const r=radius*.299;
    oval(0,-73,r,r,tone,.2*a);
    arc(0,-73,r,r,pi2,TAU,5,tone,a);
    bristles(0,-73,r,1,pi2,TAU,21,tone,a);
    bristles(0,-73,r*.88,1,-1.4,PI*1.63,10,lit,a*.91);
    arc(0,-73,r+6,r+6,turn,PI*1.7,3,lit,a);
    for(let i=0;i<(low?9:17);i++){
     const ph=turn*.28+i*2.39,length=radius*(.39+.27*abs(sin(i*3.49)));
     const x=cos(ph)*r,y=sin(ph)*r*.78-73;
     const tx=cos(ph+.44)*length,ty=sin(ph+.44)*length*flat-102*u;
     nib(x,y,cos(ph+.41)*r*1.38,sin(ph+.41)*r-82,tx,ty,24,i%3===0?lit:tone,a*.85);
     nib(x+5,y-6,cos(ph+.38)*r*1.32,sin(ph+.38)*r-89,tx+8,ty-3,4,i%3===0?tone:lit,a*.95);
     oval(tx+12,ty-5,2.5,6,tone,a,ph)
    }
   }
  }
  c.save();c.lineCap=c.lineJoin='round';
  function zone(z,gate=false){
   if(!z||!ready(z.end))return;
   c.save();actor(z.p);const a=min(1,(z.end-time)*4)*.79;
   if(gate)emblem('gate',124,.38,a);
   seal(100*z.r,a);c.restore()
  }
  zone(s.bell);zone(s.shieldZone);zone(s.plum);zone(s.rewardFrame,true);zone(s.sea);
  if(ready(s.again)&&s.frame)zone({p:s.frame,r:1.22,end:s.again},true);
  if(ready(s.until)&&s.shield>0){
   c.save();actor(h.p);seal(87,.88,-1.8);c.restore()
  }
  if(ready(s.fog)){
   c.save();actor(h.p);
   for(let i=0;i<4;i++)arc(0,-19-i*28,62,18,time*6+i*1.71,2.56,3,lit,.89);
   c.restore()
  }
  if(s.decoy&&ready(s.decoy.end)){
   c.save();actor(s.decoy.p);
   nib(0,-148,-20,-89,31,-8,47,ink,.46);
   nib(-37,-167,-3,-201,47,-164,20,ink,.52);
   c.restore()
  }
  if(idx===6){
   for(const e of [s.locked,s.star]){
    if(!e?.hp)continue;
    c.save();actor(e.p,2.37*e.size);
    if(e===s.locked)arc(0,0,17,17,-pi2,TAU*sat((time-s.since)/2),3,tone,.88);
    if(e===s.star&&ready(s.starEnd)){
     for(let j=0;j<4;j++){c.rotate(pi2);nib(0,0,6,0,12,0,5,lit,.98)}
    }
    c.restore()
   }
  }
  if(idx===7&&ready(s.chainEnd)){
   const peers=s.chain.filter(a=>a.hp);
   for(let j=0;j<peers.length;j++){
    const e=peers[j],a=screen(e.at||e.p,e.size*1.53),b=screen(peers[(j+1)%peers.length].p,e.size*1.53);
    if(peers.length>1)line(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2+unit*.34,b[0],b[1],2.6,tone,.69);
    oval(a[0],a[1],6,6,tone,.76);oval(a[0],a[1],3.8,3.8,lit,.9)
   }
  }
  for(const f of visuals){
   const u=sat((time-f.t)/f.life);
   if(u>=1)continue;
   const alpha=min(1,.33+u*8)*min(1,(1-u)*2.26);
   if(f.k==='thread'){
    const a=screen(f.p,1.16),b=screen(f.to,1.36),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
    nib(a[0],a[1],x,y-unit*.52,b[0],b[1],unit*f.n*.08,tone,alpha*.87);
    line(a[0],a[1],x,y-unit*.53,b[0],b[1],1.9,lit,alpha);
    continue
   }
   c.save();actor(f.p,f.k==='star'?1.34:0);
   emblem(f.k,f.n*100,u,alpha,f.offset);c.restore()
  }
  c.restore()
 }
 reset();
 return {
  reset,tick,draw,cast,beforeHit,afterHit,incoming,guard,perfect,mark,protect,
  stride:()=>idx===2?1.1*(ready(s.gust)?1.25:1):1,
  get source(){return source},
  get trialWon(){return s.trial},
  get guardBonus(){return idx===1?.07:0},
  get hidden(){return ready(s.fog)},
  get shield(){return ready(s.until)?s.shield:0},
  get active(){return ready(s.again)},
  get cd(){return max(0,s.cd-now())}
 }
}

