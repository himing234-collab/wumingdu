// A single brush pass anchored to the foot of the caster or the strike.
// Distances are measured in hundredths of the projected effect radius.
// The indexed dabs stay attached to a stroke even on skipped frames.
const {PI,sin,cos,min,max,hypot,abs,atan2}=Math,TAU=2*PI;
const salt=new Float32Array(251);
for(let i=0;i<salt.length;i++)salt[i]=abs(sin((i+14)*37.133)*718.32)%1;
const rand=i=>salt[i%251],clamp=x=>min(1,max(0,x)),out=x=>1-(1-clamp(x))**3;
const paper='#fffbed',ink='#101c23',gilt='#f7c873';
const pt={x:0,y:0,z:0};
function measure(project,p,dx,dz){
 pt.x=p.x+dx;pt.z=p.z+dz;pt.y=p.y;
 return project(pt,.1)
}
function shade(c,col,a){
 c.globalAlpha=a;c.fillStyle=col;c.fill()
}
function rim(c,col,w,a){
 c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function dot(c,x,y,rx,ry,col,a,r=0){
 c.beginPath();c.ellipse(x,y,rx,ry,r,0,TAU);shade(c,col,a)
}
// A split, tapered brush. Both bristles bend toward the middle knot.
function stroke(c,x,y,m,n,q,r,w,col,a,fry=false){
 const d=hypot(q-x,r-y)||1,dx=(y-r)*w/d,dy=(q-x)*w/d;
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m+dx,n+dy,q,r);
 c.quadraticCurveTo(m-dx,n-dy,x,y);shade(c,col,a);
 if(fry){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m+dx*.49,n+dy*.49,q,r);
  rim(c,paper,min(w*.114,.55),a*.93);
  c.beginPath();c.moveTo(x+dx*.08,y+dy*.08);
  c.quadraticCurveTo(m+dx*1.3,n+dy*1.3,q,r);rim(c,col,.32,a*.99)
 }
}
function spray(c,u,col,lit,a,low,seed,flat){
 const n=low?12:24;
 for(let i=0;i<n;i++){
  const k=seed*13+i*5,v=clamp((u-rand(k)*.17)*1.22);
  if(!v||v>=1)continue;
  const phi=i*2.4+rand(k+1),r=out(v*.9)*(62+rand(k+2)*55);
  const x=r*cos(phi),y=flat*r*sin(phi)-sin(PI*v)*(5+36*rand(k+3));
  const b=.32+rand(k+4)*.89,o=a*sin(PI*v);
  dot(c,x,y,b,b*(1+3*(1-v)),i%3===0?ink:i%3===1?lit:col,o,phi+PI/2);
  if(!low&&i%4===1)dot(c,x*1.06,y*1.06,b*.42,b*.35,ink,o)
 }
}
// Scumbled ground shadows break up the bottom edges. Their brush fragments
// separate and fall out of register as the original mark dries.
function wash(c,u,col,a,low,f,seed){
 for(let j=0;j<2;j++){
  const start=PI*j-.85+u*.63+sin(seed)*.17;
  for(let k=0;k<(low?2:4);k++){
   const phi=start+k*.08,mag=68+k*6+u*7;
   const steps=low?11:21;
   c.beginPath();
   for(let i=0;i<=steps;i++){
    const b=i/steps,t=phi+1.65*b,r=mag+(3+rand(i+k*31)*6)*sin(b*PI);
    c.lineTo(r*cos(t),f*r*sin(t)+4*rand(i+4))
   }
   for(let i=steps;i>=0;i--){
    const b=i/steps,t=phi+1.65*b,r=mag-(4+rand(i+k*18)*12)*sin(b*PI);
    c.lineTo(r*cos(t),f*r*sin(t))
   }
   shade(c,k%3===0?ink:col,a*.18)
  }
 }
}

