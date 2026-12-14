// A self-contained modal. The game owns its clock and key bindings.
export function setupFeel(apply) {
  const defaults = { quality: 'auto', shake: 30, ink: 75, trail: 70, stats: false };
  const storageKey = 'wu-ming-du.bamboo.feel.1';
  const modes = [['auto','自动'],['fast','流畅'],['fine','精细']];
  const ranges = [['shake','镜头震动'],['ink','墨点密度'],['trail','招式拖尾']];
  const settings = {...defaults};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (modes.some(([k]) => k === saved?.quality)) settings.quality = saved.quality;
    for (const [k] of ranges) {
      if (Number.isFinite(saved?.[k])) settings[k] = Math.max(0,Math.min(100,Math.round(saved[k])));
    }
    settings.stats = saved?.stats === true;
  } catch {}

  const style = document.createElement('style');
  style.textContent = `
    #feelPanel{--brush:STKaiti,KaiTi,serif;--accent:#8e3225;--ink:#1f2b27;padding:0;max-width:94vw;width:26em;max-height:94dvh;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;background:#f6f3eb;color:var(--ink);border:0;border-top:4px solid var(--ink);box-shadow:0 10px 60px #10151152;font:clamp(14px,1.15vw,17px) "Microsoft YaHei",sans-serif}
    #feelPanel::backdrop{background:#17201d66}
    #feelPanel .feelInner{padding:1.3em 1.65em 1.5em}
    #feelPanel :is(header,footer,.feelCheck){display:flex;align-items:center;justify-content:space-between;gap:.8em}
    #feelPanel header{margin-bottom:1em}
    #feelPanel h2{margin:0;font:bold 1.72em var(--brush);letter-spacing:.04em}
    #feelPanel h2:before{content:'渡';font:normal .66em var(--brush);display:inline-block;vertical-align:.14em;color:#fff9e7;background:var(--accent);padding:.21em;border:3px double #eee6d5;margin-right:.46em;transform:rotate(-4deg)}
    #feelPanel button{touch-action:manipulation}
    #feelPanel header button{height:1.45em;width:1.45em;font:1.65em Georgia}
    #feelPanel header button:hover{color:var(--accent)}
    #feelPanel .feelRange,#feelPanel .feelModes{display:grid;grid-template-columns:4.6em minmax(0,1fr) 2.4em;align-items:center;gap:.65em;min-height:3.1em}
    #feelPanel .feelModes{margin-bottom:.5em}
    #feelPanel .feelModes div{grid-column:2/-1;display:flex;gap:4px}
    #feelPanel .feelModes button{flex:1;border:1px solid #29363255;padding:.58em .1em;font:bold 1.1em var(--brush)}
    #feelPanel .feelModes button[aria-pressed=true],#feelPanel .feelDone{background:var(--ink);color:#fffbee}
    #feelPanel input{accent-color:var(--accent);cursor:pointer}
    #feelPanel input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
    #feelPanel input[type=range]{margin:0;width:100%;height:2.25em;min-width:0;touch-action:none}
    #feelPanel output{font:1.09em Georgia;text-align:right;color:var(--accent);font-variant-numeric:tabular-nums}
    #feelPanel .feelCheck{min-height:3.2em;border-top:1px solid #272e2630;margin-top:.45em;cursor:pointer}
    #feelPanel .feelCheck kbd{color:#60645c;font: .85em Georgia;border:1px solid #51595055;padding:.16em .52em;margin-left:.5em}
    #feelPanel input[type=checkbox]{margin:0;width:1.32em;height:1.32em}
    #feelPanel footer{margin-top:.8em}
    #feelPanel footer button{border:1px solid #29363288;flex:1;padding:.66em;font:1.1em var(--brush)}
    #feelPanel :is(footer,.feelModes) button:hover{border-color:var(--accent)}
    @media(max-height:490px){#feelPanel .feelInner{padding:.55em 1.2em .95em}#feelPanel header,#feelPanel .feelModes{margin-bottom:.22em}#feelPanel :is(.feelRange,.feelCheck){min-height:2.58em}#feelPanel footer{margin-top:.25em}}
    @media(min-aspect-ratio:1/1) and (min-width:801px) and (max-width:1060px){#hud nav button{padding-inline:.9em}#hud .menu{gap:.34em}}
    @media(min-aspect-ratio:1/1) and (max-width:740px){#hud nav button{padding-inline:.52em}#hud .menu{right:1%}#hud #brand i{display:none}}
    @media(min-aspect-ratio:1/1) and (max-width:598px){#hud #brand{display:none}#hud nav{left:1.5%;transform:none}}
    @media(max-width:352px){#hud nav button{font-size:1em;padding-inline:.37em}#hud .menu{gap:.1em}#hud .menu button{padding-inline:.15em}}
  `;
  document.head.appendChild(style);
  const openBtn = document.createElement('button');
  openBtn.id = 'feelBtn';
  openBtn.textContent = '调校';
  openBtn.title = '画质与打击反馈';
  openBtn.setAttribute('aria-haspopup','dialog');
  openBtn.setAttribute('aria-controls','feelPanel');
  document.querySelector('.menu').prepend(openBtn);

  const dialog = document.createElement('dialog');
  dialog.id = 'feelPanel';
  dialog.setAttribute('aria-labelledby','feelTitle');
  dialog.innerHTML = `<div class="feelInner">
    <header><h2 id="feelTitle">画面调校</h2><button aria-label="关闭" type="button">×</button></header>
    <div class="feelModes"><span>画质</span><div role="group" aria-label="画质">
    ${modes.map(([k,v])=>`<button type="button" data-quality="${k}">${v}</button>`).join('')}</div></div>
    ${ranges.map(([k,v])=>`<label class="feelRange"><span>${v}</span><input type="range" id="feel-${k}" min="0" max="100" step="1" aria-label="${v}"><output for="feel-${k}"></output></label>`).join('')}
    <label class="feelCheck"><span>显示帧率<kbd>F</kbd></span><input type="checkbox" aria-label="显示帧率"></label>
    <footer><button type="button" class="feelDefault">恢复默认</button><button type="button" class="feelDone">完成</button></footer></div>`;
  document.body.appendChild(dialog);
  const find = s => dialog.querySelector(s);
  const qualityButtons = dialog.querySelectorAll('[data-quality]');
  const sliders = ranges.map(([k])=>[k,find('#feel-'+k),find('output[for=feel-'+k+']')]);
  const check = find('input[type=checkbox]');
  function save(){
    try { localStorage.setItem(storageKey,JSON.stringify(settings)); } catch {}
  }
  function sync(write=true){
    for (const b of qualityButtons) b.setAttribute('aria-pressed',String(b.dataset.quality===settings.quality));
    for (const [k,input,output] of sliders) {
      if (input.valueAsNumber!==settings[k]) input.valueAsNumber=settings[k];
      output.value=settings[k];
    }
    check.checked=settings.stats;
    apply({...settings});
    if(write)save();
  }
  for (const button of qualityButtons) button.onclick=()=>{settings.quality=button.dataset.quality;sync()};
  for (const [k,input,output] of sliders){
    input.oninput=()=>{settings[k]=input.valueAsNumber;output.value=settings[k];apply({...settings})};
    input.onchange=save;
  }
  check.onchange=()=>{settings.stats=check.checked;sync()};
  find('.feelDefault').onclick=()=>{Object.assign(settings,defaults);sync()};
  const close=()=>{if(dialog.open)dialog.close()};
  const toggle=()=>{if(dialog.open)close();else{dialog.showModal();dialog.scrollTop=0}};
  dialog.addEventListener('close',save);
  dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
  openBtn.onclick=toggle;
  find('header button').onclick=find('.feelDone').onclick=close;
  sync(false);
  return {toggle,close,isOpen:()=>dialog.open,toggleStats(){settings.stats=!settings.stats;sync()}};
}
