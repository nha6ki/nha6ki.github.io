// Content-based preference inference. Each observation compares the saved
// two bars with other passages from the same stage, not with other listeners.
import {unpack} from './generate.mjs'
import {parse} from './features.mjs'
const clamp=x=>Math.max(-1,Math.min(1,x))
const mean=a=>a.reduce((sum,x)=>sum+x,0)/a.length
export function observations({letters,notes}){
 const drum=letters.map(()=>0)
 for(const [voice,t,,,gain] of notes)if(voice==='kit')drum[Math.floor(t/5)]+=gain*gain
 const raw=letters.map((cell,i)=>{
  const line=parse(unpack(cell)[1])
  return {count:line.length,mid:mean(line.map(n=>n[1])),beat:Math.sqrt(drum[i])}
 })
 const avgCount=mean(raw.map(v=>v.count)),avgPitch=mean(raw.map(v=>v.mid))
 const avgDrum=mean(raw.map(v=>v.beat)),max=Math.max(...raw.map(v=>v.beat))
 return raw.map(({count,mid,beat})=>({
  count,mid,beat,
  density:clamp(.72*(count-avgCount)/3+.28*(count-8)/4),
  height:clamp(.72*(mid-avgPitch)/4+.28*(mid-73)/5),
  rhythm:max?clamp((beat-avgDrum)/(.55*max)):null
 }))
}
export function estimate(saved){
 const distinct=new Set(),samples=[]
 for(const f of saved){
  if(!f.traits)continue
  const key=unpack(f.letter)[1]+'|'+Math.round(f.traits.beat*10)
  if(distinct.has(key))continue
  distinct.add(key)
  samples.push(f.traits)
  if(samples.length===24)break
 }
 const profile={n:samples.length}
 for(const axis of ['density','height','rhythm']){
  const values=samples.map(s=>s[axis]).filter(Number.isFinite)
  // Two neutral pseudo-observations damp a single save. A stage with no
  // drums at all is not evidence that the listener dislikes percussion.
  profile[axis]=Number((values.reduce((a,b)=>a+b,0)/(values.length+2)).toFixed(4))
  if(axis==='rhythm')profile.percussive=values.length
 }
 return profile
}
export function influence(recipe,stage){
 const t=[5,6].includes(recipe?.v)&&recipe.taste
 if(!t?.n||stage===0)return null
 const c=recipe.control
 const weight=[0,.5,.68,.8,.9,1][stage]
 return {
  density:t.density*weight*(1-.6*Math.abs(c.energy)),
  height:t.height*weight*(1-.55*Math.abs(c.register)),
  rhythm:c.kit===0?0:t.rhythm*weight*(c.kit>1?.55:1)
 }
}
