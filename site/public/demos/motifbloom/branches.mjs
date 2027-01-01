import {isAI,styles} from './generate.mjs'
import {length,names} from './music.mjs'
export function grow(id,style,seed,pin=null){
 return {id,style,seed,pin:pin?.id??null,base:pin?.letter??null,origin:pin?label(pin):null,index:0,offset:0,records:{}}
}
export function label(f){return names[f.stage]+' '+(2*f.number+1)+'–'+(2*f.number+2)+'小節'}
export function name(b){return b.id===0?'原曲 A.01':(b.text||styles[b.style][0])+' '+String(b.id).padStart(2,'0')}
export function migrate(v){
 const old=v&&v.records&&length[v.index]&&Array.isArray(v.saved)
 const saved=old?v.saved.filter(f=>typeof f.letter==='string'&&v.records[f.stage]).map(f=>({...f,id:'0:'+f.stage+':'+f.number,branch:0})):[]
 const legacy={id:0,style:-1,index:old?v.index:0,offset:old?v.offset:0,records:old?v.records:{}}
 return {active:1,volume:old?v.volume:75,saved,branches:[legacy,grow(1,0,48313,saved[0])]}
}
export function choose(b,f){
 b.pin=f?.id??null;b.base=f?.letter??null;b.origin=f?label(f):null
}
export function recipe(b,st){
 const theme=b.theme?{theme:b.theme}:null
 if(!st)return theme
 if(b.records[st])return b.records[st].motif
 if(!b.id)return typeof b.base==='string'?b.base:null
 return {...theme,...(b.backing?{backing:b.backing}:{}),...(b.cycle?{cycle:true}:{}),style:b.style,seed:b.seed,ref:b.base,origin:b.origin,...(b.v>=3?{v:b.v,control:b.control}:{}),...(b.v===5?{taste:b.taste}:b.v>=7?{taste:b.taste,factors:b.factors,roundId:b.roundId||0}:b.v===6?{taste:b.taste,roundId:b.roundId||0}:{})}
}
export function echo(m){return isAI(m)?m.ref:m?.theme?null:m}
import {interpret} from './words.mjs'
export function plant(id,text,seed,f){
 const control=interpret(text)
 return {...grow(id,control.style,seed,f),v:3,text,control}
}
export function upgrade(previous,legacy){
 const state=previous||migrate(legacy)
 if(!previous){
  state.branches[1]=plant(1,'月夜',48313,state.saved[0])
 }else{
  const old=state.branches[state.active]
  const b=plant(state.branches.length,styles[old.style]?.[0]||'月夜',old.seed??48313,state.saved.find(f=>f.id===old.pin))
  b.index=old.index
  state.active=b.id
  state.branches.push(b)
 }
 state.ratings={}
 return state
}
export function plant04(...args){return {...plant(...args),v:4}}
export function upgrade04(previous,v2,v1){
 const state=previous||upgrade(v2,v1)
 const old=state.branches[state.active]
 if(!previous){
  old.v=4
  return state
 }
 const copy=plant04(state.branches.length,old.text||styles[old.style]?.[0]||'月夜',
   old.seed??48313,state.saved.find(f=>f.id===old.pin))
 copy.index=old.index
 state.active=copy.id
 state.branches.push(copy)
 state.ratings??={}
 return state
}
import {arrangement} from './music.mjs'
import {estimate,observations} from './taste.mjs'

export function plant05(id,text,seed,f,state){
 return {...plant(id,text,seed,f),v:5,taste:state.personalize?state.profile:null}
}
// Freeze prior stages through recipe(). Only pending stages read the new profile.
export function refreshTaste(state){
 const previous=new Map()
 for(const f of state.saved){
  if(!f.traits){
   const key=f.branch+':'+f.stage+(f.original?':old':'')
   if(!previous.has(key)){
    const b=state.branches[f.branch]
    previous.set(key,observations(arrangement(f.stage,f.original??recipe(b,f.stage))))
   }
   f.traits=previous.get(key)[f.number]
  }
 }
 state.profile=estimate(state.saved)
 for(const b of state.branches)if(b.v===5)b.taste=state.personalize?state.profile:null
}
export function upgrade05(v4,v3,v2,v1){
 const state=v4||upgrade04(v3,v2,v1)
 const old=state.branches[state.active]
 state.personalize=true
 refreshTaste(state)
 if(!v4){
  old.v=5;old.taste=state.profile
  return state
 }
 const child=plant05(state.branches.length,old.text||styles[old.style]?.[0]||'月夜',
   old.seed??48313,state.saved.find(f=>f.id===old.pin),state)
 child.index=old.index
 state.active=child.id
 state.branches.push(child)
 return state
}
export function comparison05(b,state){
 const base={style:b.style,seed:b.seed,ref:b.base,origin:b.origin,v:4,control:b.control}
 return [base,{...base,v:5,taste:state.profile}]
}
