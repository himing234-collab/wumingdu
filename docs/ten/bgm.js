(()=>{
// Adapted from the public-domain melody MOO-LEE-WHA, John Barrow, Travels in China (1804), p.316.
// https://www.gutenberg.org/cache/epub/28729/pg28729-images.html#Page_316
// Transposed, breathing spaces at cadences. Durations in eighth notes.
function score(app,touch){
 const song='b2 b d e g g e | d2 d e d2 -2 | b2 b d e g g e | d2 d e d2 -2 | d2 d2 d2 b d | e2 e2 d4 | b2 a b d2 b a | G2 G a G4 | b a G b a3 b | d2 e g d4 | a2 b d a b G D | D4 E2 G2 | a3 b G a G D | D6 -4'
 const pitches={D:50,E:52,G:55,a:57,b:59,d:62,e:64,g:67}
 const button=document.createElement('button')
 button.id='musicBtn';button.title='《茉莉花》 · 1804 年刊谱改编'
 document.body.appendChild(button)
 let on=true,ctx,node,gain,offset=0,origin=0,volume=-1
 try{on=localStorage.getItem('wmd.ten.bamboo.music')!=='off'}catch{}
 function label(){button.textContent=on?'乐 · 开':'乐 · 关';button.setAttribute('aria-pressed',on)}
 label()
 function start(){
  if(!on)return
  app.audio.unlock()
  if(ctx||!app.audio.ctx)return
  ctx=app.audio.ctx;gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination)
  const delay=ctx.createDelay(.8),echo=ctx.createGain(),filter=ctx.createBiquadFilter()
  delay.delayTime.value=.342;echo.gain.value=.24;filter.frequency.value=2100
  gain.connect(delay).connect(filter).connect(echo).connect(ctx.destination);echo.connect(delay)
  origin=ctx.currentTime+.05
  node=setInterval(schedule,120);schedule()
 }
 const notes=song.split(' ').filter(n=>n!=='|')
 function note(t,hz,len,flute,amp,pan){
  const wave=ctx.createPeriodicWave(new Float32Array(9),new Float32Array(flute?[0,1,.122,.059,.015,.007,0,0,0]:[0,1,.44,.21,.31,.14,.077,.044,.021]))
  const osc=ctx.createOscillator(),env=ctx.createGain(),f=ctx.createBiquadFilter()
  osc.setPeriodicWave(wave);osc.frequency.setValueAtTime(hz*(flute?.978:1.004),t);osc.frequency.exponentialRampToValueAtTime(hz,t+.074)
  f.frequency.setValueAtTime(flute?1550:2880,t);f.frequency.exponentialRampToValueAtTime(flute?1310:630,t+.49)
  osc.connect(f).connect(env)
  if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;env.connect(p).connect(gain)}else env.connect(gain)
  env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(amp,t+(flute?.115:.008))
  if(flute){
    env.gain.linearRampToValueAtTime(amp*.79,t+len*.79)
    const vib=ctx.createOscillator(),depth=ctx.createGain();vib.frequency.value=4.7;depth.gain.value=hz*.0035
    vib.connect(depth).connect(osc.frequency);vib.start(t);vib.stop(t+len+.31)
  }else env.gain.exponentialRampToValueAtTime(.18*amp,t+.56)
  env.gain.exponentialRampToValueAtTime(.00001,t+len+(flute?.32:1.79))
  osc.start(t);osc.stop(t+len+1.87)
 }
 function schedule(){
  if(!ctx||ctx.state!=='running')return
  const now=ctx.currentTime,s=app.sim
  const silent=!on||document.hidden||app.muted||(!app.rack&&app.paused)
  let vol=(silent?0:s.engaged&&!app.rack?.049:.078)*app.musicVolume
  if(vol!==volume){gain.gain.setTargetAtTime(vol,now,silent?.026:.24);volume=vol}
  if(silent||origin<now-.45){origin=now+.13;return}
  while(origin<now+.25){
   const i=offset%notes.length,part=Math.floor(offset/notes.length)%2,n=notes[i],m=pitches[n[0]],len=(+(n[1]||1))*(s.engaged&&!app.rack?.329:.406)
   if(m){
    const hz=440*2**((m-69-5)/12)
    note(origin,hz,len,false,part?.61:1,-.17)
    if(part||i>=notes.length-18)note(origin+.03,hz*2,len,true,.48,.21)
    if(i%8===0&&n.length>1)note(origin,hz/2,len,false,.49,.05)
   }
   origin+=len;offset++
  }
 }
 button.onclick=()=>{on=!on;label();try{localStorage.setItem('wmd.ten.bamboo.music',on?'on':'off')}catch{};start();schedule()}
 function gesture(e){if(e.target!==button&&!e.repeat)start()}
 addEventListener('pointerdown',gesture,{capture:true});addEventListener('keydown',gesture,{capture:true})
 document.addEventListener('visibilitychange',schedule)
}
function mount(){
 let ctx;
 const cfg=()=>{try{return JSON.parse(localStorage.getItem('wmd.ten.recall93.v3.settings')||'{}')}catch{return {}}};
 const app={audio:{get ctx(){return ctx},unlock(){ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()}},get muted(){return !!cfg().mute||cfg().volume===0},get musicVolume(){return Math.max(0,Math.min(1,(cfg().volume??65)/65))},paused:false,rack:false,sim:{engaged:false}};
 score(app,false);
 const b=document.getElementById('musicBtn');
 b.style.cssText='position:fixed;top:max(5px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:1001;padding:4px 10px;background:#14282bd9;color:#f0d7a5;border:1px solid #bd9966a0;border-radius:3px;font:12px/1.4 sans-serif';
 setInterval(()=>{if(!b.isConnected)document.body.append(b)},800);
}
if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
})();