// 轩辕 · Dry-brush foothills, gold ridgelines and a rising sun.
function landscape(c,u,col,lit,a,low,f){
 const h=out(u*2.7),sun=sin(PI*clamp(u*1.15)),x=53+u*7,y=-(h*54+f*24+u*14);
 dot(c,x,y,16,16,'#df781a',a*.82);
 dot(c,x,y,14,14,lit,a*.71);
 c.beginPath();c.arc(x,y,19+sun*3,u+.12,u+4.86);rim(c,col,.47,a);
 for(let j=0;j<4;j++)stroke(c,x-26,y+3+j*4,x+8,y+1+j*4,x+34-j*6,y+3+j*4,1.63-j*.21,paper,a*.68);
 for(let sign=-1;sign<=1;sign+=2){
  c.save();c.scale(sign,1);
  for(let layer=low?1:2;layer>=0;layer--){
   const base=-f*(12+19*layer),peak=sign===1?71-layer*15:45+layer*15;
   c.beginPath();c.moveTo(12,base);
   for(let i=0;i<31;i++){
    const t=i/30,X=12+98*t,H=out((u-.035*(2-layer))*3.5);
    let q=max(0,1-abs(peak-X)/24, .625-abs(peak+26-X)/29,.75-abs(peak-17-X)/16);
    q*=.85+.34*rand(i+35*layer);
    c.lineTo(X,base-H*(q*44+rand(i+90)*7)*sin(PI*t)**.55)
   }
   c.lineTo(110,base);
   shade(c,layer===0?ink:col,a*(layer?.31:.61));
   rim(c,layer?col:lit,.72,a*.89);
   for(let k=0;k<(low?2:5);k++){
    const X=peak+k*2,Y=base-h*(32-k*4)*(.76+.28*rand(k+74));
    stroke(c,X,Y,X-7,base-10,X-22+k*3,base,2.1,k%2?paper:lit,a*.6)
   }
   for(let j=0;j<3;j++)stroke(c,6+j*18,base+j*2,54,base-3+j,123-j*11,base-1+j*2,2.35-j*.61,j===1?ink:paper,a*.92);
   if(!low)for(let j=0;j<12;j++){
    const s=rand(j+49*layer)*74+21,b=rand(j+3)*14;
    stroke(c,s,base-b,s-6,base-5,s-11,base,.41+rand(j+11)*2.19,ink,.32*a)
   }
  }
  c.restore()
 }
}

// 湛卢 · Folded breaker with white foam and wet brush veins.
function tide(c,u,col,lit,a,low,f){
 for(let i=0;i<3;i++){
  c.save();c.scale(i===1?-1:1,1);
  const t=out((u-i*.04)*2.8),h=i===0?1:i===1?.76:.52;
  c.translate((i===2?8:18)+u*10,(i===2?54:7)*f);c.scale(h,.08+h*t*.92);
  c.beginPath();c.moveTo(-13,0);
  c.bezierCurveTo(34,0,44,-16,52,-49);
  c.bezierCurveTo(58,-80,28,-90,19,-59);
  c.bezierCurveTo(29,-107,86,-91,88,-52);
  c.bezierCurveTo(78,-71,84,-28,106,-25);
  c.bezierCurveTo(75,4,23,12,-13,0);
  shade(c,col,a*.58);rim(c,ink,.52,a*.72);
  for(let j=0;j<(low?4:8);j++){
   const z=j*2.95;
   c.beginPath();c.moveTo(-8+z,1+j*.39);
   c.bezierCurveTo(41+z*1.42,-1,52+z,-39,53+z*.89,-52);
   c.bezierCurveTo(53+z*.8,-75-j*.85,31+z*.3,-80-z*.57,21+z*.14,-61-z*.75);
   rim(c,[lit,ink,paper][j%3],j%3===1?1.6:.77,a*(1-j*.057))
  }
  const top=sin(u*4);
  for(let j=0;j<(low?5:11);j++){
   const k=18+52*rand(j),b=rand(j+16)*22;
   const y=-63-21*sin((k-16)*.046);
   stroke(c,k+8,y+6,k-3,y-5-b*top,k-8-u*17,y+4-b*top,1+3*rand(10+j),j%2?paper:lit,a);
   dot(c,k-9-u*17,y+4-b*top,.85,.94,j%2?ink:col,a)
  }
  c.restore()
 }
}

