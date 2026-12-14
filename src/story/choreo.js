import {Quaternion,Vector3} from 'three';

// Review rules for this rig (+X forward, +Y up, +Z right):
// 1. The simulation contact, not the visual frame rate, is the key time.
// 2. Hands travel around their shoulders. The elbow stays bent at extension.
// 3. The blade leaves contact in motion. Both ends of the phrase match the
//    owner's ready stance, including the free hand and planted feet.
// 4. No ground penetration by the tip, no root translation from the mixer.
// 5. Check wind-up, contact and release from side and game cameras.
const {sin,cos,PI,min,max,asin}=Math,TAU=2*PI;
const clamp=(x,lo,hi)=>max(lo,min(hi,x));
const smooth=(a,b,t)=>{const f=clamp((t-a)/(b-a),0,1);return f*f*(3-2*f)};
const mix=(a,b,k)=>a+(b-a)*k;

// Each stance is also the connection between two successive phrases.
// pelvis height, step, breadth, chest lean/twist, upper pitch, elbow bend,
// blade yaw/elevation, free upper arm, elbow bend, cloth delay.
const guards=[
 [1.183,.329,.276,-.186,-.22,-1.12,.86,-.56,-.246,-1.91,.65,.18],
 [1.156,.348,.26,-.246,-.44,-1.38,.88,-.93,-.286,-1.81,.97,.46],
 [1.166,.353,.269,-.232,.12,-1.28,.87,-.62,-.04,-1.82,.94,.32],
 [1.119,.394,.312,-.318,-.17,-1.22,.95,-.27,-.217,-1.13,1.16,.01],
 [1.182,.352,.244,-.196,.10,-1.18,.91,-.32,.112,-1.92,.59,.28],
 [1.136,.352,.296,-.224,-.19,-1.21,.72,-.77,-.27,-1.44,1.06,.23],
 [1.153,.346,.281,-.218,-.345,-1.23,.91,-.84,-.144,-1.94,.93,.52],
 [1.035,.431,.24,-.49,-.50,-1.66,1.06,-.95,.026,-1.47,1.3,.07],
 [1.206,.301,.231,-.129,.05,-1.2,1.11,.24,.41,-1.84,.83,.24],
 [1.144,.341,.26,-.33,-.48,-1.58,.74,-.81,-.076,-2.17,.56,.76]
];

