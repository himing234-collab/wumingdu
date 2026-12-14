"""After node build.mjs, run python sect_test.py. Uses only the adjacent QA build."""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright

CHECKS=r"""()=>{
 const {stop,get,draw,equip,enroll,key,keys,step}=qa;
 stop();
 const info={schools:0,loadouts:0,ultimates:0,trials:0,unlocks:0}, bad=[];
 let count=0,tag='',h,foes,s,enemy,positions;
 const names=['少林','武当','丐帮','峨眉','逍遥','天山','大理','星宿','明教'];
 const active=['镇潮钟','镜湖','过街风','照雪台','移花局','雪过关','落星指','寄萤','照夜火'];
 const ult=['众生渡','两仪归流','千门宴','一夜花开','山河入袖','无人峰','天南列宿','百草夜行','长昼'];
 const colors=['玄','玄','风','寒','风','寒','雷','蚀','炎'];
 function check(test,actual,expected){
  count++;
  if(JSON.stringify(actual)!==JSON.stringify(expected))bad.push({tag,test,actual,expected})
 }
 const tap=k=>{key('Key'+k);keys.delete('Key'+k)};
 const hp=6000,sta=800;
 function pin(){
  for(let i=0;i<positions.length;i++){
   const e=foes[i],q=positions[i];
   e.p.set(q[0],0,q[1]);e.stand?.copy(e.p);e.kick.setScalar(0);
   if(e.hp>0){e.a='hurt';e.t=0;e.dur=99}
  }
 }
 function play(ticks,render=false){
  for(let i=0;i<ticks;i++){
   pin();step(1/120);
   if(render&&(i===0||i===17||i===32||i===ticks-1))draw(1/60)
  }
 }
 function begin(idx,evolved=false,points=[[0,-2.8]],mode=3){
  equip(3,0,mode);
  if(mode===3&&!get().foes.length)tap('T');
  enroll(idx,0,evolved);
  const data=get();h=data.hero;foes=data.foes;enemy=foes[0];s=data.sect;positions=points;
  if(!enemy)throw Error('No test target');
  h.p.set(0,0,0);h.prev.copy(h.p);h.d.set(0,0,-1);h.qi=35;h.energy=0;
  foes.forEach((e,i)=>{
    e.max=hp;e.hp=i<points.length?hp:0;
    e.sta=e.original=sta;e.broken=0
  });
  pin();draw(0)
 }
 for(let i=0;i<9;i++){
  info.schools++;
  for(let rank=0;rank<2;rank++){
   info.loadouts++;
   tag=names[i]+(rank?' 进阶':' 基础');
   begin(i,!!rank,i===2?[[0,-2.8],[.87,-3.5],[-.92,-3.9]]:undefined);
   check('identity',[get().master,h.max,s.cd,s.trialWon,get().ranks[i]],[i,i===0?1200:1000,0,false,false]);
   check('panel',['schoolName','secretName'].map(j=>document.getElementById(j).textContent),[active[i],ult[i]]);
   if(i===6){tap('D');play(246)}
   enemy.branded=get().elapsed+3;enemy.hue=colors[i];
   tap('N');
   check('cooldown',s.cd,[12,9,8,10,8.5,8,9,11,8][i]);
   check('followup',s.active,i===4||i===8);
   play(52,true);
   check('activeDamage',hp-enemy.hp,[110,85,145,115,100,130,178,95,155][i]);
   check('stamp',[enemy.branded,h.qi],[0,i===2?68:50]);
   if(i===0){
     check('mitigation',s.incoming(enemy,100),70);
     h.hp=970;play(435);
     check('bellHeal',h.hp,rank?1090:970);
     s.guard(enemy);s.guard(enemy);check('guardRefund',h.qi,62)
   }else if(i===1){
     check('guardExtension',s.guardBonus,.07);
     check('mirror',s.incoming(enemy,160),0);
     check('reply',hp-enemy.hp,255);
     check('stillwater',s.incoming(enemy,160),rank?0:160);
     check('stillwaterUsed',s.incoming(enemy,160),160);
     s.mark(enemy);check('posture',sta-enemy.sta,22)
   }else if(i===2){
     check('windSpeed',Math.round(s.stride()*1000),rank?1375:1100);
     check('dash',h.p.z<-4,true)
   }else if(i===3){
     check('petalShield',s.shield,rank?120:0);
     check('mercy',[s.incoming(enemy,1500),h.hp],[0,1]);
     check('once',s.incoming(enemy,1500),1500)
   }else if(i===4){
     const old=h.p.clone();tap('N');check('return',h.p.distanceTo(old)>2,true);
     h.p.copy(old);play(2);
     check('frameWard',s.shield,rank?100:0)
   }else if(i===5){
     enemy.cd=0;s.perfect();play(2);check('fog',s.hidden,true);
     check('decoy',enemy.cd>0,!!rank);
     check('bonus',s.beforeHit(enemy,100),135);check('revealed',s.hidden,false)
   }else if(i===6){
     const a=foes[1];enemy.hp=0;a.hp=hp;a.p.copy(enemy.p);a.stand.copy(a.p);play(2);
     s.mark(a);check('starJump',sta-a.sta,rank?10:0)
   }else if(i===7){
     enemy.lastDamage=4;play(440);check('loneTarget',sta-enemy.sta,rank?22:10)
   }else{
     tap('N');check('fire',h.hp,900);
     s.perfect();check('flameHeal',h.hp,rank?980:900)
   }
   check('trial',s.trialWon,true);info.trials++;
   const n=get().hits;
   tap('N');check('cooldownReject',[get().hits,s.active],[n,false]);
   check('practiceCannotUnlock',get().ranks[i],false);
   begin(i,!!rank);h.energy=99;
   tap('O');check('notEnough',[h.energy,h.supers],[99,0]);
   h.energy=100;
   enemy.branded=8;enemy.hue=colors[i];
   tap('O');check('consumed',[h.energy,h.supers],[0,1]);
   play(i===7?559:120,true);
   check('ultimateDamage',hp-enemy.hp,[280,380,285,300,370,400,390,350,335][i]);
   check('noSecondarySpend',[h.energy,h.qi,enemy.branded],[0,35,8]);
   info.ultimates++;
   if(i===0)check('guardShield',s.shield,240);
   begin(i,!!rank);
   check('reset',[s.cd,s.shield,s.trialWon,s.hidden,s.source],[0,0,false,false,''])
  }
 }
 // Cross-colour borrowing affects posture, never energy. Use a real heavy and N.
 tag='异印';
 begin(2);h.qi=40;tap('K');play(96);
 check('heavyStamp',[enemy.branded>get().elapsed,enemy.hue!==colors[2]],[true,true]);
 const previous=enemy.sta,q0=h.qi;
 tap('N');play(52);
 check('crossColour',[enemy.branded,previous-enemy.sta,h.qi],[0,22,q0]);
 // Re-run all nine trials in a scoring arena. Pin the opposition until the
 // first decisive exchange, leaving victory resolution and rewards untouched.
 for(let i=0;i<9;i++){
   tag=names[i]+' · 胜利';
   begin(i,false,i===2?[[0,-2.8],[.87,-3.5],[-.92,-3.9]]:undefined,0);
   if(i===6){tap('D');play(246)}
   tap('N');play(51);
   if(i===1)s.incoming(enemy,84);
   if(i===4||i===8)tap('N');
   check('trialBeforeVictory',[s.trialWon,get().ranks[i]],[true,false]);
   h.energy=100;h.p.set(0,0,0);
   for(const e of foes)if(e.hp)e.hp=1;
   tap('O');play(400);
   check('rank',[get().state,get().ranks[i]],['end',true]);
   if(get().ranks[i])info.unlocks++
 }
 tag='散人';
 begin(-1);s.protect(100,4);check('dodgeWard',[s.incoming(enemy,80),s.shield],[0,20]);
 check('noSchool',[s.cast(),s.cast(true),h.max],[false,false,1000]);
 return {count,bad,info}
}"""

if __name__=='__main__':
    flags=['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer',
           '--force_high_performance_gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
    errors=[]
    with sync_playwright() as runner:
        browser=runner.chromium.launch(args=flags)
        tab=browser.new_page(viewport=dict(width=1280,height=720))
        tab.on('pageerror',lambda ex:errors.append(str(ex)))
        tab.on('console',lambda msg:errors.append(msg.text[:320]) if msg.type=='error' else None)
        tab.goto(Path(__file__).with_name('silktest.html').resolve().as_uri())
        tab.wait_for_function('window.qa?.enroll!==undefined',timeout=14000)
        result=tab.evaluate(CHECKS)
        browser.close()
    result['errors']=errors
    print(json.dumps(result,ensure_ascii=False))
    sys.exit(int(bool(errors or result['bad'])))


