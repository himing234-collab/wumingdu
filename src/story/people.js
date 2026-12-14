import {Object3D} from 'three'
// Garment profiles in bind space. The ribbons and the skirts share the
// traveller's draw call, with the same wash on either side of the fold.
const {PI,sin,cos,min,max}=Math
const tones=[0,0x303239,0x191b20,0xf5f2e8,0xe2dfd5,0x858580,0x1b1e24,0xaaa9a4,0xf6f3eb,0x202125,0x8b8983]
const rings=5,spacing=.242,span=.37
export function makeRobe(id,{rig,body,feet,lower,nodes,geo,names}){
 if(id!==1&&id!==3)return
 // The five cross-sections are a single surface. Use the spare slots in
 // this rig's bone palette to drape it between the actual knee positions.
 const base=names.indexOf('rig'),{position,inkJoint}=geo.attributes
 const fabric=[]
 if(base<0)return
 if(names.length+rings-1>21)throw Error('Long robe exceeds rig budget')
 for(let k=0;k<rings;k++){
  const key='robe'+k,section=new Object3D()
  section.matrixAutoUpdate=false
  nodes[key]=section;rig.add(section)
  if(k===0)names[base]=key
  else names.push(key)
  fabric.push(section)
 }
 const next=names.length-rings
 for(let i=0;i<position.count;i++)if(inkJoint.getX(i)===base){
  const y=position.getY(i),row=Math.round(y/spacing)-1
  position.setXYZ(i,position.getX(i)/span,y-spacing*(1+row),position.getZ(i)/span)
  if(row>0)inkJoint.setX(i,next+row)
 }
 const scholar=id===1
 return ()=>{
  const hip=body.position,k0=lower[0].position,k1=lower[1].position
  const a=feet[0].position,b=feet[1].position
  const lift=(a.y+b.y)*.5,fall=max(.07,min(1,hip.y/.74))
  // A sleeve of fabric lags the front ankle slightly. The near side rises
  // with a lifted knee. The upper edge remains inside the wrap at the waist.
  for(let i=0;i<rings;i++){
   const q=i*.25
   const below=i<2
   const l=below?a:k0,r=below?b:k1
   const j=below?k0:hip,k=below?k1:hip,f=below?q*2:(q-.5)*2
   const mid=(1-f)*.5
   const run=(1-q)**1.7
   const rx=(r.x-l.x)*(1-f)+(k.x-j.x)*f
   const spread=(r.z-l.z)*(1-f)+(k.z-j.z)*f
   const x=(l.x+r.x)*mid+(j.x+k.x)*.5*f-run*(scholar?.084:.121)-.009
   const y=hip.y*q+(1-q)*(.152+lift*.81)+.023
   const z=(l.z+r.z)*mid+(j.z+k.z)*.5*f
   const mx=.188+run*(scholar?.234:.277)+.111*sin(PI*q)+min(.215,.203*Math.abs(rx))
   const mz=.204+min(.23,.456*Math.abs(spread))+.048*sin(PI*q)
   const shear=rx*(.42-.062*q)
   const rise=.32*(r.y-l.y)*(1-f)+.33*(k.y-j.y)*f
   fabric[i].matrix.set(mx,0,shear,x,  .061*run,fall,rise,y,  0,0,mz,z, 0,0,0,1)
   fabric[i].matrixWorldNeedsUpdate=true
  }
 }
}

