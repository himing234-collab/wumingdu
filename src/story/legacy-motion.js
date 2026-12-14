import {Quaternion, Vector3, Euler} from 'three'

// Local X points forward. Positive Z is the character's right side.
// Each strip is a sequence of three poses: load, contact, carry-through.
// The first six channels drive the pelvis and trunk (X, Y, Z, roll, twist,
// lean). The next five describe the shoulder bearing, shoulder lift, elbow
// fold and prop angles. The last three key the free shoulder and elbow.
// The torso, planted leg and wrist sample different parts of the same strip.
const ready = [0,1.225,0, 0,-.28,-.136, -.34,-1.28,.82,-.6,-.294, .31,-1.71,.72]
const brace = [-.105,1.055,-.071, -.038,.39,-.229, .002,-.96,1.588,1.076,.58, -.346,-.96,1.48]
const low = [-.169,.98,-.081, -.079,-.72,-.331, -.82,-1.67,1.29,-1.66,-.153, .311,-.81,1.331]
const high = [-.133,1.101,-.103, .077,-.627,.037, -.36,-.12,1.15,-.87,1.202, .62,-.81,1.36]
const reach = [.287,1.008,.108, .056,.51,-.49, -.52,.215,.402,.032,.002, .55,-2.48,.394]
const stamp = [.23,.924,.102, .09,.47,-.625, -.42,.17,.368,.08,-.21, .71,-2.345,.451]
const spread = [.132,1.072,.082, .139,.662,-.444, .603,-.198,.706,1.952,-.114, .69,-2.074,.735]
const clip={
 light:[
  [-.119,1.134,-.083, .083,-.638,-.221, -.828,-.825,.906,-1.606,.207, .443,-1.12,1.367],
  [.196,1.089,.09, -.109,.368,-.38, -.319,.072,.412,-.122,.038, .621,-2.466,.407], spread],
 light2:[
  [-.126,1.075,-.086, -.133,.79,-.152, .48,-.551,1.129,1.386,.382, .932,-2.254,.404],
  [.211,1.005,.082, .059,.273,-.443, -.158,.053,.419,.125,-.141, .751,-2.105,.756],
  [.157,1.063,.064, .164,-.63,-.238, -.696,-.657,.752,-1.726,.235, .37,-.954,1.21]],
 rise:[low,
  [.193,1.018,.073, .012,.53,-.453, -.394,-.022,.409,-.138,-.058, .68,-2.42,.356],
  [.141,1.272,.118, -.13,.692,-.115, .061,.327,.711,.962,.803, .528,-2.007,.583]],
 whirl:[
  [-.163,.997,-.084, -.165,.654,-.437, .448,-.73,.986,1.46,-.111, .739,-2.214,.85],
  [.23,.942,.095, -.139,.226,-.493, -.152,.037,.46,.034,.006, .716,-2.614,.41],
  [.026,1.064,.109, .205,-.5,-.32, -.271,-.531,.69,-.631,.176, .661,-1.037,1.24]],
 finish:[high,stamp,
  [.196,.935,.081, .163,.759,-.609, .395,-.059,.736,1.423,-.346, .47,-2.732,.556]],
 heavy:[high,stamp,
  [.247,.936,.11, .093,.641,-.672, .213,-.267,.612,.838,-.417, .724,-2.665,.551]],
 line:[
  [-.17,1.063,-.121, -.138,-.54,-.317, -.672,-1.66,1.876,-.48,.16, .077,-.63,1.061],
  reach,
  [.287,.988,.129, .057,.64,-.575, -.537,.185,.301,.131,-.112, .646,-2.57,.43]],
 cast:[
  [-.106,1.082,-.082, -.049,-.526,-.179, -.432,-.774,1.34,-1.138,.565, .32,-1.18,1.403],
  [.148,1.122,.091, -.051,.54,-.283, -.362,.019,.49,.024,.078, .625,-2.381,.486],
  [.182,1.041,.13, .107,.61,-.398, .29,-.322,.67,1.227,-.02, .37,-2.566,.612]],
 paired:[
  [-.147,1.033,-.069, -.11,.342,-.236, .25,-.615,1.256,1.094,.53, -.408,-.661,.948],
  [.226,.984,.103, .082,.167,-.463, -.341,.04,.541,-.291,-.102, .445,.252,.473],
  [.104,1.027,.044, .163,-.243,-.397, -1.318,-.584,.471,-1.924,.229, 1.372,-.42,.523]],
 guard:[brace,
  [-.12,1.046,-.082, -.066,.384,-.229, .015,-.98,1.526,1.11,.6, -.189,-.98,1.38],
  [-.09,1.078,-.068, -.033,.283,-.211, -.052,-.928,1.46,.939,.513, -.19,-.881,1.247]],
 counter:[
  [-.128,1.016,-.089, -.184,.49,-.33, .082,-.82,1.23,.98,.52, -.22,-.94,1.383],
  [.298,.943,.123, .063,.534,-.528, -.479,.285,.34,.054,.025, .59,-2.536,.349],
  [.232,1.024,.112, .168,-.408,-.403, -.636,-.389,.54,-1.54,.172, .611,-1.631,1.24]],
 spin:[low,
  [.117,.965,.09, -.133,.163,-.523, -.21,.172,.35,-.249,.029, .553,-2.64,.444],
  [-.111,1.023,-.08, .133,.296,-.343, -.33,-.451,.62,.446,-.014, .488,-1.182,1.214]],
 ultimate:[
  [-.105,.887,-.091, .102,-.723,-.531, -.271,-1.39,1.843,-.81,.376, .031,-.73,1.54],
  [.051,1.167,.074, -.171,.302,.119, -.114,.682,.663,-.358,1.353, .753,-2.286,.59],
  [.276,.839,.148, .095,.582,-.728, -.322,.1,.325,.052,-.338, .792,-2.851,.62]],
 dash:[
  [-.121,.932,-.045, .047,-.415,-.592, -.753,-1.519,.806,-1.275,-.177, .361,-.814,1.355],
  [.1,.86,.048, -.113,-.52,-.847, -.633,-1.875,.488,-2.303,.198, .123,-.362,1.195],
  [.237,.852,.09, .122,.149,-.686, -.43,-1.555,.929,-1.649,.126, .39,-.317,.573]],
 hurt:[
  [-.06,1.153,0, .008,.089,.207, -.441,-1.498,.551,-1.011,.138, .623,-1.996,.494],
  [-.219,.995,0, -.148,.434,.314, -.617,-1.721,.691,-1.398,.046, .636,-1.633,.821],
  [-.122,1.03,0, .039,-.24,-.311, -.31,-1.178,1.306,-.322,-.22, -.05,-1.278,1.46]],
 dead:[
  [-.07,1.064,0, .06,.24,.287, -.372,-1.594,.941,-.87,-.091, .38,-1.415,.921],
  [-.158,.659,.132, .132,-.292,-.377, -.288,-1.58,.539,-1.02,.12, -.284,-1.023,1.522],
  [.076,.588,.106, -.12,-.346,-.853, -.439,-.896,.683,-.693,-.133, .339,-.722,.916]]
}
const contact={light:.35,light2:.35,rise:.38,whirl:.405,finish:.45,counter:.155/.49,spin:.44,ultimate:.48/1.08,
 dash:.47,guard:.28,hurt:.32,dead:.48}
