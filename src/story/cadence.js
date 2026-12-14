// Combat and collision use uninterrupted fixed ticks. Only the striking pose
// stays on its keyed contact frame. Release time is part of the original move.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
export function bindContact(h,e,stage,dir,pigment,at){
 const span=Math.min((h.dur-at)*.31,[2,2,3,4,5][stage]/120)
 h.accent={a:h.a,t:at,span,e,dir,color:pigment,stage}
}
export function contactAge(h,age){
 const c=h.accent
 if(!c||c.a!==h.a||!h.hit||age<c.t)return age
 const rest=h.dur-c.t
 const u=Math.max(0,(age-c.t-c.span)/(rest-c.span))
 return c.t+rest*u*(.76+.24*u)
}
// Ink splits at one central point, regardless of the number of secondary hits.
export function fracture(ctx,screen,h,unit,settings){
 const c=h.accent
 if(!c||c.a!==h.a||!h.hit||reduced.matches||!settings.ink)return
 const age=h.t-c.t,life=.064+.009*c.stage
 if(age<0||age>life)return
 const [x,y,z]=screen(c.e.at,1.22*c.e.size)
 if(z<0||z>1)return
 const [a,b]=screen(h.at,1.15)
 const r=age/life,k=unit*(.66+c.stage*.085)*(.86+.68*r)
 ctx.save()
 ctx.translate(x,y);ctx.rotate(Math.atan2(y-b,x-a)+.59*c.dir)
 ctx.scale(k,k);ctx.globalAlpha=Math.min(1,settings.ink/40)*(1-r*r)
 function brush(q,length,w,start,color){
  ctx.save();ctx.rotate(q);ctx.fillStyle=color
  ctx.beginPath();ctx.moveTo(start,0);ctx.lineTo(start+length*.18,w)
  ctx.lineTo(start+length*.54,w*.3);ctx.lineTo(start+length,0)
  ctx.lineTo(start+length*.28,-w*.8);ctx.closePath();ctx.fill();ctx.restore()
 }
 const ink='#161c20',paper='#fff9e3'
 brush(0,72,7,1,ink);brush(3.16,44,5,1,ink)
 brush(-.04,93,3.8,0,paper);brush(3.13,56,2,0,paper)
 brush(-1.48,42,3,3,ink);brush(1.71,56,4,2,c.color)
 brush(1.68,53,2,0,paper);brush(-1.45,40,2,0,paper)
 brush(.2,18,2,44+30*r,c.color);brush(-.2,11,1.8,40+22*r,ink)
 brush(2.98,20,2,26+24*r,c.color)
 ctx.restore()
}
