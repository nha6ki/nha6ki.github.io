// Interaction state is local. Timestamps are milliseconds. Untimed saves
// imported from earlier versions are evidence only for the longer horizon.
import {estimateAll,importChoices,settings,record} from './adaptive.mjs'
import {controls,estimateFactors,axes as factorAxes} from './factors.mjs'
import {plant05,upgrade05,refreshTaste,recipe} from './branches.mjs'
import {duration,interlude,bloomArc} from './form.mjs'
import {backing} from './patterns.mjs'
import {seedInfo} from './score.mjs'
import {styles,moods,unpack} from './generate.mjs'
const day=86400000
const axes=['density','height','rhythm']
const clip=x=>Math.min(1,Math.max(-1,x))
const round=x=>+x.toFixed(4)
const compact=t=>axes.map(k=>(k==='rhythm'?t.percussive:t.n)?t[k]:null)
const slim=t=>Object.fromEntries(axes.map(k=>[k,t[k]]))
export function infer(saved,signals=[],at=Date.now()){
 const unique=new Set(),items=[]
 for(const f of saved){
  if(!f.traits)continue
  const key=unpack(f.letter)[1]+'|'+Math.round(f.traits.beat*10)
  if(unique.has(key))continue
  unique.add(key)
  items.push({type:'save',at:f.stamp||0,traits:f.traits})
  if(items.length===120)break
 }
 const evidence=[...signals,...items].sort((a,b)=>b.at-a.at).slice(0,120)
 const counts={save:0,repeat:0,vote:0}
 for(const e of evidence)counts[e.type]++
 function horizon(short){
  const seq=short?evidence.filter(e=>e.at&&at-e.at<7*day).slice(0,8):evidence
  const out={n:seq.length}
  for(const axis of axes){
   let total=0,weight=0,n=0
   for(const e of seq){
    const v=e.traits[axis]
    if(!Number.isFinite(v))continue
    const w=e.type==='vote'?1.45:e.type==='repeat'?.38:1
    const days=e.at?Math.max(0,(at-e.at)/day):0
    const factor=w*2**(-n/(short?2:40)-days/(short?2:90))
    total+=v*factor;weight+=factor;n++
   }
   out[axis]=round(total/(weight+(short?.9:2)))
   if(axis==='rhythm')out.percussive=n
  }
  return out
 }
 const recent=horizon(true),long=horizon(false)
 const mixed={n:long.n,percussive:long.percussive}
 for(const k of axes){
  const w=(k==='rhythm'?recent.percussive:recent.n)?.66:0
  const v=w*recent[k]+(1-w)*long[k]
  mixed[k]=round(.68*Math.tanh(v/.68))
 }
 return {recent,long,mixed,counts}
}
export function update(s,at=Date.now()){
 const h=s.learning
 h.now=infer(s.saved,h.signals,at)
 if(h.choices)h.original=estimateFactors(h.choices,at)
 if(h.adaptive)h.profile=estimateAll(h.adaptive,at)
 else if(h.choices)h.profile=h.original
 for(const b of s.branches)if(b.v>=6){
  b.taste=s.personalize?h.now.mixed:null
  if(b.v===7)b.factors=s.personalize?controls(h.original):null
  if(b.v===8)b.factors=s.personalize?settings(h.profile):null
 }
}
export function journal(s,type,b,stage,at=Date.now(),number=null){
 const {recent,long,mixed}=s.learning.now
 const row={type,b:b.id,stage,at,number,recent:compact(recent),long:compact(long),mixed:compact(mixed)}
 if(s.learning.profile)row.factors=s.learning.adaptive?settings(s.learning.profile):controls(s.learning.profile)
 s.learning.history.unshift(row)
 s.learning.history.length=Math.min(120,s.learning.history.length)
}
export function onSave(s,b,f,remove=false,at=Date.now()){
 if(!remove)f.stamp=at
 refreshTaste(s);update(s,at)
 journal(s,remove?'remove':'save',b,f.stage,at,f.number)
}
export function plant06(id,text,seed,f,s,roundId=0){
 const b=plant05(id,text,seed,f,s)
 return {...b,v:6,roundId,taste:s.personalize?s.learning.now.mixed:null}
}
export function offspring(b,s){
 const round=s.branches.reduce((n,v)=>v.seed===b.seed?Math.max(n,v.roundId||0):n,0)
 const spawn=s.learning.adaptive?plant08:s.learning.choices?plant07:plant06
 const child=spawn(s.branches.length,b.text||styles[b.style]?.[0]||'月夜',b.seed??48313,
    s.saved.find(f=>f.id===b.pin),s,round+1)
 if(b.control?.mood!=null||b.control?.ensemble){
  child.control={...b.control}
  child.style=b.style
 }
 child.parent=b.id
 if(b.theme)child.theme=b.theme
 if(b.cycle)child.cycle=true
 if(b.backing)child.backing=b.backing
 return child
}
export function upgrade06(v5,...older){
 const s=v5||upgrade05(...older)
 s.learning={signals:[],history:[],plays:{},evolve:false}
 const old=s.branches[s.active]
 if(v5){
  const next=plant06(s.branches.length,old.text||styles[old.style]?.[0]||'月夜',old.seed??48313,s.saved.find(f=>f.id===old.pin),{...s,personalize:false})
  next.index=old.index;next.parent=old.id
  s.branches.push(next);s.active=next.id
 }else{old.v=6;old.roundId=0}
 update(s)
 if(s.saved.length)journal(s,'import',s.branches[s.active],old.index)
 return s
}
export function comparison06(b,s){
 const base={style:b.style,seed:b.seed,ref:b.base,origin:b.origin,control:b.control}
 return [{...base,v:5,taste:s.profile},{...base,v:6,taste:s.learning.now.mixed,roundId:b.roundId||0}]
}
function remember(s,signal){
 s.learning.signals.unshift(signal)
 s.learning.signals.length=Math.min(120,s.learning.signals.length)
 update(s,signal.at)
}
// The first complete listen is a baseline. Up to two subsequent listens
// per passage and rolling 24h window provide weaker evidence than a save.
export function heard(s,b,stage,number,traits,at=Date.now()){
 if(!s.personalize||!traits)return false
 const plays=s.learning.plays,key=[b.id,stage,number].join(':')
 const last=plays[key]
 if(!last||at-last.at>=day){
  plays[key]={at,n:1}
  if(Object.keys(plays).length>600)delete plays[Object.keys(plays)[0]]
  return false
 }
 if(last.n>=3)return false
 last.n++
 remember(s,{type:'repeat',at,traits:slim(traits),key})
 journal(s,'repeat',b,stage,at,number)
 return true
}
// Use absolute differences because the within-song residuals sum towards zero.
export function contrast(winner,other){
 const delta=k=>winner.reduce((v,a,j)=>v+a[k]-other[j][k],0)/winner.length
 return {density:clip(delta('count')/1.6),height:clip(delta('mid')/1.4),
  rhythm:winner.some(a=>a.beat)||other.some(a=>a.beat)?clip(delta('beat')/.12):null}
}
export function vote(s,b,key,traits,at=Date.now()){
 const h=s.learning
 h.signals=h.signals.filter(e=>e.type!=='vote'||e.key!==key)
 if(traits&&s.personalize)remember(s,{type:'vote',key,at,traits})
 else update(s,at)
 journal(s,traits?'vote':'tie',b,5,at)
}
// Only uninterrupted playback of at least 4.5 seconds per five-second cell
// qualifies. A new voice (including a seek) starts a new coverage interval.
export function cover(v,pos,audible,accept){
 const x=v.coverage??={pos:v.off,seconds:0,done:-1}
 if(!audible||pos<x.pos||pos-x.pos>1){x.pos=pos;x.seconds=0;return}
 while(x.pos<pos){
  const n=Math.floor(x.pos/5),boundary=(n+1)*5
  const end=Math.min(pos,boundary)
  x.seconds+=end-x.pos;x.pos=end
  if(x.seconds>=4.5&&x.done!==n){x.done=n;accept(n)}
  if(end===boundary)x.seconds=0
 }
}
export function plant07(id,text,seed,f,s,roundId=0){
 return {...plant06(id,text,seed,f,s,roundId),v:7,factors:s.personalize?controls(s.learning.profile):null}
}
export function upgrade07(v6,...older){
 const s=v6||upgrade06(...older)
 const old=s.branches[s.active]
 s.learning.choices=[]
 update(s)
 if(v6){
  const b=plant07(s.branches.length,old.text||styles[old.style]?.[0]||'月夜',old.seed??48313,
   s.saved.find(f=>f.id===old.pin),s,old.roundId||0)
  b.parent=old.id;b.index=old.index;s.active=b.id;s.branches.push(b)
  journal(s,'import',b,b.index)
 }else{old.v=7;update(s)}
 return s
}
export function chooseFactor(s,b,axis,sign,at=Date.now()){
 if(!s.personalize||!factorAxes.includes(axis)||![-1,0,1].includes(sign))return
 const h=s.learning
 h.choices=h.choices.filter(e=>e.id!==b.id||e.axis!==axis)
 if(sign)h.choices.unshift({axis,id:b.id,sign,at})
 h.choices.length=Math.min(120,h.choices.length)
 update(s,at)
 journal(s,'factor',b,5,at)
 Object.assign(h.history[0],{axis,sign})
}
export function plant08(id,text,seed,f,s,roundId=0){
 return {...plant06(id,text,seed,f,s,roundId),v:8,factors:s.personalize?settings(s.learning.profile):null}
}
function directControls(control){
 const next={...control,ensemble:1,compact:true,interlude:'bud',directBloom:'refrain',bloomArc}
 delete next.introLoops
 return next
}
// Keep legacy data in place. Branch IDs double as array indexes, so removing
// or renumbering hidden entries would break references to retained songs.
export const catalogueSong=b=>!!(b?.cycle&&seedInfo(b.theme))
export function resumeCatalogue(s){
 const current=s.branches[s.active]
 const song=catalogueSong(current)?current:s.branches.findLast(catalogueSong)
 if(song)s.active=song.id
 return song
}
// Migrate previously created loop songs as well as their frozen stage recipes.
// Keep the original recipe for any saved audio excerpt that changes position.
export function migrateLoops(s){
 for(const b of s.branches){
  if(!catalogueSong(b)||b.control?.bloomArc===bloomArc)continue
  if(b.control?.directBloom==='refrain'){
   // Only the bloom changes. Keep every previously saved excerpt reproducible.
   for(const f of s.saved)if(f.branch===b.id&&f.stage===5&&!f.original)f.original=recipe(b,5)
   b.control=directControls(b.control)
   const rec=b.records[5]
   if(rec?.motif)rec.motif={...rec.motif,control:directControls(rec.motif.control)}
   if(b.index===5)b.offset=0
   continue
  }
  const previousEnding=b.control?.directBloom===true
  const legacyBreak=b.control?.interlude===true
  for(const f of s.saved){
   if(f.branch!==b.id||!f.stage||f.original)continue
   if(previousEnding&&f.stage!==5)continue
   if(b.control?.interlude&&(f.stage===1||f.stage===3||f.stage===4&&!legacyBreak))continue
   f.original=recipe(b,f.stage)
  }
  if(legacyBreak&&b.records[interlude]&&!b.records[4])b.records[4]={...b.records[interlude]}
  b.control=directControls(b.control)
  for(const [id,rec] of Object.entries(b.records)){
   if(+id===interlude||!rec?.motif?.cycle)continue
   rec.motif={...rec.motif,control:directControls(rec.motif.control)}
  }
  if(b.index===interlude){b.index=3;b.offset=0}
  else if(b.index===5||b.offset>=duration(b.index,b))b.offset=0
 }
}
// Sibling previews share all inputs except mood. Only the confirmed draft is stored.
export function moodCandidates(s,theme,pin,seed){
 const f=s.saved.find(v=>v.id===pin)
 return moods.map(({title,mix,energy,register},i)=>{
  const b=plant08(s.branches.length,title,seed,f,s)
  if(mix){
   b.style=mix.indexOf(Math.max(...mix))
   b.control={...b.control,hits:[title],style:b.style,mood:i,mix,energy,register}
  }
  b.control={...directControls(b.control),quality:10}
  return {...b,theme,cycle:true,backing:backing(theme,i,seed)}
 })
}
export function upgrade08(v7,...older){
 const s=v7||upgrade07(...older)
 const old=s.branches[s.active]
 s.learning.adaptive=importChoices(s.learning.choices)
 update(s)
 if(v7){
  const b=plant08(s.branches.length,old.text||styles[old.style]?.[0]||'月夜',old.seed??48313,
   s.saved.find(f=>f.id===old.pin),s,old.roundId||0)
  b.parent=old.id;b.index=old.index;s.active=b.id;s.branches.push(b)
  journal(s,'import',b,b.index)
 }else{
  old.v=8
  if(!older.some(Boolean))old.cycle=true
  update(s)
 }
 return s
}
export function respond(s,b,q,answer,at=Date.now()){
 if(!s.personalize)return
 const e=record(s.learning.adaptive,b.id,q,answer,at)
 update(s,at)
 // Re-selecting a side in this open trial replaces its journal row, too.
 if(s.learning.history[0]?.trial===e.seq)s.learning.history.shift()
 journal(s,e.kind,b,5,at)
 Object.assign(s.learning.history[0],{trial:e.seq,axis:e.axis,sign:answer,levels:e.pair,before:e.previous,after:s.learning.profile[e.axis].value})
 return e
}
