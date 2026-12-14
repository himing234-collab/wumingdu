// All strokes use the simulation clock. The brush has no history to clear on
// restart and never creates textures, DOM elements, filters or particle objects.
const {PI,sin,cos,min,max,hypot,abs}=Math, TAU=2*PI;
const seeds=new Float32Array(512);
for(let i=0;i<512;i++)seeds[i]=abs(sin((i+1)*37.317)*28349.38)%1;
const rnd=n=>seeds[n&511],sat=n=>max(0,min(1,n)),ease=u=>1-(1-sat(u))**3;
const ink='#161d21',gold='#cd9036',light='#fff2bb',milk='#fffdf0';
const scratch={x:0,y:0,z:0};
function point(screen,p,x,z,h=0){
 scratch.x=p.x+x;scratch.y=p.y;scratch.z=p.z+z;
 return screen(scratch,h)
}
function meter(screen,p,scale){
 const q=screen(p),a=point(screen,p,1,0),b=point(screen,p,0,1);
 return max(scale*25,min(155*scale,hypot(a[0]-q[0],b[0]-q[0])))
}
function line(c,color,w){
 c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function fill(c,color){c.fillStyle=color;c.fill()}
function dot(c,x,y,a,b,color,rot=0){
 c.beginPath();c.ellipse(x,y,a,b,rot,0,TAU);fill(c,color)
}
function nib(c,x,y,m,n,X,Y,w,col){
 const d=hypot(X-x,Y-y)||1,ox=(Y-y)*w/d,oy=(x-X)*w/d;
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m+ox,n+oy,X,Y);
 c.quadraticCurveTo(m-ox,n-oy,x,y);fill(c,col)
}

// The split halo opens towards the ground to keep the attack cue visible.
function crown(c,x,y,m,t,charge,low){
 c.save();c.translate(x,y+.18*m);c.scale(m,m);
 const r=.86+.042*sin(t*2.1)+charge*.096;
 c.globalAlpha=.63+charge*.34;
 for(let i=0;i<5;i++){
  const a=PI*.834+i*.83+sin(t*.94)*.13,b=a+.37+.33*rnd(i+8);
  c.beginPath();c.arc(0,0,r,a,b);line(c,'#f7e6bd9c',.068+i%3*.009);
  line(c,ink,.032+i%3*.009);
  c.beginPath();c.arc(0,0,r+.068,a+.11,b+.07);line(c,charge?'#ac3125':'#44362b',.014);
  if(low&&i%2)continue;
  c.save();c.rotate(a+.18);c.translate(r,0);c.rotate(PI/4);
  c.fillStyle=ink;c.fillRect(-.044,-.044,.088,.088);
  c.fillStyle=charge?'#fbad48':'#b24a32';c.fillRect(-.021,-.021,.042,.042);c.restore()
 }
 for(let i=0;i<(low?5:10);i++){
  const k=i*7,f=(rnd(k)+t*(.74+.43*rnd(k+2)))%1;
  const a=PI*(1.04+.92*rnd(k+1)),x=r*cos(a),y=r*sin(a);
  const dx=.117*sin(t*5+k),h=(.14+.62*charge)*f;
  c.globalAlpha=(.35+.58*charge)*sin(PI*f);
  nib(c,x,y,x+dx,y-.44*h,x+dx*.52,y-h,.07+.053*charge,ink);
  if(charge>.25)dot(c,x+dx*.62,y-h-.075,.014,.039,'#be3921',.32)
 }
 c.restore()
}
function demon(c,screen,a,t,m,low){
 if(!a.hp||a.kind==='dummy'||a.model?.visible===false)return;
 const boss=a.kind==='boss',elite=a.kind==='elite';
 const charge=a.a==='warn'?.34+.66*sat(a.t/a.dur):a.a==='strike'?sat(1-a.t*6):0;
 const k=(a.id+3)*29,phase=t*(boss?1.4:.76)+k;
 const s=a.size,p=a.at||a.p;
 const head=a.model?.userData?.nodes?.head?.matrixWorld?.elements;
 const ch=cos(a.heading),sh=sin(a.heading);
 let eye,side=0;
 if(head){
  const dx=head[12]+.182*head[0]+.119*head[4],dz=head[14]+.182*head[2]+.119*head[6];
  const dy=head[13]+.182*head[1]+.119*head[5];
  eye=point(screen,p,s*(ch*dx+sh*dz),s*(ch*dz-sh*dx),s*dy);
  side=ch*head[0]+sh*head[2]
 }else eye=screen(p,s*1.68);
 if(eye[2]>1)return;
 m*=s;
 const x=eye[0],y=eye[1];
 if(boss)crown(c,x,y,m,t,charge,low);
 for(let j=0;j<(boss?(low?5:10):low?1:elite?4:2);j++){
  const id=k+j*4,f=(phase*.79+rnd(id))%1,sign=(j+a.id)%2?1:-1;
  const dx=m*sign*(.31+.31*rnd(id+2)+f*.26),dy=m*(.71-f*(1.04+.54*rnd(id+1)));
  const b=m*(.012+.029*rnd(id+3))*(boss?1.14:.88);
  c.globalAlpha=sin(f*PI)*(.45+.41*charge);
  dot(c,x+dx+sin(phase+j)*.07*m,y+dy,b,b*(1.2+f*2.2),charge&&j%3===2?'#982816':ink,.45*sign)
 }
 // A narrow glint at the actual face joint, rather than a screen-space icon.
 if(charge||boss||elite){
  c.globalAlpha=.38+.6*charge;
  const dir=side<0?1:-1,w=m*(.143+charge*.398);
  nib(c,x-dir*.08*m,y,x+w*dir*.27,y-.023*m,x+dir*w,y-.09*m-.032*m*sin(phase*8),m*(.038+.035*charge),'#ad2013');
  if(charge)dot(c,x,y,m*.048,m*.015,'#ffce79',-.1*dir)
 }
 c.globalAlpha=1
}

