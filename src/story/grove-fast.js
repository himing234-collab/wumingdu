import * as T from 'three';
import {chapterSet} from './scenery.js';

// Render ink and paper in world space so the brush marks stay put during a pan.
export function grove(scene) {
 let seed=3129671;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {cos,sin,PI,hypot,max,min}=Math, tau=2*PI;
 const pick=(a,b)=>a+(b-a)*random(), signed=()=>random()<.5?-1:1;
 const N=2048,S=56;
 function canvas(n){let el=document.createElement('canvas');el.width=el.height=n;return el.getContext('2d',{willReadFrequently:false})}
 const paper=canvas(N),shade=canvas(1024);
 function world(c){let s=c.canvas.width/S;c.setTransform(s,0,0,s,c.canvas.width/2,c.canvas.height/2)}
 paper.fillStyle='#e9e7e0';paper.fillRect(0,0,N,N);world(paper);world(shade);
 function spot(c,x,z,r,ink,strength,aspect=1){
  c.save();c.translate(x,z);c.scale(r,r*aspect);
  let g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,ink);g.addColorStop(.52,ink+'75');g.addColorStop(1,ink+'00');c.globalAlpha=strength;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 for(let i=0;i<1250;i++)spot(paper,pick(-22,22),pick(-22,22),pick(.42,3.5),i%2?'#ffffff':'#494c49',i%2?pick(.028,.13):pick(.008,.043),pick(.34,1.24));
 spot(paper,-2,0,10,'#fffef9',.36);
 function leaf(c,x,y,dx,dy,w,col) {
  c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));let l=hypot(dx,dy);
  c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.29,w*1.25,l*.57,w*.69,l,w*1.06);
  c.bezierCurveTo(l*.72,w*.6,l*.35,-w*.99,0,0);c.fill();c.restore()
 }
 function foliage(x,z,angle,r,sw){
  shade.save();shade.translate(x,z);shade.rotate(angle);shade.scale(r,r*sw);
  for(let t=0;t<4;t++){
   let ox=t*1.95,oz=.09*t*t;
   shade.lineWidth=.17-.018*t;shade.strokeStyle='#202221';shade.beginPath();shade.moveTo(ox,oz);shade.lineTo(ox+1.89,.09*(t+1)**2);shade.stroke();
   for(let b=0;b<3;b++){
    let dir=pick(-1.3,1.45),lng=pick(1,2.4);let xx=ox+cos(dir)*lng,yy=oz+sin(dir)*lng;
    shade.lineWidth=.042;shade.beginPath();shade.moveTo(ox,oz);shade.lineTo(xx,yy);shade.stroke();
    for(let k=0;k<8;k++){
     let u=pick(.4,1),a=dir+pick(-1.3,1.34),l=pick(.44,1.72);
     leaf(shade,ox+(xx-ox)*u,oz+(yy-oz)*u,cos(a)*l,sin(a)*l,pick(.09,.26)*signed(),'#282926')
    }
   }
  }
  shade.restore()
 }
 for(let i=0;i<24;i++){
  let a=i*tau/24+pick(-.11,.11),d=pick(17.8,22.1);
  foliage(cos(a)*d,sin(a)*d,a+PI+pick(-.74,.74),pick(.6,1.08),signed())
 }
 foliage(-12,-8,.52,1.41,1);
 foliage(11,-10,2.17,1.24,-1);
 foliage(13,6,3.32,1.19,1);
 foliage(-12,8,-.26,1.1,1);
 paper.save();paper.resetTransform();
 paper.globalAlpha=.145;paper.filter='blur(21px)';paper.drawImage(shade.canvas,0,0,N,N);
 paper.globalAlpha=.235;paper.filter='blur(4px)';paper.drawImage(shade.canvas,0,0,N,N);
 paper.restore();
 // Wind-swept leaves and dry strands on the rice paper.
 for(let i=0;i<472;i++){
  let x=pick(-19,19),z=pick(-19,19),a=pick(-1,.8),l=pick(.07,.57);
  if(hypot(x,z)<7&&random()<.82)continue;
  paper.globalAlpha=pick(.08,.54);leaf(paper,x,z,l*cos(a),l*sin(a),pick(.014,.067)*signed(),'#20231f');
 }
 paper.globalAlpha=1;
 let verts=[],colors=[];
 // Each height band stores its silhouette first, followed by optional fine strokes.
 let band=null,detail=false;
 function bucket(){
  return {v:[],c:[],smallV:[],smallC:[],box:new T.Box3(),visible:false}
 }
 function flatten(b){
  b.start=verts.length/3;b.simple=b.v.length/3;b.full=b.simple+b.smallV.length/3;
  for(const a of [b.v,b.smallV])for(let j=0;j<a.length;j+=3){
   const x=a[j],y=a[j+1],z=a[j+2],{min:m,max:M}=b.box;
   m.x=min(m.x,x);m.y=min(m.y,y);m.z=min(m.z,z);
   M.x=max(M.x,x);M.y=max(M.y,y);M.z=max(M.z,z);
   verts.push(x,y,z)
  }
  for(const a of [b.c,b.smallC])for(let j=0;j<a.length;j++)colors.push(a[j]);
  b.v=b.c=b.smallV=b.smallC=null
 }
 const C=(x)=>new T.Color(x),deep=C(0x141915),dark=C(0x252825),mid=C(0x444742),tips=C(0x686860);
 function tri(a,b,c,c1,c2=c1,c3=c1){
  const vs=band?(detail?band.smallV:band.v):verts,cs=band?(detail?band.smallC:band.c):colors;
  vs.push(...a,...b,...c);cs.push(c1.r,c1.g,c1.b,c2.r,c2.g,c2.b,c3.r,c3.g,c3.b)
 }
 function geo(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  verts=[];colors=[];g.computeBoundingSphere();return g
 }
 function blade(x,y,z,angle,l,dy,w,col){
  let a=cos(angle),b=sin(angle),p=[x,y,z],q=[x+l*a,y+dy,z+l*b],mx=x+l*.41*a,mz=z+l*.41*b,my=y+dy*.35+w;
  let r=[mx-b*w,my,mz+a*w],s=[mx+b*w,my-w*1.22,mz-a*w];
  tri(p,r,s,col);tri(q,r,s,dark,col,col)
 }
 for(let i=0;i<106;i++){
  let a=pick(0,tau),r=pick(5.8,19);
  let x=cos(a)*r,z=sin(a)*r;
  if(r<9&&random()<.66)continue;
  let k=r<9?.6:1;
  for(let j=0;j<7;j++)blade(x+pick(-.08,.08),-.03,z+pick(-.08,.08),pick(-1.2,1.3),pick(-.36,.42)*k,pick(.11,.52)*k,pick(.012,.045)*k,j%3?dark:mid);
  spot(paper,x,z,.37*k,'#20231e',.37,.53);
  for(let j=0;j<3;j++)leaf(paper,x,z,pick(.07,.34),pick(-.13,.33),.022,'#35383489')
 }
 const grassCount=verts.length/3;
 const clumps=[];
 for(let i=0;i<41;i++){
  let a=tau*i/41+pick(-.048,.048),r=pick(17.58,19.4),x=cos(a)*r,z=sin(a)*r;
  spot(paper,x,z,3.4,'#373832',.26);
  let n=Math.floor(pick(3,8)),bands=[bucket(),bucket(),bucket()];
  for(let b=0;b<n;b++){
   let px=x+pick(-.8,.8),pz=z+pick(-.75,.75),dx=pick(-.185,.135),dz=pick(-.15,.14);
   let rad=pick(.062,.145),base=-.06;
   spot(paper,px,pz,.61,'#141714',.47,.6);
   // Broken, tapered facets separated by fine pale joints.
   let col=[dark,mid,deep,deep,dark,mid],offset=pick(0,1);
   for(let j=0;j<8;j++){
    band=bands[base<2.8?0:base<5.2?1:2];
    let h=pick(.76,1.26),rr=rad*(1-j*.052),cx=px+base*dx,cz=pz+base*dz;
    function pt(k,y,f){let a=k*tau/6+offset;return [cx+dx*y+rr*cos(a)*f,base+y,cz+dz*y+rr*sin(a)*f]}
    for(let k=0;k<6;k++){
     let p=pt(k,0,1.06),q=pt(k+1,0,1.06),s=pt(k,h-.023,.9),t=pt(k+1,h-.023,.9);
     tri(p,q,s,deep,col[k],col[k]);tri(q,t,s,col[k],k===1?tips:col[k],col[k]);
     detail=true;tri(pt(k,h-.086,.92),pt(k,h-.015,1.16),pt(k+1,h-.03,1.1),deep);detail=false;
    }
    if((j>0&&random()<.51)||j===5){
     let dir=pick(0,tau),length=pick(.48,1.54),u=cos(dir)*length,v=sin(dir)*length,high=pick(.17,.79);
     tri([cx,base,cz],[cx,base+.057,cz+.014],[cx+u,base+high,cz+v],deep);
     for(let k=0;k<11;k++){
      detail=k>=5;let s=pick(.29,1);blade(cx+u*s,base+high*s,cz+v*s,dir+pick(-1.29,1.49),pick(.38,1.12),pick(-.77,.17),pick(.035,.087),k%3?deep:mid);detail=false
     }
    }
    base+=h;dx+=pick(-.022,.022);dz+=pick(-.019,.019);
   }
  }
  band=null;
  for(const b of bands) flatten(b);
  clumps.push({x,z,bands,starts:bands[0].start,ends:verts.length/3,opaque:false,ghost:null})
 }
 // A single indexed opaque draw. Only rebuild its prefix on a frustum change.
 // Position and colour buffers stay immutable; the partially occluding foreground
 // shares the same attributes and only gets a blended draw when actually needed.
 const groveGeo=geo(),count=groveGeo.attributes.position.count;
 const identity=new Uint32Array(count);
 for(let i=0;i<count;i++)identity[i]=i;
 const indices=new T.BufferAttribute(identity.slice(),1).setUsage(T.DynamicDrawUsage);
 groveGeo.setIndex(indices);
 const canopy=new T.Mesh(groveGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 canopy.frustumCulled=false;canopy.matrixAutoUpdate=false;scene.add(canopy);
 const ghosts=[];
 function ghostAt(i){
  if(ghosts[i])return ghosts[i];
  const g=new T.BufferGeometry();
  g.setAttribute('position',groveGeo.attributes.position);
  g.setAttribute('color',groveGeo.attributes.color);
  g.boundingSphere=new T.Sphere();
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,transparent:true,forceSinglePass:true}));
  m.renderOrder=-1;m.frustumCulled=false;m.matrixAutoUpdate=false;
  scene.add(m);ghosts.push(m);return m
 }
 const view=new T.Matrix4(),frustum=new T.Frustum();
 let dirty=true,full=true;
 paper.resetTransform();
 const image=paper.getImageData(0,0,N,N);
 for(let i=0;i<image.data.length;i+=4){
  let g=(random()-.5)*10;
  image.data[i]+=g;image.data[i+1]+=g;image.data[i+2]+=g
 }
 paper.putImageData(image,0,0);
 const texture=new T.CanvasTexture(paper.canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=2;
 const floor=new T.Mesh(new T.PlaneGeometry(S,S),new T.MeshBasicMaterial({map:texture}));
 floor.rotation.x=-PI/2;floor.position.y=-.035;scene.add(floor);
 const far=new T.Mesh(new T.PlaneGeometry(180,180),new T.MeshBasicMaterial({color:0xcecec7}));far.rotation.x=-PI/2;far.position.y=-.041;scene.add(far);
 blade(-.32,0,0,0,.72,-.084,.065,mid);
 // Keep all wind data static: the GPU turns the 80 leaves with a single time uniform.
 const leafGeo=geo(),params=new Float32Array(80*4);
 for(let i=0;i<params.length;i++)params[i]=random();
 const flutter=new T.InstancedBufferGeometry();
 flutter.setAttribute('position',leafGeo.attributes.position);
 flutter.setAttribute('color',leafGeo.attributes.color);
 flutter.setAttribute('aLeaf',new T.InstancedBufferAttribute(params,4));flutter.instanceCount=80;
 const wind={value:0};
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.64,depthWrite:false,forceSinglePass:true});
 mat.onBeforeCompile=shader=>{
  shader.uniforms.uBreeze=wind;
  shader.vertexShader='attribute vec4 aLeaf;uniform float uBreeze;\n'+shader.vertexShader.replace('#include <begin_vertex>', `
   float t=uBreeze*(.7+aLeaf.w*.68);
   vec3 o=vec3(mod(aLeaf.x*32.+t*1.63,32.)-16.,
               4.6*fract(aLeaf.z+1.-t*.094)+.05,
               mod(aLeaf.y*32.+t*.38,32.)-16.+.39*sin(t*1.6+aLeaf.w*7.));
   vec3 a=vec3(t*1.97+aLeaf.x*9.,-.5+.53*sin(t*1.3+aLeaf.x*3.),t*.87+aLeaf.y*4.);
   vec3 c=cos(a),s=sin(a);
   vec3 transformed=position*(.46+.74*aLeaf.w);
   transformed.xy=mat2(c.z,s.z,-s.z,c.z)*transformed.xy;
   transformed.xz=mat2(c.y,-s.y,s.y,c.y)*transformed.xz;
   transformed.yz=mat2(c.x,s.x,-s.x,c.x)*transformed.yz;
   transformed+=o;
  `)
 };
 const drift=new T.Mesh(flutter,mat);
 drift.frustumCulled=false;drift.matrixAutoUpdate=false;scene.add(drift);
 const chapters=chapterSet(scene,floor,far,drift,canopy,ghosts);
 const update=(hero,camera,dt,time)=>{
  if(chapters.isActive()){chapters.update(hero,camera,time,full);return}
  const dx=camera.position.x-hero.x,dz=camera.position.z-hero.z,d=max(.01,hypot(dx,dz));
  view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(view);
  let fades=0;
  for(let i=0;i<clumps.length;i++){
   const cl=clumps[i],{x,z,bands}=cl;
   const x0=x-hero.x,z0=z-hero.z,depth=(dx*x0+dz*z0)/d,lateral=Math.abs(x0*dz-z0*dx)/d;
   const front=min(1,max(0,(depth+.45)/3.2))*(1-min(1,max(0,(lateral-3.4)/3.2)));
   const alpha=1-front*.96,keep=depth<d+2&&alpha>.065,opaque=alpha>.997;
   let visible=false;
   for(let j=0;j<bands.length;j++){
    const b=bands[j],v=keep&&frustum.intersectsBox(b.box);
    visible=visible||v;
    const show=v&&opaque;
    if(show!==b.visible){dirty=true;b.visible=show}
   }
   if(visible&&!opaque){
    const mesh=ghostAt(fades++);mesh.visible=true;
    mesh.material.opacity=alpha;mesh.geometry.setDrawRange(cl.starts,cl.ends-cl.starts);
    mesh.geometry.boundingSphere.center.set(x,3,z)
   }
  }
  for(let i=fades;i<ghosts.length;i++)ghosts[i].visible=false;
  if(dirty){
   let end=grassCount;
   for(let i=0;i<clumps.length;i++){
    const bands=clumps[i].bands;
    for(let j=0;j<bands.length;j++){
     const b=bands[j];if(!b.visible)continue;
     const n=full?b.full:b.simple;
     indices.array.set(identity.subarray(b.start,b.start+n),end);end+=n;
    }
   }
   groveGeo.setDrawRange(0,end);
   indices.clearUpdateRanges();
   if(end>grassCount){indices.addUpdateRange(grassCount,end-grassCount);indices.needsUpdate=true}
   dirty=false;
  }
  wind.value=time
 };
 update.setQuality=value=>{
  const high=value>=1;
  if(high===full)return;
  full=high;dirty=true;flutter.instanceCount=full?80:34
 };
 update.chapter=chapters.select;
 return update;
}
