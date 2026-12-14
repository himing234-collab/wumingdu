// Contact accents for the first five relics. Time comes from the attack in
// the 120 Hz simulation. Patient ink stains outlive the shorter contact edge.
const {sin,cos,min,max,hypot,PI}=Math,tau=2*PI;
const sat=x=>max(0,min(1,x)),out=x=>1-(1-sat(x))**3;
const rng=new Float32Array(1024);
for(let s=3841027,i=0;i<rng.length;i++){
 s^=s<<13;s^=s>>>17;s^=s<<5;rng[i]=(s>>>0)/4294967296
}
const rand=i=>rng[i&1023],ivory='#fffae6',charcoal='#171922';
const point={x:0,y:0,z:0};
function colour(c,col,a){
 c.globalAlpha=sat(a);c.fillStyle=col;c.fill()
}
function pen(c,col,w,a){
 c.globalAlpha=sat(a);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function fleck(c,x,y,w,h,angle,col,a){
 c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);colour(c,col,a)
}
function dart(c,x,y,X,Y,w,col,a,bend=0){
 const d=hypot(X-x,Y-y)||1,dx=(y-Y)/d,dy=(X-x)/d;
 const m=x+(X-x)*.34+dx*bend,n=y+(Y-y)*.34+dy*bend;
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m+dx*w,n+dy*w,X,Y);
 c.quadraticCurveTo(m-dx*w,n-dy*w,x,y);colour(c,col,a)
}
// Reuse three small washes. Dynamic concentric gradients can stall the
// first GPU draw when a new gradient program is compiled mid-battle.
const washes=new Map();
for(const col of ['#d48b24','#f67214','#7761f6']){
 const paper=document.createElement('canvas');paper.width=paper.height=96;
 const ctx=paper.getContext('2d',{willReadFrequently:true});
 const g=ctx.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,col);g.addColorStop(.33,col+'80');g.addColorStop(1,col+'00');
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96);washes.set(col,paper)
}
function halo(c,x,y,r,co,a){
 c.globalAlpha=sat(a);c.drawImage(washes.get(co),x-r,y-r,r*2,r*2)
}
// 轩辕. A solar aperture is struck into the paper. Four thunder-scroll
// corners split from their seat as the gilded paper fragments rise away.
function imperial(c,e,u,k,A,low,F){
 const j=e.stage,s=e.seed*31,p=out(u*3.6),start=out(u*6),end=sat(1-u*1.09);
 const umber='#794216',ochre='#d48b24',gold='#ffda68';
 if(e.landed&&j<4){
  c.save();c.translate(F.x,F.y);c.scale(k,F.flat*k);
  const r=19+105*out(u*1.55);
  for(let i=0;i<3;i++){
   c.beginPath();c.ellipse(0,0,r,r,0,tau*i/3+u,tau*i/3+u+1.91);
   pen(c,umber,6*end+.5,A*.43);pen(c,gold,2.8*end+.34,A*.96)
  }
  c.restore();
  // Layered ridges. The tips form before the wash at their feet.
  c.save();c.translate(F.x,F.y);c.scale(k,k);
  for(let i=0;i<2+j;i++){
   const x=(i%2?1:-1)*(41+rand(i+s)*41)*p;
   const h=(19+rand(i+s+6)*27+3*j)*p*end;
   c.beginPath();c.moveTo(x-36,2);c.lineTo(x-17,-h*.43);c.lineTo(x-10,-h*.4);
   c.lineTo(x,-h);c.lineTo(x+5,-h*.81);c.lineTo(x+8,-h*.83);c.lineTo(x+16,-h*.32);c.lineTo(x+34,2);
   colour(c,i%2?umber:'#48331d',A*.55);pen(c,gold,1.2,A);
   dart(c,x,-h,x-15,0,3,ivory,A*.75,-4)
  }
  c.restore()
 }
 c.save();c.translate(0,-u*u*38);c.scale(k,k);
 const r=12+p*31+u*14;
 halo(c,0,0,61,ochre,A*.6);
 for(let i=0;i<3;i++){
  c.beginPath();c.arc(0,0,r+i*4,.22+i*tau/3+u*.46,2+i*tau/3+u*.46);
  pen(c,umber,3.8-i,A*.84);pen(c,i===2?ivory:gold,2.25-i*.7,A)
 }
 c.save();c.rotate((j%2?.785:0)+e.sign*.24*(p-.6));
 for(let i=0;i<4;i++){
  c.rotate(PI/2);
  const d=8+29*p+u*28;
  c.beginPath();c.moveTo(d-23,d);c.lineTo(d,d);c.lineTo(d,d-22);c.lineTo(d-13,d-22);c.lineTo(d-13,d-10);c.lineTo(d-7,d-10);c.lineTo(d-7,d-15);
  pen(c,umber,5.8,A);pen(c,gold,2.8,A);pen(c,ivory,.76,A);
  if(!low)dart(c,d+7,d-25,d+8,d+18,2.5,ochre,A)
 }
 c.restore();
 const core=(11+4*start)*end+.2;
 fleck(c,0,0,core,core,0,'#f1a029',A);
 fleck(c,-1,-1,.79*core,.79*core,0,ivory,A);
 for(let i=0;i<8;i++){
  const a=PI*i/4,q=core*(i%2?2.45:5.2)+6;
  dart(c,0,0,cos(a)*q,sin(a)*q,3*end,ivory,A*end)
 }
 for(let i=0;i<(low?5:10)+j;i++){
  const b=i*5+s,f=sat((u-.12*rand(b))*1.1),d=(54+rand(b+1)*57)*out(2*f),a=2.4*i;
  const x=d*cos(a),y=d*sin(a)*.68-f*f*54;
  c.save();c.translate(x,y);c.rotate(2*f+a);c.scale(.6+rand(b+2)*.79,.45+.8*rand(b+3));
  c.globalAlpha=A*sin(PI*f);c.fillStyle=i%3?ochre:umber;c.fillRect(-3,-6,6,12);
  c.fillStyle=ivory;c.fillRect(-2,-5,2,6);c.restore()
 }
 c.restore()
}

