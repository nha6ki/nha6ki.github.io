// Fit a small conditional rhythm model to all NMP extracts. Keep no borrowed
// phrases in the model. Count beat positions and signed within-bar intervals.
import {notable} from './notable.mjs'
import {titles} from './titles-en.mjs'
import {parse,seedCells,seedInfo,seedName} from './score.mjs'
import {generator,moods} from './generate.mjs'

const descriptions=new Map()
function describe(id){
 if(descriptions.has(id))return descriptions.get(id)
 const bars=Array.from({length:4},()=>[])
 const line=seedCells(id).flatMap((c,i)=>parse(c[1]).map(([t,p])=>[8*i+t,p]))
 let jumps=0,offbeats=0,total=0
 for(const [i,[t,p]] of line.entries()){
  bars[Math.floor(t/4)].push([t%4,p])
  offbeats+=Math.abs(Math.round(t)-t)>.15
  total+=p
  if(i)jumps+=Math.abs(p-line[i-1][1])
 }
 const n=line.length
 const entry={id,bars,n,off:offbeats/n,motion:jumps/(n-1),height:total/n}
 descriptions.set(id,entry)
 return entry
}
const blank=()=>({count:0,hits:Array(8).fill(0),steps:Array(25).fill(0),pairs:0})
const group=bar=>+(bar.length>=4)*2+Number(bar.some(([b])=>Math.abs(b-Math.round(b))>.18))
export function learn(ids){
 const overall=blank(),local=Array.from({length:4},blank)
 const pool=ids.map(describe)
 for(const {bars} of pool)for(const bar of bars){
  for(const entry of [overall,local[group(bar)]]){
   entry.count++
   const occupied=new Set()
   for(const [i,[b,p]] of bar.entries()){
    if(i){
     const step=p-bar[i-1][1]
     if(Math.abs(step)<=12){entry.steps[12+step]++;entry.pairs++}
    }
    const tick=Math.min(7,Math.round(b*2))
    if(occupied.has(tick))continue
    occupied.add(tick)
    entry.hits[tick]++
   }
  }
 }
 return {pool,overall,local}
}
let fitted
const model=()=>fitted??=learn(notable.map(s=>s.id))
function sample(list,weight,rng){
 const weights=list.map(weight)
 let x=rng()*weights.reduce((a,b)=>a+b,0)
 return list.find((v,i)=>(x-=weights[i])<0)??list.at(-1)
}
const englishName=id=>titles[id]??seedInfo(id)?.original??seedName(id)
function different(a,b){
 const edition=seedInfo(a.id)?.edition
 return a.id!==b.id&&seedName(a.id)!==seedName(b.id)&&englishName(a.id)!==englishName(b.id)&&
  (!edition||edition!==seedInfo(b.id)?.edition)
}
const distance=(a,b)=>Math.abs(a.n-b.n)/13+Math.abs(a.off-b.off)*1.8+
 Math.abs(a.motion-b.motion)/4+Math.abs(a.height-b.height)/9

// Draw the first seed across the whole catalogue, including the very first
// visit. Sample its partner by musical contrast, then randomize A/B order.
export function offerSeeds(currentTheme,shown,seed){
 const rng=generator(seed)
 const all=model().pool
 const eligible=s=>s.id!==currentTheme
 let options=all.filter(s=>eligible(s)&&!shown.has(s.id))
 if(!options.length){shown.clear();options=all.filter(eligible)}
 const a=options[Math.floor(rng()*options.length)]
 let others=options.filter(s=>different(a,s))
 // An odd final seed is still played. Only its partner starts a fresh round.
 // If several related excerpts remain, keep them eligible for the next draw.
 if(!others.length){
  if(options.length===1)shown.clear()
  others=all.filter(s=>eligible(s)&&different(a,s))
 }
 const b=sample(others,s=>.25+Math.min(2,distance(a,s))**2,rng)
 shown.add(a.id)
 shown.add(b.id)
 return rng()<.5?[a.id,b.id]:[b.id,a.id]
}

// Draw one backing pattern per bar and store it on the draft. This preserves
// the preview across stages, playback and future revisions of the corpus.
export function backing(theme,style,seed,corpus=model()){
 const rng=generator(seed+7919*(style+1))
 return describe(theme).bars.map(bar=>{
  const local=corpus.local[group(bar)],all=corpus.overall
  const mass=i=>.72*(local.hits[i]+1)/(local.count+2)+.28*(all.hits[i]+1)/(all.count+2)
  const free=i=>bar.every(([t])=>Math.abs(t-i/2)>.21)
  const offbeat=moods[style].offbeat??[.85,1.3,1.6,1.35,1.1,2.2,.52,1.92][style]
  const weight=i=>mass(i)*(free(i)?1:.23)*(i%2?offbeat:1)
  const bass=sample([3,4,5],weight,rng)
  const stab=sample([4,5,6],i=>weight(i)*(i===bass?.25:1),rng)
  const gaps=[1,2,3,4,5,6,7].filter(free)
  const first=sample(gaps,i=>mass(i)*(i<5?2:1),rng)
  const second=sample(gaps.filter(i=>i>=first+2),mass,rng)
  return {bass,stab,fill:[first,second].filter(Number.isFinite)}
 })
}

export function intervalMass(local,global,step){
 const prob=stats=>(stats.steps[12+step]+1)/(stats.pairs+25)
 return .72*prob(local)+.28*prob(global)
}

// A two-note answer. Every candidate belongs to the *sounding* chord.
// Use the same local/global blend as the beat model. The score favours
// separation from the piano and stays near the mood's intended register.
export function answer(theme,bar,tones,times,line,register,rng,corpus=model()){
 const local=corpus.local[group(describe(theme).bars[bar])]
 const global=corpus.overall
 const center=line.reduce((a,n)=>a+n[2],0)/line.length-7+3*register
 const weight=(p,t)=>{
  let cost=.13*Math.abs(p-center)
  for(const [,start,q,d] of line){
   const overlap=Math.min(t+.67*.625,start+d)-Math.max(t,start)
   if(overlap<=0)continue
   const gap=Math.abs(p-q)
   if(gap===1||gap===11||gap===13)cost+=15*overlap
   if(!gap)cost+=5*overlap
  }
  return Math.exp(-cost)
 }
 const mass=times.map(t=>tones.map(p=>weight(p,t)))
 const choices=[]
 for(const [i,a] of tones.entries())for(const [j,b] of tones.entries()){
  const step=b-a
  if(!step||Math.abs(step)>7)continue
  const prior=intervalMass(local,global,step)
  choices.push({pair:[a,b],mass:prior*mass[0][i]*mass[1][j]})
 }
 return sample(choices,c=>c.mass,rng).pair
}
