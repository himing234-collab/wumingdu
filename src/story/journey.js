import {chapter,ending,witnessCount} from './script.js'
import {mission,prizes} from './missions.js'
import {createScore} from './score.js'
import {base,openSlot,slot,validate} from './persistence.js'

const $=id=>document.getElementById(id)
const titles=['壹','贰','叁','肆','伍','陆'],heroNames=['江照夜','杜雁回','傅小满','陶青禾','桑砚','祝凭风']
const difficulty=['听雨','行舟','逆潮']
const paths=['一灯长明','无名渡','两岸相认']
const btn=(id,label,style='',attr='')=>'<button type="button" data-do="'+id+'" class="'+style+'" '+attr+'>'+label+'</button>'
const order=i=>'第'+titles[i]+'折'
const dots=(n,m)=>'<span class="drops">'+Array.from({length:m},(_,j)=>'<i class="'+(n>=j?'filled':'')+'"></i>').join('')+'</span>'
const portrait=(i,small=false)=>'<div class="cutout '+(small?'small':'')+'" style="--at:'+([0,20.42,36.9,56.2,79.6,100][i])+'%;--crop:'+([.357,.277,.31,.338,.415,.33][i])+'"></div>'
const help='WASD 移动　·　按住 J 连击　·　K 武装专招　·　空格闪避'
const uiSound='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 9h4l5-5v16l-5-5H3z"/><path d="M15 8q5 4 0 8m3-11q8 7 0 14"/></svg>'
export function makeJourney(bus){
 let muted=false,revision=0,restoring=false,lossText=''
 const layer=$('folio'),stage=$('stage'),score=createScore()
 try{muted=localStorage.getItem(slot+'.mute')==='1'}catch{}
 score.mute(muted)
 let panel='home',idx=0,view=-1,lore=-1,answer=null,toastTimer,recap,prior='home',outer='home'
 const cur=()=>Math.min(5,data.c.length)
 const current=()=>chapter(cur(),data.c)
 const note=msg=>{const a=$('notice');a.innerText=msg;a.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>a.hidden=true,2800)}
 const disk=openSlot(bus,()=>{
  const label=layer.querySelector('.save')
  if(label)label.textContent=saveLabel()
  if(layer.hidden&&disk.warning())note(disk.warning())
 })
 let data=disk.story
 const save=()=>disk.write(data,bus.export())
 const saveLabel=()=>disk.warning()||(disk.saving?'保存中…':known()?'已记入本机':'单人故事')
 const persist=at=>{data.at=at;save()}
 const replay=()=>data.at==='ended'
 const known=()=>data.at!=='new'
 const returning=()=>replay()?'重阅结局':known()?'续渡':'启程'
 const musicButton=()=>btn('mute',uiSound+'<span>'+(muted?'静音':'声音')+'</span>','leaf','aria-pressed="'+!muted+'"')
 function frame(body,style='day',back='map',foot=''){
  layer.className=style+' folio-'+panel;
  layer.innerHTML='<div class="veilArt"></div><div class="motes">'+Array.from({length:16},(_,i)=>'<em style="--x:'+((i*39.7+4)%97)+'%;--y:'+((i*53+7)%89)+'%;--t:'+(-17*i%13)+'s"></em>').join('')+'</div>'+
   '<header class="folioHead">'+(back?btn(back,'<b>無</b><span>'+(back==='home'?'回到题页':'返回')+'</span>','leaf return'): '<small></small>')+
   '<div>'+musicButton()+btn('full','全屏','leaf')+'</div></header><div class="page">'+body+'</div>'+
   '<footer class="folioFoot">'+(foot||'<span>无名渡　·　归名夜</span>')+'<span class="save" role="status">'+saveLabel()+'</span></footer>'
  layer.scrollTop=0
 }
 function show(to){
  revision++
  bus.stop();panel=to;stage.inert=true;layer.hidden=false;stage.classList.remove('out')
  score.set(['end','epilogue'].includes(to)?'end':to==='home'?'title':'book',cur())
  const n=cur(),c=current(),p=data.c,j=replay()?5:n,m=mission(n,+(data.at==='second'||data.at==='half'),p)
  const info=known()?replay()?'终卷　'+ending(p).title:data.at==='echo'?'归船　·　'+chapter(p.length-1,p).relic:order(n)+'　'+c.title:'天亮之前，替一个人夺回名字。'
  if(to==='home'){
   frame('<section class="mast"><div class="nameplate"><h1><span>无</span><span>名</span><span>渡</span></h1><b>归名夜</b></div><p>'+info+'</p>'+
    btn('resume',known()&&!replay()?'继续渡江':replay()?'再读终卷':'启程','brush primary')+
    '<div class="homeLinks">'+(known()?btn('map','渡程'):btn('world','渡口旧闻'))+btn('free','论剑')+btn('bag','行囊')+'</div></section>',
    'night landing',null,'<span>十年前，末船早开了一刻。</span>')
  }else if(to==='new'){
   frame('<section class="sheet center"><h2>今夜，如何渡江？</h2><p>'+(known()?'重新启程会替换当前主线。已收录的结局、青灯、武装与门派进阶会保留。':'选择战斗难度。途中可在行囊里更改。')+'</p>'+
    '<div class="answers triple">'+['偏重故事，气血充足','常规攻防，留意金印','敌方强韧，巧用格挡'].map((s,i)=>btn('start'+i,'<b>'+difficulty[i]+'</b><span>'+s+'</span>',i===data.diff?'picked':'')).join('')+'</div></section>','day','home')
  }else if(to==='map'){
   let pts=[[8,67],[25,36],[42,55],[60,31],[76,58],[91,36]]
   const mark=view<0?j:view,loc=chapter(mark,p),repeat=mark<p.length
   frame('<section class="atlas"><div class="atlasTitle"><h2>一夜渡程</h2><span>证词　'+witnessCount(p)+' / 4　　旧物　'+p.length+' / 6　　青灯　'+data.lights.length+' / 6</span></div>'+
    '<div class="shore"><svg preserveAspectRatio="none" viewBox="0 0 1000 100"><path d="M80 67 C150 67 130 36 250 36 S320 55 420 55 S490 31 600 31 S660 58 760 58 S835 36 910 36"/></svg>'+
    pts.map(([x,y],i)=>btn('port'+i,'<i>'+titles[i]+'</i><span>'+chapter(i,p).place+'</span>',(i===mark?'marked ':'')+(i<p.length?'complete':''),'style="left:'+x+'%;top:'+y+'%" '+(i>j?'disabled':''))).join('')+'</div>'+
    '<div class="arrival"><section><small>'+order(mark)+'　'+(repeat?'已过渡':m.title)+'</small><h3>'+loc.title+'</h3><p>'+(repeat?loc.choices[p[mark]].echo:loc.lead)+'</p></section>'+
    '<aside>'+(mark===5&&p.length===6?btn('resume',replay()?'再读终卷':'展卷','brush primary'):'')+btn(repeat?'read'+mark:'resume',repeat?'翻阅旧事':returning(),mark===5&&repeat?'quiet':'brush primary')+(repeat?btn('revise'+mark,'从此折重渡','quiet'):'')+'</aside></div></section>',
    'day chart','home','<div>'+btn('journal','渡籍')+btn('world','旧闻')+btn('bag','行囊')+btn('free','论剑')+'</div>')
  }else if(['intro','half','after','brief'].includes(to)){
   const isFirst=to==='intro',after=to==='after',half=to==='half'
   const lines=half?[[m.speaker,m.line]]:after?c.after:[[c.place,c.lead],...c.intro]
   const brief=to==='brief',pair=lines[idx]||lines[0],who=heroNames.indexOf(pair[0])
   const label=brief?'入阵':idx===lines.length-1?(after?'落笔':'看任务'):'继续'
   const top=brief?m.title:c.title
   frame('<section class="act"><div class="actText"><small>'+order(n)+'　'+c.place+'</small><h2>'+top+'</h2>'+
    (brief?'<p>'+m.hint+'</p><p class="guide">'+(m.points.length?'按 T 或点任务牌前往金圈。移动可中断寻路。':'金印亮起时按 U 格挡，成功后按 J 反击。')+'</p>'+
    '<p class="guide">'+(n===0&&!data.won?help:'B 换装　·　M 拜师　·　N 门派技　·　O 绝学')+'</p><small class="lampHint">'+(data.lights.includes(n)?'此渡青灯已归船':'支线 · 寻岸灯　每折有一盏青灯，走近可收回。已寻回 '+data.lights.length+' / 6')+'</small>':
    '<h3>'+pair[0]+'</h3><p aria-live="polite">'+pair[1]+'</p>'+dots(idx,lines.length))+
    '<div class="lineButtons">'+(!brief&&idx?btn('prev','上句','quiet'):'')+btn(brief?'play':'next',label,'brush primary')+
    (!brief&&lines.length>1?btn('skip','跳过','quiet'):'')+'</div></div>'+portrait(who<0?c.hero:who)+'</section>','day playbook','map',
    '<span>'+(after||half?recap||'渡口暂安':brief?difficulty[data.diff]+'　/　'+bus.loadout():'风灯记事')+'</span>')
  }else if(to==='choose'){
   frame('<section class="sheet center"><small>'+order(n)+'　'+c.title+'</small><h2>'+c.question+'</h2><div class="answers">'+
   c.choices.map((ans,i)=>btn('pick'+i,'<b>'+ans.label+'</b><span>'+ans.detail+'</span><em>'+prizes[n][i]+'</em>')).join('')+
   '</div><p class="guide">落笔后自动存档，可在渡程中选择旧章重渡。</p></section>','night ink','map')
  }else if(to==='echo'){
   const k=p.length-1,ch=chapter(k,p),a=p[k]
   frame('<section class="sheet center"><small>拾得旧物　·　'+ch.relic+'</small><h2>'+ch.choices[a].label+'</h2><p>'+ch.choices[a].echo+'</p><p class="guide">'+prizes[k][a]+'</p>'+btn('sail',k===5?'展卷':'下一渡','brush primary')+'</section>','night ink',null)
  }else if(to==='end'||to==='epilogue'){
   const end=ending(p),post=to==='epilogue'
   frame('<section class="finale"><small>'+(post?'六侠后话':'终卷　·　'+difficulty[data.diff])+'</small><h2>'+(post?'江上有信':end.title)+'</h2>'+
    (post?end.epilogue:[end.lead,...end.lines]).map(x=>'<p>'+x+'</p>').join('')+
    '<div class="lineButtons">'+(post?btn('map','再看渡程','brush primary')+btn('journal','旧物与结局','quiet')+btn('credits','题记','quiet'):btn('epilogue','听后话','brush primary'))+'</div></section>',
    post?'night ink':'day dawn','home','<span>六折已完　·　证词 '+witnessCount(p)+' 件　·　解锁结局 '+data.fragments.length+' / 3</span>')
  }else if(to==='journal'){
   const k=lore<0?Math.max(0,p.length-1):lore,ch=chapter(k,p)
   frame('<section class="sheet codex"><h2>渡籍</h2><div class="spine">'+titles.map((t,i)=>btn('read'+i,t+'　'+(i<p.length?chapter(i,p).relic:'未拾得'),i===k?'picked':'',i>=p.length?'disabled':'')).join('')+'</div>'+
    (p.length?'<h3>'+ch.choices[p[k]].label+'</h3><p>'+ch.memory+'</p><p class="guide">'+prizes[k][p[k]]+'</p>':'<p>每过一渡，你都能捡到一件旧物。</p>')+
    '<div class="spine">'+paths.map((t,i)=>btn('ending'+i,data.fragments.includes(i)?t:'未解结局','',data.fragments.includes(i)?'':'disabled')).join('')+'</div>'+
    '<div class="spine">'+btn('lamps','寻岸灯　'+data.lights.length+' / 6',data.lights.length===6?'picked':'')+'</div>'+
    '<p class="guide">人证 '+witnessCount(p)+' / 4　·　击退 '+data.kills+' 人　·　最高 '+data.best+' 连击</p></section>','day','map')
  }else if(to==='lamps'){
   const notes=['第一盏的提绳和江照夜的一样，也少了半截。','灯骨上有一道刻歪的鱼尾纹。','蓝布灯罩里，藏了两张没用过的船票。','灯把上有人用石凿刻了个「迟」。','一张盖过朱印的旧路引，捻成了灯芯。','灯底压着一张字条。“师父，船靠岸了，怎么不叫我？”']
   frame('<section class="sheet"><small>支线 · 寻岸灯　'+data.lights.length+' / 6</small><h2>'+(data.lights.length===6?'等灯的人':'失灯录')+'</h2>'+
   (data.lights.length===6?'<p>六盏灯挂上船舷的那晚，傅小满没打归班鼓。船底先响了两声，又长长地敲了一下。她循声下去，看见一个背着戏箱的孩子，正捧着面碗坐在跳板上。</p><p>“从前他们散了戏，总关了门才想起我。”他挪开箱子，“劳驾，往后这块板，能不能再多留一刻？”</p><p>江照夜把解下的缆绳又绕了一圈。岸边的灯，挨盏灭了。</p>':notes.map((t,i)=>'<p>'+titles[i]+'　'+(data.lights.includes(i)?t:'尚在'+chapter(i,p).place+'，任一段皆可找回。')+'</p>').join(''))+
   btn('journal','翻回渡籍','brush primary')+'</section>','night ink','journal')
  }else if(to==='world'||to==='credits'){
   const lore=to==='world'
   frame('<section class="sheet"><small>'+(lore?'渡口旧闻':'卷尾题记')+'</small><h2>'+(lore?'一条记得人名的河':'无名渡 · 归名夜')+'</h2>'+
   (lore?'<p>河上一带，孩子出生，家人就拿一枚红印去渡口报喜。摆渡人把孩子的名字写进《渡籍》，等他年长远游，凭这行字就能借船回家。</p><p>十年前一场大水，末船早开了一刻。掌簿使在回执上批了「岸无余人」。从此渡籍里洇去一个名字，岸上就空一户人家。夜里循着墨味来的黑影，人们叫它们抄名人。</p><p>九派为救谁争了一夜。灯要灭时，又是那三下鼓响。你接过江照夜的灯，去把那一刻找回来。</p>':
   '<p>故事、人物与原画源自《无名渡》原案。六折故事取材于摆渡人、书生、鼓师、染坊掌柜、刻碑匠和驿卒的六个心愿。</p><p>画面由 Three.js 实时绘制。乐声随章节由浏览器演奏。题字采用 Ma Shan Zheng。</p><p class="guide">单人版　·　进度保存在本浏览器，可在行囊中备份。</p>')+
   btn(lore?'resume':'home',lore?returning():'回到题页','brush primary')+'</section>',lore?'night ink':'day',prior)
  }else if(to==='bag'){
   frame('<section class="sheet center bag"><small>当前进度　·　'+(known()?info:'未启程')+'</small><h2>行囊</h2>'+
    '<div class="spine">'+difficulty.map((t,i)=>btn('rank'+i,t,i===data.diff?'picked':'')).join('')+'</div>'+
    '<p class="guide">'+['敌方较弱，额外气血，点灯可回血','常规难度，命中和格挡积蓄剑意','敌方气血和伤害提高，渡客心灯易熄'][data.diff]+'</p>'+
    '<div class="spine">'+btn('export','备份存档')+btn('import','读入存档')+btn('controls','操作')+btn('credits','题记')+'</div>'+
    '<p class="guide">存档含故事、武装和师门。换浏览器或换网址前，请先备份。</p>'+
    (known()?btn('new','重新启程','quiet'):btn('new','启程','brush primary'))+'</section>','day',outer)
  }else if(to==='controls'){
   frame('<section class="sheet"><h2>江上行走</h2><p>'+help+'</p><p>T 寻路，抵达地点后留在金圈内。也可点击上方任务牌。护送时与同伴并肩，靠近他们会保护心灯。</p><p>U 格挡后按 J 反击，L 震退。I 与门派绝学 O 共用剑意。B 选装备，M 入门，N 使门派技。C 切换墨色，Z 换侠。</p><p>拖拽转镜，滚轮调远近，双击回正，V 切俯视。P 暂停，R 重试。触屏请横屏，左侧滑动，右侧点按或按住连斩。</p>'+btn('bag','返回行囊','brush primary')+'</section>','day','bag')
  }else if(to==='loss'){
   frame('<section class="sheet center"><small>'+order(n)+'　'+m.title+'</small><h2>'+lossText+'</h2><p>'+m.hint+'</p><p class="guide">本段可以重来。先在行囊中调至听雨，也能减轻战斗压力。</p>'+btn('play','再渡一次','brush primary')+btn('bag','行囊','quiet')+'</section>','night ink','map')
  }else if(to==='confirm'){
   frame('<section class="sheet center"><h2>'+answer.title+'</h2><p>'+answer.body+'</p><div class="lineButtons">'+btn('confirm','确定','brush primary')+btn('cancel','取消','quiet')+'</div></section>','night ink',null)
  }else if(to==='reading'){
   frame('<section class="sheet"><small>结局回顾</small><h2>'+paths[answer]+'</h2><p>'+['你把最后的名字留在了船上，继续等下一班渡客。','渡籍拆散，渡口从此不查来客的姓名。','证词接起旧名，等在江两岸的人终于喊出了彼此的名字。'][answer]+'</p>'+btn('journal','翻回渡籍','brush primary')+'</section>','night ink','journal')
  }
 }

 function next(skip=false){
  const lines=panel==='half'?1:panel==='intro'?current().intro.length+1:current().after.length
  idx++
  if(!skip&&idx<lines)return show(panel)
  idx=0
  if(panel==='after'){persist('choose');return show('choose')}
  persist(panel==='half'?'second':'first');show('brief')
 }
 function resume(){
  idx=0;view=-1
  if(!known())return show('new')
  show(({first:'brief',second:'brief',ended:'end'})[data.at]||data.at)
 }
 function playback(arcade=false){
  if(!arcade&&!['first','second'].includes(data.at))return resume()
  stage.inert=false;layer.hidden=true;panel='';score.set('fight',arcade?0:cur())
  const n=cur(),leg=+(data.at==='second')
  bus.start(arcade?null:{n,leg,path:data.path,c:data.c.slice(),diff:data.diff,...mission(n,leg,data.c)})
 }
 function confirm(title,body,go){
  answer={title,body,go,from:panel};show('confirm')
 }
 function handle(id){
  if(restoring)return
  revision++
  const k=Number(id.slice(-1))
  if(id==='mute'){
   muted=!muted;score.mute(muted)
   try{localStorage.setItem(slot+'.mute',muted?'1':'0')}catch{}
   layer.querySelector('[data-do="mute"]').outerHTML=musicButton();bus.volume(muted);return
  }
  if(id==='full')return bus.full()
  if(id==='resume'&&data.at==='echo')return show('echo')
  if(id==='resume')return resume()
  if(id==='map'){view=-1;return show('map')}
  if(id==='confirm')return answer.go()
  if(id==='cancel')return show(answer.from)
  if(id==='bag'&&['map','home','loss'].includes(panel))outer=panel
  if(id==='world'||id==='credits')prior=panel
  if(id==='prev'){idx=Math.max(0,idx-1);return show(panel)}
  if(id==='next'||id==='skip')return next(id==='skip')
  if(id==='free'||id==='play')return playback(id==='free')
  if(id==='sail'){
   if(data.c.length===6){
    data.fragments=[...new Set([...data.fragments,ending(data.c).id])];persist('ended');return show('end')
   }
   persist('intro');view=-1;return show('map')
  }
  if(id.startsWith('start')){
   const go=()=>{data={...base(),diff:k,fragments:data.fragments,lights:data.lights};recap='';persist('intro');resume()}
   if(known())return confirm('重新启程？','此前的渡程和选择将被替换。可在行囊中先备份当前进度。',go)
   return go()
  }
  if(id.startsWith('port')){view=k;return show('map')}
  if(id.startsWith('revise'))return confirm('从'+order(k)+'重新渡江？','这将重写本折及之后的选择，保留已解锁的结局、青灯、武装进化和门派进阶。',()=>{
   data.c=data.c.slice(0,k);persist('intro');resume()
  })
  if(id.startsWith('rank')){data.diff=k;save();return show('bag')}
  if(id.startsWith('read')){lore=k;return show('journal')}
  if(id.startsWith('ending')){answer=k;return show('reading')}
  if(id.startsWith('pick')&&data.at==='choose'){data.c.push(k);persist('echo');return show('echo')}
  if(id==='export'){
   const a=document.createElement('a')
   const u=URL.createObjectURL(new Blob([JSON.stringify({story:data,gear:bus.export()})],{type:'application/json'}))
   a.href=u;a.download='无名渡-行囊存档.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);return
  }
  if(id==='import')return $('backup').click()
  if(id==='journal')lore=-1
  if(id==='home'||id==='map')view=-1
  show(id)
 }
 $('backup').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;e.target.value=''
  const ticket=++revision
  try{
   if(file.size>65536)throw Error()
   const text=await file.text()
   if(ticket!==revision||panel!=='bag')return
   const obj=JSON.parse(text),d=validate(obj.story),prepare=bus.prepare(obj.gear)
   if(obj.gear.styles.some((s,i)=>s&&!obj.gear.cleared[i]))throw Error('locked')
   if(disk.stale)return note(disk.warning())
   confirm('恢复渡程？','读入后会替换本机故事、装备和门派记录。存档中已有 '+d.c.length+' 折落笔。',async()=>{
    restoring=true
    try{
     if(!await disk.write(d,obj.gear,true)){
      show('bag');note(disk.stale?disk.warning():'读入未保存，当前进度已保留');return
     }
     prepare();data=d;view=lore=-1;idx=0;recap='';outer='home';show('home');note('存档已恢复')
    }finally{restoring=false}
   })
  }catch{if(ticket===revision)note('存档格式不符，当前进度已保留')}
 }
 layer.addEventListener('click',e=>{const b=e.target.closest('button[data-do]');if(b&&!b.disabled)handle(b.dataset.do)})
 document.addEventListener('keydown',e=>{
  if(layer.hidden||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='Escape'){
   e.preventDefault();const back=layer.querySelector('.return')
   if(back)back.click();else if(panel==='confirm')handle('cancel')
  }else if(['Space','Enter'].includes(e.code)&&e.target.tagName!=='BUTTON'){
   e.preventDefault()
   if(!e.repeat)layer.querySelector('.primary')?.click()
  }
 })
 const wake=()=>score.unlock()
 document.addEventListener('pointerdown',wake,{capture:true})
 document.addEventListener('keydown',wake,{capture:true})
 $('landingBtn').onclick=()=>leave()
 function leave(){
  if(!layer.hidden)return;
  if(bus.isCampaign()){view=-1;show('map')}else show('home')
 }
 function result(win,summary){
  if(panel!==''||!bus.isCampaign()||!['first','second'].includes(data.at))return
  idx=0
  if(win){
   data.won++;data.kills+=summary.kills;data.best=Math.max(data.best,summary.combo)
   recap='击退 '+summary.kills+' 人　·　最高 '+summary.combo+' 连击　·　'+summary.reward
   persist(data.at==='first'?'half':'after');show(data.at)
  }else{
   data.rests++;save();lossText=summary.out?'心灯熄灭':'灯火暂歇';show('loss')
  }
 }
 bus.volume(muted);show('home')
 return {leave,result,saveGear:save,bindPath(id){
  if(data.path||!bus.isCampaign()||![1,2,3].includes(id))return
  data.path=id;save()
 },found(n){return data.lights.includes(n)},collect(n){if(!data.lights.includes(n)){data.lights.push(n);save()}return data.lights.length},get page(){return panel},get blocked(){return !layer.hidden},get save(){return data}}
}