// 湛卢. Preserve clear pockets between the dark back of a crest, the
// thin silver surface and its falling foam. Drops follow individual arcs.
function swell(c,u,a,flip,w,h,low){
 const roll=out(u*2.9),mouth=9*sin(u*5);
 c.save();c.scale(w*flip,h);
 c.beginPath();c.moveTo(-94,29);
 c.bezierCurveTo(-19,42,26,24,42,-12);
 c.bezierCurveTo(64,-71,30-mouth,-76,13-mouth,-48);
 c.bezierCurveTo(17,-98,95,-94,82,-16);
 c.bezierCurveTo(70,49,-11,58,-94,29);
 colour(c,'#115189',a*.69);pen(c,'#133e60',1.7,a);
 c.beginPath();c.moveTo(-89,31);c.bezierCurveTo(-20,53,61,34,57,-34);
 c.quadraticCurveTo(57,-64,36,-66);
 c.bezierCurveTo(111,-52,51,88,-89,31);colour(c,'#63bbdc',a*.84);
 c.beginPath();c.moveTo(-84,34);c.bezierCurveTo(2,56,84,30,75,-43);
 pen(c,'#143a5b',3,a*.8);pen(c,'#beeafd',1.2,a);
 c.beginPath();c.moveTo(-69,30);c.bezierCurveTo(37,42,79,-64,30,-59);
 pen(c,'#d8f6ff',2,a);
 for(let i=0;i<(low?3:6);i++){
  const d=i*.204;
  dart(c,4+16*i,40-i*4,82-39*d,-57+27*d,2.7-i*.28,i%2?'#c6f6ff':'#1e598a',a,45-i*7)
 }
 // Torn crest. Smaller wavelets break at slightly different phases.
 c.beginPath();c.moveTo(72,-67);c.quadraticCurveTo(33,-101,13-mouth,-48);
 c.lineTo(25-mouth,-54);c.lineTo(22-mouth,-44+roll*14);c.lineTo(30,-53);
 c.quadraticCurveTo(31,-64,39,-50);c.lineTo(38,-62);c.lineTo(48,-53);
 c.lineTo(49,-64);c.lineTo(67,-43);c.lineTo(62,-60);c.lineTo(76,-51);
 colour(c,'#e6f9ff',a);pen(c,'#33799c',.86,a);
 for(let i=0;i<4;i++){
  const x=14+i*12-mouth*.7;
  dart(c,x+5,-71+i,x-8,-45+i*3+u*9,4,ivory,a,6)
 }
 c.restore()
}
function sea(c,e,u,k,A,low,F){
 const j=e.stage,s=e.seed*37,rise=out(u*3.5),h=.25+rise*(1-u*u);
 const sweep=e.sign||1;
 if(e.landed){
  c.save();c.translate(F.x,F.y);c.scale(k,k*F.flat);
  for(let i=0;i<3;i++){
   const f=sat(1.22*u-.1*i),r=8+out(f*.95)*(100+15*i);
   if(f<=0)continue;
   c.beginPath();c.arc(0,0,r,-1.42*i,4.92-1.42*i);
   pen(c,'#195d89',5.2*(1-f)+.34,A*.47);pen(c,'#e9ffff',2.3*(1-f)+.35,A)
  }
  c.restore()
 }
 c.save();c.scale(k*sweep,k);c.translate(14*rise,u*26);
 c.rotate((j===2?-.37:j===1?.15:-.07)+.19*u);
 const width=.5+.64*rise;
 if(j===1||j===3)swell(c,u,A*.67,-1,width*.8,h*.72,low);
 if(j===2){
  c.save();c.rotate(.84);c.translate(-41*rise,28*rise);
  swell(c,u,A*.67,-1,width*.58,h*.66,true);c.restore()
 }
 swell(c,u,A,1,width,h*(j===2?1.21:.96),low);
 if(!low){
  for(let i=0;i<7;i++){
   const x=14+6*i-44*u+5*rand(s+i),y=(-63-23*rand(s+i+7))*h+47*u*u;
   dart(c,x+4,y,x-4,y-9-7*rand(s+i+8),3.3,i%2?'#29628d':'#e0faff',A*sat(u*6),-2)
  }
 }
 for(let i=0;i<(low?10:24)+j;i++){
  const b=i*5+s,f=sat((u-rand(b+1)*.18)*1.22);
  if(!f||f===1)continue;
  const x=32*rise+(rand(b)-.45)*201*f,y=-24*rise-(46+146*rand(b+3))*f+191*f*f;
  const z=1+2.5*rand(b+2),a=A*sat(f*6);
  fleck(c,x,y,z*.72,z*1.43,-(x-24)/57,'#184568',a);
  fleck(c,x-.28*z,y-.41*z,z*.5,z*.86,-(x-24)/57,'#dfffff',a)
 }
 c.restore()
}