function slip(c,screen,h,t,m,gear,amount){
 const dash=h.a==='dash',weight=dash?1:min(1,h.runWeight||h.move||0);
 if(!h.hp||weight<.06||!amount)return;
 const d=dash?h.evade:h.d,p=h.at||h.p;
 if(!d)return;
 const len=(dash?min(4,h.t*18+.24):1.3)*weight;
 for(let i=0;i<(dash?5:2);i++){
  const side=(i%2?1:-1)*(.17+.071*i),drift=.17*sin(t*7+i),l=len*(.68+rnd(i+15)*.49);
  const a=point(screen,p,-d.z*side,d.x*side,.095+i*.071);
  const b=point(screen,p,-.6*l*d.x-d.z*(side+drift),-.6*l*d.z+d.x*(side+drift),.11);
  const q=point(screen,p,-l*d.x-d.z*side*1.64,-l*d.z+d.x*side*1.64,.18+drift);
  c.globalAlpha=(dash?.88:.55)*weight*amount;
  nib(c,a[0],a[1],b[0],b[1],q[0],q[1],m*(dash?.062:.031),i%2?milk:gear===1?'#b47848':gear===2?'#716e9b':h.tint||'#437783')
 }
 c.globalAlpha=1
}

function counter(c,screen,e,m,u,low){
 const a=screen(e.from,1.08),b=screen(e.to,1.23);
 const dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy)||1;
 const x=a[0]+dx*min(.6,m*.72/len),y=a[1]+dy*min(.6,m*.72/len);
 const alpha=sat((1-u)*1.64),q=ease(u);
 c.globalAlpha=alpha;
 if(e.type==='reply'){
  c.save();c.translate(b[0],b[1]);c.rotate(Math.atan2(dy,dx)+(dx<0?.78:-.78));
  const reach=m*(.34+q*1.43);
  nib(c,-reach,.29*m,0,-m*.23,reach,-m*.17,.201*m*(1-u),'#92662bc4');
  nib(c,-reach,.29*m,0,-m*.23,reach,-m*.17,.133*m*(1-u),milk);
  nib(c,-reach*.67,.39*m,0,-m*.15,reach*.82,-m*.08,.031*m,light);
  c.restore()
 }else{
  for(let i=0;i<3;i++){
   const r=m*(.19+q*(.58+.078*i)),a=e.seed+q+i*2.12;
   c.beginPath();c.arc(x,y,r,a,a+1.65);
   line(c,ink,m*(.08-.041*u));line(c,gold,m*.039);line(c,light,m*.015)
  }
 }
 const px=e.type==='ward'?x:b[0],py=e.type==='ward'?y:b[1];
 for(let i=0;i<(low?11:22);i++){
  const k=e.seed+i*3,a=i*2.4+rnd(k),r=q*m*(.31+1.17*rnd(k+1));
  const dx=r*cos(a),dy=r*sin(a),w=m*(.009+.022*rnd(k+2));
  c.globalAlpha=alpha*sat((1-u)*3-rnd(k));
  dot(c,px+dx,py+dy+m*u*u*.61,w*(1+6*(1-u)),w,i%5===0?ink:i%2?gold:milk,a)
 }
 c.globalAlpha=1
}

