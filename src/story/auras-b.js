// Hand-drawn elemental responses for the second half of the collection.
// One event tracks a single contact point. All motion follows e.t, so
// skipped frames, camera changes, pauses and restarts do not move the ink.
const {sin,cos,PI,min,max,abs,hypot,atan2}=Math,TAU=PI*2;
const dark='#12191c',paper='#fffcec',hot='#ffda75',jade='#86edd4';
const noise=new Float32Array(512);
for(let i=0;i<noise.length;i++)noise[i]=abs(sin(94.81*i+635.32)*91561.17)%1;
const r=i=>noise[i&511],sat=x=>min(1,max(0,x)),out=x=>1-(1-sat(x))**3;
const pos={x:0,y:0,z:0};
function fill(c,col,a){
 c.fillStyle=col;c.globalAlpha=sat(a);c.fill()
}
function rim(c,col,w,a){
 c.strokeStyle=col;c.globalAlpha=sat(a);c.lineWidth=w;c.stroke()
}
function dab(c,x,y,rx,ry,col,a,t=0){
 c.beginPath();c.ellipse(x,y,rx,ry,t,0,TAU);fill(c,col,a)
}
// Pointed brush stroke with an optional sliver of unpainted paper.
function brush(c,x,y,b,d,h,k,w,col,a,split=false){
 const f=w/(hypot(h-x,k-y)||1),nx=(y-k)*f,ny=(h-x)*f;
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(b+nx,d+ny,h,k);
 c.quadraticCurveTo(b-nx,d-ny,x,y);fill(c,col,a);
 if(split){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(b+nx*.47,d+ny*.47,h,k);
  rim(c,paper,.62,a*.78)
 }
}
function wedge(c,x,y,u,v,q,h,col,a){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineTo(q,h);c.closePath();fill(c,col,a)
}

// 干将. Two cast-bronze swallows leave different trails. The hotter trail
// opens first. Sparks ricochet forwards then curve back down under gravity.
function forge(c,u,e,a,low,base,flat,angle){
 const n=e.stage,sg=e.sign,seed=e.seed,heat=out(u*1.42),fade=1-u;
 const s=e.shape==='fan'?1.22:e.shape==='ring'?1.4:1;
 if(e.landed){
  c.save();c.translate(0,base);c.scale(1,flat);
  // A drop of hot metal splits into molten flecks at the foot of the mark.
  for(let j=0;j<(low?4:9);j++){
   const phi=2.397*j+.27*sg,v=(23+r(seed+j)*67)*heat;
   const x=v*cos(phi),y=v*sin(phi);
   brush(c,x*.29,y*.29,x*.65-3,y*.67,x,y,5+3*r(seed+8*j),j%2?'#a65321':'#1f6d61',a*.67);
   dab(c,x,y,1+4*r(seed+7*j),1.7,hot,a,phi)
  }
  c.restore()
 }
 c.rotate(angle*.52+sg*[.18,-.23,.06,-.31,.025][n]);
 for(let j=0;j<2;j++){
  const v=sat((u-.062*j)*1.09),f=out(v*1.55),side=j?-sg:sg;
  const turn=n===3?out((v-.31)*1.8):0;
  const x=28+f*(61+n*7)-turn*84,y=side*s*(34+45*f+26*turn);
  const left=(n===3?-157:-108)+v*116,base=-side*s*(81-75*v);
  const m=-24+f*9+turn*168,h=-side*(21+15*f-105*turn);
  const col=j?'#207363':'#a75324',light=j?jade:hot;
  brush(c,left,base,m,h,x,y,15,col,a*.29);
  brush(c,left+4,base+3,m,h+2,x,y,8.7,j?'#123d37':'#71320e',a*.92,true);
  brush(c,left-7,base-4,m,h-2,x,y,4,light,a*.96);
  if(!low)for(let k=0;k<3;k++){
   const d=(k-1)*7;
   brush(c,left-k*6,base-d,m,h+2*d,x-d,y,d===0?1:1.7,k===2?dark:col,a*.82)
  }
  const spread=1.2-.38*v+.24*cos(v*12+j);
  c.save();c.translate(x,y);c.rotate(atan2(y-h,x-m));
  const feather=1+.07*n;
  c.scale(feather,feather*spread);
  for(let i=-1;i<=1;i+=2){
   c.beginPath();c.moveTo(7,0);c.quadraticCurveTo(-5,i*17,-26,i*24);
   c.quadraticCurveTo(-13,i*10,-13,i*5);c.lineTo(-5,0);fill(c,col,a);
   brush(c,4,0,-4,i*14,-26,i*24,2.3,light,a);
   brush(c,-4,0,-17,i*2,-27,i*9,3.5,dark,a)
  }
  brush(c,-19,1,-7,-3,11,0,7,dark,a,true);
  dab(c,3,-1,1.15,1.15,light,a);c.restore()
 }
 if(!e.landed)return;
 const q=a*sat((.38-u)*3.2);
 brush(c,-31,3,2,-5,74,0,14,hot,q*.73);
 brush(c,-6,32,2,5,6,-39,7,paper,q);
 for(let j=0;j<(low?8:18);j++){
  const k=seed+13*j,v=heat*(.5+r(k)),x=v*(r(k+1)*141-26);
  const y=-v*(34+r(k+2)*88)+(1-fade*fade)*u*115+19*sin(j);
  const m=2+r(k+3)*2.3;
  dab(c,x,y,m,.95,j%3?hot:'#9a4325',a,atan2(y-22,x));
  if(!low&&j%3===0)brush(c,x*.68,y*.75,x*.92,y*.81,x,y,1.4,'#b26925',a*.88)
 }
}

