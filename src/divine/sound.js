// Original audio for 无名渡. All timing lives on the Web Audio clock. The
// same instrument is used for play and sample-accurate OfflineAudioContext renders.
const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
// Centre of resonance, air colour, ring length, stroke weight.
const timbre=[
 [196,1,.96,1.14], [349,1.24,.61,.85], [247,.87,.28,1.04],
 [147,.67,.72,1.26], [392,1.34,.74,.9], [220,.93,.48,1.07],
 [294,1.12,.65,.9], [440,1.47,.17,.73], [370,1.29,.56,.9],
 [330,1.11,.34,.79], [164,.81,.19,.97]
]
const lift=[1,9/8,4/3,3/2,1,9/8,4/3,1,1]
export function createSound(ctx){
 const sr=ctx.sampleRate
 let seed=197617,master=.85,muted=false,charging=null,serial=0
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function gain(volume=1){
  const g=ctx.createGain()
  g.gain.value=volume
  return g
 }
 const bus=gain(),out=gain(master)
 // A memoryless soft knee retains the initial transient without lookahead.
 const limit=ctx.createWaveShaper(),curve=new Float32Array(4097)
 for(let i=0;i<curve.length;i++)curve[i]=.975*Math.tanh(1.83*(i/2048-1))
 limit.curve=curve
 bus.connect(limit).connect(out).connect(ctx.destination)
 // Sparse early reflections in a bamboo courtyard. No feedback loop.
 const room=ctx.createBiquadFilter()
 room.type='highpass';room.frequency.value=280
 const air=ctx.createBiquadFilter()
 air.type='lowpass';air.frequency.value=4250
 bus.connect(room).connect(air)
 function panTo(input,pan,dest){
  if(!pan||!ctx.createStereoPanner){input.connect(dest);return}
  const pos=ctx.createStereoPanner()
  pos.pan.value=pan
  input.connect(pos).connect(dest)
 }
 for(const [sec,amount,pan] of [[.041,.112,-.6],[.073,.092,.76],[.117,.057,.12],[.181,.031,-.3]]){
  const delay=ctx.createDelay(.21),g=gain(amount)
  delay.delayTime.value=sec
  air.connect(delay).connect(g)
  panTo(g,pan,limit)
 }
 const white=ctx.createBuffer(1,Math.ceil(sr*1.8),sr),data=white.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=2*rand()-1
 function level(){
  const t=ctx.currentTime
  out.gain.cancelScheduledValues(t)
  out.gain.setTargetAtTime(muted?0:master,t,.007)
 }
 function setVolume(value){
  if(!Number.isFinite(value))return
  master=clamp(value);level()
 }
 function mute(value){muted=!!value;if(muted)stopCharge();level()}
 function stopCharge(){
  if(!charging)return
  const t=ctx.currentTime
  charging.bus.gain.setTargetAtTime(0,t,.006)
  for(const x of charging.sources)x.stop(t+.04)
  charging=null
 }
 let lastContact=-10,lastSwing=-10
 function play(type,p=1,sword=10,school=1,move=0){
  if(type==='release'||type==='hurt'||type==='dodge'||type==='charge')stopCharge()
  if(muted||ctx.state==='closed')return
  const t=ctx.currentTime
  // Simultaneous targets share a single impact, even at a slow display rate.
  if(type==='hit'){
   if(t-lastContact<.027)return
   lastContact=t
  }else if(type==='swing'){
   if(t-lastSwing<.025)return
   lastSwing=t
  }
  const [base,colour,ring,weight]=timbre[sword]||timbre[10]
  const gold=sword===0,ink=sword===10,fin=move===4,ult=move===8
  const force=clamp(p,0,1.5),heavy=fin||ult
  const hand=move===5?++serial:move
  const sway=hand%2===0?-1:1
  const pitch=(lift[move]||1)*base*(.989+.022*rand())
  const event=gain()
  panTo(event,(type==='hit'?.07:.17)*sway,bus)
  function env(src,at,vol,len,attack,body=0){
   const a=gain(0),g=a.gain
   g.setValueAtTime(0,at)
   g.linearRampToValueAtTime(vol,at+attack)
   if(body)g.linearRampToValueAtTime(vol*.69,at+attack+body)
   g.exponentialRampToValueAtTime(.00004,at+len)
   g.linearRampToValueAtTime(0,at+len+.004)
   src.connect(a).connect(event)
  }
  // Frequency fall and amplitude decay are independent. The low drum
  // settles early, leaving its tail centred near a stable pitch.
  function tone(delay,hz,end,vol,len,attack=.002,slide=.06,body=0){
   const at=t+delay,src=ctx.createOscillator()
   src.frequency.setValueAtTime(hz,at)
   src.frequency.exponentialRampToValueAtTime(end,at+Math.min(len,slide))
   env(src,at,vol,len,attack,body)
   src.start(at);src.stop(at+len+.005)
  }
  function brush(delay,hz,end,vol,len,attack=.004,q=.83,body=0){
   const at=t+delay,src=ctx.createBufferSource(),bp=ctx.createBiquadFilter()
   src.buffer=white;src.loop=true
   bp.type='bandpass';bp.Q.value=q
   bp.frequency.setValueAtTime(hz,at)
   bp.frequency.exponentialRampToValueAtTime(end,at+len*.75)
   src.connect(bp)
   env(bp,at,vol,len,attack,body)
   src.start(at,rand());src.stop(at+len+.005)
  }
  function bronze(delay,root,amp,life,large=false){
   // Inharmonic upper modes and a doublet on the slowest partial.
   const modes=large?[1,1.009,1.495,2.035,2.73,4.16,5.35,7.08]:[1,2.04,3.08,4.71]
   const levels=large?[.78,.32,.49,.5,.43,.23,.17,.13]:[.64,.42,.36,.17]
   for(let i=0;i<modes.length;i++){
    let hz=root*modes[i]
    tone(delay+i*.00043,hz*1.015,hz,amp*levels[i],life/(1+i*.19),.002+i*.00045,.027,.009)
   }
  }
  function stamp(size){
   tone(.003,177/weight,54/weight,.285*size,.24+.125*size,.002,.061)
   tone(.007,304,103,.136*size,.154,.002,.047)
   brush(.001,1030,162,.65*size,.153,.002,.64,.009)
  }
  function paper(size){
   // The uneven starts mimic individual bristles parting on rough paper.
   for(let i=0;i<5;i++){
    let dt=.004+i*(.007+.004*rand())
    brush(dt,1650+3250*rand(),410+480*rand(),(.19-.018*i)*size,.039+.035*rand(),.001,.74)
   }
  }
  if(type==='ascend'||type==='ultimate'){
   const fall=type==='ultimate'
   const root=base*.5
   // Build a rising chord without burying the direct attack transient.
   brush(0,fall?120:186,fall?1580:2680,fall?.26:.24,fall?.38:.55,fall?.21:.245,.74)
   for(let i=0;i<3;i++){
    const end=root*[1,1.5,2][i]
    tone(i*.053,end*.56,end,fall?.041:.058,fall?.61:.95,.082,.224)
   }
   if(!fall){
    bronze(.238,base,.11,1.17,gold)
    brush(.24,2200,317,.26,.84,.04,.94)
   }else{
    tone(.012,82,38,.112,.49,.062,.46)
    bronze(.047,base*.5,.064,.72,gold)
   }
   return
  }
  if(type==='charge'){
   const sources=[]
   charging={bus:event,sources}
   for(const [a,b,v] of [[.42,.75,.063],[.76,1.5,.029],[1.097,2.01,.017]]){
    const osc=ctx.createOscillator(),g=gain(0)
    osc.frequency.setValueAtTime(base*a,t)
    osc.frequency.exponentialRampToValueAtTime(base*b,t+1.02)
    g.gain.setValueAtTime(0,t)
    g.gain.linearRampToValueAtTime(v,t+1)
    g.gain.setTargetAtTime(v*.54,t+1.04,.08)
    osc.connect(g).connect(event);osc.start(t);sources.push(osc)
   }
   brush(0,205,2450,.18,1.29,.99,1.28)
   bronze(1.024,base*2,.075,.59,gold)
   return
  }
  if(type==='dodge'){
   brush(0,1440,157,.56,.35,.036,.75,.011)
   brush(.023,420,2850,.165,.255,.045)
   brush(.166,520,198,.28,.23,.012)
   return
  }
  if(type==='guard'||type==='block'){
   const parry=type==='block'
   brush(0,4600,740,parry?.48:.23,parry?.16:.116,.0015)
   bronze(.002,parry?756:521,parry?.151:.062,parry?1.03:.31)
   if(parry){
    stamp(.88)
    bronze(.021,1129,.066,.58)
    brush(.006,860,4090,.186,.286,.019)
   }
   return
  }
  if(type==='hurt'){
   stamp(.96)
   brush(.002,2670,309,.37,.174,.001)
   tone(.024,101,39,.214,.391,.003,.15)
   return
  }
  if(type==='swing'||type==='release'){
   const wave=type==='release',armor=move===7
   const size=.58+.43*force+(heavy?.17:0)
   const speed=colour*(.91+.15*rand())
   const time=(wave||armor?.38:heavy?.29:move===5?.164:.215)*weight
   const crest=heavy?.069:move===5?.032:.046
   brush(0,280*speed,2320*speed,.47*size,time,crest,.81,.006)
   brush(.012,1090*speed,144,.66*size,time*.88,crest*.79,.72)
   if(ink)paper(.74*size)
   if(gold||armor)bronze(.012,pitch*2,.034*size,.37,armor)
   if(wave||armor||heavy||school===0){
    brush(.032,2060,216,.32*size,time+.23,.055,1.3,.02)
    tone(.014,316/weight,72,.071*size,time+.06,.038,.146)
   }
   if(school===2)brush(.102,1720,315,.23,time,.024,1.15)
   if(ult||armor)bronze(.012,base,.08,.91,gold)
   return
  }
  if(type!=='hit')return
  // Snap -> body -> individual material -> distant tail.
  const size=(.52+.47*force)*(school===1?1.08:.93)
  brush(0,3200*colour,430,.43*size,.128,.001,.64,.005)
  stamp(size)
  if(ink){
   paper(size)
   brush(.023,610,180,.61*size,.432,.007,1.04,.016)
   tone(.023,684,257,.082*size,.104,.001,.041)
   if(heavy)tone(.087,267,480,.041,.12,.003,.048)
  }else{
   bronze(.004,pitch,(gold?.124:.088)*size,ring*(heavy?1.53:.9),gold)
   if(gold){
    brush(.015,4930,864,.154*size,.251,.004,1.9)
    if(heavy)bronze(.043,98,.097,ult?2.04:1.29,true)
   }else if(sword===2||sword===5){
    brush(.031,590,122,.52*size,.38,.015,.52)
    brush(.057,2330,376,.23*size,.12,.004)
   }else if(sword===1||sword===8||sword===4){
    for(let i=0;i<3;i++)tone(.018+i*.031,pitch*(3+i),pitch*(3+i)*.98,.036*size,.22,.002)
   }else if(sword===3)stamp(.45)
   else brush(.018,2180,218,.28*size,.278,.01)
  }
  if(heavy){
   tone(.041,88,42,.198*size,.53,.012,.119)
   brush(.049,994,160,.42*size,.54,.017,.65)
  }
  if(school===2)brush(.119,2260,370,.198*size,.168,.005)
 }
 return {play,stopCharge,mute,setVolume}
}
