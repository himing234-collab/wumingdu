import * as T from 'three';

// The scarf, engraved panel and reflected light share an ink palette.
// Body length, half-width, ink, dyed silk, reflecting facet, inscription, metal, robe.
const emblems=[
 [1.63,.088,0x694322,0xc28629,0xf5bc50,0xffefab,0xe1b464,0x393431], // 轩辕
 [1.66,.068,0x112555,0x1a6aac,0x087fce,0x87efff,0xe1bc7b,0x273348], // 湛卢
 [1.58,.081,0x691321,0xc32b27,0xe52e21,0xffb563,0xecba6e,0x43282b], // 赤霄
 [1.67,.097,0x443e3b,0x8a6b43,0xaba69f,0xfff9db,0xca9c5b,0x37363a], // 泰阿
 [1.72,.073,0x252257,0x4752aa,0x4955bf,0xffdc73,0xe6ac47,0x272846], // 七星龙渊
 [1.54,.087,0x174042,0x478074,0x65a589,0xffdf9a,0xb68950,0x273c39], // 干将
 [1.59,.072,0x30233d,0x8f568c,0x70628e,0xf5d2ff,0xbaa06c,0x372d3d], // 莫邪
 [1.17,.071,0x211e26,0x92323a,0x6e6c79,0xe1e0d9,0xb8b1a2,0x2c292e], // 鱼肠
 [1.61,.075,0x32516b,0x66abbf,0x9edcf4,0xeeffff,0xafd7e1,0x2e4049], // 纯钧
 [1.67,.065,0x093b33,0x108866,0x2bc392,0xc5ffe2,0x8ab39a,0x203a35]  // 承影
];
export function emblem(kind){
 if(!/^relic[0-9]$/.test(kind))return null;
 const index=+kind[5];
 const [length,w,ink,silk,facet,shine,metal,robe]=emblems[index];
 return {index,length,w,ink,silk,facet,shine,metal,robe}
}