// 赤霄. The flame front is a group of unequal, forked licks. Height
// accelerates through each lick. A cooling soot fringe stays behind.
function tongue(c,width,height,bend,phase,a){
 const top=-height,b=width,hook=bend*.66,w=sin(phase)*b*.53;
 c.beginPath();c.moveTo(-b,0);
 c.bezierCurveTo(-b*1.6,top*.19,-b*.71+w,top*.26,-b*.98+w,top*.53);
 c.lineTo(-b*.31+w,top*.39);
 c.bezierCurveTo(b*.04+w,top*.68,bend*1.28,top*.69,bend,top);
 c.bezierCurveTo(bend+.52*b,top*.84,hook+b,top*.68,hook+.46*b,top*.57);
 c.quadraticCurveTo(hook+b,top*.65,hook+b*1.15,top*.73);
 c.bezierCurveTo(hook+1.28*b,top*.45,b*2.1,top*.34,b,0);
 c.quadraticCurveTo(0,b*.68,-b,0);colour(c,'#a51916',a);
 c.beginPath();c.moveTo(-b*.87,-1);
 c.bezierCurveTo(-b*.93,top*.25,.59*w,top*.33,hook+b*.1,top*.76);
 c.bezierCurveTo(hook+.4*b,top*.59,-.32*b,top*.36,b*.97+w*.62,top*.44);
 c.quadraticCurveTo(1.21*b+w*.73,top*.15,.45*b,2);
 colour(c,'#fa5617',a);
 c.beginPath();c.moveTo(-.6*b,0);
 c.quadraticCurveTo(-.71*b,top*.28,.6*w,top*.46);
 c.quadraticCurveTo(0,top*.22,.66*b,top*.27);
 c.quadraticCurveTo(.59*b,top*.06,0,2);
 colour(c,'#ffbd31',a);
 dart(c,-.26*b,1,.2*b,top*.27,b*.52,'#fff4b3',a,-w*.52)
}
function blaze(c,e,u,k,A,low,F){
 const j=e.stage,s=e.seed*65,spread=out(u*3.4),lift=u*u;
 if(e.landed){
  c.save();c.translate(F.x,F.y);c.scale(k,k*F.flat);
  dart(c,-78*spread,-13,72*spread,3,27,'#8c2612',A*.39,-13);
  dart(c,-59*spread,-3,70*spread,8,22,'#ce4510',A*.62,9);
  for(let i=0;i<5;i++){
   const x=rand(i+s)*121-58;
   dart(c,x-36,15-i*7,x+47,12-i*7,5,i%2?charcoal:'#d63a0e',A*.51,4*sin(i))
  }
  c.restore()
 }
 c.save();c.scale(k,k);
 c.translate(14*spread,30-44*lift);c.rotate(j===2?-.11:j===3?.23:-.22);
 const count=3+(j>=1?1:0)+(j>=3?1:0);
 if(!low)for(let i=0;i<4;i++){
  const x=(i-1.4)*36*spread,liftOff=57+118*u*u;
  dart(c,x-25,-18,x+22,-liftOff,12+rand(s+i)*17,'#382b29',.45*A*sin(PI*u),28*sin(6*u+i));
  dart(c,x,-16,x+13,-liftOff*1.05,2.4,charcoal,.57*A*sin(PI*u),-21)
 }
 const fuel=(1-u*u)*(.3+.7*spread);
 halo(c,0,-13,81,'#f67214',.8*fuel*A);
 // A single bent base ties the separate licks into a continuous slash.
 const w=spread*(count-1)*(j===3?21:16)+8;
 dart(c,-w*1.4,4,w*1.38,-4,28*fuel,'#8b1717',A,-13);
 dart(c,-w*1.32,6,w*1.18,-12,18*fuel,'#f15813',A,6);
 if(j===3)for(let side=-1;side<=1;side+=2){
  for(let i=0;i<4;i++){
   const x=side*(129-i*9)*spread,y=-74+21*i-42*lift;
   dart(c,side*28,7,x,y,16-i,'#a82512',A*.92,side*30);
   dart(c,side*28,7,x*.93,y+3,6-i,'#ff9e28',A,side*27)
  }
 }
 for(let i=0;i<count;i++){
  const r=i*5+s,f=rand(r+3),turn=i-(count-1)/2;
  const y=rand(r+2)*9-4;
  const x=(turn*(j===3?39:28)+13*f-7)*spread;
  const h=(60+68*rand(r))*fuel*(i%2?.54:1)*(j===2?1.19:1);
  c.save();c.translate(x,y);c.rotate(turn*.16*spread+sin(u*6+i)*.14);
  if(h>1)tongue(c,12+6*f,h,11+sin(i+u*12)*21,3*i+14*u,A);
  if(!low||i%2===0)dart(c,8,-h*.91,21*sin(i+u*7),-h*1.19-97*lift,
     3.8+3.4*f,'#ef4113',A*sat(6*u),10*cos(i+6*u));
  c.restore()
 }
 dart(c,-w*1.27,7,w*1.12,-5,11*fuel,'#ffc23e',A,9);
 dart(c,-w*.97,7,w*.84,0,5*fuel,'#fff5cc',A,5);
 for(let i=0;i<(low?13:26);i++){
  const b=s+i*9,f=sat((u-rand(b)*.19)*1.3);
  if(!f||f===1)continue;
  const x=(rand(b+1)-.43)*201*out(f*1.4)+10*sin(8*f+i),y=-(31+rand(b+2)*142)*f+67*f*f*f;
  const col=f<.31?'#fff6a1':f<.5?'#ffac35':f<.72?'#d53413':charcoal;
  dart(c,x,y,x+3,y+6+rand(b+3)*14,1.3+rand(b+4)*3.9,col,A*sat(f*7),sin(i)*4)
 }
 c.restore()
}

