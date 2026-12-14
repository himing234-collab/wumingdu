import {ink,black,coal,ash,paper,silver} from './ink'
const {sin,cos,abs}=Math
const jade='#eae5d8',light='#f6f1e4',shadow='#83837d'
// Mounted to the neck. Coordinates are in 1/1000 of a world unit.
export function portrait(g,head,a,tilt,t,wind){
 const {cut,dot,fill,path,line}=ink(g),ca=cos(a),sa=sin(a),dir=ca<0?-1:1
 let prof=abs(ca),front=Math.max(0,sa),up=sin(tilt),back=Math.max(0,-sa)
 g.save()
 g.translate(...head);g.scale(dir*.001,.001)
 g.rotate(.148+.084*wind-.026*front)
 const flutter=sin(t*6),k=-prof*75-13,ky=-121-13*up
 // Tied hair and a pair of loose, tapering locks.
 g.save();g.translate(k,ky-10)
 g.rotate(-.21+.084*flutter)
 g.scale(1.05+.32*prof,1.14+up*.16)
 path(black,'M 24 18 Q -25 -28 -74 -2 Q -105 8 -131 -21 Q -104 21 -65 19 Q -21 14 2 50 Z')
 path(black,'M 18 10 Q -53 -92 -130 -53 Q -102 -60 -88 -51 Q -133 -46 -167 -6 Q -99 -41 -76 -16 L -102 -14 Q -36 -8 -16 33 Z')
 cut(ash,[-17,12],[-116,-48],12,0,15)
 cut(silver,[-32,-14],[-113,-51],4,0,12)
 cut(black,[-30,-4],[-183,-30+flutter*18],9,0,44)
 cut(black,[-42,8],[-168,12+flutter*29],7,0,13)
 // A single bright ridge breaks into wind-blown silver brush hairs.
 path('#dddcd5','M 12 -13 Q-38 -90 -109 -45 L-88 -49Q-158 -40 -176 5Q-122 -45 -71 -14L-100 -25L-39 4Z')
 cut('#faf6ea',[-12,-16],[-168,-34+flutter*9],9,0,44)
 cut('#858582',[-24,-11],[-128,-36],12,0,24)
 cut(black,[-11,-13],[-146,-46],6,0,15)
 for(let i=0;i<7;i++)cut(i%2?silver:black,[-42,-10],[-181-i*7,-66+sin(t*7+i)*29],3,0,39-i*5)
 dot(black,[0,-7],45,41)
 cut(silver,[-32,-14],[24,-38],12,1,-8)
 cut(ash,[-38,-29],[17,-44],7,0,-7)
 cut(jade,[-34,16],[24,-10],7,5,-6)
 cut(black,[-33,24],[34,-3],4,3,-7)
 cut(silver,[-97,31],[62,-24],3.5,1)
 dot('#a33521',[-49,17],7)
 g.restore()
 // Three planes of the head: crown, sliver of lit face, cloth mask.
 path(black,'M -103 -12 Q -121 -120 -31 -147 Q 69 -172 107 -80 L 98 -20 L 74 85 L 38 123 L -72 66 Z')
 if(sa>-.75){
  g.save()
  g.translate(45*prof,up*27)
  g.scale(.98-.25*prof,1-up*.26)
  path(shadow,'M -75 -80 L 59 -80 L 73 -22 L 83 1 L 64 55 L 13 81 L -55 39 Z')
  path(jade,'M -27 -67 L 63 -75 L 65 -17 L 79 0 L 56 37 L -11 36 Z')
  path(black,'M -89 -23 Q -10 12 76 -3 L 64 66 L 25 104 L -60 62 Z')
  path('#34363a','M -66 -11 L 68 9 L -16 13 Z M -16 25 L 64 18 L 2 35 Z')
  path(black,'M 0 -51 L 71 -35 L 48 -24 Z M 21 -28 L 65 -29 L 49 -18 Z')
  cut(light,[39,-24],[55,-25],1.9,.5);if(front>.52){path(black,'M -71 -39 L -4 -55 L -43 -23 Z M -66 -24 L -23 -31 L -43 -15 Z')}
  g.restore()
 }
 if(back>.38){
  g.save();g.globalAlpha*=Math.min(1,(back-.38)*3)
  path(black,'M -110 -16 Q -53 -128 91 -100 L 96 75 L 12 107 L -79 85 Z')
  g.restore()
 }
 path(black,'M -104 4 Q -130 -95 -64 -138 Q 37 -206 106 -89 L 132 -63 L 82 -78 L 115 -54 Q 42 -59 15 -93 L 48 -56 L -12 -78 L -26 -2 L -40 -28 L -60 71 L -77 46 L -98 84 Z')
 path('#333539','M -104 -52 Q -33 -182 58 -115 Q 13 -129 -35 -91 L -16 -113 Z')
 path('#a9aaab','M -102 -62 Q-64 -155 14 -147Q73 -142 114 -82Q57 -131 2 -113L21 -122Q-25 -121 -99 -48Z')
 cut('#f7f3e6',[-72,-110],[91,-86],8,0,-35)
 cut(silver,[1,-113],[-85,29],13,1,26)
 cut(jade,[-83,-100],[71,-100],5,0,-38)
 cut(silver,[-64,-103],[14,-88],8,0,-21)
 cut(black,[46,-102],[122,20],15,0,-23)
 cut(black,[-9,-78],[-37,106],17,0,14)
 cut(black,[-28,-44],[-71,111],9,0,18)
 cut(silver,[-36,-78],[-84,93],5,0,16)
 cut(black,[-76,5],[-153,105+flutter*9],17,0,-15)
 cut(ash,[-87,-53],[-80,57],6,0,9)
 if(prof>.35)cut(black,[8,-100],[22,8],8,0,-11)
 if(up>.3){
  g.save();g.globalAlpha*=Math.min(1,(up-.3)*2)
  cut(black,[-71,-73],[93,-1],51,23,-29)
  cut(ash,[-61,-88],[78,-22],11,1,-19)
  g.restore()
 }
 g.restore()
}