// Shapes are modelled in local sword space. All inlays and both decorated
// faces enter the actor's existing geometry buffer, with no extra draw pass.
export function insignia(relic,add,loft){
 const {index:id,length:L,w,ink,silk,facet,shine,metal}=relic;
 const s='sword',deep=0x1b1c1f,gold=0xd6a456,brass=0x87582b,silver=0xbdbeb7;
 const {sin,cos,PI}=Math;
 const spindle=(color,rows,sides=12)=>loft(s,color,rows.map(([x,r,d=r])=>[x,r,d]),sides,0,null,'x');
 function plate(color,xy,depth,z=0,bevel=.005){
  const path=new T.Shape(xy.map(([x,y])=>new T.Vector2(x,y)));
  const raw=new T.ExtrudeGeometry(path,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1});
  raw.setIndex(Array.from({length:raw.attributes.position.count},(_,i)=>i));
  add(s,raw,color,0,0,z-depth/2)
 }
 function trim(color,points,r=.006,loop=false){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),loop);
  add(s,new T.TubeGeometry(path,Math.max(points.length*2,6),r,5,loop),color)
 }
 function oval(color,x,y,z,w,h,d,n=10){
  const geo=new T.SphereGeometry(1,n,6);
  geo.scale(w,h,d);add(s,geo,color,x,y,z)
 }
 function jewel(color,x,y,z,r,count=8,ratio=1){
  const geo=new T.CylinderGeometry(r*.58,r,r*.55,count);geo.rotateX(PI/2);geo.scale(1,ratio,1);
  add(s,geo,color,x,y,z,z<0?PI:0);
 }
 function ring(color,x,y,z,r,t,start=0,span=PI*2){
  add(s,new T.TorusGeometry(r,t,6,22,span),color,x,y,z,0,0,start)
 }
 function pair(fn){fn(1);fn(-1)}
 function wings(color,xy,depth=.058){
  pair(k=>plate(color,xy.map(([x,y])=>[x,k*y]),depth))
 }
 function bands(color,...xs){
  for(const x of xs)spindle(color,[[x,.038],[x+.006,.043],[x+.014,.043],[x+.019,.038]])
 }
 function wrap(color,loops,a,b,reverse=false){
  const p=[];
  for(let i=0;i<=loops*7;i++){
   const t=i/(loops*7),v=t*loops*2*PI*(reverse?-1:1);
   p.push([a+(b-a)*t,.036*cos(v),.036*sin(v)])
  }
  trim(color,p,.004)
 }
 // Individual ornaments are constructed as volumes. In the catalogue a
 // half-turn reveals the reverse face rather than a mirrored decal.
 switch(id){
  case 0:{ // 轩辕 · rectangular bronze seal, paired square scrolls, solar disk
   spindle(brass,[[-.306,0],[-.29,.057],[-.258,.058],[-.234,.042],[.143,.041]],8);
   spindle(gold,[[-.29,.062],[-.268,.069],[-.246,.065],[-.235,.039]],8);
   for(let i=0;i<5;i++){
    const x=-.213+i*.05;
    spindle(i%2===0?0xbf873a:0x754222,[[x,.043],[x+.006,.049],[x+.013,.049],[x+.018,.041]],8)
   }
   wings(brass,[[.069,-.007],[.061,.106],[.028,.125],[.028,.189],[.166,.189],[.183,.123],[.241,.091],[.236,-.009]],.071);
   wings(gold,[[.071,.007],[.073,.104],[.04,.13],[.04,.177],[.155,.177],[.17,.115],[.216,.089],[.232,.009]],.083);
   pair(f=>{
    for(const k of [-1,1]){
     const points=[[.209,.057],[.126,.079],[.107,.119],[.071,.133],[.064,.157],[.124,.159],[.137,.113],[.116,.086]];
     trim(ink,points.map(([x,y])=>[x,k*y,.048*f]),.007);
     trim(shine,[[.065,.164*k,.048*f],[.129,.164*k,.048*f],[.15,.127*k,.048*f]],.003)
    }
    ring(brass,.139,0,.047*f,.057,.012);ring(shine,.139,0,.05*f,.046,.004);
    jewel(f>0?0xff9d26:0xd6c395,.139,0,.05*f,.038,14)
   });break
  }
  case 1:{ // 湛卢 · blue silk binding, a hollow ring and two curled waves
   spindle(ink,[[-.247,0],[-.235,.044],[-.149,.036],[.089,.036],[.174,.048]]);
   ring(brass,-.265,0,0,.05,.018);ring(gold,-.265,0,0,.038,.009);
   wrap(0x0c1326,7,-.19,.076);bands(gold,-.224,.065);
   wings(brass,[[.06,-.01],[.079,.071],[.044,.117],[-.012,.118],[.042,.16],[.113,.168],[.158,.109],[.321,.087],[.225,.057],[.266,0]]);
   pair(k=>{
    trim(gold,[[.206,.065*k,0],[.148,.135*k,0],[.109,.196*k,0],[.05,.19*k,0],[.051,.145*k,0],[.094,.16*k,0]],.017);
    pair(f=>trim(shine,[[.044,.131*k,.029*f],[.096,.145*k,.034*f],[.152,.095*k,.034*f],[.263,.079*k,.024*f]],.005))
   });
   pair(f=>{
    ring(brass,.139,0,.039*f,.064,.016);
    jewel(0x07418d,.139,0,.048*f,.05,7);
    jewel(0x82eeff,.139,0,.061*f,.022,5);
   });break
  }
  case 2:{ // 赤霄 · lacquer, folded firebird pinions and a drop of cinnabar
   spindle(0x261c1c,[[-.336,0],[-.316,.029],[-.265,.057],[-.21,.044],[-.167,.037],[.103,.036]]);
   spindle(brass,[[-.345,0],[-.287,.036],[-.246,.06],[-.221,.046],[-.21,.032]],7);
   wrap(0x601b1d,8,-.18,.072);bands(gold,-.201,.06);
   wings(brass,[[.06,0],[.076,.083],[.126,.106],[.172,.205],[.244,.235],[.192,.143],[.288,.178],[.208,.071],[.279,.064],[.212,-.008]]);
   pair(k=>{
    trim(metal,[[.072,.053*k,0],[.147,.106*k,0],[.179,.212*k,0],[.24,.239*k,0]],.011);
    pair(f=>{
     trim(0xd3471e,[[.138,.026*k,.035*f],[.161,.107*k,.034*f],[.212,.176*k,.035*f]],.009);
     trim(gold,[[.145,.03*k,.035*f],[.186,.08*k,.036*f],[.259,.15*k,.035*f]],.005)
    });
   });
   oval(gold,.137,0,0,.082,.073,.053);
   pair(f=>{jewel(0xbc0e14,.137,0,.055*f,.046,9,1.23);jewel(0xff4019,-.268,0,.052*f,.024,7)});
   break
  }
  case 3:{ // 泰阿 · stepped iron block, hammered shoulders, square gold boss
   spindle(0x312e2c,[[-.335,0],[-.335,.085],[-.258,.083],[-.233,.047],[.115,.039]],8);
   spindle(0xa37a48,[[-.344,0],[-.344,.073],[-.325,.089],[-.296,.089],[-.282,.077]],8);
   for(let i=0;i<6;i++){
    const x=-.224+i*.044;
    spindle(i%2?0x584a3c:metal,[[x,.048],[x+.006,.054],[x+.017,.054],[x+.022,.048]],8)
   }
   plate(0x403833,[[.039,-.133],[.039,.133],[.092,.133],[.092,.183],[.184,.183],[.184,.143],[.244,.143],[.244,-.143],[.184,-.143],[.184,-.183],[.092,-.183],[.092,-.133]],.108);
   wings(metal,[[.054,.075],[.054,.119],[.115,.119],[.115,.165],[.158,.165],[.158,.119],[.225,.119],[.225,.075]],.127);
   plate(brass,[[.049,0],[.142,.088],[.235,0],[.142,-.088]],.143);
   plate(shine,[[.079,0],[.142,.061],[.205,0],[.142,-.061]],.16);
   plate(ink,[[.104,0],[.142,.036],[.18,0],[.142,-.036]],.175);
   break
  }
  case 4:{ // 七星龙渊 · the Pole Star and its orbit
   spindle(0x241b31,[[-.304,0],[-.268,.045],[-.23,.037],[.114,.035]]);
   ring(gold,-.283,0,0,.051,.012);oval(ink,-.28,0,0,.045,.043,.044);
   wrap(0x553242,5,-.21,.067);wrap(brass,5,-.21,.067,true);
   bands(gold,-.236,.067);
   wings(brass,[[.069,0],[.054,.124],[.012,.176],[.122,.154],[.169,.214],[.193,.141],[.278,.103],[.189,.063],[.26,0]]);
   pair(k=>{
    oval(gold,.143,k*.133,0,.045,.053,.051);
    pair(f=>jewel(0x9d2011,.143,k*.134,.048*f,.023,6));
   });
   oval(ink,.135,0,0,.091,.093,.053);
   pair(f=>{
    ring(metal,.135,0,f*.047,.079,.008);
    for(let i=0;i<7;i++){
     const a=i*2*PI/7;
     jewel(shine,.135+.054*cos(a),.054*sin(a),f*.052,.011,5)
    }
    jewel(0xc97c34,.135,0,.057*f,.031,4)
   });break
  }
  case 5:{ // 干将 · oxidized bronze ribs and swallow fork
   spindle(0x586449,[[-.328,.008],[-.307,.059],[-.25,.055],[-.217,.041],[.169,.046]],8);
   for(let i=0;i<8;i++)spindle(i%3?ink:brass,[[-.294+.049*i,.043],[-.277+.049*i,.056],[-.26+.049*i,.043]],8);
   wings(0x485439,[[.048,0],[.055,.093],[.159,.177],[.154,.111],[.245,.138],[.181,.079],[.213,0]],.067);
   pair(k=>pair(f=>trim(metal,[[.071,.022*k,.042*f],[.093,.086*k,.04*f],[.147,.133*k,.04*f]],.008)));
   plate(brass,[[.054,-.018],[.135,.092],[.255,.039],[.281,0],[.255,-.039],[.135,-.092]],.089);
   pair(f=>{ring(ink,.144,0,f*.05,.041,.009);jewel(metal,.144,0,f*.051,.025,6)});
   break
  }
  case 6:{ // 莫邪 · plum blossom over a bronze crescent
   spindle(0x363226,[[-.303,0],[-.28,.034],[-.159,.039],[.134,.037]]);
   oval(metal,-.276,0,0,.054,.061,.055);wrap(0x866551,9,-.193,.057);
   bands(ink,-.213,.066);
   plate(0x644d3a,[[.031,-.148],[.041,-.082],[.064,0],[.041,.082],[.031,.148],[.145,.085],[.256,.046],[.273,0],[.256,-.046],[.145,-.085]],.054);
   pair(k=>trim(metal,[[.22,.055*k,0],[.125,.088*k,0],[.053,.15*k,0],[-.029,.16*k,0]],.019));
   pair(f=>{
    ring(0x6c7a57,.13,0,.033*f,.069,.017);
    for(let i=0;i<5;i++){
     const a=i*2*PI/5;
     oval(0xb87cad,.131+.039*cos(a),.039*sin(a),.055*f,.027,.029,.017)
    }
    jewel(shine,.131,0,.065*f,.019,5);jewel(ink,-.276,0,.055*f,.029,5)
   });break
  }
  case 7:{ // 鱼肠 · short dark bow with a sweeping asymmetrical fin
   spindle(0x50382a,[[-.263,.001],[-.252,.043],[-.15,.04],[-.091,.033],[.053,.048],[.163,.039]]);
   spindle(deep,[[-.293,0],[-.276,.047],[-.244,.068],[-.209,.04]],7);
   bands(silver,-.213,.041);bands(deep,.061,.079);
   plate(0x262329,[[.056,-.037],[.062,.069],[.098,.144],[.163,.182],[.254,.191],[.202,.163],[.169,.115],[.154,.037],[.183,-.06],[.246,-.117],[.175,-.112],[.11,-.092]],.076);
   pair(f=>{
    trim(silver,[[.227,.185,f*.04],[.147,.154,.046*f],[.104,.091,.045*f],[.098,-.044,.045*f],[.188,-.106,.045*f]],.007);
    jewel(silk,.13,.027,f*.044,.026,5);
    jewel(metal,-.251,0,f*.063,.016,6)
   });break
  }
  case 8:{ // 纯钧 · clear ice, openwork crystal leaves and a split pommel
   spindle(0x31637b,[[-.32,0],[-.26,.031],[.105,.036]]);
   pair(k=>plate(metal,[[-.367,0],[-.273,.069*k],[-.186,.012*k],[-.27,.038*k]],.036));
   wrap(0x85c1ce,7,-.207,.072);bands(silver,-.206,.062);
   wings(0x47708c,[[.086,0],[.047,.069],[.123,.127],[.227,.088],[.194,.04],[.273,0]],.054);
   wings(metal,[[.085,.031],[.054,.105],[.097,.189],[.143,.129],[.209,.091],[.114,.097]],.037);
   wings(shine,[[.101,.022],[.164,.107],[.291,.145],[.192,.069]],.043);
   plate(silver,[[.024,0],[.113,.076],[.292,0],[.113,-.076]],.073);
   pair(f=>jewel(0x7bd0ee,.126,0,.046*f,.055,4,.83));break
  }
  case 9:{ // 承影 · jade bamboo, hollowed leaf and cloud ribbons
   spindle(0x192e25,[[-.281,0],[-.271,.046],[-.173,.032],[.099,.036]]);
   ring(0x21382d,-.279,0,0,.059,.019);
   bands(metal,-.205,-.121,-.036,.051);
   wings(ink,[[.052,-.008],[.076,.142],[.028,.194],[.151,.158],[.17,.101],[.247,.078],[.184,-.009]],.054);
   pair(k=>{
    trim(0x51927a,[[.204,.045*k,0],[.112,.119*k,0],[.053,.198*k,0],[.002,.202*k,0]],.014);
    pair(f=>trim(metal,[[.096,.027*k,.032*f],[.123,.126*k,.034*f],[.165,.087*k,.038*f],[.138,.062*k,.039*f]],.006))
   });
   oval(ink,.13,0,0,.068,.095,.05);
   pair(f=>{
    ring(metal,.129,0,.047*f,.053,.007);
    jewel(0x35b988,.129,0,.053*f,.04,8,1.25)
   });break
  }
 }

 const profile=[
  [1,.98,.975,.962,.95,.95,.93,.91,.9,.87,.86,.55,0],
  [.91,.87,.93,.97,1,1,.96,.91,.86,.86,.81,.62,0],
  [.89,1,.90,.86,.85,.87,.9,.95,.94,.91,.84,.65,0],
  [1,1,1,1,1,.99,.99,.99,.98,.98,.96,.74,0],
  [.92,.84,.965,.91,.86,.87,.84,.81,.78,.75,.69,.39,0],
  [.88,.89,.71,.74,.81,.88,.94,.97,.95,.92,.82,.62,0],
  [.85,.93,.95,.9,.77,.86,.96,.95,.87,.78,.69,.38,0],
  [.88,.98,.96,.85,.79,.81,.88,.94,1,1.06,1,.8,0],
  [.87,1,.83,.93,.96,.95,.96,.95,.94,.94,.84,.61,0],
  [1,.98,.94,.91,.87,.83,.79,.71,.63,.51,.41,.31,0]
 ][id];
 const vertices=[],colors=[],elements=[],swatch=new T.Color();
 const xAt=t=>(id===7?.101:.146)+L*t,cy=t=>id===7?.027*sin(t*6.9):id===9?.018*t*t:0;
 const width=t=>{const f=t*12,i=Math.min(11,Math.floor(f));return w*(profile[i]+(profile[i+1]-profile[i])*(f-i))};
 const thick=t=>Math.min(1,(1-t)*8)*([.035,.029,.033,.041,.027,.037,.032,.028,.026,.022][id]-.007*t);
 function quad(a,b,c,d,col,x0=1,x1=x0,rev=false){
  const n=vertices.length/3;
  swatch.setHex(col);
  vertices.push(...a,...b,...c,...d);
  for(const f of [x0,x1,x1,x0])colors.push(swatch.r*f,swatch.g*f,swatch.b*f);
  if(rev)elements.push(n,n+2,n+1,n,n+3,n+2);
  else elements.push(n,n+1,n+2,n,n+2,n+3)
 }
 // Each slab has an individual cross section, from the hammered flat of
 // Tai'e to the prismatic cuts of Chunjun and the shallow ribs of Moye.
 const relief=[
 [[-1,0,ink],[-.945,.18,metal],[-.77,.66,0xae7029],[-.65,.84,0xc48a35],[.64,.84,metal],[.75,.68,shine],[.93,.32,ink],[1,0]],
 [[-1,0,shine],[-.77,.58,0x1483c2],[-.48,.68,0x083769],[0,1,0x0d568f],[.65,.68,0x17498a],[.73,.49,facet],[.91,.28,ink],[1,0]],
 [[-1,0,brass],[-.87,.47,0xf3a664],[-.72,.61,0xa10a11],[-.58,.76,0xab1619],[0,.97,0x800e10],[.64,.78,facet],[.77,.58,metal],[.92,.27,ink],[1,0]],
 [[-1,0,metal],[-.86,.45,silver],[-.72,.81,0x777068],[.72,.81,silver],[.86,.45,ink],[1,0]],
 [[-1,0,0xb3864b],[-.87,.39,shine],[-.72,.65,0x3d438e],[-.55,.87,0x161c4a],[.55,.87,facet],[.73,.65,metal],[.91,.27,ink],[1,0]],
 [[-1,0,ink],[-.83,.47,0xbda877],[-.73,.29,0x47563e],[-.53,.71,0x4a6a54],[0,.96,0x566548],[.63,.63,0x95ab8a],[.85,.42,ink],[1,0]],
 [[-1,0,0x342831],[-.93,.25,metal],[-.73,.59,0x436350],[-.51,.77,0x514050],[0,.94,0x3e3743],[.51,.76,0x6c7752],[.75,.41,0x9f8b59],[1,0]],
 [[-1,0,silver],[-.81,.54,ink],[-.59,.84,0x38363e],[.55,.86,0x545260],[.66,.72,silver],[1,0]],
 [[-1,0,0x5e8a9d],[-.81,.39,shine],[-.56,.76,facet],[-.34,.98,0x598799],[0,.67,0xbff3ff],[.29,.99,0x8bb5c6],[.63,.57,shine],[.92,.18,ink],[1,0]],
 [[-1,0,0x143a2f],[-.78,.48,silk],[-.61,.55,0x105841],[-.08,.86,0x0b8767],[.06,.98,0x216853],[.74,.47,0x67debf],[1,0]]
 ][id];
 for(const side of [-1,1]){
  const surface=(t,r,h)=>[xAt(t),cy(t)+width(t)*r,side*thick(t)*h];
  for(let i=0;i<12;i++){
   const a=i/12,b=(i+1)/12;
   const l=t=>.87+.17*cos(13*t+id)+.127*cos(t*37);
   for(let j=0;j<relief.length-1;j++){
    const [y,z,c]=relief[j],[yy,zz]=relief[j+1];
    quad(surface(a,y,z),surface(b,y,z),surface(b,yy,zz),surface(a,yy,zz),c,l(a),l(b),side<0)
   }
  }
  function glyph(t,r,lift=0){
   let i=1;while(i<relief.length-1&&r>relief[i][0])i++;
   const [x,y]=relief[i-1],[u,v]=relief[i];
   return [xAt(t),cy(t)+width(t)*r,side*(thick(t)*(y+(v-y)*(r-x)/(u-x))+.0021+lift)]
  }
  function mark(points,c=shine,d=.003,lift=0){
   for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[f,g]=points[i];
    const dx=(f-a)*L,dy=(g-b)*w,len=Math.max(.001,Math.hypot(dx,dy));
    const m=-dy*d/len/L,n=dx*d/len/w;
    quad(glyph(a-m,b-n,lift),glyph(f-m,g-n,lift),glyph(f+m,g+n,lift),glyph(a+m,b+n,lift),c,1.02,1.14,side<0)
   }
  }
  function star(t,r,sz,col=shine,lift=.001){
   quad(glyph(t-sz*.048,r,lift),glyph(t,r-sz,lift),glyph(t+sz*.048,r,lift),glyph(t,r+sz,lift),col,1.1,1.72,side<0)
  }
  function arc(t,y,rad,c=shine,a=0,b=2*PI,weight=.003){
   const v=[];for(let i=0;i<=18;i++){
    const u=a+(b-a)*i/18;v.push([t+rad*w/L*cos(u),y+rad*sin(u)])
   }
   mark(v,c,weight,.001)
  }
  function script(a,b,count,line,c,d=.003){
   const v=[];for(let i=0;i<=count;i++){
    const t=a+(b-a)*i/count;v.push([t,line(t)])
   }
   mark(v,c,d)
  }
  switch(id){
   case 0:
    // Paired thunder-scroll border, sun, moon and mountain skyline.
    for(const k of [-1,1]){
     for(let i=0;i<9;i++){
      const x=.065+i*.087;
      const turns=[[0,.56],[.021,.56],[.021,.244],[.012,.244],[.012,.415],
        [.004,.415],[.004,.132],[.03,.132],[.03,.56],[.063,.56],[.063,.246],
        [.053,.246],[.053,.441],[.041,.441],[.041,.146],[.074,.146],[.074,.56],[.087,.56]];
      if(i===1||i===2||i===6)continue;
      mark(turns.map(([t,y])=>[x+t,k*y]),ink,.0029);
     }
    }
    arc(.184,0,.44,ink,0,2*PI,.005);arc(.184,0,.28,shine,0,2*PI,.008);
    for(let j=0;j<8;j++){
     const u=j*PI/4;mark([[.184+.0245*cos(u),.451*sin(u)],[.184+.034*cos(u),.627*sin(u)]],shine,.003)
    }
    mark([[.225,-.38],[.239,.08],[.248,-.012],[.269,.54],[.294,-.21],[.303,.05],[.33,-.39]],ink,.004);
    mark([[.209,-.43],[.249,-.35],[.265,-.45],[.305,-.39],[.347,-.42]],shine,.003);
    arc(.64,0,.487,ink,.77,5.57,.007);arc(.653,0,.436,shine,1.29,5.1,.006);
    mark([[.061,0],[.142,0]],shine,.003);mark([[.342,0],[.59,0]],shine,.003);
    mark([[.683,0],[.9,0]],shine,.003);break;
   case 1:
    for(let j=0;j<6;j++){
     const t=.092+j*.132;
     script(t,t+.161,14,x=>.36*sin((x-t)*33)-.22,0x71efff,.0038);
     script(t+.017,t+.104,12,x=>.29*sin((x-t)*33)-.076,0x36c3f0,.0024);
     arc(t+.056,.275,.165,shine,-.55,3.39,.0024)
    }
    break;
   case 2:
    for(let j=0;j<6;j++){
     const x=.067+j*.124;
     const k=j%2?-1:1;
     mark([[x,-.17*k],[x+.037,.34*k],[x+.092,.43*k],[x+.069,.236*k],[x+.11,.196*k],[x+.169,-.13*k]],metal,.0038);
     mark([[x+.042,-.12*k],[x+.053,.158*k],[x+.101,.021*k]],shine,.0025)
    }
    break;
   case 3:
    for(let i=0;i<4;i++){
     const x=.128+.174*i;
     mark([[x,-.61],[x+.039,.025],[x,.61],[x-.039,.025],[x,-.61]],metal,.006);
     for(const k of [-1,1])mark([[x+.055,.56*k],[x+.092,.122*k],[x+.121,.56*k]],ink,.003);
     if(i===0)arc(x,0,.305,shine,0,2*PI,.0047);
     if(i===1)mark([[x-.016,.15],[x,-.34],[x+.016,.15]],shine,.0054);
     if(i===2)mark([[x-.018,-.19],[x,.32],[x+.018,-.19],[x-.018,-.19]],shine,.0042);
     if(i===3)star(x,0,.329,shine)
    }
    for(const x of [.214,.388,.562,.736]){
     mark([[x,-.69],[x,.69]],ink,.0048);mark([[x+.004,-.68],[x+.004,.69]],metal,.003)
    }
    break;
   case 4:{
    const stars=[[.091,-.18],[.213,.27],[.32,.18],[.422,-.24],[.55,-.25],[.686,.246],[.822,.16]];
    mark(stars,metal,.0034);
    stars.forEach(([t,r],i)=>{
     arc(t,r,.244,shine,0,2*PI,.0021);star(t,r,.345,shine);
     const [x,y,z]=glyph(t,r);jewel(i===0?0xc77a2a:0xffefa8,x,y,z,.01,6);
    });
    break
   }
   case 5:
    for(let i=0;i<10;i++){
     const t=.067+i*.076;
     for(const k of [-1,1]){
      mark([[t,0],[t+.028,.513*k],[t+.064,.41*k],[t+.087,0]],brass,.004);
      mark([[t+.031,.046*k],[t+.042,.238*k],[t+.054,.108*k]],metal,.0028)
     }
    }
    break;
   case 6:
    script(.068,.856,40,t=>.224*sin(28*t),metal,.0034);
    for(let i=0;i<6;i++){
     const t=.106+i*.133,y=i%2?-.152:.152;
     for(let j=0;j<5;j++){
      const a=j*2*PI/5;
      star(t+.0103*cos(a),y+.177*sin(a),.117,0xefbae5);
     }
     star(t,y,.09,shine)
    }
    break;
   case 7:
    for(let j=0;j<9;j++){
     let t=.102+.079*j;
     for(const k of [-1,1]){
      mark([[t,0],[t+.027,.21*k],[t+.04,.41*k],[t+.045,.58*k]],silver,.0034);
      mark([[t+.016,-.08*k],[t+.032,.024*k],[t+.053,.065*k],[t+.103,0]],j%3===0?silk:ink,.003)
     }
    }
    break;
   case 8:
    for(const k of [-1,1]){
     for(let j=0;j<4;j++){
      const t=.073+.192*j;
      mark([[t,.082*k],[t+.043,.492*k],[t+.089,.082*k],[t+.135,.493*k],[t+.198,.082*k]],shine,.003);
      star(t+.088,.094*k,.16,shine)
     }
    }
    break;
   case 9:
    for(let j=0;j<4;j++){
     let a=.074+j*.158;
     mark([[a,-.267],[a+.034,.205],[a+.088,.387],[a+.037,.04],[a,-.267]],metal,.0027);
     mark([[a+.027,.107],[a+.086,-.188],[a+.142,-.064]],shine,.0022)
    }
    break;
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('inkColour',new T.Float32BufferAttribute(colors,3));
 g.setIndex(elements);g.computeVertexNormals();
 add(s,g,0xffffff)
}

