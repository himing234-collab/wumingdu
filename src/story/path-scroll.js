// One school discipline per run. The view is rebuilt only on a state change.
export const pathNames=['','飞白','破墨','墨骨']
const ways=[
 ['远程','剑气穿阵','每式放出墨弧，穿透沿途敌人。重招飞得更远。'],
 ['近战','折返连斩','贴身命中逐式增伤，第三、五式折返追斩。'],
 ['分身','墨影合击','普攻召影，闪避留影，重招唤出双影夹击。']
]
const signs=[
 '<path d="M4 36Q42 22 32 9Q43 21 22 31L28 30Q19 35 4 36M9 31Q33 22 29 12Q33 22 9 31M3 25Q23 18 23 9Q28 19 3 25"/><circle cx="38" cy="9" r="1.6"/><circle cx="7" cy="38" r="1"/>',
 '<path d="M3 31L32 8 27 24 41 20 19 37 24 25 12 31 26 17 4 35 18 22ZM12 14L23 10 6 19Z"/><circle cx="9" cy="36" r="1.5"/>',
 '<path d="M3 32Q14 22 10 15Q6 8 12 6Q20 8 17 16L20 21 16 30 15 23 7 34ZM26 26L32 15Q28 11 32 7Q38 4 39 12L36 16 42 31 35 25 35 34ZM9 40L19 27Q16 21 21 17Q30 15 27 27L34 39 23 34Z"/>'
]
export function pathScroll(hud,pick){
 const pane=document.createElement('aside')
 pane.id='pathScroll';hud.append(pane)
 const icon=i=>'<svg viewBox="0 0 44 44" aria-hidden="true">'+signs[i-1]+'</svg>'
 const buttons=ways.map(([name,style,desc],i)=>'<button data-discipline="'+(i+1)+'" title="'+desc+'" aria-label="'+pathNames[i+1]+'　'+desc+'">'+icon(i+1)+'<strong>'+pathNames[i+1]+'</strong><span>'+style+'</span><kbd>'+(i+7)+'</kbd></button>').join('')
 pane.innerHTML='<button class="pathTop" aria-expanded="false"></button><div class="pathLeaf" hidden><p></p><div>'+buttons+'</div><small></small></div>'
 const top=pane.firstChild,leaf=pane.lastChild,info=leaf.querySelector('small'),opt=leaf.querySelector('div'),legend=leaf.querySelector('p')
 let chosen=-1,prior='',open=false,group=false,preview=false
 function toggle(v){
  open=v;leaf.hidden=!open;top.setAttribute('aria-expanded',String(open))
  pane.classList.toggle('unrolled',open)
 }
 function show(id,campaign,phase,demo){
  if(prior===phase&&chosen===id&&group===campaign&&preview===demo)return
  preview=demo;pane.classList.toggle('playing',phase==='running')
  prior=phase;chosen=id;group=campaign
  pane.hidden=!!demo||!['ready','running'].includes(phase)
  pane.classList.toggle('bound',!!id)
  top.innerHTML=(id?icon(id)+'<b>'+pathNames[id]+'</b><span>'+ways[id-1][1]+'</span>':'门派进化')+'<i></i>'
  opt.hidden=!!id
  legend.textContent=campaign?(id?'本轮已定 · 新开主线可重选':'三选一 · 本轮主线锁定'):(id?'本场已定 · 重开可重选':'三选一 · 本场锁定')
  info.textContent=id?ways[id-1][2]:''
  toggle(!id&&!demo&&phase==='ready'&&innerWidth>=850&&innerHeight>=520)
 }
 top.onclick=()=>toggle(!open)
 opt.onclick=e=>{const b=e.target.closest('[data-discipline]');if(b&&!chosen)pick(Number(b.dataset.discipline))}
 return {show,toggle}
}
