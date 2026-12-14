import * as esbuild from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
const read=f=>readFile(f,'utf8');
const qa="window.qa={get(){return {discipline,bookUI,voyage,tasks,hero,foes,avatar,master,ranks,sect,inkMode,old,form,blades,sequence,schools,demonstrating,autoplay,elapsed,mode,top,combo,state,hits,taken,yaw,freeze:hold,pitch,cam,shots,arts,gear,route,rhythm,stored,cleared,roads,settings,draws:renderer.info.render.calls}},equip(g,p,m){gear=g;route=p;reset(m,true)},enroll(i,f=0,t=false){master=i;form=f;attempt=t;reset(mode,true)},keys,key,reset,draw,step,stop(){renderer.setAnimationLoop(null)}}";
const data=async (f,type)=>'data:'+type+';base64,'+(await readFile(f)).toString('base64');
let style=(await read('journey.css')+await read('path-scroll.css')).replace('FONT_SRC',await data('ferry.woff2','font/woff2'));
for(const i of [1,3,6,7])style=style.replaceAll('PIC'+i,await data('night'+i+'.webp','image/webp'));
style=style.replace('PICTRAVELLERS',await data('six-travellers.png','image/png'));
const page=(await read('silk.html')).replace('STYLE_JOURNEY',()=>style);
for(const test of [false,true]){
 const contents=(await read('silk.js')).replace('// QAHOOK',test?qa:'').replace('true/*START_BOOK*/',test?'location.hash==="#story"':'true');
 const result=await esbuild.build({stdin:{contents,resolveDir:process.cwd(),sourcefile:'silk.js'},bundle:true,minify:true,write:false});
 const code='/* '+await read('THREE-LICENSE.txt')+'\n'+await read('BRUSH-LICENSE.txt')+' */\n'+result.outputFiles[0].text;
 await writeFile(test?'silktest.html':'index.html',page.replace('APP_JS',()=>code));
}
