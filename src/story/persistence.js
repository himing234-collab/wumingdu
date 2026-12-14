// One checkpoint = story + equipment. Old story-only records still use the
// loadout read by silk.js until the first successful checkpoint.
export const slot='ferry.guiming.v1'
export const base=()=>({v:1,path:0,c:[],at:'new',diff:1,fragments:[],lights:[],kills:0,won:0,best:0,rests:0})
const stages=['new','intro','first','half','second','after','choose','echo','ended']
export function validate(x){
 if(!x||x.v!==1||!Array.isArray(x.c)||x.c.length>6||x.c.some(i=>i!==0&&i!==1)||!stages.includes(x.at)||![0,1,2].includes(x.diff))throw Error('progress')
 if(x.path!==undefined&&(!Number.isInteger(x.path)||x.path<0||x.path>3))throw Error('path')
 const n=x.c.length
 if((x.at==='ended'&&n!==6)||(n===6&&!['ended','echo'].includes(x.at))||(!n&&x.at==='echo')||(n&&x.at==='new'))throw Error('stage')
 const y={...base(),path:x.path??0,at:x.at,diff:x.diff,c:x.c.slice()}
 for(const [key,max] of [['lights',6],['fragments',3]]){
  if(x[key]===undefined)continue
  if(!Array.isArray(x[key])||x[key].some(i=>!Number.isInteger(i)||i<0||i>=max))throw Error(key)
  y[key]=[...new Set(x[key])]
 }
 for(const key of ['won','kills','best','rests']){
  if(x[key]===undefined)continue
  if(!Number.isSafeInteger(x[key])||x[key]<0)throw Error(key)
  y[key]=x[key]
 }
 return y
}

export function openSlot(bus,changed){
 let expected,story=base(),corrupt=false,stale=false,pending=0,failed=false
 try{expected=localStorage.getItem(slot)}catch{failed=true}
 if(expected!=null){
  try{
   const record=JSON.parse(expected)
   story=validate(record)
   if(record.gear!==undefined)bus.prepare(record.gear)()
  }catch{corrupt=true}
 }
 // A reload can destroy a document between input and the async lock grant.
 // Only reoffer the newest unacknowledged autosave of this tab on a reload.
 // Never replay imports, a known failure, or data based on another snapshot.
 const journal=slot+'.pending'
 let latest=null,redo
 function mark(){
  try{
   if(latest)sessionStorage.setItem(journal,JSON.stringify({before:expected,raw:latest.raw}))
   else sessionStorage.removeItem(journal)
  }catch{}
 }
 try{
  const saved=sessionStorage.getItem(journal)
  if(saved)sessionStorage.removeItem(journal)
  if(saved&&!corrupt&&expected!==undefined&&performance.getEntriesByType('navigation')[0]?.type==='reload'){
   const {before,raw}=JSON.parse(saved)
   if(before===expected&&raw!==expected){
    const record=JSON.parse(raw),data=validate(record)
    bus.prepare(record.gear)();story=data;redo=record.gear
   }
  }
 }catch{}
 function warning(){
  if(stale)return '其他页面已更新，请备份本页再刷新'
  if(corrupt)return '原存档异常，已保留。请在行囊备份或读入'
  if(failed)return '本机未保存，请在行囊备份'
  return ''
 }
 function check(){
  if(expected===undefined||stale)return false
  if(localStorage.getItem(slot)!==expected){stale=true;return false}
  return true
 }
 function refresh(){
  try{check()}catch{failed=true}
  changed()
 }
 window.addEventListener('storage',e=>{if(e.key===slot||e.key===null)refresh()})
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})

 // Cooperating tabs lock only for the synchronous check + single-key write.
 // Browsers without Web Locks can detect older snapshots, not concurrent races.
 async function write(data,gear,replace=false){
  let ticket
  pending++;changed()
  try{
   const raw=JSON.stringify({...validate(data),gear})
   if(!replace&&!stale&&!corrupt&&expected!==undefined&&navigator.locks){
    latest=ticket={raw};mark()
   }
   const commit=()=>{
    if(!check()||(corrupt&&!replace))return false
    localStorage.setItem(slot,raw)
    expected=raw;failed=corrupt=false
    if(latest&&latest!==ticket)mark()
    return true
   }
   if(!navigator.locks)return commit()
   const controller=new AbortController()
   const timer=setTimeout(()=>controller.abort(),1500)
   try{return await navigator.locks.request(slot,{signal:controller.signal},commit)}
   finally{clearTimeout(timer)}
  }catch{failed=true;return false}
  finally{if(ticket&&latest===ticket){latest=null;mark()}pending--;changed()}
 }
 if(redo)queueMicrotask(()=>write(story,redo))
 return {story,write,warning,get stale(){return stale},get saving(){return pending>0}}
}