// Every row is an authored five-beat phrase. The three elevations describe
// chamber / crossing / follow-through. The three horizontal bearings use
// the actual handedness of the move. Separate footwork and arm scores
// avoid a mirrored cycle masquerading as a different style.
//                motion, angles up,    angles across,  drop,  lean, step, rebound, lift, free hand
const book=[
 [ // 轩辕: quiet opening, held seal, then the full weight of the stamp.
  ['open', .12,.04,-.06, 1.02,.08,-1.3,.085,.23,.15,.03,0,'back'],
  ['cleave',1.1,-.1,-.5, .94,.06,-.86,.163,.32,.22,.12,0,'reach'],
  ['ascend',-.39,.17,1.13,1.15,.09,-.73,.052,.12,.192,.15,.054,'palm'],
  ['summon',.14,.99,1.34,.72,.21,.14,.01,-.096,.09,.13,.024,'seal'],
  ['drop',1.39,-.56,-.69,.43,.05,-.26,.244,.42,.316,.21,.476,'brace']
 ],
 [ // 湛卢: a low leading ripple travels up and around the waist.
  ['point',.16,-.25,-.16,.41,.04,-.2,.226,.39,.31,.012,0,'float'],
  ['draw',-.28,.075,.34,1.48,.51,-1.31,.159,.17,.212,.035,0,'palm'],
  ['open',.48,-.035,-.25,1.46,.39,-1.56,.126,.26,.287,.054,0,'float'],
  ['wheel',.05,.01,.33,.63,.49,-.07,.19,.251,.12,.033,.085,'reach'],
  ['surge',.32,-.092,.31,.92,.026,-.44,.31,.612,.391,.135,0,'support']
 ],
 [ // 赤霄: successive rising arcs and a suspended wing spread.
  ['skim',.15,-.066,-.16,1.17,.13,-.92,.24,.47,.255,.064,0,'back'],
  ['ascend',-.34,.23,.81,.73,.17,-.96,.114,.23,.205,.11,.091,'float'],
  ['ascend',-.29,.44,1.17,1.02,.18,-.39,.044,.094,.164,.15,.138,'reach'],
  ['wings',-.18,.118,.55,1.45,-.81,-1.56,.035,.065,.111,.064,.419,'wing'],
  ['drop',1.52,-.44,-.64,1.04,.515,-.86,.302,.531,.331,.241,.542,'back']
 ],
 [ // 泰阿: enormous preparatory arcs, low centre and a delayed recovery.
  ['weight',.53,-.14,-.29,1.28,.49,-1.16,.246,.428,.224,.122,0,'brace'],
  ['stamp',1.47,-.59,-.67,.44,.11,-.21,.347,.655,.273,.266,.054,'brace'],
  ['press',.77,.312,-.251,.87,-.79,-1.12,.187,.303,.209,.15,0,'support'],
  ['weight',.84,-.117,-.387,1.61,.06,-1.43,.303,.55,.423,.214,0,'brace'],
  ['drop',1.56,-.81,-.89,.24,.018,-.176,.389,.659,.37,.299,.602,'brace']
 ],
 [ // 七星龙渊: five disjoint points of light, finishing almost vertical.
  ['flick',.57,.17,.035,.73,.171,-.23,.09,.18,.148,.006,0,'seal'],
  ['point',.17,-.034,.19,.26,.016,-.178,.185,.39,.291,.052,0,'back'],
  ['switch',-.22,.24,.71,1.31,.513,-1.37,.136,.192,.11,.03,.126,'wing'],
  ['snap',1.204,-.176,-.395,.96,.026,-.623,.243,.429,.301,.131,.048,'palm'],
  ['summon',-.21,1.194,1.31,.45,.146,-.29,.026,-.145,.183,.108,.113,'wing']
 ],
 [ // 干将: lateral cross, reversal, crossed sleeves, emphatic downbeat.
  ['cleave',.67,-.08,-.45,1.17,.09,-1.27,.171,.291,.217,.08,0,'support'],
  ['ascend',-.29,.252,.78,1.33,.1,-1.11,.122,.17,.142,.095,0,'reach'],
  ['open',.31,.091,-.15,1.63,.712,-1.6,.146,.211,.296,.071,0,'wing'],
  ['swallows',.92,-.54,-.81,-1.11,.399,.677,.188,.243,.241,.122,0,'crossing'],
  ['stamp',1.255,-.52,-.81,.514,.014,-.46,.287,.521,.39,.254,.161,'brace']
 ],
 [ // 莫邪: low half moon, reverse step, gather, crossover and broad release.
  ['hook',-.26,.064,.256,1.26,.107,-1.23,.176,.346,.256,.103,0,'back'],
  ['draw',.343,-.089,-.332,1.17,-.36,-1.43,.201,.305,.182,.077,0,'trail'],
  ['arch',-.414,.19,.614,1.19,.24,-1.25,.172,.258,.168,.099,0,'palm'],
  ['switch',.51,-.17,.215,1.39,.12,-1.54,.214,.394,.238,.119,.115,'back'],
  ['lotus',-.327,.041,.394,1.51,.65,-1.57,.24,.374,.273,.168,0,'wing']
 ],
 [ // 鱼肠: tucked elbow, long low stride, then slide and rise on the other leg.
  ['conceal',-.37,.146,.273,-.66,-.12,.14,.069,.155,-.186,.125,0,'seal'],
  ['lunge',.12,.043,.087,.30,.012,-.073,.338,.798,.487,.051,0,'trail'],
  ['slide',-.354,.473,1.249,1.18,.147,-1.047,.412,.636,.192,.134,0,'wing'],
  ['skip',-.236,.304,.701,1.08,.119,-.41,.165,.346,.173,.061,.327,'back'],
  ['pounce',.18,-.027,-.117,.414,.026,-.24,.186,.83,.391,.227,.352,'wing']
 ],
 [ // 纯钧: restrained wrists, straight posture, crossing hands and a cool pivot.
  ['point',.56,.035,.153,.146,.014,-.075,.044,.121,.165,.011,0,'seal'],
  ['open',.099,.06,.101,1.132,.042,-1.207,.081,.137,.191,.038,0,'reach'],
  ['cross',-.137,.39,.581,1.125,.137,-.707,.059,.072,.107,.036,.02,'palm'],
  ['cleave',1.441,-.159,-.515,.22,.014,-.253,.136,.239,.257,.131,0,'support'],
  ['wheel',.626,.153,.431,1.22,.87,-.1,.037,.064,.122,.056,.117,'wing']
 ],
 [ // 承影: low acceleration, foot changes, airy turning finish.
  ['skim',-.12,-.086,.116,.841,.261,-1.19,.301,.508,.298,.04,.042,'float'],
  ['switch',-.286,.211,.606,1.39,.159,-1.11,.147,.246,.221,.045,.15,'wing'],
  ['surge',.28,.069,.127,.687,.023,-.387,.219,.559,.403,.069,.085,'back'],
  ['updraft',-.47,.64,1.311,1.05,-.309,-1.24,.026,-.037,.183,.216,.452,'trail'],
  ['gust',.39,.077,.731,1.31,1.108,-.726,.016,.147,.198,.128,.563,'wing']
 ]
];


