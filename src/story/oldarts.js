// The catalogue's slot order is stable across saves, irrespective of sword slots.
// Timed effects advance on the game clock. Nothing runs in wall-clock callbacks.
import {drawOld} from './oldfx.js';
const {min,max,hypot,PI,cos,sin}=Math;
const near=(p,q,d)=>p.distanceToSquared(q)<=d*d;
const off=(p,d,l)=>p.clone().addScaledVector(d,l);
const heading=(p,q)=>q.clone().sub(p).normalize();
const cap=(n,a=0,b=1)=>max(a,min(b,n));
const cross=(p,q,r)=>(q.x-p.x)*(r.z-p.z)-(q.z-p.z)*(r.x-p.x);
const inTri=(p,a,b,c)=>{
 const u=cross(p,a,b),v=cross(p,b,c),w=cross(p,c,a);
 return (min(u,v,w)>=0||max(u,v,w)<=0)&&Math.abs(cross(a,b,c))>.22
};
const starts={1:.72,8:.5,18:.69,20:.4};
const custom=i=>i>0&&i!==3&&i!==4&&i<24;
const tints=['','#917149','#588dae','','','#428565','#744862','#685682','#3f8053','#a67e35','#b23a31','#bd5429','#397b98','#477c99','#568667','#a97424','#24806b','#795477','#4a5e96','#925137','#775078','#b86127','#b08837','#634d72'];
export function createOldArts(A){
 const {ring,effect,announce,sound,inside,byPath}=A;
 const jobs=[],inks=[];
 let s;
 function reset(){s={last:-9,guard:-9,dodge:-9,speed:0,shield:0,expires:0,dots:[],charge:0,clouds:[]};jobs.length=inks.length=0}
 reset();
 const add=(life,fn)=>jobs.push({start:A.time,life,fn});
 const later=(delay,fn)=>add(delay,(t,u)=>{if(u>=1)fn()});
 const paint=(kind,p,life,r=1,q=null,col=tints[A.id],extra={})=>{
  const art={kind,p:p.clone(),q:q?.clone(),start:A.time,life,r,col,...extra};
  inks.push(art);return art
 };
 const line=(a,b,w=.56,col=tints[A.id])=>effect('streak',a,.28,{dest:b.clone(),width:w,col,accent:'#fff7df'});
 const close=(p,r,skip)=>A.foes.filter(e=>e.hp&&e!==skip&&near(p,e.p,r+e.r)).sort((x,y)=>x.p.distanceToSquared(p)-y.p.distanceToSquared(p));
 const band=(a,b,r)=>A.foes.filter(e=>e.hp&&byPath(e.p,a,b,r+e.r)).sort((x,y)=>x.p.distanceToSquared(a)-y.p.distanceToSquared(a));
 const small=e=>e.kind==='mob';
 const halt=(e,time)=>{if(e.hp&&small(e)){A.act(e,'hurt',time);e.kick.multiplyScalar(0);e.cd=.15}};
 const protect=(hp=80)=>{s.shield=hp;s.expires=A.time+3;paint('shield',A.hero.p,3,1.2,null,'#b8924e',{follow:A.hero});announce('护体　'+hp,.68)};
 const addQi=(h,n)=>h.qi=min(100,h.qi+n);
 const shown=(h,t)=>(t?.hp&&near(h.p,t.p,9.5)?t.p.clone():off(h.p,h.d,3.25)).clampLength(0,16.4);
 function beginLight(h){
  if(!custom(A.id))return;
  s.last=A.time;s.ranLight=false;
  if(A.id===23){
   if(s.dots.length>=3)s.dots.shift().ink.dead=true;
   const p=h.p.clone(),ink=paint('dot',p,5,.25);
   s.dots.push({p,end:A.time+5,ink})
  }
 }
 function light(e,h){
  if(!custom(A.id))return;
  switch(A.id){
   case 2:e.snow=min(3,(e.snow||0)+1);paint('snow',e.p,.38,.2+.09*e.snow);break;
   case 5:cloud(h.p);break;
   case 10:
    if(!s.ranLight){s.red=s.lock===e?min(4,s.red+1):1;s.lock=e}
    break;
   case 17:
    if(A.route===1&&s.letter===e&&s.letterExpiry>A.time&&e.branded>A.time){e.branded=A.time+3;s.letter=null}
    break;
   case 21:if(!s.ranLight)s.charge=min(4,s.charge+1);break;
  }
  s.ranLight=true
 }
 function origin(h){
  if(A.id!==20||!s.doll)return;
  const e=close(s.doll.p,5)[0];
  return {p:s.doll.p,d:e?heading(s.doll.p,e.p):h.d}
 }
 function cloud(p){
  if(s.clouds.some(c=>near(c.p,p,.68)))return;
  const ink=paint('cloud',p,4,1.22);
  s.clouds.push({p:p.clone(),end:A.time+4,ink})
 }
 function guarded(e){s.guard=A.time;s.deflected=e}
 function consumed(e){
  if(A.id===17){
   if(s.letter===e)s.letter=null;
   if(A.route===2)protect(60)
  }
 }
 function followup(){
  const id=A.id,now=A.time;
  return (id===10&&s.saved?.end>now)||(id===12&&s.slide?.end>now&&s.slide.e.hp)||(id===22&&s.reflection>now)
 }
 function cost(){
  if(followup()||A.id===20&&s.doll)return 0;
  return A.id===15&&A.route!==1&&A.time-s.guard<=1?15:30
 }
 function start(h,t){
  h.oldCost=cost();
  if(!custom(A.id))return;
  const i=A.id,route=A.route;
  const hold=i===1||i===18||i===8&&route===1||i===20&&s.doll;
  const boosted=A.time-s.last>=1.2;
  s.last=A.time;
  const data=s.wind={p:shown(h,t),t,boosted,distance:t?t.p.distanceTo(h.p):0,hold:hold?starts[i]:0,full:false,start:A.time};
  if(hold){
   h.dur=data.hold+.34;
   data.indicator=paint('focus',data.p,data.hold+.14,1.72);
   announce(i===20?'轻按召回　长按改派':'按住 K 蓄势',data.hold)
  }
  if(i===10)h.dur=.99
 }
 function ready(h){
  const w=s.wind;
  if(!custom(A.id)||!w||!w.hold)return h.t>=.23;
  if(w.t?.hp&&A.route===1&&(A.id===1||A.id===18&&w.distance>=6))w.p.copy(w.t.p);
  w.indicator.p.copy(w.p);w.indicator.r=.37+1.53*(1-cap(h.t/w.hold));
  w.full=h.t+1e-7>=w.hold;
  if(!w.full&&(A.keys.has('KeyK')||h.t<.16))return false;
  w.indicator.dead=true;h.dur=h.t+.33;return true
 }
 function speed(h){
  if(!custom(A.id))return 1;
  if(h.a==='heavy'&&!h.hit&&A.id===1&&A.route===1)return 0;
  if(s.jump)return 0;
  return s.speed>A.time?1.25:1
 }
 const blockDash=()=>!!(s.rotation?.resumed||s.jump);
 const airborne=()=>!!s.jump;
 function incoming(e,dmg){
  if(!custom(A.id))return dmg;
  const h=A.hero,now=A.time;
  if(h.ifr>0){s.dodge=now;return dmg}
  const wave=e.what==='quake'||e.what==='wave'||e.what==='bolt'||e.kind!=='mob'&&e.what==='sweep'&&!near(e.p,h.p,2.2);
  if(wave&&s.record>now){s.reflection=now+2;s.record=0;announce('映波　·　再按 K 返照',1.25)}
  if(wave&&s.wall&&near(s.wall.p,h.p,s.wall.r)&&s.wall.blocks>0){
   if(--s.wall.blocks<=0)s.wall.dead=true;
   ring(h.p,1.35,tints[A.id]);
   if(A.id===13&&A.route===1){
    line(s.wall.p,h.p);A.hurt(e,95,0,heading(h.p,e.p),4,false,1,tints[A.id])
   }
   return -1
  }
  if(h.a==='ultimate'||h.immune>0||h.a==='guard'&&h.t<=h.guardLength)return dmg;
  if(s.doll?.lure>now&&small(e)&&near(e.p,s.doll.p,3)){
   if(++s.doll.hits>=3)s.doll.dead=true;
   ring(s.doll.p,1.1,tints[A.id]);return -1
  }
  if(s.safe)return -1;
  if(s.shade)dmg=Math.round(dmg*.75);
  if(s.shield&&s.expires>now){let n=min(dmg,s.shield);s.shield-=n;dmg-=n;if(!dmg)return -1}
  return dmg
 }
 function cast(id,route,h,target){
  if(!custom(id))return;
  const first=route===1,second=route===2,w=s.wind||{},d=h.d.clone(),p=h.p.clone(),side=d.clone().set(-d.z,0,d.x);
  const b=w.p?.clone()||shown(h,target),t=(w.t?.hp&&near(h.p,w.t.p,9.5)?w.t:target),col=tints[id];
  const marks=new Set(),victims=new Set(),brushID=h.brushID;
  function hit(e,dmg,sta=0,kick=4,from=p,marked=true){
   if(!e?.hp)return false;
   if(marked&&!marks.has(e)&&marks.size<(id===17&&!first?3:1)){
    marks.add(e);A.mark(e,id,h,brushID)
   }
   A.hurt(e,dmg,sta,heading(from,e.p),kick,true,cap(dmg/122,.68,1.85),col);
   victims.add(e);A.connect?.(victims.size);return true
  }
  function impact(q,r,dmg,sta,kick=5){
   const list=close(q,r);ring(q,r,col);
   for(const e of list)hit(e,dmg,sta,kick,q);
   return list
  }
  const track=(name,q,duration,size)=>paint(name,q,duration,size,null,col);
  switch(id){
   case 1:{
    const full=w.full;
    track('pillar',b,.62,full?1.8:1);
    const list=impact(b,full?1.66:1.04,full?193:90,full?(second?26:42):16);
    if(full)for(const e of list)halt(e,.39);
    if(full&&second)for(const n of [-1,1]){
     const gate=off(b,side,1.9*n);track('gate',gate,3,.84);
     add(3,()=>{for(const e of A.foes)if(e.hp&&small(e)&&near(gate,e.p,1.27)){
      const dir=heading(gate,e.p);
      if(dir.lengthSq()<.1)dir.copy(side).multiplyScalar(-n);
      e.p.copy(off(gate,dir,1.28))
     }})
    }
    break
   }
   case 2:{
    const stacked=t?.snow>=3,wide=second&&stacked,delay=first&&stacked?.5:1.4;
    if(stacked)t.snow=0;
    if(t)hit(t,58,4,0);
    const buds=(wide?[-1,0,1]:[0]).map(n=>track('bud',off(b,side,2.09*n),delay+.08,1.41));
    add(delay,(dt,u)=>{
     if(stacked&&!wide&&t?.hp)buds[0].p.copy(t.p);
     if(u<1)return;
     const used=new Set();
     for(const a of buds){
      track('snow',a.p,.54,1.56);
      for(const e of close(a.p,1.6))if(!used.has(e)){used.add(e);hit(e,wide?145:stacked&&first?165:200,10)}
     }
    });break
   }
   case 5:{
    const takeoff=impact(p,2.83,76,9,2),on=s.clouds.some(c=>near(c.p,p,1.46));
    const leap=s.jump=track('cloud',b,.42,1.42);
    let changed=false;
    add(.42,(dt,u)=>{
     if(on&&first&&takeoff[0]?.hp)b.copy(takeoff[0].p);
     else if(!first&&!changed&&u>.19&&u<.8){
      const v=A.moveDirection();
      if(v.lengthSq()>.2){b.addScaledVector(v.normalize(),1.78);changed=true}
     }
     leap.p.copy(b);h.p.lerpVectors(p,b,u*u*(3-2*u));h.cloudLift=sin(PI*u)*1.1;
     if(u<1)return;
     h.cloudLift=0;s.jump=null;impact(b,2.4,second?80:120,13);cloud(b);
     if(on&&!first){
      const a=second?p:b;
      paint('safe',a,3,1.25,b);
      add(3,()=>{if(byPath(h.p,a,b,1.25))s.safe=true})
     }
    });break
   }
   case 6:{
    if(!t)break;
    const mark=(e,hops)=>{
     const card=track('page',e.p,4,.82);
     add(4,(dt,u)=>{
      card.p.copy(e.p);
      if(e.hp){if(u===1&&first)hit(e,110,0);return}
      card.dead=true;
      if(!first&&hops>0)for(const other of close(e.p,5.4,e).slice(0,second?3:1)){
       line(e.p,other.p);hit(other,second?90:130,0);if(!second&&hops>1)mark(other,hops-1)
      }
      return true
     })
    };
    mark(t,2);line(p,t.p);hit(t,183,17);break
   }
   case 7:{
    const seen=new Set(),tag=s.string=(s.string||0)+1;
    const strings=(second?[-.61,.61]:[0]).map(n=>{
     const start=off(p,side,n),end=off(off(b,d,1.24),side,n);
     return {start,end,left:3,ink:paint('string',start,4,.45,end)}
    });
    add(4,()=>{
     if(s.string!==tag){for(const v of strings)v.ink.dead=true;return true}
     for(const v of strings)for(const e of band(v.start,v.end,.39)){
      if(!v.left||seen.has(e))continue;
      seen.add(e);v.left--;hit(e,second?135:201,21,1);v.ink.pulse=A.time;
      if(second)halt(e,.5);
      if(first){
       v.ink.life=A.time-v.ink.start+1;
       later(1,()=>{if(e.hp&&tag===s.string&&byPath(e.p,v.start,v.end,.45+e.r))hit(e,75)});return true
      }
     }
    });break
   }
   case 8:{
    const pool=close(p,9);
    if(!pool.length)break;
    const targets=[0,1,2].map(n=>first&&w.full?(t||pool[0]):pool[n%pool.length]);
    const touched=[];
    targets.forEach((e,j)=>{
     const v=paint('branch',p,.36,.72,e.p,col,{side:j-1});
     add(.23,(dt,u)=>{
      v.q.copy(e.p);
      if(u<1)return;
      if(hit(e,72,(!second&&j===2&&new Set(targets).size===1?20:8),1))touched.push(e);
      if(j===2&&second&&new Set(touched).size===3){
       const c=touched.map(x=>x.p.clone());
       for(let i=0;i<3;i++)paint('safe',c[i],3,.55,c[(i+1)%3]);
       add(3,()=>{if(inTri(h.p,...c)||c.some(q=>near(q,h.p,1.36)))s.shade=true})
      }
     })
    });
    break
   }
   case 9:{
    const ready=first?A.time-s.dodge<=1:w.boosted;
    if(t&&first&&ready){
     h.p.copy(off(t.p,heading(t.p,p),1.79));line(p,h.p);h.immune=.16
    }
    const main=close(h.p,4.66).find(e=>inside(h,e,4.66,1.42));
    if(main){
     line(h.p,main.p,1.17,'#fcf3d2');track('sun',main.p,.32,.94);
     hit(main,ready&&!second?278:188,26);
     if(ready&&second)for(const e of close(main.p,4,main).slice(0,2)){line(h.p,e.p);hit(e,100)}
    }
    break
   }
   case 10:{
    const resume=s.saved?.end>A.time,lock=resume?s.saved.lock:s.red>=4&&s.lock?.hp?s.lock:null;
    const cycles=resume?s.saved.left:4;
    s.lock=null;s.saved=null;s.red=0;
    const spin=s.rotation={resumed:resume};
    let current=0,anchor=null;
    add(.182*cycles,(dt,u)=>{
     if(spin!==s.rotation)return true;
     if(!anchor&&h.a==='dash'){
      if(first&&lock&&!resume){s.saved={left:cycles-current,lock,end:A.time+1};announce('断绫　·　按 K 续转',1)}
      if(second&&current>=2)anchor=h.p.clone();
      else{s.rotation=null;return true}
     }
     if(current<cycles&&dt+.0001>=current*.182){
      const at=anchor||(current&&lock?.hp?lock.p:h.p);
      effect('arc',at,.32,{r:3.42,half:PI,col,ang:0,flip:current%2?1:-1,w:.87,tilt:current*.31});
      impact(at,3.1,58,current===3?6:3,1.28);current++
     }
     if(u>=1)s.rotation=null
    });break
   }
   case 11:{
    const sun=track('sun',b,.82,1.48);
    add(.8,(dt,u)=>{
     if(first&&dt<.4&&t?.hp)sun.p.copy(t.p);
     if(u<1)return;
     const q=sun.p;ring(q,3.07,col);
     for(const e of close(q,first?.84:3.07))hit(e,second?160:near(q,e.p,.84+e.r)?252:140,31);
     if(second){
      track('pool',q,3,3.07);add(3,()=>{for(const e of close(q,3.07))if(small(e)){
       e.slow=max(.14,e.slow);e.kick.addScaledVector(e.d,-.019)
      }})
     }
    });break
   }
   case 12:{
    if(s.slide?.end>A.time&&s.slide.e.hp){
     const q=off(s.slide.e.p,heading(s.slide.e.p,h.p),1.87);line(p,q);h.p.copy(q);h.immune=.19;s.slide=null;break
    }
    const reachesEdge=off(p,d,8.4).length()>11.8;
    const list=new Set();
    for(const n of second?[-1.29,1.29]:reachesEdge&&!first?[0,2.1]:[0]){
     const a=off(p,side,n),z=off(a,d,8.4);
     const people=band(a,z,1.07);
     const end=first&&people.length?people[0].p:z;
     line(a,end,1.76);paint('water',a,.46,1.32,end);
     for(const e of people)if(!list.has(e)){
      hit(e,second?150:list.size?160:215,23,6);list.add(e);
      if(first){s.slide={e,end:A.time+1.4};announce('一苇　·　按 K 滑行',1.16);break}
     }
    }
    break
   }
   case 13:{
    if(s.wall)s.wall.dead=true;
    const q=second?p:b;
    impact(q,2.42,second?110:172,27);
    s.wall=track('umbrella',q,3,2.42);s.wall.blocks=first?1:2;
    if(second)s.wall.follow=h;break
   }
   case 14:{
    const q=first?b:second?p:off(p,d,1.21),r=3.33;track('moon',q,.63,r);
    const list=first?(t?[t]:[]):close(q,r);
    for(const e of list){
     hit(e,191,29,0,q);if(!small(e)||!e.hp)continue;
     if(first){halt(e,1.5);continue}
     const from=e.p.clone(),dest=off(q,heading(q,e.p),r);
     add(.23,(dt,u)=>{if(e.hp){e.p.lerpVectors(from,dest,1-(1-u)**3);if(u===1)halt(e,second?.5:1)}})
    }break
   }
   case 15:{
    const def=A.time-s.guard<=1;
    if(first&&def&&s.deflected?.hp&&near(s.deflected.p,p,3)){
     h.p.copy(off(s.deflected.p,heading(s.deflected.p,p),1.48));line(p,h.p)
    }
    track('stamp',h.p,.51,1.81);
    impact(h.p,1.94,180,second?20:32,9);
    if(second&&def)protect();break
   }
   case 16:{
    let lead=null;
    for(let n=0;n<2;n++){
     const a=paint('fish',p,first&&n?.62:.39,.39,b,n?'#fff7de':'#ad4028',{side:n?1:-1});
     add(a.life,(dt,u)=>{
      if(first&&n&&lead?.hp)a.q.copy(lead.p);
      if(u<1)return;
      const list=impact(a.q,1.76,second?78:107,10,1.4);
      if(!n)lead=list[0];
      if(n&&!first){
       track('pool',b,second?2:1,2.74);
       add(second?2:1,(dt,u,step)=>{for(const e of close(b,2.74))if(small(e))e.p.lerp(b,min(1,step*2.12))})
      }
     })
    }break
   }
   case 17:{
    const list=close(p,5.6).filter(e=>inside(h,e,5.6,1.17));
    for(const e of first?list.slice(0,1):list){
     paint('letter',p,.4,.42,e.p);hit(e,second?135:175,15)
    }
    if(first){s.letter=list[0];s.letterExpiry=A.time+3}break
   }
   case 18:{
    track('moon',b,.42,1.9);line(p,b);
    const hitList=impact(b,1.94,w.full?238:second?95:132,18);
    if(!first&&hitList.some(e=>!near(e.p,p,5.999)))addQi(h,6);
    if(second&&!w.full){
     const snared=new Set();track('pool',b,2,2.3);
     add(2,()=>{for(const e of close(b,2.28))if(small(e)&&!snared.has(e)&&snared.size<3){snared.add(e);halt(e,1)}})
    }break
   }
   case 19:{
    const initial=impact(b,2.89,106,14),drum=track('drum',b,.83,1.36);
    add(.8,(dt,u)=>{
     if(first&&initial[0]?.hp)drum.p.copy(initial[0].p);
     if(second)drum.p.copy(h.p);
     if(u<1)return;
     const list=impact(drum.p,2.89,second?40:80,first?24:14,6);
     sound(113,42,.42,.34);
     if(!first&&(list.length||second)&&near(h.p,drum.p,2.98)){
      s.speed=A.time+3;announce('鼓动　·　移速 +25%',1)
     }
    });break
   }
   case 20:{
    if(s.doll){
     if(w.full&&h.qi<30&&A.mode!==3){announce('真气不足',.5);break}
     s.doll.dead=true;line(s.doll.p,h.p);s.doll=null;
     if(!w.full)break;
     if(A.mode!==3)h.qi-=30
    }
    const puppet=track('doll',p,first?3.3:5.3,.68);
    add(.29,(dt,u)=>{
     puppet.p.lerpVectors(p,b,u);
     if(u<1)return;
     impact(b,2.44,second?145:208,19);s.doll=puppet;
     if(first&&t)puppet.follow=t;
     if(second){puppet.lure=A.time+2;puppet.hits=0}
    });break
   }
   case 21:{
    const stacks=s.charge;s.charge=0;
    const grouped=first&&stacks>=4,counts=new Map();
    for(let n=0;n<5;n++){
     const angle=n*2*PI/5,r=2.5-stacks*.3;
     const q=second?off(b,side,(n-2)*(.62+.5*stacks)):grouped||!n?b.clone():off(b,d.clone().set(cos(angle),0,sin(angle)),r*.65);
     const star=track('star',q,.22+.155*n,.52);
     add(star.life,(dt,u)=>{
      if(grouped){if(!t?.hp){star.dead=true;return true}star.p.copy(t.p)}
      if(u<1)return;
      ring(star.p,1.32,col);
      for(const e of close(star.p,1.32)){
       let count=counts.get(e)||0;if(second&&count>=3)continue;
       hit(e,46,n===4?6:3,1.06);counts.set(e,count+1)
      }
     })
    }break
   }
   case 22:{
    if(s.reflection>A.time){
     s.reflection=0;
     if(second){s.wall=track('glass',p,3,2.8);s.wall.blocks=2}
     else{
      track('glass',b,.48,1.79);
      for(const e of close(p,5.58))if(inside(h,e,5.58,1.2))hit(e,first?105:145,0,6,p,false)
     }
     break
    }
    track('glass',b,.57,1.68);
    const list=impact(b,2.44,169,25);
    if(first&&list.length===1){s.reflection=A.time+2;announce('见己　·　再按 K 返照',1.27)}
    else if(!first)s.record=A.time+2;
    break
   }
   case 23:{
    const v=[];
    for(const dot of s.dots){
     if(!v.some(p=>near(p,dot.p,.16)))v.push(dot.p);
     dot.ink.dead=true
    }
    s.dots=[];
    if(v.length<2){impact(p,2.44,128,22);break}
    const touched=new Set(),triangle=v.length===3&&Math.abs(cross(...v))>.22;
    for(let j=0;j<(triangle?3:v.length-1);j++){
     const a=v[j],z=v[(j+1)%v.length];
     paint('safe',a,second&&triangle?3:.59,.46,z);
     for(const e of band(a,z,.57))touched.add(e)
    }
    let sole=null;
    if(triangle){
     const inside=A.foes.filter(e=>e.hp&&inTri(e.p,...v));
     if(!second&&(!first||inside.length===1))for(const e of inside)touched.add(e);
     if(first&&inside.length===1)sole=inside[0];
     if(second)for(const delay of [1,2,3])later(delay,()=>{if(inTri(h.p,...v)){h.hp=min(h.max,h.hp+30);ring(h.p,1,col)}})
    }
    for(const e of touched){
     hit(e,198,sole===e&&e.kind==='boss'?34:22);if(sole===e)halt(e,1)
    }break
   }
  }
 }
 function tick(dt){
  if(!custom(A.id))return;
  s.safe=false;s.shade=false;
  s.dots=s.dots.filter(x=>x.end>A.time);
  s.clouds=s.clouds.filter(x=>x.end>A.time);
  for(let i=jobs.length-1;i>=0;i--){
   const j=jobs[i],t=A.time-j.start,u=t+.00001>=j.life?1:cap(t/j.life);
   if(j.fn(t,u,dt)||u>=1)jobs.splice(i,1)
  }
  for(let i=inks.length-1;i>=0;i--){
   const a=inks[i];
   if(a.follow?.hp)a.p.copy(a.follow.p);
   if(a.dead||A.time-a.start>=a.life)inks.splice(i,1)
  }
  if(s.wall&&(s.wall.dead||A.time-s.wall.start>=s.wall.life))s.wall=null;
  if(s.doll&&(s.doll.dead||A.time-s.doll.start>=s.doll.life||!near(s.doll.p,A.hero.p,9))){
   s.doll.dead=true;s.doll=null
  }
  if(s.doll?.lure>A.time){
   for(const e of A.foes)if(e.hp&&small(e)&&near(e.p,s.doll.p,4.25)){
    if(near(e.p,s.doll.p,1.36)&&A.time>=(s.doll.next||0)){
     s.doll.next=A.time+.47;halt(e,.38);if(++s.doll.hits>=3)s.doll.dead=true
    }else e.p.lerp(s.doll.p,min(1,dt*2.54))
   }
  }
  if(s.wind?.indicator&&A.hero.a!=='heavy')s.wind.indicator.dead=true
 }
 function draw(c,screen,low){if(inks.length)drawOld(c,screen,low,inks,A.time)}
 return {cast,tick,reset,draw,cost,start,ready,speed,blockDash,airborne,incoming,guarded,consumed,beginLight,light,origin}
}
