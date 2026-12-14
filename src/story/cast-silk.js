import {makeLegacy} from './legacy-motion.js'
import {makeFoe} from './foe-motion.js'
import {makeStride} from './stride.js'
import {makeSupport} from './support.js'
import {clothes,makeRobe} from './people.js';
import {sixFigures} from './six-figures.js'
import * as T from 'three';
import {emblem,insignia} from './forge.js';
import {oldKind,ware,wareID,paired,wareAlloy} from './wares.js';
import {makeDance} from './choreo.js';

// One rigid joint per vertex. All silhouettes share one shader program,
// while actors of the same type also share immutable geometry and GPU buffers.
const cache=new Map(), PI=Math.PI, {sin,cos}=Math;
const countJoints=21;
// One set of view-dependent pigments serves the small moving object and its
// enlarged view in the sword book. Texture coordinates stay on the object.
const surface=`
uniform float alloy;
uniform vec3 season;
varying vec4 metalP;
float speckle(vec2 p){
 vec3 v=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float wash(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(speckle(i),speckle(i+vec2(1.,0.)),u.x),
            mix(speckle(i+vec2(0.,1.)),speckle(i+vec2(1.)),u.x),u.y);
}
vec3 lacquer(vec3 pigment,vec3 n,vec3 eye){
 vec3 p=metalP.xyz;
 float x=p.x,y=p.y,z=p.z;
 float t=season.x;
 float f=max(0.,dot(n,eye));
 vec3 r=reflect(-eye,n);
 float rough=.25;
 vec3 tint=vec3(1.,.89,.68);
 float ray=0.;
 float a=alloy;
 vec2 uv=vec2(x,y+.36*z);
 float scratch=wash(uv*vec2(62.,1250.));
 float accent=smoothstep(.095,.286,x);
 float grain=wash(uv*vec2(45.,133.));
 float v=sin(x*15.+y*37.+z*39.+.66*t);
 if(a<.5){
  float leaf=wash(uv*79.)*.55+scratch*.45;
  pigment*=.76+.51*leaf;
  tint=vec3(1.,.74,.28);
  ray=.19*pow(.5+.5*v,6.);
 }else if(a<1.5){
  float blue=sin(210.*y+3.4*sin(x*13.+t)+sin(61.*x+3.*t));
  tint=vec3(.33,.81,1.);
  pigment*=.82+.22*blue*accent+.24*scratch;
  ray=accent*.19*pow(.5+.5*blue,7.);
  rough=.12;
 }else if(a<2.5){
  float fire=wash(uv*vec2(10.,75.)-vec2(1.7*t,0.));
  tint=vec3(1.,.36,.14);
  pigment*=.85+.15*scratch+.19*fire;
  ray=accent*.36*smoothstep(.56,.94,fire);
  rough=.14;
 }else if(a<3.5){
  float hammer=wash(uv*95.);
  pigment*=.57+.61*hammer+.29*scratch;
  tint=vec3(.89,.88,.9);
  rough=.62;
 }else if(a<4.5){
  float dust=pow(speckle(floor(uv*477.)),49.);
  ray=accent*(dust*.88+.054*sin(8.*x+t));
  pigment*=.88+.2*scratch;
  tint=vec3(.94,.81,.55);
 }else if(a<5.5){
  float verdigris=smoothstep(.4,.8,wash(uv*21.)*.54+grain*.46);
  pigment=mix(pigment,vec3(.056,.295,.21),verdigris*.88)*(.71+.5*scratch);
  tint=vec3(1.,.57,.24);
  rough=.65;
 }else if(a<6.5){
  float veins=cos(10.*wash(uv*vec2(9.,42.))+x*22.);
  pigment*=.83+.23*grain+.125*veins;
  tint=vec3(.87,.68,.98);
  ray=.1*accent*pow(.5+.5*veins,8.);
  rough=.38;
 }else if(a<7.5){
  float ripple=sin(y*534.+wash(uv*vec2(25.,96.))*6.+sin(55.*x)*4.);
  pigment*=.69+.34*scratch+.14*ripple;
  tint=vec3(.84,.87,.95);rough=.33;
 }else if(a<8.5){
  float ice=wash(vec2(x+y,x-y)*87.);
  pigment*=.8+.17*scratch+.24*step(.62,ice);
  tint=vec3(.64,.91,1.);
  ray=.15*accent*smoothstep(.85,1.,ice);rough=.072;
 }else{
  float jade=wash(uv*vec2(9.,97.)+vec2(-.3*t,0.));
  pigment*=.68+.35*scratch+.36*jade;
  pigment=mix(pigment,vec3(.19,.86,.58),smoothstep(1.01,1.92,x)*.75);
  tint=vec3(.38,1.,.76);
  ray=.15*accent*jade;rough=.11;
 }
 float soft=dot(n,normalize(vec3(-.34,.68,.74)));
 float sky=.5+.5*sin(5.4*r.y+r.x*2.2+4.6*x+z*10.-.5*t);
 float band=pow(sky,16.-rough*13.);
 float glint=1.-smoothstep(.0,.075+rough*.18,abs(x-(fract(t*.31)*3.6-.85)));
 float spec=.022+.054*band+(1.-rough)*(.278*band+.162*glint);
 float light=.36+.52*smoothstep(-.66,.91,soft)+.32*sky;
 vec3 base=pigment*(light+.19*grain+max(-season.z-.35,0.)*.6);
 base+=tint*(spec*min(1.,.056+length(pigment)*1.4)+ray);
 // Preserve the warm hue of gold in a highlight instead of clipping to white.
 vec3 peak=max(vec3(0.),base-.55);
 base=min(base,vec3(.55))+.44*peak/(peak+.44);
 return base*mix(.4,1.,smoothstep(.005,.275,f));
}
`;
const vertexShader=`
attribute float inkJoint;
attribute float washTag;
varying float tag;
uniform vec3 xuan;
attribute float inkEdge;
attribute vec2 inkFlow;
uniform vec3 season;
uniform mat4 inkBones[${countJoints}];
varying vec3 pigment;
varying vec3 lightNormal;
varying vec3 viewDirection;
varying float border;
varying vec4 metalP;
#include <fog_pars_vertex>
void main(){
 mat4 joint=inkBones[int(inkJoint)];
 vec3 local=position;
 tag=washTag;
 // Slightly roughen the paper silhouette without moving the held props.
 if(xuan.x>.5&&tag>.5){
  float scale=tag==3.?1.7:1.;
  local.z+=.0034*scale*sin(position.x*71.+position.y*28.);
  local.y+=.004*scale*sin(dot(position,vec3(38.,18.,27.)));
 }
 // Rigid anchors at the neckline and belt. Motion increases toward the
 // torn ends of the fabric, identically on the ink outline and the fill.
 if(inkFlow.x>0.){
  float phase=season.x*4.05+local.y*5.61+local.z*3.83+local.x*3.1;
  float bend=inkFlow.x*(.52+.58*season.y);
  float flutter=sin(phase);
  local.x-=bend*(.112+.122*season.y+.056*flutter);
  local.y+=bend*(.051*flutter+.067*season.y);
  local.z+=bend*.129*sin(phase*.78+1.1);
 }
 vec4 mvPosition=modelViewMatrix*joint*vec4(local,1.);
 mat3 limb=mat3(joint);
 // Correct normals for the stretched bones of the two-segment legs.
 vec3 norm=normal/max(vec3(dot(limb[0],limb[0]),dot(limb[1],limb[1]),dot(limb[2],limb[2])),vec3(.0001));
 lightNormal=normalize(normalMatrix*limb*norm);
 viewDirection=-mvPosition.xyz;
 pigment=color+vec3(1.,.052,.019)*max(0.,season.z)*inkFlow.y;
 metalP=vec4(position,season.z<0.?inkFlow.y:0.);
 border=inkEdge;
 if(inkEdge>0.){
  float w=inkEdge*clamp(-mvPosition.z*.00139,.006,.0185);
  mvPosition.xy+=w*lightNormal.xy;
  mvPosition.z-=w*1.24;
 }
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}
`;
const fragmentShader=`
${surface}
varying vec3 pigment;
varying vec3 lightNormal;
varying vec3 viewDirection;
varying float border;
varying float tag;
uniform vec3 xuan;
#include <fog_pars_fragment>
void main(){
 vec3 n=normalize(lightNormal),eye=normalize(viewDirection);
 float facing=max(0.,dot(n,eye));
 float key=dot(n,vec3(-.50,.757,.422));
 float diffuse=.225+.37*smoothstep(-.68,.73,key)+.146*smoothstep(-.11,.138,key)+.39*smoothstep(.23,1.,key);
 float brush=1.-smoothstep(.0,.37,facing);
 float spec=pow(max(0.,dot(n,normalize(eye+vec3(-.55,.75,.31)))),12.);
 vec3 base=pigment*diffuse+vec3(.015,.015,.014)*spec;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 base*=.969+.062*grain;
 base=mix(base,vec3(.005,.006,.007),brush*.73);
 if(metalP.w>.5)base=lacquer(pigment,n,eye);
 vec3 outline=vec3(.005,.006,.0065);
 // Water, dry brush fibres and reserved paper are in bind space. They stay
 // fixed to the garment under a turn and a moving camera.
 if(tag>5.5 && tag<8.5 && xuan.x<.5&&xuan.z<.5)discard;
 if(xuan.x>.5 && tag>.5){
  vec3 p=metalP.xyz;
  vec2 q=vec2(p.x-.47*p.y+.61*p.z,p.y-.32*p.x+.23*p.z);
  float pool=wash(q*6.+.4*wash(q*2.));
  float bristle=wash(q*vec2(8.,108.)+pool*1.4);
  float dry=wash(q*vec2(40.,346.));
  float feather=bristle*.64+.36*dry;
  float froth=pool*.65+bristle*.22+grain*.13;
  float light=smoothstep(.11,.49,key+.31*(pool-.5));
  float pith=.006+.013*pool+.005*dry;
  float grey=pith+(.009+.011*froth)*light;
  if(tag>1.5 && tag<2.5)grey=.008+pool*.009+light*.005;
  if(tag>2.5 && tag<3.5)grey=.778+pool*.166+dry*.062-.084*brush;
  if(tag>3.5 && tag<4.5)grey=.82-.49*smoothstep(.51,.84,feather)-.13*(1.-light);
  if(tag>4.5 && tag<5.5)grey=.124+.135*froth-.077*(1.-light);
  if(tag>5.5){
    float edge=smoothstep(.34,1.25,-p.x);
    if(feather+.39*(1.-edge)<.35*edge)discard;
    grey=.006+.024*froth+.023*light*pool;
    grey+=.23*smoothstep(.68,.88,feather)*(.1+edge)*pool;
    if(tag>6.5)grey=.081+.20*froth;
    if(tag>7.5)grey=.62+.29*froth;
    if(tag>8.5){
     float white=smoothstep(.71,.87,feather+.08*pool);
     grey=tag>9.5?.137+.122*pool:.007+.013*pool+.008*light;
     grey+=white*(.104+.17*edge);
    }
  }
  if(tag<1.5){
    float hilite=smoothstep(.63,.86,feather)*smoothstep(.4,.78,key+.18);
    grey+=.048*hilite+.033*pow(1.-facing,4.)*light*froth;
    grey=mix(grey,.31+.38*light+.21*pool,xuan.y*.88);
  }
  if(tag<2.5)grey*=1.-.32*brush;
  grey*=.91+.15*grain;
  base=vec3(grey*.994,grey*.991,grey);
  outline=vec3(.007+.013*pool);
 }
 gl_FragColor=vec4(border>0.?outline:base,1.);
 if(xuan.y<0.) gl_FragColor.rgb=vec3(.001,.003,.004);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
}
`;

