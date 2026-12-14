// Two projected basis vectors keep brush thickness stable during orbit/zoom.
// All field endpoints remain 3D world points, even when ink is drawn on paper.
const {sin,cos,hypot,atan2,PI,min,max}=Math,TAU=2*PI;
const milk='#fffced',black='#182329',gold='#d69a4d';
const v={x:0,y:0,z:0};
const clamp=x=>max(0,min(1,x));
const fragments=[.17,.46,.63,.35,.56,.92,.27,.49,.74,.24,.04,.59,.98,.37];
export function drawOld(c,project,low,inks,time){
 const count=low?5:9;
 let fade=1;
 function stroke(col,w,a=1){
  c.lineWidth=w;c.strokeStyle=col;c.globalAlpha=fade*a;c.stroke()
 }
 function fill(col,a=1){c.fillStyle=col;c.globalAlpha=fade*a;c.fill()}
 function oval(x,y,rx,ry,theta,col,a=1){
  c.beginPath();c.ellipse(x,y,max(.001,rx),max(.001,ry),theta,0,TAU);fill(col,a)
 }
 function brush(x,y,m,n,u,o,w,col,a=1){
  const r=w/(hypot(o-y,u-x)||1),dx=(y-o)*r,dy=(u-x)*r;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m+dx,n+dy,u,o);
  c.quadraticCurveTo(m-dx*.59,n-dy*.59,x,y);fill(col,a)
 }
 function arc(x,y,r,f,start,len,col,w,a=1){
  c.beginPath();c.ellipse(x,y,r,max(.001,r*f),0,start,start+len);stroke(col,w,a)
 }
 for(const item of inks){
  const {kind:k,p,q,col,r}=item,t=time-item.start,u=clamp(t/item.life);
  if(item.dead||u>=1)continue;
  const [x,y,z]=project(p,.055);
  if(z>1)continue;
  v.x=p.x+1;v.z=p.z;const px=project(v);
  v.x=p.x;v.z=p.z+1;const pz=project(v);
  const m=hypot(px[0]-x,pz[0]-x);
  if(!(m>1))continue;
  const f=max(.28,min(.96,hypot(px[1]-y,pz[1]-y)/m));
  const R=100*r,spin=t*3.41,hit=clamp(t*10),lerp=1-(1-u)**3;
  const anchor=q?project(q,.055):null;
  const dx=q?100*(anchor[0]-x)/m:0,dy=q?100*(anchor[1]-y)/m:0;
  if(x< -m*(r+2)&&(!anchor||anchor[0]<0)||x>c.canvas.width+m*(r+2)&&(!anchor||anchor[0]>c.canvas.width))continue;
  fade=clamp((item.life-t)/min(.24,item.life*.42))*.92;
  c.save();c.translate(x,y);c.scale(m/100,m/100);
  switch(k){
   case 'focus':case 'moon':case 'pool':case 'shield':case 'drum':{
    const rr=R*(k==='moon'?.15+.85*lerp:1),center=k==='shield'?-68:0;
    oval(0,center,rr,rr*f,0,col,k==='pool'?.18:.07);
    for(let j=0;j<3;j++){
     const a=spin*(j===1?-.72:1.3)+j*1.74,rho=rr*(1-j*.099);
     arc(0,center,rho,f,a,4.42,col,j===0?5:2,.86-j*.13);
     arc(0,center,rho+2,f,a,2.31,milk,1.88)
    }
    if(k==='drum'){
     const wave=(t*2.5)%1;
     arc(0,0,rr*(1+wave),f,0,TAU,col,8*(1-wave)+1,.75*(1-wave));
     c.translate(0,-43);c.scale(1,.69);
     oval(0,0,54,54,0,'#812a1c',.92);arc(0,0,51,1,0,TAU,gold,3);
     for(let j=0;j<14;j++)oval(42*cos(j*TAU/14),42*sin(j*TAU/14),3,3,0,milk)
    }
    if(k==='shield')for(let j=0;j<3;j++){
     const a=spin+TAU*j/3;c.save();c.translate(cos(a)*rr,sin(a)*rr*f);
     c.beginPath();c.moveTo(-23,-26);c.lineTo(23,-26);c.lineTo(17,9);c.lineTo(0,28);c.lineTo(-17,9);c.closePath();
     fill(col,.57);stroke(milk,2);c.restore()
    }break
   }
   case 'dot':
    oval(0,0,R,R*f,0,col);oval(-8,3,13,9,0,black);oval(17,-9,5,4,0,col);break;
   case 'pillar':case 'gate':{
    const h=k==='pillar'?R*(1.1+.46*(1-hit)):125,w=k==='pillar'?R*.27:32;
    c.translate(0,-(1-hit)*179);c.rotate(-.073);
    c.beginPath();c.moveTo(-w,0);c.lineTo(-w,-h);c.lineTo(w*.23,-h-8);
    c.lineTo(w,-h+7);c.lineTo(w,0);c.closePath();fill(black,.87);stroke(col,3);
    for(let j=1;j<=4;j++){
     const row=-h*j/5;
     brush(-w*.7,row,w*.43,row-8,w*.68,row-2,4.37,gold);
     brush(w*.12,row-h*.102,0,row,-8,row+h*.084,4.5,milk)
    }
    break
   }
   case 'snow':case 'bud':{
    const open=k==='snow',rr=open?R*lerp:R*(.13+.68*u);
    arc(0,0,R,f,spin*.28,TAU,col,2,.57);
    for(let j=0;j<6;j++){
     c.save();c.scale(1,max(.55,f));c.rotate(j*PI/3+.21*u);
     brush(0,0,-.42*rr,-rr*.84,0,-rr,rr*.25,col,.58);
     brush(0,0,-.17*rr,-rr*.83,0,-rr*.93,rr*.19,milk,.92);
     c.restore()
    }
    oval(0,0,9,8,0,gold);
    if(open)for(let j=0;j<count;j++)oval(cos(j*2.4)*R*lerp,-R*(u+fragments[j]),7,3,spin+j,milk);
    break
   }
   case 'cloud':{
    for(let j=0;j<4;j++){
     const w=R*(.94-j*.141),h=j*22;
     brush(-w,h-25,w*.25,h-65,w,h-46,15,col,.63);
     brush(-w,h-25,w*.25,h-67,w,h-47,8,milk)
    }
    arc(-R*.36,-21,R*.24,.65,spin*.22,5.23,col,3.63);break
   }
   case 'safe':case 'string':case 'water':case 'branch':{
    const len=hypot(dx,dy),angle=atan2(dy,dx);
    if(len<.01){arc(0,0,R,f,0,TAU,col,4);break}
    const string=k==='string',wood=k==='branch',water=k==='water';
    c.translate(0,string?-48:wood?-92:0);c.rotate(angle);
    const h=string?sin(t*24)*((time-item.pulse)<.24?27:4.5):wood?item.side*100:0;
    const reach=water||wood?lerp*len:len;
    brush(0,0,reach*.46,h,reach,0,wood?17:string?8:R*.78,col,wood||string?.84:.32);
    for(let j=-1;j<=1;j++)brush(0,j*4,reach*.5,h+j*(water?61:4),reach,j*3,j===0?3.42:1.34,j===0?milk:col);
    if(wood)for(let j=1;j<=5;j++){
     const a=j/6,sign=j%2?1:-1;
     const b=h*2*a*(1-a);
     brush(reach*a,b,reach*a+9,b+sign*39,reach*a+38,b+sign*48,11,col);
     brush(reach*a,b,reach*a+14,b+sign*35,reach*a+38,b+sign*48,2,milk)
    }
    if(water){
     for(let j=-2;j<=2;j++)brush(reach-63,j*R*.34+25,reach+40,j*R*.34,reach,j*R*.34-19,13,j%2?milk:col)
    }
    if(string)for(let j=0;j<2;j++){
     oval(j*len,0,8,8,0,col);oval(j*len,0,4,4,0,milk)
    }
    break
   }
   case 'page':case 'letter':{
    if(k==='letter')c.translate(dx*lerp,dy*lerp);
    c.translate(0,-136-33*sin(u*PI));c.rotate(.26*sin(spin)-.37);
    c.beginPath();c.rect(-21,-33,42,66);fill(milk,.91);stroke(col,2.5);
    for(let j=-2;j<2;j++)brush(-14,j*10,8,j*10-6,16,j*10,4.6,black,.92);
    oval(9,20,6,6,0,'#af2b1c');break
   }
   case 'sun':{
    const h=-175*(1-clamp(3*u-2))-.22*R;
    oval(0,h,R*.58,R*.58,0,col,.63);oval(0,h,R*.49,R*.49,0,gold,.8);
    for(let j=0;j<3;j++)arc(0,h,R*(.5+.11*j),1,spin+j*2,3.42,j?col:milk,4);
    for(let j=-1;j<=1;j++)brush(j*21,h,j*24,h*.81,j*39,0,5,col,.54);break
   }
   case 'umbrella':{
    const radius=.77*R;
    c.translate(0,-114);
    c.scale(1,.58);
    c.rotate(.27*spin);oval(0,0,radius,radius,0,milk,.48);
    for(let j=0;j<14;j++){
     const a=j*PI/7;
     brush(0,0,cos(a)*radius*.69,sin(a)*radius*.69,cos(a)*radius,sin(a)*radius,2.1,col,.77);
     arc(0,0,radius,.996,a,.42,j%2?black:col,3.47,.88)
    }
    oval(0,0,12,12,0,black);break
   }
   case 'stamp':case 'glass':{
    const glass=k==='glass',r=glass?min(96,R*.47):R*.48*lerp;
    c.translate(0,-98);c.rotate(glass?-.22*lerp:.08);
    if(glass){oval(0,0,r,r*1.28,0,'#a3c3c7',.42);arc(0,0,r,1.28,0,TAU,col,6)}
    else{c.beginPath();c.rect(-r,-r,2*r,2*r);fill('#9d2219',.65);stroke(gold,4)}
    for(let i=-1;i<=1;i++){
     brush(-r*.79,i*r*.55,r*.42,i*r*.55-4,r*.79,i*r*.55,7,milk,.92);
     if(!glass)brush(i*r*.48,-r*.8,i*r*.4,3,i*r*.48,r*.86,5,milk)
    }
    if(glass)brush(-r*.8,r*.67,-3,-9,r*.65,-r,11,milk,.84);
    break
   }
   case 'fish':{
    const a=item.side;
    c.translate(0,-47);c.rotate(atan2(dy,dx));
    const width=hypot(dx,dy);
    c.translate(width*u,91*a*sin(u*PI));c.rotate(atan2(91*a*PI*cos(u*PI),width));
    oval(0,0,R,R*.42,0,col);oval(.59*R,-.07*R,4,4,0,black);
    for(let j=-1;j<=1;j+=2)brush(-R*.72,0,-R,j*18,-1.94*R,j*26,13,col);
    break
   }
   case 'doll':{
    c.translate(0,-62+6*sin(t*6));
    oval(0,-56,19,21,0,black);oval(3,-52,13,14,0,milk);
    for(const side of [-1,1]){
     brush(side*3,-36,side*46,-30,side*59,3,23,col);
     brush(side*3,-36,side*31,11,side*22,55,26,black);
     brush(side*48,0,side*43,-103,side*37,-171,2.42,col,.69)
    }
    oval(0,-4,6,8,0,gold);break
   }
   case 'star':{
    const h=-197*(1-u*u)-21;
    brush(15,h-71,-9,h-7,0,h,14,col,.61);
    c.translate(0,h);c.rotate(3*u);
    for(let i=0;i<5;i++){
     c.rotate(TAU/5);brush(0,5,7,-14,0,-R*.63,13,col);
     brush(0,5,3,-13,0,-R*.56,8,gold)
    }
    oval(0,0,5,5,0,milk);break
   }
  }
  c.restore()
 }
}