const {min,max,abs,sqrt,sin,PI}=Math
const clamp=(v,a=0,b=1)=>min(b,max(a,v))
function ease(a,b,p){const u=clamp((p-a)/(b-a));return u*u*(3-2*u)}
// A monotone Hermite sampler carries the arm through contact. A flat key
// has zero tangent; an extremum never introduces a fixture-breaking overshoot.
function slope(a,b){return a*b<=0?0:2*a*b/(a+b)}
function sample(strip,k,p,load,hit,end){
 const a=strip[0][k],b=strip[1][k],c=strip[2][k],rest=ready[k]
 const origin=strip===clip.counter?brace[k]:rest
 const x=(a-origin)/load,y=(b-a)/(hit-load),z=(c-b)/(end-hit),w=(rest-c)/(1-end)
 let start,span,from,to,u0,u1
 if(p<load){start=0;span=load;from=origin;to=a;u0=0;u1=slope(x,y)}
 else if(p<hit){start=load;span=hit-load;from=a;to=b;u0=slope(x,y);u1=slope(y,z)}
 else if(p<end){start=hit;span=end-hit;from=b;to=c;u0=slope(y,z);u1=slope(z,w)}
 else{start=end;span=1-end;from=c;to=rest;u0=slope(z,w);u1=0}
 const u=(p-start)/span,v=1-u
 return from+(to-from)*u*u*(3-2*u)+u*v*span*(u0*v-u1*u)
}
function heavyContact(user,kit){
 const d=user.actionDuration??.58
 const charge=kit===1||kit===18||(kit===8||kit===20)&&abs(d-.58)>.001
 if(charge){
  const winding=[1.06,1.03,.84,.74].some(length=>abs(length-d)<.0001)
  return clamp(1-(winding?.34:.33)/d,.24,.75)
 }
 return kit===10?.23/.99:.23/.58
}