const ink=0x101214, rim=0x0c0f10, soot=0x222527, pale=0xe6dfce;
function pattern(kind,look=0){
 const relic=emblem(kind);
 const kit=wareID(kind);
 const fire=kind==='fire',rain=kind==='rain',hero=kind==='hero'||fire||rain||!!relic||kit>=0;
 const boss=kind==='boss',elite=kind==='elite',mob=kind==='mob',armored=elite||boss;
 const dark=fire?0x291819:rain?0x181926:hero?0x131c1e:elite?0x33232a:boss?0x251f28:0x27272b,
       cloth=relic?relic.robe:fire?0x503030:rain?0x33394d:hero?0x303b3e:elite?0x69464a:boss?0x49434e:0x494a4d,
       hem=relic?relic.metal:fire?0xe4b782:rain?0xabb6d8:hero?0xc5d0c4:elite?0xb49e85:boss?0x957e72:0x666568,
       line=relic?relic.silk:fire?0xac3020:rain?0x545ca0:hero?0x156368:elite?0x842f2a:boss?0x942c21:0x343237,
       glint=fire?0xffd16b:rain?0xc4e5ff:hero?0x89ccc8:elite?0xe5bc71:boss?0xcd9f63:0x9b9993;
 const names=[],positions=[],indices=[],colors=[],joints=[],normals=[],edges=[],flow=[];
 let glow=0,wind=0,hand=0;
 const pigmentTags=[];
 function tagFor(key,col){
  if(key==='sword'||key==='twin'||key==='bell')return 0;
  if(hand)return hand;
  if(hero&&look){
   if(look===1&&(key==='body'||key[0]==='a')&&col!==line&&col!==hem)return 3;
   if(look===3&&(key==='body'||key[0]==='a')&&col!==line&&col!==hem)return 5;
   if(key==='body'&&col===line)return 4
  }
  if(key==='head')return !hero&&glow>180?4:2;
  if(key==='lamp')return (col===0xc19452||col===0xbcb9dd||col===0xf2a241)?4:2;
  if(key==='r1'||key==='m1')return hero?4:5;
  if(key.startsWith('r')||key.startsWith('m'))return 2;
  if(col===hem)return 4;
  if(key==='body'&&col===line)return 5;
  if(!hero&&col===0x6e3530)return 4;
  if(!hero&&col===0x92857e)return 5;
  if(key[0]==='v'||key[0]==='f'||key[0]==='u')return 2;
  return 1
 }
 function add(key,geo,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,border=0){
  if(rx)geo.rotateX(rx);if(ry)geo.rotateY(ry);if(rz)geo.rotateZ(rz);
  const pos=geo.attributes.position,n=geo.attributes.normal,idx=geo.index,c=new T.Color(col);
  if(!names.includes(key))names.push(key);
  const bone=names.indexOf(key),shade=geo.attributes.inkWash,paint=geo.attributes.inkColour;
  const edge=Math.min(1.48,border/.045),stamp=tagFor(key,col);
  for(let pass=0;pass<(edge>0?2:1);pass++){
   const base=joints.length;
   for(let i=0;i<pos.count;i++){
    const l=shade?shade.getX(i):1;
    positions.push(pos.getX(i)+x,pos.getY(i)+y,pos.getZ(i)+z);
    if(paint)colors.push(paint.getX(i),paint.getY(i),paint.getZ(i));
    else colors.push(c.r*l,c.g*l,c.b*l);
    normals.push(n.getX(i),n.getY(i),n.getZ(i));
    pigmentTags.push(stamp);joints.push(bone);edges.push(pass?edge:0);
    const loose=wind===1?(.146-pos.getY(i))/.51:
     wind===2?(-pos.getX(i)-.125)/.92:0;
    flow.push(Math.round(255*Math.min(1,Math.max(0,loose))**2),glow)
   }
   if(!pass)for(let i=0;i<idx.count;i++)indices.push(base+idx.getX(i));
   else for(let i=idx.count-1;i>=0;i--)indices.push(base+idx.getX(i))
  }
  geo.dispose()
 }
 function loft(key,color,rows,segments=14,edge=1,deform=null,axis='y'){
  const geo=new T.BufferGeometry(),v=[],indices=[],g=[],along=axis==='x';
  for(let i=0;i<rows.length;i++){
   let [y,rx,rz,ox=0,oz=0,shade=1]=rows[i];
   for(let j=0;j<segments;j++){
    let a=2*PI*j/segments,q={x:ox+rx*cos(a),z:oz+rz*sin(a),y,g:shade};
    if(deform)deform(q,a,i/(rows.length-1));
    v.push(along?q.y:q.x,along?q.x:q.y,q.z);g.push(q.g);
    if(i>0){
     let u=(i-1)*segments+j,f=(i-1)*segments+(j+1)%segments;
     if(!along)indices.push(u,u+segments,f, f,u+segments,f+segments);
     else indices.push(u,f,u+segments,f,f+segments,u+segments)
    }
   }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
  geo.setAttribute('inkWash',new T.Float32BufferAttribute(g,1));
  geo.setIndex(indices);geo.computeVertexNormals();
  add(key,geo,color,0,0,0,0,0,0,.045*edge)
 }
 function cone(k,c,x,y,z,a,b,h,n=8,rz=0,rx=0,edge=0){
  add(k,new T.CylinderGeometry(a,b,h,Math.max(n,mob?8:14)),c,x,y,z,rx,0,rz,edge)
 }
 function box(k,c,x,y,z,w,h,d,rz=0,ry=0,rx=0,edge=0){
  add(k,new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz,edge)
 }
 function curve(k,c,x,y,z,w,h,d,rz=0,border=.045){
  const g=new T.SphereGeometry(1,mob?10:16,mob?7:10);g.scale(w,h,d);add(k,g,c,x,y,z,0,0,rz,border)
 }
 function pen(k,c,...pts){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex([0,1,2,2,1,0]);
  g.computeVertexNormals();
  const n=g.attributes.normal;for(let j=0;j<3;j++)n.setXYZ(j,0,1,0);
  add(k,g,c)
 }
 // A soft ink seam running along a fitted garment.
 function seam(key,c,points,r=.01,sides=5){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  add(key,new T.TubeGeometry(curve,points.length*2,r,sides,false),c)
 }

 const wide=boss?1.22:elite?1.06:1;
 if(hero){
  sixFigures(look,{loft,curve,box,cone,seam,shade:v=>hand=v,wind:v=>wind=v,cloth,line})
 }else{
 // The long robes own their sleeves and split skirt. Do not skin a second
 // complete outfit underneath them, including its hidden outline pass.
 const robed=hero&&(look===1||look===3);
 const tailored=robed||hero&&look===4;
 // Working space: both leg bones run from 0 to 1 down their local Y.
 // The shoulder, forearm and shoe use lengths in model units along +X.
 {
  const rich=hero||boss, seg=rich?16:10, jean=boss?0x39373a:hero?0x262b2c:0x222325;
  const wrap=hero?0x868784:elite?0x655744:boss?0x494846:0x434447;
  const boot=hero?0x202426:0x191b1d, cuff=hero?hem:armored?0x9e8156:0x575756;
  for(let i=0;i<2;i++){
   const u='u'+i,v='v'+i,f='f'+i,a='a'+i,j='j'+i,s=i?1:-1;
   // Bias alternating valleys towards the seam; broad warm ridges and
   // narrow dark creases continue around the outline without extra decals.
   const folds=(amount,bend)=> (p,q,t)=>{
    const m=q+bend*t*s+.12*sin(t*5+q);
    const lobe=cos(4*m+.33*s)+.41*sin(3*q-5*t)+.22*sin(6*q+3*t);
    const crease=Math.max(0,-lobe);
    const r=1+amount*(lobe-.42*crease*crease);
    p.x*=r;p.z*=r;p.g*=1+amount*(lobe*1.85-crease*1.38)
   };
   const leg=(key,c,rows,edge=1,fn=null)=>loft(key,c,
    rows.map(([y,x,z,dx=0,dz=0,g=1])=>[y,x*wide,z*wide,dx*wide,dz*wide*s,g]),!rich&&key===v?9:seg,edge,fn);
   const arm=(key,c,rows,edge=1,fn=null,n=seg)=>loft(key,c,
    rows.map(([x,y,z,dy=0,dz=0,g=1])=>[x,y*wide,z*wide,dy*wide,dz*wide*s,g]),n,edge,fn,'x');
   if(robed){
    leg(v,wrap,[[.53,.099,.094],[.75,.092,.083],[1.05,.079,.067]],.61);
   }else{
    // Full trousers: hip to knee, excess cloth gathered over the bindings.
    leg(u,jean,[
     [-.14,.003,.003],[-.09,.115,.107],[.03,.155,.131,0,.003,.79],
     [.24,.168,.14,0,.011,.96],[.52,.177,.145,.002,.013,1.1],
     [.69,.163,.142,0,.015,.99],[.74,.154,.137,0,.014,.76],
     [.82,.161,.143,0,.013,1.11],[.99,.15,.133,0,.01,.98],
     [1.13,.12,.111,0,.005,.8],[1.21,.055,.05],[1.237,.003,.003]
    ],1,folds(.061,.38));
    leg(v,jean,[
     [-.17,.004,.004],[-.08,.115,.1,0,.005,.7],[.06,.153,.131,0,.011,1],
     [.14,.148,.133,0,.012,1.1],[.19,.143,.126,0,.01,.86],
     [.26,.155,.131,0,.009,.98],[.31,.133,.111,0,.007,.79],[.36,.09,.079,0,0,.48]
    ],.83,folds(.059,-.32));
    leg(v,wrap,[
     [.27,.083,.08],[.34,.111,.101,0,0,.62],[.43,.115,.099,0,0,.97],
     [.57,.107,.09],[.73,.09,.079],[.91,.081,.071,0,0,.78],[1.05,.078,.068]
    ],.82,(p,q,t)=>{p.g*=.94+.09*cos(20*t+1.64*cos(q))});
    for(const t of [.355,.685]){
     let r=t<.4?.119:.102;
     leg(v,ink,[[t,r,r*.91],[t+.044,r+.004,r*.91,0,0,1.25],[t+.089,r-.001,r*.87]],.34,
       (p,q)=>{p.y+=.037*cos(q)*(t<.4?-1:1)})
    }
   }
   // Soft cloth ankle boots, low heels, broad ball and a subtle upturn.
   const sole=(p,q,t)=>{
    const front=Math.max(0,cos(q));
    p.z*=1+.12*cos(q);p.y+=.039*front**4
   };
   leg(f,boot,[
    [.018,.162,.074,.049],[.036,.19,.085,.058,0,.74],[.063,.194,.091,.059],
    [.094,.181,.09,.056,0,1.1],[.119,.137,.087,.022],[.141,.104,.084,-.002],
    [.169,.096,.084,-.005,0,.89],[.19,.096,.086,-.006,0,1.15],[.193,.071,.065,-.006]
   ],1,sole);
   leg(f,hero?0x827b6a:0x444343,[[.004,.173,.081,.054],[.025,.191,.088,.057],[.037,.19,.086,.058]],.62,sole);
   // The exposed arm transitions from a rounded deltoid to a fuller
   // biceps and a narrow elbow, all in the same cross-section surface.
   if(boss&&i===1){
    arm(a,0x9d9284,[
     [-.137,.002,.002],[-.12,.085,.09,.012],[-.079,.128,.122,.023,.009],
     [-.017,.15,.149,.026,.012,1.08],[.046,.151,.151,.026,.017,1.05],
     [.095,.133,.135,.016,.019,.91],[.128,.12,.119,.006,.014,.82],
     [.17,.124,.123,.01,.01,.99],[.206,.131,.122,.015,.006,1.07],
     [.247,.122,.112,.007,.003],[.291,.105,.099,-.005,0,.88],
     [.335,.097,.09,-.014,0,.78],[.38,.066,.07,-.013],[.399,.002,.002]
    ],1,(p,q,t)=>{p.g*=.97+.078*sin(q*3+t*2)});
    arm(j,0x9d9284,[
     [-.081,.003,.003],[-.049,.071,.08,-.012,0,.72],
     [.006,.098,.096,-.008],[.054,.107,.107,.004,0,1.08],
     [.099,.109,.102,.005],[.16,.092,.089],[.183,.074,.073]
    ]);
   }else if(!tailored){
    const loose=hero||boss;
    arm(a,hero?cloth:boss?cloth:dark,[
     [-.133,.002,.002],[-.105,.104,.103,.009],[-.044,.15,.149,.016,.005],
     [.033,.165,.164,.013,.011,1.08],[.118,.159,.157,0,.012,1.01],
     [.18,.148,.149,-.01,.009,.82],[.211,.155,.143,-.022,.007,1.06],
     [.27,.153,.147,-.024,.003,.97],[.333,.146,.139,-.023,0,.94],
     [.393,.111,.103,-.021,0,.8],[.427,.044,.042,-.019],[.43,.003,.003,-.016]
    ],1,folds(.048,-.51));
    if(loose){
     // Falling hem lengthens on the underside. The tucked return at
     // the mouth leaves a dark lining around the narrow inner sleeve.
     arm(j,cloth,[
      [-.068,.06,.06,-.02],[-.023,.136,.128,-.026],[.029,.161,.142,-.046],
      [.084,.183,.153,-.062,0,1.03],[.117,.187,.15,-.07,0,.94],
      [.165,.201,.16,-.087],[.219,.211,.17,-.099,0,.89],
      [.24,.209,.169,-.1,0,.7],[.242,.17,.137,-.09,0,.34],[.227,.088,.073,0,0,.21]
     ],.89,folds(.046,.28));
     arm(j,dark,[[.196,.212,.173,-.097],[.219,.219,.178,-.101],[.244,.217,.174,-.101]],.48,folds(.032,.07));
     arm(j,cuff,[[.225,.225,.183,-.102],[.236,.223,.182,-.103]],0,folds(.021,.036))
    }else{
     arm(j,cloth,[
      [-.06,.035,.035],[-.021,.122,.117,-.018],[.052,.138,.128,-.019,0,1.04],
      [.115,.132,.125,-.018,0,.94],[.151,.11,.105,-.009,0,.74],[.17,.094,.094]
     ],.91,folds(.044,.38))
    }
   }
   const start=(hero||boss&&!i)?.197:.119;
   arm(j,ink,[[start,.112,.111],[start+.028,.117,.114,0,0,1.19],
    [.278,.087,.084],[.305,.083,.082,0,0,.84],[.327,.078,.073]],.8);
   arm(j,cuff,[[.285,.09,.089],[.299,.09,.088]],0);
   if(boss)arm(j,soot,[[.24,.107,.104],[.249,.109,.104],[.263,.103,.099]],.32,
    (p,q)=>{p.y+=.014*sin(q)});
   arm(j,boss?0x57473e:hero?0x433c34:soot,[
    [.292,.041,.045],[.314,.065,.061],[.339,.079,.072,.003],
    [.373,.083,.078,.003,0,1.1],[.401,.077,.077,0,0,.94],[.427,.059,.06,-.004],[.442,.003,.003,-.009]
   ],.93);
   if(rich)curve(j,boss?0x5e4e46:0x51493e,.364,.045,-.053*s,.057*wide,.035*wide,.035*wide,-.39,.019)
  }
 }

 const b='body',h='head',n=mob?16:26;
 // Cross-grain creases tighten at the waist, broaden at the hem.
 function fold(p,a,t){
  let b=a+.22*sin(2.8*t+a)+.24*t;
  const r=cos(b*6)*.67+sin(b*9-.6*t)*.44;
  const s=1+(.6+.4*cos(5*t))*r*.067;
  p.x*=s;p.z*=s;p.g*=1+r*.23
 }
 function dress(p,a,t){
  fold(p,a,t);
  const opening=Math.max(0,cos(a))**7;
  p.y+=(1-t)**2*(.14*opening+.049*sin(a*3)+.044*sin(a+.2));
  // Cut the side vents higher so the moving hip reads against the legs.
  if(hero){
   p.y+=(1-t)**2*(.029+.105*sin(a)**6-.036*cos(a-.4));
   p.z*=.9+.1*t
  }
  p.x-=(hero?.018:.063)*(1-t)*(1-cos(a));
  p.g*=1-.36*opening
 }
 const top=hero?cloth:boss?0x92857e:elite?0x594145:0x404047;
 function torso(p,a,t){
  if(!boss){fold(p,a,t);return}
  const side=Math.abs(sin(a)),front=Math.max(0,cos(a));
  let pec=Math.exp(-((p.y-.488)**2/.008+(side-.49)**2/.19));
  let back=Math.exp(-((p.y-.47)**2/.016+(side-.6)**2/.18));
  let trench=Math.exp(-Math.pow(sin(a)*11,2));
  let abs=Math.exp(-((p.y-.292)**2/.011))*cos((p.y-.307)*47);
  p.x+=front*(.072*pec+.017*abs-.021*trench)-.042*back*(1-front);
  p.g*=.93+(pec*.25-.24*trench+.087*abs)*front-.2*trench*(1-front)
 }
 if(!tailored)loft(b,top,[
  [.062,.14,.17],[.142,.185,.214*wide,0,0,.64],[.19,.188,.201*wide],[.236,.191,.218*wide],[.28,.196,.222*wide],
  [.314,.202,.234*wide],[.35,.209,.248*wide],[.381,.214,.255*wide,0,0,boss?.65:.83],
  [.411,.22,.277*wide],[.465,.229,.3*wide],[.53,.22,.323*wide],[.578,.208,.325*wide],
  [.621,.186,.284*wide],[.646,.151,.202*wide],[.693,.113,.117,0,0,.64],[.74,.108,.105]
 ],n,.9,torso);
 wind=hero||boss?1:0;
 if(!robed)loft(b,boss?0x403b45:hero?cloth:0x29292e,[
  [-.31,.329,.425*wide,0,0,.46],[-.302,.337,.434*wide,0,0,.65],[-.28,.33,.432*wide],[-.244,.325,.429*wide],[-.155,.303,.399*wide],
  [-.028,.26,.341*wide],[.06,.217,.261*wide],[.145,.181,.204*wide]
 ],n,.93,dress);
 wind=0;
 if(hero&&!look){
  // One curved mantle. Narrowing the return edge leaves room for the
  // forearms on either side. The off-centre hem catches the wind last.
  wind=2;
  const mantle=[];
  for(let i=0;i<=13;i++){
   const t=i/13;
   mantle.push([-.707+.656*t,.018+.078*t,.19+.129*t+.056*sin(PI*t),
     .043+.584*t-.032*sin(PI*t),-.092*(1-t),.88+.12*t])
  }
  loft(b,cloth,mantle,22,.29,(p,a,t)=>{
   const u=1-t,side=sin(a),fold=.018*cos(4*a+t);
   p.x+=(.11*side*side+fold)*(.47+.53*u);
   p.y+=u**3*(.104*side*side+.066*side+.048*sin(5*a+.8)+.021*sin(9*a));
   p.z+=.036*u*sin(4*t);p.g+=5*fold+.09*side
  },'x');
  wind=0
 }
 if(boss){
  // A split coat, lifted behind the stride. A lighter sliver runs down
  // the outer pleat, with the same vertex weights as the dark panel.
  wind=2;
  for(const side of [-1,1]){
   const length=side===1?.78:.9;
   const rows=[];
   for(let i=10;i>=0;i--){
    const u=i/10,sag=sin(PI*u);
    const z=side*(.143+.172*u+.027*sin(5*u));
    const y=.091-.58*u-.054*sag+.023*sin(8*u+side)+side*.048*sag;
    rows.push([-.123-length*u*u*.552-.127*u,.015+.049*sag,
     .156-.026*u+.015*sag,y,z,.81+.18*sag])
   }
   loft(b,side===1?0x28252d:cloth,rows,14,.51,(p,q,u)=>{
    p.g*=.92+.26*cos(3*q+u*2.47);
    p.y+=.036*sin(q*3.1+u*4.7)*sin(u*PI)+.089*(1-u)**4*sin(q*3);
    p.x+=.064*sin(q*3)*(1-u)**5;
    p.z+=side*.027*sin(4.7*u+q)
   },'x');
  }
  wind=0
 }
 if(!look){
  loft(b,soot,[[.044,.251,.302*wide],[.062,.25,.295*wide],[.1,.247,.28*wide],[.152,.223,.25*wide],[.181,.21,.233*wide]],n,.72,(p,a)=>{p.y+=.017*sin(2*a)});
  loft(b,boss?0x6e3530:line,[[.074,.268,.32*wide],[.115,.262,.31*wide],[.14,.252,.29*wide]],n,.28,(p,a)=>{p.y+=.018*cos(a-.24)});
  if(!mob){
   curve(b,0x201e1d,.243,.114,-.067,.045,.074,.082,.12,.022);
   curve(b,hem,.271,.124,-.067,.025,.044,.049,.11,0)
  }
 }
 if(!boss&&!look){
  // One uninterrupted curved yoke over both shoulder seams.
  const yoke=(p,a,t)=>{
   const front=cos(a),lift=Math.abs(sin(a));
   p.x+=(front<0?-.042:.011)*(1-t);
   p.y+=((.137*lift-.072*Math.max(-front,0)**6)+.027*sin(3*a))*(1-t);
   p.g*=.7+.32*t+.14*cos(a*5+t*.35);p.z*=1+.015*cos(8*a)
  };
  loft(b,relic?cloth:hero?(rain?0x49506b:fire?0x68433b:0x465252):armored?0x56414b:0x444349,[
   [.377,.262,.404*wide,0,0,.73],[.401,.269,.394*wide,0,0,.86],[.48,.263,.387*wide],
   [.555,.233,.361*wide],[.607,.202,.32*wide],[.651,.189,.232*wide],[.679,.151,.188]
  ],n,.77,yoke);
  if(!hero)loft(b,ink,[[.585,.208,.274,0,0,.7],[.638,.215,.253],[.701,.204,.211],[.748,.172,.176],[.756,.113,.122]],n,.58,(p,a,t)=>{
    p.y+=.023*sin(2*a+t*3)+.022*cos(a+2.55)
  });
  if(hero){
   const scarf=relic?relic.silk:fire?0xc33623:rain?0x656ebc:0x217e80;
   loft(b,scarf,[[.601,.222,.249],[.627,.229,.25],[.647,.224,.236],
    [.676,.223,.225],[.697,.205,.224],[.737,.178,.196],[.742,.142,.149]],24,.52,(p,a,t)=>{
    p.y+=.035*sin(2*a+.42)+.028*cos(a+2.51);
    p.g*=.85+.23*sin(t*6+a)
   });
   // The ferryman's broken crescent and a thin crossing wake.
   const wake=(y,z)=>{
    const x=.128+z-.153,a=(y-.435)*5.23+.34;
    const r=.173-.08*x;
    return [x,r*sin(a)-x*.109+.014,r*cos(a)+.012]
   };
   const arc=[];
   for(let i=0;i<17;i++){
    const u=i/16,a=-.57+4.93*u;
    arc.push(wake(.434+.096*sin(a),.153+.083*cos(a)))
   }
   seam('a1',hem,arc,.01,4);
   seam('a1',hem,[wake(.34,.046),wake(.407,.144),wake(.439,.212),wake(.5,.263)],.013,4);
   seam('a1',hem,[wake(.404,.139),wake(.391,.193),wake(.403,.241)],.006,4);
   // Narrow trim runs over the shoulder, following the yoke exactly.
   loft(b,hem,[[.39,.269,.406],[.403,.273,.401]],n,0,(p,a,t)=>yoke(p,a,.046+.044*t));
   for(let i=0;i<2;i++){
    loft('a'+i,hem,[[.245,.162,.151,-.02],[.256,.162,.151,-.022]],16,0,
     (p,a)=>{p.y+=.019*sin(a)},'x')
   }
  }
  if(hero||elite){
   seam(b,hem,[[.058,.706,.187],[.235,.585,.134],[.263,.458,-.047],[.226,.31,-.12],[.179,.172,-.16]],.022);
   seam(b,soot,[[.062,.704,.212],[.235,.57,.152],[.271,.448,-.029],[.235,.3,-.115],[.178,.17,-.151]],.014)
  }
 }else if(boss){
  // The outer robe drapes from the left deltoid and crosses the ribs.
  function drape(p,a,t){
   let stroke=sin(a+.19);
   p.y-=(.274+.264*stroke)*t;
   let height=Math.max(0,Math.min(1,(p.y-.144)/.305));
   let flare=.71+.29*height;
   p.z*=flare;
   p.x*=(.79+.21*height);
   p.g*=.91+.103*cos(a*4-.5*t)
  }
  loft(b,0x525156,[
   [.133,.258,.371],[.236,.278,.388],[.328,.3,.411],[.417,.311,.418],[.503,.318,.444],
   [.587,.319,.461],[.66,.297,.44],[.731,.29,.426]
  ],40,.83,drape);
  seam(b,0x393536,[[-.235,.392,-.216],[-.08,.648,-.224],[.106,.664,-.219],[.28,.529,-.133],[.296,.447,-.05],[.266,.329,.089],[.154,.18,.232]],.047,9);
  seam(b,0xb29a70,[[-.053,.684,-.221],[.12,.704,-.226],[.314,.55,-.134],[.332,.469,-.044],[.292,.349,.106],[.166,.197,.259]],.013);
  loft(b,0x292b2d,[[.597,.021,.023],[.68,.16,.185],[.723,.164,.188],[.74,.133,.157]],21,.48,(p,a)=>{p.y+=.028*cos(a)})
 }
 if(!hero){
  // An asymmetric half-mantle. Individual tapered widths make the
  // trailing edge read as split ink strokes from the overhead camera.
  const side=elite?1:-1,count=boss?3:elite?2:0;
  wind=2;
  for(let j=0;j<count;j++){
   const u=j/(count-1),rows=[];
   const length=(boss?.73:.58)*(1-.19*u+.078*sin(j*5));
   for(let i=10;i>=0;i--){
    const v=i/10,arch=sin(v*PI);
    const x=-.074-length*v;
    const y=.573-.101*u+(.084-.33*u)*v+.076*arch+.035*sin(v*6.7+j)*v;
    const z=side*(.257+.106*u+(.184+.142*u)*v+.057*arch+.087*sin(4.9*v+j)*v);
    const w=(.084+.053*(1-u))*(1-v**2.52)*(.94+.16*sin(12*v+j));
    rows.push([x,.002+w,.006+w*.29,y,z,.62+.39*arch])
   }
   loft(b,j===1?0x3e3840:j%2?0x24232a:0x181920,rows,6,.41,(p,q,t)=>{
    p.g*=.83+.24*sin(q+5*t);
    p.y+=.021*sin(2*q+9*t)*sin(t*PI);
    p.x+=.027*sin(q*2+18*t)*sin(t*PI);
    p.z+=side*.036*cos(q)*sin(t*PI)
   },'x');
   if(armored&&j%3===1){
    glow=83;
    loft(b,0x6f2626,rows.map(([x,ry,rz,y,z])=>[x,.009,.009,y+.15*ry,z+side*rz]),4,0,null,'x');
    glow=0
   }
  }
  wind=0;
  // The shoulder seal and its broken strokes share the crimson response
  // of the eyes. Warn reveals the pigment without a separate glow pass.
  const seal='a'+(side===1?1:0);
  glow=119;
  const onCloth=(x,a)=>{
   const r=(.164-.076*x)*wide;
   return [x,r*sin(a)-.104*x+.008,side*(.012+r*cos(a))]
  };
  seam(seal,0x722220,[onCloth(.03,.39),onCloth(.118,.85),onCloth(.2,.42),
    onCloth(.138,.16),onCloth(.089,.31)],.015,5);
  if(armored){
   seam(seal,0x822328,[onCloth(.178,.2),onCloth(.212,.11),onCloth(.262,-.13)],.012,5);
   seam(b,0x782723,[[-.148,.631,side*.221],[-.249,.584,side*.138],
    [-.275,.514,side*.012],[-.297,.475,side*.117],[-.273,.339,side*.099]],.016,5)
  }
  glow=0
 }
 if(hero&&!look){
  cone('lamp',ink,0,-.086,0,.012,.01,.183,7);
  loft('lamp',fire?0xf2a241:rain?0xbcb9dd:0xc19452,[[-.356,.048,.052],[-.324,.092,.091],[-.256,.102,.106],[-.202,.081,.085],[-.184,.048,.05]],12,.73);
  for(let s of [-1,1])cone('lamp',soot,0,-.272+s*.08,0,.077,.073,.041,12)
 }
 // A single hinged sash for the traveller and captain. Other travellers
 // carry their individual identifiers instead of sharing the same tails.
 if((hero&&!look)||boss){
  // The second hinge sits at 42 percent of this length in the rig.
  const span=(boss?.92:1.012)-.164, dyed=boss?0x53403a:hem;
  const w=boss?.055:.043;
  const ripple=(p,a,t)=>{p.x+=.023*sin(t*PI);p.z+=.022*sin(PI*t*1.17);p.g*=1+cos(a)*.24};
  loft('r1',dyed,[[-span*.442,w,.02,.001],[-span*.33,w,.018,.029],[-span*.22,w,.018,.047],[-span*.123,w,.017,.048],[-span*.05,w,.02,.026],[0,w,.022]],7,.43,ripple,'x');
  loft('m1',dyed,[[-span*.541,.003,.002,.068,.061,.55],[-span*.502,.025,.009,.05,.049],[-span*.49,w,.015,.02,.038],[-span*.42,w,.015,-.004,.042],[-span*.31,w,.014,-.024,.033],[-span*.21,w,.016,-.025,.011],[-span*.1,w,.017,-.013,.006],[.021,w,.018]],7,.42,ripple,'x');
 }

 // Heads face +X. Tapered strokes wrap the cheeks and hang clear of the
 // silhouette. All of the ink, including the underside of the hat, is
 // baked into the same rigid joint as the face.
 {
  const n=hero||boss?22:12,masked=!hero&&!boss;
  const hair=0x1b1d21,hairLight=0x42444a;
  const skin=boss?0x73696a:hero?0xbca28c:0x6a6360;
  function brush(color,side,axis,rows,smooth=0){
   if(smooth){
    const path=new T.CatmullRomCurve3(rows.map(([x,y,z])=>new T.Vector3(x,y,z)));
    const samples=path.getPoints((rows.length-1)*smooth);
    rows=samples.map((q,i)=>{
     const a=Math.floor(i/smooth),b=Math.min(a+1,rows.length-1);
     return [q.x,q.y,q.z,rows[a][3]+(rows[b][3]-rows[a][3])*(i/smooth-a)]
    })
   }
   let prev;
   for(const [x,y,z,w] of rows){
    const a=[x,y,z*side],b=[x,y,z*side];
    a[axis]+=w;b[axis]-=w;
    if(prev){
     pen(h,color,...prev[0],...prev[1],...a);
     pen(h,color,...prev[1],...a,...b)
    }
    prev=[a,b]
   }
  }
  loft(h,skin,[
   [hero?-.099:-.069,.012,.012,.089],[hero?-.076:-.049,.099,.092,.058,0,.64],
   [hero?-.032:-.004,.147,.131,.026,0,.84],[.077,.172,.153,.014],
   [.153,.179,.151,.005],[.226,.172,.149,-.009],[.305,.092,.09,-.04]
  ],n,.76);
  // Hairline pulled back at the temples.
  loft(h,hair,[
   [-.06,.085,.117,-.117],[.057,.153,.163,-.056],
   [.191,.179,.18,-.032],[.253,.179,.166,-.014],
   [.326,.13,.124,-.043],[.362,.04,.05,-.065],[.363,0,0,-.065]
  ],n,1,(p,a,t)=>{
   p.g*=.83+.16*cos(11*a+2.4*t);
   p.y+=.012*sin(5*a+t)
  });
  for(const side of [-1,1]){
   // White, pupil, and an angled, brush-tapered eyebrow.
   if(hero){
    brush(0x5d4842,side,1,[[.191,.109,.017,.003],[.18,.112,.071,.023],[.132,.132,.13,.003]]);
    brush(0xefe7d9,side,1,[[.193,.106,.021,.001],[.185,.109,.066,.007],[.15,.12,.112,0]]);
    brush(ink,side,1,[[.196,.111,.028,.001],[.189,.114,.058,.011],[.174,.117,.085,.004],[.141,.128,.126,0]]);
    brush(0x927567,side,1,[[.168,.082,.094,.001],[.147,.073,.114,.004],[.102,.057,.136,0]]);
    brush(hair,side,0,[[.019,.221,.147,.016],[.059,.103,.173,.018],
     [.071,-.086,.183,.009],[.027,-.249,.211,0]],4)
   }else{
    brush(ink,side,1,[[.198,.106,.011,.002],[.186,.109,.062,.03],[.16,.12,.107,.021],[.117,.14,.166,.002]]);
    glow=255;
    brush(0xfb3023,side,1,[[.202,.103,.018,.002],[.197,.108,.061,.014],
     [.171,.12,.106,.012],[.122,.14,.166,0]]);
    brush(0xff9d74,side,2,[[.197,.091,.064,.002],[.202,.111,.064,.008],[.198,.124,.064,0]]);
    glow=93;
    brush(0x8a1819,side,0,[[.109,.14,.162,.002],[.076,.145,.18,.013],
     [.04,.135,.188,.006],[-.059,.168,.184,0]]);
    glow=0
   }
   brush(ink,side,1,[[.19,.126,.012,.003],[.185,.14,.064,boss?.019:.012],
    [.153,.156,.107,boss?.013:.008],[.111,.16,.142,0]]);
   brush(hair,side,0,[[.07,.231,.134,.054],[.082,.142,.147,.033],
    [.076,.093,.154,.024],[.107,hero?-.096:.012,.149,0]]);
   if(!masked){
    curve(h,skin,.004,.068,.153*side,.035,.061,.023,-.26,0);
    brush(hairLight,side,0,[[.025,.247,.152,.003],[.067,.162,.163,.006],[.07,.08,.16,0]]);
    brush(hair,side,0,[[.057,.221,.128,.013],[.11,.161,.133,.011],
     [.122,.086,.135,.006],[.149,.027,.142,0]]);
    brush(hair,side,0,[[-.109,.176,.132,.062],[-.133,.024,.152,.058],
     [-.228,-.085,.176,.031],[-.32,-.147,.208,0]],3);
    brush(hairLight,side,0,[[-.157,.136,.146,.004],[-.17,.008,.164,.007],
     [-.209,-.064,.187,0]]);
    brush(0x5d423a,side,1,[[.182,.015,0,.004],[.174,.013,.043,.003],[.16,.018,.068,0]]);
   }
  }
  if(masked){
   // Tied kerchief, cloth folds at the cheek and a low knot at the nape.
   loft(h,elite?0x443c40:0x202128,[[-.102,.058,.073,.052],[-.083,.117,.107,.039],
    [-.047,.16,.139,.022],[.019,.187,.163,.012],[.093,.184,.161,.01]],n,.68,(p,a,t)=>{
     p.x+=.024*Math.pow(Math.max(0,cos(a)),6)*t;
     p.y-=.046*sin(a)**2*t;
     p.g*=.78+.16*sin(3*a+7*t)
   });
   loft(h,elite?0x483934:0x191b20,[[.17,.195,.18,-.008],[.192,.201,.184,-.009],
    [.23,.194,.181,-.011],[.258,.184,.174,-.015]],n,.6,
    (p,a,t)=>{p.y+=.021*sin(a+.7*t);p.g*=.75+.19*cos(5*t)});
   for(const side of [-1,1]){
    brush(ink,side,1,[[-.16,.193,.068,.038],[-.27,.159,.088,.034],
     [-.396,.184,.136,.017],[-.52,.119+.079*side,.187,0]],3);
    brush(hair,side,0,[[.02,.18,.159,.027],[.044,.088,.174,.023],[.015,-.033,.194,0]])
   }
  }else{
   loft(h,skin,[[.041,.008,.013,.192],[.056,.025,.031,.188],[.08,.023,.02,.188],
    [.133,.014,.016,.171]],10,0);
  }
  if(!hero){
   // High knot with a tied root and a rounded, uneven coil.
   loft(h,hair,[[.276,.055,.061,-.065],[.343,.071,.068,-.086],
    [.38,.094,.086,-.094],[boss?.435:.412,.101,.088,-.107],[boss?.468:.432,.089,.076,-.115],
    [boss?.495:.461,.049,.051,-.126],[boss?.51:.477,0,0,-.132]],boss?18:10,.84,
    (p,a,t)=>{p.g*=.86+.18*cos(7*a-3*t)});
   loft(h,boss?0x814038:0x4e4943,[[.331,.083,.083,-.079],[.365,.084,.083,-.084]],12,.26)
  }
  if(armored){
   // The captain wears swept temple blades. The larger silhouette
   // carries two curved, unequal horns with a dark lacquered root.
   for(const s of [-1,1]){
    const tall=boss?(s===1?.55:.424):(s===1?.259:.193);
    const rows=[];
    for(let i=0;i<=12;i++){
     const t=i/12,bend=sin(t*PI),width=(boss?.086:.064)*(1-t**1.4)+.002;
     const x=.063-(boss?.152:.327)*t-.108*bend;
     const y=.159+t*tall;
     const z=s*(.121+.207*t+.106*bend);
     rows.push([y,width,width*.78,x,z,.76+.22*cos(i*2.7)+.26*t])
    }
    loft(h,boss?0x24212a:0x544850,rows,10,.71,(p,a,t)=>{
     p.g*=.93+.24*cos(3*a+5*t)
    });
    glow=125;
    loft(h,0x9b241e,rows.slice(1,11).map(([y,w,d,x,z])=>[y,.008,.01,x+w*.9,z+s*d*.37]),5,0);
    glow=0;
    if(elite){
     brush(0xa69e8e,s,1,[[.222,.07,.001,.014],[.19,.058,.081,.025],
      [.148,.085,.146,.023],[.103,.143,.17,0]],3);
     brush(0x847977,s,1,[[.217,.056,.01,.009],[.195,.016,.064,.015],
      [.146,-.029,.116,0]],3)
    }
   }
   glow=150;
   brush(0xc23327,1,2,[[.175,.161,0,.005],[.202,.195,0,.032],
     [.211,.233,0,.012],[.19,.272,0,0]]);
   glow=0
  }
  if(boss){
   loft(h,0x29282a,[[-.181,0,0,.084],[-.127,.065,.059,.097],[-.058,.089,.09,.088],
    [-.011,.082,.118,.084],[.001,.047,.094,.111]],16,.74,(p,a,t)=>{
     p.g*=.8+.2*cos(8*a+t)
   });
   for(const side of [-1,1]){
    brush(hair,side,1,[[.193,.039,.006,.005],[.186,.031,.05,.014],
     [.158,.011,.091,.013],[.121,-.049,.119,0]],3);
    brush(0x797572,side,0,[[.052,.248,.16,.009],[.046,.136,.174,.017],
     [.042,.053,.173,.008],[.091,.002,.146,0]]);
    brush(hair,side,1,[[-.142,.327,.023,.019],[-.24,.211,.071,.057],
     [-.287,.115,.128,.061],[-.407,.059,.201,.04],[-.531,.088,.245,0]],4);
    brush(0x323337,side,1,[[-.143,.295,.053,.012],[-.259,.18,.107,.024],
     [-.317,.073,.141,.022],[-.433,-.063,.238,0]],4);
    brush(hair,side,1,[[-.151,.349,.034,.01],[-.277,.257,.084,.015],
     [-.412,.201,.119,.01],[-.558,.214,.152,0]],4);
    brush(0x805c4a,side,1,[[.178,.098,.077,.002],[.151,.088,.11,.004],[.124,.093,.142,0]])
   }
  }
  if(hero&&!look){
   // Upturned woven brim. The lower shell runs inside-out, then a small
   // binding closes the rim before the upper surface climbs to the crown.
   const hat=fire?0xb5a18b:rain?0xb0b5c2:0xbebbac;
   const shell=[[.206,.591],[.218,.561],[.249,.472],[.296,.359],
    [.36,.241],[.421,.154],[.452,.094],[.46,.052]];
   function bend(p,a,t){
    const r=Math.hypot(p.x,p.z);
    p.x*=.928;p.z*=.915;
    p.y=.209+(p.y-.206)*.723+p.x*.143-.082*p.z+r*(.014*sin(3*a+.4)+.005*sin(9*a));
    p.g*=.95+.043*sin(5*a+.6)+.055*sin(13*a+4*t)+.035*cos(23*a-2*t)
   }
   loft(h,0x585651,[[.308,.14,.14],[.251,.35,.35],[.182,.591,.591]],64,0,bend);
   loft(h,0x28292b,[[.182,.591,.591],[.189,.603,.603],[.203,.603,.603],
    [.206,.591,.591]],80,0,bend);
   hand=3;loft(h,hat,shell.map(([y,r])=>[y,r,r]),80,0,(p,a,t)=>{
    bend(p,a,t);
    p.g*=(1-.19*Math.pow(Math.max(0,cos(16*a)),5))*(.87+.13*t);
    p.y+=.002*cos(16*a)
   });
   hand=0;
   // Fine bamboo ribs, lighter broken lines and the ink-dark cap.
   for(let i=0;i<16;i++){
    const a=i*PI/8;
    let prev;
    for(let j=0;j<shell.length;j++){
     const [y,r]=shell[j],p={x:r*cos(a),y:y+.0035,z:r*sin(a),g:1};
     bend(p,a,j/7);
     const w=.0015+.002*(1-j/7),dx=w*sin(a),dz=w*cos(a);
     const q=[p.x+dx,p.y,p.z-dz],s=[p.x-dx,p.y,p.z+dz];
     if(prev&&(i*7+j*5)%19!==3){
      const color=i%4?0x9d9a91:0x807d74;
      hand=3;pen(h,color,...prev[0],...prev[1],...q);
      pen(h,color,...prev[1],...q,...s);hand=0
     }
     prev=[q,s]
    }
   }
   hand=3;loft(h,relic?line:fire?0x8a3227:rain?0x424365:0x263638,[[.416,.17,.17],[.434,.146,.146],
    [.453,.098,.098]],40,0,bend);
   hand=0;loft(h,0x27282a,[[.45,.109,.109],[.472,.084,.084],[.48,.046,.046],[.481,0,0]],32,.45,bend)
  }
 }

 }
 if(hero)glow=255;
 if(relic||kit>=0){
  if(relic)insignia(relic,add,loft,curve);
  else ware(kit,add,loft);
  glow=0;
 }else for(const s of fire?['sword','twin']:['sword']){
  const len=boss?1.98:fire?1.31:rain?1.71:hero?1.55:elite?1.42:1.14;
  const th=boss?.081:fire?.042:rain?.024:hero?.032:.043;
  const col=fire?0x782f28:rain?0x34365c:boss?0x252326:0x272d32;
  loft(s,ink,[[-.249,.004,.004],[-.227,.043,.042],[-.19,.033,.034],[.147,.026,.026]],10,.52,null,'x');
  loft(s,armored?0xaa8a61:line,[[.088,.042,.063],[.112,.119,.078],[.137,.124,.077],[.165,.052,.046]],12,.66,null,'x');
  const lineY=t=>(boss?.217:fire?.064:mob?.044:.018)*t**3;
  let sides=boss?14:8;
  let span=[],shine=[];
  for(let j=0;j<=sides;j++){
   const t=j/sides,point=t===1,hh=th*(point?.018:1-.23*t+.32*Math.sin(t*3.14));
   let h=lineY(t)+(point&&boss?.063:0),x=.147+t*len;
   span.push([x,hh,point?.002:.023,h,0,.82+t*.4]);
   shine.push([x,point?.001:boss?.009:.006,point?.001:.012,h-hh*.86])
  }
  loft(s,col,span,8,.67,null,'x');
  loft(s,boss?0xaca58b:hero?glint:0x92908b,shine,6,0,null,'x');
  if(hero||boss){
   loft(s,hem,[[-.219,.043,.043],[-.19,.044,.044],[-.181,.033,.034]],8,.17,null,'x');
   for(let j=0;j<3;j++)cone(s,hem,.039+j*.019,0,0,.034,.034,.006,7,-PI/2)
  }
 }

 if(rain){
  cone('bell',line,0,-.125,0,.015,.014,.25,5);
  cone('bell',0xf7d797,0,-.277,0,.027,.072,.114,8);
  cone('bell',ink,0,-.331,0,.075,.075,.014,8);
  pen('bell',line,-.035,-.312,0,.033,-.312,0,-.067,-.526,0);
  pen('bell',hem,0,-.317,-.029,0,-.317,.029,.032,-.5,.044)
 }

 if(look){
  hand=wind=glow=0;
  clothes(look,{loft,curve,box,cone,pen,seam,shade:v=>hand=v,wind:v=>wind=v});
  hand=wind=0
 }
 if(names.length>countJoints)throw Error('Rig exceeds uniform palette');
 // Adult silhouette. Taper the hip and waist independently of the shoulder,
 // lengthen the sleeves to match the forearms and keep the old contact planes.
 for(let i=0;i<joints.length;i++){
  const id=names[joints[i]],k=i*3,y=positions[k+1];
  let xz=1,sy=1,sz=1;
  if(id==='body'){
   const waist=Math.exp(-((y-.156)**2)/.048);
   xz=(hero?.994:boss?.982:.915)-(hero?.104:.11)*waist;
   sy=hero?1.025:boss?1.055:1.079;
   sz=(hero?1.032:.97)-(hero?.129:.098)*waist
  }else if(id==='u0'||id==='u1'||id==='v0'||id==='v1'){
   xz=sz=hero?.965:boss?.937:.884
  }else if(id==='a0'||id==='a1'||id==='j0'||id==='j1'){
   xz=hero?1.19:boss?1.098:1.113;
   sy=sz=hero?.938:boss?.941:.899
  }else if(id==='sword'||id==='twin'){
   xz=hero?1.058:boss?1.065:1
  }
  if(look===4&&(id==='body'||id[0]==='a'||id[0]==='u')){xz*=1.08;sz*=1.24}
  if((look===2||look===3||look===5)&&id==='body')sz*=.89;
  positions[k]*=xz;positions[k+1]*=sy;positions[k+2]*=sz;
  normals[k]/=xz;normals[k+1]/=sy;normals[k+2]/=sz
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 geo.setAttribute('inkEdge',new T.Float32BufferAttribute(edges,1));
 geo.setAttribute('inkFlow',new T.Uint8BufferAttribute(flow,2,true));
 geo.setAttribute('washTag',new T.Uint8BufferAttribute(pigmentTags,1));
 geo.setAttribute('inkJoint',new T.Uint8BufferAttribute(joints,1));
 geo.setIndex(indices);
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),4.2);
 return {geo,names}
}
export function warmCast(kind){
 if(!cache.has(kind))cache.set(kind,pattern(kind))
}