// One long-necked crane, built from two moving wings, narrow legs and a
// bent neck. The downstroke is quicker than the restrained upstroke.
function crane(c,x,y,m,angle,phase,dark){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(m,m);
 const wing=sin(phase)*.35+.79,body=dark?ink:milk;
 for(let i=-1;i<=1;i+=2){
  const w=wing*(i<0?.92:1);
  c.beginPath();c.moveTo(.21,0);
  c.quadraticCurveTo(.08,i*.53*w,-.21,i*.68*w);
  c.quadraticCurveTo(-.37,i*.87*w,-.97,i*1.08*w);
  c.lineTo(-.67,i*.77*w);c.lineTo(-.95,i*.84*w);
  c.lineTo(-.68,i*.61*w);c.lineTo(-.81,i*.62*w);
  c.quadraticCurveTo(-.44,i*.39*w,-.23,0);
  fill(c,ink);line(c,dark?'#f6d999':'#c29945',.023);
  if(!dark){
   c.beginPath();c.moveTo(.19,0);c.quadraticCurveTo(.03,i*.59*w,-.22,i*.66*w);
   c.lineTo(-.58,i*.79*w);c.lineTo(-.43,i*.49*w);c.lineTo(-.58,i*.51*w);
   c.quadraticCurveTo(-.33,i*.27*w,-.23,0);fill(c,milk)
  }
  nib(c,-.09,0,-.66,i*.04,-1.13,i*.103,.038,ink)
 }
 c.beginPath();c.moveTo(.08,0);c.bezierCurveTo(.37,0,.49,-.072,.72,0);
 line(c,ink,.115);line(c,body,.067);
 dot(c,-.068,0,.38,.122,body);dot(c,.72,0,.103,.072,ink);
 dot(c,.72,-.044,.058,.036,'#c44b24');
 nib(c,.76,0,.84,.012,1.109,.01,.052,gold);c.restore()
}
function gather(c,screen,e,m,u,low){
 const p=e.from,a=screen(p,.82);
 for(let i=0;i<(low?13:25);i++){
  const k=e.seed+i*4,f=sat((u-rnd(k)*.27)/.7),angle=i*2.39+f*.47;
  if(!f||f>=1)continue;
  const r=(1-f*f)*(1.7+3.2*rnd(k+2));
  const pos=point(screen,p,r*cos(angle),r*sin(angle),.13+.69*f);
  const x=pos[0],y=pos[1],dx=x-a[0],dy=y-a[1],w=m*(.022+.096*rnd(k+1));
  c.globalAlpha=sin(f*PI)*.94;
  nib(c,x,y,x-dy*.21+dx*.08,y+dx*.21+dy*.08,x-dy*.31+dx*.45,y+dx*.31+dy*.45,w,i%3?ink:gold);
  dot(c,x,y,w*.58,w*.51,i%3?ink:milk)
 }
 c.globalAlpha=1
}

