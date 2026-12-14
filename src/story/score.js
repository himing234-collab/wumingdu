// 一灯过水. Each phrase spans eight beats. The two sides of the river
// answer each other on strings and flute. Numbers index pentatonic degrees,
// including the spaces below and above the middle octave.
const scale = [0, 2, 4, 7, 9]
const pitch = i => 293.6648 * 2 ** (Math.floor(i / 5) + scale[(i % 5 + 5) % 5] / 12)
const call = [[0,0,3],[3,1,1],[4,3,5],[10,2,2],[12,1,3]]
const home = [[0,3,3],[3,2,1],[4,1,3],[8,-1,2],[10,0,6]]
const answers = [
  [[0,2,2],[2,1,2],[4,0,4],[9,-1,1],[10,1,2],[12,0,4]],
  [[0,3,3],[3,4,1],[4,5,2],[6,4,2],[9,2,2],[11,1,1],[12,3,4]],
  [[1,2,2],[3,3,1],[4,5,5],[10,4,2],[12,3,2],[14,2,2]],
  [[0,-1,6],[7,0,1],[8,1,4],[12,-2,4]],
  [[0,1,3],[3,2,1],[4,3,2],[6,1,1],[8,4,3],[11,3,1],[12,1,4]],
  [[0,0,4],[5,1,2],[7,3,1],[8,2,3],[12,-1,4]]
]
const rates = [82,94,76,68,101,90]