// 莫邪. A broken crescent closes on the mark. Five-petalled plum blossoms
// separate, fold and fall inward with the receding ink.
function eclipse(c,u,e,a,low,base,flat){
 const sg=e.sign,k=e.seed,n=e.stage,drain=1-(n===2?u:u*u);
 const x=sg*(23+16*sin(PI*u)),y=-12+u*13;
 const R=(25+25*out(5*u)+n*2.7)*drain;
 if(e.landed){
  c.save();c.translate(0,base);c.scale(1,flat);
  for(let j=0;j<(low?5:11);j++){
   const phase=TAU*r(k+j)+u*sg,dist=r(k+40+j)*75*out(u*6)*drain;
   dab(c,dist*cos(phase),dist*sin(phase),13+r(k+13+j)*37,11+r(k+36+j)*14,
       j%3?'#48254d':'#201324',a*(.13+.22*u),phase)
  }
  c.restore()
 }
 c.save();c.translate(x,y);c.rotate(sg*(u*1.6-.65));c.scale(sg,1);
 const arc=(n===3?1.83:2.25)+u*.55;
 c.beginPath();c.arc(0,0,R,-arc,arc);
 c.bezierCurveTo(R*1.15,R*1.24,R*1.15,-R*1.24,R*cos(arc),-R*sin(arc));
 fill(c,'#291433',a*.91);
 c.beginPath();c.arc(0,0,R,-arc,arc);rim(c,'#cd73d4',3.5,a);
 c.beginPath();c.arc(0,0,R+1.3,-1.94,.95);rim(c,'#f8d9ff',1.6,a);
 for(let j=0;j<(low?2:5);j++){
  c.beginPath();c.arc(0,0,R+6+r(k+6*j)*21,-2+j*2.29-u*2,-.38+j*2.29-u*2);
  rim(c,j%2?'#773d8c':dark,1.9-.21*j,a*.73)
 }
 if(n===3){
  c.beginPath();c.arc(-R*.3,0,R*.75,2.33-u,4.13+u);rim(c,'#291433',6,a*.8);
  rim(c,'#dc97ea',1.59,a)
 }
 c.restore();
 const count=low?8:13+n;
 for(let j=0;j<count;j++){
  const z=k+19*j,w=sat(u*(1.15+r(z)*.35)-r(z+3)*.16);
  const phi=j*2.41+sg*((n===2?3.5:1.64)*w+2.32*w*w),rad=(61+62*r(z+1))*(1-w*w);
  const petal=2.9+5.8*r(z+2);
  c.save();c.translate(x+rad*cos(phi),y+rad*sin(phi)*.78+(n===4?134*u-57:0));c.rotate(phi+u*2.6);
  if((!low||n===4)&&j%3===1){
   for(let i=0;i<5;i++){
    c.rotate(TAU/5);dab(c,petal*.71,0,petal*.74,petal*.43,i%2?'#b576b0':'#782f74',a)
   }
   dab(c,0,0,1.89,1.89,paper,a)
  }else{
   brush(c,-petal*2,0,petal,-petal,petal*1.4,petal,petal*1.6,
         j%3===0?'#311538':'#a95ca7',a,true)
  }
  c.restore()
 }
 if(e.landed){
  const d=a*sat(2-6*u);
  brush(c,-38,sg*27,-3,3,41,-sg*30,5.7,'#fff2fc',d);
  for(let j=0;j<6;j++){
   const d=R*(1.24+.3*r(k+j)),phi=TAU*r(k+15*j)+sg*u*3;
   dab(c,x+cos(phi)*d,y+sin(phi)*d,1+r(k+4*j)*3,2,'#241325',a*.76,phi)
  }
 }
}