// Authored body keys are independent of the blade path above. The first
// foot lands at land*contact. The hips take the load before the shoulders
// turn. Three yaw values describe gather, contact, and follow-through.
//      land   hip-X    trunk yaw         arm elevation and elbow at contact
const accents=[
 [ // 轩辕
  [.72,.173,  .43,.28,-.61, -.18,.51],
  [.83,.211, -.64,.35, .68, -.34,.64],
  [.68,.193,  .34,.24,-.47,  .06,.61],
  [.62,.082, -.31,.06, .44,  .51,.55],
  [.91,.228,  .25,.22,-.41, -.54,.76]
 ],
 [ // 湛卢
  [.69,.231, -.44,.4, .57, -.24,.42],
  [.74,.104,  .59,.37,-.43, -.64,.97],
  [.76,.163, -.61,.12, .76, -.23,.56],
  [.81,.082,  .38,.23,-.36, -.22,.58],
  [.67,.295, -.51,.41, .7,   .02,.63]
 ],
 [ // 赤霄
  [.77,.199,  .4, .24,-.59, -.26,.59],
  [.64,.172,  .51,.09,-.38,  .14,.66],
  [.67,.166, -.46,.28, .65,  .26,.55],
  [.61,.104,  .73,-.41,-.94, .16,.38],
  [.92,.259, -.67,.26, .79, -.42,.55]
 ],
 [ // 泰阿
  [.77,.216, -.6, .12, .59, -.14,.84],
  [.86,.264,  .27,.13,-.37, -.31,.74],
  [.71,.167, -.51,.44, .68, -.51,.82],
  [.79,.286, -.73,.27, .76, -.08,.69],
  [.93,.246,  .31,.11,-.41, -.51,.89]
 ],
 [ // 七星龙渊
  [.64,.141,  .28,.26,-.26, -.14,.54],
  [.73,.22,  -.39,.41, .42, -.02,.33],
  [.68,.126,  .44,.33,-.36,  .04,.68],
  [.77,.225, -.47,.31, .71, -.28,.48],
  [.81,.076,  .51,.19,-.47,  .48,.66]
 ],
 [ // 干将
  [.79,.191,  .43,.23,-.55, -.08,.72],
  [.65,.171, -.44,.16, .49,  .12,.63],
  [.74,.198, -.66,.49, .8,  -.09,.48],
  [.7, .177, -.47,.27, .6,  -.76,.81],
  [.9, .251,  .34,.18,-.46, -.39,.73]
 ],
 [ // 莫邪
  [.71,.234, -.56,.21, .84, -.17,.64],
  [.64,.137,  .77,-.17,-.74,-.41,.69],
  [.69,.212,  .53,.35,-.61, -.23,.88],
  [.76,.19,  -.47,.19, .47, -.24,.52],
  [.79,.256, -.83,.01, .87, -.18,.46]
 ],
 [ // 鱼肠
  [.63,.124, -.25,.16, .31,-1.25,1.43],
  [.73,.312, -.41,.48, .39,  .27,.37],
  [.66,.175, -.42,.09, .51,  .35,.67],
  [.7, .154,  .44,.35,-.36,  .15,.68],
  [.84,.264, -.44,.41, .34,  .45,.32]
 ],
 [ // 纯钧
  [.73,.179, -.22,.42, .28, -.21,.39],
  [.68,.154, -.48,.22, .59, -.38,.59],
  [.81,.148,  .42,.09,-.52, -.58,1.09],
  [.78,.212,  .19,.31,-.33, -.27,.71],
  [.66,.092, -.41,.17, .29, -.16,.49]
 ],
 [ // 承影
  [.64,.201,  .46,.22,-.66, -.17,.46],
  [.73,.128, -.32,.24, .38,  .11,.64],
  [.61,.271, -.35,.46, .44,  .28,.38],
  [.76,.079,  .52,-.13,-.6,  .32,.63],
  [.7, .062, -.29,.07, .27, -.06,.39]
 ]
];

