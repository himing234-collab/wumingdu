import * as T from 'three';
// Each row represents an entire effect. Vertices evaluate the same timeline
// on the GPU, independent of the simulation rate or number of targets.
const layers={
 core:{segments:60,bands:9,max:24},
 spray:{seeds:28,max:48}
};
const attr=`attribute vec4 pointAge;
attribute vec4 spec;
attribute vec4 paint;
varying vec4 ink;
`;
function batch(scene,geo,max,vertex,fragment,order){
 const slots=new Float32Array(max*16);
 const attr=new T.InstancedInterleavedBuffer(slots,16).setUsage(T.DynamicDrawUsage);
 for(const [j,n] of ['pointAge','spec','paint','brush'].entries())geo.setAttribute(n,new T.InterleavedBufferAttribute(attr,4,j*4));
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,forceSinglePass:true});
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=order;scene.add(mesh);geo.instanceCount=0;
 let n=0;
 return {begin(){n=0},put(p,y,t,a,b,c,d,rgb,opacity,type=0,seed=0,phase=0,lite=false){
  if(n>=max)return;let j=(n++)*16;
  slots[j]=p.x;slots[j+1]=y;slots[j+2]=p.z;slots[j+3]=t;
  slots[j+4]=a;slots[j+5]=b;slots[j+6]=c;slots[j+7]=d;
  slots[j+8]=rgb.r;slots[j+9]=rgb.g;slots[j+10]=rgb.b;slots[j+11]=opacity;
  slots[j+12]=type;slots[j+13]=seed;slots[j+14]=phase;slots[j+15]=lite?1:0;
 },end(){geo.instanceCount=n;mesh.visible=n>0;
  if(n){attr.clearUpdateRanges();attr.addUpdateRange(0,n*16);attr.needsUpdate=true}
 },mesh}
}
function strips(scene){
 const {bands,segments,max}=layers.core,geo=new T.InstancedBufferGeometry(),pos=[],index=[];
 for(let j=0;j<bands;j++)for(let i=0;i<=segments;i++){
  let k=pos.length/3;
  pos.push(i/segments,-1,j,i/segments,1,j);if(i)index.push(k-2,k-1,k,k,k-1,k+1)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(index);
 return batch(scene,geo,max,attr+`
 // brush.x: 0 revolving slash, 1 projectile crest, 2 dash, 3 water wake.
 // The first three bands are a dilute wash, a wet spine and an exposed
 // paper fibre. The remaining filaments split away as pressure releases.
 attribute vec4 brush;
 varying vec4 uvInk;
 void main(){
  float u=position.x, b=position.z,side=position.y,life=pointAge.w;
  if(brush.w>.5 && b>5.5){
   gl_Position=vec4(0.,0.,2.,1.);ink=vec4(0.);uvInk=vec4(0.);return;
  }
  bool straight=brush.x>1.5, crest=brush.x>.5&&brush.x<1.5, dash=straight&&brush.x<2.5;
  float seed=brush.y,phase=brush.z,span=abs(spec.w);
  float start=straight||crest?0.:smoothstep(.24,1.,life);
  float end=straight||crest?1.:clamp(.43+life*4.12,0.,1.);
  float trim=b<2.5?0.:.083+.109*cos(b*5.7);
  float f=mix(start,end,mix(trim,1.-.46*trim,u));
  float env=sqrt(max(0.,sin(u*3.14159265)));
  float pressure=env*(.74+.37*u+.17*sin(11.3*f+seed)+.091*cos(23.*f-seed));
  float bristle=1.+.14*sin(127.*f+13.*b)+.086*cos(193.*f-9.*b);
  float width=b<.5?.34:b<1.5?.156:b<2.5?.036:b<3.5?.067:
              b<4.5?.021:.011+.018*abs(cos(b*3.7));
  float off=b<.5?-.07:b<1.5?.045:b<2.5?.144:b<3.5?-.213:b<4.5?.27:
            .354*cos(b*4.29+f*1.95)+.096*sin(12.*f+2.41*b);
  if(dash){
   if(b<.5)width=.535;
   else if(b<1.5)width=.261;
   else if(b<2.5)width=.021;
   else if(b<3.5)width=.104;
   if(b>4.5)off*=1.5;
  }
  float lateral=(off+side*width*bristle*pressure+.037*sin(f*14.+3.59*b+seed))*span;
  vec3 p=pointAge.xyz;
  if(straight){
   vec2 dir=vec2(cos(spec.x),sin(spec.x)),normal=vec2(-dir.y,dir.x);
   float sway=.20*sin(f*7.1+seed)+.034*sin(f*14.1-seed);
   float trail=brush.x>2.5?.41*sin(f*5.-phase*6.+b*.73):0.;
   float wave=(sway+trail)*env;
   float h=(.078+abs(off)*.42)*sin(f*3.14159)+.06*sin(f*9.+b+seed);
   p.xz+=dir*(-spec.y*(1.-f))+normal*(wave+lateral*(1.4-.63*f));
   // Lateral spread stays on the ground plane. Adding height to one edge
   // would collapse half the stroke when moving right across the camera.
   p.y+=h+spec.z*f*f;
  }else{
   float a=spec.x+(2.*f-1.)*spec.z*sign(spec.w);
   float drift=crest?.071*sin(f*11.+phase*13.):0.;
   float path=spec.y*(.92+.119*life)+lateral+drift+.076*sin(f*7.7+seed)*env;
   float h=.27*sin(a-spec.x)+.127*side*env+.043*b*env+.079*sin(f*9.+seed);
   p+=vec3(cos(a)*path,h*span+phase*(f-.5)*1.58,sin(a)*path);
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  ink=paint;
  vec3 soot=vec3(.004,.006,.007);
  if(!straight&&!crest)ink.a*=1.-smoothstep(.33,1.,life);
  if(b<.5){ink.rgb=mix(soot,paint.rgb,dash?.046:straight?.16:.4);ink.a*=dash?.73:.54;}
  else if(b<1.5)ink.rgb=mix(soot,paint.rgb,crest?.17:.23);
  else if(b<2.5){ink.rgb=vec3(.88,.87,.78);ink.a*=.87;}
  else if(b<3.5){ink.rgb=straight?soot:paint.rgb;ink.a*=.79;}
  else if(b<4.5){ink.rgb=straight?vec3(.08,.195,.226):paint.rgb;ink.a*=.86;}
  else {ink.rgb=b<7.5||dash?soot:mix(soot,paint.rgb,.39);ink.a*=.83;}
  uvInk=vec4(f,side,b,seed);
 }`,`varying vec4 uvInk;varying vec4 ink;
 float hash(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 void main(){
  float u=uvInk.x,v=uvInk.y,b=floor(uvInk.z+.5);
  // Fibres stay locked to a stroke. Long interruptions run with the
  // brush, while finer grains break up only the outer pools of pigment.
  vec2 p=vec2(u,v);
  float fibre=hash(floor(p*vec2(6.,27.))+floor(31.*uvInk.w+.125));
  float grain=hash(floor(p*vec2(317.,41.))+b);
  float dry=1.-smoothstep(.0,.39,u)+.25*smoothstep(.73,1.,u);
  float edge=abs(v)+.165*(grain-.5)+dry*.29;
  float alpha=1.-smoothstep(b<.5?.25:.65,1.04,edge);
  float split=1.-smoothstep(.62,.97,fibre+dry*.35);
  alpha*=mix(.19,1.,split)*(.81+.19*grain);
  gl_FragColor=vec4(ink.rgb,ink.a*alpha);
 #include <colorspace_fragment>
 }`,7)
}
function spray(scene){
 const {seeds,max}=layers.spray,geo=new T.InstancedBufferGeometry(),pos=[],index=[];
 for(let j=0;j<seeds;j++){let k=4*j;pos.push(-1,-1,j,1,-1,j,-1,1,j,1,1,j);index.push(k,k+1,k+2,k+2,k+1,k+3)}
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(index);
 return batch(scene,geo,max,attr+`
 varying vec2 blot;
 float rnd(float i){return fract(sin(i*34.61+13.11)*4273.256);}
 void main(){
  float i=position.z,t=pointAge.w,n=spec.y*31.4+i;
  if(i>=spec.z){gl_Position=vec4(0.,0.,2.,1.);ink=vec4(0.);blot=vec2(0.);return;}
  float a=rnd(n)*6.2831853;
  vec2 dir=vec2(cos(a),sin(a));
  float turn=spec.w;
  float d=spec.x*(.21+1.14*rnd(n+2.1))*(1.-pow(1.-t,3.8));
  float r=spec.x*(.025+.112*pow(rnd(n+3.623),3.))*(1.-.85*t);
  bool fleck=mod(i,5.)<.5;
  vec4 q=viewMatrix*vec4(pointAge.xyz,1.);
  q.xy+=dir*d;
  q.y+=.52*t-1.37*t*t;
  if(turn>1.5){q=viewMatrix*vec4(pointAge.xyz+vec3(dir.x*spec.x*(.62+.41*rnd(n+2.1)),.18+sin(3.14159*t)*1.31*rnd(n+4.),dir.y*spec.x*(.62+.41*rnd(n+2.1))),1.);r*=.19;}
  q.xy+=(dir*position.x*(fleck?2.7:1.)+vec2(-dir.y,dir.x)*position.y*(fleck?.42:.85))*r;
  ink=paint;
  if(mod(i,3.)<1.||turn>.5)ink.rgb=vec3(.012,.013,.012);
  ink.a*=1.-smoothstep(.37,1.,t);blot=position.xy;
  gl_Position=projectionMatrix*q;
 }`,`varying vec4 ink;varying vec2 blot;
 void main(){
 float edge=min(length(blot+vec2(.1,.08)),length(blot-vec2(.48,.36))+.47);
 gl_FragColor=vec4(ink.rgb,ink.a*(1.-smoothstep(.74,1.,edge)));
 #include <colorspace_fragment>
 }`,8)
}
const palette=new Map();
function rgb(s){if(!palette.has(s))palette.set(s,new T.Color(s));return palette.get(s)}
export function createInk(scene){
 const ribbons=strips(scene),drops=spray(scene);
 const tip=new T.Vector3(),head=new T.Vector3();
 return function emit(fx,shots,settings,lite,mode){
  ribbons.begin();drops.begin();
  let particles=lite?128:334,trail=settings.trail*.01,first=null,last=null;
  for(let j=fx.length-1;j>=0;j--){
   let f=fx[j],t=f.t/f.life;
   if(f.k==='echo'&&f.player&&f.d){
    if(!last)last=f;
    if(last.d.x*f.d.x+last.d.z*f.d.z>.96&&last.p.distanceToSquared(f.p)<20)first=f;
   }
   if(f.k==='streak'&&t<1){
    const dx=f.p.x-f.dest.x,dz=f.p.z-f.dest.z,angle=Math.atan2(dz,dx),len=Math.hypot(dx,dz);
    if(len>.09){
     const alpha=Math.min(1,1.32*(1-t));
     ribbons.put(f.p,.79,t,angle,len,.08,f.width*.96,rgb(f.col),alpha,2,.7,0,lite);
     ribbons.put(f.p,.95,t,angle,len,.06,.17,rgb(f.accent),alpha,2,.41,0,lite)
    }
   }
   if(f.k==='arc'){
    const b=t/(.52+trail*.76),seed=((f.n||0)%17)*.74;
    if(b<1.)ribbons.put(f.p,.96,b,f.ang,f.r,f.half,f.flip*(f.w||1)*(.63+.61*trail),rgb(f.col),.97,0,seed,f.tilt||0,lite);
   }
   if(f.k==='burst'||f.k==='ink'||f.k==='wave'){
    if(!particles||settings.ink===0)continue;
    let wave=f.k==='wave',death=f.k==='ink',n=Math.min(particles,Math.max(1,Math.round((lite?13:24)*settings.ink/90)));
    particles-=n;
    let size=wave?f.r:f.w*(death?1.13:.93);
    drops.put(f.p,wave?.06:death?.71:1.04,t,size,f.n,n,wave?2:death?1:0,rgb(f.col||(mode===1?'#6f211d':'#a12b20')),.99)
   }
  }
  // One continuous stroke spans all living player echoes. Interpolate its
  // head and let the end dissolve between successive 30 Hz echo samples.
  if(first&&trail>0){
   const dir=last.d,age=last.t/last.life,angle=Math.atan2(dir.z,dir.x);
   const front=Math.min(last.t,.0333)*17.4;
   head.copy(last.p).addScaledVector(dir,front);
   const tail=Math.min(1,(first.life-first.t)*30);
   const len=Math.max(.15,front+last.p.distanceTo(first.p)+.58*tail);
   const opacity=Math.min(1,trail*1.85)*(1-age*age);
   ribbons.put(head,.18,age,angle,len,.31,.79+.72*trail,rgb(last.col||'#365960'),opacity,2,angle+.61,0,lite)
  }
  for(let s of shots){
   tip.copy(s.p).addScaledVector(s.d,-.76);
   const angle=Math.atan2(s.d.z,s.d.x),seed=s.back?1.73:.71;
   if(trail>0){
    // At reversal only the newly travelled part belongs to the returning
    // crest. Extending the full wake past the turning point would pop.
    const tail=s.tail;
    let wake=Math.min(2.36,Math.max(.18,s.t*17));
    if(tail?.length>1){
     wake=.18;
     for(let k=tail.length-2;k>=0;k--){
      const d=(s.p.x-tail[k].x)*s.d.x+(s.p.z-tail[k].z)*s.d.z;
      if(d<wake-.06)break;
      wake=Math.max(wake,Math.min(2.36,d));
      if(wake>=2.36)break
     }
    }
    ribbons.put(s.p,.57,.27,angle,wake,.26,.52+.42*trail,rgb('#315f6a'),Math.min(.78,trail*1.28,wake),3,seed,s.t,lite)
   }
   ribbons.put(tip,.92,.245,angle,1.37,1.41,s.back?-1.08:1.08,rgb('#295d6b'),1,1,seed,s.t,lite)
  }
  drops.end();ribbons.end()
 }
}