// 鱼肠. Razor-thin black and cinnabar scales ride a low, one-way wake.
function shoal(c,u,e,a,low,angle,reach,base,flat){
 const f=out(u*1.63),sg=e.sign,k=e.seed;
 const cold='#2c141e',red='#b0202f',lit='#ff7378';
 if(e.landed){
  c.save();c.translate(0,base);c.scale(1,flat);c.rotate(atan2(sin(angle),cos(angle)*flat));
  for(let j=-1;j<=1;j+=2){
   brush(c,-83*f,31*f*j,37*f,7*j,93*f,0,4,red,a*.74);
   if(!low)brush(c,-48*f,34*f*j,24*f,13*j,62*f,4*j,1.61,cold,a*.8)
  }
  c.restore()
 }
 c.rotate(angle+[.35,-.074,-.61,.28,0][e.stage]);
 if(e.stage===0)c.scale(.76,1);
 if(e.stage===2)c.translate(-3,17);
 const length=min(162,max(76,reach*(e.stage===1?.87:.67)));
 const x=-length+u*u*(length+45),q=44+(e.stage===4?163:72+e.stage*10)*f;
 const y=-9*sg*sin(PI*u),curve=(e.shape==='arc'?23:9)*sg*(1-u);
 if(e.stage===1||e.stage===3){
  const separate=e.stage===1?15:41;
  brush(c,x,sg*separate,13,curve+separate*sg,q-15,y,6.7,cold,a*.81);
  brush(c,x,sg*separate-4,17,curve+separate*sg,q-1,y,3.1,lit,a)
 }
 brush(c,x,0,7,curve,q,y,24,cold,a*.24);
 brush(c,x+12,2,10,curve-1,q+12,y,13.5,'#171820',a);
 brush(c,x-7,-1,-2,curve-3,q+27,y,5.8,red,a);
 brush(c,x+17,1,12,curve-1,q+8,y,1.76,'#ffb09b',a);
 for(let i=-1;i<=1;i+=2){
  const tip=q-19,base=tip-65+21*u;
  const dy=i*(i===sg?1:.66),high=(e.stage===3?68:33+e.stage*3)*(1-u*.69)*dy;
  c.beginPath();c.moveTo(tip,y);c.quadraticCurveTo(base+41,y+high*.68,base-15,y+high);
  c.lineTo(base+2,y+high*.46);c.lineTo(base-1,y+high*.28);c.lineTo(base+19,y);
  fill(c,i===sg?red:cold,a*.78);
  for(let j=0;j<(low?2:4);j++){
   const h=high*(1-.148*j);
   brush(c,base-15+j*4,y+h,base+19,y+h*.62,tip-10*j,y,1.85,j===0?lit:paper,a*.73)
  }
  brush(c,x+5*jitter(k+i),14*i,6,curve+29*i,q+5,y,1.05,red,a*.92)
 }
 for(let j=0;j<(low?4:7);j++){
  const v=q-26-11*j;
  if(v<x+6)break;
  c.beginPath();c.moveTo(v-10,y-7);c.quadraticCurveTo(v+2,y,v-10,y+7);
  rim(c,j%2?lit:paper,1.24,a*.87)
 }
 if(!e.landed)return;
 const d=a*sat(1.2-3*u);
 brush(c,9,34,-5,3,-7,-26,7.5,paper,d);
 for(let j=0;j<(low?6:13);j++){
  const t=k+j*9,X=f*(64+102*r(t)),Y=sg*(r(t+2)-.5)*f*122+12*u*u;
  dab(c,X,Y,2+6*r(t+1),.6+1.6*r(t+3),j%3===0?dark:red,a,atan2(Y,X))
 }
}
const jitter=n=>r(n)-.5;

