import {rig} from './rig'
import {paint} from './paint'
import {swords} from './catalog'
import {incarnation} from './awakening'

// Draw with the same rig as the arena. The book is rendered once on demand.
export function makeBook(host,onPick){
 let ready=false
 const tiles=incarnation.slice(0,10).map((form,i)=>{
  const btn=document.createElement('button'),blade=swords[i]
  btn.style.setProperty('--hue',blade.color)
  btn.innerHTML='<span>'+blade.name+'</span><canvas width=432 height=394></canvas><b>'+form.name+'</b><small>'+form.trait+'</small>'
  btn.title=blade.name+' · '+form.title+'，进入化身试招'
  btn.onclick=()=>onPick(i);host.append(btn)
  return btn
 })
 return (selected)=>{
  tiles.forEach((b,i)=>b.classList.toggle('chosen',selected===i))
  if(ready)return
  const seed=125
  for(const [i,btn] of tiles.entries()){
   let g=btn.querySelector('canvas').getContext('2d',{willReadFrequently:true})
   const cx=263,cy=350,k=.83+i*.018
   g.save();g.translate(cx,221)
   let hue=swords[i].color
   let wash=g.createRadialGradient(0,0,15,0,0,164)
   wash.addColorStop(0,hue+'36');wash.addColorStop(.7,hue+'11');wash.addColorStop(1,hue+'00')
   g.fillStyle=wash;g.fillRect(-186,-186,372,372)
   g.strokeStyle=hue+'65';g.lineWidth=1.55;g.beginPath();g.arc(0,0,127,.25,5.6);g.stroke()
   for(let j=0;j<15;j++){
    const t=j*1.033+seed*i,r=129+Math.sin(j*4.95)*16
    g.fillStyle=hue+(j%3?'92':'b9');g.beginPath()
    g.ellipse(Math.cos(t)*r,Math.sin(t)*r,1.8+1.2*Math.cos(t),1.2,t,0,6.29);g.fill()
   }
   g.restore()
   paint(g,rig(-1,0,k),cx,cy,148,.29,.395,k,false,[],1,false,0,.38,0,
      {sword:i,school:1,divine:i,divineTime:1.6})
  }
  ready=true
 }
}