export function clothes(id,{loft,curve,box,cone,seam,shade,wind}){
 if(!id)return
 const h='head',b='body'
 const pigment=t=>{shade(t);return tones[t]}
 const shape=(joint,t,rows,n=18,edge=.24,bend=null,along='y')=>loft(joint,pigment(t),rows,n,edge,bend,along)
 const bead=(joint,t,x,y,z,w,l=w,d=w,a=0,o=.012)=>curve(joint,pigment(t),x,y,z,w,l,d,a,o)
 const line=(joint,t,points,r=.012)=>seam(joint,pigment(t),points,r,5)
 const both=draw=>{draw(-1);draw(1)}
 function flag(joint,t,L,width,path){
  wind(2)
  const rows=[]
  for(let i=14;i>=0;i--){
   const u=i/14,[x,y,z]=path(u),arc=sin(PI*u)
   const w=width*(.55+.61*arc)*(1-u**3.4)
   rows.push([x-L*u,.001+w,.001+w*(.3+.36*arc),y,z+width*.24*sin(5*u+L*12)*arc])
  }
  shape(joint,t,rows,7,0,(p,a,u)=>{p.y+=.037*cos(a*3+u*8)*sin(PI*u)},'x')
  wind(0)
 }
 function sash(t,width,r=.278,rz=.348){
  const y=.122
  shape(b,t,[[y-width*.54,r*.961,rz*.99],[y-width*.3,r,rz],[y,r*1.01,rz],
   [y+width*.48,r*.986,rz*.97],[y+width*.52,r*.947,rz*.93]],23,.08,
   (p,a,u)=>{p.y+=.04*sin(a+.49)+.017*cos(a*3+.35*u)+.006*cos(6*a+u)})
 }
 function chest(t,s=1){
  shape(b,t,[[.037,.226,.271],[.144,.208,.241],[.214,.21,.239],[.302,.231,.267],[.407,.258,.304],
   [.506,.268,.362],[.586,.241,.356],[.629,.21,.29],[.663,.161,.229],[.723,.108,.124],[.763,.097,.103]],
   22,.2,(p,a,u)=>{p.x*=s+.026*sin(a*5+u);p.z*=s+.017*sin(a*7+u)})
 }
 // One overlapping collar with a tapered brush ending. Vary the width of
 // the two edges so they never form an X at the centre of the chest.
 function collar(t,s=1){
  const pts=[[-.17,.628,.129],[-.085,.679,.153],[.054,.66,.184],[.16,.616,.174],[.221,.571,.14],[.259,.512,.099],[.277,.467,.052],[.271,.411,-.001],[.242,.352,-.092],[.198,.294,-.162]]
  both(side=>{
   const path=pts.slice(0,side===1?pts.length:8).map(([x,y,z],i)=>[x*s,y+(side===1?.009:0),z*side])
   line(b,t,path,side===1?.033:.024)
  })
 }
 function sleeve(t,edge,wide){
  for(let i=0;i<2;i++){
   const trim=(p,a,u)=>{p.x+=.013*sin(a*5+u*3);p.z+=.008*cos(4*a-u*5)}
   const fall=wide?.157:.062,r=wide?.259:.202
   shape('a'+i,t,[[-.153,.005,.005],[-.122,.131,.121,.018],[-.066,.168,.162,.021],
    [.045,.181,.167],[.146,.166,.154,-.016],[.267,.171,.159,-.033],[.363,.161,.157,-.037],
    [.423,.137,.129,-.037],[.448,.047,.051]],16,.33,trim,'x')
   shape('j'+i,t,[[-.123,.01,.012],[-.048,.154,.14,-.033],[.047,.177,.159,-.053],
    [.124,.21,.177,-.082],[.174,r,.182,-fall],[.209,r+.012,.181,-fall-.012],
    [.222,r,.167,-fall-.014],[.21,.088,.087,-.031]],16,.23,trim,'x')
   if(edge)shape('j'+i,edge,[[.175,r+.012,.184,-fall-.004],[.208,r+.014,.185,-fall-.013]],
     16,0,trim,'x')
  }
 }
 function robe(t){
  const scholar=id===1
  // Evenly spaced ring heights give each vertex its band. Small variations
  // in height below half a band are kept as an irregular hem after binding.
  const rows=Array.from({length:rings},(_,k)=>[k,1,1])
  const drape=(p,a,u)=>{
   const ripple=.032*sin(a*6+u*2)+.017*cos(a*9-u*4)
   p.x*=1+ripple;p.z*=1+.87*ripple
   p.x*=span;p.z*=span;p.y=spacing*(1+p.y)
   p.y+=(.028*sin(3*a+.8)+.017*sin(7*a+u)-.023*cos(2*a))*(1-u)**2
  }
  shape('rig',t,rows,32,.22,drape)
  shape(b,t,[[-.081,.164,.174],[-.036,.218,.248],[.055,.238,.293],[.116,.234,.27],[.143,.218,.261]],18,.09)
  const swipe=(t,width,offset,start,end)=>{
   const ribbon=rows.slice(start,end+1)
   shape('rig',t,ribbon,8,0,(p,a,u)=>{
    const angle=offset+u*1.67+width*cos(a)*(.12+sin(u*PI))
    const r=1.043+.012*sin(a)
    p.x=cos(angle)*r;p.z=sin(angle)*r
    drape(p,angle,p.y*.25)
   })
  }
  both(s=>{
   const offset=s>0?-.25:PI-.21
   swipe(scholar?9:3,scholar?.235:.18,offset,0,4)
   swipe(scholar?10:9,.049,offset+.28,0,4)
  })
  if(!scholar){
   flag(b,9,.87,.228,u=>[-.112-.097*u,.11-.84*u+.064*sin(4*u),-.213-.155*u-.077*sin(4*u)])
   flag(b,9,.98,.066,u=>[-.132,.098-.782*u+.034*sin(6*u),-.284-.163*u])
  }
 }
 function pin(x,y,z){
  line(h,2,[[x-.46,y-.046,z-.091],[x,y,z],[x+.21,y+.089,z+.287]],.018)
 }
 switch(id){
 case 1: // 杜雁回
  chest(3);robe(3);sleeve(3,9,true);collar(2);sash(9,.083)
  bead(h,2,-.056,.34,0,.087,.119,.084)
  bead(h,2,-.089,.451,0,.128,.089,.111,-.14);pin(-.068,.391,0)
  flag(h,9,.271,.045,u=>[-.133,.362-.557*u+.049*sin(4*u),-.063])
  box(b,pigment(2),-.326,.392,0,.168,.678,.346,.089,0,0,.008)
  box(b,pigment(5),-.405,.399,-.052,.028,.566,.2,.089)
  break
 case 2: { // 傅小满
  both(s=>{
   bead(h,2,-.087,.296,s*.177,.095,.087,.087)
   bead(h,2,-.12,.357,s*.23,.133,.127,.138,s*.21)
   flag(h,9,s>0?.532:.459,.047,u=>[-.117,.293-.342*u+.057*sin(6*u),s*(.207+.143*u)])
  })
  sash(4,.055,.251,.31)
  flag(b,9,.57,.071,u=>[-.159,.13-.23*u+.061*sin(4*u),-.139-.106*u])
  const d=(t,z,r,height)=>cone(b,pigment(t),.219+.439*(z-.414),-.075+(z-.414)*.42,z,r,r,height,24,-.72,.992,.008)
  d(2,.431,.245,.194);d(3,.538,.225,.029)
  break
 }
 case 3: // 陶青禾
  chest(5);robe(5);sleeve(5,4,true);collar(3);sash(2,.114)
  bead(h,2,-.232,.139,0,.14,.141,.151)
  bead(h,2,-.196,-.011,0,.091,.086,.101);pin(-.23,.101,0)
  line(h,2,[[.09,.299,.033],[.187,.26,.129],[.239,.166,.118],[.24,.058,.127],[.178,-.038,.131]],.022)
  flag(h,9,.121,.023,u=>[-.238,.113-.419*u,.124+.045*u])
  break
 case 4: // 桑砚
  chest(1,1.128);sleeve(1,0,false);collar(3,1.13)
  both(s=>{
   bead(h,2,-.144,.148,s*.09,.126,.125,.111)
   flag(h,9,.29,.074,u=>[-.061,.191-.18*u+.064*sin(u*3.4),s*(.116+.11*u)])
   flag(b,9,.47,.093,u=>[-.128,.103-.386*u+.063*sin(4*u),s*(.179+.177*u)])
  })
  bead(h,2,-.161,.347,0,.166,.119,.101,.336)
  flag(h,9,.357,.073,u=>[-.094,.35+.116*sin(3.17*u)-.089*u,.012])
  shape(h,2,[[-.225,.027,.043,.14],[-.164,.097,.12,.111],[-.083,.148,.159,.068],
   [.06,.157,.162,.052]],17,.16,(p,a,u)=>{p.y+=.051*sin(a*4)*(1-u)})
  sash(3,.122,.281,.346)
  flag(b,4,.352,.047,u=>[.115,.141-.618*u+.06*sin(3*u),.281+.216*u])
  shape(b,10,[[.01,.001,.001,-.34],[.023,.098,.18,-.345],[.106,.115,.195,-.365],
   [.728,.119,.203,-.419],[.923,.114,.193,-.441],[.971,.081,.176,-.448],[.976,.001,.001,-.45]],
   16,.2,(p,a,u)=>{
    const x=-.34-.11*max(p.y,0),f=t=>Math.sign(t)*Math.pow(Math.abs(t),.39)
    p.x=x+.11*f((p.x-x)/.11);p.z=.198*f(p.z/.198)
    p.y+=.022*sin(a*3)*u*u+.008*sin(a*5+u*14)
   })
  break
 case 5: { // 祝凭风
  collar(3,.844);sash(3,.071,.25,.31)
  bead(h,2,-.108,.353,0,.083,.106,.081)
  flag(h,9,.294,.059,u=>[-.084,.328+.112*sin(3.7*u)-.068*u,0])
  both(s=>{
   flag(h,9,s>0?1.229:.974,.068,u=>[-.114,.213+.046*s+.075*u+.13*sin(5.82*u+.43*s)*u+.079*s*u,.074*s+.148*s*u])
   flag(b,9,s>0?.652:.809,.103,u=>[-.153,.096-.327*u+.101*sin(4*u),s*(.117+.201*u)])
  })
  const roll=(t,d,r,l)=>cone(b,pigment(t),-.348-.179*d,.377+.916*d,.358*d,r,r,l,16,.19,.369,.009)
  roll(5,0,.107,.702)
  both(s=>roll(2,s*.339,.098,.031))
  break
 }
 }
 shade(0);wind(0)
}
