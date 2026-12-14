import * as T from 'three';
// A moving ink strip follows the actual blade bone. Each sample records the
// heel and tip in world space. Stale samples never connect separate attacks.
const fade=[.146,.189,.142,.155,.095,.124,.21,.082,.146,.198];
const root=[.23,.31,.19,.15,.51,.34,.36,.55,.25,.48];
const wisp=[.031,.095,.12,.025,.052,.029,.07,.02,.018,.092];
export function inkStroke(scene){
 const N=18,stride=9,verts=new Float32Array(N*stride),indices=[];
 const geo=new T.BufferGeometry();
 for(let i=0;i<N;i++){
  for(let b=0;b<3;b++){
   if(i&&b){const k=i*3+b;indices.push(k-4,k-1,k,k-4,k,k-3)}
  }
 }
 const pos=new T.BufferAttribute(verts,3).setUsage(T.DynamicDrawUsage);
 const data=new T.BufferAttribute(new Float32Array(N*6),2).setUsage(T.DynamicDrawUsage);
 geo.setIndex(indices);geo.setAttribute('position',pos);geo.setAttribute('uv',data);
 const color=new T.Color(),rim=new T.Color();
 const mat=new T.ShaderMaterial({
  uniforms:{color:{value:color},rim:{value:rim},power:{value:1},school:{value:0}},
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`varying vec2 v;
   void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;
   uniform vec3 color,rim;uniform float power,school;
   float rand(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
   void main(){
    float a=v.x,w=v.y;
    float dry=rand(floor(vec2(a*7.,w*84.)));
    float grain=rand(gl_FragCoord.xy);
    float line=1.-smoothstep(.007,.043,abs(w-.896+sin(a*17.)*.011));
    float dark=.6+.22*sin(w*26.+a*2.1);
    float p=(1.-smoothstep(.02,1.,a))*(.38+.53*dry+.26*grain)*smoothstep(.04,.64,w);
    float light=line;
    if(school<.5) light+=.5*step(.92,fract(w*8.));
    else if(school<1.5) light+=.56*sin(w*36.+sin(a*12.)*2.);
    else if(school<2.5) p*=.55+.93*rand(floor(vec2(a*13.,w*8.)));
    else if(school<3.5) {dark=.2; p*=1.37;}
    else if(school<4.5) light+=.54*step(.85,dry);
    else if(school<5.5) light+=1.-smoothstep(.005,.04,abs(w-.56));
    else if(school<6.5) dark*=.54+.37*sin(w*12.);
    else if(school<7.5) p*=smoothstep(.55,.82,w)*1.55;
    else if(school<8.5) light+=.48*step(.64,fract(w*7.+a*1.7));
    else p*=.32+.61*smoothstep(.4,.9,sin(39.*w-5.*a));
    vec3 ink=mix(vec3(.012,.01,.007),color,dark);
    gl_FragColor=vec4(mix(ink,rim,clamp(light,0.,1.)),min(.89,p*power));
    #include <colorspace_fragment>
   }`
 });
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=6;scene.add(mesh);
 const start=new T.Vector3(),tip=new T.Vector3(),v=new T.Vector3();
 const samples=Array.from({length:N},()=>({a:new T.Vector3(),b:new T.Vector3(),t:0}));
 let last=-1,n=0,head=0,stroke=null,tag=null;
 function clear(){n=head=0;mesh.visible=false;last=-1;stroke=null;tag=null}
 function update(h,m,b,now,cfg,low){
  if(!cfg.trail||m?.ix===undefined||m.action!==h.a){if(n)clear();return}
  const i=m.ix;
  if(m!==stroke||tag!==h||h.last!==last){
   clear();stroke=m;last=h.last;tag=h;color.set(b.color);rim.set(b.accent);
   mat.uniforms.school.value=i;mat.uniforms.power.value=Math.min(1,cfg.trail/70)*(.76+.098*m.stage)
  }
  const p=h.t/h.dur,cut=m.contact;
  const age=fade[i]*(.73+.086*m.stage);
  if(p>=cut*.45&&p<=cut+(1-cut)*.5&&(!n||now-samples[(head+N-1)%N].t>=.006)){
   const bone=h.model.userData.nodes.sword.matrixWorld,L=h.model.userData.tip||1.73;
   h.model.updateMatrix();
   const take=(v,x)=>v.set(x,0,0).applyMatrix4(bone).applyMatrix4(h.model.matrix);
   take(start,L*root[i]);take(tip,L);
   const a=samples[head];a.a.copy(start);a.b.copy(tip);a.t=now;
   head=(head+1)%N;n=Math.min(N,n+1)
  }
  let count=0;
  for(let j=0;j<n&&(!low||j<12);j++){
   const a=samples[(head-1-j+N)%N],f=(now-a.t)/age;
   if(f>=1)break;
   const k=j*3;
   pos.setXYZ(k,a.a.x,a.a.y,a.a.z);
   v.lerpVectors(a.a,a.b,.78);v.y+=wisp[i]*Math.sin(f*13.6);
   pos.setXYZ(k+1,v.x,v.y,v.z);pos.setXYZ(k+2,a.b.x,a.b.y,a.b.z);
   data.setXY(k,f,0);data.setXY(k+1,f,.78);data.setXY(k+2,f,1);count++
  }
  mesh.visible=count>1;
  if(mesh.visible){geo.setDrawRange(0,(count-1)*12);pos.needsUpdate=data.needsUpdate=true}
 }
 // Submit one degenerate triangle strip in the loading frame so the first
 // attack does not create a new GPU program in the middle of a fight.
 function prime(){geo.setDrawRange(0,12);mesh.visible=true}
 return {update,clear,prime}
}
