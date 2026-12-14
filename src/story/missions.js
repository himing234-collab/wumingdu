// Six crossings, two resumable checkpoints per crossing. All ranges are world metres.
export const prizes=[
 ['浅滩水路 · 气血上限增加 180','飞檐水路 · 开场剑意增加 30'],
 ['信中人作证 · 开场增加 15 剑意','暗市回礼 · 直接伤害提高 10%'],
 ['浅滩药草 · 每次拾取目标额外恢复 130 气血','学徒作证 · 额外增加 120 气血上限'],
 ['公碑护渡 · 来袭伤害降低 15%','碑下人作证 · 破势值伤害提高 25%'],
 ['驿令先到 · 决战开场有 45 剑意','船工作证 · 终章气血上限增加 220'],
 ['合上渡籍，保住最后一名渡客','把散页发到众人手上']
];
export function mission(n,leg,c){
 const roofs=c[0]===1;
 const list=[
 [
  ['两岸呼灯','留在两人身边，直到灯芯蓄满。清除桥上墨卒。',0,'rescue',[[-3.4,.7,'许棠',1],[3.4,-2.9,'闻九',2]],['mmmm','mmemm']],
  ['一灯引路','沿三盏桥灯护送两人。敌人靠近时，尽快回到渡客身边。',0,'escort',[[-2,1.4,'西栏'],[2.5,-2.4,'桥亭'],[.2,-7,'船头']],['mmm','emmmm','meem'],'许棠','灯在晃。你走在前头，我和闻师傅跟着，只管看你的脚。']
 ],[
  roofs?['拾瓦追笺','按灯光指引拾起三片信笺，留心瓦面上的朱线。',0,'paper',[[-4,1,'信尾'],[3.5,-1,'信首'],[-1,-6,'封泥']],['mmmm','eemmm']]:
  ['芦荡寻桩','在水纹中找出三处暗桩，避开涨潮的墨圈。',0,'paper',[[4,1,'系缆石'],[-4.5,-1,'白苇根'],[-.5,-6.7,'沉木']],['mmmmm','eemm']],
  roofs?['飞书落瓦','击退截纸使和两批灯奴，拿回那封死信。',1,'battle',[],['mmmemm','mememem','eeemmm'],'杜雁回','这几片是旧信的底稿。看那纸使手里，封口还绣着鱼尾的才是真信！']:
  ['潮头夺信','守擂人借江潮压阵。离开朱圈，等他收势再还手。',2,'duel',[],['b'],'杜雁回','那人挑着我的信箱，偏叫我说出收信人的姓名。这一封，我从来没写过抬头。']
 ],[
  ['缸底余青','靠近三名染工点亮引路灯，替他们解围。',0,'rescue',[[-3.9,1,'绣娘',2],[3.8,-1,'染工',5],[0,-6.5,'梳头婆',3]],['emmm','memem','emmm']],
  ['守住青缸','留在青缸旁积蓄染色。圈外染色暂停。',1,'hold',[[0,0,'靛青缸']],['mmmmmm','mememmm','emememm'],'陶青禾','帮我稳住这口缸。弄翻了，连这最后一点青也留不住。']
 ],[
  ['拓下残字','依次站定拓碑。俯身期间也能出招，走远则停。',0,'rub',[[-4.3,.2,'碑首'],[3.9,-1.2,'碑阴'],[-1,-6.2,'落款']],['mmemm','eemm','memem']],
  ['碑林守夜','破去守碑人的架势，避开逐渐洇开的墨痕。',2,'duel',[],['b'],'桑砚','拓纸上有两行字。一行是我弟弟的生辰。另一行，等我把这碍事的守碑人请开，咱们一块儿看。']
 ],[
  ['夜驿传烽','到三处高台传递灯火，清除追来的墨骑。',1,'paper',[[-4.8,1.3,'北烽'],[4.1,-2,'中烽'],[-2.8,-7,'南烽']],['memmmmm','meemmmm','eemmm']],
  ['驿路逆行','引驿卒闯过三处截关，守住他的心灯。',0,'escort',[[-3,.9,'雨棚'],[4,-2.2,'旗亭'],[0,-7.4,'驿船']],['eemm','emmemm','eemme'],'祝凭风','腰牌还在，撤离令藏在最后一截竹筒里。劳你照着路，我去取回旧令。']
 ],[
  ['开楼破封','在三枚封印上站定，用灯火揭去封条。',1,'rub',[[4.4,1.1,'天册'],[-4,-1.6,'地册'],[0,-6.9,'人册']],['mememmm','emmemme','eememm']],
  ['掌簿使','红线抹名，墨圈摹写。末折避开卷起的纸边，破势可暂时撑开场地。',2,'duel',[],['b'],'掌簿使','最后一格，你留给了别人。江照夜，想好了么？谁来记住你？']
 ]];
 const [title,hint,mode,kind,points,waves,speaker,line]=list[n][leg];
 return {title,hint,mode,kind,points,waves,speaker,line,foe:['','守擂人','','守碑人','','掌簿使'][n]}
}

