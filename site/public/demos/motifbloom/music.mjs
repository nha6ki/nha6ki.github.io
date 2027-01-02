import {duration,stages} from './form.mjs'
import {rate,tail} from './handoff.mjs'
import {seedPiano} from './score.mjs'
import {ensemble} from './ensemble.mjs'
import {instrument} from './voices.mjs'
import {weighted} from './level.mjs'
import {bank} from './bank.mjs'

// Only older saved songs need the previous network. Load it on demand.
export async function prepareSong(stage,song){
 if(!stages[stage].passes.includes('refrain')||song.backing?.[1]?.reply||song.legacyReplies)return song
 const {makeReplies}=await import('./legacy/replies.mjs')
 return {...song,legacyReplies:makeReplies(song,seedPiano(song.theme).letters)}
}

export function arrangement(stage,song){
 const piano=seedPiano(song.theme)
 if(stage===0)return piano
 return ensemble(stage,song,piano,song.legacyReplies)
}

// Ease the handoff from piano to accompaniment. Keep dynamics within a bar,
// cap each trim at 2 dB and crossfade it over a beat around each downbeat.
function balanceBloom(l,r,space,seconds){
 const size=rate*2.5,levels=[],end=seconds/2.5,start=end-6
 for(let bar=start;bar<end;bar++){
  let power=0
  for(let i=bar*size;i<(bar+1)*size;i++)power+=l[i]**2+r[i]**2
  levels.push(10*Math.log10(Math.max(1e-12,power/(2*size))))
 }
 const center=(levels[1]+levels[2])/2
 const targets=[levels[0],center+.39,center-.39,center-2.8+.5*space,center-5.2+.3*space,center-8.1]
 const trims=targets.map((x,i)=>10**(Math.max(-2,Math.min(2,.85*(x-levels[i])))/20))
 for(let i=start*size;i<end*size;i++){
  const x=i/size-start,bar=Math.floor(x+.5)
  const u=Math.max(0,Math.min(1,(x-bar)*4+.5))
  const a=trims[Math.max(0,bar-1)],b=trims[Math.min(bar,5)]
  const gain=a+(b-a)*u*u*(3-2*u)
  l[i]*=gain;r[i]*=gain
 }
}
// Seconds from the piano return, gain in dB, stereo side multiplier.
// Leave the first bar and the existing six-bar closing mix untouched.
const bloomMix=[
 [2.5,0,1],[7.5,-.55,.86],[15,-.2,.96],[22.5,-.35,1],
 [30,-.45,1.04],[35,-.25,1.08],[40,.95,1.26],[45,1.05,1.3],
 [50,.25,1.13],[55,-.15,1.02],[60,-.45,.92],[65,0,1]
]
function shapeBloom(l,r){
 for(let i=1;i<bloomMix.length;i++){
  const [t,a,w]=bloomMix[i-1],[end,b,v]=bloomMix[i]
  const from=t*rate,to=end*rate,base=10**(a/20),delta=10**(b/20)-base
  for(let j=from;j<to;j++){
   const x=(j-from)/(to-from),f=x*x*(3-2*x)
   const gain=base+delta*f,side=(l[j]-r[j])*.5*(w-1+(v-w)*f)
   l[j]=(l[j]+side)*gain
   r[j]=(r[j]-side)*gain
  }
 }
}
// Render the stereo performance at its native rate with sub-sample interpolation.
// The release continues beyond the next downbeat, never splicing an oscillator.
export function render(stage,recall,pcm){
 const {notes,answers}=arrangement(stage,recall)
 const seconds=duration(stage)
 const frames=Math.round((seconds+tail)*rate)
 const polish=recall.control?.polish===1&&recall.control.loop===1
 // Let the last reply ring into an exposed gap before the piano returns.
 // Its written gate and the four-bar pulse stay intact.
 const last=polish&&stage===4?answers.at(-1):null
 const linger=last&&last[1]+last[3]<seconds-.18?last:null
 const {l,r}=dry(notes,pcm,frames,recall?.v===8,linger)
 // Short diffuse reflections and a low stereo feedback tail.
 let sq=0
 const n=seconds*rate
 for(let i=0;i<frames;i++){
  if(i>2069){
   l[i]+=.124*r[i-854]+.071*l[i-1579]+.14*r[i-2069]
   r[i]+=.101*l[i-963]+.117*r[i-1622]+.123*l[i-2017]
  }
  if(i>7589){l[i]+=.073*r[i-7589];r[i]+=.058*l[i-7411]}
  if(i<n)sq+=(l[i]*l[i]+r[i]*r[i])*.5
 }
 if(stage===5)balanceBloom(l,r,recall.factors?.space||0,seconds)
 // Bud has no piano. Retain its quieter target level.
 const level=[.114,.114,.114,.111,.091,.107][stage]
 // Keep the quiet Bud and the peak of Bloom. Correct only part of the
 // instrument-dependent difference between broadband and weighted power.
 let trim=1
 if(polish&&sq>0){
  const ratio=(weighted(l,0,n)+weighted(r,0,n))/(2*sq)
  const target=stage===4?.76:.86
  trim=Math.max(.89,Math.min(1.12,(target/ratio)**.36))
 }
 const gain=Math.min(2.5,level*trim/Math.sqrt(sq/n))
 if(stage===5)shapeBloom(l,r)
 // The player already fades the final second. Leave the chord audible
 // into that fade and taper only the very end of the standalone buffer.
 const release=rate*(polish?.55:1.65)
 const wave=new Float32Array(120)
 for(let j=0;j<frames;j++){
  const m=gain*(stage===5?Math.min(1,Math.max(0,(n-j)/release)):Math.min(1,(frames-j)/10000))
  l[j]=.94*Math.tanh(l[j]*m);r[j]=.94*Math.tanh(r[j]*m)
  if(j<n)wave[Math.floor(j*120/n)]+=l[j]*l[j]+r[j]*r[j]
 }
 const peak=Math.max(...wave)
 return {l,r,wave:wave.map(x=>Math.sqrt(x/peak))}
}

