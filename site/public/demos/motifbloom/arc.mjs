import {influence} from './taste.mjs'
import {harmony,seedCells} from './score.mjs'
import {parse} from './features.mjs'
import {unpack,generator} from './generate.mjs'
import {vary} from './develop.mjs'
const tune=c=>parse(c[1])
const first=c=>tune(c)[0][1],last=c=>tune(c).at(-1)[1]
const clamp=x=>Math.min(1,Math.max(-1,x))
// Linked four-bar harmonic routes. The latter half of a route answers
// the first, with cadential approaches reserved for the return.
const routes=[
 ['GH','EA','BF','GS','EF','GA','DB','EA'],
 ['BE','GA','DG','HF','EG','SA','BF','EA'],
 ['DB','GA','BF','EG','HF','EA','GH','SA'],
 ['GF','ED','BE','FA','GH','EF','DB','GA']
]
function fragment(line,pair,breath,prev,smooth){
 const notes=tune(line),times=breath?[0,2.5,4]:[0,1.5,4,6]
 const indices=breath?[0,1,2]:[0,1,2,4]
 let prior=prev
 return [pair,times.map((t,j)=>{
  const pitch=notes[indices[j]%notes.length][1]
  const choices=harmony[pair[t>>2]].flatMap(p=>[p,p+12,p+24,p+36]).filter(p=>p>=64&&p<=81)
  const edge=p=>smooth&&j===0&&prev?Math.max(0,Math.abs(p-prev)-6)**2:0
  const score=p=>edge(p)+Math.abs(p-pitch)+.95*Math.max(0,Math.abs(p-(prior??p))-4)+(p===prior?2:0)
  const p=choices.sort((a,b)=>score(a)-score(b))[0]
  prior=p
  return t+':'+p+'/'+(j===2&&breath?1.46:j===0?1.3:1.08)
 }).join(' ')]
}
export function arc(stage,recipe,parts,memory){
 const {control,seed,style}=recipe
 const [opening,answer]=seedCells(recipe.theme).map(unpack)
 const rng=generator(seed+stage*371)
 const route=routes[(style+Math.floor(rng()*routes.length))%routes.length]
 const source=unpack(recipe.ref),pref=influence(recipe,stage)
 // The answer born during germination has its own random stream. A new
 // favorite can change the song later without rewriting this identity.
 const signature=vary(opening,['GH','BE','DG','BF'][style],74,71,control,generator(seed+117),false)
 const smooth=pref&&(pref.height||pref.density||pref.rhythm)
 const anchor=i=>{
  const s=parts[i]
  if(!s||i===memory)return null
  const {key,j}=s
  if(stage===1)return [opening,null,signature,answer][i]
  if(key==='theme'||key==='reprise')return [opening,answer,signature,null][j]
  if(key==='end'&&j===1)return ['AZ',answer[1]]
  if(key==='rise'&&s.count===4&&j===2)return signature
  return null
 }
 const result=[],alternatives=[]
 for(const [i,{key,j,count,f}] of parts.entries()){
  const fixed=anchor(i)
  if(fixed){result.push(fixed);continue}
  const prev=i?last(result.at(-1)):null
  // Before a sparse fragment, aim for its opening pitch instead of
  // pulling the last note toward the preferred register.
  const upcoming=parts[i+1]?.key
  const landing=smooth&&(upcoming==='still'||upcoming==='end')
  const next=anchor(i+1)?first(anchor(i+1)):landing?first(upcoming==='end'?opening:signature):null
  const variation=i===memory
  if(key==='intro'||key==='still'||key==='end'){
   const slow=key==='end'?opening:key==='intro'?[opening,signature][j]:j%2?answer:signature
   const pair=key==='end'?'GE':key==='intro'?['DG','SA'][j]:['GH','EB','GF','ES'][j+4-count]
   result.push(fragment(slow,pair,key==='still'&&j===count-1,prev,smooth))
   continue
  }
  const peak=key==='crest',dev=key==='develop',rise=key==='rise'
  const energy=clamp(control.energy*.76+(peak?.39:rise?f*.63-.33:dev?.16-f*.48:-.11))
  const register=clamp(control.register*.72+(peak?.56:dev?.26-f*.58:rise?.38*f:-.04))
  const local=pref?{...control,energy:clamp(energy+1.06*pref.density),register:clamp(register+1.07*pref.height)}:{...control,energy,register}
  const material=variation?(source||opening):[opening,answer,signature,source||answer][j%4]
  const lock=variation||dev&&j%2===0||peak&&(j===0||j===2)
  const pair=key==='reprise'?'ED':peak&&j===count-1?'SA':
    dev?route[j]:peak?route[(j+4)%8]:rise?['BE','GH','GF','EA'][j+4-count]:stage===1?'DB':'EA'
  const lift=peak?3:dev?(j%4<2?2:-3):rise?Math.round(f*3)-2:0
  if(pref&&recipe.v===6&&!variation&&(dev||peak)&&j%4===1)
   alternatives.push({i,pair,energy,register,lift})
  result.push(vary(material,pair,prev,next,local,rng,lock,lift+(pref?Math.round(pref.height*5):0)))
 }
 // Write variations only after fixing the cadence, reference and all
 // intervening music. Both neighbors of each reply are now known.
 for(const {i,pair,energy,register,lift} of alternatives){
  const random=generator(seed+(recipe.roundId||0)*313+stage*37+i*191)
  const c={...control,energy:clamp(energy+.32*(random()-.5)),register:clamp(register+.4*(random()-.5))}
  const material=[opening,answer,signature,source||opening][Math.floor(random()*4)]
  result[i]=vary(material,pair,last(result[i-1]),first(result[i+1]),c,random,false,lift+(random()>.5?2:-2))
 }
 return result
}
