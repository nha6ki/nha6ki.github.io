import {influence,observations} from './taste.mjs'
// 星のしずく · original score. Four beats per bar, 96 bpm.
// Each two-bar cell is a melody, a harmonic outline and a performance.
// Pitches are MIDI numbers; beat positions include the ends of rests.
import {varyScore} from './variation.mjs'
import {arc} from './arc.mjs'
import {plan,profile,cycles,duration,compact,interlude,scoreStage,bloomArc} from './form.mjs'
import {compose} from './develop.mjs'
import {cycleScore} from './cycle.mjs'
import {instrument} from './voices.mjs'
import {bank} from './bank.mjs'
export const names=['種','発芽','若葉','成長','つぼみ','開花','間奏']
export const descriptions=['ピアノの独奏','和音と応答','ベースとリズム','弦の広がり','楽器の掛け合い','主題の回帰','伴奏']
export const length=cycles.map(n=>10*n)
import {harmony,book,seedCells} from './score.mjs'
import {develop,isAI,unpack} from './generate.mjs'
const forms=['ab','aXcb','abceXfab','abcghXidefab','abcefgopXhijlkefab','opabcefgahidefopXjklcfemabgrnq']
export const memory=[-1,1,4,5,8,16]
export function arrangement(stage,recall){
 if(stage&&recall?.cycle){
  const piano=arrangement(0,{theme:recall.theme})
  const part=scoreStage(stage,recall)
  return cycleScore(part===interlude?3:part,recall,piano,plan(stage,recall))
 }
 const target=stage&&recall?.v>=7?recall:null
 if(target)recall={...recall,v:6}
 const roles=[]
 let leadIndex=-1,chord=null
 const form=stage?forms[stage]:seedCells(recall?.theme)
 const ai=stage>0&&isAI(recall),k=ai?recall.style:-1
 const ctl=ai&&recall.v>=3?recall.control:null
 const pref=influence(recall,stage)
 const parts=profile(plan(stage,recall))
 const letters=parts.length?arc(stage,recall,parts,memory[stage]):ctl?compose(stage,form,memory[stage],recall):ai?develop(stage,form,memory[stage],recall):[...form].map((k,i)=>k==='X'?(book[recall]?recall:['','d','h','c','m','a'][stage]):k)
 const notes=[]
 function note(type,beat,pitch,dur,gain,pan=0){
  const section=parts[Math.floor(beat/8)]
  if(section){
   const {key,gain:level,f}=section
   gain*=level
   if(key==='rise')gain*=.93+.14*(beat%8)/8
   if(key==='end')gain*=1-.12*f
   if(key==='intro'&&type==='pad')gain*=.6
   if(key==='crest'&&type==='kit')gain*=1.12
  }
  if(pref){
   if(type==='kit')gain*=1+.74*pref.rhythm
   if(type==='bass')gain*=1+.26*pref.rhythm
   if(type==='pad')gain*=1-.32*pref.density
   if(type==='rhodes')gain*=1+.14*pref.density
  }
  if(ctl){
   if(type==='kit')gain*=ctl.kit*(1+.35*ctl.energy)
   if(type==='pad'&&ctl.pad)gain*=1.6
   if(type==='bass')gain*=1-.2*ctl.register
  }
  if(ai){
   if(type==='kit')gain*=[.46,.62,.96,1][k]
   if(type==='bass')gain*=[.84,.79,.91,1.08][k]
   if(type==='pad')gain*=[1.38,1.02,.76,.88][k]
   if(type==='rhodes')gain*=[.95,.76,.82,1][k]
  }
  if(target)roles.push({i:Math.floor(beat/8),j:leadIndex,melody:leadIndex>=0,chord,beat})
  notes.push([type,beat*.625,pitch,dur*.625,gain,pan])
 }
 let seed=19423
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 letters.forEach((letter,i)=>{
  const [chords,phrase]=unpack(letter),t=8*i
  const call=i===memory[stage]&&!!(ai?recall.ref:recall)
  const part=parts[i],key=part?.key
  const intro=part?key==='intro':stage===5&&i<2,coda=part?key==='end':stage===5&&i>=28
  const quiet=key==='still',peak=key==='crest'
  const lean=!!part&&(quiet||intro||coda||key==='rise'&&part.j===0||key==='theme'&&part.j===0)
  const bridge=part?key==='develop'&&part.f>.6:stage>=4&&'opij'.includes(form[i])
  const thin=intro||coda||lean||bridge
  const heat=stage>=2&&!thin
  const sparse=pref&&pref.density<-.16&&!peak
  const pulse=pref?.rhythm??0
  const tune=phrase.split(' ').map(str=>str.split(/[:/]/).map(Number))
  const voice=part&&(quiet||coda)?(ctl.voice||'lead'):ctl?(ctl.voice||['lead',i%2?'lead':'bell',i%3?'nylon':'lead',i%3?'rhodes':'lead'][k]):call?'bell':ai?['lead',i%2?'lead':'bell',i%3?'nylon':'lead',i%3?'rhodes':'lead'][k]:(stage>=4&&'hjm'.includes(letter))?'nylon':(stage===5&&i===1)?'rhodes':'lead'
  tune.forEach(([b,p,l],j)=>{
   leadIndex=j
   const space=(tune[j+1]?.[0]??8)-b
   const dur=l??Math.min(space*(.93-.10*(pref?.density??0)),2)
   const vel=(.95+.12*rand())*(b%1===0?1:.82)*(stage===0?1.16:1)
   note(voice,t+b+(b%1?rand()*.021:0),p,dur,.218*vel*(voice==='nylon'&&ai?1.18:1),voice==='bell'?-.16:.04)
   if((part?peak:stage===5&&i>=18&&i<=25)&&j%3===0)note('bell',t+b+.025,p,dur,.085,-.32)
   if(stage>=3&&i>0&&j===0&&!thin&&!call)note('rhodes',t+b+.03,p-12,dur*1.1,.076,-.25)
   if(peak&&j%2===0&&p>=69)note('lead',t+b+.017,p-12,dur*.98,.103,.21)
  })
  leadIndex=-1
  if(stage===0)return
  for(let bar=0;bar<2;bar++){
   const [bass,...ch]=harmony[chords[bar]],at=t+4*bar
   const final=coda&&i===letters.length-1&&bar===1
   const alternate=(i+bar)%2
   const start=k===2&&heat?.5:k===0?0:heat&&alternate?.5:0
   if(part&&(quiet||intro||coda)){
    const rest=quiet&&part.j===part.count-1
    if(rest&&bar)continue
    if(!rest)note('lead',at,bass+12,final?3.7:2.85,.105,-.18)
    if(!rest)ch.forEach((p,n)=>{
     if(n!==1||final)note(coda?'rhodes':'pad',at+.03*n,p,final?3.65:3.4,coda?.065:.042,n*.15-.25)
    })
    continue
   }
   if((k===1||k===2)&&!lean){
    const run=k===1?[0,1,3,2,1,3,2,1]:[1,3,2,0]
    run.forEach((degree,j)=>(!sparse||j%2===0)&&note(k===1?'nylon':'lead',at+j*(k===1?.5:1),ch[degree]+(j%4===2?12:0),.73,k===1?.058:.051,.35))
   }
   chord=chords[bar]
   ch.forEach((p,n)=>{
    note('rhodes',at+start+(k===0?.17:.027)*n,p,thin?3.35:2.15,(.087-n*.004)*(k===1?.7:1),-.38+.11*n)
    if((stage>=3||ctl?.pad)&&(i%3!==1||thin)&&n!==1)note('pad',at+.04,p+(n===2?12:0),3.88,.035+(stage===5?.009:0),.45-.25*n)
    if(heat&&!sparse&&n>=1&&k!==0&&k!==1)note('rhodes',at+2.78+.013*n,p,.65,.048,-.22)
   })
   chord=null
   if(stage===1||thin)note('lead',at,bass+12,final?3.7:2.9,.129,-.11)
   if(stage>=2&&!intro&&(!part||!lean)){
    note('bass',at,bass,heat?1.37:3.5,.166)
    if(heat){
     note('bass',at+(k===3?1.55:alternate?1.72:2.02),bass+7,.52,.098)
     note('bass',at+2.78,bass+12,.89,.118)
    }
   }
   if(heat&&ctl?.kit!==0){
    for(const b of (k===0?[0]:k===3?[0,1.61,2.49]:k===2?[0,2]:[0,alternate?1.76:2.54]))note('kit',at+b,36,.7,b?.158:.219)
    for(const b of [1.035,3.043]){
     note('kit',at+b,37,.3,.099,.09)
     if(stage>2)note('kit',at+b+.008,38,.4,.077,.03)
    }
    if(pulse>.13&&alternate)note('kit',at+3.56,37,.22,.078,.13)
    const stride=pulse<-.17?(k===0?4:2):k===0&&pulse<.13?2:1
    for(let j=0;j<8;j+=stride){
     const hat=stage>2&&j===7&&bar&&i%2===0?46:42
     note('kit',at+j*.5+(j%2?.051:.006)+rand()*.013,hat,.4,(j%2?.024:.044)*(.89+.18*rand()),.33)
    }
   }
   if(!lean&&!sparse&&k!==1&&!final&&((stage>=3&&(bar||i%3===1))||stage===2&&i>=5)){
    const inst=voice==='nylon'?'bell':'nylon'
    const times=bridge?[.5,1.25,2,2.75,3.5]:[1.53,2.26,3.53]
    times.forEach((b,j)=>{
     const n=[1,2,3,2,0][j]
     note(inst,at+b,ch[n]+12,.62,bridge?.101:.068,-.45)
    })
   }
   if(!lean&&stage>=4&&!intro&&!final&&!call&&i%4===2){
    note('bell',at+.54,ch[3]+12,1.4,.079,.48)
    note('bell',at+2.54,ch[1]+12,.92,.055,.53)
   }
  }
 })
 if(target)return varyScore(stage,target,parts,letters,notes,roles,memory[stage])
 return {letters,notes}
}
export const rate=24000,tail=1.35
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
 const {letters,notes}=arrangement(stage,recall)
 const seconds=duration(stage,recall)
 const frames=Math.round((seconds+tail)*rate)
 const l=new Float32Array(frames),r=new Float32Array(frames)
 // A single backing event has two sample components at intermediate timbres.
 const voices=recall?.v===8?notes.flatMap(n=>{
  if(!n[0].startsWith('blend'))return [n]
  const angle=Number(n[0].slice(5))*Math.PI/2
  const make=(kind,gain)=>[kind,n[1],n[2],n[3],n[4]*gain,n[5]]
  return [make('rhodes',Math.cos(angle)),make('nylon',Math.sin(angle))]
 }):notes
 for(const [kind,t,p,d,v,pan] of voices){
  const voice=instrument(kind,p,rate)
  const root=voice?.root??Object.keys(bank[kind]).map(Number).reduce((a,b)=>Math.abs(p-a)<=Math.abs(p-b)?a:b)
  const samples=voice?.data??pcm
  const [base,size]=voice?[0,samples.length]:bank[kind][root],speed=2**((p-root)/12)
  const pos=Math.round(t*rate),gate=Math.round(d*rate),isKit=kind==='kit'
  const k=voice?.decay??(kind==='pad'?6:kind==='bass'?28:kind==='bell'?6.7:12)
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
 if(stage===5&&recall?.cycle&&recall.control?.bloomArc)balanceBloom(l,r,recall.factors?.space||0,seconds)
 // Do not normalize a sparse interlude up to the loudness of the full band.
 const short=compact(recall,stage)
 const levels=recall?.control?.interlude?[.114,.114,.114,.111,.106,.107,.091]:[.114,.101,.114,.091,.106,.107]
 const level=short?levels[scoreStage(stage,recall)]:.114
 const gain=Math.min(2.5,level/Math.sqrt(sq/n))
 if(stage===5&&seconds===80&&recall?.cycle&&recall.control?.bloomArc===bloomArc)shapeBloom(l,r)
 const wave=new Float32Array(120)
 for(let j=0;j<frames;j++){
  const m=gain*(short&&stage===5?Math.min(1,Math.max(0,(n-j)/(1.65*rate))):Math.min(1,(frames-j)/10000))
  l[j]=.94*Math.tanh(l[j]*m);r[j]=.94*Math.tanh(r[j]*m)
  if(j<n)wave[Math.floor(j*120/n)]+=l[j]*l[j]+r[j]*r[j]
 }
 const peak=Math.max(...wave)
 const cells=recall?.inspect?letters.map((_,i)=>JSON.stringify(notes.filter(n=>Math.floor(n[1]/5)===i))):undefined
 return {cells,letters,traits:observations({letters,notes}),l,r,wave:wave.map(x=>Math.sqrt(x/peak))}
}
