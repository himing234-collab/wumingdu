// Bake narrow ramps and small radial washes once. These never require a
// readback or gradient shader to be created on the presentation canvas.
export function wash(stops,shape='vertical'){
 if(typeof document==='undefined')return null
 const image=document.createElement('canvas')
 const flat=shape==='horizontal',radial=shape==='radial'
 const w=image.width=flat||shape==='sun'?256:radial?160:4
 const h=image.height=flat?4:radial?160:256
 const g=image.getContext('2d',{willReadFrequently:true})
 const grad=radial?g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2):g.createLinearGradient(0,0,flat?w:0,flat?0:h)
 for(const [age,c] of stops)grad.addColorStop(age,c)
 g.fillStyle=grad
 if(shape==='sun'){
  g.beginPath();g.arc(w/2,h/2,w*.455,0,Math.PI*2);g.fill()
 }else g.fillRect(0,0,w,h)
 return image
}