// 赤霄 · Cinnabar plumes. The wrists sweep up first, the tips follow.
function phoenix(c,u,col,lit,a,low,f){
 const flare=out(u*3),lift=sin(PI*u),rise=14+22*lift+15*f;
 for(let side=-1;side<=1;side+=2){
  c.save();c.scale(side,1);
  for(let j=0;j<(low?6:10);j++){
   const k=j/(low?5:9),root=14+11*k,h=-rise+12*k;
   const y=-rise-45+72*k+21*sin(5.9*u-k*2.3),x=39+(78-42*k)*flare;
   stroke(c,root,h,55+28*k,h+24-38*k-36*lift,x,y,16-5*k,j%3===0?ink:col,a*.79,true);
   stroke(c,root,h,57+28*k,h+32-39*k-36*lift,x+7,y-4,4,k<.3?lit:'#ec6115',a)
  }
  for(let j=0;j<3;j++){
   const k=3*j;
   const end=40+j*11+14*sin(6*u+.9*j);
   c.beginPath();c.moveTo(7+k,-rise);c.bezierCurveTo(49+k,-37,111-k*2,8,end,26+41*f);
   c.bezierCurveTo(91-k*2,17,40,-34,7+k,-rise);shade(c,j===1?col:'#e75b14',a*.74);
   rim(c,j===1?ink:lit,.58,a*.95)
  }
  stroke(c,21,-rise,67,-31,94,18,2.2,lit,a*.96,true);
  c.restore()
 }
 const x=34+u*11,y=-rise-28-21*lift;
 c.beginPath();c.moveTo(14,-rise+4);c.bezierCurveTo(40,y+43,17,y-9,x,y);
 c.lineTo(x+12,y+4);c.bezierCurveTo(x-18,y,46,y+28,14,-rise+8);shade(c,col,a);rim(c,lit,.88,a);
 dot(c,x-2,y+1,4,3,col,a);
 dot(c,x-1,y+1,.86,.94,paper,a);
 stroke(c,x-3,y,22,y+3,8,y-14,3,col,a);
 stroke(c,x-9,y+3,21,y-1,-7,y+1,1.45,lit,a);
 stroke(c,17,-rise+1,-4,-rise-16,-20,-rise,1.4,lit,a*.54)
}

// 泰阿 · The ground heaves, fissures split, flakes of gilt lift off.
function cliffs(c,u,col,lit,a,low,f){
 const n=low?6:10;
 for(let i=0;i<n;i++){
  const phi=TAU*(i+(low?.1:.02))/n,h=sin(phi),r=68+17*rand(i+6),v=out((u-i%3*.05)*4.1);
  if(h<0&&abs(cos(phi))<.22)continue;
  const x=r*cos(phi),y=r*h*f,w=6+11*rand(i+11),z=(h>0?24:53)*(.52+.63*rand(i))*v;
  if(v===0)continue;
  const m=x*(1+.33*v),top=y-z;
  c.beginPath();c.moveTo(x-w,y);c.lineTo(m-w*.53,top+6);c.lineTo(m+w*.72,top);
  c.lineTo(x+w,y);c.lineTo(x,y+w*.44);c.closePath();
  shade(c,ink,a*.64);rim(c,lit,.65,a);
  c.beginPath();c.moveTo(x,y+w*.44);c.lineTo(m,top+3);c.lineTo(m+w*.72,top);c.lineTo(x+w,y);
  shade(c,col,a*.68);
  stroke(c,x-2,y,m-3,top+12,m,top+3,2.6,lit,a,true);
  c.beginPath();c.moveTo(x*.37,y*.37);c.lineTo(x*.63,y*.52-4);
  c.lineTo(x*.61+5,y*.71);c.lineTo(x,y);c.lineTo(x*1.26,y*1.11);c.lineTo(x*1.34,y*1.38);
  rim(c,ink,1.61,a*.77);rim(c,gilt,.36,a);
  for(let j=0;j<(low?2:5);j++){
   const l=i*6+j,x2=x+(rand(l)*2-1)*26,y2=y-sin(PI*u)*(18+52*rand(l+33)),b=rand(l+98)*3;
   c.beginPath();c.moveTo(x2-b,y2-b);c.lineTo(x2+b,y2-3*b);c.lineTo(x2+.6*b,y2+b);
   shade(c,j%3===0?lit:ink,a)
  }
 }
}


