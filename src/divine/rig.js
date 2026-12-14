import {Vector3} from 'three'
import run from './04.json'
export const V=(...p)=>new Vector3(...p),cl=x=>Math.max(0,Math.min(1,x)),smooth=x=>cl(x)**2*(3-2*cl(x))
export const runSpeed=5.28,cycle=.54,stride=runSpeed*cycle
export const beats=[.36,.32,.43,.38,.66],total=beats.reduce((a,b)=>a+b)
const {sin,cos,PI}=Math
function joint(a,b,pole,len){
 let d=b.clone().sub(a),n=d.length();d.normalize()
 return a.clone().lerp(b,.5).addScaledVector(pole.addScaledVector(d,-pole.dot(d)).normalize(),Math.sqrt(Math.max(.002,len*len-n*n/4)))
}
// Keep the projected weapon rigid and off the ground on every transition.
function direct(p,dir){
 const lo=(.036-p.wr.y)/1.23
 if(dir.y<lo){
  const f=Math.sqrt(Math.max(0,1-lo*lo))/Math.max(.00001,Math.hypot(dir.x,dir.z))
  dir.set(dir.x*f,lo,dir.z*f)
 }
 p.tip=p.wr.clone().addScaledVector(dir,1.23)
 return p
}
export function blend(a,b,t){
 const v=a.tip.clone().sub(a.wr).normalize(),w=b.tip.clone().sub(b.wr).normalize()
 const radians=Math.acos(Math.min(1,Math.max(-1,v.dot(w))))
 if(radians>.00001){
  const axis=v.clone().cross(w)
  if(axis.lengthSq()<1e-11)axis.set(0,1,0)
  v.applyAxisAngle(axis.normalize(),radians*t)
 }
 for(const k in b)if(k!=='tip')a[k].lerp(b[k],t)
 return direct(a,v)
}
// Cubic swing trajectory. The support foot moves backwards at world speed.
function swing(u){
 const keys=[[0,.41,.083,-stride,0],[.30,.41-.3*stride,.083,-stride,0],[.42,-.665,.238,0,2.05],[.56,-.46,.424,2.74,0],[.74,.185,.298,3.75,-1.26],[.91,.57,.138,0,-.98],[1,.41,.083,-stride,0]]
 let i=1;while(u>keys[i][0])i++
 let a=keys[i-1],b=keys[i],d=b[0]-a[0],v=(u-a[0])/d
 return [1,2].map(k=>a[k]+(b[k]-a[k])*smooth(v)+d*v*(1-v)*((1-v)*a[k+2]-v*b[k+2]))
}
export function rig(type,t,clock,pace=1,brake=0){
 let q=t*48%48,i=Math.floor(q),bone=k=>V(...run[i][k]).lerp(V(...run[(i+1)%48][k]),q-i)
 let h=.91+.012*sin(clock*3),lean=.09,turn=-.34,reach=.23,spread=.21,blade=2.65,lift=-.36,hand=V(-.32,.86,.25),p={},wind=.1
 if(type===-1){
  h=.93+.009*sin(clock*2.6);lean=.065;turn=-.32;spread=.258;reach=-.255
  hand=V(-.404,.895+.012*sin(clock*2.6),-.119)
  blade=3.42;lift=-.405+.025*sin(clock*2.6)
 }
 if(type===0){
 const hip=bone('hips'),wave=-cos(2*PI*(t+.095))
 h=.797-.046*pace+(hip.y-.38)*.295-.086*brake
 lean=.302+.201*smooth(pace)-.155*brake
 turn=-.095+.081*wave
 wind=pace;lift=-.19+.062*pace;blade=3.40
 for(let s of ['l','r']){
  const sign=s==='l'?1:-1,u=(t+(sign===1?0:.5))%1,[z,y]=swing(u)
  p['f'+s]=V(sign*(.135+.042*(1-pace)+.05*brake),.083+(y-.083)*(.42+.58*pace),z*(.55+.45*pace))
 }
 }else if(type===1){
 let x=smooth(t/.24)*(1-smooth((t-.62)/.38)),y=sin(t*PI)
 h-=.38*x;lean+=.41*x;turn-=.52*y;wind=x*1.5;reach+=.48*x;hand.lerp(V(-.28,.48,-.22),x);lift+=.44*x;blade+=.38*x
 p.fl=V(spread,.09+.28*sin(PI*t)**2,-reach)
 p.fr=V(-spread,.09+.2*sin(PI*cl(t*1.7)),reach)
 }else if(type>=2){
 let j=type-2,u=smooth((t-.18)/.34),load=smooth(t/.18),power=sin(PI*t),dir=[1,-1,1,1,-1][j]
 let a=[-1.85,1.55,-.28,-1.46,1.35][j],b=[1.18,-1.35,.04,4.82,-.6][j]
 blade=a+(b-a)*u;lift=[.32-.64*u,-.83+1.31*u,-.08,.21-.4*u,1.29-2.08*u][j]
 turn=(j===3?2*PI*u:dir*(u-.5)*1.56);lean+=power*[.18,.14,.41,.14,.28][j]
 h-=power*[.12,.09,.22,.15,.24][j];reach+=power*[.21,.15,.43,.26,.4][j];wind=power
 let radius=j===2?.14+.56*u:.52
 hand=V(-.18+radius*sin(blade),h+.31+.48*sin(lift),lean+radius*cos(blade))
 if(j===4){
  // One-handed finish, leading with the right shoulder.
  turn=.44-.98*u
  hand=V(-.41+.27*u,h+.86-.77*u,lean+.21+.31*u)
 }
 if(j===3){p.fl=V(.24,.09+.23*power,-reach*cos(turn));p.fr=V(-.24,.09,reach*cos(turn))}
 }
 p.h=V(0,h,0);p.c=V(0,h+Math.sqrt(.59**2-lean**2),lean);p.head=p.c.clone().add(V(0,.209,.056))
 if(type===0){
 const lateral=.032*cos(2*PI*(t-.15))
 p.h.x=lateral;p.c.x=-lateral*.41;p.head.x=-lateral*.24
 p.head.y-=.014*pace+.01*cos(4*PI*t);p.head.z+=.081*pace
 }
 p.wr=hand
 for(let s of ['l','r']){
 let sign=s==='l'?1:-1
 p['f'+s]??=V(sign*spread,.085,-sign*reach)
 let side=V(sign*cos(turn),0,sign*sin(turn))
 if(s==='r')p.ar=p.c.clone().addScaledVector(side,.223)
 p['u'+s]=p.h.clone().addScaledVector(type===0?V(sign*.96,0,-sign*sin(turn)*.7):side,.119)
 p['k'+s]=joint(p['u'+s],p['f'+s],V(sign*.22,0,1),.469)
 }
 if(type===0)hand.copy(p.ar).add(V(-.136,-.371+.34*pace,-.548-.117*pace))
 const offset=hand.clone().sub(p.ar)
 if(offset.length()>.683)hand.copy(p.ar).add(offset.setLength(.683))
 p.er=joint(p.ar,hand,V(-.6,-1,-.48),.342)
 direct(p,V(sin(blade)*cos(lift),sin(lift),cos(blade)*cos(lift)))
 p.wind=V(wind,0,0)
 if(type===1){
  let f=smooth(t/.22)*(1-smooth((t-.66)/.34))
  return blend(rig(-1,0,clock),p,f)
 }
 return p
}
export function strike(j,t,c){
 let base=rig(-1,0,c),start=j?rig(j+1,1,c):base
 let p=blend(start,rig(j+2,t,c),smooth(t/.22))
 if(j===0&&t<.22){
  p.fr.y+=.116*sin(PI*t/.22)**2
  p.kr.y+=.081*sin(PI*t/.22)**2
 }
 if(j===4&&t>.62){
   let root=blend(p,base,smooth((t-.62)/.38))
   root.fr.y+=.122*sin(PI*(t-.62)/.38)**2
   root.kr.y+=.078*sin(PI*(t-.62)/.38)**2
   return root
 }
 return p
}