// Extract the very same visible triangles. Actor geometry remains immutable
// and cached. Callers can dispose both geometry and material independently.
export function showcaseSword(index){
 if(!Number.isInteger(index)||index<0||index>33)throw RangeError('Unknown relic');
 const kind=index<10?'relic'+index:oldKind(index-10);
 warmCast(kind);
 const {geo,names}=cache.get(kind),bone=names.indexOf('sword'),a=geo.attributes;
 const twin=names.indexOf('twin'),bell=names.indexOf('bell');
 const dy=index===25?.312:index===26?.423:.246;
 const remap=new Map(),pos=[],norm=[],wash=[],triangles=[];
 for(let i=0;i<a.position.count;i++){
  const j=a.inkJoint.getX(i);
  if((j!==bone&&j!==twin&&j!==bell)||a.inkEdge.getX(i)>0)continue;
  remap.set(i,pos.length/3);
  for(const [data,attr] of [[pos,a.position],[norm,a.normal],[wash,a.color]]){
   data.push(attr.getX(i),attr.getY(i),attr.getZ(i))
  }
  if(twin>=0)pos[pos.length-2]+=j===twin?-dy:dy;
  if(j===bell)pos[pos.length-3]-=.212
 }
 for(const i of geo.index.array)if(remap.has(i))triangles.push(remap.get(i));
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 shape.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
 shape.setAttribute('color',new T.Float32BufferAttribute(wash,3));
 shape.setIndex(triangles);shape.computeBoundingBox();
 const center=shape.boundingBox.getCenter(new T.Vector3());
 shape.center();shape.computeBoundingSphere();
 const time=new T.Vector3(0,0,-.35);
 const material=new T.ShaderMaterial({
  transparent:index===9,
  vertexColors:true,uniforms:{alloy:{value:index<10?index:wareAlloy(kind)},season:{value:time},offset:{value:center}},
  vertexShader:`
  uniform vec3 offset;
  varying vec3 nn,eye,pigment;
  varying vec4 metalP;
  void main(){
   nn=normalize(normalMatrix*normal);pigment=color;
   metalP=vec4(position+offset,1.);
   vec4 pos=modelViewMatrix*vec4(position,1.);
   eye=isOrthographic?vec3(0.,0.,1.):-pos.xyz;
   gl_Position=projectionMatrix*pos;
  }`,
  fragmentShader:`
  ${surface}
  varying vec3 nn,eye,pigment;
  void main(){
   float fogging=${index===9?'smoothstep(1.14,2.,metalP.x)':'0.'};
   gl_FragColor=vec4(lacquer(pigment,normalize(nn),normalize(eye)),1.-.9*fogging);
   #include <colorspace_fragment>
  }`
 });
 const mesh=new T.Mesh(shape,material);
 mesh.userData.tick=t=>{time.x=t};
 return mesh
}