// 七星龙渊 · Seven flares trail the head of a curling ink dragon.
const pole=[-95,-69,-62,-83,-33,-73,-10,-53,35,-63,61,-28,16,-17];
function dragon(c,u,col,lit,a,low,f){
 const x=66+26*out(u*1.48),y=-38-sin(u*3.5)*26;
 for(let j=0;j<6;j++){
  const z=j*3-8;
  c.beginPath();
  c.moveTo(-78,-25+z*.22);c.bezierCurveTo(-142,37+z*.56,37,99*f+z,77,16+z);
  c.quadraticCurveTo(105+z*2,-8,x,y);
  rim(c,j%3===0?lit:j%3===1?ink:col,j%3===0?.97:4.13,a*.73)
 }
 for(let j=0;j<8;j++){
  const l=rand(j+60);
  stroke(c,-78,-25,-97+j,-23+j,-119+31*l,-14-43*l,2.5,j%2?col:lit,a,true)
 }
 c.save();c.translate(x,y);c.rotate(-.48+u*.87);
 stroke(c,6,10,-4,-17,-37,-7,15,ink,a,true);
 for(let j=0;j<(low?4:7);j++){
  stroke(c,-8,-6,3+j*4,-35+j*6,28+j*2,-12+j*7,5,j%2?col:ink,a*.86,true);
  stroke(c,-12,-3,-10-j,-32+j*7,19,-24+j*4,1.3,lit,a)
 }
 stroke(c,-7,2,-18,-3,-35,-2,5,col,a);
 dot(c,-12,-6,3.6,2.14,lit,a,-.39);dot(c,-13,-6,.78,1.67,ink,a,-.27);
 for(let i=0;i<3;i++){
  stroke(c,-28+5*i,-6,-26+5*i,-4,-25+5*i,-3,2.7,paper,a)
 }
 c.beginPath();c.moveTo(-9,-9);c.lineTo(-5,-21);c.lineTo(2,-24);c.lineTo(6,-34);
 c.moveTo(-5,-21);c.lineTo(-11,-31);
 rim(c,ink,2.75,a);rim(c,lit,.96,a);
 c.beginPath();c.moveTo(-24,-4);c.bezierCurveTo(-61,-38,-38,33,-78,12);rim(c,lit,.96,a);
 c.restore();
 for(let j=0;j<7;j++){
  const i=j*2,v=out((u-j*.045)*9),sx=pole[i],sy=pole[i+1]*.85-f*24-11;
  if(!v)continue;
  if(i){
   const X=pole[i-2],Y=pole[i-1]*.85-f*24-11;
   c.beginPath();c.moveTo(X,Y);c.lineTo(X+(sx-X)*v,Y+(sy-Y)*v);
   rim(c,col,1.94,a*.71);rim(c,lit,.83,a)
  }
  const r=3.32*v*(1+.3*sin(12*u+j));
  dot(c,sx,sy,r*2,r*2,col,a*.31);
  dot(c,sx,sy,r,r,lit,a);
  stroke(c,sx-r*3,sy,sx,sy,sx+r*3,sy,1.52,paper,a);
  stroke(c,sx,sy-r*4,sx,sy,sx,sy+r*4,1.91,paper,a)
 }
}

// 干将 · Twin bronze swallows in pursuit.
function swallows(c,u,col,lit,a,low,f){
 for(let side=-1;side<=1;side+=2){
  const p=u*3.55+2.42+(side<0?PI:0),r=84+12*sin(u*PI);
  const x=r*cos(p),y=f*r*sin(p)-27-17*sin(PI*u),d=atan2(f*cos(p),-sin(p));
  for(let j=0;j<(low?3:6);j++){
   const R=r-j*3,b=p-1-j*.17;
   c.beginPath();c.ellipse(0,y-f*r*sin(p),R,f*R,0,b,p);
   rim(c,j%3===0?lit:j%3===1?ink:col,j%3===0?.8:2,a*.67)
  }
  c.save();c.translate(x,y);c.rotate(d);
  const t=1+.4*sin(11*u+side*1.2);
  for(let j=-1;j<=1;j+=2){
   c.save();c.scale(1,j*t);
   c.beginPath();c.moveTo(8,0);c.quadraticCurveTo(4,15,-23,25);
   c.quadraticCurveTo(-11,15,-14,10);c.lineTo(-19,13);c.lineTo(-13,4);c.lineTo(-20,6);
   c.lineTo(-7,0);shade(c,ink,a);rim(c,lit,.52,a);
   stroke(c,5,1,1,9,-19,22,4,col,a,true);
   stroke(c,-6,0,-16,0,-36,12,3,ink,a);
   c.restore()
  }
  dot(c,-1,0,13,4.5,col,a);dot(c,11,0,4.1,3.1,ink,a);dot(c,12,-1,.66,.67,lit,a);
  stroke(c,13,0,18,0,22,-1,2.17,lit,a);c.restore()
 }
}