export function createScore(){
  let ctx, noise, pluck, reed, active, timer, nap
  let scene='off', chapter=0, muted=false, unlocked=false, away=false
  const visible = () => !away && !document.hidden

  function init(){
    const Audio = window.AudioContext || window.webkitAudioContext
    if(!Audio) return
    ctx = new Audio()
    const wave = partials=>ctx.createPeriodicWave(new Float32Array(partials.length),new Float32Array(partials))
    pluck = wave([0,1,.48,.22,.19,.037,.055,.02,.031,.014])
    reed = wave([0,1,.14,.097,.052,.042,.018,.008])
    // Only one reusable sample of air. No downloads or synchronous rendering.
    noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*1.7),ctx.sampleRate)
    const data=noise.getChannelData(0)
    let seed=3967
    for(let i=0;i<data.length;i++){
      seed=(16807*seed)%2147483647
      data[i]=seed/1073741824-1
    }
  }

  function gain(to,level){
    const g=ctx.createGain()
    g.gain.value=level
    g.connect(to)
    return g
  }

  function ensemble(mode,n){
    const fight=mode==='fight', book=mode==='book', end=mode==='end'
    const tempo=fight?rates[n]+30:end?65:book?rates[n]*.86:72
    const tick=30/tempo, start=ctx.currentTime+.036
    const master=gain(ctx.destination,0)
    master.gain.setTargetAtTime(fight?.78:book?.68:.92,start,.096)
    const bus=gain(master,1), voices=new Set()
    // Sparse, high-cut reflections. No feedback loop survives a scene change.
    for(const [seconds,level,pan] of [[.241,.18,-.56],[.421,.11,.57],[.691,.052,-.1]]){
      const delay=ctx.createDelay(1), tint=ctx.createBiquadFilter()
      delay.delayTime.value=seconds
      tint.frequency.value=2050
      bus.connect(delay);delay.connect(tint)
      let out=gain(master,level)
      if(ctx.createStereoPanner){
        const p=ctx.createStereoPanner()
        p.pan.value=pan;p.connect(out);out=p
      }
      tint.connect(out)
    }
    function play(a,t,len){
      voices.add(a);a.onended=()=>voices.delete(a)
      a.start(t);a.stop(t+len+.03)
    }
    function env(t,len,volume,attack,sustain=0){
      const g=gain(bus,0),v=g.gain
      v.setValueAtTime(0,t)
      v.linearRampToValueAtTime(volume,t+attack)
      if(sustain) v.linearRampToValueAtTime(volume*.77,t+len*sustain)
      v.exponentialRampToValueAtTime(.00004,t+len)
      v.linearRampToValueAtTime(0,t+len+.015)
      return g
    }
    function air(t,hz,len,level,attack,sustain=0){
      const a=ctx.createBufferSource(),b=ctx.createBiquadFilter()
      a.buffer=noise;a.loop=true;a.playbackRate.value=.7+.45*Math.random()
      b.type='bandpass';b.frequency.setValueAtTime(hz,t);b.Q.value=1.7
      b.frequency.exponentialRampToValueAtTime(hz*.69,t+len)
      a.connect(b);b.connect(env(t,len,level,attack,sustain));play(a,t,len)
    }
    function string(t,i,amp,len){
      const hz=pitch(i)
      const a=ctx.createOscillator()
      a.setPeriodicWave(pluck)
      a.frequency.setValueAtTime(hz*1.013,t)
      a.frequency.exponentialRampToValueAtTime(hz,t+.058)
      a.connect(env(t,len,amp,.008));play(a,t,len)
      // The brighter partial dies away before the resonating body.
      const b=ctx.createOscillator()
      b.frequency.value=hz*2.009
      b.connect(env(t,len*.47,amp*.39,.004));play(b,t,len*.47)
      air(t,2350,.075,amp*.39,.003)
    }
    function flute(t,i,len){
      const a=ctx.createOscillator(),lfo=ctx.createOscillator()
      a.setPeriodicWave(reed)
      a.frequency.setValueAtTime(pitch(i)*.975,t)
      a.frequency.exponentialRampToValueAtTime(pitch(i),t+.077)
      lfo.frequency.value=4.8
      const amount=gain(a.detune,0)
      amount.gain.setTargetAtTime(11,t+.096,.17)
      lfo.connect(amount);play(lfo,t,len)
      a.connect(env(t,len,.037,Math.min(.11,len*.28),.7))
      play(a,t,len)
      air(t,1580,len,.029,.054,.6)
    }
    function drum(t,heavy){
      const a=ctx.createOscillator()
      a.frequency.setValueAtTime(heavy?129:187,t)
      a.frequency.exponentialRampToValueAtTime(heavy?58:92,t+.09)
      a.connect(env(t,.56,heavy?.109:.067,.006))
      play(a,t,.56)
      air(t,heavy?490:1150,.13,.075,.003)
    }
    let count=0, next=start
    const lines=mode==='title' ? [call,answers[0],answers[2],home] :
      end ? [home,answers[5],call,home] : [answers[n],call,answers[(n+2)%6],home]
    const bass=[-5,-6,-7,-5]
    function beat(step,t){
      const j=step%16,bar=Math.floor(step/16)%4
      const line=lines[bar], low=bass[bar]
      if(j===0){
        air(t,n===3?346:575,15.7*tick,.063,3*tick,.64)
        string(t,low,.086,3.4)
      }
      if(j===8) string(t,low+3,.053,2.65)
      if(j===6||j===14){
        // Ripples following the melody.
        const a=ctx.createOscillator(),f=pitch(j===6?4:3)
        a.frequency.setValueAtTime(f,t)
        a.frequency.exponentialRampToValueAtTime(1.72*f,t+.083)
        a.connect(env(t,.38,.011,.013));play(a,t,.38)
      }
      const note=line.find(([at])=>at===j)
      if(note){
        const [,i,duration]=note
        if(!fight&&(bar%2===1||end)) flute(t,i,(duration+.12)*tick)
        else string(t,i,fight?.081:.069,1.45+.24*duration)
        if(end&&duration>2) string(t+.062,i+5,.034,2.5)
      }
      if(fight){
        if(j===0||j===8) drum(t,true)
        if(j===6||j===11||(j===14&&(bar%2||n>=4))) drum(t,false)
        if(j%2===0&&j%8) string(t,low+(j===4||j===12?5:3),.047,.82)
        if(j%4===3) air(t,2400,.12,.051,.009)
      }else if(j===4||j===11) string(t+.027,bar===2?-4:-2,.032,2.01)
    }
    function queue(){
      if(ctx.state!=='running') return
      const now=ctx.currentTime
      // Skip missed notes rather than playing a whole bar after a slow frame.
      if(next<now-.06) next=now+.018
      while(next<now+.26){beat(count++,next);next+=tick}
    }
    function retire(){
      const t=ctx.currentTime
      master.gain.cancelScheduledValues(t)
      master.gain.setTargetAtTime(0,t,.026)
      for(const a of voices) a.stop(t+.16)
      setTimeout(()=>{master.disconnect();voices.clear()},225)
    }
    return {mode,n,queue,retire}
  }

  function update(){
    if(!unlocked) return
    const on=scene!=='off' && !muted && visible()
    if(active&&on&&active.mode===scene&&active.n===chapter) return
    clearInterval(timer);clearTimeout(nap)
    if(active){active.retire();active=null}
    if(!on){
      if(ctx) nap=setTimeout(()=>ctx.suspend().catch(()=>{}),260)
      return
    }
    try{
      if(!ctx)init()
      if(!ctx)return
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
      active=ensemble(scene,chapter)
      active.queue()
      timer=setInterval(active.queue,88)
    }catch{
      // Sound is optional on browsers without a usable audio destination.
      if(ctx)ctx.close().catch(()=>{})
      ctx=null;active=null
    }
  }
  document.addEventListener('visibilitychange',update)
  window.addEventListener('pagehide',()=>{away=true;update()})
  window.addEventListener('pageshow',()=>{away=false;update()})
  return {
    unlock(){
      unlocked=true
      if(active&&ctx.state!=='running'&&visible())ctx.resume().catch(()=>{})
      else if(!active&&scene!=='off'&&!muted)update()
    },
    set(name,n=0){
      scene=name
      chapter=(name==='title'||name==='end')?0:Math.max(0,Math.min(n|0,5))
      update()
    },
    mute(value){muted=!!value;update()},
    stop(){scene='off';update()}
  }
}
