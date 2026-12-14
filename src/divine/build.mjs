import {buildSync} from 'esbuild'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
const get=path=>readFileSync(path,'utf8').replace(/^\uFEFF/,'')
for(const [src,out] of [['arena','试剑']]){
 if(process.argv[2] && process.argv[2]!==src)continue
 const script=buildSync({entryPoints:[src+'.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
 const html=get(src+'.html').replace('FONTS',()=>get('font.css')).replace('CODE',()=>script)
 writeFileSync('index.html',html)
}