// 泰阿. Fractures grow along uneven joints, followed by stepped, bevelled
// iron slabs. Free fragments return to the ground on a parabolic path.
function rock(c,x,y,angle,w,h,a,engrave){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h);
 c.beginPath();c.moveTo(-.68,0);c.lineTo(-1,-.77);c.lineTo(-.28,-1);
 c.lineTo(.77,-.93);c.lineTo(1,-.73);c.lineTo(.52,0);c.closePath();
 colour(c,'#222028',a);
 c.beginPath();c.moveTo(-1,-.77);c.lineTo(-.28,-1);c.lineTo(.77,-.93);
 c.lineTo(.44,-.81);c.lineTo(-.58,-.77);colour(c,'#d9c9a7',a);
 c.beginPath();c.moveTo(.44,-.81);c.lineTo(.77,-.93);c.lineTo(1,-.73);
 c.lineTo(.51,-.02);c.lineTo(.228,-.08);colour(c,'#635869',a);
 c.beginPath();c.moveTo(-.68,-.01);c.lineTo(-1,-.77);c.lineTo(-.58,-.77);c.lineTo(-.38,-.14);
 colour(c,'#aaa196',a*.67);
 if(engrave){
  dart(c,-.6,-.8,-.37,-.06,.12,'#c5a569',a,-.026);
  c.beginPath();c.moveTo(-.36,-.59);c.lineTo(-.12,-.69);c.lineTo(.25,-.59);c.lineTo(-.06,-.48);c.closePath();
  colour(c,'#e1b267',a);
  dart(c,-.06,-.51,-.26,-.12,.106,'#ffe7b0',a,.22)
 }
 c.restore()
}
function fracture(c,e,u,k,A,low,F){
 const j=e.stage,s=e.seed*39,spread=out(3*u);
 const x=e.landed?F.x:0,y=e.landed?F.y:0;
 c.save();c.translate(x,y);c.scale(k,k);
 c.save();c.scale(1,F.flat);
 if(e.landed){
  fleck(c,0,0,84*spread,68*spread,.28,'#493c3d',A*.29);
  const count=low?6:11;
  for(let i=0;i<count;i++){
   const b=i*7+s,r=spread*(81+rand(b)*91);
   c.save();c.rotate(i*tau/count+rand(b+4)*.3);
   const dy=(rand(b+1)-.5)*r*.38;
   c.beginPath();c.moveTo(0,-3);c.lineTo(.34*r,dy);c.lineTo(.53*r,dy-8);
   c.lineTo(.72*r,dy*.74);c.lineTo(r,0);c.lineTo(.72*r,dy*.74+3);c.lineTo(.5*r,dy-4);
   c.lineTo(.31*r,dy+9);c.lineTo(0,7);colour(c,charcoal,A);
   dart(c,.52*r,dy-8,r*.4,dy-36,3.8,'#30282a',A);
   dart(c,0,0,.33*r,dy+2,1.87,'#d7b976',A);
   c.restore()
  }
 }
 c.restore();
 const impulse=out(u*5)*(1-sat((u-.38)*1.73)**2);
 const columns=j===1?3:j===3?4:2;
 for(let i=0;i<columns;i++){
  const side=i%2?-1:1,d=side*(31+24*(i>>1))*spread;
  const h=(i===0?93:i===1?65:41)*impulse;
  if(h>.2)rock(c,d,0,side*(.25+rand(s+i)*.36)+.04*u,11+rand(s+i+7)*13,h,A,true)
 }
 for(let i=0;i<(low?7:16);i++){
  const b=i*4+s,t=sat((u-rand(b)*.11)*1.18);
  if(!t||t===1)continue;
  const q=1+rand(b+2)*3.8;
  const X=(rand(b+3)-.5)*253*out(t),Y=-4*t*(1-t)*(23+rand(b+1)*96)+F.flat*X*.38;
  rock(c,X,Y,t*8+i,q,q*2.33,A*sat((1-t)*8),false)
 }
 if(u<.31)for(let i=0;i<5;i++)dart(c,0,0,(i-1.9)*45*spread,-35-80*rand(i+s),7,'#f9d896',A*sat(1-u/.31),0);
 c.restore()
}