// A dry stem can be metered without reverb or stage normalization.
export function dry(notes,pcm,frames,blend=false,linger=null){
 const l=new Float32Array(frames),r=new Float32Array(frames)
 // A single backing event has two sample components at intermediate timbres.
 const voices=blend?notes.flatMap(n=>{
  if(!n[0].startsWith('blend'))return [n]
  const angle=Number(n[0].slice(5))*Math.PI/2
  const make=(kind,gain)=>[kind,n[1],n[2],n[3],n[4]*gain,n[5]]
  return [make('rhodes',Math.cos(angle)),make('nylon',Math.sin(angle))]
 }):notes
 for(const note of voices){
  const [kind,t,p,d,v,pan]=note
  const voice=instrument(kind,p,rate)
  const root=voice?.root??Object.keys(bank[kind]).map(Number).reduce((a,b)=>Math.abs(p-a)<=Math.abs(p-b)?a:b)
  const samples=voice?.data??pcm
  const [base,size]=voice?[0,samples.length]:bank[kind][root],speed=2**((p-root)/12)
  const pos=Math.round(t*rate),gate=Math.round(d*rate),isKit=kind==='kit'
  const k=note===linger?3.6:voice?.decay??(kind==='pad'?6:kind==='bass'?28:kind==='bell'?6.7:12)
  const end=Math.min(frames-pos,Math.floor((size-1)/speed),isKit?size:gate+Math.ceil(7*rate/k))
  const decay=Math.exp(-k/rate)
  let amp=voice?v:v/32768
  const L=Math.sqrt(1-pan),R=Math.sqrt(1+pan)
  for(let j=0;j<end;j++){
   const a=speed*j,i=Math.floor(a),o=base+i
   if(!isKit&&j>gate)amp*=decay
   const y=(samples[o]+(a-i)*(samples[o+1]-samples[o]))*amp
   l[pos+j]+=y*L;r[pos+j]+=y*R
  }
 }
 return {l,r}
}
