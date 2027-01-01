// Fit a small conditional rhythm model to all NMP extracts. Keep no borrowed
// pitches in a song's backing: only eighth-note positions and direction.
import {notable} from './notable.mjs'
import {titles} from './titles-en.mjs'
import {seedCells,seedInfo,seedName,seedPairs} from './score.mjs'
import {parse} from './features.mjs'
import {generator,unpack,moods} from './generate.mjs'

function describe(id){
 const bars=Array.from({length:4},()=>[])
 const line=seedCells(id).flatMap((c,i)=>parse(unpack(c)[1]).map(([t,p])=>[8*i+t,p]))
 let jumps=0,offbeats=0,total=0
 for(const [i,[t,p]] of line.entries()){
  bars[Math.floor(t/4)].push([t%4,p])
  offbeats+=Math.abs(Math.round(t)-t)>.15
  total+=p
  if(i)jumps+=Math.abs(p-line[i-1][1])
 }
 const n=line.length
 return {id,bars,n,off:offbeats/n,motion:jumps/(n-1),height:total/n}
}
const blank=()=>({count:0,hits:Array(8).fill(0),rise:Array(8).fill(0)})
const group=bar=>+(bar.length>=4)*2+Number(bar.some(([b])=>Math.abs(b-Math.round(b))>.18))
export function learn(ids){
 const overall=blank(),local=Array.from({length:4},blank)
 const pool=ids.map(describe)
 for(const {bars} of pool)for(const bar of bars){
  for(const entry of [overall,local[group(bar)]]){
   entry.count++
   const occupied=new Set()
   for(const [i,[b,p]] of bar.entries()){
    const tick=Math.min(7,Math.round(b*2))
    if(occupied.has(tick))continue
    occupied.add(tick)
    entry.hits[tick]++
    entry.rise[tick]+=Math.sign((bar[i+1]?.[1]??p)-p)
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
const originals=seedPairs.flat().map(describe)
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
export function offerSeeds(state,shown,seed){
 const rng=generator(seed)
 const all=model().pool.concat(originals)
 const recent=state.personalize?state.branches.filter(b=>b.theme&&b.parent==null).slice(-8).map(b=>b.theme):[]
 const last=recent.length?describe(recent.at(-1)):null
 const eligible=s=>!recent.includes(s.id)&&s.id!==state.branches[state.active]?.theme
 let options=all.filter(s=>eligible(s)&&!shown.has(s.id))
 if(!options.length){shown.clear();options=all.filter(eligible)}
 const a=last?sample(options,s=>1+5*Math.exp(-distance(last,s)),rng):options[Math.floor(rng()*options.length)]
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
  const direction=first==null?0:Math.sign(local.rise[first]+all.rise[first]*.1)
  return {bass,stab,fill:[first,second].filter(Number.isFinite),direction}
 })
}
