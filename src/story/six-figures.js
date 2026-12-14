// A separate set of silhouettes for the playable cast. Coordinates are
// authored on their joints. Profiles below never touch the weapon meshes.
const {PI,sin,cos,pow}=Math
export function sixFigures(id,{loft,curve,box,cone,seam,shade,wind,cloth,line}){
 const robe=id===1||id===3,tailored=robe||id===4,small=id===2
 const ink=0x17191d,charcoal=0x24242a,grey=0x777777,paper=0xf1efe5
 const b='body',h='head'
 function stroke(j,tag,c,rows,seg=16,edge=.17,warp,along){
  shade(tag);loft(j,c,rows,seg,edge,warp,along)
 }
 const fold=(p,a,t)=>{
  const r=1+.042*cos(5*a+1.8*t)+.032*sin(3*a-3*t)
  p.x*=r;p.z*=r+.023*cos(7*a+t)
 }
 // Lift the wrist out of the sleeve opening. Hands and head remain ink masses.
 for(let i=0;i<2;i++){
  const s=i?1:-1,u='u'+i,v='v'+i,a='a'+i,j='j'+i
  if(!robe){
   const f=id===4?1.08:id===5?.91:1
   const bag=(p,a,t)=>{fold(p,a,t);p.x*=f;p.z*=f;p.y+=.035*sin(3*a+t)*t}
   stroke(u,1,charcoal,[[-.087,.055,.054],[.01,.161,.166],[.25,.193,.189],
    [.55,.207,.185],[.8,.226,.194],[1,.194,.163],[1.115,.103,.116],[1.16,.017,.025]],17,.18,bag)
   stroke(v,1,charcoal,[[-.17,.086,.103],[-.061,.206,.185],[.09,.23,.201],[.18,.187,.161],
    [.21,.164,.131],[.29,.185,.162],[.37,.122,.115],[.39,.077,.082]],17,.13,bag)
   stroke(v,2,ink,[[.29,.084,.091],[.39,.114,.087],[.55,.095,.08],[.82,.068,.064],[1.08,.061,.056],[1.115,.026,.035]],13,.18,fold)
  }else{
   stroke(v,2,ink,[[.57,.069,.065],[1.075,.064,.066]],10,.05)
  }
  // Flat tapered shoe, with a lifted toe instead of separate straps.
  stroke('f'+i,2,ink,[[.004,.158,.081,.043],[.024,.181,.087,.062],
    [.055,.194,.093,.07],[.091,.138,.086,.036],[.14,.088,.074],[.17,.036,.039]],17,.11,
    (p,a,t)=>{p.y+=.028*pow(Math.max(0,cos(a)),5)*(1-t);p.z+=p.x*.087*s})
  if(!tailored){
   const flare=small?.83:1
   const drape=(p,a,t)=>{fold(p,a,t);p.x*=flare;p.z*=flare}
   stroke(a,1,cloth,[[-.158,.012,.014],[-.11,.135,.141],[.008,.184,.175],[.145,.169,.169,-.024],
    [.244,.194,.158,-.05],[.31,.156,.154,-.046],[.41,.048,.068]],16,.12,drape,'x')
   stroke(j,1,cloth,[[-.117,.047,.053],[-.046,.134,.146,-.037],[.074,.163,.146,-.05],
    [.183,.179,.153,-.074],[.225,.195,.161,-.087],[.235,.094,.086,-.04]],18,.17,drape,'x')
  }
  stroke(j,2,ink,[[.054,.096,.089],[.214,.091,.082],[.31,.064,.061],[.383,.067,.054]],13,.07,fold,'x')
  shade(2);curve(j,ink,.351,0,0,.084,.086,.076,0,.005)
 }
 if(!tailored){
  stroke(b,1,cloth,[[-.13,.247,.288],[-.051,.253,.302],[.105,.212,.244],[.21,.19,.212],[.335,.216,.249],
   [.51,.236,.319],[.58,.226,.353],[.62,.19,.314],[.7,.118,.139],[.755,.099,.106]],24,.14,fold)
  wind(1)
  stroke(b,9,cloth,[[-.29,.329,.42,-.034],[-.13,.289,.39,-.011],[.043,.254,.312],[.138,.232,.278]],24,.06,
    (p,a,t)=>{fold(p,a,t);p.y+=(1-t)**2*(.142*cos(a)-.077*sin(3*a+.6)+.034*sin(7*a))})
  wind(0)
 }
 // Model the taper of the jaw, temples, brow, crown and swept fringe as
 // continuous contours. No face texture, highlights, eye decals or straps.
 stroke(b,2,ink,[[.57,.102,.101],[.763,.098,.107],[.856,.081,.073]],14,.066)
 stroke(h,2,ink,[[-.1,.016,.021,.114],[-.068,.09,.088,.075],[-.01,.144,.139,.033],
   [.05,.178,.155,.019],[.124,.189,.183,.008],[.21,.178,.171,-.019],[.288,.133,.125,-.031],[.336,.026,.03,-.048]],20,.07,
   (p,a,t)=>{p.x+=.024*Math.max(0,cos(a))**12*sin(t*PI)})
 stroke(h,2,ink,[[.008,.091,.145,-.086],[.146,.202,.194,-.034],[.231,.197,.181,-.037],
   [.31,.145,.138,-.055],[.355,.066,.081,-.085],[.357,.001,.001,-.088]],19,.04,
   (p,a,t)=>{p.y+=.064*cos(a)*(1-t)+.056*sin(5*a)*(1-t)**3;p.x+=.015*sin(a*7+4*t)})
 function taper(j,t,c,rows){
  stroke(j,t,c,rows,8,0,(p,a,u)=>{p.z+=.008*cos(3*a+u*5)},'x')
 }
 for(let s of [-1,1]){
  taper(h,9,ink,[[-.314,.001,.001,.019,s*.161],[-.241,.022,.012,.024,s*.137],[-.117,.042,.032,.075,s*.129],[.035,.055,.038,.105,s*.116]])
  if(id!==3)taper(h,2,ink,[[.102,.031,.017,.134,s*.136],[.163,.047,.018,.094,s*.129],[.198,.012,.013,.044,s*.126],[.217,.001,.001,.004,s*.108]])
 }
 if(id===0){
  // The rim, paper and crown read as three strokes even at a distance.
  const bend=(p,a,t)=>{p.y+=p.x*.093+.011*sin(a*3)+.013*cos(a)*sin(a);p.x-=.023}
  stroke(h,2,ink,[[.205,.003,.003],[.198,.338,.339],[.18,.527,.522],[.193,.539,.527],[.211,.528,.521]],46,.16,bend)
  stroke(h,3,paper,[[.197,.537,.526],[.237,.463,.46],[.343,.251,.25],[.416,.082,.083],[.419,.01,.01]],46,.27,bend)
  stroke(h,2,ink,[[.39,.074,.074],[.413,.101,.099],[.435,.064,.069],[.454,.043,.044],[.462,.002,.001]],22,.05,bend)
  // Jagged shoulder mantle, asymmetrical on the back. Ink streaks are
  // actual tapered volumes that separate in profile, not flat billboards.
  stroke(b,9,ink,[[.228,.347,.557,-.052],[.417,.332,.507,-.041],[.561,.301,.431,-.018],
   [.719,.173,.201],[.757,.111,.113]],34,.08,(p,a,t)=>{
    p.y+=(1-t)**2*(.207*cos(a)-.08*sin(6*a)+.074*cos(9*a));p.x-=.059*(1-t)
   })
  // Broken taper strokes cross the mantle, outwards from the collar.
  for(let i=0;i<7;i++){
   const side=i%2?1:-1,length=.535+.024*i
   stroke(b,i===3?10:9,ink,[[.21,.002,.002],[.268,.025,.01],[.354,.099,.052],[.53,.084,.044],[.646,.038,.025]],10,0,
    (p,a,t)=>{
     p.z+=side*(length*(1-t)+.073)
     p.x+=.21+.088*sin(t*PI)-.037*i
     p.y+=.125*sin(PI*t)+.011*i-.032*(1-t)*i
    })
  }
  wind(2)
  for(let i=0;i<9;i++){
   const s=(i-4)/4,d=.605+.182*cos(11*i)+.258*(1-s*s),z=.35*s
   const y=.14+.102*sin(i*3)-.27*(1-Math.abs(s))
   taper(b,i===3||i===6?10:9,i===3||i===6?grey:ink,[[-d,.001,.002,y-.173,z*1.42],[-d+.106,.026,.019,y-.071,z*1.34],
    [-.44,.087,.094,.265+sin(i*2)*.097,z*1.2],[-.267,.133,.106,.492,z*.98],[-.115,.077,.069,.624,z*.71]])
  }
  wind(0)
  stroke(b,2,line,[[.071,.235,.29],[.128,.233,.287]],20,.1)
  shade(2);seam('lamp',ink,[[0,.04,0],[.012,-.104,.048],[.002,-.149,.079]],.009,5)
  shade(3);box('lamp',paper,.003,-.21,.078,.134,.171,.139,-.041,.26,0,.031)
  shade(2)
  for(const y of [-.302,-.122])box('lamp',ink,.003,y,.078,.159,.022,.161,-.041,.26,0,.006)
  box('lamp',ink,.047,-.21,.158,.011,.18,.009)
  wind(1)
  stroke(b,10,grey,[[-.655,.001,.001,.121,-.417],[-.422,.038,.043,.189,-.367],[-.211,.046,.071,.225,-.303],[.13,.038,.08,.202,-.224]],9,.02)
  wind(0)
 }
 shade(0);wind(0)
}
