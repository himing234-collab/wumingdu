// Screen-space accents for the three swords. All phases use simulation time,
// so hit-stop also holds the embers, the tassel and the shape of a discharge.
const {sin,cos,PI,min,max,hypot}=Math, tau=PI*2;
const sample=new Float32Array(256);
for(let i=0;i<256;i++)sample[i]=Math.abs(sin(i*87.71+4.2)*43758.54)%1;
const rnd=i=>sample[i&255], sat=x=>max(0,min(1,x));
const pos={x:0,y:0,z:0};
function at(a,b,u){
 pos.x=a.x+(b.x-a.x)*u;pos.y=a.y+(b.y-a.y)*u;pos.z=a.z+(b.z-a.z)*u;
 return pos
}
function stroke(c,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function oval(c,x,y,w,h,color,angle=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fill()
}

// One small cached wash for each palette. No filters, blur passes or readbacks.
const washes=[];
function wash(c,x,y,w,h,id){
 let img=washes[id];
 if(!img){
  img=washes[id]=document.createElement('canvas');img.width=img.height=96;
  const b=img.getContext('2d'),g=b.createRadialGradient(48,48,1,48,48,48);
  g.addColorStop(0,['#ffd579f5','#faf5ff','#a4f2e9'][id]);
  g.addColorStop(.38,['#ff79136c','#7453eb72','#2198a04a'][id]);
  g.addColorStop(1,['#ff511000','#8248fb00','#22a9ae00'][id]);
  b.fillStyle=g;b.fillRect(0,0,96,96);
 }
 c.drawImage(img,x-w,y-h,2*w,2*h)
}
function lantern(c,x,y,m,t,seed){
 const phase=seed*.73+t*4;
 c.translate(x,y);c.rotate(.11*sin(phase));c.scale(m,m);
 const pulse=.86+.08*sin(t*17+seed)+.06*sin(t*26);
 wash(c,0,0,pulse,pulse,0);
 c.beginPath();c.moveTo(0,-.23);c.bezierCurveTo(-.17,-.48,.17,-.48,0,-.23);
 c.moveTo(0,.23);c.quadraticCurveTo(-.04,.34,-.09*sin(phase),.46);
 stroke(c,'#321919',.024);
 for(let i=-1;i<=1;i++){
  c.beginPath();c.moveTo(i*.015,.32);
  c.quadraticCurveTo(i*.045-.08*sin(phase),.49,i*.061-.15*sin(phase-.6),.62-i*.042);
  stroke(c,i?'#a32516':'#f35b23',.026)
 }
 oval(c,0,0,.248,.275,'#ce361d');stroke(c,'#2d1917',.034);
 oval(c,0,0,.19,.258,'#ff7824');oval(c,0,.015,.124,.219,'#ffdf72');
 for(let i=-2;i<=2;i++){
  c.beginPath();c.moveTo(.089*i,-.176);c.quadraticCurveTo(.145*i,0,.089*i,.176);
  stroke(c,'#87241980',.012)
 }
 for(const sign of [-1,1]){
  oval(c,0,.235*sign,.153,.047,'#311718');
  c.fillStyle='#fec262';c.fillRect(-.113,.224*sign,.226,.013)
 }
 oval(c,0,.025,.057,.115*pulse,'#fffde0',.15*sin(phase*4));
 oval(c,0,.335,.041,.038,'#f7ab31')
}

// Ink underpainting, hot flecks and longer falling shards share a burst.
function spray(c,x,y,m,u,seed,id,n){
 const reach=1-(1-u)**3,alpha=c.globalAlpha;
 for(let i=0;i<n;i++){
  const j=i*5+seed,a=i*2.4+.68*rnd(j),r=reach*m*(.35+.86*rnd(j+1));
  const dx=cos(a)*r,dy=sin(a)*r*.61-m*u*(1-u)*2.65*rnd(j+2);
  const size=m*(.009+.018*rnd(j+4))*(1-.63*u);
  c.globalAlpha=alpha*sat((1-u)*3-rnd(j+3));
  oval(c,x+dx,y+dy,size*(1+rnd(j+3)*5*(1-u)),size,
   i%4===0?'#1e191f':i%3===0?'#fff7d3':['#cf4018','#514daad','#16747c'][id],Math.atan2(dy,dx))
 }
 c.globalAlpha=alpha
}
function road(c,a,b,m,t,u,seed,low){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy);
 if(len<1)return;
 const n=min(low?18:34,Math.ceil(len*5/m)+5),alpha=c.globalAlpha;
 const nx=dy/len,ny=-dx/len;
 c.globalAlpha=alpha*sat((1-u)*4);
 // Drag a dry brush down the path, leaving irregular paper gaps at its edges.
 for(let j=0;j<(low?4:8);j++){
  const k=j+seed,d=m*(rnd(k)-.5)*.57,lo=rnd(k+6)*.19,hi=1-rnd(k+34)*.2;
  c.beginPath();c.moveTo(a[0]+lo*dx+nx*d,a[1]+lo*dy+ny*d);
  c.quadraticCurveTo(a[0]+.55*dx+nx*d*1.8,a[1]+.55*dy+ny*d*1.8,a[0]+hi*dx+nx*d,a[1]+hi*dy+ny*d);
  stroke(c,j%2?'#5f1b1125':'#f06c173c',m*(.032+.18*rnd(k+48)))
 }
 for(let i=0;i<n;i++){
  const k=i*4+seed,v=(i+rnd(k))/n,d=(rnd(k+1)-.5)*m*.82;
  const x=a[0]+dx*v+nx*d,y=a[1]+dy*v+ny*d;
  const f=(t*(1.55+rnd(k+3))+rnd(k+2))%1,w=m*(.042+.078*rnd(k));
  const h=m*(.14+.44*rnd(k+3))*sin(PI*f),drift=w*1.26*sin(k+t*9);
  oval(c,x,y,w*2,w*.56,'#45140c69',.4*sin(k));
  if(!low&&i%3===0)wash(c,x,y-h*.45,m*.48,m*.51,0);
  c.beginPath();c.moveTo(x-w,y);c.bezierCurveTo(x-w*1.7,y-h*.52,x+w*.55,y-h*.58,x+drift,y-h);
  c.bezierCurveTo(x+w*.52+drift,y-h*.42,x+w*1.48,y-h*.33,x+w,y);
  c.fillStyle='#de4019d9';c.fill();
  oval(c,x,y-h*.18,w*.39,h*.26,'#ffdf7e');
  oval(c,x+drift,y-m*(.2+.49*f*f),w*.14,w*.38*(1-f),'#f68e20',.4)
 }
}
function link(c,a,b,m,u,seed,bolt,low){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1;
 const n=bolt?min(26,8+Math.ceil(l/m*2)):20;
 const pulse=bolt?Math.floor(u*3)*29:0;
 c.beginPath();c.moveTo(a[0],a[1]);
 for(let i=1;i<=n;i++){
  const v=i/n,k=seed+i+pulse;
  const swing=bolt?(i===n?0:(rnd(k)-.5)*min(l*.18,m*.54)):sin(PI*v)*m*.12*sin(v*7+u*13);
  const x=a[0]+dx*v+dy/l*swing,y=a[1]+dy*v-dx/l*swing+(bolt?0:sin(PI*v)*m*.2);
  c.lineTo(x,y);
 }
 stroke(c,bolt?'#6745ee43':'#fb59154f',.172*m);
 stroke(c,bolt?'#302670':'#942411',.073*m);
 stroke(c,bolt?'#a9ceff':'#ff9a23',.044*m);
 stroke(c,'#fff9d9',.019*m);
 if(bolt){
  // Hairline forks break away from the bright channel at unequal angles.
  for(let i=2;i<n-1;i+=4){
   const v=i/n,k=seed+i+pulse,swing=(rnd(k)-.5)*min(l*.18,m*.54);
   const x=a[0]+dx*v+dy/l*swing,y=a[1]+dy*v-dx/l*swing;
   const side=(rnd(k+73)>.5?1:-1)*min((.28+.46*rnd(k+35))*m,.19*l);
   const ox=(dx*.36*Math.sign(side)+dy)*side/l,oy=(dy*.36*Math.sign(side)-dx)*side/l;
   c.beginPath();c.moveTo(x,y);c.lineTo(x+ox*.46-oy*.17,y+oy*.46+ox*.17);
   c.lineTo(x+ox*.63+oy*.07,y+oy*.63-ox*.07);c.lineTo(x+ox,y+oy);
   stroke(c,'#5b44ca76',.046*m);stroke(c,'#373276',.014*m)
  }
 }
 wash(c,b[0],b[1],m*.67,m*.67,bolt?1:0);
 if(!low)spray(c,b[0],b[1],m*.73,u,seed,bolt?1:0,10)
}
function ripple(c,x,y,m,u,seed,beat,low){
 const alpha=c.globalAlpha;
 for(let i=0;i<(beat?3:2);i++){
  const v=(u-i*.17)/(1-i*.17);
  if(v<=0)continue;
  const r=m*(beat?2.55:1.75)*(1-(1-v)**2),start=seed+i*2.03+v;
  c.globalAlpha=alpha*(1-v*v);
  c.beginPath();c.ellipse(x,y,r,.63*r,0,start,start+tau);
  stroke(c,beat?'#423765a6':'#145865bf',.037*m);
  for(let j=0;j<3;j++){
   const a=start+j*2.13;
   c.beginPath();c.ellipse(x,y,r,r*.63,0,a,a+1.17);
   stroke(c,beat?'#6061ab55':'#27a5ae70',m*(.05+.093*(1-v)));
   stroke(c,'#f6ffff',.022*m)
  }
 }
 c.globalAlpha=alpha;
 spray(c,x,y,m*(beat?2.1:1.72),u,seed,beat?1:2,low?12:26)
}

