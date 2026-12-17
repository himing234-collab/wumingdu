(() => {
 if(window.inkTouchLayout)return;window.inkTouchLayout=true;
 const style=document.createElement('style');
 style.textContent=`
 @media (pointer:coarse) and (orientation:landscape){
 :root{--tu:clamp(43px,12vh,72px);--safe-r:max(10px,env(safe-area-inset-right));--safe-l:max(10px,env(safe-area-inset-left))}
 #spells,#pad{display:contents!important}
 #spells button,#pad button,#tools button,#relics button{position:fixed!important;width:var(--tu)!important;height:var(--tu)!important;min-width:0!important;min-height:0!important;max-width:none!important;padding:0!important;border-radius:50%!important;border:1px solid #c9bb8b!important;outline:2px solid #172e30;outline-offset:2px;background:#14282be8!important;color:#fff0bd!important;box-shadow:inset 0 0 0 3px #f2df9a16!important;touch-action:none!important;pointer-events:auto!important;z-index:8;font:22px KaiTi,serif!important}
 #spells button b,#spells button>div,#pad button kbd,#pad button>span,#tools button svg,#tools button b{display:none!important}
 #spells button::after,#pad button::after{content:var(--label);position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;font:clamp(20px,5.6vh,34px) KaiTi,serif}
 #spells button span,#pad button em{position:absolute!important;inset:auto 0 2px!important;font:12px Georgia!important;height:14px!important;background:none!important;color:#ffe4a0;z-index:1;pointer-events:none}
 #spells button.on,#pad button.lit{background:#96502b!important;box-shadow:0 0 12px #ffcc69!important}
 #spells #key8,#pad [data-press=KeyJ]{--label:'斩';width:calc(var(--tu)*1.38)!important;height:calc(var(--tu)*1.38)!important;right:var(--safe-r)!important;bottom:calc(var(--tu)*.65)!important;background:#963a25ed!important}
 #key6,#pad [data-press=Space]{--label:'闪';right:calc(var(--safe-r) + var(--tu)*1.7)!important;bottom:8px!important}
 #key7,#pad [data-press=KeyK]{--label:'挡';right:calc(var(--safe-r) + var(--tu)*1.55)!important;bottom:calc(var(--tu)*1.35)!important}
 #key2,#pad [data-press=KeyR]{--label:'魂';right:calc(var(--safe-r) + var(--tu)*2.8)!important;bottom:calc(var(--tu)*.7)!important}
 #key0,#pad [data-press=KeyQ]{--label:'突';right:var(--safe-r)!important;bottom:calc(var(--tu)*2.2)!important}
 #key1,#pad [data-press=KeyE]{--label:'蓄';right:calc(var(--safe-r) + var(--tu)*1.25)!important;bottom:calc(var(--tu)*2.6)!important}
 #key3,#pad [data-press=KeyF]{--label:'绝';right:calc(var(--safe-r) + var(--tu)*2.5)!important;bottom:calc(var(--tu)*2)!important}
 #key4,#pad [data-press=KeyG]{--label:'门派';right:calc(var(--safe-r) + var(--tu)*2.8)!important;bottom:calc(var(--tu)*3.3)!important}
 #key5{--label:'修罗';left:calc(var(--safe-l) + var(--tu)*2.4)!important;right:auto!important;bottom:8px!important}
 #joy,#stick{display:grid!important;position:fixed!important;left:calc(var(--safe-l) + 8px)!important;bottom:calc(var(--tu)*1.5)!important;width:calc(var(--tu)*2.5)!important;height:calc(var(--tu)*2.5)!important;border-radius:50%;border:1px solid #dacfa690!important;background:#18313455!important;touch-action:none!important;z-index:8;pointer-events:auto!important}
 #joy>*,#stick>*{pointer-events:none!important}
 #duplex,#tools{position:static!important;pointer-events:none!important}
 #tools #swapHand{left:var(--safe-l)!important;right:auto!important;bottom:8px!important}
 #tools #buffSlot{left:calc(var(--safe-l) + var(--tu)*1.2)!important;right:auto!important;bottom:8px!important}
 #tools #pill{left:calc(var(--safe-l) + var(--tu)*3.6)!important;right:auto!important;bottom:8px!important}
 #tools button span{font:14px KaiTi,serif!important;display:block!important;max-width:100%;line-height:1.1!important;padding:3px;pointer-events:none}
 #relics #relic{left:calc(var(--safe-l) + var(--tu)*4.8)!important;right:auto!important;bottom:8px!important;font-size:12px!important}
 #relics #turnRelic{left:calc(var(--safe-l) + var(--tu)*6)!important;right:auto!important;bottom:8px!important;font-size:12px!important}
 #relics b,#boonText{display:none!important}
 #tools #swapHand span{display:none!important}#swapHand::after{content:"换剑";font:16px KaiTi,serif}#path{position:fixed!important;left:calc(var(--safe-l) + var(--tu)*3)!important;right:auto!important;bottom:calc(var(--tu)*1.3)!important;font-size:14px!important;padding:8px!important}#speak{position:fixed!important;left:50%!important;right:auto!important;bottom:14px!important;transform:translateX(-50%);z-index:7}#tip,#keyguide{display:none!important}#musicBtn{top:auto!important;bottom:calc(var(--tu)*1.15)!important;left:var(--safe-l)!important;transform:none!important}
 }
 `;
 document.head.append(style);
})();const names='少林 武当 丐帮 峨眉 逍遥 天山 大理 星宿 明教'.split(' ');
const q=s=>document.querySelector(s);
const css=document.createElement('style');
css.textContent=`
#cycleClan{display:none}
@media(pointer:coarse) and (orientation:landscape){
#cycleClan:not([hidden]){display:block}
#tools #cycleClan,#tools #pill,#relics #relic,#relics #turnRelic,#spells #key5,#tools #swapHand,#tools #buffSlot{
 left:calc(var(--safe-l) + var(--slot)*var(--tu)*1.23)!important;bottom:10px!important;right:auto!important;
 font:clamp(14px,4vh,21px) KaiTi,serif!important;white-space:nowrap;overflow:hidden}
#tools #cycleClan{border-color:#edcc85!important;background:#234842!important}
#tools #buffSlot span{font-size:13px!important;white-space:normal}
#tools #pill,#relics #relic,#relics #turnRelic{left:calc(var(--safe-l) + (3.32 + var(--extra)*1.26)*var(--tu))!important;bottom:calc(var(--tu)*1.55)!important;font-size:12px!important;white-space:normal;background:#102427bb!important}
#tools #pill{--extra:0}#relics #relic{--extra:1}#relics #turnRelic{--extra:2}
#hud #path{bottom:calc(var(--tu)*2.8)!important}
#spells #key4::after,#pad [data-press=KeyG]::after{content:attr(data-school);font-size:clamp(15px,4vh,24px)}
#spells #key8::after,#pad [data-press=KeyJ]::after{font-size:calc(var(--tu)*.78)}
#spells #key5::after{font-size:clamp(14px,4vh,21px)}
#cycleClan:active{filter:brightness(1.6)}
}
`;
document.head.append(css);
function read(){
 const [d,r]=window.handState?.()||[];
 if(!d)return [];
 const ids=names.map((_,i)=>i).filter(i=>!r||Object.hasOwn(r.won,'c'+i));
 return [d,r,ids]
}
function swap(){
 const [d,r,ids]=read();
 if(!d||ids.length<2||d.six||d.act?.m===9||d.locked)return;
 d.clan=ids[(ids.indexOf(d.clan)+1)%ids.length];
 if(r){d.kit.veteran=r.proven.includes(d.clan);d.ownClan=d.id==='c'+d.clan&&r.clan===d.clan;d.shownSword=-2}
 d.note?.('换派 · '+names[d.clan],1);
 update()
}
function update(){
 if(!matchMedia('(pointer:coarse) and (orientation:landscape)').matches)return;
 const tools=q('#tools'),[d,r,ids]=read();
 if(!tools||!d)return;
 let b=q('#cycleClan');
 if(!b){b=document.createElement('button');b.id='cycleClan';b.textContent='换派';b.type='button';tools.append(b);
 b.onpointerdown=e=>{e.stopPropagation();e.preventDefault();swap()};
 b.onclick=e=>{e.stopPropagation();if(!e.detail)swap()}}
 b.hidden=!!(ids.length<2||d.clan<0||d.six||d.freeMap||d.locked);
 const g=q('#key4,#pad [data-press=KeyG]');
 if(g)g.dataset.school=d.six?'修罗':names[d.clan]||'门派';
 let i=0;
 for(const el of [q('#swapHand'),q('#buffSlot'),q('#key5'),b])if(el&&!el.hidden)el.style.setProperty('--slot',i++);
}
setInterval(update,160);
