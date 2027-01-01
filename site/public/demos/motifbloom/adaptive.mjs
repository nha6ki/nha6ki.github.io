// Preference is a location on a continuum, not the reliability of an answer.
// Use an explicit, small posterior so the same algorithm runs offline and in tests.
import {axes,estimateFactors,controls} from './factors.mjs'
export const grid=Array.from({length:9},(_,i)=>i/4-1)
const day=86400000
const levels=[-1,-.5,0,.5,1]
const candidates=levels.flatMap((lo,i)=>levels.slice(i+1).map(hi=>[lo,hi]))
const logistic=z=>1/(1+Math.exp(-z))
const mean=(p,values=grid)=>p.reduce((a,w,i)=>a+w*values[i],0)
const normalize=p=>{const sum=p.reduce((a,v)=>a+v,0);return p.map(x=>x/sum)}
const variance=p=>mean(p,grid.map(x=>x*x))-mean(p)**2
// Ordered response: prefer lower, equivalent, prefer higher. Allow lapses.
function response(x,[lo,hi]){
 const d=Math.abs(x-lo)-Math.abs(x-hi)
 const low=logistic((-d-.20)/.16),high=logistic((d-.20)/.16)
 return [low,1-low-high,high].map(p=>.94*p+.02)
}
const table=new Map(candidates.map(pair=>[pair.join(),grid.map(x=>response(x,pair))]))
const likelihood=(pair,answer)=>table.get(pair.join()).map(row=>row[answer+1])
export function gain(p,pair){
 let risk=0
 for(const answer of [-1,0,1]){
  const w=likelihood(pair,answer)
  risk+=mean(p,w)*variance(normalize(p.map((x,j)=>x*w[j])))
 }
 return variance(p)-risk
}
export const emptyAdaptive=()=>({log:[],seq:0})
export function importChoices(choices){
 const log=choices.slice(0,120).reverse().map((e,i)=>({...e,answer:e.sign,pair:[-1,1],kind:'import',seq:i+1}))
 return {log,seq:log.length}
}
export function estimateOne(model,axis,at){
 const all=model.log.filter(e=>e.axis===axis),last=all.at(-1)
 const pending=last?.kind==='flag'?last:null
 const rows=all.filter(e=>['import','learn','confirmed'].includes(e.kind))
 const logP=grid.map(()=>0)
 let weight=1
 for(const e of rows.slice().reverse()){
  const elapsed=Math.max(0,(at-e.at)/day)
  const w=weight*2**(-elapsed/60)* (e.kind==='confirmed'?2:1)
  const lk=likelihood(e.pair,e.answer)
  lk.forEach((v,i)=>logP[i]+=w*Math.log(v))
  weight*=e.kind==='confirmed'?.06:.88
 }
 const max=Math.max(...logP)
 const p=normalize(logP.map(x=>Math.exp(x-max)))
 const sd=Math.sqrt(Math.max(0,variance(p)))
 const value=+mean(p).toFixed(4)
 const mostRecent=all.findLast(e=>e.kind!=='skip')
 const n=rows.length
 const grade=!n?'未確認':sd<=.235?'安定':sd<=.345?'絞り込み中':'暫定'
 return {p,n,sd,value,grade,pending,lastAt:mostRecent?.at,lastSeq:mostRecent?.seq,
  skipped:last?.kind==='skip'&&model.seq-last.seq<3}
}
export const estimateAll=(model,at=Date.now())=>Object.fromEntries(axes.map(k=>[k,estimateOne(model,k,at)]))
export function settings(profile){
 // Omitted axes leave the A.06 base score untouched. Zero explicitly means the middle.
 return Object.fromEntries(axes.filter(k=>profile[k].n).map(k=>[k,Math.round(profile[k].value*4)/4]))
}
export function request(model,at=Date.now(),manual=null,audit=false){
 const list=manual?[manual]:axes
 const rows=list.map((axis,i)=>{
  const a=estimateOne(model,axis,at)
  // Periodically verify a broad contrast even if recent fine questions
  // all concerned one side of the range.
  const lastWide=model.log.findLast(e=>e.axis===axis&&e.pair[0]===-1&&e.pair[1]===1)
  const due=a.n&&((at-a.lastAt)>=7*day||model.seq-a.lastSeq>=10||
   model.seq-(lastWide?.seq??0)>=12)
  const kind=a.pending?'confirm':!a.n?'first':audit||due?'audit':'refine'
  const pair=kind==='confirm'?a.pending.pair:kind==='refine'?
   candidates.reduce((best,q)=>gain(a.p,q)>gain(a.p,best)+1e-8?q:best,[-1,1]):[-1,1]
  const benefit=gain(a.p,pair)
  const priority=(kind==='confirm'?10:kind==='first'?5:kind==='audit'?3:0)+benefit-
   (a.skipped?7:0)+(model.seq-(a.lastSeq||0))*.0001-i*.00001
  return {axis,kind,pair,benefit,priority,seq:model.seq+1,previous:a.value,
   enough:kind==='refine'&&a.sd<=.235,prior:a.pending?.seq}
 })
 return rows.sort((a,b)=>b.priority-a.priority)[0]
}
export function record(model,id,q,answer,at=Date.now()){
 if(q.seq!==model.seq+1||!axes.includes(q.axis)||![-1,0,1,null].includes(answer))throw Error('Invalid or stale trial')
 const {axis,pair,seq}=q
 const a=estimateOne(model,axis,at)
 let kind='learn'
 if(a.pending){
  if(a.pending.seq!==q.prior||pair.join()!==a.pending.pair.join())throw Error('Unmatched confirmation')
  kind=answer===a.pending.answer?'confirmed':'kept'
 }else if(answer===null)kind='skip'
 else{
  const prob=mean(a.p,likelihood(pair,answer))
  const opposite=answer!==0&&Math.abs(a.value)>.34&&answer*a.value<0&&pair[0]+pair[1]===0
  // A surprising answer to a fine contrast can simply be a small
  // correction. Only ask again if the implied shift is material.
  const boundary=(pair[0]+pair[1])/2
  const gap=answer===0?Math.abs(a.value-boundary):(boundary-a.value)*answer
  if(a.n&&(opposite||(a.n>=3&&prob<.125&&gap>=.32)))kind='flag'
 }
 const e={axis,id,pair,answer,at,seq,kind,previous:a.value,prior:q.prior}
 model.log.push(e);if(model.log.length>160)model.log.shift()
 model.seq=seq
 return e
}
// The A.07 counterfactual gets only the endpoint questions it understands.
export function baseline(model,at=Date.now()){
 const unique=new Map()
 for(const e of model.log){
  if(e.pair[0]!==-1||e.pair[1]!==1||!['learn','import','confirmed'].includes(e.kind))continue
  const key=e.id+':'+e.axis
  unique.delete(key)
  if(e.answer)unique.set(key,{...e,sign:e.answer})
 }
 return controls(estimateFactors([...unique.values()].reverse(),at))
}
export function pairRecipes(b,h,q,attempt=0,at=Date.now()){
 const common={...(b.theme?{theme:b.theme}:{}),seed:b.seed,style:b.style,control:b.control,origin:b.origin,ref:b.base,
  roundId:b.roundId||0,taste:h.now.mixed}
 const current={...common,v:8,factors:settings(h.profile)}
 if(!q)return [{...common,v:7,factors:baseline(h.adaptive,at)},current]
 // New background for every trial, shared exactly within the pair.
 const seed=(common.seed+q.seq*7919+attempt*107003)>>>0
 return q.pair.map(x=>({...current,...(b.backing?{backing:b.backing}:{}),...(b.cycle?{cycle:true}:{}),seed,factors:{...current.factors,[q.axis]:x}}))
}
