import * as T from 'three';

// The workshop's original catalogue order is independent of the save slots.
const old={0:'hero',3:'fire',4:'rain'};
export const oldKind=i=>old[i]??('ware'+i);
export const wareID=k=>/^ware(?:[1-9]|1\d|2[0-3])$/.test(k)?Number(k.slice(4)):-1;
export const paired=i=>i===10||i===15||i===16;
const finishes=[1,3,8,2,4,9,6,4,9,3,2,2,1,8,9,3,9,6,4,4,6,2,5,6];
export function wareAlloy(k){
 const i=wareID(k);
 if(i>=0)return finishes[i];
 return k==='hero'?1:k==='fire'?2:k==='rain'?4:-1
}
const {PI,cos,sin}=Math,TAU=2*PI;
// Shape and ornament vary for every entry. Materials, light and paper are
// baked into the shared actor buffer, including the two-handed silhouettes.
export function ware(i,add,loft){
 const black=0x151728,ink=0x273039,slate=0x495560,gold=0xe3b76a,lt=0xffe8ad,
 white=0xfffbeb,blue=0x3086b8,ice=0xb1e9ff,leaf=0x57af90,jade=0x155856,
 red=0xbb332e,orange=0xf39338,plum=0x9e5787,pink=0xf5b9df,violet=0x6467be,
 spark=0xc9d9ff,pine=0x284237,brass=0xac7138;
 let k='sword';
 const both=f=>{for(let s of [1,-1])f(s)};
 const pair=f=>{f(1);k='twin';f(-1);k='sword'};
 const lon=(c,p,e=.38,n=12)=>loft(k,c,p,n,e,null,'x');
 const rec=(c,x,y,z,w,h,d,angle=0)=>add(k,new T.BoxGeometry(w,h,d),c,x,y,z,0,0,angle);
 const stone=(c,x,y,z,r,b=r,d=r,a=0)=>add(k,new T.SphereGeometry(1,10,7).scale(r,b,d),c,x,y,z,0,0,a);
 const disk=(c,x,y,z,r,d)=>add(k,new T.CylinderGeometry(r,r,d,32),c,x,y,z,PI/2);
 const ring=(c,x,y,z,r,w,a=0,l=TAU)=>add(k,new T.TorusGeometry(r,w,6,Math.ceil(l*6),l),c,x,y,z,0,0,a);
 function pin(c,x,y,z,m,shape=4){
  const g=new T.OctahedronGeometry(m);g.setIndex(Array.from({length:g.attributes.position.count},(_,j)=>j));
  add(k,g,c,x,y,z,0,0,shape===4?0:.4)
 }
 function wire(c,p,w=.009){
  const line=new T.CatmullRomCurve3(p.map(([x,y,z=0])=>new T.Vector3(x,y,z)));
  add(k,new T.TubeGeometry(line,p.length*3,w,5,false),c)
 }
 // A closed ink cell with solid sides. Recalculate the index only at load.
 function cell(c,points,d=.025,z=0,e=.008){
  const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const g=new T.ExtrudeGeometry(path,{depth:2*d,bevelEnabled:false,steps:1});
  g.setIndex(Array.from({length:g.attributes.position.count},(_,j)=>j));
  add(k,g,c,0,0,z-d,0,0,0,e)
 }
 function point(c,x,y,r,z=0,b=r){
  cell(c,[[x+r,y],[x+.2*r,y+.22*b],[x,y+b],[x-.19*r,y+.2*b],[x-r,y],[x-.17*r,y-.2*b],[x,y-b],[x+.2*r,y-.2*b]],.008,z,0)
 }
 const loop=(n,f)=>{for(let j=0;j<n;j++)f(TAU*j/n,j)};
 function stem(c,m=gold,end=.19){
  lon(ink,[[-.25,0,0],[-.22,.042,.042],[-.15,.038,.038],[end,.034,.034]],.44);
  for(let a of [-.225,-.18,.108,end-.021])lon(m,[[a,.045,.045],[a+.016,.045,.045]],0);
  lon(c,[[-.149,.043,.043],[.089,.038,.038]],.09);
  both(s=>{for(let j=0;j<4;j++)rec(ink,-.127+j*.057,0,s*.039,.013,.065,.007,s*.44)});
  pin(m,-.235,0,0,.051)
 }
 function cord(x,y,z,c){
  wire(c,[[x,y,z],[x-.046,y-.094,z],[x-.161,y-.166,z]],.012);
  stone(gold,x-.161,y-.165,z,.026);
  cell(c,[[x-.161,y-.166],[x-.265,y-.266],[x-.486,y-.286],[x-.322,y-.31],[x-.393,y-.355],[x-.263,y-.326]],.012,z,.002)
 }
 function wings(c,r,l){
  both(s=>cell(c,[[.085,0],[.111,s*r*.58],[l*.8,r*.96*s],[l*.65,r*.58*s],[l,s*r*.69],[.223,s*r*.18],[.226,0]],.05))
 }
 function reed(c,x,r){lon(c,[[x,r,r],[x+.012,r*1.13,r*1.13],[x+.036,r,r]],.11)}
 function spellbox(c){
  rec(ink,.33,0,0,.49,.396,.36);
  rec(c,.33,0,0,.396,.408,.377);
  for(let x of [.117,.541])rec(brass,x,0,0,.057,.423,.411);
  both(s=>{rec(gold,.33,s*.206,0,.452,.025,.38);pin(lt,.33,0,s*.187,.075)})
 }
 switch(i){
 case 1: // 见山 · a weathered stele above a line of gilded summits
  stem(slate);
  cell(ink,[[.075,-.217],[.26,-.24],[.214,.01],[.26,.24],[.074,.214],[.046,0]],.077);
  cell(slate,[[.136,-.156],[.676,-.171],[.711,-.128],[.746,-.166],[1.601,-.16],[1.79,-.051],[1.71,.034],[1.72,.106],[1.64,.162],[.193,.166]],.061);
  both(s=>{
   rec(black,.881,0,s*.064,1.386,.037,.009);
   wire(lt,[[.3,-.135,s*.068],[.736,-.005,s*.07],[.681,.079,s*.07],[1.034,-.005,s*.07],[.972,.143,s*.07],[.548,.071,s*.07],[.33,.13,s*.07]],.012);
   for(let j=0;j<5;j++)rec(gold,1.12+.086*j,.03,s*.069,.021,.088,.01,j%2?.36:-.25);
   pin(gold,.161,0,s*.076,.07)
  });break;
 case 2: // 迟雪 · suspended hexagonal crystal and pale, translucent ridges
  stem(blue,ice);cord(-.226,0,0,blue);
  lon(blue,[[.12,.076,.037],[.56,.059,.04],[1.713,.041,.026],[1.991,0,0]],.32,4);
  wire(white,[[.13,0,.041],[1.64,0,.029],[1.92,0,.01]],.013);
  loop(6,a=>{
   const q=cos(a),v=sin(a);
   lon(a<PI?ice:white,[[.144,.042,.042],[.267,.056,.04,.124*q,.124*v],[.472,.001,.001,.234*q,.234*v]],.14,5)
  });
  both(s=>{pin(white,.159,0,s*.061,.056);point(ice,1.545,0,.094,s*.03,.062)});
  break;
 case 5: // 青崖 · climbing winglets and an asymmetrical cloud cusp
  stem(jade);cord(-.23,0,0,leaf);wings(gold,.254,.536);
  cell(jade,[[.14,.095],[1.37,.093],[1.3,.156],[1.858,.033],[1.287,-.133],[1.35,-.06],[.18,-.08]]);
  both(s=>{
   wire(lt,[[.19,.02,s*.03],[.86,.018,s*.03],[1.8,.032,s*.03]],.01);
   wire(leaf,[[.25,.04,s*.043],[.432,.096,s*.04],[.496,.012,s*.037],[.794,-.012,s*.03],[.877,.045,s*.036]],.02);
   pin(leaf,.143,0,s*.061,.067)
  });break;
 case 6: // 断章 · floating folios
  stem(plum);wings(brass,.181,.322);
  cell(0x4c3055,[[.164,-.11],[.62,-.13],[.792,-.01],[.58,.13],[.152,.106]],.035);
  cell(0x623457,[[.759,-.121],[1.075,-.096],[1.171,.011],[1.057,.108],[.747,.124],[.857,0]],.034);
  cell(plum,[[1.211,-.122],[1.74,.02],[1.437,.126],[1.187,.1],[1.264,.01]],.026);
  for(let x of [.361,.509,.943,1.392]){
   both(s=>rec(pink,x,.012,s*.037,.014,.09,.006,.318))
  }
  for(let [x,y] of [[.723,.198],[1.149,-.21],[1.408,.222]]){rec(plum,x,y,0,.132,.076,.019,.494);rec(pink,x,y,0,.074,.01,.024,.494)}
  break;
 case 7: // 无弦 · lacquered lyre scroll
  stem(violet);cord(-.227,0,0,violet);
  lon(spark,[[.168,.063,.034],[1.601,.045,.024],[1.78,0,0]],.22,4);
  both(s=>{
   const len=s===1?1.4:.84;
   wire(ink,[[.118,0],[.291,s*.18],[len*.7,s*.273],[len,s*.19]],.046);
   for(let a=0;a<3;a++)wire(a%2?spark:gold,[[.219,.067*s],[len*(1-.152*a),(.188+a*.041)*s]],.009);
   pin(gold,len,s*.19,0,.06);pin(violet,.149,0,.04*s,.065)
  });break;
 case 8: // 扶疏 · branching verdigris
  stem(jade);wings(pine,.249,.55);
  lon(leaf,[[.11,.07,.052],[.947,.089,.045],[1.818,0,0]],.4,5);
  both(s=>{
   cell(jade,[[.736,0],[1.091,.211*s],[1.58,s*.303],[1.145,.12*s],[.96,0]]);
   for(const [x,y] of [[.36,.198],[1.209,.205],[.924,.088]])stone(leaf,x,y*s,0,.132,.044,.021,.83*s);
   wire(gold,[[.158,0,s*.068],[.957,.002,s*.05],[1.699,0,s*.01]],.011)
  });break;
 case 9: // 晦明 · alternating halves, lunar halo
  stem(black,white);
  cell(ink,[[.14,.147],[.736,.128],[.828,.081],[1.425,.076],[1.807,0],[1.41,-.096],[.737,-.083],[.624,-.156],[.125,-.154]],.048);
  both(s=>{
   cell(white,[[.17,0],[1.778,0],[1.422,.073*s],[.838,.065*s],[.652,.122*s],[.152,.144*s]],.006,s*.056,0);
   point(gold,.379,0,.119,s*.068,.154)
  });
  ring(gold,.429,0,0,.24,.023);ring(black,.407,0,0,.218,.035,.47,4.4);break;
 case 10: // 裂帛 · paired vermilion streamers
  pair(s=>{
   stem(red);
   cell(0x96232b,[[.125,-.048],[.494,-.142],[.946,-.103],[1.28,.102],[1.387,.312],[1.122,.111],[.994,.149],[.736,.048],[.476,.125],[.163,.073]],.039);
   wire(lt,[[.237,-.072],[.564,-.125],[.94,-.106],[1.27,.099],[1.371,.287]],.019);
   wire(red,[[-.22,0],[-.326,-.166],[-.533,-.14],[-.681,-.192,.099]],.033);
   pin(gold,.163,0,s*.05,.049)
  });break;
 case 11: // 吞霞 · a curved sun sail and coronet
  stem(red);cord(-.206,0,0,orange);
  disk(orange,.279,.128,0,.21,.072);ring(gold,.279,.128,0,.192,.044);
  both(s=>{point(lt,.279,.128,.135,s*.04);pin(white,.279,.128,s*.054,.04)});
  loop(12,a=>pin(orange,.279+.244*cos(a),.128+.244*sin(a),0,.054));
  lon(red,[[.18,.065,.051],[.62,.142,.052,-.131],[1.117,.169,.048,-.197],[1.523,.123,.037,-.093],[1.781,.062,.021,.045],[1.959,0,0,.231]],.5,7);
  wire(lt,[[.217,-.053],[.63,-.263],[1.101,-.367],[1.54,-.199],[1.913,.171]],.024);
  break;
 case 12: // 照江 · flowing blue banner
  lon(ink,[[-.648,0,0],[-.579,.047,.047],[1.413,.04,.043]],.27);
  for(let x of [-.524,.435,1.02,1.215,1.32])reed(gold,x,.054);
  cell(blue,[[1.263,0],[1.294,.169],[2.02,0],[1.294,-.169]],.038);
  lon(white,[[1.235,.064,.064],[1.391,.046,.063],[2.08,0,0]],.11,4);
  cell(0x3987a0,[[1.305,0],[1.101,-.193],[.98,-.205],[.68,-.328],[.951,-.293],[.797,-.403],[1.174,-.28]],.015);
  wire(ice,[[1.264,-.06,.02],[1.125,-.224,.02],[.966,-.248,.02],[.78,-.301,.02]]);
  break;
 case 13: { // 栖鹭 · alternating scalloped paper, ribs and a hanging bead
  lon(brass,[[-.143,.025,.026],[1.316,.026,.026]],.2);
  pin(gold,1.336,0,0,.052);
  wire(ink,[[-.115,0],[-.234,.036],[-.259,.119],[-.164,.147]],.032);
  const p=(a,t)=>[1.28-.35*t**1.52,.651*t*cos(a),.651*t*sin(a)];
  loop(16,(a,n)=>{
   const b=a+TAU/16,v=[],faces=[];
   for(let j=0;j<=5;j++){
    const t=j*.2;
    v.push(...p(a,t),...p(b,t));
    const l=j*2;
    if(j)faces.push(l,l-1,l-2,l,l+1,l-1,l-2,l-1,l,l-1,l+1,l)
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
   geo.setIndex(faces);geo.computeVertexNormals();
   const normals=geo.attributes.normal;
   for(let j=0;j<normals.count;j++)normals.setXYZ(j,.7,.72*cos(a),.72*sin(a));
   add(k,geo,n%4===1?0x345d78:n%2?blue:white);
   wire(ink,[p(a,0),p(a,.42),p(a,.78),p(a,1)],.012);
   wire(gold,[p(a,.92),p(b,.92)],.012);
   wire(ink,[p(a,1),p((a+b)/2,.951),p(b,1)],.012)
  });
  cord(.934,-.64,0,blue);break
 }
 case 14: // 赶月 · bamboo and silver crescent
  lon(pine,[[-.587,0,0],[-.536,.05,.05],[1.594,.069,.071],[1.764,.018,.017,.037]],.45);
  for(let j=0;j<6;j++){
   const x=-.478+.391*j;
   reed(j%2?leaf:gold,x,.067);
   if(j%2)both(s=>stone(leaf,x+.122,s*.098,0,.181,.033,.024,.654*s))
  }
  ring(lt,1.55,0,0,.257,.031,.982,4.31);break;
 case 15: // 叩天 · sculpted lion mask
  pair(s=>{
   stone(ink,.058,0,0,.314,.201,.197);
   reed(gold,-.19,.202);reed(brass,-.113,.211);
   for(let j=0;j<9;j++)stone(slate,.089,.157*cos(j*.696),.157*sin(j*.696),.212,.102,.101);
   stone(brass,.113,0,s*.185,.205,.184,.108);
   both(q=>{
    stone(black,.136,q*.079,s*.28,.087,.037,.026,q*.389);
    stone(lt,.164,q*.084,s*.299,.034,.019,.017);
    stone(slate,.259,q*.072,s*.237,.093,.063,.058);
    pin(white,.312,q*.072,s*.251,.041)
   });
   pin(ink,.211,0,s*.295,.062);pin(gold,-.052,0,s*.27,.059)
  });break;
 case 16: // 双鲤 · one jade, one gold
  pair(s=>{
   const c=s>0?jade:brass;
   ring(c,.273,0,0,.286,.057);ring(lt,.273,0,0,.248,.02);
   for(let q of [1,-1]){
    stone(q>0?leaf:gold,.445,.224*q,0,.13,.071,.069,-.53*q);
    pin(black,.496,.197*q,.059*s,.026);
    cell(c,[[.135,.231*q],[.068,.369*q],[.179,.307*q],[.319,.404*q],[.254,.221*q]])
   }
  });break;
 case 17: // 柳信 · pleated paper fan and falling petals
  stem(plum);cord(-.2,0,0,pink);
  for(let j=0;j<14;j++){
   const angle=(j-7)*.146,mid=angle+.073;
   const p=(a,d)=>[.076+cos(a)*d,sin(a)*d];
   cell(j%2?0xd5a9c5:white,[p(angle,.307),p(angle,.938),p(mid,1),p(angle+.146,.94),p(angle+.146,.308)],.017,j%2?.006:0,0);
   wire(j%2?plum:ink,[p(angle,.082),p(angle,.946)],.022);
   wire(plum,[p(angle,.814),p(angle+.146,.814)],.032);
   both(s=>wire(gold,[[...p(angle,.912),.029*s],[...p(mid,.957),.029*s],[...p(angle+.146,.915),.029*s]],.009));
   if(j%3===0)stone(plum,...p(mid,.65),0,.067,.034,.033,mid)
  }
  wire(ink,[[.12,.043],[.589,.83]],.028);pin(gold,.158,0,.019,.07);break;
 case 18: // 远汀 · a constellation floats in a crescent
  both(s=>{
   wire(ink,[[0,0],[.086,.237*s],[.025,.453*s],[-.279,.667*s],[-.392,.965*s]],.054);
   wire(gold,[[0,0,.049],[.086,.237*s,.047],[.021,.456*s,.051],[-.28,.669*s,.054],[-.391,.958*s,.05]],.012);
   wire(spark,[[-.39,.954*s],[-.496,0]],.008);
   pin(violet,-.356,.844*s,0,.081);
   cell(violet,[[0,.391*s],[.226,.563*s],[.123,.539*s],[-.113,.636*s]])
  });
  pin(gold,0,0,.041,.086);
  wire(violet,[[-.512,0,.037],[.916,0,.037]],.012);
  point(spark,.856,0,.183,.042,.095);break;
 case 19: // 醒狮 · drum with raised tacks and paired beaters
  stone(red,.398,0,0,.389,.386,.192);
  both(s=>{
   disk(ink,.398,0,.14*s,.36,.088);
   disk(white,.398,0,.194*s,.314,.044);
   ring(gold,.398,0,.206*s,.319,.024);
   disk(violet,.398,0,.217*s,.242,.014);
   point(lt,.398,0,.199,.233*s);
   loop(15,a=>pin(lt,.398+.338*cos(a),.338*sin(a),s*.206,.023));
   wire(brass,[[.321,s*.113,.241],[.895,.405*s,.219]],.022);
   stone(red,.867,s*.389,.226,.074)
  });break;
 case 20: // 悬丝 · articulated mask beneath a rosewood arch
  spellbox(0x644158);
  rec(ink,1.094,0,0,.08,.854,.097,.172);
  for(let j=-2;j<=2;j++)wire(pink,[[.579,.077*j,0],[1.078-j*.03,.169*j,0]],.007);
  stone(black,.832,0,0,.161,.191,.106);
  both(s=>{
   pin(plum,.942,.156*s,0,.084);
   both(q=>stone(white,.844,.068*s,.099*q,.056,.02,.015,s*.381))
  });pin(gold,.897,0,.103,.025);break;
 case 21: // 碎星 · five floating stars above a lacquer casket
  spellbox(red);
  for(const [x,y,r] of [[.817,0,.15],[.897,-.355,.092],[1.15,-.19,.076],[1.25,.087,.113],[.91,.295,.087]]){
   wire(orange,[[.552,0],[x,y]],.012);
   point(gold,x,y,r);pin(lt,x,y,0,r*.44)
  }break;
 case 22: // 照骨 · concentric bronze mirror
  stem(brass);
  disk(brass,.601,0,0,.408,.094);
  loop(12,a=>pin(gold,.601+.357*cos(a),.357*sin(a),0,.055));
  both(s=>{
   ring(ink,.601,0,.051*s,.324,.045);
   ring(gold,.601,0,.061*s,.295,.021);
   stone(0x88b2a1,.601,0,.071*s,.28,.28,.052);
   stone(white,.63,.086,.119*s,.156,.025,.012,.62);
   point(lt,.704,.13,.075,s*.131)
  });break;
 case 23: // 点睛 · pale bristles carrying dark wet pigment
  lon(0x702d29,[[-.387,.026,.026],[-.364,.049,.049],[.908,.044,.044]],.41);
  for(let x of [-.353,.562,.701,.761])reed(gold,x,.058);
  lon(white,[[.803,.071,.071],[.938,.098,.099],[1.045,.081,.08],[1.17,.069,.063,.008]],.29);
  lon(black,[[1.13,.068,.064,.008],[1.285,.043,.047,.036],[1.471,0,0,.131]],.27);
  loop(9,a=>wire(plum,[[.826,.075*cos(a),.075*sin(a)],[.938,.102*cos(a),.102*sin(a)],[1.17,.061*cos(a)+.008,.061*sin(a)]],.005));
  ring(gold,-.36,0,0,.075,.016);cord(-.36,-.068,0,plum);break;
 default:throw Error('Unknown workshop shape '+i)
 }
}
