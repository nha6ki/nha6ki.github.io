// Transform the finished A.06 events. No second GRU draw, no change to
// velocities, gates, pan, event count or tempo. Coordinates are pre-reorder.
import {parse} from './features.mjs'
import {harmony} from './score.mjs'
import {plan} from './form.mjs'
const triads={
 G:[7,11,2],F:[6,9,1],B:[11,2,6],E:[4,7,11],A:[9,1,4],D:[2,6,9],
 C:[1,4,9],S:[9,2,4],T:[11,3,6],M:[10,2,5],H:[6,9,1],Z:[2,6,9]
}
const colors={G:[6,9],F:[4,11],B:[9,1],E:[2,6],A:[7,11],D:[1,4],
 C:[11,2],S:[7,11],T:[9,0],M:[9,0],H:[4,11],Z:[1,4]}
const nearest=(pitch,tones)=>{
 for(let d=0;d<=6;d++)for(const p of [pitch+d,pitch-d])if(tones.includes(p%12))return p
}
function voicing(ch,pitch,sign){
 const index=harmony[ch].slice(1).findIndex(p=>p===pitch||p+12===pitch)
 const simple=triads[ch]
 // Only use upper chord voices for added sevenths and ninths.
 const set=sign>0&&index>=2?[colors[ch][index-2]]:simple
 return nearest(pitch,set)
}
const dist=(a,b)=>Math.abs(a-b)
// Enumerate permutations of the pitches inside a bar. Keep the first
// attack and the end of each two-bar phrase fixed. Preserve the histogram.
function contour(tokens,sign){
 const pitches=tokens.map(t=>t[1])
 for(const bar of [0,1]){
  const ix=tokens.flatMap(([t],j)=>Math.floor(t/4)===bar?[j]:[]).slice(1).filter(j=>j<tokens.length-1)
  if(ix.length<2)continue
  const start=ix[0]-1,end=ix.at(-1)+1
  let best=Infinity,choice=ix
  function visit(left,seq,prev,cost){
   if(!left.length){
    const last=dist(prev,pitches[end])
    cost+=last*sign*-1+Math.max(0,last-7)*8
    if(cost<best){best=cost;choice=seq}
    return
   }
   for(const i of left){
    const d=dist(prev,pitches[i])
    visit(left.filter(j=>j!==i),[...seq,i],pitches[i],cost-d*sign+Math.max(0,d-7)*8+(d===0?2:0))
   }
  }
  visit(ix,[],pitches[start],0)
  const next=choice.map(i=>pitches[i])
  ix.forEach((j,i)=>pitches[j]=next[i])
 }
 return pitches
}
const allowed=(value,j)=>value&&((j*7)%11)/11<Math.min(1,Math.abs(value)*1.4)
export function varyScore(stage,r,parts,letters,notes,roles,memory){
 const f=r.factors||{},offsets=[],candidates=[],graded=r.v===8
 // Apply a partial preference to phrases that can actually move in the
 // requested direction. Already smooth phrases need no smoothing.
 const travel=p=>p.slice(1).reduce((sum,n,j)=>sum+dist(n,p[j]),0)
 if(f.contour)for(const [i,part] of parts.entries()){
  const active=(part.key==='develop'||part.key==='crest'||part.key==='rise'||stage===1&&i===3)&&i!==memory
  if(!active)continue
  const tokens=parse(letters[i][1]),before=tokens.map(n=>n[1])
  const p=contour(tokens,Math.sign(f.contour))
  const change=(travel(p)-travel(before))*Math.sign(f.contour)
  if(change>0)candidates.push({i,tokens,p,change})
 }
 const size=Math.ceil(candidates.length*Math.min(1,Math.abs(f.contour||0)*(graded?1:1.4)))
 for(const {i,tokens,p} of candidates.sort((a,b)=>b.change-a.change).slice(0,size)){
  letters[i]=[letters[i][0],tokens.map(([t,,d],j)=>t+':'+p[j]+(d==null?'':'/'+d)).join(' ')]
  offsets[i]=tokens.map(([,pitch],j)=>p[j]-pitch)
 }
 for(const [k,n] of notes.entries()){
  const {i,j,melody,chord,beat}=roles[k],part=parts[i]
  if(!part||i===memory||!(part.key==='develop'||part.key==='crest'||part.key==='rise'||stage===1&&i===3))continue
  if(melody&&offsets[i])n[2]+=offsets[i][j]
  if(graded){
   if(chord&&Number.isFinite(f.chord)){
    // Spread extensions across bars in the same deterministic order.
    const rank=((Math.floor(beat/4)*5)%8+.5)/8
    n[2]=voicing(chord,n[2],rank<(1+f.chord)/2?1:-1)
   }
   if(chord&&n[0]==='rhodes'&&Number.isFinite(f.color)){
    const mix=(1+f.color)/2
    n[0]=mix===0?'rhodes':mix===1?'nylon':'blend'+mix
   }
   if(Number.isFinite(f.swing)){
    const x=beat%1,mix=(1+f.swing)/2
    if(x>.15&&x<.85){
     const even=(.5-x)*Math.max(0,1-Math.abs(x-.5)*4)
     const late=.145*Math.sin(Math.PI*(x-.15)/.7)
     n[1]+=.625*(even*(1-mix)+late*mix)
    }
   }
   continue
  }
  if(chord&&allowed(f.chord,part.j))n[2]=voicing(chord,n[2],f.chord)
  if(chord&&n[0]==='rhodes'&&allowed(f.color,part.j))n[0]=f.color>0?'nylon':'rhodes'
  if(f.swing){
   const x=beat%1
   // A.06 already has a small, fixed humanization. Center eighth-note
   // offsets relative to that existing performance without changing gates.
   if(x>.15&&x<.85){
    const change=f.swing<0?(.5-x)*Math.max(0,1-Math.abs(x-.5)*4):.145*Math.sin(Math.PI*(x-.15)/.7)
    n[1]+=.625*change*Math.min(1,Math.abs(f.swing)*1.6)
   }
  }
 }
 if(stage===5&&(graded?Number.isFinite(f.space)&&f.space<1:f.space<0)){
  const order=plan(stage,r),newIndex=[]
  const expanded=order.flatMap(s=>Array(s.count).fill(s.key))
  for(let i=0;i<parts.length;i++){
   const {key,j}=parts[i]
   newIndex[i]=expanded.flatMap((k,t)=>k===key?[t]:[])[j]
  }
  for(const [k,n] of notes.entries())n[1]+=5*(newIndex[roles[k].i]-roles[k].i)
  const copy=letters.slice()
  newIndex.forEach((j,i)=>letters[j]=copy[i])
  notes.sort((a,b)=>Math.floor(a[1]/5)-Math.floor(b[1]/5))
 }
 return {letters,notes}
}
