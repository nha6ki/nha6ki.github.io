// Rank the exact four bars that will play, without synthesizing 64 audio buffers.
import {recipe} from './songs.mjs'
import {seedPiano} from './score.mjs'
import {ensemble} from './ensemble.mjs'
import {generator,moods,moodGroups} from './generate.mjs'
const unit=x=>Math.min(1,Math.max(0,x))
const overlap=(a,b)=>{
 let both=0
 for(const k of a)if(b.has(k))both++
 return both/Math.max(1,a.size+b.size-both)
}
export function similarity(a,b){
 return (overlap(a.voices,b.voices)+overlap(a.beats,b.beats)+overlap(a.chroma,b.chroma))/3
}
export function describeDrafts(drafts){
 const piano=seedPiano(drafts[0].theme),line=piano.notes
 const grid=t=>Math.round(t*6.4)
 const melody=new Set(line.map(n=>grid(n[1])))
 const density=unit((line.length-6)/21)
 const high=unit((line.reduce((s,n)=>s+n[2],0)/line.length-62)/18)
 const sync=line.filter(n=>grid(n[1])%4).length/line.length
 return drafts.map((b,id)=>{
  const {notes}=ensemble(2,recipe(b,2),piano)
  const voices=new Set(),beats=new Set(),chroma=new Set(),attacks=new Set()
  let power=0,sum=0,n=0
  for(const [v,t,p,,gain] of notes){
   if(v==='lead')continue
   if(v==='kit'){beats.add(grid(t));power+=gain**2;continue}
   if(v.startsWith('blend')){voices.add('nylon');voices.add('rhodes')}
   else voices.add(v)
   if(v==='bass'||v==='sub')continue
   attacks.add(grid(t));chroma.add(12*Math.floor(t/2.5)+p%12)
   sum+=p;n++
  }
  const activity=unit((attacks.size-4)/38)
  const register=unit((sum/Math.max(n,1)-48)/24)
  const pulse=unit(Math.sqrt(power)/1.4)
  const syncopation=[...attacks].filter(t=>t%4).length/Math.max(1,attacks.size)
  let weight=0,inside=0
  for(const [,t,p,d] of line){
   const w=Math.min(1.25,d)*(grid(t)%4?1:1.6)
   weight+=w
   if(chroma.has(12*Math.floor(t/2.5)+p%12))inside+=w
  }
  // Give a busier piano more space, and avoid doubling every attack.
  const fit=.37*inside/Math.max(.01,weight)+.26*(1-Math.abs(activity-(.78-.69*density)))+
   .16*(1-Math.abs(register-(.74-.56*high)))+.11*(1-overlap(melody,attacks))+
   .10*(1-Math.abs(syncopation-sync))
  return {id,theme:b.theme,voices,beats,chroma,fit,activity,register,pulse,syncopation}
 })
}
// Catalogue groups describe imagery. Compare sound separately, using the
// actual backing of this seed rather than the name or colour of the card.
const groupOf=moods.map((_,id)=>moodGroups.findIndex(g=>g.ids.includes(id)))
function contrast(a,b){
 return .45*Math.abs(a.activity-b.activity)+.4*Math.abs(a.pulse-b.pulse)+.15*Math.abs(a.register-b.register)
}
export function rankMoods(profiles,seed){
 // Keep small tie breaks stable for the same draft but independent of the
 // shared backing RNG, including when comparing themes at a fixed seed.
 let salt=seed
 for(const c of profiles[0].theme||'')salt=Math.imul(salt ^ c.charCodeAt(0),16777619)
 const rng=generator(salt)
 const ratings=profiles.map(({id,fit})=>({id,fit,jitter:rng()}))
 // One appearance per group in every two pages. Generate all pages once so
 // going back restores the same cards.
 const fits=profiles.map(p=>p.fit).sort((a,b)=>b-a)
 const pages=[],usedGroups=new Set()
 while(ratings.length){
  if(pages.length%2===0)usedGroups.clear()
  const page=[],first=pages.length===0
  while(page.length<4){
   const slot=page.length
   let pool=ratings.filter(r=>!usedGroups.has(groupOf[r.id]))
   if(first){
    // Anchor in the top eight. Prefer the upper three quarters even for
    // discovery. Three excluded groups can remove at most 24 of 48.
    const strong=pool.filter(r=>r.fit>=fits[slot===0?7:47])
    pool=strong
    const distinct=pool.filter(r=>!page.some(j=>moods[j].icon===moods[r.id].icon))
    if(distinct.length)pool=distinct
   }
   let best=-Infinity,pick
   for(const r of pool){
    const p=profiles[r.id]
    let closest=0,spread=0
    for(const j of page){
     closest=Math.max(closest,similarity(p,profiles[j]))
     spread+=contrast(p,profiles[j])/page.length
    }
    const base=r.fit+.06*r.jitter
    if(first){
     // Stop rewarding ever more extreme differences.
     closest=Math.max(.25,closest)
     spread=Math.min(.35,spread)
    }
    // Balance melodic fit, rhythmic contrast and variety.
    let value=base-.42*closest
    if(first){
     if(slot===0)value=base
     if(slot===2)value=base-.46*closest+.4*spread
     if(slot===3)value=base+.10*r.jitter-.65*closest+.12*spread
     value-=.35*Math.max(0,closest-.36)
    }
    if(value>best){best=value;pick=r}
   }
   usedGroups.add(groupOf[pick.id])
   page.push(pick.id)
   ratings.splice(ratings.indexOf(pick),1)
  }
  pages.push(page)
 }
 return pages
}