// 纯钧. Frost runs across the ground before the prisms break through.
// One path per branching network keeps its fine veins cheap to draw.
function frost(c,u,e,a,low,base,flat){
 const k=e.seed,n=e.stage,sg=e.sign;
 const ice='#c1f4ff',steel='#406987',white='#f8ffff';
 if(e.landed){
  c.save();c.translate(0,base);c.scale(1,flat);
  const count=low?4:7;
  c.beginPath();
  for(let i=0;i<count;i++){
   const phi=TAU*i/count+.37*sg+.4*jitter(k+i),dx=cos(phi),dy=sin(phi);
   const len=(77+40*r(k+3*i))*out(3.1*u-.26*r(k+i));
   c.moveTo(0,0);c.lineTo(len*dx,len*dy);
   for(let j=0;j<(low?2:5);j++){
    const q=18+j*12,h=min(16+18*r(k+i+j),len-q);
    if(h<=0)break;
    const angle=phi+(j%2?1:-1)*1.05;
    c.moveTo(q*dx,q*dy);c.lineTo(q*dx+h*cos(angle),q*dy+h*sin(angle))
   }
  }
  rim(c,steel,3,a*.65);rim(c,ice,1.36,a);
  c.restore();
  const icy=e.shape==='line',crystals=low?3:n===2||n===4?6:4;
  for(let j=0;j<crystals;j++){
   const side=j%2?-sg:sg,delay=icy?.068:.029;
   const p=out((u-j*delay)*5+.21)*(1-.53*out((u-.64)*2));
   if(p<.04)continue;
   const d=icy?(j-1)*39:side*(21+j*11);
   const x=d,y=base+flat*jitter(k+j+7)*27;
   const w=(9+r(k+j+8)*8)*p,H=(j?50+r(k+7*j)*52:110+9*n)*p;
   const tip=x+(icy?17:side*(28+5*j))*p,t=y-H;
   // A translucent core, a steel-blue face and one sharp silver edge.
   const b=x+(tip-x)*.62,L=b-w,R=b+w*.85,h=t+.26*H;
   c.beginPath();c.moveTo(x-w*.81,y);c.lineTo(L,h);c.lineTo(tip,t);
   c.lineTo(R,h+H*.21);c.lineTo(x+w,y);c.closePath();
   fill(c,'#8ac4db',a*.64);rim(c,steel,1.37,a*.99);
   wedge(c,L,h,tip,t,x-w*.68,y,steel,a*.82);
   wedge(c,tip,t,R,h+H*.21,x+w*.37,y,white,a*.97);
   wedge(c,x-w*.5,y,b,h+H*.13,x+w,y,'#6298bc',a*.78);
   brush(c,x-19,y,L,h,tip,t,2.35,white,a);
   brush(c,x-32,y,x,y-4,x+34,y,6,white,a)
  }
  // The low-lying bank follows the impact and disperses in streaks.
  for(let j=0;j<(low?2:5);j++){
   const x=jitter(k+5*j)*112+u*sg*28,y=base-8-31*r(k+11*j)*u;
   brush(c,x-64,y,x,y-17,x+69,y+8,14+11*r(k+6*j),j%2?ice:white,a*.55)
  }
 }
 for(let j=0;j<(low?6:13);j++){
  const b=k+8*j,q=out(u*1.72),x=jitter(b)*214*q;
  const y=-q*(37+r(b+1)*92)+(1.5-r(b+3))*125*u*u;
  const d=3+5*r(b+2);
  wedge(c,x-3,y,x+d,y-d*1.7,x+1,y+3,j%3?white:steel,a)
 }
 if(u<.28){
  const shine=a*(1-u/.28);
  brush(c,-71,14,0,-1,79,-16,14,steel,shine*.82);
  brush(c,-71,14,0,-1,79,-16,8,white,shine);
  brush(c,-12,-31,-3,0,8,27,6,ice,shine)
 }
}

