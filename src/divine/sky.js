// Dual-layer heavenly scroll. Positions follow the caster, but the horizon
// is in camera space. Normalized game time drives every mark, including debris.
const {sin,cos,PI,min,max,abs,pow}=Math,tau=PI*2,ink='#201b1c',milk='#fffbe1'
const clamp=t=>min(1,max(0,t)),ease=t=>1-(1-clamp(t))**3
function ramp(a,b,u){const t=clamp((u-a)/(b-a));return t*t*(3-2*t)}
const colours=[
 ['#e69516','#fee593','#713416'],['#2389af','#c7fbff','#163865'],
 ['#cd3515','#ffc640','#651524'],['#936733','#fff2ac','#3d2943'],
 ['#4e5299','#d1efff','#201943'],['#b34614','#ffbe68','#59231a'],
 ['#885190','#ffdbff','#372340'],['#ad1e22','#ffbdb1','#35091a'],
 ['#4ba2b0','#e4fcff','#285264'],['#258366','#ceffeb','#132e28'],
 ['#373e39','#f9faf1','#191b1a']
]
const seeds=new Float32Array(1024)
for(let j=0;j<1024;j++)seeds[j]=(sin(34.19*j+12.01)*81872.21%1+1)%1
const rnd=j=>seeds[j&1023]
function fill(g,c,a){g.fillStyle=c;g.globalAlpha=clamp(a);g.fill()}
function line(g,c,a,w){g.strokeStyle=c;g.globalAlpha=clamp(a);g.lineWidth=w;g.stroke()}
function ring(g,x,y,r,c,a,w,t=0,end=t+tau){
 g.beginPath();g.arc(x,y,r,t,end);line(g,c,a,w)
}
function dot(g,x,y,r,c,a){
 g.beginPath();g.arc(x,y,r,0,tau);fill(g,c,a)
}
// Tapered flecks, rotated analytically. The outer side of a stroke is dry.
function nib(g,x,y,dx,dy,w,c,a){
 const f=w/(abs(dx)+abs(dy)+.00001),nx=dy*f,ny=-dx*f
 g.beginPath();g.moveTo(x,y);g.lineTo(x+dx*.22+nx,y+dy*.22+ny)
 g.lineTo(x+dx,y+dy);g.lineTo(x+dx*.28-nx*.7,y+dy*.28-ny*.7)
 g.closePath();fill(g,c,a)
}
import {wash} from './plates.js'
const flares=new Map()
const plates=colours.map(([h,l,d],s)=>{
 for(const c of [h,l])flares.set(c,wash([[0,milk],[.3,c+'d8'],[.58,c+'56'],[1,c+'00']],'radial'))
 return {
  sky:wash([[0,l+'9b'],[.22,h+'72'],[.59,l+'56'],[.93,d+'40']]),
  beam:wash([[0,h+'00'],[.26,l+'58'],[.49,milk],[.74,l+'58'],[1,h+'00']],'horizontal'),
  sun:[0,2].includes(s)?wash([[0,s===0?'#c2580c':'#831724'],[.58,h],[1,l]],'sun'):null
 }
})
function glow(g,x,y,r,c,a){
 g.globalAlpha=clamp(a);g.drawImage(flares.get(c),x-r,y-r,r*2,r*2)
}
// Warm a single paper engraving for all eleven weapons at load. No texture
// creation, filters, pixel reads or procedural terrain generation on input.
let hills
function landscape(){
 if(hills)return
 const image=document.createElement('canvas')
 image.width=1280;image.height=432
 const g=image.getContext('2d',{willReadFrequently:true})
 for(let j=0;j<3;j++){
  const slope=new Float32Array(1280)
  const c=['#65584c','#3d3833','#15161b'][j]
  const dye=g.createLinearGradient(0,55,0,420)
  dye.addColorStop(0,c);dye.addColorStop(.51,c+'d9');dye.addColorStop(.84,c+'46');dye.addColorStop(1,c+'00')
  g.beginPath();g.moveTo(0,432)
  for(let i=0;i<1280;i++){
   const p=i+341*j,q=abs(i/640-1)
   const face=sin(p*.013+1)*.36+.17*sin(p*.029)+.114*cos(p*.048)+.064*sin(p*.15)+.034*sin(p*.32)+.029*rnd(i)
   const h=(.9+face)*(.06+.88*pow(q,.75))*(232-j*16)
   slope[i]=max(11,302+49*j-h)
   g.lineTo(i,slope[i])
  }
  g.lineTo(1279,432);fill(g,dye,.3+j*.23)
  for(let i=1;i<1279;i+=3){
   const h=slope[i],k=i*57+j,r=rnd(k),d=(451-h)*(.08+.62*rnd(k+1))
   nib(g,i,h,r*39-21,d,2.1+14*rnd(k+11),i%4===0?milk:c,.11*rnd(k+33))
   if(h<278&&r>.58){
    const size=1+9*rnd(k+5)
    nib(g,i,h,i%4-2,-size,.67,c,.56)
    for(let l=0;l<3;l++)nib(g,i-2-l,h-size*(.85-.24*l),4+2*l,-.75,size*.21,c,.63)
   }
  }
 }
 for(let i=0;i<103;i++){
  const x=1280*rnd(i+55),y=203+200*rnd(i+47)
  nib(g,x,y,(rnd(i+48)-.5)*660,1,1+12*rnd(i+82),milk,.15)
 }
 hills=image
}
// Prepare before the first game frame, including offline frame export. Waiting
// for requestIdleCallback would let the landscape pop in midway through a cast.
if(typeof document!=='undefined')landscape()
function palace(g,w,a,c){
 // Rooflines sit on the two shoulders of the solar disc.
 for(let side of [-1,1]){
  g.save();g.scale(side,1)
  for(let j=0;j<3;j++){
   const x=1.76+1.12*j,h=.72-.15*j,y=.58+.13*j
   const size=(j===0?.72:.52)*w
   for(let k=0;k<3;k++){
    const width=size*(.63+.13*k),e=y+k*h*.23
    g.beginPath();g.moveTo(x-width,e-.056)
    g.quadraticCurveTo(x-.55*width,e+.018,x,e-h*.275)
    g.quadraticCurveTo(x+.55*width,e+.018,x+width,e-.056)
    g.quadraticCurveTo(x+width*.74,e+.014,x+width*.56,e+.048)
    g.lineTo(x-width*.56,e+.048);g.closePath()
    fill(g,c,a*(.77-.13*j));line(g,'#ffe29a',a*.92,.016)
    g.globalAlpha=a*.6;g.fillStyle=c
    for(let v=-2;v<3;v++)g.fillRect(x+.242*v*width-.02,e+.043,.038,h*.18)
   }
   nib(g,x,y-.15,0,-.38,.033,c,a)
   g.beginPath();g.moveTo(x-.46,y+.28);g.lineTo(x+.47,y+.28)
   g.lineTo(x+.97,y+.71);g.lineTo(x-.75,y+.71);fill(g,c,a*.18)
  }
  g.restore()
 }
}
function dipper(g,r,u,a,p){
 const lx=[-3.66,-2.88,-1.79,-.84,.8,2.15,1.26],ly=[.25,-.19,-.23,.03,-.34,.33,.74]
 for(let i=0;i<7;i++){
  const x=lx[i]*r,y=ly[i]*r,d=ramp(.025*i,.025*i+.09,u)
  if(i>0){
   g.beginPath();g.moveTo(lx[i-1]*r,ly[i-1]*r);g.lineTo(x,y)
   if(i===6)g.lineTo(lx[3]*r,ly[3]*r)
   line(g,p[2],a*d,.011)
  }
  glow(g,x,y,.43*r,p[0],.85*d*a)
  nib(g,x,y-.23*r,0,.5*r,.04,milk,d*a);nib(g,x-.13*r,y,.34*r,0,.024,milk,d*a)
  ring(g,x,y,.063*r,p[0],d*a,.017)
 }
}
function lightning(g,W,H,x,y,u,a){
 const d=ease((u-.13)/.1)
 for(let l=0;l<5;l++){
  const start=(l*.206+.068)*W,aim=x+(start-x)*.7
  for(let n=0;n<2;n++){
   g.beginPath();g.moveTo(start,-H*.1)
   for(let j=1;j<=16;j++){
    const v=j*.0625*d
    g.lineTo(start+(aim-start)*v+H*(rnd(l*41+j)-.5)*.114*sin(PI*v),-.1*H+(y+.15*H)*v)
   }
   line(g,n?milk:'#643e27',a*(n?1:.61),H*(n?.003:.009))
  }
 }
}
// Motifs are keyed to the original sword catalogue. Unit radius is the
// diameter of a head at combat scale; the rest of the halo scales from it.
function icon(g,s,u,a,p,f,burst){
 const [hue,lite,deep]=p
 if(s===4){dipper(g,f?1.16:.72,u,a,p);return}
 if(s===6){
  for(let j of [-1,1]){
   g.save();g.scale(j,1);g.translate(.55+.86*burst,0)
   g.beginPath();g.arc(0,0,.98,-1.56,1.56)
   g.bezierCurveTo(.68,.39,.59,-.74,0,-.98);fill(g,hue,a);line(g,milk,a,.026)
   g.restore()
  }
  return
 }
 if(s===10){
  for(let i=0;i<14;i++){
   const r=.67+rnd(i+27)*.44,t=rnd(i+8)*1.78-.45
   ring(g,0,0,r,ink,a*(i<4?.46:.78),.009+(i<4?.11:.032)*rnd(i+61),t,t+5.46*ease(u/.32))
  }
  return
 }
 if(s===7){
  dot(g,0,0,.99,hue,a);dot(g,-.13,.17,.86,ink,a)
  nib(g,-5,.72,10,-1.4,.056,lite,.96*a)
  return
 }
 if(s===0||s===2){
  g.globalAlpha=clamp(a);g.drawImage(plates[s].sun,-1,-1,2,2);ring(g,0,0,.87,milk,.72*a,.012)
  if(s===0&&f)palace(g,1,a,deep)
  for(let i=0;i<4;i++)nib(g,-1.67+i*.13,.3+i*.154,2.23+rnd(i+9),-.017,.01+.063*rnd(i+12),milk,.72*a)
 }
 const count=[12,9,13,8,7,15,2,1,6,5,0][s]
 g.rotate(u*(s===5?3.42:.54))
 for(let i=0;i<count;i++){
  g.rotate(tau/count)
  if(s===0){
   g.beginPath();g.moveTo(1.04,-.07);g.lineTo(1.04,.07);g.lineTo(1.21,.07)
   g.lineTo(1.21,-.043);g.lineTo(1.12,-.043);g.lineTo(1.12,.006);line(g,deep,a*.83,.018)
   if(i%3===0)nib(g,1.24,0,.56,0,.054,hue,a)
  }else if(s===8){
   nib(g,0,0,1.45,0,.087,hue,a)
   for(let k=0;k<3;k++){
    nib(g,.43+.25*k,0,.28,.28,.052,hue,a)
    nib(g,.43+.25*k,0,.28,-.28,.052,hue,a)
   }
  }else if(s===1||s===9||s===2){
   const r=s===9?1.6:s===2?1.41:1.18
   g.beginPath();g.moveTo(.44,0);g.quadraticCurveTo(1.05,.64,r,-.88)
   g.quadraticCurveTo(1,.36,.44,0);fill(g,hue,.82*a)
   line(g,deep,a*.69,.011)
  }else{
   nib(g,.31,0,.93,s===5?-.4:0,.093,hue,a)
   nib(g,.57,0,.52,s===5?-.27:0,.029,deep,a)
  }
 }
}
function ceiling(g,o,p,f,a,burst){
 const {W,H,x,y,S,sword:s,u}=o
 const [hue,lite,deep]=p
 const cx=f?.53*x+.235*W:x,cy=f?max(H*.18,min(.36*H,y-2.26*S)):y-1.36*S
 const r=(f?H*.133:S*1.08)*(.55+.45*ease(u/.19)+.22*burst)
 g.globalAlpha=a*(f?.89:.48);g.drawImage(plates[s].sky,0,0,W,H)
 glow(g,cx,cy,r*3.1,lite,.91*a)
 g.save();g.translate(cx,cy);g.scale(r,r)
 for(let j=0;j<(f?30:13);j++){
  const t=tau*rnd(31+j)+.15*u,len=.74+3.41*rnd(j+77)
  nib(g,cos(t)*.39,sin(t)*.39,cos(t)*len,sin(t)*len,.12*rnd(5*j),milk,.61*a)
 }
 ring(g,0,0,1.01,hue,a*.76,.017)
 ring(g,0,0,1.31,deep,a*.54,.008,-2.57+u*.78,2.16+u*.78)
 ring(g,0,0,1.34,hue,a*.73,.012)
 icon(g,s,u,a,p,f,burst)
 g.restore()
 if(f){
  const rise=ease(u/.33)
  if(hills){
   g.globalAlpha=.88*a
   const w=W*(1.045+.112*burst),h=H*.58
   g.drawImage(hills,(W-w)*.5,H*(.042+.23*(1-rise)),w,h)
  }
  if(s===3)lightning(g,W,H,x,y,u,a*(1-ramp(.35,.65,u)))
  // A second, thinner field of beads and shafts opens across the horizon.
  for(let i=0;i<30;i++){
   const k=i*9+s,j=i%2?-1:1
   let X=cx+j*(W*.092+W*.52*rnd(k+8))*(.95+.19*burst)
   let top=H*(.23*rnd(k+41)-.12),h=H*(.17+.45*rnd(k+17))*rise
   if(s===0||s===3||s===4||s===8){
    nib(g,X,top,0,h,H*(.001+.009*rnd(k)),lite,.89*a)
    nib(g,X,top,0,h,H*.00081,deep,.64*a)
    nib(g,X,top+h-H*.011,0,.024*H,H*.004,hue,.81*a)
   }else{
    const d=(.12+u+rnd(k+9))%1
    const py=H*(s===2||s===5||s===7?.65-.53*d:.15+.49*d)
    nib(g,X,py,H*.062,H*(s===1?.092:-.054),.006*H,hue,a*sin(PI*d))
   }
  }
 }
 const beamA=a*(1-ramp(f?.23:.34,f?.54:.78,u))
 if(beamA>.005){
  const width=S*(.42+(f?.36:1.42)*ease(u/.32))
  const drop=ease(u/(f?.21:.29))*(y+.12*S)
  g.globalAlpha=beamA;g.drawImage(plates[s].beam,x-width,0,2*width,drop)
  for(let i=0;i<16;i++){
   const h=drop*(.68+.32*rnd(75+i)),X=x+(rnd(i+212)-.5)*width*1.94
   nib(g,X,drop,0,-h,.009*S,i%2?milk:hue,beamA*.71)
  }
 }
}
function crest(g,o,p,f,a,burst){
 const {W,H,x,y,S,u,sword:s}=o
 const [hue,lite,deep]=p
 const scale=f?H:S*2,center=y-.87*S
 const hit=f?(s===0?.417:s===8?.389:.22):.272
 const part=ramp(hit,hit+.41,u)
 if(f){
  // Off-screen brush tips rush toward the impact and peel off afterwards.
  for(let i=0;i<43;i++){
   const k=71*i,t=rnd(k)*tau,cs=cos(t),sn=sin(t)
   const side=.54/max(.01,abs(cs),abs(sn))
   const ds=side*(1.04+.42*part)
   const gain=(.017+.29*rnd(k+28))*(1.4-.74*burst)
   nib(g,W*.5+W*ds*cs,H*.49+H*ds*sn,-cs*gain*W,-sn*gain*H,
    (.00062+.012*rnd(k+41)**3)*H,i%3?hue:ink,.49*a)
  }
 }
 for(let i=0;i<(f?48:28);i++){
  const k=i*41,r=rnd(k+6),l=rnd(k+23),spin=(u*5+8*l)
  const t=tau*rnd(k+41)+u*(f?.32:.96)
  let d=(f?.34:.66)+rnd(k+48)*.64
  let xx=x+cos(t)*d*scale*(.63+.64*burst)
  let yy=center+sin(t)*.48*d*scale+.22*scale*part*(part-.59)
  if(!f){xx=x+sin(t)*1.72*S;yy=y+.23*S-(.3+u*(1+l))*3*S*r}
  const h=H*(.004+.012*r)*(1-.51*part)
  nib(g,xx,yy,h*cos(spin),h*sin(spin),h*(.17+.36*abs(cos(spin))),i%4===0?deep:i%4===1?lite:hue,a*(.51+.37*l))
 }
 const punch=phaseBurst(u,hit)
 if(punch>.005){
  g.save();g.translate(x,y);g.scale(1,.39)
  const radius=(f?W*.87:3.92*S)*ease((u-hit)/.31)
  if(radius>0){
   ring(g,0,0,radius,lite,punch,.026*S)
   ring(g,0,0,radius*.978,hue,punch,.01*S)
   ring(g,0,0,radius*1.14,deep,punch*.52,.009*S)
  }
  g.restore()
 }
}
const phaseBurst=(u,h)=>ramp(h,h+.058,u)*(1-ramp(h+.058,h+.34,u))
export function sky(g,o){
 const {u,sword=0}=o
 if(!(u>0&&u<1))return
 const f=o.type==='ultimate',a=ramp(0,.136,u)*(1-ramp(f?.57:.51,1,u))
 const burst=ease((u-(f?(sword===0?.417:.22):.27))/.46)
 const p=colours[sword]||colours[10]
 g.save()
 try{
  if(o.layer==='back')ceiling(g,o,p,f,a,burst)
  else crest(g,o,p,f,a,burst)
 }finally{g.restore()}
}