// Cubic through contact, with a continuously moving wrist at the crossing.
// Limit slope at a local extremum to avoid overshooting a vertical pose.
function crossing(base,from,hit,to,coil,drive,hold,follow,x,y,before,after,windup){
 const rise=(hit-mix(base,from,windup))/before,fall=(to-hit)/after;
 const tangent=rise*fall>0?2*rise*fall/(rise+fall):0;
 return base*(1-coil-drive)+from*coil+hit*hold+to*follow+
        tangent*(before*x*x*(x-1)+after*y*(1-y)*(1-y))
}

// Off-hand silhouette at the crossing. Angles are in the torso frame.
const palms={
 back:[.26,-.52,-2.52,.76], reach:[.33,.84,-.56,.53],
 crossing:[.12,-.55,-.61,.97], trail:[.18,-.57,-2.54,.48],
 palm:[.52,.46,-1.39,1.51], seal:[.26,-.11,-1.33,1.7],
 wing:[.17,-1.08,-2.72,.54], float:[.45,1.14,-.97,.94],
 support:[.26,-.13,-.69,1.25], brace:[.18,-.24,-.34,.69]
};
export function makeDance({rig,body,head,arms,feet,upper,lower,tails,lamp,season,aim,sword,bone,joinHands,root,relic}){
 const ix=relic.index,g=guards[ix],row=book[ix];
 const [a0,b0]=arms[0],[a1,b1]=arms[1],qa=new Quaternion(),qb=new Quaternion(),grip=new Vector3();
 return function dance(t,m,p,move){
  const stage=move?.stage??0,h=move?.contact??.38,dir=move?.sign??1;
  if(!move)p=0;
  const [motion,up0,up1,up2,side0,side1,side2,sink,bow,stride,wind,height,hand]=row[stage];
  const [land,shift,loadYaw,hitYaw,tailYaw,armUp,elbow]=accents[ix][stage];
  const tuck=motion==='conceal',lunge=motion==='lunge',slide=motion==='slide',
    cross=motion==='swallows',soar=motion==='updraft';
  const cut=motion==='drop'||motion==='stamp',pivot=motion==='wheel'||motion==='gust',
   snap=lunge||motion==='flick'||motion==='point'||motion==='pounce'||motion==='surge',
   spread=motion==='lotus'||motion==='wings',scoop=motion==='ascend'||motion==='skip';
  // Hips travel first. Different timings for weight, acceleration, release
  // and return allow the body to get ahead of the point on fast actions.
  // Budget the return from the remaining time. A late stamp used to have
  // only 11% of its clip left to haul the entire figure back into guard.
  const r=p/h,q=clamp((p-h)/(1-h),0,1),heavy=cut||motion==='weight';
  const chamber=heavy?.56:snap?.37:.47,release=heavy?.39:snap?.30:pivot?.51:.42;
  const before=h*(1-chamber),after=(1-h)*release;
  const u=clamp((r-chamber)/(1-chamber),0,1),v=clamp(q/release,0,1);
  // A short tap may have just three frames before contact. Compress its
  // anticipation in space, never change the hit frame or the contact key.
  const windup=.35+.65*smooth(.055,.166,h*(move?.duration??.45));
  const prep=smooth(0,chamber,r),go=smooth(0,1,u),swing=smooth(0,1,v);
  const rest=smooth(release,1,q),coil=(prep-go)*windup,follow=swing-rest,hold=go-swing;
  const reach=go-rest,flow=coil+reach,base=1-flow;
  const plant=smooth(.13,.89,r)-smooth(.37,.98,q);
  // Center of mass loads the support foot first. Then the hips drive
  // through the landing foot while the shoulders are still winding up.
  const seat=chamber*.65;
  const load=smooth(0,seat,r)-smooth(seat,land+.04,r);
  const transfer=smooth(seat,.5+.52*land,r)-smooth(heavy?.39:.23,.94,q);
  const releaseBody=smooth(0,release*.84,q)-smooth(release*.84,.95,q);
  const brace=load*(.62+.38*windup);
  const float=height?(cut?smooth(.055,.476,r)*(1-smooth(.565,.98,r)):
   smooth(.12,.91,r)*(1-smooth(h+.034,h+(1-h)*.76,p)))*smooth(.045,.295,height):0;
  const spin=motion==='switch'?dir*(.65*coil-.77*follow):
    soar?(.672*coil-.87*follow):slide?(-.49*coil+.53*follow):0;
  let turn=spin;
  if(pivot){
   const c=motion==='gust'?1.63:ix===8?.94:1.19;
   const wind=max(0,(r-.5)*2),speed=4*c*(1-h)/(TAU*h);
   turn=dir*(p<h?c*(smooth(0,.5,r)-wind*wind):
      -TAU*(q*q*(3-2*q)+speed*q*(1-q)*(1-q)))
  }
  const lotus=motion==='lotus',arched=motion==='arch';
  const lift=motion==='summon',low=motion==='skim'||tuck||slide||lunge||motion==='pounce';
  const fan=side0*coil+side2*follow;
  const run=m*(1-smooth(0,.68,r)+smooth(.58,1,q)),pace=root.userData.gait??t*11.5;
  const walk=sin(pace)*run,step=cos(pace)*run,breathe=sin(t*3.9);
  const push=cut?smooth(.59,1,r)-smooth(.36,.94,q):transfer;
  const fold=(heavy?.071:.062)*brace*(1-float);
  const y=g[0]+.014*breathe-.066*step*step-wind*brace-sink*push-fold+
   (slide?.345:scoop?.108:lift?.073:arched?.091:0)*follow;
  rig.rotation.set(0,turn,0);rig.position.y=height*float;
  // Shift the pelvis inside the stance. Never translate the combat root.
  const reverse=slide||motion==='draw'||motion==='press'||motion==='arch';
  const swap=motion==='switch'||reverse,lead=swap?-1:1;
  const hipX=shift*transfer-(heavy?.152:snap?.086:.119)*brace+
   (motion==='arch'?-.219:motion==='hook'?-.085:.021)*releaseBody;
  const hipZ=-.041*step+lead*(.116*transfer-.083*brace)-.071*dir*releaseBody;
  body.position.set(hipX,y,hipZ);
  const turnAt=chamber*.85,releaseAt=release*.77;
  const trunkLoad=(smooth(0,turnAt,r)-smooth(turnAt,1,r))*windup;
  const trunkReach=smooth(turnAt,1,r)-smooth(releaseAt,.96,q);
  const trunkFollow=smooth(0,releaseAt,q)-smooth(releaseAt,.96,q);
  const twist=g[4]*(1-m)*(1-trunkLoad-trunkReach)+loadYaw*trunkLoad+
              hitYaw*(trunkReach-trunkFollow)+tailYaw*trunkFollow;
  const roll=.046*walk+dir*(.137*brace-.138*releaseBody)+
    (soar?-.44:slide?.56:motion==='draw'?.23:motion==='switch'?-.27:low?.164:arched?-.17:lotus?-.12:0)*dir*hold;
  body.rotation.set(roll,twist+.114*walk,
   g[3]*(1-transfer)-.151*run-bow*transfer+(cut?.215:slide?-.67:low?-.31:scoop?-.245:lift?-.21:up0*.161-.059)*brace+
   (slide?.51:soar?.145:scoop?.18:motion==='surge'?.168:arched?.233:low?.063:cut?-.071:-.056)*releaseBody);
  head.rotation.y=-body.rotation.y*.79;
  head.rotation.z=.099+.081*run+.022*sin(4*t)+.52*bow*transfer-.13*up1*hold-.12*up0*coil;

  const knee=pivot?.54*reach:motion==='skip'?.86*float:lift?.4*coil:0;
  const glide=motion==='pounce'||motion==='gust'||motion==='wings'?float:0;
  // First foot lands just before impact. Gather the other one first, while
  // the leading foot carries the weight. No vertical oscillation on support.
  const setDown=smooth(.072,land,r),retract=smooth(.46,.98,q);
  const front=setDown-retract,gather=smooth(.017,.26,q)-smooth(.26,.51,q);
  const stepUp=4*setDown*(1-setDown),returnStep=4*retract*(1-retract);
  const locks=move&&root.userData.plant;
  for(let i=0;i<2;i++){
   const s=i?1:-1,high=max(0,s*cos(pace));
   const leading=s===lead;
   const liftFoot=leading?(.127*stepUp+.083*returnStep):.096*gather;
   const sideStep=slide?.278:tuck?.014:cross?.164:low?.127:swap?.17:.083;
   const z=s*(g[2]+.21*liftFoot-.059*float-.044*run+sideStep*(leading?front:.46*gather));
   // Only one foot changes support at a time. A retreat opens the rear
   // foot to the side rather than sliding both boots through each other.
   const advance=leading?front*(swap?-.46:1)*stride-.043*stepUp:
       (swap?-.125:.168)*gather;
   const fx=s*(g[1]*(1-run)+walk*(.475+.097*walk*walk))+advance-
    (i?.137:.32)*float+(i?-.26:.52)*knee-(i?.38:.11)*glide-
    (soar?(i?.063:.237)*float:0);
   const fy=high*high*.343*run+liftFoot+(i?.23:.136)*float+(i?0:.49)*knee+
    (i?.31:.012)*glide+(soar&&i?.38*float:0);
   feet[i].position.set(fx,fy,z);
   if(locks)locks[i]=(1-smooth(.001,.064,fy+rig.position.y))*(pivot?1-smooth(0,.24,flow):1);
   feet[i].rotation.z=high*high*(s*.17*walk-.29*run)-1.19*liftFoot-(i?.33:.8)*float-(i?0:.75*knee);
   feet[i].rotation.y=-s*(.39-.16*run)+(leading?.2*dir*front:.15*dir*gather);
   // Analytic bend in the sagittal plane with a small outward knee bias.
   // A soft lower bound leaves a bend at maximum extension without popping.
   const hz=hipZ+s*g[2]*.69,dx=fx-hipX,dy=y-fy-.09,dz=z-hz;
   const d2=dx*dx+dy*dy,L=.654;
   const slack=L*L-.25*(d2+dz*dz)-.014;
   const offset=Math.sqrt(.014+.5*(slack+Math.sqrt(slack*slack+.0009)));
   // Bias the trailing knee out as the trunk drives forward. The bend
   // plane rotates rather than collapsing the shin under the thigh.
   const turnout=.217+(i?.11:.52)*transfer+.14*brace;
   const bend=offset*cos(turnout)/Math.sqrt(max(.01,d2));
   const kx=.5*(fx+hipX)+dy*bend,kz=.5*(hz+z)+s*sin(turnout)*offset;
   // Leave room for the cloth over the rear knee on deep slides.
   const kneeY=.5*(y+fy+.09)+dx*bend,nearFloor=max(0,.064-Math.abs(kneeY-.144));
   const ky=max(.144,kneeY)+nearFloor*nearFloor/.256;
   bone(upper[i],hipX,y,hz,kx,ky,kz);
   bone(lower[i],kx,ky,kz,fx,.09+fy,z)
  }

  const pitch=crossing(g[8]+.042*breathe,up0,up1,up2,coil,reach,hold,follow,u,v,before,after,windup);
  const yaw=crossing(g[7]-.36*m,dir*side0,dir*side1,dir*side2,coil,reach,hold,follow,u,v,before,after,windup);
  const bearing=(pivot||spread||motion==='open'||motion==='draw'||motion==='press')?.85:.4;
  a1.rotation.set(-.127*base-.12*dir*fan,
   -.382*base+(hand==='brace'?.28:.014)*reach+dir*((pivot?.11:.423)*fan+side1*bearing*hold)-.68*hitYaw*hold+
    (cross?.48:tuck?-.47:0)*hold,
   g[5]*base-.47*walk+(tuck?-2.067:up0*.835-(snap?1.12:cut?.647:.846))*coil+armUp*hold+
   (tuck?-1.135:lunge?.204:up2*.72-.574+bow*.41)*follow);
  b1.rotation.set(0,0,g[6]*base+(tuck?2.121:snap?1.88:motion==='cross'?2.09:1.32)*coil+elbow*hold+
   (tuck?1.63:lunge?.65:cut?.84:snap?1.31:motion==='draw'?1.29:.802)*follow);
  grip.copy(sword.position).applyQuaternion(b1.quaternion).add(b1.position)
    .applyQuaternion(a1.quaternion).add(a1.position).applyQuaternion(body.quaternion).add(body.position);
  const floor=asin(clamp((.063-grip.y-rig.position.y)/root.userData.tip,-1,1));
  // Ease into the floor bound instead of snapping the wrist when it clips.
  const cushion=max(0,.084-Math.abs(pitch-floor));
  aim(sword,1,yaw,max(floor,pitch)+cushion*cushion/.336);

  // The free arm counters the trunk before the blade arrives and relaxes
  // after the shoulders. Keep the authored hand position at contact.
  const palm=palms[hand],free=motion==='cross';
  const trailing=hand==='back'||hand==='wing'||hand==='trail';
  const counter=smooth(.16,1,r),relax=smooth(release+.07,1,q);
  const gatherArm=smooth(0,.34,r)*(1-counter)*windup;
  const palmReach=counter-relax,palmBase=1-gatherArm-palmReach;
  a0.rotation.set(.34*palmBase+.17*gatherArm+palm[0]*palmReach,.25*palmBase+(free?-.91:.39)*gatherArm+palm[1]*palmReach-.28*dir*follow,
   g[9]*palmBase+.69*walk+(free?-.37:spread?-.76:cut?.19:-1.21)*gatherArm+
   (palm[2]+(trailing?.38*bow:0))*palmReach+(trailing?.04:-.27)*follow);
  b0.rotation.set(0,0,g[10]*palmBase+(free?1.39:1.06)*gatherArm+palm[3]*palmReach+.15*follow);
  if(hand==='brace'||hand==='support'){
   qa.copy(a0.quaternion);qb.copy(b0.quaternion);
   joinHands(a0,b0,a1,b1);
   const freeWeight=1-flow*(hand==='brace'?1:.68);
   a0.quaternion.slerp(qa,freeWeight);b0.quaternion.slerp(qb,freeWeight)
  }
  lamp.rotation.set(0,0,.14*sin(t*5)+.36*walk-.45*plant+.23*follow+.29*coil);
  for(let k=0;k<tails.length;k++){
   const [ribbon,end]=tails[k],beat=t*4.7+k-g[11];
   // Rebuild the full local frame after locomotion / reaction quaternion blends.
   ribbon.rotation.x=end.rotation.x=0;
   ribbon.rotation.z=.803+.112*k+.155*sin(beat)-.716*run-.52*plant-.42*float;
   ribbon.rotation.y=(k-1)*.255+.193*sin(t*3+k)-.42*dir*fan+(pivot?1.04*dir:.18)*reach;
   end.rotation.z=-.336+.32*sin(beat-1.8)-.36*follow-.42*float;
   end.rotation.y=.21*sin(t*3+k-1.06)-.26*dir*hold+.62*dir*follow
  }
  const flash=smooth(h-.124,h,p)*(1-smooth(h+.022,min(1,h+.31),p));
  season.set(t,min(1.86,m+1.29*float+.41*reach+(pivot?.86*sin(p*PI):0)),-.35-flash*(move?.w??0))
 }
}