export function drawArts(ctx,screen,events,scale,settings,low){
 for(const e of events){
  const {type,from,to,t,life,seed}=e,u=sat(t/life);
  if(t<0||u>=1||type==='seal'||type==='aura')continue;
  const p=screen(to);pos.x=to.x+1;pos.y=to.y;pos.z=to.z;
  const q=screen(pos),m=max(25*scale,min(160*scale,hypot(q[0]-p[0],q[1]-p[1])));
  const c=ctx;
  c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=type==='flame'?1:sat((life-t)/min(.11,life*.36));
  if(type==='road')road(c,screen(from),p,m,t,u,seed,low);
  if(type==='thread'||type==='bolt'){
   const bolt=type==='bolt',y=bolt?1:1.55;
   link(c,screen(from,y),screen(to,y),m,u,seed,bolt,low)
  }
  if(type==='lantern'||type==='flame'){
   const flight=type==='flame',v=flight?sat(t/.32):1;
   const h=1.55+.07*sin(seed*.73+4*t),cur=screen(at(from||to,to,v),h+1.18*sin(v*PI)-.48*(1-v));
   if(flight&&settings.trail){
    c.beginPath();
    for(let i=8;i>=0;i--){
     const f=sat(v-i*.047),s=screen(at(from,to,f),h+1.18*sin(f*PI)-.48*(1-f));
     c.lineTo(s[0],s[1])
    }
    stroke(c,'#d1381a59',m*.14);stroke(c,'#ffdb72',m*.038)
   }
   if(flight&&v>.78)spray(c,cur[0],cur[1],m*.65,(v-.78)/.22,seed,0,low?6:11);
   if(!flight)wash(c,p[0],p[1],m*.85,m*.43,0);
   lantern(c,cur[0],cur[1],m,t,seed)
  }
  if(type==='bloom'){
   const [x,y]=screen(to,1.18-.67*u);
   wash(c,x,y,m*1.83,m*1.63,0);
   spray(c,x,y,m*2.05,u,seed,0,low?22:48);
   oval(c,x,y,m*.43*(1-u),m*.73*(1-u)**2,'#fff4b9',-.49)
  }
  if(type==='beat'||type==='tide')ripple(c,p[0],p[1],m,u,seed,type==='beat',low);
  c.restore()
 }
}
