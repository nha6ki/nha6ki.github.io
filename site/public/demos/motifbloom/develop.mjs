import {gru} from './sequence.mjs'
import {features,parse} from './features.mjs'
import {book,harmony} from './score.mjs'
import {unpack,generator,chords} from './generate.mjs'
const [W,U,b,V,c]=gru,m=V.length
function affine(x,w,y){
 for(let i=0;i<x.length;i++)if(x[i]){
  const row=w[i]
  for(let j=0;j<y.length;j++)y[j]+=x[i]*row[j]
 }
 return y
}
const sig=x=>1/(1+Math.exp(-x))
export function step(x,h){
 const a=affine(x,W,b.slice()),q=affine(h,U,new Float64Array(3*m))
 for(let j=0;j<m;j++){
  const z=sig(a[j]+q[j]),r=sig(a[j+m]+q[j+m])
  h[j]=z*h[j]+(1-z)*Math.tanh(a[j+2*m]+r*q[j+2*m])
 }
 return affine(h,V,c.slice())
}
const scale=Array.from({length:24},(_,i)=>62+i).filter(p=>[1,2,4,6,7,9,11].includes(p%12))
const tones=Object.fromEntries(Object.entries(harmony).map(([k,notes])=>[k,scale.filter(p=>notes.some(n=>(p-n)%12===0))]))
const nearest=x=>scale.reduce((a,v)=>Math.abs(x-v)<Math.abs(x-a)?v:a)
const jump=(a,b)=>Math.max(0,Math.abs(a-b)-4)
const melody=x=>parse(x[1])
const first=x=>melody(x)[0][1]
const last=x=>melody(x).at(-1)[1]
const encode=seq=>seq.map(([t,p])=>t+':'+p).join(' ')
// A pitch shift in scale degrees, keeping a small margin for turns near either boundary.
function contour(line,sign,control){
 const center=line.reduce((a,n)=>a+n[1],0)/line.length
 const bias=Math.round((73+control.register*4-center)*.35)+sign
 return line.map(([t,p])=>[t,nearest(p+bias)])
}
function candidate(pair,ref,prev,next,control,rng,echo){
 const h=new Float64Array(m),seq=[],out=[]
 let cost=0
 for(let t=0;t<16;t++){
  const ch=pair[t>>3],on=ref.find(n=>Math.round(n[0]*2)===t)
  const x=features(control.style,harmony[ch],t,ref,seq)
  x.splice(0,4,...control.mix)
  const logits=step(x,h)
  const p0=seq.at(-1)?.[1]??prev, gap=t-(seq.at(-1)?.[0]??-6)
  const accent=t%8===0
  // The variation keeps the original attack grid, including sixteenth-note syncopations.
  if(echo&&!on)continue
  let best=!echo&&!accent&&gap<4-control.energy?logits[0]-control.energy*1.65-.76*Math.log(-Math.log(rng()||1e-8)):-Infinity
  let win=0
  const remaining=t>=12&&(!echo||ref.at(-1)===on)
  for(const p of accent?tones[ch]:scale){
   const member=tones[ch].includes(p)
   let score=logits[p-60]-.13*Math.abs(p-(73+control.register*6))
   if(member)score+=t%2===0?.83:.11
   if(p0){
    score-=.45*jump(p,p0)+(seq.length?0:.28*jump(p,p0))
    if(p===p0)score-=seq.at(-2)?.[1]===p?6:1.68
   }
   if(remaining&&next)score-=.34*jump(p,next)
   if(echo){
    score-=.55*Math.abs(p-on[1])
    const delta=on[1]-ref[Math.max(0,seq.length-1)][1]
    if(seq.length)score-=.38*Math.abs(p-p0-delta)
   }
   score-=(echo?.61:.82)*Math.log(-Math.log(rng()||1e-8))
   if(score>best){win=p;best=score}
  }
  if(!win)continue
  if(p0)cost+=jump(p0,win)**2*(seq.length?.25:.9)
  if(win===p0)cost+=1.3
  if(t%2===0&&!tones[ch].includes(win))cost+=.65
  seq.push([t,win]);out.push([echo?on[0]:t/2,win])
 }
 if(next)cost+=jump(next,out.at(-1)[1])**2
 cost+=Math.abs(out.length-8-2.2*control.energy)*.46
 return {cell:[pair,encode(out)],cost}
}
export function compose(stage,form,memory,recipe){
 const {style:k,seed,control}=recipe
 const rng=generator(seed+101*stage),source=unpack(recipe.ref)
 const fixed=i=>form[i]==='a'||form[i]==='b'||stage===5&&i>=28?book[form[i]]:null
 const result=[],motifs=new Map()
 for(let i=0;i<form.length;i++){
  const code=form[i]
  if(fixed(i)){result.push(fixed(i));continue}
  const prev=i?last(result[i-1]):null,next=fixed(i+1)?first(fixed(i+1)):null
  const echo=!!source&&i===memory
  const prior=motifs.get(code)
  if(prior&&(!prev||!jump(prev,first(prior)))&&(!next||!jump(next,last(prior)))&&rng()<.62){
   result.push(prior);continue
  }
  // Plan two-bar phrases. Alternate reference-driven replies with independent
  // developments so a favorite does not dominate the whole arrangement.
  const inherit=source&&(echo||stage===1||i%3===0||Math.abs(i-memory)===1)
  const base=inherit?source:prior??(code==='X'?book.a:book[code])
  const line=melody(base)
  let best
  for(let j=0;j<5;j++){
   const pair=i===form.length-2?'EA':chords[k][Math.floor(rng()*6)]
   const ref=contour(line,[0,2,-2,3,-3][j]+(i%3-1),control)
   const a=candidate(pair,ref,prev,next,control,rng,echo)
   if(echo){
    const notes=melody(a.cell)
    const same=notes.filter(([t,p],j)=>p===line[j][1]).length
    if(same===line.length)a.cost+=100
    for(let u=1;u<notes.length;u++){
     const step=notes[u][1]-notes[u-1][1],d=line[u][1]-line[u-1][1]
     a.cost+=.3*Math.abs(step-d)+(Math.sign(step)!==Math.sign(d)?3:0)
    }
   }
   if(!best||a.cost<best.cost)best=a
  }
  motifs.set(code,best.cell);result.push(best.cell)
 }
 return result
}

// Phrase-level generation on a planned pair of chords. Six proposals explore
// register and motion. Timings are locked for thematic statements only.
export function vary(base,pair,prev,next,control,rng,lock=false,lift=0){
 const line=melody(base)
 let best
 for(const d of [0,-2,2,0,3,-3]){
  const guide=contour(line,lift+d,control)
  const a=candidate(pair,guide,prev,next,control,rng,lock)
  const notes=melody(a.cell)
  if(lock){
   let exact=true
   for(let u=0;u<notes.length;u++){
    const p=notes[u][1]
    if(p!==line[u][1])exact=false
    if(!u)continue
    const dy=p-notes[u-1][1],dx=line[u][1]-line[u-1][1]
    a.cost+=.26*Math.abs(dy-dx)+(Math.sign(dy)!==Math.sign(dx)?3:0)
   }
   if(exact)a.cost+=100
  }
  if(prev)a.cost+=jump(prev,first(a.cell))**2
  if(next)a.cost+=jump(next,last(a.cell))**2
  if(!best||best.cost>a.cost)best=a
 }
 return best.cell
}
