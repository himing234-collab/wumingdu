// Original illustrated relics. All coordinates are in the scroll's local space.
// IDs are per impression so the same sword can appear twice in one dialog.
let impression=0;
const palettes=[
 // blade shadow, middle, high, trim shadow, trim middle, trim high, silk, jewel
 '432113 996224 f2c455 48260e db9234 ffe598 67271c d8441b', // 轩辕
 '061832 104784 43d2ff 332436 bf8e53 fff4aa 122950 1db8ff', // 湛卢
 '340d1a 911628 f45b2c 381818 c99047 ffe6a2 44101c f33522', // 赤霄
 '161922 475269 b3bfcc 39271c a27a42 f4d69c 282330 d99938', // 泰阿
 '19153d 41337d 9993df 472618 ce9445 ffe6a4 27183d eaa530', // 七星龙渊
 '15251f 24675b 87c389 252a1d ad8343 fdd390 29332c 38bd94', // 干将
 '1b132c 562c62 ef9cb1 1f2722 988458 e7c887 35273c e177ab', // 莫邪
 '171218 4c4953 b8aeab 1a1a20 8a8083 f8daba 390d1d b71935', // 鱼肠
 '254467 73b7d0 d6f8ff 203143 8aadc7 f7fdff 305879 5cb4fb', // 纯钧
 '07332e 158366 94f3c6 182d29 74a98f f4e5a8 164337 37e3a7'  // 承影
];
export function plate(i){
 if(!Number.isInteger(i)||!palettes[i]) return '';
 const uid='wmj'+(++impression)+'-';
 const id=k=>'url(#'+uid+k+')', rep=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('');
 const [shade,tone,light,bronze,ochre,leaf,silk,jade]=palettes[i].split(' ').map(hex=>'#'+hex);
 const ink='#16161a',white='#fffef3',gold=id('g'),metal=id('m'),mirror=id('v'),gem=id('j'),shine=id('s');
 const p=(d,f,edge='',w=1,o=1)=>'<path d="'+d+'" fill="'+f+'"'+(edge?' stroke="'+edge+'" stroke-width="'+w+'"':'')+(o<1?' opacity="'+o+'"':'')+'/>';
 const l=(d,f,w=1,o=1)=>p(d,'none',f,w,o);
 const g=(tr,c)=>'<g transform="'+tr+'">'+c+'</g>';
 const at=(x,y,c,s=1)=>g('translate('+x+' '+y+') scale('+s+')',c);
 const pair=c=>c+g('scale(1 -1)',c);
 const dot=(x,y,r,f,edge='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
 const lozenge=(x,y,a,b,f,edge='',w=1)=>at(x,y,p('M-'+a+' 0L0 -'+b+' '+a+' 0 0 '+b+'Z',f,edge,w));
 const star=(x,y,s)=>at(x,y,p('M0-14Q1-1 22 0Q1 1 0 14Q-1 1-22 0Q-1-1 0-14Z',white),s);
 const pearl=(x,y,r)=>at(x,y,dot(0,0,10,gold,ink,.9)+dot(0,0,7.2,gem,bronze,1.4)+dot(-2,-3,2.1,white),r/10);
 const heart=(x,y,s=1)=>at(x,y,lozenge(0,0,28,19,gold,ink,1.8)+lozenge(0,0,21,14,gem,bronze,1.9)+p('M-18 0L0-12 10-5 0-7Z',white,'',0,.74)+p('M-18 0L0 12 10 5 2 6Z',shade,'',0,.58)+star(0,-10,.58),s);
 const cut=(d)=>p(d,gold,ink,2.3);
 const stops=colors=>colors.split(' ').map((v,k,a)=>{let [f,o]=v.split('/');return '<stop offset="'+k/(a.length-1)+'" stop-color="'+f+'"'+(o?' stop-opacity="'+o+'"':'')+'/>'}).join('');
 const grad=(k,a,dir='x2="0" y2="1"')=>'<linearGradient id="'+uid+k+'" '+dir+'>'+stops(a)+'</linearGradient>';
 // Each finish has its own reflectance ramp. Copper carries verdigris
 // in its low spots, lacquer has a narrow red reflection, ice a white core.
 const finish=[
  '#804014 #fbc261 #a95d18 #f6c972 #7d4009 #8e500e #edb345 #ffdf86 #783606',
  '#051326 #63bbdc #174791 #09295c #0b1540 #0c6c98 #3baded #c1fcff #102944',
  '#361019 #8d1122 #9b1023 #d23229 #4e0619 #690d1d #bb232c #fc5936 #fff0bf #921919',
  '#212631 #a2a6ab #626470 #c1c5c8 #9a9fa9 #454858 #4d535e #afb5bc #5f6471 #343740',
  '#2b1b22 #cf9453 #2d2355 #23194f #171538 #342376 #564383 #b69672 #151323',
  '#25403c #538576 #a58152 #ad8855 #c18f53 #7f623e #48543c #435d49 #ae9567 #354538',
  '#1d1926 #7e6b4e #635378 #35243f #201a30 #483659 #513e61 #806274 #aa8751 #4a3333',
  '#13141b #655f66 #49454d #211d22 #151213 #1e191e #332c34 #605963 #9c969b #2a252e',
  '#433d5b #a1cde4 #fbfdff #d9f8fa #89acc4 #c8dce7 #eeeef4 #f8fbff #89cddc #35536c',
  '#102b24 #186854 #4aafa0 #2e937f #1c684e #20a585 #6fe3aa #c8ffe0 #2c7d72'
 ][i];
 const mount=[
  [bronze,ochre,leaf,white,leaf,ochre,bronze,ochre,leaf,bronze],
  [bronze,'#c19356','#e6c790','#846543','#dbaf66',white,'#645037'],
  [bronze,'#ffc379','#b16a3f',leaf,'#ec962b','#913413','#cc8928',leaf,bronze],
  ['#3a352c','#a28846','#d1ab59','#66502d','#746955',leaf,bronze],
  ['#6c3b18','#ffc578','#f1ca69','#884320','#713b1f','#e1b559',leaf,bronze],
  ['#204137','#827145','#c19d69','#7a5b37','#437b68','#855634','#97a371','#423624'],
  ['#332725','#bd9870','#625756','#a28057','#c6ae78','#406b62','#5a4435'],
  ['#10080a','#9e928e','#4e4647','#282426','#8f8686','#cdc4bf','#271f24'],
  ['#1a3a4a','#a3c9e6','#f1faff','#608199','#c5ffff','#84c2ca','#f0f6ff','#2d5978'],
  ['#102e24','#59885e','#b3c490','#186353','#195b49','#afb879','#23795c']
 ][i];
 const defs=grad('g',mount.join(' '))+grad('m',finish)+
  (i===9?grad('jade','white white white white/.76 white/.52 white/.14 white/0','x2="1" y2="0"')+'<mask id="'+uid+'veil" maskUnits="userSpaceOnUse" x="180" y="-50" width="727" height="100">'+p('M179-50H900V50H179Z',id('jade'))+'</mask>':'')+
  grad('v',[shade,tone,light,light,tone,shade,tone,light,shade].join(' '),'x2="1" y2=".06"')+
  grad('s',[shade+'/0',tone+'/.1',white+'/.5',white+'/0',shade+'/.4',shade+'/.25',white+'/.7',white+'/0',light+'/.16',white+'/.35',shade+'/0'].join(' '),'x1="0" y1="-.45" x2=".91" y2="1.2"')+
  grad('sleeve',[ink,silk,silk,ink,silk,ink].join(' '))+
  '<radialGradient id="'+uid+'j" cx=".38" cy=".25" r=".8">'+stops([white,jade,jade,shade,ink].join(' '))+'</radialGradient>';
 // Silk cords and mounts
 function grip(){
  const band=x=>at(x,0,cut('M-4-16H4V16H-4Z')+l('M-1-15V15',leaf,1.1,.76));
  const h=[
   // Gold fretwork and a strip of cinnabar.
   ()=>cut('M31-15H184V15H31Z')+p('M44-9H168V9H44Z',bronze)+rep(4,n=>at(46+29*n,0,l('M0 7V-6H24V6H8V-1H17',leaf,2.1)+dot(27,0,1.6,jade)))+band(39)+band(166),
   // Indigo braids alternate with tiny seams of river blue.
   ()=>p('M26-12Q105-15 180-13V13Q101 14 26 12Z',id('sleeve'),ink,2)+rep(8,n=>at(42+n*16,0,p('M0-12L13 0 1 12H9L22 0 9-12Z',tone,ink,1.1)+l('M4-11L16 0 5 11',light,.94,.75)+lozenge(6,0,3,2,leaf)))+band(42)+band(171),
   // Black lacquer with vermilion ribbon.
   ()=>p('M24-14Q98-9 179-14V14Q99 9 24 14Z',id('sleeve'),ink,2)+rep(7,n=>at(33+n*18,0,p('M1 12L15-12H23L10 12Z',tone,ink)+l('M6 11L17-10',light,1.5)))+l('M44-10Q106-6 171-10M45 10Q98 5 172 10',ochre,1.2)+band(35)+band(165)+band(173),
   // A broad octagonal silhouette with alternating raised black iron slats.
   ()=>p('M18-17H185V17H18Z',metal,ink,2.8)+rep(8,n=>at(35+n*16,0,p('M1-15H14V15H1L-1 11V-11Z',shade,ink)+l('M2-11H13M2 8H13',light,.84)+dot(7,1,2.3,n%2?ochre:tone)))+band(32)+band(162)+band(171),
   // Seven small gold studs framed by a woven celestial lattice.
   ()=>p('M22-13L106-11 181-16V16L106 11 22 13Z',id('sleeve'),ink,2.4)+rep(7,n=>at(54+n*18,0,lozenge(0,0,12,11,shade,ochre,1.1)+dot(0,0,3,leaf,bronze,.94)))+band(40)+band(175),
   // Cast copper rings and rows of coiled animal masks.
   ()=>p('M21-17L55-15H136L178-17V17L136 15H55L21 17Z',gold,ink,2)+rep(3,n=>at(50+n*38,0,p('M0-13H32V13H0Z',shade)+pair(l('M2-8L8-4H16V-9H11M20-2L29-8V-3L21 2',light,1.6))+dot(10,0,2,ochre)))+band(42)+band(84)+band(122)+band(164),
   // Curved plumwood with two tendrils of silver wire.
   ()=>p('M25-14Q80-20 164-12L181-13V13L164 12Q91 6 27 14Z',id('sleeve'),ink,2)+rep(4,n=>at(47+n*28,-2,l('M0-11Q14 10 28 10M0 10Q14-11 28-11',ochre,1.4)+dot(14,0,2.6,jade)))+l('M44-10Q102-14 168-8',light,1.4,.65)+band(43)+band(164),
   // Softly curved black scales with a red spine.
   ()=>p('M30-18Q105-7 180-17V17Q105 7 31 18Z',id('sleeve'),ink,2.4)+rep(6,n=>at(49+n*19,0,p('M0-12Q-10 0 0 12L13 12Q6 0 14-12Z',shade,ink,1.2)+l('M1-11Q-7 0 1 11',ochre,1.2)))+p('M44 0L112-2 168 0 112 3Z',jade)+band(41)+band(163)+band(171),
   // Two elongated transparent-looking prisms over a ridged pale blue core.
   ()=>p('M25-13L69-11 116-13 181-12V12L117 13 70 11 25 13Z',metal,shade,2)+rep(3,n=>at(62+40*n,0,lozenge(0,0,19,11,white,tone,1.6)+p('M-18 0H18L0 9Z',light)+lozenge(0,0,7,4,tone)))+band(44)+band(161),
   // Twin sinews of green silk woven about the darker core.
   ()=>p('M26-12L74-9 134-11 177-14V14L133 11 74 9 26 12Z',id('sleeve'),ink,2)+rep(5,n=>at(44+24*n,0,p('M0 0Q7-10 24-9Q14-2 0 0M0 0Q18-2 24 9Q9 10 0 0Z',tone,shade)+l('M3 0L21-7M5 0L20 6',leaf,1.2)))+band(41)+band(165)
  ][i]();
  const e=[
   ()=>cut('M7-12L12-21H26L36-11V11L26 21H12L7 12Z')+pair(l('M11-13H23L29-7',bronze,2))+heart(21,0,.51),
   ()=>dot(23,0,16,gold,ink,2)+dot(23,0,11,ink)+pearl(23,0,8)+pair(cut('M32-6L20-22 41-13 51-3Z')),
   ()=>pair(cut('M46-3Q40-23 19-18L6-2 27-7 36 0Z'))+heart(23,0,.73),
   ()=>cut('M6-19H25L42-11V11L25 19H6Z')+l('M13-19V19M22-18V18',bronze,2.5)+lozenge(25,0,13,9,shade,leaf,1.7),
   ()=>pair(cut('M34 0L7-4 25-19Q31-15 39-14L49 0Z'))+pearl(26,0,13),
   ()=>dot(25,0,18,gold,ink,2)+dot(25,0,12,shade,bronze,1.5)+lozenge(25,0,8,9,light,ochre,2),
   ()=>cut('M47-12Q30-24 7 0Q30 24 47 12L31 0Z')+pearl(27,0,8),
   ()=>dot(22,0,15,gold,ink,2)+dot(22,0,10,ink)+lozenge(22,0,8,7,jade)+band(37),
   ()=>pair(cut('M40 0L34-14 23-19Q22-13 6-2L29-3 31 1Z'))+heart(28,0,.6),
   ()=>cut('M42-12Q26-12 7-21Q15-1 34-2L8 13Q28 19 42 12Z')+pearl(27,1,8)
  ][i]();
  return h+e;
 }

 // Inscribed silhouette, faceted planes, and broken ink reflections
 const upper=[
  'M189-35H671L784-31 883 0',
  'M183-20L224-29 256-22C475-18 646-30 781-18L887 0',
  'M193-25L253-30 274-22Q563-29 797-21L887 0',
  'M183-39L232-40 251-33H745L786-28 883 0',
  'M187-29L245-26 274-20Q545-25 764-20L888 0',
  'M183-19L226-31 262-21Q558-35 788-19L885 0',
  'M186-22L242-28Q267-20 308-20Q704-30 795-18L886 0',
  'M180-23Q225-34 267-29C375-16 638-54 761-34Q813-29 868 0',
  'M191-30L228-32 242-20 722-19 777-16 889 0',
  'M191-21L275-27 287-20Q620-26 770-16L889 0'
 ][i];
 const half=upper+'H185Z';
 // Overall size and the width of the guard are independent. The concealed
 // fish-scale sword is significantly shorter even in an identically sized cell.
 const sx=[1,.99,.965,.954,1,.907,.917,.566,.98,.99][i];
 const sw=[1,1.01,.99,1.07,.97,1,.954,1.08,1.01,.95][i];
 const start=205*(sw-sx),ofs=(899-(start+sx*883))*.5;
 const mirrorPath=(f,edge,w)=>pair(p(half,f,edge,w));
 const rail=(size,f)=>g('scale(1 '+size+')',mirrorPath(f));
 const gleam=(a,h=1)=>g('scale(1 '+h+')',p(half,a));
 const base=mirrorPath(metal,ink,2.3)+[
  ()=>rail(.96,light)+rail(.91,mirror)+rail(.83,ochre)+rail(.71,bronze)+rail(.63,metal)+rail(.44,bronze)+gleam('#764218',.38),
  ()=>rail(.96,white)+rail(.91,mirror)+rail(.72,metal)+rail(.55,shade)+gleam('#10355f',.42),
  ()=>rail(.94,'#ffb350')+rail(.86,metal)+rail(.69,'#601124')+gleam('#921328',.62)+rail(.25,'#310816'),
  ()=>rail(.92,light)+rail(.89,metal)+gleam('#595e67',.72)+rail(.58,shade)+rail(.50,tone)+rail(.28,shade),
  ()=>rail(.93,ochre)+rail(.87,metal)+rail(.68,shade)+gleam('#261e47',.64),
  ()=>rail(.95,'#ac955e')+rail(.89,metal)+rail(.63,'#355244')+gleam('#28423a',.47),
  ()=>rail(.92,ochre)+rail(.84,metal)+rail(.69,shade)+gleam('#301d38',.58),
  ()=>rail(.94,light)+rail(.87,metal)+rail(.69,ink)+rail(.53,shade)+gleam('#261d27',.46),
  ()=>rail(.97,white)+rail(.93,metal)+rail(.85,'#9fcad5')+gleam('#c7edfc',.72)+rail(.49,white)+rail(.39,'#7eaabf'),
  ()=>rail(.95,light)+rail(.86,metal)+rail(.67,tone)+gleam('#125945',.53)
 ][i]()+p('M186-45H879V45H186Z',shine,'',1,i===5||i===7?.11:.3);
 const swirls=(x,y,s,f)=>at(x,y,p('M0 0Q12-14 29-6C52 6 43-18 34-10Q47-11 35-6C31-7 28-14 38-15C53-16 55 5 34-1Q16-10 0 0Z',f),s);
 const river=(x,y,s,f)=>at(x,y,p('M0 0Q26-16 52-5C75 2 95-22 134-4Q104-13 83-3Q54 7 37-3Q23-8 0 0Z',f),s);
 const cloud=(x,y,s,f)=>at(x,y,p('M0 1C15-1 7-12 28-10C39-32 69-12 52-3C43 1 34-9 45-11Q41-5 47-5C59-9 39-25 30-4Q15-9 12 2H72Q68 0 83-7Q78 3 94 3L43 5C43 21 23 21 22 13Q22 5 34 9Q20 10 32 14Q38 15 40 5Z',f),s);
 const thunder=(x,y,s,f)=>at(x,y,l('M0 2H10V-9H28V7H16V-3H22M0 7H5V-14H33V12H12M33 7H42V-8H54V2H48M42 12H59V-14H37',f,2.5),s);
 const ray=(x,y,s,f)=>at(x,y,p('M0 0L15-12 28-2 112 0 28 2 15 12ZM10 0L15 5 20 0 15-5Z',f),s);
 const plum=(x,y,s=1)=>at(x,y,rep(5,k=>g('rotate('+72*k+')',p('M0 0C-14-6-4-16 0-13C6-16 13-6 0 0Z',light,ochre,.9)+l('M0-2V-9',tone,1.2)))+dot(0,0,3,leaf,bronze),s);
 const moon=(x,y,s=1)=>at(x,y,p('M6-11A13 13 0 1 0 13 4A11 11 0 0 1 6-11Z',white,ochre,1),s);
 const signs=[
  ()=>{ // mountains and sun
   const hills=p('M239 13L273-4 294 3 333-9 350-1 379-25 413 0 442-15 467-2 483-8 517 9 569-19 589-6 607-12 641 3 658-7 706 1 770 10 691 7 652 1 630 8 580-7 567-13 533 10 575 2 606 10 698 10 543 14 420 10Z',ochre)+p('M323 7L379-25 366-6 374-9 345 12ZM401 8L442-15 433-3 427-4 410 13ZM504 11L569-19 555-8 558-3 546-1Z',leaf);
   return dot(503,-10,13,bronze,leaf,1.8)+dot(503,-10,9,jade)+moon(657,-6,.79)+hills+
    pair(rep(8,n=>thunder(248+n*60,-22,.74,bronze)))+cloud(265,-6,.74,leaf)+cloud(682,-2,.71,leaf)+l('M262 14Q491 4 732 15M341 19L585 16',white,1.8,.84)+star(514,-14,1)
  },
  ()=>pair(river(284,-4,1.3,light)+river(411,-4,1.4,tone)+river(567,-2,1.56,light)+swirls(481,-2,.85,white)+swirls(704,-2,.65,white))+ray(247,0,1.45,leaf)+star(434,-11,.85),
  ()=>pair(rep(6,n=>at(286+n*78,-2,p('M0 0C34-27 61 7 96-12Q70 8 49-5Q65-2 77-13Q62-7 53-12Q35-21 0 0Z',n%2?light:ochre),.95)))+p('M237 0L296-8 320-2 756 0 321 1 300 8Z',jade)+lozenge(289,0,24,5,white),
  ()=>pair(rep(5,n=>thunder(282+n*91,-12,.96,n%2?light:leaf))+p('M208-34L252-30 283-17 719-16 287-13 267-7 217-5Z',bronze)+l('M223-30L279-14 645-15',leaf,2))+ray(250,0,1.3,light)+lozenge(713,0,60,6,ochre)+lozenge(713,0,43,3,light),
  ()=>{const pts=[[310,7],[388,-9],[478,-3],[554,2],[612,15],[703,8],[722,-11]];return l('M310 7L388-9 478-3 554 2 612 15 703 8 722-11 554 2',leaf,2)+pts.map(([x,y])=>dot(x,y,7.4,bronze,leaf,1.4)+dot(x,y,4.5,leaf)+star(x,y,.82)).join('')+cloud(243,2,.66,ochre)+cloud(737,1,.62,ochre)},
  ()=>rep(13,n=>at(287+n*35,0,lozenge(0,0,25,15,'none',leaf,1.9)+lozenge(0,0,13,10,shade,ochre,1.5)+dot(0,0,3,light)))+ray(232,0,.85,leaf)+ray(725,0,.72,leaf),
  ()=>l('M245 6Q344-19 395 1T518-4Q568-16 616-5T769-2M384-1L418-13 460-6M560-6L588 9 642 4M658-3L706-14',ochre,2)+
   moon(312,-1,.96)+plum(372,0,.84)+plum(416,-9,.59)+plum(505,3,1.03)+plum(572,-9,.7)+plum(632,2,.9)+plum(696,-8,.56)+star(749,-2,.55),
  ()=>pair(rep(2,row=>l(rep(13,n=>'M'+(304+n*34+15*row)+' '+(-17+row*10)+'q17-16 34 0'),row?ochre:light,2,.87)))+
    rep(9,n=>at(299+n*47,0,p('M0 0Q28-28 66-4Q36-20 0 0Z',light)+p('M0 2Q37 16 66 4Q28 33 0 2Z',ochre)+lozenge(28,0,15,6,n%2?silk:jade)))+ray(738,0,.79,light),
  ()=>pair(l('M253-8H670L791 0',white,1.6)+rep(6,n=>lozenge(332+n*66,-8,7,4,white)))+
   rep(3,n=>at(395+n*104,0,lozenge(0,0,19,12,shade,light,1.5)+star(0,0,.83)))+ray(235,0,1,white),
  ()=>l('M222 4C288-39 363 23 410-3S530 23 592 1Q751-32 818-2',light,1.7)+
   rep(5,n=>at(272+101*n,0,river(0,2,.88,light)+p('M45 3Q58-11 83-13Q69-1 45 3Z',leaf)+p('M18 1Q44 3 48 12Q24 11 18 1Z',light)))
 ][i]();
 // Broken dry-brush strokes run along the planes under shifting reflections.
 let seed=9793+i*129;
 const rng=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
 const grain=(f,n,o)=>p(rep(n,()=>('M'+(239+rng(566))+' '+(rng(57)-28)+'l'+(6+rng(53))+' 1 '+(-rng(19))+'-'+(1+rng(2))+'Z')),f,'',0,o);
 const shard=(d,f,a)=>p(d,f,'',0,a);
 const flecks=(x,y,rx,ry,n,f,o)=>shard(rep(n,()=>('M'+(x+rng(2*rx)-rx)+' '+(y+rng(2*ry)-ry)+'l'+(1+rng(3))+' -1 1 '+(1+rng(3))+' -3 1Z')),f,o);
 const oxide=(x,y,rx,ry)=>flecks(x,y,rx,ry,23,'#2c8577',.89)+flecks(x,y,rx,ry,12,'#88c7ab',.67);
 const tracery=[
  ()=>grain(leaf,35,.42)+grain(bronze,24,.28)+
   l('M308 12L352-1 363-1 368-7M385-12L409 0 432-7M547 0L566-12 589-1 606-4 657 7',leaf,1)+
   p('M307 17Q396 7 506 16L645 15 491 19Z',leaf)+
   p('M310-2q5-6 9-1q8-6 13-2l-12 5Zm110-11q4-4 7-2q5-4 10-1l-10 4Z',bronze)+star(778,-29,.62),
  ()=>pair(l('M243-18C320-30 330-3 377-13Q448-30 468-13T550-7Q628-27 754-14M565-20C607-21 651-8 703-16',white,1.1,.78))+
   shard('M306 36L383-35H399L337 31ZM483 33L568-36H577L510 32ZM688 20L728-19H759L705 23Z',white,.25)+
   flecks(439,-9,17,7,10,white,.82)+star(342,20,.64)+star(719,-9,.68),
  ()=>pair(l('M240-18Q333-8 373-17C412-27 416-4 448-8Q425-12 414-20Q444-9 488-17T577-15Q560-14 540-20C601-1 675-26 731-8Q752-19 791-12',leaf,1.2,.87))+
   p('M253-18Q421-23 614-18Q413-20 341-17ZM517 20L805 18 721 21Z',white)+
   shard('M332 28L395-32H416L346 31ZM404 29L477-32H482L413 30Z',light,.37)+star(755,17,.56),
  ()=>grain(ink,85,.24)+grain(white,32,.36)+
   pair(l('M249-27H485M515-27H742L810-18M273-24H417M582-25H681',light,1.3,.81))+
   rep(4,k=>at(356+k*91,0,p('M-4-9H5L9 0 5 9H-4L-9 0Z',gold,bronze,1.5)+dot(0,0,3,shade)))+
   shard('M407 38L479-39H498L441 37ZM510 38L569-36H580L535 36Z',white,.13),
  ()=>flecks(489,0,220,16,31,white,.59)+pair(l('M285-17Q462-21 709-17',leaf,1.1))+
   p('M256 12L290 0 308 2 284 6 339 12 293 10 272 15Z',ochre)+star(325,-10,.35)+star(490,9,.34)+star(647,-7,.43)+star(772,-16,.48),
  ()=>grain(bronze,55,.4)+oxide(327,7,32,19)+oxide(464,-12,35,16)+oxide(594,15,57,9)+oxide(747,-9,48,18)+
   flecks(549,0,211,24,58,bronze,.68)+l('M255 17L425 20M562 22L708 20M615-24L757-20',leaf,.85,.83),
  ()=>grain(ink,19,.31)+shard('M283-16Q480-27 749-15L555-21Z',leaf,.65)+
   flecks(322,2,18,12,11,'#5f9a83',.7)+flecks(691,11,28,9,16,'#5f9a83',.65)+
   p('M337 9Q359 8 370-4Q359 14 337 9ZM468 6Q476-2 490 3Q474 8 468 6ZM577 11Q590 0 614 8Q607 17 577 11Z',light)+star(326,-3,.55),
  ()=>pair(l(rep(13,n=>'M'+(366+n*29)+' -22q15-11 29 0'),white,1.2,.62))+
   shard('M417-40L305 30H359L497-30ZM771 37L862-21H822L717 36Z',white,.17)+
   p('M268 0L472-1 591 0 437 1Z',jade)+grain(ink,26,.27),
  ()=>rep(10,n=>at(297+45*n,0,shard(n%2?'M0-19L48 19H17ZM18-19H67L48-8Z':'M0 19L67-19H33ZM18 19H66L48-8Z',n%3?white:tone,.38)))+
   pair(l('M279-12H605L739-9 800-7',white,1.4))+star(299,16,.84)+star(658,-13,1.11)+star(691,-16,.36),
  ()=>p('M248-15Q491-16 537-8Q400-17 248-15ZM379 17Q605 11 729 12L588 15Z',white)+
   flecks(654,1,94,19,38,light,.75)+star(477,-18,.68)
 ][i]();
 const blade='<defs>'+defs+'<clipPath id="'+uid+'blade">'+p(half,ink)+'<path transform="scale(1 -1)" d="'+half+'"/></clipPath></defs>'+
  '<g'+(i===9?' mask="'+id('veil')+'"':'')+'><g clip-path="'+id('blade')+'">'+base+signs+'</g>'+
  pair(l(upper,i===9?tone:shade,1.85))+'<g clip-path="'+id('blade')+'">'+tracery+'</g></g>'+
  (i===9?l('M591-19Q715-22 780-13L887 0 797 10M705 14L767 13',tone,1.34,.57)+
  p('M565 4L749-1 875 0Z',light)+star(766,-11,.78):'');

 // Individual guardian crests, modelled as stacked ink silhouette, relief and jewel.
 const guard=[
  ()=>pair(cut('M169 4L184-22 183-53 206-61 212-47 231-47 235-34 262-21 247-14 282-2 266 3Z')+
    p('M189-6V-46L202-52 206-38 224-42 230-28 256-18 238-14Z',bronze)+
    l('M193-21V-43H199V-29H214V-36H208M215-26L226-20 243-20',leaf,2.3)+
    l('M211-43L220-50 227-44 247-41 233-37',ochre,3))+
    lozenge(221,0,57,19,bronze,leaf,1.9)+lozenge(224,0,37,11,ochre)+pearl(208,0,19)+star(204,-6,.77),
  ()=>pair(cut('M174 4C179-8 166-42 198-44Q217-64 238-55C221-59 203-24 184-23Q185-8 217-20L251-35 234-18 267-19 246 1Z')+
    p('M186-29Q198-34 206-44Q183-45 186-29ZM209-8L239-26 221-10 246-15 224-3Z',tone)+
    l('M182-29Q206-41 219-54M196-16Q213-10 247-33',leaf,1.8)+pearl(204,-41,8))+
    lozenge(233,0,54,13,bronze,leaf,2)+heart(211,0,1.05),
  ()=>pair(cut('M174 4C171-24 208-30 192-54Q167-53 182-39C156-43 182-85 205-56Q215-40 209-33L244-47 228-26 265-36 238-10 279 0Z')+
    p('M187-3C190-17 214-24 199-55Q216-40 202-20L235-35 215-16 247-26 223-8Z',tone)+
    l('M193-8L203-20 209-28M239-34L230-27M208-12L218-15 239-29',leaf,1.7)+pearl(187,-39,6.6))+
    p('M203-16L280 0 203 16Z',bronze,leaf,1.7)+pearl(211,0,19)+star(206,-6,.75),
  ()=>pair(cut('M171 4L178-31 178-52 218-52 218-37 248-37 248-24 279-15 292 2Z')+
    p('M184-28V-46H211V-30H244L267-16H231L228-21H193Z',shade)+thunder(186,-38,.45,leaf)+
    l('M179-15H207L215-23H245L281-8',bronze,3)+p('M220-17L247-17 278-4 220-6Z',light))+
    cut('M186-18L234-12 251 0 234 12 186 18 176 0Z')+heart(205,0,.85),
  ()=>pair(cut('M175-3Q197-25 166-55Q191-52 198-39Q199-62 230-61L219-47 233-35 210-37 221-18 253-25 267-10 276 0H183Z')+
    p('M188-15Q191-27 177-46L196-32 219-55 205-31 217-14 249-20 256-12 236-13 220-8Z',tone)+
    l('M212-22L210-38 222-43M226-14L242-19 254-11',leaf,1.9)+pearl(207,-44,8))+
    dot(207,0,22,shade,ochre,3)+lozenge(242,0,41,12,ink,leaf,1.6)+star(252,0,.8)+pearl(207,0,15)+star(204,-5,.72),
  ()=>pair(cut('M170 3L182-20 178-41 199-45 225-39 218-27 244-22 229-12 281 1Z')+
    p('M184-17L185-36 198-41 215-35 211-28 232-21 221-13Z',shade)+
    l('M188-18L188-34 202-37 209-32 199-30 199-24 210-21',light,2.4)+
    pearl(195,-24,6.8))+
    lozenge(228,0,43,18,bronze,leaf,1.6)+heart(221,0,.91)+dot(188,0,4,light,bronze),
  ()=>pair(cut('M169 2C208-10 188-29 154-42Q201-48 225-21Q212-49 243-46Q221-38 244-23L264-13 237-16 279 0Z')+
    p('M185-9L198-19 168-40Q215-35 211-17L225-9 215-5Z',tone)+
    l('M188-11L205-20 184-32M214-13Q217-16 209-27M232-29L246-18',leaf,2)+pearl(198,-23,7.6))+
    lozenge(219,0,48,15,bronze,leaf,1.8)+pearl(217,0,17)+star(213,-7,.69),
  ()=>pair(cut('M170 1Q194-20 177-48Q221-34 226-15L277-5 253 1Z')+
    p('M187-39Q201-15 183-6L206-10 224-12Z',ink)+l('M192-35L211-13 242-9',jade,2.5))+
    heart(211,0,.77)+lozenge(245,0,14,3,jade),
  ()=>pair(cut('M174 0L188-26 170-51 200-36 209-61 220-33 248-48 230-17 271-13 245 1Z')+
    p('M183-43L201-33 209-48 213-25 238-40 218-14 254-10 221-5 201-15Z',shade)+
    l('M207-12L209-43M190-37L203-20M231-33L213-16M222-12L251-9',white,1.7)+
    lozenge(209,-34,4,8,light))+
    lozenge(219,0,57,17,shade,leaf,1.7)+heart(208,0,1.13),
  ()=>pair(cut('M175 1Q178-20 160-22Q202-25 218-58Q224-39 210-25L249-37 225-13 271-17 237 1Z')+
    p('M177-20Q197-20 214-45Q205-17 191-10L224-23 206-11 234-13 217-6Z',shade)+
    l('M183-18Q196-14 206-29M201-8L242-34M218-7L251-13',light,2.3))+
    lozenge(213,0,43,12,ink,ochre,2)+pearl(208,0,14.6)+star(205,-6,.74)
 ][i]();
 // A loose knot and brushlike trailing silk soften the straight lines.
 const knot=(f,h,flip=1)=>g('scale('+([2,4,8].includes(i)?.8:1)+' '+flip+')',
  l('M23 12C5 51 44 33 61 41Q74 21 22 17',bronze,3)+
  l('M23 15C8 49 44 32 61 40Q75 24 22 17',h,1.3)+
  p('M65 34C112 30 107 76 174 52Q144 67 126 61L144 68Q112 63 89 49Q111 60 116 63Q90 62 82 49L86 56Q79 48 65 46Z',f,ink,.84)+
  p('M65 34C102 27 117 69 166 51Q130 60 121 48Q100 33 84 30Q94 31 105 38Q91 21 65 34Z',f)+
  p('M66 37Q85 28 130 58Q100 47 92 42Q84 37 66 37Z',h)+
  l('M65 41C117 42 107 88 176 62M54 39Q78 28 86 29',f,1.15)+
  pearl(48,38,6)+lozenge(62,39,10,8,gold,ink,1.4)+lozenge(62,39,5,4,f));
 // Individual seals, gemstones, inlays and pendants.
 const cord=(d,f)=>l(d,ink,3)+l(d,f,1.6);
 const layers=[
  ()=>dot(208,0,17,bronze,leaf,1.4)+dot(208,0,14,'#b53615')+
   rep(8,k=>at(208,0,g('rotate('+k*45+')',p('M0-15L2-9H-2Z',leaf))))+
   dot(208,0,8,leaf)+dot(209,-1,6,'#ed7f23')+star(203,-6,.33),
  ()=>pair(l('M181-17Q174-37 194-40M195-9Q207-13 218-16',light,1.4))+
   dot(22,0,11,shade,leaf,1)+p('M23-9Q11 4 23 8Q34 6 23-9Z',gem),
  ()=>p('M209-15Q206-4 216-1Q222-3 219-8Q228 4 213 10Q214 7 210 4Q207 6 208 10Q196 6 209-15Z',leaf)+
   pair(l('M173-52C184-62 196-64 203-49',leaf,1.1)),
  ()=>p('M190-14H218L222-10V10L218 14H190V-14Z',gold,bronze,1.8)+
   p('M193-11H217V11H193Z',shade)+l('M197-8H213V8H208V-3H202V3H199V-4M202 8H197V3M205-8V-4',leaf,1.8)+
   p('M11-12H17V12H11Z',shade,leaf,.9),
  ()=>rep(8,k=>at(207,0,g('rotate('+k*45+')',l('M0-20V-15',leaf,1.6))))+star(207,0,.95)+
   dot(27,0,7,shade)+star(27,0,.56),
  ()=>oxide(191,24,8,12)+oxide(207,-25,8,10)+oxide(89,-1,14,10)+oxide(27,3,11,10)+
   p('M210 0L221-11 234 0 221 11Z',shade,ochre,1.4)+l('M214 1L221-6 228 1 221 6 219 2',light,1.8),
  ()=>dot(216,0,15,shade,ochre,1.4)+plum(216,0,1.05)+plum(198,-24,.49)+plum(194,23,.52)+moon(27,0,.63),
  ()=>pair(p('M192-2Q170-25 185-49Q194-34 215-19Q200-21 194-28L203-11Z',metal,ink,1.6)+
   l('M188-35Q191-24 207-18',light,1.6))+dot(22,0,15,ink,ochre,2)+p('M10 0Q22-11 34 0Q22 11 10 0Z',jade)+dot(22,0,2.4,ink),
  ()=>p('M184 0L208-15 232 0 208 15Z',light,tone,1.4)+
   p('M184 0H231L208 13 210-12Z',tone)+p('M188 1L208-13 204-2Z',white)+star(212,-1,.46)+
   pair(lozenge(209,-39,3,12,white)),
  ()=>p('M192 4Q194-15 223-13Q221 9 192 4Z',light,shade,1.5)+l('M190 7L218-9',tone,1.6)+
   pair(l('M181-17Q202-9 223-29',leaf,1))
 ][i]();
 const silkTails=[
   ()=>knot('#a52b1b','#e7984e'),
   ()=>cord('M29 9Q16 27 39 33Q61 41 85 30Q58 42 27 14',tone)+pearl(57,36,5)+
    p('M64 35Q93 31 97 32L120 43Q92 47 64 35Z',gold,ink,1)+lozenge(88,37,14,4,tone),
   ()=>knot('#a61622','#ef552a',-1),
   null,
   ()=>cord('M16 8Q8 47 55 40Q81 35 94 46Q124 66 154 50',ochre)+
    pearl(37,39,6.9)+pearl(69,39,5.3)+lozenge(109,52,11,14,shade,ochre,2)+star(109,52,.56)+dot(150,52,4,leaf,bronze,2),
   null,
   ()=>cord('M27 7Q20 35 60 31Q91 25 106 53',ochre)+plum(60,31,.65)+
    p('M102 49C148 62 146 20 182 54Q153 40 138 62Q126 71 102 49Z',tone,ink,.8)+moon(106,52,.75),
   null,
   null,
   ()=>p('M27 11C8 30 19 54 70 33Q108 19 148 47C101 28 91 32 69 39Q5 64 27 11Z',tone,shade,.88)+
    p('M42 39Q90 17 121 47Q150 65 185 57Q155 75 110 45Q87 31 42 39Z',light,tone,.9)
 ][i];
 const art=at(ofs+start,0,blade,sx+' 1')+at(ofs,0,(silkTails?.()||'')+grip()+guard+layers,sw+' 1');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 155" preserveAspectRatio="xMidYMid meet" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+at(0,77.5,art)+'</svg>';
}