export function fighter(kind='hero',look=0){
 const root=new T.Group(),nodes={};
 root.userData.look=look;
 if(!look)warmCast(kind);
 const {geo,names}=look?pattern(kind,look):cache.get(kind),matrices=new Float32Array(countJoints*16);
 const season=new T.Vector3(),xuan=new T.Vector3(1,0,0);root.userData.wash=xuan;
 const paint=new T.ShaderMaterial({
  vertexColors:true,fog:true,vertexShader,fragmentShader,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),inkBones:{value:matrices},season:{value:season},xuan:{value:xuan},
   alloy:{value:emblem(kind)?.index??wareAlloy(kind)}}
 });
 root.add(new T.Mesh(geo,paint));
 function joint(name,par,x=0,y=0,z=0){
  let j=new T.Object3D();j.position.set(x,y,z);if(par)par.add(j);nodes[name]=j;return j
 }
 const rig=joint('rig'),body=joint('body',rig,0,.86),head=joint('head',body,.045,.73),lamp=joint('lamp',body,-.065,.088,.37);
 let mob=kind==='mob',boss=kind==='boss',wide=boss?1.22:kind==='elite'?1.06:1;
 let arms=[],feet=[],upper=[],lower=[],tails=[];
 for(let i=0;i<2;i++){
  let a=joint('a'+i,body,0,.53,(i?1:-1)*.254*wide),b=joint('j'+i,a,.324);
  arms.push([a,b]);feet.push(joint('f'+i,rig));upper.push(joint('u'+i,rig));lower.push(joint('v'+i,rig))
 }
 const sword=joint('sword',arms[1][1],.357);
 const relic=emblem(kind);
 const kit=wareID(kind);
 const fire=kind==='fire',rain=kind==='rain',hero=kind==='hero'||fire||rain||!!relic||kit>=0;
  const armFit=hero?1.19:boss?1.098:1.113;
 head.scale.setScalar(hero?.897:boss?.827:.829);
 head.position.set(.054,hero?.781:boss?.791:.8,0);
 for(let i=0;i<2;i++){
  arms[i][0].position.set(0,hero?.561:boss?.56:.573,(i?1:-1)*(hero?.267:.251)*wide);
  arms[i][1].position.x=.324*armFit
 }
 sword.position.x=.357*armFit;
 if(hero&&!look)lamp.position.set(.394,.159,.003)
 else lamp.position.set(-.059,.112,.294);
 for(let foot of feet)foot.scale.set(.87,.94,.81);
 const twin=fire||paired(kit)?joint('twin',arms[0][1],.357*armFit):null;
 const bell=rain?joint('bell',sword,-.212):null;
 for(let i=0;i<(mob?1:3);i++){
  let a=joint('r'+i,body,-.17,.134-.023*i,.113+(i-1)*.11),b=joint('m'+i,a,-.42*((mob?.48:boss?.92:1.012)-.164*i));
  tails.push([a,b])
 }
 const down=new T.Vector3(0,-1,0),flipLeg=new T.Quaternion(0,0,1,0),vec=new T.Vector3();
 function bone(j,x,y,z,X,Y,Z){
  vec.set(X-x,Y-y,Z-z);j.position.set(x,y,z);j.scale.y=vec.length();j.quaternion.setFromUnitVectors(down,vec.normalize()).multiply(flipLeg)
 }
 const fitRobe=makeRobe(look,{rig,body,feet,lower,nodes,geo,names});
 const palette=names.map(name=>nodes[name].matrixWorld);
 function skin(){
  if(fitRobe)fitRobe()
  rig.updateMatrixWorld(true);
  for(let i=0;i<palette.length;i++)palette[i].toArray(matrices,16*i)
 }
 // Blade angles are relative to the facing direction. Keep the grip glued
 // to its palm while shoulder, elbow and torso contribute to the same arc.
 const world=new T.Quaternion(),orient=new T.Euler();
 function aim(blade,i,yaw,pitch){
  blade.userData.yaw=yaw;blade.userData.pitch=pitch
  const [upper,fore]=arms[i];
  blade.quaternion.copy(body.quaternion).multiply(upper.quaternion).multiply(fore.quaternion)
       .invert().multiply(world.setFromEuler(orient.set(0,yaw,pitch)))
 }
 // Two-bone pose constraint in the torso frame. The forearm follows
 // the other palm on the heavy silhouette even when the chest turns.
 const endPoint=new T.Vector3(),pole=new T.Vector3(),elbow=new T.Vector3(),axisX=new T.Vector3(1,0,0);
 const hinge=new T.Quaternion(),local=new T.Quaternion();
 function joinHands(a0,b0,a1,b1){
  endPoint.set(-.136,.008,.003).applyQuaternion(sword.quaternion).add(sword.position)
   .applyQuaternion(b1.quaternion).add(b1.position)
   .applyQuaternion(a1.quaternion).add(a1.position).sub(a0.position);
  const d=Math.max(.09,Math.min(.679*armFit,endPoint.length()));
  endPoint.normalize();
  pole.set(.15,-1,-.35);
  pole.addScaledVector(endPoint,-pole.dot(endPoint)).normalize();
  const t=(d*d+(.324**2-.357**2)*armFit**2)/(2*d);
  elbow.copy(endPoint).multiplyScalar(t).addScaledVector(pole,Math.sqrt(Math.max(0,(.324*armFit)**2-t*t)));
  endPoint.multiplyScalar(d).sub(elbow).normalize();
  a0.quaternion.setFromUnitVectors(axisX,elbow.normalize());
  hinge.setFromUnitVectors(axisX,endPoint);
  b0.quaternion.copy(local.copy(a0.quaternion).invert().multiply(hinge))
 }

 root.userData.nodes=nodes;
 if(relic){
  // Read the tip of the actual fitted mesh once, including the costume scale.
  if(geo.userData.tip===undefined){
   const {position,inkJoint}=geo.attributes;
   const swordId=names.indexOf('sword');
   let tip=0;
   for(let i=0;i<position.count;i++)if(inkJoint.getX(i)===swordId)tip=Math.max(tip,position.getX(i));
   geo.userData.tip=tip
  }
  root.userData.tip=geo.userData.tip
 }

 const spec={root,kind,rig,body,head,arms,feet,upper,lower,tails,lamp,season,aim,sword,twin,bell,bone,joinHands,relic,kit,fire,rain}
 const dance=relic?makeDance(spec):null
 const legacy=hero?makeLegacy(spec):null
 const foe=hero?null:makeFoe(spec)
 const stride=hero?makeStride(spec):null
 const support=makeSupport(spec,hero)
 const u=root.userData
 u.plant=[0,0];u.resetMotion=support.reset
 if(hero)u.legacy=(t,m,a,p,move)=>{legacy(t,m,a,p,move);skin()}
 u.pose=(t,m=0,a='idle',p=0,move,react=0)=>{
  p=Math.min(1,Math.max(0,p))
  u.plant[0]=u.plant[1]=1
  if(hero){
   if(dance&&(a==='idle'||(move?.ix===relic.index&&a===move.action))){
    head.rotation.x=feet[0].rotation.x=feet[1].rotation.x=0
    dance(t,0,p,a==='idle'?null:move)
   }else legacy(t,0,a,p,move)
   stride.step(t,m,a,p,move)
  }else foe(t,m,a,p,move,react)
  support.apply(a,p,move)
  // Compress the rise between ankle and hip, retaining planted feet and
  // recalculating both leg vectors before the final ground clearance pass.
  if(hero){
   const sink=Math.max(0,body.position.y-.4)*.129
   body.position.y-=sink
   for(let i=0;i<2;i++){
    const hip=upper[i].position,knee=lower[i].position,ankle=feet[i].position
    const cy=Math.max(.144,knee.y-.46*sink)
    bone(upper[i],hip.x,hip.y-sink,hip.z,knee.x,cy,knee.z)
    bone(lower[i],knee.x,cy,knee.z,ankle.x,ankle.y+.09,ankle.z)
   }
  }
  if(hero&&a!=='dead')stride.clear()
  skin()
 }
 u.pose(0);return root
}
