from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,time,json,statistics as st,subprocess,re,traceback
later='later' in sys.argv
if later:saved=Path('src/touch/progress-fixture.json').read_text('utf8')
Path('test-artifacts/touch').mkdir(parents=True,exist_ok=True)
failures=[]
live='live' in sys.argv
root='https://himing234-collab.github.io/wumingdu/ten/' if live else 'https://test.invalid/ten/'
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome',args=['--mute-audio'])
 for i in range(int(sys.argv[1])):
  for m in ['arena','story']:
   A=m=='arena'
   W,H=[(844,390),(667,375),(915,412)][i%3]
   p=b.new_page(viewport=dict(width=H,height=W),has_touch=True,is_mobile=True)
   p.set_default_timeout(32000 if live else 3500)
   if later and not A:p.add_init_script('localStorage.setItem("wmd.ten.recall93.v3.1",'+json.dumps(saved)+')')
   p.on('pageerror',lambda e:print('error',e.message[:80]))
   pending=[]
   def route(r):
    file=r.request.url.split('/')[-1].split('?')[0]
    if file=='ink93.woff2' and i%2==0:pending.append(r);return
    path=Path('docs/ten/'+file)
    if path.is_file():r.fulfill(path=path,headers={'Access-Control-Allow-Origin':'*'})
    else:r.abort()
   if not live:p.route('**/*',route)
   p.add_init_script("""window.logs=[];for(let ev of ['blur','focus','load','visibilitychange','pointerdown','pointercancel','pointerup'])window.addEventListener(ev,e=>logs.push([Math.round(performance.now()),ev,e.target.id||e.target.nodeName,e.pointerId,document.hidden]),true)""")
   if not live:p.add_init_script("""if(top===self){const proto=HTMLIFrameElement.prototype,d=Object.getOwnPropertyDescriptor(proto,'srcdoc');Object.defineProperty(proto,'srcdoc',{...d,set(x){d.set.call(this,x.replace('(()=>{var ','(()=>{window.inspect93=()=>'+(x.includes('id="joy"')?'Y':'Te')+';var '))}})}""")
   try:
    p.goto(root+'mobile.html?qa=focus2',wait_until='domcontentloaded')
    p.set_viewport_size(dict(width=W,height=H))
    p.tap('#'+m)
    f=p.frame_locator('iframe')
    if A:f.locator('#play').tap()
    elif later:
     f.locator('[data-act=resume]').tap();f.locator('[data-act=quests]').tap();f.locator('[data-act="brief:21"]').tap();f.locator('[data-act="fight:21"]').tap()
     if f.locator('#popup[open] [data-act=continue]').count():f.locator('#popup[open] [data-act=continue]').tap()
    else:f.locator('[data-act=new]').tap();f.locator('[data-act="fight:11"]:visible').tap()
    g=p.frames[-1]
    p.wait_for_timeout(250)
    for r in pending:r.fulfill(path='docs/ten/ink93.woff2',content_type='font/woff2')
    p.wait_for_timeout(570)
    print('layers',g.evaluate('document.elementsFromPoint(innerWidth-75,innerHeight-80).map(e=>[e.id,e.className,e.textContent.slice(0,30)])'))
    p.screenshot(path='test-artifacts/touch/touch-'+m+'-'+str(W)+'.png')
    c=p.context.new_cdp_session(p)
    def pt(sel,id):
     box=f.locator(sel).first.bounding_box()
     return dict(id=id,x=box['x']+box['width']/2,y=box['y']+box['height']/2)
    def touch(what,*points):c.send('Input.dispatchTouchEvent',dict(type='touch'+what,touchPoints=list(points)))
    def pos():return g.evaluate('()=>{let y=window.inspect93?.();return y?[+y.p.x.toFixed(3),+y.p.z.toFixed(3),[...y.keys],y.act?.m]:null}')
    joy='#joy' if A else '#stick'
    j=pt(joy,1);v=dict(j,x=j['x']+35)
    k=pt('#key0' if A else '[data-press=KeyJ]:visible',2)
    d=pt('#key6' if A else '[data-press=Space]:visible',3)
    g.evaluate('''()=>{window.times=[];function tick(t){times.push(t);if(times.length<300)requestAnimationFrame(tick)}requestAnimationFrame(tick)}''')
    start=pos()
    touch('Start',j);touch('Move',v);p.wait_for_timeout(280)
    moved=pos()
    touch('Start',v,k);p.wait_for_timeout(145)
    act=pos()
    evidence=g.evaluate('''()=>document.querySelector('#key0')?.textContent||document.querySelector('[data-press=KeyJ]').outerHTML.slice(0,140)''')
    touch('End',k);p.wait_for_timeout(150)
    released=pos()
    stick=g.locator(joy+' > *').first.evaluate('e=>e.style.transform')
    p.wait_for_timeout(430)
    touch('Start',v,d);p.wait_for_timeout(80);touch('End',d);p.wait_for_timeout(65)
    cd=g.locator('#cd6' if A else '[data-press=Space] em').first.text_content()
    touch('End');p.wait_for_timeout(230)
    final=pos()
    rec=g.evaluate('''()=>({frames:times.slice(1).map((t,i)=>Math.round(t-times[i])),events:logs.filter(l=>['pointerdown','pointerup','pointercancel','blur'].includes(l[1])).slice(-10),neutral:document.querySelector('#joy>* ,#stick>*').style.transform})''')
    ms=sorted(rec.pop('frames'))
    q=g.locator('#cd0').text_content() if A else 'lit' in evidence
    assert 'KeyD' in act[2] and ('KeyQ' if A else 'KeyJ') in act[2]
    assert 'KeyD' in released[2] and ('KeyQ' if A else 'KeyJ') not in released[2]
    assert final[2]==[]
    for key,selector in [('KeyJ','#key8' if A else '#pad [data-press=KeyJ]'),('KeyQ','#key0' if A else '#pad [data-press=KeyQ]'),('KeyE','#key1' if A else '#pad [data-press=KeyE]')]:
     if not A and not later and key!='KeyJ':continue
     g.evaluate('''()=>{const d=inspect93();d.skillCD.fill(0);d.act=null;d.p.hp=d.p.full;d.dodge=0}''')
     a=pt(selector,12);j=pt(joy,11);v=dict(j,x=j['x']+30)
     touch('Start',j);touch('Move',v);touch('Start',v,a);p.wait_for_timeout(250)
     held=g.evaluate('''()=>{const d=inspect93();return {keys:[...d.keys],move:d.act?.m,charging:!!d.act?.charging}}''')
     assert 'KeyD' in held['keys'] and key in held['keys'],held
     assert held['move'] is not None,held
     touch('End',a);p.wait_for_timeout(100)
     tail=g.evaluate('''()=>{const d=inspect93();return {keys:[...d.keys],charging:!!d.act?.charging}}''')
     assert 'KeyD' in tail['keys'] and key not in tail['keys'],tail
     if key=='KeyE':assert held['charging'] and not tail['charging']
     touch('End');p.wait_for_timeout(100)
     assert not g.evaluate('[...inspect93().keys]')
     print('PASS',m,W,'move +',key,'release keeps movement',held,flush=True)
    j=pt(joy,21);v=dict(j,x=j['x']+30)
    a=pt('#key8' if A else '#pad [data-press=KeyJ]',22)
    guard=pt('#key7' if A else '#pad [data-press=KeyK]',23)
    touch('Start',j);touch('Move',v);touch('Start',v,a);touch('Start',v,a,guard)
    p.wait_for_timeout(80)
    assert 'KeyD' in g.evaluate('[...inspect93().keys]')
    assert g.evaluate('logs.filter(l=>l[1]==="pointerdown").slice(-3).length')==3
    touch('End',a);p.wait_for_timeout(70)
    assert 'KeyD' in g.evaluate('[...inspect93().keys]') and 'KeyJ' not in g.evaluate('[...inspect93().keys]')
    touch('Cancel');p.wait_for_timeout(120)
    assert not g.evaluate('[...inspect93().keys]')
    print('PASS',m,W,'three fingers and cancel',flush=True)
    g.evaluate("parent.document.querySelector('#drawer').focus()")
    p.wait_for_timeout(100)
    pause=g.locator('#resume' if A else 'button:text-is("继续")').first.is_visible()
    print(m,W,p.evaluate('!!document.fullscreenElement'),'held',act,'moved',start and moved[:2]!=start[:2],'released',released,'reset',final and final[2],stick,cd,'attack',q,'pause',pause,'frame',len(ms),round(st.mean(ms),1),ms[int(len(ms)*.95)],max(ms),sum(x>33 for x in ms),rec["neutral"],rec["events"],flush=True)
   except Exception as e:failures.append(str(e));print('FAIL',str(e)[:165]);traceback.print_exc()
   finally:p.close()


if failures:raise SystemExit(1)
