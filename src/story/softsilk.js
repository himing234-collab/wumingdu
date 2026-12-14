// A single batch of tight ground quads. Their coordinates are in metres in
// the actor's horizontal plane, independent of its scale or screen distance.
// Each pair of projected joints describes a soft, tapered ink stroke.
const pairs=['trunk','crown','frontLeg','rearLeg','frontArm','rearArm','prop','contact','pressure'];
const attributes=pairs.map(k=>'attribute vec4 i_'+k+';').join('\n');
const varyings=pairs.map(k=>'varying vec4 v_'+k+';').join('\n');
const vertexShader=`
 attribute vec4 bounds;
 attribute vec4 originSize;
 attribute vec4 profile;
 ${attributes}
 ${varyings}
 varying vec2 point;
 varying vec4 shape;
 void main(){
   ${pairs.map(k=>'v_'+k+'=i_'+k+';').join('\n')}
   shape=profile;
   point=mix(bounds.xy,bounds.zw,position.xy);
   vec2 pos=originSize.xy+point*originSize.z;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(pos.x,-.016,pos.y,1.);
 }
`;
const fragmentShader=`
 ${varyings}
 varying vec2 point;
 varying vec4 shape;
 uniform bool economy;
 // Measure against a clamped segment. The denominator guard also covers
 // a limb pointing directly into the light or the same joint used twice.
 float ink(vec2 a,vec2 b,float ra,float rb,float blur){
   vec2 d=b-a,p=point-a;
   float u=clamp(dot(p,d)/max(dot(d,d),.00001),0.,1.);
   float dist=length(p-d*u)-mix(ra,rb,u);
   return 1.-smoothstep(-blur*.53,blur*.52,dist);
 }
 float foot(vec2 ankle,vec2 toe,float weight){
   vec2 p=point-ankle,d=toe-ankle;
   p-=d*clamp(dot(p,d)/max(dot(d,d),.00001),0.,1.);
   float gap=length(p);
   float core=1.-smoothstep(.035,.169,gap);
   float soft=1.-smoothstep(0.,.31,gap);
   return (.67*core+.33*soft)*weight;
 }
 float leg(vec4 pair,vec2 hip,float w){
   if(economy)return ink(pair.zw,hip,.105*w,.175*w,.087);
   return max(ink(pair.xy,hip,.147*w,.185*w,.09),
              ink(pair.zw,pair.xy,.084*w,.132*w,.063));
 }
 float arm(vec4 pair,vec2 chest,float w){
   if(economy)return ink(chest,pair.zw,.211*w,.117*w,.108);
   return max(ink(chest,pair.xy,.224*w,.174*w,.103),
              ink(pair.xy,pair.zw,.16*w,.107*w,.086));
 }
 void main(){
   vec2 hip=v_trunk.xy,chest=v_trunk.zw;
   float w=shape.x;
   // Union the silhouette BEFORE blending. Five overlapping parts should
   // leave exactly one translucent shadow, with darker contact at the feet.
   float body=ink(hip,chest,.322*w,.339*w,.112);
   body=max(body,ink(chest,v_crown.xy,.2*w,.201*w,.104));
   body=max(body,ink(v_crown.xy,v_crown.zw,shape.y,shape.y,.126));
   body=max(body,max(leg(v_frontLeg,hip,w),leg(v_rearLeg,hip,w)));
   body=max(body,max(arm(v_frontArm,chest,w),arm(v_rearArm,chest,w)));
   float opacity=.266*body;
   if(!economy){
     opacity=max(opacity,.21*ink(v_frontArm.zw,v_prop.xy,shape.z,shape.z*.71,.069));
     if(shape.w>0.)opacity=max(opacity,.195*ink(v_rearArm.zw,v_prop.zw,.049,.035,.065));
   }
   float contact=max(foot(v_frontLeg.zw,v_contact.xy,v_pressure.x),
                     foot(v_rearLeg.zw,v_contact.zw,v_pressure.y));
   opacity=max(opacity,.444*contact);
   gl_FragColor=vec4(.008,.012,.014,opacity);
   #include <colorspace_fragment>
 }
`;

