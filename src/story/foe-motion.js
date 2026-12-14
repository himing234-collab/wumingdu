import {Vector3,Quaternion,Euler} from 'three'
const {sin,cos,max,min,sqrt,PI}=Math,TAU=2*PI
const sat=x=>min(1,max(0,x))
function ease(a,b,t){const x=sat((t-a)/(b-a));return x*x*(3-2*x)}
const pulse=(a,b,c,t)=>ease(a,b,t)-ease(b,c,t)

// Local +X faces the player. The feet, hip shift and free arm have separate
// timing. The AI owns all positions, turn rate, attack deadlines and poise.
export function makeFoe({root,kind,rig,body,head,arms,feet,upper,lower,tails,lamp,season,aim,sword,bone,joinHands}){
 const boss=kind==='boss',elite=kind==='elite',width=boss?1.22:elite?1.06:1
 const [a0,b0]=arms[0],[a1,b1]=arms[1]
 const axis=new Vector3(1,0,0),grip=new Vector3(),pole=new Vector3(),elbow=new Vector3()
 const blade=new Quaternion(),bend=new Quaternion(),rot=new Euler()
 const arm=b1.position.x,wrist=sword.position.x,span=arm+wrist-.003
 const soleRate=TAU/(boss?2.28:2.73),support=boss?.428:.45
 // Solve the heavy figure's closed chain starting with the shared grip.
 // Reserve reach for the other hand before solving the lead elbow.
 function twoHands(x,y,z,yaw,pitch){
  blade.copy(body.quaternion).invert().multiply(bend.setFromEuler(rot.set(0,yaw,pitch)))
  grip.set(-.136,.008,.003).applyQuaternion(blade)
  const dx=grip.x,dy=y+grip.y,dz=z+grip.z-a0.position.z
  const side=z-a1.position.z
  x=min(x,sqrt(max(.048,span*span-y*y-side*side)),
          sqrt(max(.048,span*span-dy*dy-dz*dz))-dx)
  grip.set(x,y,side)
  const d=grip.length()
  grip.multiplyScalar(1/d)
  pole.set(-.17,-1,.77)
  pole.addScaledVector(grip,-pole.dot(grip)).normalize()
  const u=(d*d+arm*arm-wrist*wrist)/(2*d)
  elbow.copy(grip).multiplyScalar(u).addScaledVector(pole,sqrt(max(0,arm*arm-u*u)))
  grip.multiplyScalar(d).sub(elbow).normalize()
  a1.quaternion.setFromUnitVectors(axis,elbow.normalize())
  bend.setFromUnitVectors(axis,grip)
  b1.quaternion.copy(blade.copy(a1.quaternion).invert().multiply(bend))
 }
 return function foePose(t,m,a,p,move,react=0){
  const ud=root.userData,charging=a==='warn',striking=a==='strike'
  const rush=ud.intent==='rush',quake=ud.intent==='quake'
  const active=charging||striking
  const broken=ud.broken&&a==='hurt',hurt=a==='hurt'&&!broken
  const fall=a==='dead',dead=fall?ease(.18,.95,p):0
  const b=broken?(ud.breakProgress??.5):0
  const buckle=broken?ease(0,.18,b)-ease(.76,1,b):0
  const kneel=buckle+(fall?ease(0,.42,p)*(1-.56*dead):0)
  const front=ud.hitFront??1,side=ud.hitSide??0
  const slam=move?.ix===3||move?.shape==='burst'
  const flinch=hurt?pulse(0,.22,.76,p):fall?pulse(0,.18,.54,p):0
  const stagger=hurt?pulse(.1,.51,1,p):0
  const recoil=fall?flinch:min(1.26,max(flinch,react))*(active?.26:boss?.72:elite?.9:1)
  const impactTurn=(move?.sign??1)*(move?.shape==='line'?.14:.36)
  // The low hip initiates the move. At the warn/strike boundary the last
  // anticipatory pose and first striking pose are identical.
  const contact=rush?.27:striking?min(.36,.102/(ud.actionDuration||.55)):.102/.55,wind=charging?ease(.04,.74,p):striking?1:0
  const lowerBody=charging?ease(.01,.62,p):striking?1:0
  const drive=striking?ease(0,contact,p):0,settle=striking?ease(rush?.59:.39,.99,p):0
  const load=wind*(1-drive),land=drive-settle,coil=lowerBody*(1-drive)
  const sweep=striking?pulse(contact,rush?.59:.44,.99,p):0
  const weight=charging?ease(.63,1,p):striking?1-ease(.14,.84,p):0
  const burst=rush?land:0,crush=quake?land:0
  const catchStep=striking?pulse(.32,.64,.96,p):0
  const gait=ud.gait??t*9
  const walking=sat(m)*(1-lowerBody)*(1-drive)*(1-kneel)*(1-flinch)*(1-dead)
  const walk=sin(gait)*walking,compression=cos(gait*2)*walking
  const breath=sin(t*(boss?2.53:3.3))*(1-dead)
  const strafe=ud.travelSide??0,forward=ud.travelFront??1
  // Transfer onto the outside leg on a side hit. The far heel catches up
  // only after the shoulders have changed direction.
  const hipX=.018+.067*walking-.133*coil+.105*weight+.166*land-.063*sweep
      -.105*front*recoil+.034*stagger-.089*kneel
  const hipZ=.039*walk-.066*coil+.069*land-.091*side*recoil-.083*kneel
  const y=(boss?1.153:elite?1.133:1.198)+.014*breath-.027*compression-.027*walking
      -(elite?.141:.086)*coil-.104*land-.082*crush-.088*burst-.055*recoil-.139*stagger-.52*kneel
  rig.position.set(0,.31*dead,0)
  rig.rotation.set(-.34*side*dead,0,1.42*dead*(front<-.15?-1:1))
  body.position.set(hipX,y,hipZ)
  const shift=(boss?.248:elite?.316:.178)-(elite?.72:.56)*load+.286*weight+.31*land+.34*sweep
  body.rotation.set(.038*walk-.36*side*recoil+.092*stagger+.102*kneel+.077*coil-.108*land,
     shift+.118*walk+(.17*side+impactTurn)*recoil-.18*kneel,
     (boss?-.204:elite?-.146:-.192)-.125*walking+.018*breath+.13*load-.235*weight
     -.217*land-.209*crush-.263*burst+(slam?-.28:.38*front)*recoil-.276*stagger-.51*kneel)
  head.rotation.set(.082*side*recoil,-.71*body.rotation.y-.12*side*recoil,
     .132+.072*walking+.016*breath+.103*weight+.138*land+.061*crush+.123*burst
     +(slam?-.157:.186*front)*recoil-.18*stagger-.17*kneel)
  for(let i=0;i<2;i++){
   const s=i?1:-1
   const u=gait/TAU+.5*i,phase=u-Math.floor(u)
   const swing=sat((phase-support)/(1-support))
   // Uniform velocity during stance in world space, Hermite return.
   const swingCurve=swing*swing*(3-2*swing)
   const offset=(support*.5-phase+swingCurve)*soleRate*walking
   const moving=sin(PI*swing)**2*walking
   const set=i?charging?ease(.62,.96,p):striking?1-ease(.54,.96,p):0:0
   const lift=i?(charging?pulse(.59,.79,.96,p):striking?pulse(.56,.76,.96,p):0):0
   const bracing=side>.35?!i:side<-.35?!!i:front>=0?!i:!!i
   const brace=bracing&&hurt?ease(.06,.46,p)-ease(.59,.98,p):0
   const catchHeel=bracing&&hurt?pulse(.04,.27,.47,p)+.54*pulse(.58,.79,.98,p):0
   const tuck=i?0:kneel
   const fx=s*((boss?.311:elite?.288:.232)*(1-walking)+.108*kneel)+forward*offset+
     (elite?.274:.207)*set+(i?.069*land:-.127*land)-.253*front*brace-.194*tuck+.069*burst
   const fz=s*((boss?.335:elite?.291:.257)-.045*walking+.047*coil+.039*land)+strafe*offset*.64-.247*side*brace
   const fy=.167*moving+.115*lift+.095*catchHeel+.113*tuck+(i?.02:.166)*burst+(i?0:.069)*catchStep
   feet[i].position.set(fx,fy,fz)
   feet[i].rotation.set(0,-s*(.29-.154*walking+.082*coil)+.104*land,
     -.205*moving-.226*lift-.191*catchHeel-.465*tuck-(i?.031:.44)*burst)
   if(ud.plant)ud.plant[i]=(1-dead)*(1-sat(12*fy))*(1-sat(4*walking)*ease(.004,.085,swing)*(1-ease(.915,.996,swing)))
   const hx=hipX,hz=hipZ+s*.191*width
   const dx=fx-hx,dy=y-fy-.09,dz=fz-hz
   const len=sqrt(dx*dx+dy*dy+dz*dz)
   const bend=.09+.69*sqrt(max(.012,.347-.25*len*len))
   const kx=.5*(fx+hx)+dy*bend-.131*tuck
   const ky=max(.124,.5*(y+fy+.09)+dx*bend-.29*tuck)
   const kz=.5*(fz+hz)+s*(.079+.059*kneel)
   bone(upper[i],hx,y,hz,kx,ky,kz);bone(lower[i],kx,ky,kz,fx,.09+fy,fz)
  }
  let yaw,pitch
  if(boss){
   yaw=-.39-.92*load+.39*land+.96*sweep-.124*recoil
   pitch=(ud.exhibit?.42:-.126)+.018*breath+.245*load-.026*land-.045*sweep-.177*crush-.162*recoil-.178*kneel
   if(rush){yaw+=.51*load-.62*sweep;pitch+=.115*land}
   if(quake){yaw+=.57*load-.52*sweep;pitch+=.118*load-.163*land}
   twoHands(.47+.026*walk-.121*load+.106*land+.058*burst-.068*recoil-.053*kneel,
    -.332-.036*walk+.296*load+.128*land+.072*burst-.068*recoil+.159*kneel,
    .061+.085*load-.091*land-.093*sweep-.052*side*recoil,yaw,pitch)
  }else{
   // Keep the rear forearm clear of the face, opening with the rotation.
   a0.rotation.set(.17-.23*land+.206*recoil,-.224+.31*load-.29*land,-1.38+.55*walk+.36*load-.64*land+.29*recoil-.54*kneel)
   b0.rotation.set(0,.17*land,.99+.32*load-.18*land-.35*recoil-.37*kneel)
   a1.rotation.set(-.16-.152*load+.083*land,-.255-(elite?.66:.52)*load+.49*land+.32*sweep,
     -1.14-.28*walk+(elite?1.19:.66)*load+1.28*land+.137*sweep-.31*recoil-.13*kneel)
   b1.rotation.set(0,.12*land,.884+.33*load-.553*land+.216*sweep-.266*stagger)
   yaw=(elite?-.51:-.69)-.16*walk-(elite?1.28:.79)*load+.63*land+(elite?1.41:1.043)*sweep
   pitch=(elite?-.19:-.276)+.189*walk+(elite?.77:.56)*load+.24*land-(elite?.316:.143)*sweep-.169*recoil
  }
  grip.copy(sword.position).applyQuaternion(b1.quaternion).add(b1.position)
   .applyQuaternion(a1.quaternion).add(a1.position).applyQuaternion(body.quaternion).add(body.position)
  pitch=max(pitch,-Math.asin(sat((grip.y-.125)/(boss?2.13:elite?1.57:1.29))))
  aim(sword,1,yaw,pitch)
  if(boss)joinHands(a0,b0,a1,b1)
  season.set(t,walking+.8*load+.49*recoil,(1-dead)*(.12+.056*breath+2.77*load))
  lamp.rotation.z=.118*sin(t*5)+.16*walk-.41*land+.27*recoil
  for(let k=0;k<tails.length;k++){
   const r=tails[k][0],l=tails[k][1]
   r.rotation.set(0,(k-1)*.15+.108*sin(t*3+k)+.41*sweep,(boss?.69:.92)+k*.101+.067*sin(t*5+k)-.347*walking-.428*land+.261*recoil)
   l.rotation.set(0,.14*sin(t*3+k-1.8),-.322+.181*sin(t*5+k-1.8)+.239*load-.319*sweep)
  }
 }
}





