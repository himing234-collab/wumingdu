import {makeBook} from './book'
import {clans} from './clans'
import {incarnation,FORM_TIME} from './awakening'
import {createSound} from './sound'
import {Duel} from './duel'
import {Stage} from './stage'
import {relic} from './costume'
import {warmBrush} from './vfx'
import {swords,sects,names,stages,arenas,defaultSword} from './catalog'
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q))
const stage=new Stage($('#fight')),kit=$('#kit'),summary=$('#summary')
const book=$('#book')
const codes=['KeyJ','KeyK','Space','KeyQ','KeyE','KeyR','KeyF','KeyG']
const usable=[...codes,'KeyA','KeyW','KeyS','KeyD']
const list=all('#modes button'),steps=all('#five i')
let ctx,mixer,muted=false,d,paused=false,s=1,w=defaultSword,c=2,acc=0,prev=performance.now(),rate=1,hudTime=0
const audioButton=$('#audio'), volume=$('#volume')
function audioUI(){
 const label=!mixer?'点按开声':muted?'已静音':'声音'
 if(audioButton.textContent!==label)audioButton.textContent=label
 audioButton.setAttribute('aria-pressed',String(!!mixer&&!muted))
 audioButton.title=!mixer?'开启游戏声音':muted?'取消静音':'静音'
}
function enable(){
 if(muted||!window.AudioContext)return
 if(!mixer){
  try{
   ctx=new AudioContext({latencyHint:'interactive'})
   mixer=createSound(ctx);mixer.setVolume(+volume.value/100)
   audioUI()
  }catch(error){
   audioButton.textContent='无音频';audioButton.disabled=true;muted=true
   console.warn('Audio disabled',error);return
  }
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
function sound(type,p,move){
 if(!mixer)return
 if(!paused&&!muted&&!kit.open&&!book.open&&!document.hidden)mixer.play(type,p,d.sword,d.school,move)
 else if(type==='release'||type==='dodge'||type==='hurt')mixer.stopCharge()
}
function pause(b){
 if(b)mixer?.stopCharge()
 const resume=paused&&!b&&d.act?.charging
 paused=b;$('#pause').textContent=b?'继续':'暂停'
 if(resume)sound('charge',0,6)
}
function guide(mode){
 const hints=['点墨色定格出手，长按 J 接管试招。','WASD 移动 · 按住 E 蓄力，松开发出。','击败八名墨卫。红色扇面为来袭范围。','红圈收满前按 K 格挡，接 J 反击。']
 $('#guide').innerHTML='<b>'+arenas[mode]+'</b>'+hints[mode]
 $('#pair').hidden=mode>1
 all('#pair button[value]').forEach(b=>b.setAttribute('aria-pressed',String(+b.value===d.sword)))
}
function reset(mode,sword=d?.sword??defaultSword,school=d?.school??1,clan=d?.clan??2){
 mixer?.stopCharge()
 d=new Duel(mode,sword,school,sound,clan)
 warmBrush(sword);stage.reset();pause(false);acc=0;hudTime=0
 summary.close();kit.close();book.close()
 list.forEach((b,i)=>b.classList.toggle('on',mode===i))
 $('#caption').textContent=d.s.name+' · '+d.w.name
 $('#clanName').textContent=clans[clan].name
 $('#clanName').style.color=clans[clan].color
 $('#host').style.setProperty('--hue',d.w.color)
 $('#boss').hidden=mode!==3
 steps.forEach((el,i)=>{
  el.tabIndex=mode===0?0:-1
  el.setAttribute('aria-disabled',mode!==0)
  el.title=mode===0?'定格 · '+names(d.sword,d.school)[i]:''
 })
 guide(mode)
 const labels=['五连斩','格挡','闪避',...d.s.skills,d.w.skill,clans[clan].skill]
 const hints2=['按住或连续点击','格挡成功后按 J 反击','沿移动方向闪避',...d.s.notes,d.w.desc,clans[clan].desc]
 hints2[5]=d.form.name+' · '+d.form.trait+'。'+d.s.notes[2]
 $('#actions').innerHTML=codes.map((k,i)=>'<button title="'+hints2[i]+'"><kbd>'+(k==='Space'?'空格':k.slice(-1))+'</kbd><span>'+labels[i]+'</span><em hidden></em></button>').join('')
 actionButtons=all('#actions button')
 actionButtons.forEach((btn,i)=>{
  let held=false
  btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);held=true;press(codes[i])}
  btn.onpointerup=btn.onlostpointercapture=()=>{if(held)d.release(codes[i]);held=false}
  btn.onkeydown=e=>{if(e.code==='Enter'){press(codes[i]);d.release(codes[i])}}
 })
 ui()
}
let actionButtons=[],lastCount=-1,dirty=true
const setText=(el,s)=>{if(el.textContent!==s)el.textContent=s}
function ui(){
 const m=d.lastMove,active=d.act,now=d.clock
 const clan=clans[d.clan]
 let name=m<0?'试剑':m===9?clan.skill:names(d.sword,d.school)[m]
 if(m===7&&d.armor&&d.sword!==10)name=d.form.name
 if(m===9&&d.clan===2&&d.msgTime&&d.msg==='降龙十八掌')name=d.msg
 if(active?.m===-1)name='掠影'
 else if(d.guard)name='格挡'
 else if(!active&&now-d.lastMoveAt>1.1)name=d.p.move?'踏风':'试剑'
 const title=$('#title b')
 setText(title,name)
 title.classList.toggle('long',name.length>=4)
 const sub=m>=0&&m<5&&now-d.lastMoveAt<1.1?'第'+'一二三四五'[m]+'式 · '+stages[m]:m===9&&now-d.lastMoveAt<1.1?clan.name+' · 绝学':d.w.name+' · '+d.w.elem
 setText($('#title span'),sub)
 $('#hp').style.width=100*d.p.hp/d.p.full+'%';$('#qi').style.width=d.energy+'%'
 setText($('#info'),'气血 '+d.p.hp+'　剑意 '+Math.floor(d.energy)+'%'+(d.mode===2?'　'+d.score+'/8':''))
 if(d.mode===3)$('#boss i').style.width=100*d.foes[0].hp/d.foes[0].full+'%'
 if(lastCount!==d.hits){
  $('#count').innerHTML=d.hits>1?'<b>'+d.hits+'</b>连中':''
  lastCount=d.hits
 }
 const host=$('#host')
 host.hidden=!d.armor
 if(d.armor){
  setText(host.querySelector('b'),d.sword===10?d.s.skills[2]:d.form.name)
  setText(host.querySelector('span'),d.armor.toFixed(1)+' 秒')
  host.querySelector('i').style.transform='scaleX('+d.armor/FORM_TIME+')'
 }
 setText($('#note'),d.finished?'':active?.charging?'蓄力 '+Math.floor(active.charge*100)+'% · 松开 E':d.msgTime?d.msg:d.ward?'留白护身 '+d.ward.toFixed(1)+' 秒':'')
 steps.forEach((el,i)=>{
  const cls=m<5&&m>=0&&now-d.lastMoveAt<1.1?(i===m?'on':i<m?'lit':''):''
  if(el.className!==cls)el.className=cls
 })
 actionButtons.forEach((el,i)=>{
  const cooldown=i===2?d.dodge:i>2?d.skillCD[i+2]:0
  const cls=i===6&&d.energy>=100?'ready':d.keys.has(codes[i])?'used':i===6?'dim':''
  if(el.className!==cls)el.className=cls
  let badge=el.lastElementChild
  if(badge.hidden!==(cooldown<=0))badge.hidden=cooldown<=0
  if(cooldown)setText(badge,cooldown.toFixed(1))
 })
 if(d.finished&&!summary.open&&!kit.open){
  $('#summary h1').textContent=d.finished
  $('#summary p').textContent=d.s.name+' · '+d.w.name+'　击败 '+d.score+' / '+d.total+'　用时 '+d.clock.toFixed(1)+' 秒'
  mixer?.stopCharge();summary.showModal()
 }
}
// Re-run the real timeline so the selected frame includes the previous
// contacts, hit response, trailing ink and any projectiles still in flight.
function examine(i){
 if(d.mode!==0)return
 const replay=new Duel(0,d.sword,d.school,()=>{},d.clan)
 for(let k=0;k<720;k++){
  replay.tick(1/120)
  if(replay.swings===i+1)break
 }
 replay.sound=sound;d=replay;pause(true);acc=0;stage.reset();stage.draw(d,.55);ui()
}
steps.forEach((el,i)=>{
 el.setAttribute('role','button')
 el.onclick=()=>examine(i)
 el.onkeydown=e=>{if(e.code==='Enter')examine(i)}
})
function press(k){
 if(d.finished||kit.open)return
 enable()
 if(d.mode===0){
  // Keep pointer capture on the buttons when the user leaves autoplay.
  acc=0;hudTime=0;steps.forEach(el=>{el.tabIndex=-1;el.title="";el.setAttribute("aria-disabled","true")})
  d=new Duel(1,d.sword,d.school,sound,d.clan);stage.reset()
  list.forEach((b,i)=>b.classList.toggle('on',i===1))
  guide(1)
 }
 pause(false);d.input(k);ui()
}
function kitUpdate(){
 all('#schools button').forEach((btn,i)=>btn.classList.toggle('selected',i===s))
 all('#swords button').forEach((btn,i)=>btn.classList.toggle('selected',i===w))
 const t=sects[s],r=swords[w],clan=clans[c],god=incarnation[w]
 all('#clans button').forEach((btn,i)=>btn.classList.toggle('selected',i===c))
 setText($('#sectDesc b'),'G · '+clan.skill)
 setText($('#sectDesc span'),clan.desc+'　调息 '+clan.cd+' 秒')
 setText($('#look'),w===10?'本相试招':'试用化身')
 $('#skills').innerHTML=t.skills.map((a,i)=>'<div><b>'+'QER'[i]+' · '+a+'</b>'+(i===2?god.name+' · '+god.trait:t.notes[i])+'</div>').join('')+'<div><b>F · '+r.skill+'</b>'+r.desc+'</div>'
 $('#start').textContent='开局'+arenas[d.mode||1]
}
function choose(){
 mixer?.stopCharge();d.keys.clear();kit.showModal();if(d.act?.charging)d.release('KeyE')
 w=d.sword;s=d.school;c=d.clan;kitUpdate()
}
$('#clans').innerHTML=clans.map(k=>'<button title="'+k.skill+'">'+k.name+'</button>').join('')
all('#clans button').forEach((b,i)=>b.onclick=()=>{c=i;kitUpdate()})
$('#schools').innerHTML=sects.map(o=>'<button><b>'+o.name+'</b><span>'+o.sub+'</span><p>'+o.text+'</p></button>').join('')
$('#swords').innerHTML=swords.map(o=>'<button title="'+o.spirit+' · '+o.elem+'">'+(o.id===defaultSword?'<small>初佩</small>':'')+'<canvas width=320 height=84></canvas>'+o.name+(o.id===defaultSword?'<small>玄墨 · 留白</small>':'')+'</button>').join('')
all('#swords button').forEach((b,i)=>{
 let g=b.querySelector('canvas').getContext('2d');g.scale(256,216)
 relic(g,[.178,.22],[1.15,.165],{sword:i},0);b.onclick=()=>{w=i;kitUpdate()}
})
all('#schools button').forEach((b,i)=>b.onclick=()=>{s=i;kitUpdate()})
$('#equip').onclick=$('#choose').onclick=choose
$('#closer button').onclick=()=>kit.close()
$('#watch').onclick=()=>reset(0,w,s,c)
$('#start').onclick=()=>reset(d.mode||1,w,s,c)
function preview(id){
 enable();reset(1,id,s,c);press('KeyR');d.release('KeyR')
}
const prepareBook=makeBook($('#forms'),preview)
function showBook(){
 if(!kit.open){w=d.sword;s=d.school;c=d.clan}
 prepareBook(w)
 mixer?.stopCharge();d.keys.clear();book.showModal()
 if(d.act?.charging)d.release('KeyE')
}
$('#look').onclick=()=>preview(w)
$('#summon').onclick=$('#browse').onclick=showBook
$('#bookClose').onclick=()=>book.close()
$('#retry').onclick=$('#reset').onclick=()=>reset(d.mode)
$('#pause').onclick=()=>pause(!paused)
$('#step').onclick=()=>{dirty=true;pause(true);d.tick(1/120);d.tick(1/120);ui()}
$('#speed').onchange=e=>rate=parseFloat(e.target.value)
audioButton.onclick=()=>{
 const first=!mixer
 muted=first?false:!muted
 if(!muted&&+volume.value===0)volume.value='85'
 enable()
 if(!mixer)return
 mixer.setVolume(+volume.value/100);mixer.mute(muted);audioUI()
 if(first&&!paused&&d.mode===0)reset(0)
}
volume.oninput=()=>{
 muted=+volume.value===0
 if(!muted)enable()
 mixer?.setVolume(+volume.value/100);mixer?.mute(muted);audioUI()
}
document.addEventListener('pointerdown',e=>{if(e.target!==audioButton&&e.target!==volume)enable()},{capture:true})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)mixer?.stopCharge()
 mixer?.mute(muted||document.hidden)
})
all('#pair button[value]').forEach(btn=>btn.onclick=()=>{enable();if(d.mode<2)reset(d.mode,+btn.value)})
$('#view').onclick=()=>{dirty=true;stage.view=(stage.view+1)%3;$('#view').textContent=['斜俯','远景','侧视'][stage.view]}
$('#fx').onclick=()=>{dirty=true;stage.fx=!stage.fx;$('#fx').textContent='墨迹 '+(stage.fx?'开':'关')}
list.forEach((b,i)=>b.onclick=()=>{enable();reset(i)})
onkeydown=e=>{
 if(kit.open||book.open||summary.open||e.ctrlKey||e.metaKey||e.altKey)return
 const k=e.code
 if(k==='KeyV'&&!e.repeat){e.preventDefault();showBook();return}
 if(!e.repeat&&d.mode<2&&(k==='KeyZ'||k==='KeyX')){
  e.preventDefault(); enable();reset(d.mode,k==='KeyZ'?defaultSword:0);return
 }
 if(!usable.includes(k)&&!['KeyP','KeyT','Digit1','Digit2','Digit3','Digit4'].includes(k))return
 e.preventDefault();if(e.repeat)return
 enable()
 if(k==='KeyP')return pause(!paused)
 if(k==='KeyT')return reset(d.mode)
 if(k.startsWith('Digit'))return reset(+k.slice(-1)-1)
 press(k)
}
onkeyup=e=>d.release(e.code)
onblur=()=>{d.keys.clear();if(d.mode>1&&!d.finished)pause(true);if(d.act?.charging)d.release('KeyE')}
onresize=()=>{stage.resize();dirty=true}
document.fonts.load('26px brush','轩辕黄帝玄溟炎君雷岳北辰铸阳月魄赤隐霜华青岚起云开天回贯虹行折柳澜逐月断江格挡试剑').catch(()=>{})
audioUI();reset(0,defaultSword,1)
function frame(now){
 let dt=Math.min(.082,Math.max(0,(now-prev)/1000))*rate;prev=now
 if(!paused&&!kit.open&&!book.open&&!summary.open){
  acc+=dt;while(acc>=1/120){d.tick(1/120);acc-=1/120}
 }else{
  if(!dirty){requestAnimationFrame(frame);return}
  dt=0
 }
 dirty=false
 stage.draw(d,dt);hudTime+=dt
 if(hudTime>.04||d.finished&&!summary.open){ui();hudTime=0}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