// 莫邪 · A thin moon, plum blooms and drifting petals.
function blossom(c,u,col,lit,a,low,f){
 const x=-62+u*13,y=-35-19*out(u*2)-27*f;
 c.beginPath();c.arc(x,y,24,-1.34,3.83);
 c.bezierCurveTo(x-30,y+12,x+22,y+28,x+24*cos(-1.34),y+24*sin(-1.34));
 shade(c,col,a*.81);rim(c,lit,.83,a);
 const rise=out(u*2.6);
 for(let j=0;j<2;j++){
  c.save();if(j)c.scale(-1,1);
  c.translate(11,j?13*f:0);c.scale(j?.74:1,j?.63:1);
  const q=86+8*sin(PI*u);
  stroke(c,7,13,75,16,q,-67*rise,6,ink,a,true);
  stroke(c,55,-8,55,-34,30,-52*rise,2.95,col,a);
  stroke(c,73,-21,87,-29,106,-27*rise,1.87,ink,a);
  for(let i=0;i<5;i++){
   const bx=[30,48,71,94,88][i],by=[-50,-34,-18,-26,-56][i]*rise;
   const b=(i%2?6:11)*out((u-.033*i)*5);
   for(let k=0;k<5;k++){
    const l=k*TAU/5+i+.21*sin(9*u+i);
    dot(c,bx+.55*b*cos(l),by+.55*b*sin(l),.5*b,.39*b,k%3?col:lit,a,l);
    rim(c,lit,.32,a)
   }
   dot(c,bx,by,b*.124,b*.124,gilt,a)
  }
  c.restore()
 }
 for(let i=0;i<(low?7:14);i++){
  const X=rand(i)*180-90+34*u,Y=-38-74*rand(i+7)+115*u*u+7*sin(i+u*9);
  dot(c,X,Y,3.54,1.68,i%2?col:lit,a,i+u*4)
 }
}

// 鱼肠 · A koi breaks the surface, with a trailing pair on the finisher.
function koi(c,u,col,lit,a,low,f,skill){
 const n=skill?1:2;
 for(let j=0;j<n;j++){
  const p=3.79*u+1.83+j*PI,r=74+u*9,x=r*cos(p),y=f*r*sin(p)-16;
  for(let i=0;i<3;i++){
   c.beginPath();c.ellipse(0,-16,r-5*i,(r-5*i)*f,0,p-1.8+i*.35,p);
   rim(c,i===0?col:i===1?paper:ink,i===0?3:1,a*.7)
  }
  c.save();c.translate(x,y-13*sin(PI*u));c.rotate(atan2(f*cos(p),-sin(p)));
  const wave=sin(u*11+j)*7;
  for(let i=-1;i<=1;i+=2){
   stroke(c,-18,wave,-33,wave+4*i,-42,18*i+wave,8,i===1?lit:col,a,true);
   stroke(c,9,0,3,i*13,-8,i*15,7,lit,a,true)
  }
  c.beginPath();c.moveTo(-23,wave);c.bezierCurveTo(-4,-13,15,-14,22,0);
  c.bezierCurveTo(18,11,3,14,-23,wave);shade(c,j?col:ink,a);rim(c,paper,.74,a);
  stroke(c,-20,wave,-2,-6,19,-2,5,j?paper:lit,a,true);
  dot(c,12,2,3.8,4.1,lit,a);dot(c,17,-1,1.36,1.25,paper,a);
  for(let k=0;k<6;k++){
   c.beginPath();c.arc(k*3-8,1,3.7,1.78,4.41);rim(c,lit,.57,a)
  }
  c.restore()
 }
}

// 纯钧 · Transparent facets fold open to form an ice lotus.
function lotus(c,u,col,lit,a,low,f){
 const n=low?8:12;
 for(let i=0;i<n;i++){
  const angle=(i+.5)*TAU/n-.042+u*.08,back=sin(angle)<0,h=out((u-.038*(i%3))*3.47);
  const X=cos(angle),Y=sin(angle)*f,r=(i%2?76:101)*h;
  const tx=X*r,ty=Y*r-(back?43:12)*h,ox=-Y*19*h,oy=X*19*h;
  const x=tx*.22,y=ty*.22;
  const alpha=back&&abs(X)<.42?.42*a:a;
  c.beginPath();c.moveTo(x,y);c.lineTo(tx*.68+ox,ty*.66+oy);c.lineTo(tx,ty);
  c.lineTo(tx*.62-ox,ty*.62-oy);c.closePath();
  shade(c,col,alpha*.34);rim(c,paper,.82,alpha);
  c.beginPath();c.moveTo(x,y);c.lineTo(tx*.68+ox,ty*.66+oy);c.lineTo(tx,ty);
  shade(c,lit,alpha*.67);rim(c,col,.59,alpha);
  stroke(c,x,y,tx*.64,ty*.65,tx*1.11,ty*1.11,2.23,paper,alpha);
  if(!low)stroke(c,tx*.68+ox,ty*.66+oy,tx*.73,ty*.58,tx*.62-ox,ty*.62-oy,.98,paper,alpha)
 }
}