export function createTasks(A){
 const {V,actor,scene,rig,screen,ring,sound}=A;
 const cache=[],escorts=[],dangers=[];
 let edge=0,waiting=false
 let lantern,job,points,age=0,road=0,count=0,part=0,light=100,gap=-1,wave=0,running=false,auto=false;
 let quake=0,phase=1,copyAt=0,stamped=-1,band=12,pauseBand=0;
 const {sin,cos,PI,min,max,abs}=Math;
 const walker=(id,p,name)=>{
  let a=cache.find(q=>!q.active&&q.id===id)
  if(!a){
   const mesh=rig('hero',id);
   // Noncombatants have no held items. Remove held faces once in their own geometry.
   const geo=mesh.children[0].geometry.clone(),mask=geo.getAttribute('washTag'),data=geo.index.array,keep=[];
   for(let j=0;j<data.length;j+=3)if(mask.getX(data[j]))keep.push(data[j],data[j+1],data[j+2]);
   geo.setIndex(keep);mesh.children[0].geometry=geo;
   mesh.userData.wash.set(1,.25,id);mesh.scale.setScalar(.89);scene.add(mesh);
   a={id,mesh};cache.push(a)
  }
  a.mesh.visible=a.active=true;a.mesh.position.copy(p);a.mesh.rotation.y=-1.3;
  a.moving=0;a.name=name;a.free=false;escorts.push(a);return a
 }
 const living=()=>A.foes.some(e=>e.hp>0);
 function spawn(fresh=false){
  const code=job.waves[wave],size=code.length;
  const next=wave?A.hero.p:V(0,0);
  for(let j=0;j<size;j++){
   const id=A.foes.length,kind=code[j]==='b'?'boss':code[j]==='e'?'elite':'mob';
   const ang=2*PI*j/size+.79+wave*1.19,len=wave?5.65:job.mode===1?4.82:3.04;
   const point=next.clone().add(V(cos(ang)*len,sin(ang)*len-1.43)).clampLength(0,10.9);
   if(kind==='boss')point.set(2.4,0,-.44);
   const e=actor(kind,point.x,point.z,id)
   A.clampPos(e);e.prev.copy(e.p);e.at.copy(e.p);e.cd=.39+.12*j;e.d.copy(A.hero.p).sub(e.p).normalize();
   const d=[.75,1,1.32][job.diff];
   const hp=kind==='boss'?[0,2050,0,2850,0,4850][job.n]:(kind==='elite'?620:job.mode===1?316:394)*(1+.094*job.n);
   e.hp=e.max=Math.round(hp*d);
   if(kind==='boss'){e.sta=e.original=job.n===5?130:99;e.size=job.n===1?1.21:job.n===3?1.39:1.54;e.r=.47*e.size}
   A.foes.push(e);
   if(!fresh)ring(e.p,.85,'#8c3329')
  }
  wave++;gap=-1;A.sync()
  if(!fresh){A.announce('援敌到达　'+wave+' / '+job.waves.length,1.2);sound(155,68,.44,.23)}
 }
 function clear(){
  for(const f of escorts){f.mesh.visible=f.active=false}
  escorts.length=dangers.length=0;running=false;auto=false
 }
 function init(info){
  clear();if(!info)return;
  edge=0;waiting=false;running=true;job=info;age=road=count=part=wave=0;gap=-1;phase=1;light=100;
  quake=job.n===5?2:4;stamped=-1;copyAt=0;band=12;pauseBand=0;
  points=job.points.map(([x,z,name,k])=>({p:V(x,z),name,k}));
  const h=A.hero,c=job.c;
  lantern=A.found(job.n)?null:V(...[[2.55,3.9],[-3.2,2.6],[-3.3,3.65],[3.75,3.3],[-4.1,2.4],[3.45,2.25]][job.n]);
  h.hp=h.max=h.max+(c[0]===0?180:0)+(c[2]===1?120:0)+(c[4]===1?220:0)+(job.diff===0?550:0);
  h.energy=(c[0]===1?30:0)+(c[1]===0?15:0)+(c[4]===0?45:0);
  if(job.kind==='rescue')for(const p of points)walker(p.k,p.p,p.name);
  if(job.kind==='escort'){
   if(!job.n){walker(1,V(-.94,4.38),'许棠');walker(2,V(1.03,4.61),'闻九')}
   else walker(5,V(.1,4.62),'驿卒')
   for(const f of escorts)f.free=true
  }
  spawn(true)
 }
 function hazard(center,seconds,r,line=false){
  dangers.push({center:center.clone(),time:seconds,life:seconds,r,line,d:V(cos(age),sin(age))});
  sound(264,134,.22,.07)
 }
 function tick(dt){
  if(!running)return;
  const h=A.hero,t=A.foes[0];age+=dt;
  if(lantern&&lantern.distanceTo(h.p)<1.22){
   const amount=A.collect(job.n)
   sound(698,1396,.57,.12);ring(lantern,1.45,'#087c80');lantern=null
   h.hp=min(h.max,h.hp+150);A.announce(amount===6?'六灯已齐 · 去渡籍看「等灯的人」':'青灯归船　'+amount+' / 6　·　回复气血',1.65)
  }
  if(!living()){
   if(wave<job.waves.length){
    if(!points.length||job.kind==='hold'||count>=min(wave,points.length)){
      if(gap<0)gap=.92;
      if((gap-=dt)<=0)spawn()
    }
   }else if(count===points.length){running=false;A.finish(true);return}
  }
  const goal=points[count];
  if(goal){
   const distance=h.p.distanceTo(goal.p),radius=job.kind==='hold'?3.25:1.65,near=distance<radius;
   // Forgive a short step across the edge of a sustained objective. Discrete
   // pickups, long rolls and missing escorts still require a valid overlap.
   const sustained=job.kind!=='paper';
   edge=near&&sustained?.092:distance>radius+.38?0:max(0,edge-dt);
   const span=({hold:12,rescue:.73,escort:.47,rub:1.55,paper:.1})[job.kind];
   const brought=job.kind!=='escort'||escorts.every(f=>f.mesh.position.distanceTo(h.p)<2.85);
   waiting=near&&!brought;
   if((near||edge>0)&&brought){
    part=min(1,part+dt/span);
    if(part>=1){
     if(job.kind==='rescue')escorts[count].free=true;
     if(job.c[2]===0||job.diff===0)h.hp=min(h.max,h.hp+(job.c[2]===0?130:75));
     h.qi=min(100,h.qi+15);sound(560,861,.35,.11);ring(goal.p,2,'#d3a455');
     A.announce(goal.name+'　·　'+['已接应','已点亮'][+(job.kind!=='rescue')],.8);
     count++;part=edge=0;auto=false
    }
   }
  }else auto=false;
  let threat=0;
  for(const [i,a] of escorts.entries())if(a.free){
   const p=a.mesh.position,v=h.p.clone().sub(p),far=v.length();
   const step=max(0,far-(1.55+.29*i));
   if(step>.018){
    a.mesh.rotation.y=-Math.atan2(v.z,v.x);
    p.addScaledVector(v.normalize(),min(step,dt*(3.15+min(4,step*.9))))
   }
   a.moving+=(min(1,step*1.55)-a.moving)*min(1,dt*11);
   if(job.kind==='escort'&&A.foes.some(e=>e.hp&&e.p.distanceTo(p)<2.4)&&far>2.15)threat=1
  }
  if(job.kind==='escort'){
   light=min(100,light+dt*(threat?-[2,5,8][job.diff]:2.2));
   if(light<=0){running=false;A.finish(false);return}
  }
  if(!living()){dangers.length=0;return}
  const final=job.n===5&&job.leg===1;
  if(final){
   let p=t.hp/t.max<=.25?3:t.hp/t.max<=.6?2:1;
   if(p!==phase){if(p===2)hazard(h.p,1.37,2.3);phase=p;A.announce(p===3?'合卷　·　靠近卷心':'摹写　·　离开自己的重招落点',2);ring(t.p,4,'#b03928')}
   if(phase>=2&&h.a==='heavy'&&h.hit&&stamped!==h.brushID&&age>=copyAt){
    stamped=h.brushID;copyAt=age+.9;hazard(h.swingTarget?.p||h.p,1.5,2.5)
   }
   if(phase===3){
    if(t.broken>0){band=11;pauseBand=age+1.5}
    if(age>pauseBand)band=max(4.2,band-dt*1.35)
    if(abs(h.p.x)>band&&age>=road){road=age+.72;A.lose(t,85)}
   }
  }
  if(job.n>0&&age>=quake&&A.hero.hp>0){
   quake=age+(final?3:5.2);
   hazard(h.p,final?1.05:1.47,final&&phase===1?.91:1.92,final&&phase===1||job.n===1&&job.c[0]===1||job.n===4)
  }
  for(let j=dangers.length-1;j>=0;j--){
   const a=dangers[j];a.time-=dt;
   if(a.time<=0){
    const v=h.p.clone().sub(a.center),inZone=a.line?abs(v.dot(a.d))<a.r:v.length()<a.r;
    ring(a.center,a.r,'#95382f');
    if(inZone&&h.hp>0&&A.foes.some(q=>q.hp))A.lose(A.foes.find(q=>q.hp),final?154:98)
    dangers.splice(j,1)
   }
  }
 }
 function navigate(){
  if(!points?.[count])return null;
  const v=points[count].p.clone().sub(A.hero.p)
  return v.length()>1?v.normalize():V()
 }
 function pose(){
  if(!running)return;
  for(const a of escorts)a.mesh.userData.pose(age+.5,a.moving,'idle',0)
 }
 function paint(ctx,w,h){
  if(!running)return;
  ctx.save();const s=max(.75,w/1366);
  function popup(p,txt,color,dy){
   const [x,y]=screen(p,dy);ctx.font='bold '+Math.round(17*s)+'px KaiTi,serif';ctx.textAlign='center';
   const span=ctx.measureText(txt).width/2+9*s;
   ctx.fillStyle=color;ctx.fillRect(x-span,y-16*s,2*span,22*s);ctx.fillStyle='#fff5dc';ctx.fillText(txt,x,y)
  }
  if(lantern){
   const [x,y,z]=screen(lantern,1.06+.09*sin(age*3))
   if(z<1&&x>0&&x<w&&y>=0&&y<h){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.shadowBlur=13*s;ctx.shadowColor='#c3ffff'
    ctx.fillStyle='#116d6c';ctx.beginPath();ctx.roundRect(-11,-17,22,31,6);ctx.fill()
    ctx.fillStyle='#203d39';ctx.fillRect(-10,-20,20,4);ctx.fillRect(-9,13,18,4)
    ctx.font='bold 16px KaiTi,serif';ctx.textAlign='center';ctx.fillStyle='#fff9ce';ctx.fillText('灯',0,4);ctx.restore()
   }
  }
  for(const f of escorts)if(f.free&&job.kind==='escort')popup(f.mesh.position,f.name,'#335854df',2.39);
  const point=points[count];
  if(point){
   const [x,y,z]=screen(point.p,.1),r=job.kind==='hold'?3.25:1.65;
   const flat=(a,b)=>screen(V(point.p.x+a,point.p.z+b),.06);
   ctx.beginPath();for(let i=0;i<=56;i++){const [u,v]=flat(r*cos(i*PI/28),r*sin(i*PI/28));ctx.lineTo(u,v)}
   ctx.fillStyle='rgba(230,163,60,.18)';ctx.fill();ctx.strokeStyle='#ae6716';ctx.lineWidth=s*1.65;ctx.stroke();
   const xx=max(w*.115,min(w*.885,x)),yy=max(h*.23,min(h*.72,y-56*s));
   ctx.save();ctx.translate(xx,yy);
   if(abs(x-xx)>25||abs(y-56*s-yy)>26){
    ctx.save();ctx.rotate(Math.atan2(y-yy,x-xx)+(z>1?PI:0));ctx.fillStyle='#b35d16';ctx.beginPath();ctx.moveTo(48*s,0);ctx.lineTo(27*s,8*s);ctx.lineTo(27*s,-8*s);ctx.fill();ctx.restore()
   }
   ctx.fillStyle='#fff8e3';ctx.strokeStyle='#a16320';ctx.lineWidth=2*s;
   ctx.beginPath();ctx.arc(0,0,23*s,0,PI*2);ctx.fill();ctx.stroke();
   ctx.fillStyle='#663715';ctx.font='bold '+Math.round(16*s)+'px KaiTi,serif';ctx.textAlign='center';ctx.fillText(point.name,0,5*s);
   ctx.beginPath();ctx.arc(0,0,24*s,-PI/2,-PI/2+part*PI*2);ctx.lineWidth=6*s;ctx.strokeStyle='#b53924';ctx.stroke();ctx.restore()
  }
  function zone(q,shade){
   ctx.beginPath();for(const p of q){const [x,y]=screen(p,.07);ctx.lineTo(x,y)}ctx.closePath();ctx.fillStyle=shade;ctx.fill();ctx.strokeStyle='#a63824';ctx.lineWidth=2*s;ctx.stroke()
  }
  if(band<12)for(const sign of [-1,1])zone([V(band*sign,-13),V(band*sign,13),V(14*sign,13),V(14*sign,-13)],'#31171970');
  for(const a of dangers){
   const q=[];
   if(a.line){
    for(const [u,v] of [[1,1],[1,-1],[-1,-1],[-1,1]])q.push(a.center.clone().addScaledVector(a.d,a.r*u).add(V(a.d.z*v*8,-a.d.x*v*8)))
   }else for(let i=0;i<48;i++)q.push(a.center.clone().add(V(a.r*cos(PI*i/24),a.r*sin(PI*i/24))));
   zone(q,'rgba(179,42,22,'+(.10+.32*(1-a.time/a.life))+')')
  }
  ctx.restore()
 }
 function status(){
  const q=points[count],k=job.kind;
  const done={paper:'拾取完成',rescue:'接应完成',escort:'已送达',rub:'已拓印',hold:'染色完成'}[k]
  const tip=waiting?'等渡客':edge>0?'站定 '+Math.floor(part*100)+'%':(auto?'停止':'寻路')+' T'
  return {part,auto,edge,tip,progress:points.length?(q?q.name+' '+count+'/'+points.length:done+' · 清敌'):'第 '+wave+' / '+job.waves.length+' 阵',
   phase:['','抹名','摹写','合卷'][phase],extra:k==='escort'?'心灯 '+Math.ceil(light)+'%':k==='hold'&&q?'染色 '+Math.floor(100*part)+'%':'',goal:!!q}
 }
 return {init,clear,pose,paint,tick,status,move(){return auto?navigate():null},cancel(){auto=false},toggle(){auto=!auto},get live(){return running},get next(){return points?.[count]},get light(){return light}}
}