const reach={hero:1.71,fire:1.49,rain:1.88,boss:1.93,elite:1.57,mob:1.33};
import * as T from 'three';
export function makeShadows(scene){
 const stride=(3+pairs.length)*4,capacity=32;
 const data=new Float32Array(stride*capacity);
 const buf=new T.InstancedInterleavedBuffer(data,stride,1);
 buf.setUsage(T.DynamicDrawUsage);
 const geo=new T.InstancedBufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));
 geo.setIndex([0,2,1,0,3,2]);
 ['bounds','originSize','profile',...pairs.map(k=>'i_'+k)].forEach((key,i)=>{
  geo.setAttribute(key,new T.InterleavedBufferAttribute(buf,4,i*4))
 });
 geo.instanceCount=0;
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader,transparent:true,
   uniforms:{economy:{value:false}},depthWrite:false});
 const mesh=new T.Mesh(geo,mat);
 mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.renderOrder=-2;scene.add(mesh);

 let base,c,s,left,top,right,bottom;
 function project(slot,joint,dx=0,dy=0,r=.32){
  const m=joint.matrixWorld.elements;
  const x=m[12]+m[0]*dx+m[4]*dy,y=Math.max(0,m[13]+m[1]*dx+m[5]*dy),z=m[14]+m[2]*dx+m[6]*dy;
  const u=c*x+s*z+.46*y,v=c*z-s*x+.682*y;
  data[base+slot]=u;data[base+slot+1]=v;
  left=Math.min(left,u-r);right=Math.max(right,u+r);
  top=Math.min(top,v-r);bottom=Math.max(bottom,v+r)
 }
 return function update(all,low){
  let count=0;
  for(const a of all){
   const model=a.model,n=model.userData.nodes,scale=model.scale.x;
   if(!model.visible||!n||scale<=.01||count===capacity)continue;
   const hero=a.id===-1||a.kind==='hero'||a.kind==='fire'||a.kind==='rain',boss=a.kind==='boss';
   const wide=boss?1.22:a.kind==='elite'?1.06:1;
   base=count++*stride;c=Math.cos(a.heading);s=Math.sin(a.heading);
   left=top=Infinity;right=bottom=-Infinity;
   data[base+4]=a.at.x;data[base+5]=a.at.z;data[base+6]=scale;
   data[base+8]=wide;data[base+9]=hero?.435:.173*wide;
   data[base+10]=boss?.092:hero?.046:.066;data[base+11]=n.twin?1:0;
   project(12,n.body,0,-.034,.54);project(14,n.body,0,.52,.57);
   project(16,n.head,0,hero?.216:.118,hero?.68:.4);
   project(18,n.head,0,hero?.235:.296,hero?.68:.4);
   project(20,n.v1);project(22,n.f1);
   project(24,n.v0);project(26,n.f0);
   project(28,n.j1,0,0,.36);project(30,n.j1,n.sword.position.x);
   project(32,n.j0,0,0,.36);project(34,n.j0,n.sword.position.x);
   if(!low){
    project(36,n.sword,a.model.userData.tip||reach[a.kind]||1.4,.035,boss?.25:.16);
    if(n.twin)project(38,n.twin,1.49,0,.15)
   }
   project(40,n.f1,.16,0,.32);project(42,n.f0,.16,0,.32);
   data[base+44]=1-Math.min(1,Math.max(0,n.f1.matrixWorld.elements[13])*5);
   data[base+45]=1-Math.min(1,Math.max(0,n.f0.matrixWorld.elements[13])*5);
   data[base]=left;data[base+1]=top;data[base+2]=right;data[base+3]=bottom
  }
  mat.uniforms.economy.value=!!low;
  geo.instanceCount=count;mesh.visible=count>0;buf.needsUpdate=true
 }
}