// 承影 · Bamboo emerges in two washes and dissolves into loose leaves.
function bamboo(c,u,col,lit,a,low,f){
 for(let i=0;i<(low?4:6);i++){
  const side=i%2===0?-1:1,x=side*(49+rand(i)*44),y=(41*rand(i+6)-14)*f;
  const ht=(58+47*rand(i+10))*out((u-.034*i)*3.1);
  c.save();c.translate(x,y);c.rotate(.41*side*(.25+rand(i+16)));
  for(let k=0;k<4;k++){
   const b=-ht*k*.25,e=b-ht*.244,w=3.82-.49*k;
   c.beginPath();c.moveTo(-w,b);c.lineTo(-w*.88,e);c.lineTo(w*.86,e);c.lineTo(w,b);
   shade(c,i%3?col:ink,a*.53);
   stroke(c,0,b,-1,(b+e)*.5,1,e,w*.57,lit,a*.83);
   stroke(c,-w*1.46,e,0,e-1.59,w*1.56,e,1.47,ink,a)
  }
  c.restore()
 }
 for(let k=0;k<(low?5:9);k++){
  const side=k%2===0?-1:1,X=side*(40+rand(k)*57),Y=-(25+81*rand(k+6))*out(u*2.7);
  const wind=sin(4*u+k);
  for(let j=0;j<5;j++){
   const d=side*(j*.62-1.14+wind*.37),l=11+21*rand(k*6+j);
   stroke(c,X,Y,X+l*sin(d)*.41-6,Y+l*cos(d)*.64,X+l*sin(d),Y+l*cos(d),4.8-j*.55,j%3?col:ink,a,true)
  }
 }
 for(let i=0;i<(low?5:11);i++){
  const x=rand(i+23)*132-66+u*47,y=-51-41*rand(i)+u*83*f;
  stroke(c,x,y,x+11,y-3,x+16,y+14*sin(i+u*5),3.92,i%3?col:ink,a)
 }
}

const emblems=[landscape,tide,phoenix,cliffs,dragon,swallows,blossom,koi,lotus,bamboo];
export function drawSeals(c,screen,arts,clock,scale,low){
 for(const e of arts){
  if(e.type!=='seal'||e.t<0||e.t>=e.life||!emblems[e.ix])continue;
  const p=e.p||e.from,q=e.q||e.to||p,anchor=e.skill?q:p;
  const from=screen(p,.1),to=screen(q,.1),center=e.skill?to:from;
  if(center[2]>1||center[2]<-1)continue;
  const [x,y]=center,A=measure(screen,anchor,1,0),B=measure(screen,anchor,0,1);
  const meter=hypot(A[0]-x,B[0]-x),flat=max(.32,min(.83,hypot(A[1]-y,B[1]-y)/(meter||1)));
  const u=e.t/e.life,a=clamp(.18+u*7)*clamp((1-u)*1.93)*.9,r=out(u*2.88);
  const base=min((e.skill?350:458)*scale,meter*(e.skill?1.63:2.61));
  const size=base*(.32+.64*r+.12*u)/100*(e.ix===8&&!e.skill?.79:1);
  if(!size||x<-size*150||x>c.canvas.width+size*150||y<-size*135||y>c.canvas.height+size*165)continue;
  const col=e.color,lit=e.accent,sign=to[0]<from[0]?-1:1;
  c.save();c.lineJoin='round';c.lineCap='round';
  if(e.skill){
   const dx=to[0]-from[0],dy=to[1]-from[1];
   if(hypot(dx,dy)>meter*.74){
    for(let j=0;j<3;j++){
     const high=meter*(.42+.26*j+.05*sin(7*u+j)),v=.13+.55*u;
     stroke(c,from[0]+dx*v,from[1]+dy*v-high,from[0]+dx*(.49+.3*u),from[1]+dy*.67-high*1.41,
       x+dx*.11,y-high*.36,size*(j===1?2:4.1),j===1?lit:col,a*.73,true)
    }
   }
  }
  c.translate(x,y);c.scale(size*sign,size);
  wash(c,u,col,a,low,flat,e.ix);
  emblems[e.ix](c,u,col,lit,a,low,flat,e.skill);
  spray(c,u,col,lit,a,low,e.ix,flat);c.restore()
 }
}