// Ink Atlas: one-handed performance tracks. All units are local to the actor.
// Index columns: five links, dash, charge, evolution, signature.
// Signed glyphs reverse the curve, not the facing of the actor.
const sequence = [
 [ 1,-2, 5,-6, 8, 6, 8, 9,12], // 轩辕
 [ 4,-1, 3, 7,-9, 3,-4, 2, 7], // 湛卢
 [ 2,-3, 6,-5,10, 2,10,-6,10], // 赤霄
 [ 5,-8, 1,-2,12, 5,12, 8, 8], // 泰阿
 [ 3, 7,-4, 9,-6, 9, 7, 6, 9], // 七星龙渊
 [-2, 5,-8, 3, 6,-2,-8, 5,-6], // 干将
 [-3, 1,-9, 4,-7,-3,-7,-9,-2], // 莫邪
 [ 7,-4,11,-1,-5,11, 5,11,11], // 鱼肠
 [-1, 8, 2,-3, 9,-1,-9,12,-9], // 纯钧
 [11,-7, 4,-9,-3,-4,11,-7,-3], // 承影
 [ 4,-3, 1,-9, 2, 7, 5,-1, 6]  // 墨守
]
// Width, pitch entering/leaving, torso drop, reach, rise, sideways shift, speed.
// Distinct curves are read in three planes, including a turning and a suspended form.
const curves=[
 null,
 [1.80, .23,-.29,.145,.20,0,.04,1.00],
 [1.42,1.08,-.73,.241,.27,0,.05,.94],
 [1.17,-.88,1.10,.115,.15,.056,.06,1.11],
 [ .62, .13,-.14,.147,.32,0,.07,1.32],
 [ .37, .51,-.49,.27,.412,0,.042,1.12],
 [2.57, .45,-.19,.156,.17,0,.085,.82],
 [1.38,-.47,.68,.073,.13,.136,.05,1.14],
 [ .57,1.46,-.85,.32,.334,0,.026,.97],
 [2.16,-.32,.26,.173,.19,.085,.148,.88],
 [1.02,1.34,-.98,.305,.306,.171,.072,.96],
 [ .94,-.33,.15,.271,.39,.012,.117,1.33],
 [ .82,1.53,-1.13,.329,.217,.066,.027,.87]
]
const accent=[
 // height, angle, phase offset, stride scale
 [.03,.096,0,1.08],[-.024,-.115,.012,1], [.093,.175,.014,1.04],
 [.015,-.05,-.032,1.09], [.062,.132,.01,.94],[-.073,.15,-.012,1.04],
 [.08,-.204,.008,.98],[-.10,-.13,.025,1.075],[.075,.054,-.019,1],
 [-.009,-.184,.018,1.025],[.006,-.016,-.004,.996]
]
const lerp=(a,b,f)=>a+(b-a)*f
const span=(u,s,e)=>smooth((u-s)/(e-s))
const pulse=(u,a,b,c)=>span(u,a,b)*(1-span(u,b,c))
const pole=(yaw,elev)=>V(sin(yaw)*cos(elev),sin(elev),cos(yaw)*cos(elev))