export function makeLegacy({root,rig,body,head,arms,feet,upper,lower,tails,lamp,season,sword,twin,bell,kit,relic,fire,rain,bone,aim,joinHands}){
 const [a0,b0]=arms[0],[a1,b1]=arms[1],user=root.userData
 const q=new Float64Array(14),grip=new Vector3(),basis=new Euler(),world=new Quaternion(),leftA=new Quaternion(),leftB=new Quaternion()
 const broad=kit===1||kit===11||relic?.index===3||relic?.index===0
 const rod=kit===12||kit===14
 const arc=kit===18,fan=kit===17,canopy=kit===13,sigil=kit>=19&&kit<=22
 const ranged=arc||fan||canopy||sigil
 const thrust=rod||rain||kit===2||kit===23||kit===7||[4,7,9].includes(relic?.index)
 const heavy=twin?'paired':thrust||arc?'line':ranged?'cast':broad?'heavy':
  [1,6,8].includes(relic?.index)||[5,8,9].includes(kit)?'rise':'heavy'
 const gripYaw=canopy?-.14:rod?-.268:arc?-.05:fan?-.758:twin?-.71:broad?-.474:-.61
 const gripPitch=canopy?.59:arc?.043:rod?.114:fan?.183:sigil?.051:broad?-.169:-.276
 const tip=kit===12?2.12:kit===14?1.9:canopy?1.38:kit===15?.39:twin?1.32:1.78
 function place(blade,i,azimuth,elevation){
  const [arm,fore]=arms[i]
  grip.copy(blade.position).applyQuaternion(fore.quaternion).add(fore.position)
   .applyQuaternion(arm.quaternion).add(arm.position).applyQuaternion(body.quaternion).add(body.position)
  const margin=canopy?.71:fan?.642:rod?.218:.104
  const floor=Math.asin(clamp((margin-grip.y-rig.position.y)/(user.tip||tip),-1,1))
  const blend=max(0,.074-abs(floor-elevation))
  aim(blade,i,azimuth,max(floor,elevation)+blend*blend/.296)
 }
 return function playerPose(t,m,a,p,move){
  const idle=a==='idle',guard=a==='guard',dash=a==='dash',hurt=a==='hurt',dead=a==='dead'
  const ult=a==='ultimate',counter=a==='counter',k=a==='heavy'
  const spin=a==='spin'||a==='whirl',last=a==='finish',reaction=hurt||dead
  const contactMove=move?.action===a?move:null
  const h=k?heavyContact(user,kit):contactMove?.contact??contact[a]??.4
  const channel=k?heavy:a==='light'&&thrust?'line':a==='rise'&&twin?'paired':(a==='light2'||a==='rise')&&ranged?'cast':a
  const strip=clip[channel]||clip.light
  const hold=guard?.66:dash?.32:hurt?.43:dead?.885:ult?.389:spin?.49:counter?.316:.349
  const release=h+(1-h)*hold
  const load=guard?.134:dash?.172:reaction?.117:ult?.16:counter?.104:h*(broad?.532:ranged?.515:.434)
  const phase=idle?0:dead?min(p,release):p
  const side=clamp(user.hitSide||0,-1,1),frontal=clamp(user.hitFront??1,-1,1)
  const dSide=clamp(user.dashSide||0,-1,1),dFront=clamp(user.dashFront??1,-1,1)
  const thrusting=channel==='line'||counter
  const pre=clamp(phase/h),post=clamp((phase-h)/(1-h))
  const active=(counter?1:ease(0,load,phase))*(1-ease(release,1,phase))
  const swing=ease(.4,.988,pre)*(1-ease(.05,.72,post))
  const gather=ease(0,.45,pre)*(1-ease(.453,.921,pre))
  const continuation=ease(0,.42,post)*(1-ease(.48,.98,post))
  const air=ult?ease(.158,.389,phase)*(1-ease(.461,.654,phase)):0
  const coast=spin?ease(.274,.57,phase)*(1-ease(.661,.896,phase)):0
  const stride=thrusting?.517:ranged?.209:broad?.42:spin?.18:.354
  const weight=clamp(m)*max(0,1-active)
  const breath=.012*sin(t*3.93)*(1-active)
  // The pelvis starts the turn before the chest. On release the free hand
  // gathers last, trailing the shoulders by a few percent of the clip.
  const lead=guard||dash||reaction||ult?0:min(.046,h*.103)*sin(PI*phase)
  for(let i=0;i<14;i++){
   const sampleAt=phase+(i<3?lead:i<6?lead*.48:i>=11?-.48*lead:0)
   q[i]=sample(strip,i,sampleAt,load,h,release)
  }
  let x=q[0],y=q[1]+breath,z=q[2],roll=q[3],twist=q[4],lean=q[5]
  let yaw=q[9]+(gripYaw-ready[9])*(1-active),pitch=q[10]+(gripPitch-ready[10])*(1-active)
  if(dash){
   x*=dFront;z=z*(1-abs(dSide))+q[0]*dSide
   roll+=dSide*.623*active
   lean+=.441*(1-dFront)*active
   twist+=dSide*.283*active
   yaw+=dSide*.34*active
  }else if(reaction){
   x*=frontal;z-=.155*side*active
   roll-=.411*side*active;twist+=.34*side*active
   lean-=(1-frontal)*.309*active
  }else if(!guard){
   if(broad){y-=.025*active;lean-=.048*swing}
   if(fan||sigil){yaw*=1-.29*active;pitch+=.148*active}
   if(arc&&!spin){yaw*=1-.89*active;pitch*=1-.94*active}
   if(kit===15&&!spin){twist+=.139*swing;x+=.066*swing}
   if(rod&&!spin){yaw*=1-.34*active;pitch*=1-.24*active}
  }
  const apex=dash?sin(PI*phase)**2:0
  rig.position.y=.716*air+.125*apex+.081*coast
  let turn=0
  if(spin){
   const heading=a==='whirl'?1:-1
   const prep=.697,velocity=2*prep*(1-h)/(.53*h)
   turn=heading*(phase<h?-prep*(ease(0,.47,pre)-clamp((pre-.47)/.53)**2):
    2*PI*post*post*(3-2*post)+velocity*post*(1-post)**2)
  }
  rig.rotation.set(0,turn,0)
  body.position.set(x,y,z)
  body.rotation.set(roll,twist,lean-.096*weight)
  head.rotation.set(-.51*roll,-.667*twist,.102-.46*lean+(dead?-.516*post:hurt?.17*active:0))
  // One lead foot lands before contact. Rear sole stays down while the
  // pelvis passes the support. The spinning step releases its heel first.
  const landing=guard?.53:counter?.87:spin?.77:.909
  const step=guard||reaction?0:ease(.126,landing,pre)*(1-ease(.537,.962,post))
  const swingFoot=guard||reaction?0:ease(.117,.491,pre)*(1-ease(.491,landing,pre))
  const settleFoot=guard||dead?0:ease(.536,.748,post)*(1-ease(.748,.968,post))
  const leave=dash?ease(0,.246,phase)*(1-ease(.576,.998,phase)):0
  const back=dash&&dFront<-.42
  const isLeft=dash&&dSide<-.47
  for(let i=0;i<2;i++){
   const s=i?1:-1,front=dash?Boolean(i)!==(back||isLeft):i===1
   const pivot=spin?(front?.18:.432)*coast:0
   let fx=front?.315+step*stride:-.316
   let zFoot=s*(.259+(front?.073*step:0))
   let fy=(front&&!hurt?.143*swingFoot+.105*settleFoot:0)+pivot
   let angle=-s*(front?.289:.525)
   if(guard){fx=s*.315;fy=0}
   if(dash){
    const gliding=front?.28:-.407
    fx=s*.314+dFront*gliding*active
    zFoot+=dSide*gliding*active
    fy=(front?.215:.339)*leave+(front?0:.161)*continuation
    angle+=dSide*.423*active
   }
   if(hurt){
    const caught=side>.44?0:side<-.44?1:frontal<0?1:0
    if(i===caught){
     const slip=ease(.015,.37,phase)*(1-ease(.46,.99,phase))
     fx-=frontal*.217*slip;zFoot-=side*.237*slip
     fy+=.131*(ease(.013,.18,phase)-ease(.18,.368,phase))+.084*(ease(.46,.733,phase)-ease(.733,.99,phase))
    }
   }
   if(dead){
    fx+=(front?.183:-.261)*post
    angle+=front?-.28*post:.385*post
    fy+=(front?0:.142)*post
   }
   if(ult){
    fx-=air*(front?.338:.21)
    fy+=air*(front?.494:.246)
   }
   const liftAngle=-(front?.136:.381)*air-.44*fy-(front?.076:.291)*pivot
   feet[i].position.set(fx,fy,zFoot)
   feet[i].rotation.set(0,angle,liftAngle)
   const hz=z+s*.171,dx=fx-x,dy=y-.09-fy,dz=zFoot-hz
   const d2=max(.01,dx*dx+dy*dy)
   const spare=.389-.25*(d2+dz*dz)
   const radius=sqrt(.017+.5*(spare+sqrt(spare*spare+.00062)))
   const bend=radius/sqrt(d2)
   const kx=.5*(x+fx)+dy*bend,kz=.5*(hz+zFoot)+s*.266*radius
   const ky=max(.149,.5*(y+fy+.09)+dx*bend)
   bone(upper[i],x,y,hz,kx,ky,kz);bone(lower[i],kx,ky,kz,fx,.09+fy,zFoot)
   if(user.plant)user.plant[i]=dash||spin||dead?0:(1-ease(.007,.086,fy))*(1-air)
  }

  a1.rotation.set(-.157-.074*swing,q[6],q[7])
  b1.rotation.set(0,0,q[8])
  place(sword,1,yaw,pitch)
  if(twin){
   // Dual sets alternate on the first two beats and converge on the third.
   const paired=channel==='paired',second=a==='light2'
   const cross=paired?gather:0
   const response=paired||second||spin?swing:.34*swing
   a0.rotation.set(.174,.362-.689*cross+.063*response+.879*continuation,
    -1.277+.634*cross+1.334*response+.442*continuation+.572*Number(guard)*active-.672*leave)
   b0.rotation.set(0,0,.734-.297*response+.41*cross+.659*Number(guard)*active)
   place(twin,0,.692-1.872*cross-(second?1.237:.425)*response+1.065*continuation-.86*Number(guard)*active+1.117*leave,
    -.26+.857*cross+.522*response+.295*continuation+1.097*Number(guard)*active+.227*leave)
  }else{
   a0.rotation.set(.265+.109*swing,q[11],q[12])
   b0.rotation.set(0,0,q[13])
   const braceWeight=guard?.64*active:counter?.64*(1-ease(.06,.285,phase)):((rod||broad)&&!reaction&&!dash&&!spin&&!ult?1:0)*active
   if(braceWeight>.00001){
    leftA.copy(a0.quaternion);leftB.copy(b0.quaternion)
    joinHands(a0,b0,a1,b1)
    a0.quaternion.slerp(leftA,1-braceWeight);b0.quaternion.slerp(leftB,1-braceWeight)
   }else if(arc&&k){
    a0.rotation.z-=.52*gather;b0.rotation.z+=.92*gather
   }
  }
  if(bell){
   world.setFromEuler(basis.set(0,yaw,pitch))
   bell.quaternion.copy(world).invert().multiply(world.setFromEuler(basis.set(
    -.211*twist,.153*sin(4*t),.125*sin(5*t)+.227*weight-.478*swing+.202*continuation+.187*gather-.675*leave)))
  }
  lamp.rotation.set(0,0,.127*sin(t*5)-.498*swing+.287*continuation+.274*gather-.236*leave)
  for(let i=0;i<tails.length;i++){
   const [r,l]=tails[i],clock=t*4.5+i
   r.rotation.set(0,(i-1)*.235+.161*sin(clock)-.345*twist+.651*coast,.862+i*.116+.132*sin(clock)-.416*weight-.419*swing-.44*leave-.434*air)
   l.rotation.set(0,.176*sin(clock-1.06)-.264*twist+.246*continuation,-.293+.251*sin(clock-1.77)-.314*continuation-.361*air)
  }
  season.set(t,min(1.86,m+.895*leave+1.5*air+.41*swing+.84*coast),-.35-(reaction||dash||guard?0:(last?1.71:spin?1.42:.89)*swing))
 }
}

