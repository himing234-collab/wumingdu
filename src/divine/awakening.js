// The roster index is the weapon id. Mo Shou keeps the mortal silhouette.
export const incarnation=[
 ['轩辕黄帝','冕旒 · 山河','第五式开天震及身周，追加重击威力'],
 ['玄溟','白发 · 寒潮','普攻凝霜，命中回复气血'],
 ['炎君','赤焰 · 烈锦','三式以上点燃目标，持续灼烧'],
 ['雷岳','铜角 · 玄甲','重招震退并延长敌人硬直'],
 ['北辰','星冠 · 七星','第三式与第五式引星追击另一名敌人'],
 ['铸阳','锻火 · 赤铜','第三式引出一道折返剑轮'],
 ['月魄','弯月 · 紫绡','第二式和末式唤出月影追击'],
 ['赤隐','兜帽 · 朱痕','场上只剩一名敌人时普攻增伤'],
 ['霜华','玉冠 · 飞雪','第五式冰封命中的敌人'],
 ['青岚','斗笠 · 青竹','疾行提速，闪避调息缩短'],
 ['本相','墨衣 · 留白','保持原貌，施展流派霸体']
].map(([name,title,trait])=>({name,title,trait}))
export const FORM_TIME=10
// Only direct normal hits can trigger a passive. Derived hits never re-enter.
export function formContact(d,f,m,angle){
 switch(d.sword){
  case 1:
   f.ice=Math.max(f.ice,1.15);d.p.hp=Math.min(d.p.full,d.p.hp+2);break
  case 2:
   if(m>=2)f.burn=2;break
  case 3:
   if(m>=3){f.stun=Math.max(f.stun,.54);f.wind=0;f.vx*=1.45;f.vz*=1.45}
   break
  case 4:
   if((m===2||m===4)&&d.clock>=(d.nextStar||0)){
    d.nextStar=d.clock+.23
    const other=d.foes.find(e=>e!==f&&e.hp>0)
    if(other)d.after(.08,()=>{
     if(!other.hp)return
     d.push('swing',other,angle+Math.PI,2,.21,.4)
     d.hurtEnemy(other,22,angle,2,.46,'star')
    })
   }
   break
  case 8:
   if(m===4){f.ice=1.7;f.stun=Math.max(f.stun,.82);f.wind=0}
   break
 }
}
// Summons and transformations are independent of the three fighting styles.
export function formCast(d,o,dir,m){
 if(d.sword===5&&m===2)d.wave(o,dir,2,15,3.8,.88,.68,true)
 if(d.sword===6&&(m===1||m===4))d.echo(o,dir,m,16,-1)
}
export function formPower(d,m){
 if(!d.armor||m>4)return 1
 if(d.sword===0&&m===4)return 1.24
 if(d.sword===7&&d.foes.filter(e=>e.hp>0).length===1)return 1.36
 return 1
}
