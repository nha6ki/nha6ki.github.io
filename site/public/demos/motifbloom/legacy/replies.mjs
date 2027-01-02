// Compatibility only. Pre-statistical saves contain a seed, not reply notes.
// Keep training features, chord encoding and weights off the new-song path.
import {generator} from '../generate.mjs'
import {parse} from '../score.mjs'
import {gru} from './sequence.mjs'
const unpack=x=>Array.isArray(x)?x:undefined
const harmony={
 Z:[38,50,54,57,62],
 G:[31,50,54,57,59], F:[30,49,52,57,61], B:[35,50,54,57,61],
 E:[28,50,54,55,59], A:[33,49,55,59,64], D:[38,54,57,61,64],
 C:[37,52,57,59,64], S:[33,50,55,59,62], T:[35,51,57,60,66],
 M:[34,50,53,57,62], H:[30,50,57,61,64]
}

// One token per eighth note: no attack (0), or one of 26 MIDI pitches.
const inputPitches=Array.from({length:26},(_,i)=>61+i)
function features(k,h,t,ref,seq){
 const hot=(n,m)=>Array.from({length:m},(_,i)=>Number(n===i))
 const last=seq.at(-1),prev=seq.at(-2)
 const prior=last?.[1]??74
 const note=ref.findLast(n=>n[0]<=t/2+.16)||ref[0]
 const near=ref.find(n=>n[0]>t/2+.16)||note
 const pitch=note[1],step=near[1]-pitch
 const has=ref.some(n=>Math.round(n[0]*2)===t)
 const gap=Math.min(8,t-(last?.[0]??-5))
 return [
  ...hot(k,4),...hot(t%8,8),+(t>=8),+(t===0),+(t>=14),
  ...hot(gap-1,8),+(!!last),...hot(prior%12,12),(prior-74)/8,
  (prior-(prev?.[1]??prior))/8,+has,(pitch-74)/8,step/7,
  ...hot(pitch%12,12),...Array.from({length:12},(_,j)=>+h.some(p=>p%12===j)),
  ...inputPitches.map(p=>Math.exp(-.17*(prior-p)**2)),
  ...inputPitches.map(p=>Math.exp(-.2*(pitch-p)**2))
 ]
}

const [W,U,b,V,c]=gru.map(w=>Array.isArray(w[0])?w.map(row=>new Float64Array(row)):new Float64Array(w)),m=V.length
function affine(x,w,y){
 for(let i=0;i<x.length;i++)if(x[i]){
  const row=w[i],value=x[i]
  for(let j=0;j<y.length;j++)y[j]+=value*row[j]
 }
 return y
}
const sig=x=>1/(1+Math.exp(-x))
function step(x,h){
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
// A pitch shift in scale degrees, keeping a small margin for turns near either boundary.
function contour(line,sign,control){
 const center=line.reduce((a,n)=>a+n[1],0)/line.length
 const bias=Math.round((73+control.register*4-center)*.35)+sign
 return line.map(([t,p])=>[t,nearest(p+bias)])
}
function candidate(pair,ref,control,rng){
 const h=new Float64Array(m),seq=[]
 let cost=0
 for(let t=0;t<16;t++){
  const ch=pair[t>>3],on=ref.find(n=>Math.round(n[0]*2)===t)
  const x=features(control.style,harmony[ch],t,ref,seq)
  x.splice(0,4,...control.mix)
  const logits=step(x,h)
  // Advance the network on rests, but only choose pitches at seed onsets.
  if(!on)continue
  const p0=seq.at(-1)?.[1],accent=t%8===0
  let best=-Infinity,win=0
  for(const p of accent?tones[ch]:scale){
   const member=tones[ch].includes(p)
   let score=logits[p-60]-.13*Math.abs(p-(73+control.register*6))
   if(member)score+=t%2===0?.83:.11
   if(p0){
    score-=.45*jump(p,p0)
    if(p===p0)score-=seq.at(-2)?.[1]===p?6:1.68
   }
   score-=.55*Math.abs(p-on[1])
   const delta=on[1]-ref[Math.max(0,seq.length-1)][1]
   if(seq.length)score-=.38*Math.abs(p-p0-delta)
   score-=.61*Math.log(-Math.log(rng()||1e-8))
   if(score>best){win=p;best=score}
  }
  if(!win)continue
  if(p0)cost+=jump(p0,win)**2*.25
  if(win===p0)cost+=1.3
  if(t%2===0&&!tones[ch].includes(win))cost+=.65
  seq.push([t,win])
 }
 cost+=Math.abs(seq.length-8-2.2*control.energy)*.46
 return {seq,cost}
}

// Rank six pitch contours. Only the last two pitches guide the reply.
function vary(line,pair,control,rng){
 let best
 for(const d of [0,-2,2,0,3,-3]){
  const guide=contour(line,d,control)
  const a=candidate(pair,guide,control,rng)
  let exact=true
  for(const [u,[,p]] of a.seq.entries()){
   if(p!==line[u][1])exact=false
   if(!u)continue
   const dy=p-a.seq[u-1][1],dx=line[u][1]-line[u-1][1]
   a.cost+=.26*Math.abs(dy-dx)+(Math.sign(dy)!==Math.sign(dx)?3:0)
  }
  if(exact)a.cost+=100
  if(!best||best.cost>a.cost)best=a
 }
 return best.seq
}

const snap=(p,set)=>set.reduce((a,b)=>Math.abs(b-p)<Math.abs(a-p)?b:a)
export function makeReplies(r,cells){
 // Derive one quiet two-note response per cell from the existing GRU.
 // Reuse the same response, leaving most loops without a fill.
 const rng=generator(r.seed+317*(r.roundId||0))
 return cells.map((cell,part)=>{
  const source=unpack(r.ref)||cell
  const line=vary(parse(source[1]),cell[0],r.control,rng)
  const tones=harmony[cell[0][1]].slice(1).flatMap(p=>[p,p+12,p+24]).filter(p=>p>=57&&p<=81).sort((a,b)=>a-b)
  const a=snap((line.at(-2)?.[1]??71)-7,tones)
  const dir=(!r.ref&&r.backing?.[part*2+1].direction)||(line.at(-1)[1]>=a+7?1:-1)
  const span=1+Math.round(2*(1+(r.factors?.contour??0)))
  const idx=tones.indexOf(a)
  const b=tones[idx+dir*span]??tones[idx-dir*span]??tones[0]
  return [a,b]
 })
}