// 承影. Steam-thin bamboo wash coils upwards, broken into a front
// brush edge and a much lighter return. Leaves retain a fading echo.
function wind(c,u,e,a,low,base,flat){
 const n=e.stage,sg=e.sign,k=e.seed,sweep=out(1.41*u),ring=e.shape==='ring';
 const pine='#155949',ink='#123e36',leaf='#57a46d';
 const radius=(ring?93:n===2?59:75)+sweep*29,h=base*.75;
 if(e.landed){
  c.save();c.translate(0,base);c.scale(1,flat);
  c.beginPath();c.arc(0,0,radius*.86,sg*u*6,sg*u*6+3.71);
  rim(c,pine,2.4,a*.57);c.restore()
 }
 c.save();c.scale(sg,1);
 c.rotate(n===2?-.38:n===1?.25:-.12);
 const loops=ring?4:n===2?2:3;
 for(let j=0;j<loops;j++){
  const y=h+13-j*34-sweep*57,side=j%2?-1:1,w=radius*(.75+.12*j);
  const edge=side*w,z=(n===1?47:32)*side+j*6;
  const x0=-edge+23*sin(j+u*6),x1=edge+22*cos(j+u*5);
  brush(c,x0,y,0,y+z,x1,y-26,21,leaf,a*.21);
  brush(c,x0,y,0,y+z,x1,y-26,j%2?3:6.7,j%2?leaf:ink,a*.89,true);
  brush(c,x0+7,y-8,-5,y+z-6,x1+10,y-22,2.6,'#b6ffd8',a);
  if(!low)brush(c,x0,y+7,15,y+z+11,x1-6,y-24,1.6,pine,a*.81)
 }
 c.restore();
 if(n===2)for(let j=0;j<3;j++){
  const y=j*16-25;
  brush(c,-142+u*154,y,-7,y-17,sweep*161,y-27,5.2-j*1.52,j?pine:jade,a*.67,true)
 }
 if(e.landed&&n===2&&u<.52){
  const flash=a*(1-u/.52),l=25+u*110;
  c.save();c.rotate(-.22);
  brush(c,-l*1.4,0,0,-2,l,0,13,'#48c99d',flash);
  brush(c,-l*1.8,0,0,0,l*1.4,0,5.4,'#f3fff8',flash);
  brush(c,3,-l*.72,0,0,-3,l*.9,3.4,'#edfff0',flash);
  dab(c,0,0,6.4,6.4,'#f5ffef',flash,0);c.restore()
 }
 const count=low?7:11+n;
 for(let j=0;j<count;j++){
  const z=k+j*9,w=sat(u*(1+r(z)*.36)-r(z+1)*.14);
  const phase=j*2.38+sg*(w*4.6+w*w);
  const dist=radius*(.52+r(z+2)*.69),s=10+r(z+3)*12;
  const y=n===2?-w*(38+72*r(z+6)):h-r(z+4)*93-w*(62+66*r(z+6));
  const px=n===2?(dist*cos(phase)+76)*out(w*1.86):cos(phase)*dist,py=y+sin(phase)*dist*.38;
  if(!low&&j%3!==1){
   const past=phase-sg*.61;
   brush(c,cos(past)*dist,y+13+sin(past)*dist*.38,px+sin(phase)*sg*dist*.24,
         py+6,px,py,6,pine,a*.35)
  }
  c.save();c.translate(px,py);c.rotate(phase+j+w*4);
  brush(c,-s,0,-s*.45,-s*.41,s,1,s*.45,j%3?pine:leaf,a,true);
  if(j%3===0)brush(c,-s,0,-s*.53,-s*.86,s,1,2.1,jade,a)
  c.restore()
 }
}

const probe={x:0,y:0,z:0};
export function drawB(c,screen,e,low){
 if(e.ix<5||e.ix>9||e.t<0||e.t>=e.life)return;
 // The boss is 1.46× taller. Lift the impact towards his sternum while
 // leaving the ground contact at his feet and the attack origin at the hand.
 const delta=(e.size||1)-1,height=1.03+.8*delta;
 const o=screen(e.to,height),feet=screen(e.to,.04),h=screen(e.from,1.03);
 if(o[2]>1)return;
 pos.x=e.to.x+.5;pos.y=e.to.y;pos.z=e.to.z;
 probe.x=e.to.x;probe.y=e.to.y;probe.z=e.to.z+.5;
 const px=screen(pos,height),pz=screen(probe,height);
 const meter=2*hypot(px[0]-o[0],pz[0]-o[0]);
 if(!(meter>.2))return;
 const finish=e.stage===4,lean=low||finish;
 const scale=meter*(finish?.0098:.0086+e.stage*.0008)*(1+.22*delta);
 const dx=o[0]-h[0],dy=o[1]-h[1],angle=atan2(dy,abs(dx));
 const base=(feet[1]-o[1])/scale,flat=max(.32,min(.87,2*hypot(px[1]-o[1],pz[1]-o[1])/meter));
 const u=e.t/e.life,a=c.globalAlpha*(e.landed?1:.56)*(finish?.61:1)*sat((1-u)*2.1);
 c.save();c.translate(o[0],o[1]);c.scale(dx<0?-scale:scale,scale);
 c.lineJoin=c.lineCap='round';
 switch(e.ix){
  case 5:forge(c,u,e,a,lean,base,flat,angle);break;
  case 6:eclipse(c,u,e,a,lean,base,flat);break;
  case 7:shoal(c,u,e,a,lean,angle,hypot(dx,dy)/scale,base,flat);break;
  case 8:frost(c,u,e,a,lean,base,flat);break;
  case 9:wind(c,u,e,a,lean,base,flat)
 }
 c.restore()
}