// The leading edge reaches the damage radius on the same tick as the hit.
// Short, broken ridges leave the centre and a third of the horizon clear.
function flood(c,screen,e,m,u,low){
 const p=e.from,grow=sat(e.t/.28),r=7.4*(grow*(2-grow)+.08*sat((e.t-.28)/.51));
 const alpha=sat((1-u)*2.15)*sat(u*14),n=low?5:8;
 const center=screen(p);
 // A pair of long dry-brush sweeps underneath the shorter foamy ridges.
 // The separate white strand is only on the wave crest, never over the hero.
 for(let k=0;k<2;k++){
  const start=k*PI+u*.43-.73;
  for(let j=0;j<(low?3:5);j++){
   const radius=r*(.93-.084*j+.04*sin(k*3+j));
   const f=alpha*(j===0?.39:j===1?.64:j===2?.88:.25);
   const span=1.48+.92*rnd(e.seed+k*13+j);
   c.beginPath();
   const segments=low?13:22;
   for(let l=0;l<=segments;l++){
    const b=l/segments,a=start+.16*j+b*span;
    const dist=radius*(1-.17*(1-b)**2+.036*sin(b*6.28))+.071*grow*sin(PI*b)*rnd(l+12*j);
    const v=point(screen,p,dist*cos(a),dist*sin(a),.07+.2*b);
    c.lineTo(v[0],v[1])
   }
   for(let l=segments;l>=0;l--){
    const b=l/segments,a=start+.16*j+b*span;
    const dist=radius*(1-.17*(1-b)**2+.036*sin(b*6.28))-(j===1?.66:j===2?.17:.39)*sin(PI*b)*grow*(1+.41*rnd(l+31*j));
    const v=point(screen,p,dist*cos(a),dist*sin(a),.07+.2*b);
    c.lineTo(v[0],v[1])
   }
   c.globalAlpha=f;fill(c,j===2?milk:j===3?gold:ink)
  }
 }
 for(let i=0;i<n;i++){
  const k=i*14+e.seed,angle=TAU*i/n+.092*sin(i+e.seed)+.12*u;
  const arc=TAU/n*(.65+.48*rnd(k)),radius=r*(.86+.14*rnd(k+3));
  const start=point(screen,p,radius*cos(angle),radius*sin(angle),.06);
  const back=start[1]<center[1];
  const mid=angle+.5*arc,base=point(screen,p,radius*cos(mid),radius*sin(mid));
  const crest=.23+.44*rnd(k+8);
  for(let layer=low?0:1;layer>=0;layer--){
   c.beginPath();c.moveTo(start[0],start[1]);
   let lastX=start[0],lastY=start[1];
   for(let j=1;j<=18;j++){
    const b=j/18,a=angle+arc*b,peak=sin(PI*b)*grow*(1-.52*u);
    const ridge=max(0,1-abs(b-crest-.13*layer)*3.1);
    const h=(.35+(back?3.62:1.76)*(.21*rnd(k+j)+ridge*.72+.14*sin(13*b+k)))*peak;
    const dist=radius+(.37+.31*layer)*peak;
    const v=point(screen,p,dist*cos(a),dist*sin(a),h*(1+layer*.41));
    const x=v[0]+m*h*.31,y=v[1];
    c.quadraticCurveTo(lastX,lastY,.5*(x+lastX),.5*(y+lastY));
    lastX=x;lastY=y
   }
   c.quadraticCurveTo(base[0],base[1],start[0],start[1]);c.closePath();
   c.globalAlpha=alpha*(layer?.21:.45+.21*rnd(k+6));fill(c,ink)
  }
  c.globalAlpha=alpha*.8;
  const end=point(screen,p,radius*cos(angle+arc),radius*sin(angle+arc),.05);
  const peak=point(screen,p,radius*1.056*cos(mid),radius*1.056*sin(mid),.16);
  nib(c,start[0],start[1],peak[0],peak[1],end[0],end[1],m*.43*grow,ink);
  nib(c,start[0],start[1],peak[0],peak[1],end[0],end[1],m*.164*grow,i%3?milk:gold);
  for(let j=0;j<(low?4:10);j++){
   const id=k+j*7,a=angle+arc*rnd(id),dist=radius*(1.015+.19*rnd(id+3));
   const v=point(screen,p,dist*cos(a),dist*sin(a),.14+2.12*rnd(id+4)*sin(PI*u));
   const size=m*(.019+.088*rnd(id+2))*alpha;
   dot(c,v[0],v[1],size*1.28,size*.64,j%3?ink:gold,a-.31);
   if(!low&&j%2){
    const dx=m*(.15+.6*rnd(id+2)),dy=m*.29;
    nib(c,v[0]-dx,v[1]+dy,v[0]-.41*dx,v[1]+dy*.17,v[0],v[1],size*.6,ink)
   }
  }
 }
 for(let i=0;i<(low?5:9);i++){
  const k=e.seed+7*i,angle=i*2.4+.48;
  const f=sat((u-.018*(i%4))*1.18),a=angle+.63*f;
  const dist=.66+(4.65+3.25*rnd(k))*ease(f*.73);
  const h=.54+(1.17+1.52*rnd(k+1))*sin(f*2.35);
  const v=point(screen,p,dist*cos(a),dist*sin(a),h);
  const q=point(screen,p,(dist+.35)*cos(a+.05),(dist+.35)*sin(a+.05),h+.12);
  c.globalAlpha=sat(f*6)*sat((1-u)*3.1);
  const sz=m*(i%4===0?1.09:.52+.36*rnd(k+4))*(1-.22*f)*(.28+.72*sat(f*4.5));
  crane(c,v[0],v[1],sz,Math.atan2(q[1]-v[1],q[0]-v[0]),k+f*8,i%3===2)
 }
 c.globalAlpha=1
}

export function drawBrush(ctx,screen,hero,foes,events,clock,scale,settings,low,gear){
 const m=meter(screen,hero.at||hero.p,scale);
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const a of foes)demon(ctx,screen,a,clock,m,low);
 slip(ctx,screen,hero,clock,m,gear,sat((settings.trail??70)/65));
 for(const e of events){
  if(e.t<0||e.t>=e.life)continue;
  const f=e.t/e.life;
  if(e.type==='ward'||e.type==='reply')counter(ctx,screen,e,m,f,low);
  if(e.type==='ascend')gather(ctx,screen,e,m,f,low);
  if(e.type==='flood')flood(ctx,screen,e,m,f,low)
 }
 ctx.restore()
}
