import {Vector3} from 'three';
const anchor=new Vector3(),hand=new Vector3(),{sin,cos,hypot}=Math;
function drop(c,x,y,u,v,b,w,color,line){
 c.beginPath();c.moveTo(x,y);
 const dx=u-x,dy=v-y,L=hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
 c.quadraticCurveTo(x+.34*dx+nx*(b+w),y+.34*dy+ny*(b+w),u,v);
 c.quadraticCurveTo(x+.55*dx+nx*(b-w),y+.55*dy+ny*(b-w),x,y);
 c.fillStyle=color;c.fill();if(line){c.lineWidth=.95;c.strokeStyle=line;c.stroke()}
}
export function aspect(c,screen,h,time,form,low){
 if(!form||!h.hp)return;
 const drift=time-h.plumeAt
 if(form===1&&!(drift>=0&&drift<.36))return;
 const p=h.at,axis=h.model.userData.nodes;
 const foot=screen(p),meter=hypot(screen({x:p.x+1,y:0,z:p.z})[0]-foot[0],screen({x:p.x,y:0,z:p.z+1})[0]-foot[0]);
 const joint=(n,v)=>screen(v.setFromMatrixPosition(n.matrixWorld).applyMatrix4(h.model.matrix));
 const waist=joint(axis.body,anchor),grip=joint(axis.sword,hand);
 const base=form===2?grip:waist;
 const paper='#fffdf7',ink='#171720',jade='#37706a';
 c.save();c.translate(base[0],base[1]);const scl=meter/100;
 c.scale(scl,scl);
 const dir=grip[0]>=waist[0]?1:-1;
 if(form===1){
  // Perfect dodge only. A few detached strokes disperse behind the hips.
  const f=drift/.36,dir=h.evade||h.d
  const [x,y]=screen({x:p.x-dir.x,y:1.04,z:p.z-dir.z})
  c.rotate(Math.atan2(y-waist[1],x-waist[0]))
  c.globalAlpha*=.92*(1-f*f)
  for(let i=0;i<(low?2:4);i++){
   const u=20+7*i+f*(45+i*13),v=(i-1.5)*(11+27*f)
   drop(c,u,v,u+24-i*2,v+6*sin(i+f*4),4,4.8,paper,'#494d4f')
  }
 }else if(form===2){
  c.rotate(Math.atan2(waist[1]-grip[1],waist[0]-grip[0]));
  const u=Math.min(63,hypot(waist[1]-grip[1],waist[0]-grip[0])/scl*.68);
  for(let i=0;i<(low?3:5);i++){
   const v=4*sin(time*3+i*1.9),y=i*4-9;
   drop(c,-4,v,u+13*cos(i),y+v,7*sin(i-.8),9,ink);
   drop(c,3,v,u*.94,y+v,6*sin(i-.8),1.27,i%2?paper:'#838187')
  }
  c.strokeStyle='#af3b2a';c.lineWidth=2.2;c.strokeRect(9,-4,8,8)
 }else{
  c.translate(0,14);
  for(let i=0;i<2;i++){
   const a=time*3.7+Math.PI*i,r=h.fish>time?62:42;
   c.save();c.translate(r*cos(a),r*.51*sin(a));c.rotate(Math.atan2(.52*cos(a),-sin(a)));
   drop(c,16,0,-18,0,4,13,i?paper:jade,ink);
   drop(c,-6,1,-27,-10,4,6,i?paper:ink,ink);
   drop(c,-6,2,-23,14,1,5,i?jade:ink,ink);
   c.fillStyle=i?ink:paper;c.beginPath();c.arc(9,-.25,1.8,0,6.284);c.fill();c.restore()
  }
 }
 c.restore()
}