// The three peaks are part of a single phrase. Never restart a rig at the midpoint.
function beat(u,timing,start,end){
 let apex=0
 while(apex<timing.length&&u>timing[apex])apex++
 let phase
 if(apex===0)phase=lerp(0,.5,span(u,start,timing[0]))
 else if(apex===timing.length)phase=lerp(apex-.5,apex,span(u,timing[apex-1],end))
 else phase=apex-.5+span(u,timing[apex-1],timing[apex])
 return -cos(phase*PI)
}
const contacts=[.22,.48,.76]
const weight=[.64,.72,.83,.94,1.09,.86,1,.76,1.06]
export function attack(move,u,clock=0,sword=0,school=0,chain=false,divine=0){
 u=cl(u)
 const v=sequence[sword][move],g=Math.abs(v),side=Math.sign(v)
 let [width,up,down,drop,forward,jump,lateral,rate]=curves[g]
 const [high,tilt,earliness,strideGain]=accent[sword]
 const near=school===1,ink=school===2,dash=move===5,arc=move===6,bloom=move===7,ultimate=move===8
 const force=weight[move]
 const anticipation=.156+earliness+(near?.018:ink?-.024:0)
 const wind=span(u,0,.15)
 const release=1-(chain?.14:1)*span(u,dash?.835:ultimate?.75:.699,1)
 const energy=wind*release
 const prepare=pulse(u,0,anticipation,.35)
 const hit=dash ? Math.max(...contacts.map(t=>pulse(u,t-.145,t,t+.147))) : pulse(u,.167,.405,.725)
 const peak=dash?pulse(u,.09,.47,.955):pulse(u,.10,.451,.905)
 const duration=(near?.236:ink?.295:.268)/rate
 const sweep=dash?beat(u,contacts,.024,.94):2*span(u,.4-duration,.4+duration)-1
 const carry=span(u,.436,.673)*(1-span(u,.673,.99))
 const turnBias=ink?.34:near?-.11:.12
 // Foot extension and belt twist begin before the upper body accents.
 const shift=side*(turnBias*hit+(.14+.06*force)*sweep)
 const pivot=side*(width*.38*sweep+(near?-.28:.12)*hit)
 const knees=drop*force*(.37*energy+.63*peak)
 const fold=cl(1.18*peak+.36*prepare)
 const flourish=(ultimate?1.26:1)*(ink?1.15:1)
 let airborne=jump*flourish*pulse(u,.075,g===10?.28:.379,.614)
 let curl=side*lateral*(ink?1.31:near?.77:1)*sin(2*PI*u)*energy
 let lean=.09+forward*force*peak*strideGain*(near?1.16:ink?.75:.83)-prepare*.134
 let load=.055*prepare+knees+.024*carry
 let hips=.085*hit*force-.094*prepare-.037*carry
 let angle=-.42+shift*.83-pivot
 let yaw=side*(width*sweep+turnBias*hit)+tilt*.61
 let pitch=lerp(up,down,.5+.5*sweep)+high+.087*carry
 let wristY=-.208+.234*sin(pitch)+high
 let armLength=.462+.218*hit-.081*prepare+.011*carry
 let armYaw=yaw*.697-.09
 let spread=.24+(ink?.067:near?.018:.028)*fold
 let lead=(.216+forward*.64*force*strideGain)*fold
 const trailing=.12*fold+.091*prepare
 if(near){
  load+=.05*hit;hips+=.056*hit;wristY-=.067*carry
  yaw+=side*.224*carry;pitch-=.135*carry
 }else if(ink){
  curl+=.119*side*hit
  pitch+=.15*sin(PI*2*u)
  angle+=side*.42*sin(PI*2*u)*energy
  airborne+=.036*pulse(u,.1,.31,.53)
 }else{
  wristY+=.103*hit
  yaw+=.14*side*sweep
  lean-=.033*carry
 }
 if(g===6||g===9){
  angle-=side*.58*sweep
  wristY+=.16*peak
 }
 if(g===10||g===12){
  wristY+=.212*prepare
  load+=.036*carry
 }
 if(g===11||g===5){
  armLength-=.152*prepare
  wristY-=.06*hit
  yaw*=.73
 }
 if(dash){
  lean=.135+.192*peak+.087*hit
  load=.062+.109*hit+.053*peak
  angle=-.44-side*(.67+.14*ink)*sweep
  hips=.135*hit-.045*prepare
  pitch=.52*tilt+.296*sweep+.2*sin(2*PI*u)
  yaw=side*(.72+.48*width)*sweep+tilt
  armYaw=.64*yaw
  curl+=side*.084*sweep
  lead=.19*peak+.085*hit
 }else if(arc){
  lean+=.066*hit-.107*prepare
  pitch=.62*pitch+.36*prepare+high
  yaw*=.78
  wristY+=.111*prepare
  armLength-=.126*prepare
 }else if(bloom){
  lean=.048+.045*peak-.12*prepare
  hips=.024*hit
  load=.177*prepare+.06*carry-.014*hit
  pitch=lerp(.41+tilt,.86+tilt*.5,.5+.5*sweep)
  yaw=side*(1.22+.2*width)*sweep+tilt
  armYaw=yaw*.85
  wristY=.11+.17*hit+.06*cos(yaw)
  lead=.091*peak
  spread+=.065*peak
 }else if(ultimate){
  curl+=side*.075*sin(PI*2*u)*force
  armLength+=.051*hit
  wristY+=.166*prepare
  yaw+=side*.162*sweep
 }
 // Give the five contacts distinct lines of action at play distance. The
 // weapon curves above still set their entry, speed and follow-through.
 let frontKnee=0,backKnee=0
 if(move===0){
  wristY+=.074*hit
  angle-=.25*hit
 }else if(move===1){
  let rise=pulse(u,.16,.455,.81)
  hips-=.14*rise; lean-=.19*rise
  load+=.11*prepare-.09*rise
  lead*=1-.54*rise
  frontKnee=.165*rise
  angle+=.52*side*rise
  pitch+=.3*rise-.25*prepare;wristY+=.175*rise
 }else if(move===2){
  lead+=.118*hit;load+=.108*peak
  lean+=.08*peak; hips+=.103*hit;wristY+=.036*hit
  backKnee=.106*carry
 }else if(move===3){
  let turn=pulse(u,.055,.39,.788)
  airborne+=turn*(near?.149:ink?.221:.092)
  lead*=1-.64*turn;spread-=.071*turn
  backKnee=.263*turn
  angle+=side*.92*sweep*turn
  wristY+=.171*turn
  yaw+=.54*side*sweep*turn
  armYaw+=.52*side*sweep*turn
  lean-=.121*turn
 }else if(move===4){
  let down=pulse(u,.27,.45,.874)
  airborne+=.146*pulse(u,.03,.189,.401)
  frontKnee=.193*prepare
  wristY+=.476*prepare-.156*down
  pitch+=.348*prepare-.339*down
  angle-=.65*side*down
  hips+=.091*down; load+=.094*down
  backKnee=.071*carry
  lean+=.078*down
 }
 // Xuanyuan gathers above the shoulder before the stamp drops. Mo Shou
 // describes a closed circle, leaving the centre free of visual clutter.
 if(sword===0&&(move===4||ultimate)){
  const lift=pulse(u,0,.199,.387)
  pitch=lerp(pitch,1.4,lift);wristY+=.525*lift
  lean-=.17*lift;airborne+=.091*lift
  hips-=.08*lift
  if(ultimate){pitch-=.32*hit;load+=.153*hit;wristY-=.19*hit}
 }else if(sword===10&&ultimate){
  wristY+=.115*prepare+.09*carry;hips-=.081*hit
  pitch=.34*pitch+.25*prepare;armYaw=.84*yaw
 }
 if(divine>0){
  const size=divine*peak
  if(bloom){
   // The hand rises into the shaft of light and settles as the seal opens.
   const open=pulse(u,.08,.34,.78)*divine
   pitch=lerp(pitch,1.29,open)
   wristY+=.49*open;armYaw+=side*.32*open
   lean-=.105*open;airborne+=.094*open
  }else if(move<5){
   // Temperament of each host: lift, turn, centre of gravity.
   const lift=[.09,.16,.06,-.11,.15,.01,.18,-.12,.08,.21][sword]
   const turn=[.21,-.2,.34,.16,-.34,.13,.3,-.12,-.31,.41][sword]
   wristY+=lift*size;pitch+=size*lift*sweep
   angle+=turn*side*sweep*size;armYaw+=turn*sweep*size
   lean+=size*(.064-.41*lift)
   airborne+=size*Math.max(0,lift)*.5
  }
 }
 const p={}
 const liftFront=dash?.137*(1-hit)*peak:.112*pulse(u,.028,.152,.305)
 const liftRear=dash?.121*(1-hit)*peak:.096*pulse(u,.536,.72,.951)
 const returnStep=.072*pulse(u,.71,.835,.98)
 const frontStride=lead*(near?1.04:.83)
 p.fl=V(spread,.085+airborne+liftFront+returnStep+frontKnee,.245+frontStride)
 p.fr=V(-spread,.085+airborne+liftRear+backKnee,-.256-trailing-.156*backKnee)
 if(dash){
  const dance=sin(PI*4*u)*peak
  p.fl.z-=.19*dance;p.fr.z-=.19*dance
 }
 p.h=V(curl,.928-load+airborne,hips)
 let pelvis=.29*angle+.094*sin(PI*2*u)*side
 // Grounded feet limit pelvis height, never hyperextend a planted leg.
 for(let s of ['l','r']){
  const sign=s==='l'?1:-1
  const hip=p.h.clone().add(V(.116*sign*cos(pelvis),0,.116*sign*sin(pelvis)))
  const foot=p['f'+s]
  const dist=(hip.x-foot.x)**2+(hip.z-foot.z)**2
  const cap=foot.y+Math.sqrt(Math.max(.13,.931**2-dist))
  p.h.y=Math.min(p.h.y,cap)
  p['u'+s]=hip
 }
 for(let s of ['l','r']){
   const top=p['u'+s];top.y=p.h.y
   p['k'+s]=joint(top,p['f'+s],V(s==='l'?.34:-.34,.03,1),.469)
 }
 const spine=V(-curl*.51+side*.036*peak,.55,Math.min(.465,lean))
 spine.y=Math.sqrt(Math.max(.071,.59**2-spine.x**2-spine.z**2))
 p.c=p.h.clone().add(spine)
 p.head=p.c.clone().add(V(.029*side*sweep,.207-.047*peak,.064+.046*hit))
 p.ar=p.c.clone().add(V(-.221*cos(angle),.032*prepare-.025*carry,-.221*sin(angle)))
 let handDir=pole(armYaw,Math.min(.91,Math.max(-.95,1.51*wristY)))
 p.wr=p.ar.clone().addScaledVector(handDir,Math.min(.682,armLength))
 p.er=joint(p.ar,p.wr,V(-.61,-.93,-.55),.342)
 // Use continuous unwrapped angles for the exit. A shortest-arc per-frame blend
 // can flip by 360 degrees when two poses cross the antipode.
 direct(p,pole(yaw,pitch))
 p.wind=V(.24+.31*energy+.43*hit+.29*peak,0,0)
 if(release<1){
   const idle=rig(-1,0,clock),k=1-release
   for(let name in p)if(name!=='tip')p[name].lerp(idle[name],k)
   const restAngle=side>0?3.42:3.42-2*PI
   const e=lerp(pitch,-.405+.025*sin(clock*2.6),k)
   direct(p,pole(lerp(yaw,restAngle,k),e))
 }
 return p
}