// 七星龙渊. A stepped leader opens an irregular channel. The return
// stroke reuses its exact shape, then dies away to a thin violet thread.
const stars=[0,0,39,-33,65,-34,91,-61,79,-103,126,-115,141,-84];
function bolt(c,x,y,X,Y,seed,t,a,w){
 if(t<=0||a<=0)return;
 const dx=X-x,dy=Y-y,n=6,p=sat(t)*n;
 c.beginPath();c.moveTo(x,y);
 let lastX=x,lastY=y;
 for(let i=1;i<=n;i++){
  const f=i/n,h=i===n?0:(rand(seed+i)-.5)*.32;
  const nextX=x+dx*f-dy*h,nextY=y+dy*f+dx*h;
  const q=sat(p-i+1);
  c.lineTo(lastX+(nextX-lastX)*q,lastY+(nextY-lastY)*q);
  if(q<1)break;
  lastX=nextX;lastY=nextY
 }
 pen(c,'#45319a',w*2.94,a*.33);
 pen(c,'#251962',w*1.67,a*.78);
 pen(c,'#9475ff',w,a);
 pen(c,'#f6f6ff',w*.48,a)
}
function storm(c,e,u,k,A,low,F){
 const s=e.seed*21,j=e.stage,reach=3+j;
 const hot=sat((u+.02)*6)*sat(1.7-u*3.06),power=.41+.59*hot;
 c.save();c.scale(k,k);
 const X=F.x/k,Y=F.y/k;
 if(e.landed){
  bolt(c,0,0,X,Y,s+200,u*7,A*power,1.3+hot*3);
  c.save();c.translate(X,Y);c.scale(1,F.flat);
  for(let i=0;i<(low?2:4);i++){
   const t=u-.081-i*.022,th=i*1.6+rand(s+i);
   bolt(c,0,0,cos(th)*92,sin(th)*92,s+i*13,t*7,A*sat(1.2-1.56*t),2.4)
  }
  c.restore()
 }
 c.save();c.rotate((j===1?.36:j===2?-.44:-.1)+.08*u);
 const grow=.88+.19*out(u*2),d=1.77+hot*3.5;
 for(let i=1;i<reach;i++){
  const b=i*2,x=stars[b-2]*grow,y=stars[b-1]*grow,X=stars[b]*grow,Y=stars[b+1]*grow;
  const f=u+.017-.044*(i-1),a=A*sat(1.58-f*1.65);
  if(f<=0)break;
  bolt(c,x,y,X,Y,s+132+i*11,f*12,a,d);
  if(f>.046&&(!low||i===1)){
   const side=i%2===0?-1:1;
   bolt(c,X,Y,X+(22+28*rand(i+s))*side,Y-35-rand(i+s+17)*34,s+i*7,(f-.046)*10,a*.83,d*.58)
  }
 }
 for(let i=0;i<reach;i++){
  const f=u+.02-.044*i;
  if(f<=0)continue;
  const x=stars[i*2]*grow,y=stars[i*2+1]*grow,r=(i===0?28:16)*sat(f*18)*(.25+.75*sat(1.22-f*1.72));
  if(i===0||i===reach-1)halo(c,x,y,2.37*r+.25,'#7761f6',A*.8);
  fleck(c,x,y,r*.42,r*.42,0,'#5336c4',A);
  fleck(c,x,y,r*.28,r*.28,0,'#ffd273',A*power);
  dart(c,x-r,y,x+r,y,r*.26,ivory,A);
  dart(c,x,y-r*1.46,x,y+r*1.46,r*.25,ivory,A)
 }
 c.restore();
 for(let i=0;i<(low?2:4);i++){
  const a=2.11+i*.82+rand(s+i)*.4,t=u-.036*i;
  const x=cos(a)*(72+rand(s+i)*42),y=sin(a)*92;
  bolt(c,0,0,x,y,s+50+i*13,t*10,A*sat(1.15-1.86*t),d*.74);
  if(!low)bolt(c,x,y,x*1.12+18,y*1.29,s+20+i*15,(t-.082)*10,A*sat(1-2*t),d*.39)
 }
 c.restore()
}

const accents=[imperial,sea,blaze,fracture,storm],scales=[.66,.82,.96,1.1,.87];
export function drawA(c,screen,e,low=false){
 const draw=accents[e.ix],u=sat(e.t/e.life);
 if(!draw||u>=1||e.t<0)return;
 const h=1.14*(e.size||1),hit=screen(e.to,h),foot=screen(e.to,0),caster=screen(e.from,h);
 if(hit[2]>1)return;
 // Horizontal world basis gives the on-screen scale even when the camera
 // rotates. Only ground marks are foreshortened. Keep the crests upright.
 point.x=e.to.x+1;point.y=e.to.y;point.z=e.to.z;
 const a=screen(point,h);
 point.x=e.to.x;point.z+=1;
 const b=screen(point,h),unit=hypot(a[0]-hit[0],b[0]-hit[0]);
 if(!(unit>.01))return;
 const flat=max(.29,min(.86,hypot(a[1]-hit[1],b[1]-hit[1])/unit));
 const side=caster[0]>hit[0]?-1:1,m=unit/100;
 const F={x:(foot[0]-hit[0])*side/m,y:(foot[1]-hit[1])/m,flat};
 const k=scales[e.stage]*(e.landed?1:.82);
 const A=c.globalAlpha*min(1,.75+u*6)*sat((1-u)*2.56)*(e.stage===4?.78:1)*(e.landed?1:.65);
 c.save();c.translate(hit[0],hit[1]);c.scale(side*m,m);
 c.lineCap='round';c.lineJoin='round';
 draw(c,e,u,k,A,low,F);
 c.restore()
}
