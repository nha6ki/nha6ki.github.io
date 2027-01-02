import {currentArrangements} from './arrangements.mjs'
import {voiceLoop} from './voicing.mjs'
// Scale degrees in the seed library's reference key, D major. Keep the
// lead intact, scoring related roots against the actual sounding melody.
import {answer,backing} from './patterns.mjs'
import {generator,moodId,moods} from './generate.mjs'
import {passSeconds,stages,layers} from './form.mjs'

// Apply frozen controls from older saves without learning new preferences.
// Bud used Growth's backing, including the same stored velocity scaling.
function influence(recipe,stage){
 const t=recipe.taste
 if(!t?.n||stage===0)return null
 const c=recipe.control
 const weight=[0,.5,.68,.8,.8,1][stage]
 return {
  density:t.density*weight*(1-.6*Math.abs(c.energy)),
  height:t.height*weight*(1-.55*Math.abs(c.register)),
  rhythm:c.kit===0?0:t.rhythm*weight*(c.kit>1?.55:1)
 }
}

const scale=[0,2,4,5,7,9,11]
const degree={D:0,H:0,E:1,F:2,G:3,A:4,S:4,B:5}
const pitch=d=>50+12*Math.floor(d/7)+scale[(d%7+7)%7]
const inRange=(p,low)=>low+((p-low)%12+12)%12
// Root-relative scale steps for the upper voices, in performance order.
// Moon add9, Rain minor seventh, Sun 6th, Dusk 9th, Dew major seventh,
// Shore suspension, Snow open fifths, Neon quartal harmony.
const palettes=[
 [0,4,8,9],[0,2,4,6],[0,2,4,5],[2,6,8,11],
 [0,2,4,6],[0,3,4,6],[0,4,7,11],[0,3,6,9]
]
const preferred=[[0,3],[1,2,5],[0,3,4],[1,3,4,5],[0,3],[0,4],[0,3,5],[1,2,5]]
const offsets=[[0,-2,2],[-2,0,2],[0,2,-2],[2,0,-2],[0,-2,2],[0,2,-2],[0,-2,2],[-2,2,0]]
function candidates(k,chord,bar,lead,scene){
 const base=degree[chord],start=4*bar
 const melody=lead.flatMap(([,time,p,d])=>{
  const t=time/.625-start,overlap=Math.min(4,t+d/.625)-Math.max(0,t)
  return overlap>0?[[p%12,overlap*(Math.abs(t%2)<.05?1.65:1)]]:[]
 })
 const choices=[]
 for(const [rank,offset] of (scene.offsets??offsets[k]).entries()){
  const root=(base+offset+7)%7
  if(root===6)continue
  const pcs=(scene.palette??palettes[k]).map(d=>pitch(root+d)%12)
  let score=((scene.roots??preferred[k]).includes(root)?1.12:0)-.45*rank+(offset===0?.63:0)
  for(const [pc,weight] of melody){
   if(pcs.includes(pc))score+=weight*.67
   else if(pcs.some(n=>[1,11].includes(Math.abs(n-pc))))score-=weight*1.15
  }
  choices.push({root,score})
 }
 return choices.sort((a,b)=>b.score-a.score)
}
// Search only near ties. Include the seam from the last bass root back to
// the first. Staying put costs as much as a small step to avoid static loops.
function progression(options){
 const motion=(a,b)=>Math.abs(inRange(pitch(a),28)-inRange(pitch(b),28))||3
 let best=-Infinity,chosen
 function visit(roots,score){
  const i=roots.length
  if(i===4){
   score-=.085*motion(roots[3],roots[0])
   if(score>best){best=score;chosen=roots}
   return
  }
  for(const {root,score:fit} of options[i]){
   if(fit<options[i][0].score-.5)break
   visit([...roots,root],score+fit-(i ? .085*motion(roots[i-1],root) : 0))
  }
 }
 visit([],0)
 return chosen
}
const nearest=(p,tones)=>tones.reduce((a,b)=>Math.abs(b-p)<Math.abs(a-p)?b:a)
const response=['clarinet','vibes','marimba','rhodes','harp','organ','glass','synth']
// Place the two reply notes between piano attacks. Prefer the seed's original
// offbeats when several locations are equally clear. Times here are in beats.
function replyBeats(piano,bar,push,fill){
 const starts=piano.notes.map(n=>n[1]/.625-bar*4).filter(t=>t>-.6&&t<4.6)
 const cost=(i,j)=>{
  const t=push(i)
  const near=starts.reduce((min,x)=>Math.min(min,Math.abs(t-x)),.5)
  return Math.max(0,.38-near)*6+.08*Math.abs(i-fill[j])+(i%2?0:.11)
 }
 let best,score=Infinity
 for(let a=1;a<=5;a++)for(let b=a+2;b<=7;b++){
  const s=cost(a,0)+cost(b,1)
  if(s<score){best=[a,b];score=s}
 }
 return best
}
// Choose between D and its relative minor using the seed's final pitch and
// the chord palette. Carry the answering instrument through the resolution.
function cadence(put,voice,scene,k,top,h,bar,polish){
 const home=scene.roots??preferred[k]
 const minor=home.includes(5)&&(!home.includes(0)||top%12===11)
 const chord=minor?[47,54,59,62,66,71]:[50,57,62,66,69,74]
 const last=nearest(inRange(top,60),chord.slice(2))
 if(bar===2){
  const from=nearest(last,h.flatMap(p=>[p,p+12]).filter(p=>p>=52&&p<=84))
  put('pad',0,h[0],3.9,.14,-.24)
  put('rhodes',.04,h[1],3.4,.135,-.16)
  put(voice,.12,from,2.55,.136,.24)
  put('rhodes',2.48,h[2],1.46,.092,.05)
 }else{
  const color=k===6?chord[2]:chord[3]
  for(const [i,p] of [chord[0],chord[1],color].entries())put('rhodes',.065*i,p,3.3,.172-.02*i,-.27+.19*i)
  put('pad',0,chord[2],polish?3.84:3.41,.103,-.24)
  put(voice,.105,last,3.04,.105,.26)
 }
}
function chooseRoots(k,piano,scene,design){
 const chords=piano.letters.map(c=>c[0]).join('')
 const options=[...chords].map((c,i)=>candidates(k,c,i,piano.notes,scene))
 return design?progression(options):options.map(list=>list[0].root)
}
function harmonyFor(r,piano,design=false){
 const k=moodId(r),f=r.factors||{}
 const scene=r.control.quality===10&&k>=16?currentArrangements[k-16]:moods[k]
 const lag=(scene.lag??[.042,.014,.126,.15,.028,.055,.022,.02][k])*(1+(f.swing??0))
 const roots=design||r.backing?.[0]?.root==null
  ?chooseRoots(k,piano,scene,design)
  :r.backing.map(b=>b.root)
 const bass=roots.map(x=>inRange(pitch(x),28))
 const voicings=roots.map((root,bar)=>{
  const simple=Number.isFinite(f.chord)&&((bar*3%4)+.5)/4>(f.chord+1)/2
  const degrees=simple?[0,2,4,7]:scene.palette??palettes[k]
  const low=scene.low??[45,51,50,44,52,48,42,46][k]
  const first=inRange(pitch(root+degrees[0]),low)
  return degrees.map(d=>first+pitch(root+d)-pitch(root+degrees[0]))
 })
 return {scene,lag,roots,bass,voicings}
}
const replyTones=h=>[...new Set(h.flatMap(p=>[p-12,p,p+12,p+24]).filter(p=>p>=57&&p<=84))]
const replySlots=(piano,bar,push,plan)=>replyBeats(piano,bar,push,plan.fill.length<2?[1,5]:plan.fill)

// Decide once per song. The picker, player and saved song share these four bars.
export function planBacking(r,piano,corpus){
 const k=moodId(r),rng=generator(r.seed+3571*(k+1))
 const {lag,roots,voicings}=harmonyFor(r,piano,true)
 const push=i=>i*.5+(i%2?lag:0)
 return backing(r.theme,k,r.seed,corpus).map((plan,bar)=>{
  plan.root=roots[bar]
  if(bar%2){
   const times=replySlots(piano,bar,push,plan).map(t=>bar*2.5+push(t)*.625)
   plan.reply=answer(r.theme,bar,replyTones(voicings[bar]),times,piano.notes,r.control.register,rng,corpus)
  }
  return plan
 })
}

// Score the mood's instruments in one bar. Archived songs also use this
// function when reconstructing their original stage-specific performances.
function playBar({put,stage,k,f,scene,drive,thin,h,lo,odd,lag,push,stab,second,root,next}){
 const hit=(p,t,g,pan=0)=>{if(stage>=2)put('kit',t,p,.4,g*drive,pan)}
 const low=(t,p,d,g)=>{if(stage>=2)put(k===7||scene.sub?'sub':'bass',t,p,d,g)}
 // Keep the signature instrument audible when applying a learned color.
 const key=(v,t,p,d,g,pan)=>{
  if(!Number.isFinite(f.color))return put(v,t,p,d,g,pan)
  put(v,t,p,d,g*.76,pan)
  put('blend'+((1+f.color)/2),t,p,d,g*.58,pan)
 }
 const chord=(v,t,d,g,spread=0,tones=h)=>tones.forEach((p,i)=>key(v,t+spread*i,p,d,g*(1-.085*i),-.31+i*.14))
 if(scene.play){
  scene.play({chord,put,key,hit,low,h,lo,odd,stab,second,push,lag,thin})
 }else if(k===0){
  // Moon: a low, rolled electric piano chord and a sustained reed.
  chord('rhodes',.025,3.34,.098,.082)
  put('clarinet',odd?push(1):.23,h[2],2.7,.092,.29)
  low(0,lo,3.2,.136)
  if(odd)low(second,lo+7,1,.072)
  hit(36,0,.215);hit(40,2.05,.146,.23)
  if(odd)hit(44,3.5+lag,.057,-.24)
 }else if(k===1){
  // Uneven droplets in groups of 3 + 3 + 2 against a broken backbeat.
  chord('rhodes',.03,1.2,.057,.016)
  for(const [i,t] of [0,1.5+lag,3].entries())
   key('vibes',t,h[[3,1,2][i]]+(i===1?12:0),1.25,.13,i===1?-.43:.32)
  if(!thin)put('bell',stab+.25,h[odd?1:0]+12,.6,.051,-.23)
  low(0,lo,1.28,.15);low(second,lo+7,.62,.088)
  hit(36,0,.27);hit(36,odd?2.75:1.5+lag,.205);hit(37,1,.145);hit(38,3.02,.169)
  for(const i of [0,2,3,6,8,10,11,14,15])hit(44,i*.25,i%3?.06:.102,.3)
 }else if(k===2){
  // A short swung strum followed by a woody answer.
  chord('nylon',.01,.74,.11,.021)
  chord('nylon',stab,.42,.079,.015,h.slice(1))
  for(const [i,t] of [push(1),push(3),push(5),push(7)].entries())
   put('marimba',t,h[[2,1,3,1][i]],.66,i%2?.126:.164,.37)
  low(0,lo,1.07,.158);low(second,lo+7,.64,.125);low(push(7),next+12,.26,.071)
  hit(36,0,.32);hit(36,odd?push(5):2,.24)
  for(const t of [1,3])hit(39,t+.02,.18)
  for(let i=0;i<8;i++)hit(42,push(i),i%2?.051:.084,-.29)
 }else if(k===3){
  // Rootless jazz voicing, soft brushes and a walking four-note bass.
  chord('rhodes',.035,1.39,.122,.027)
  chord('rhodes',stab,.94,.093,.019)
  const third=inRange(pitch(root+2),lo),fifth=inRange(pitch(root+4),lo)
  const approach=nearest(next,[third,fifth,third-12,fifth-12].filter(p=>p>=28&&p!==next))
  ;[lo,odd?fifth:third,odd?third:fifth,approach].forEach((p,i)=>low(i,p,.91,i===0?.174:.137))
  hit(36,0,.24);hit(36,2,.146)
  for(const t of [1.035,3.035]){hit(40,t,.186,.1);hit(37,t,.112)}
  for(const t of [0,1,push(3),2,3,push(7)])hit(46,t,.046,-.24)
 }else if(k===4){
  // Two six-note harp arcs, twelve plucks in a four-beat measure.
  const arc=[0,1,2,3,2,1,0,2,1,3,2,1]
  arc.forEach((j,i)=>{
   if(thin&&i%2)return
   key('harp',i/3+(i%3===1?lag:0),h[j],1.14,i%3?.087:.134,-.36+.19*j)
  })
  if(odd)put('bell',stab,h[2]+12,1,.042,.32)
  low(0,lo,1.83,.125);low(second,lo+12,1.14,.08)
  hit(36,0,.184)
  for(const i of [2,5,8,11])hit(44,i/3,.088,-.2)
 }else if(k===5){
  // Offbeat organ and muted guitar resolve a suspension within the bar.
  const third=inRange(pitch(root+2),h[0]+1)
  for(const i of [1,3,5,7]){
   const t=push(i),tones=i<4?h:[h[0],third,h[2],h[3]]
   chord('organ',t,.28,i%4===1?.09:.068,.009,tones)
   tones.slice(1).forEach((p,j)=>put('nylon',t+.024*j,p,.14,.058,.33))
  }
  low(0,lo,1.24,.165);low(second,lo+7,.54,.113);low(3,lo,.71,.132)
  hit(36,0,.235);hit(36,2,.32);hit(37,2.024,.19)
  for(const t of [.25,1.5+lag,2.75,3.5+lag])hit(t<2?43:41,t,.126,t<2?.3:-.3)
  for(let i=0;i<4;i++)hit(44,i,.081,.27)
 }else if(k===6){
  // No kit: a quiet pedal and sustained open intervals.
  chord('pad',.04,3.78,.059,.055)
  put('glass',odd?stab:push(1),h[2]+12,2.45,.106,odd?.42:-.42)
  if(stage>=2)put('pad',0,odd?45:38,3.94,.079,0)
  if(odd)put('glass',push(7),h[1]+12,1.18,.056,.2)
 }else{
  // Four on the floor, a gated synth and octave jumps between kicks.
  for(const t of [.75,stab,3.25])chord('synth',t,.32,.096,.006)
  low(0,lo,.48,.146);low(push(1),lo+12,.36,.128)
  low(1.25,lo,.61,.15);low(second,lo+12,.4,.138);low(push(7),lo,.39,.14)
  for(let i=0;i<4;i++){
   hit(36,i,.32)
   hit(i%2?46:42,i+.5+lag,.092,.21)
   if(i%2){hit(39,i+.01,.232);hit(38,i+.017,.137)}
  }
  if(odd)for(const t of [3.25,3.75])hit(42,t,.064,-.28)
 }
}

// The worker receives a fresh structured clone for every request. Cache one
// keyed four-bar performance there. A seek or eviction reproduces it exactly.
let recent
function material(r,piano){
 const key=JSON.stringify(r)
 if(recent?.key===key)return recent
 const leaves=score(2,r,piano)
 if(r.control.polish===1)clearSpace(leaves.notes)
 const bars=[[],[],[],[]]
 for(const n of leaves.notes)if(n[0]!=='lead')bars[Math.floor(n[1]/2.5)].push(n)
 recent={key,leaves,bars}
 return recent
}
export function ensemble(stage,r,piano,replies=null){
 if(r.control.loop!==1)return score(stage,r,piano,replies)
 const source=material(r,piano)
 const {leaves,bars}=source
 if(stage===2)return leaves
 if(stage===1){
  // The quiet pedal in Snowlight serves as its bass.
  const pedal=moodId(r)===6
  const notes=leaves.notes.filter(([v,t])=>v!=='kit'&&v!=='sub'&&v!=='bass'&&
   !(pedal&&v==='pad'&&t%2.5===0))
  return {...leaves,notes}
 }
 // Voice both replies once in their fullest setting, even on a direct
 // jump to Bloom. A thinner texture must not change a reply's pitch.
 source.bud??=score(4,r,piano,null,bars)
 if(stage===4)return source.bud
 return score(stage,r,piano,null,bars,source.bud.answers)
}

function score(stage,r,piano,replies=null,loop=null,phrase=null){
 const polish=!!loop&&r.control.polish===1
 const {passes}=stages[stage]
 const k=moodId(r),f=r.factors||{},taste=influence(r,stage)
 const drive=1+.32*(taste?.rhythm||0),thin=(taste?.density||0)<-.28
 const {scene,lag,roots,bass,voicings}=harmonyFor(r,piano)
 const bloom=stage===5
 const voice=scene.reply??response[k]
 // Some textures are too slow for short notes. Give those moods an
 // articulated partner while retaining the original texture in the backing.
 const partner=({pad:'vibes',swell:'harp',choir:'celesta',subtone:'marimba'})[voice]??voice
 const octave=piano.notes.every(n=>n[2]>=62)?-12:0
 const space=f.space||0
 const codaLevel=.82+.09*space
 const notes=[],answers=[]
 for(const [cycle,layer] of passes.entries()){
  const base=passSeconds*cycle
  const mix=loop?layers(stage,cycle,layer):null
  const fixed=loop?new Set():null
  const refrain=layer==='refrain'
  const relay=layer==='relay',peak=layer==='peak'
  const lift=layer==='lift',ripple=layer==='ripple',echo=layer==='echo'
  const plays=layer!=='texture'&&layer!=='end'
  // Keep pitch and timing intact. Ease the repeated piano line into the
  // backing, with the largest change toward the end of the four bars.
  for(const [v,t,...rest] of piano.notes)if(plays){
   if(relay&&t>=5){
    const [p,d,g]=rest
    notes.push([partner,base+t,p,d,g*.93,.22])
    continue
   }
   if(peak||lift&&t>=5){
    const [p,d,g]=rest
    // Retain the piano exactly. The answering voice now reinforces it.
    notes.push([partner,base+t,p+octave,d,g*(lift?.41:.54),.28])
   }
   // Let the recurring answer emerge in the last two bars before Bud.
   if(loop&&stage===3&&cycle===2&&t>5)rest[2]*=1-.30*((t-5)/5)**1.5
   if(refrain){
    const u=Math.max(0,(t-4)/6)
    rest[2]*=1-.8*u**1.45
   }
   notes.push([v,base+t,...rest])
  }
  const backingStart=notes.length
  for(let bar=0;bar<4;bar++){
   const at=base+2.5*bar,h=voicings[bar],root=roots[bar],lo=bass[bar],next=bass[(bar+1)%4]
   const plan=r.backing?.[bar]??{stab:5,bass:4,fill:[1,5]}
   const push=i=>i*.5+(i%2?lag:0)
   const stab=push(plan.stab),second=push(plan.bass)
   const ending=layer==='end'
   const level=ending?[codaLevel,.68+.064*space,.456+.035*space,.382][bar]:1
   const dynamics=(v,t,p,g)=>{
    // Keep percussion moving as the backing approaches the coda.
    if(bloom){
     const u=(4*bar+t)/16
     // Keep the pulse through the handoff and thin the backing under
     // the soloist. Restore it at the peak, then relax into the coda.
     if(relay&&v!=='kit'&&v!=='bass'&&v!=='sub')g*=t+4*bar>=8?.76:.92
     if(lift&&v==='kit')g*=.94+.1*u
     if(echo&&v==='kit'&&p!==36)g*=1-.2*u
     if(peak&&v==='kit'&&p===36)g*=1.06
     if(layer==='return')g*=.87+.13*Math.min(1,u*2)
     if(refrain){
      const release=Math.min(1,Math.max(0,(u-.42)/.46))
      g*=1-(1-codaLevel)*release
      if(v==='kit'&&p!==36)g*=1-.4*release
     }
     if(ending){
      const fade=Math.min(1,2*u)
      if(v==='kit'&&p!==36)g*=.6*(1-fade)
      if(v==='bass'||v==='sub'||v==='kit')g*=1-.38*fade
     }
    }
    return g*level
   }
   const put=(v,t,p,d,g,pan=0)=>{
    notes.push([v,at+t*.625,p,d*.625,dynamics(v,t,p,g),pan])
   }
   if(ending&&bar>=2){
    cadence(put,voice,scene,k,piano.notes.at(-1)[2],h,bar,polish)
    continue
   }
   const odd=bar%2
   if(loop){
    // Keep exact seconds, gate length and stereo placement after voicing.
    for(const [v,time,p,gate,g,pan] of loop[bar]){
     const beat=(time-2.5*bar)/.625
     const touch=polish&&stage===3?growthTouch(cycle,bar,beat,v,p):1
     notes.push([v,base+time,p,gate,dynamics(v,beat,p,g*touch),pan])
     fixed.add(notes.at(-1))
    }
   }else playBar({put,stage,k,f,scene,drive,thin,h,lo,odd,lag,push,stab,second,root,next})
   if(ripple){
    // Unroll the current voicing on offbeats without changing the pulse.
    for(const [j,tone] of (odd?[2,1,0]:[0,1,2]).entries()){
     // In a busy bar, leave the centre offbeat to the original pattern.
     if(polish&&j===1&&loop[bar].length>=25)continue
     put(partner,push(1+j*2),inRange(h[tone],55),.82,.105-.012*j,-.24+.22*j)
    }
   }
   if(echo){
    // Answer one piano attack per bar in the clearest remaining gap.
    const beat=push(replyBeats(piano,bar,push,[1,5])[1])
    const last=piano.notes.findLast(n=>n[1]<(bar*4+beat)*.625)
    const note=last?.[2]??h[2]
    put(partner,beat,note+octave,.72,.145-.014*bar,.28)
   }
   if(peak)put('pad',.055,h[odd?1:2],3.78,.062,-.38)
   if(!loop&&stage===3&&cycle===1)put('pad',.12,h[odd?2:1],3.62,.058,-.3)
   if(stage>=3&&!ending&&(!refrain||bar<2)){
    const texture=scene.texture??['pad','pad','pad','clarinet','pad','marimba','glass','synth'][k]
    const bed=mix?.bed??1
    put(texture,.1,h[1],3.58,(k===6?.035:.044)*bed,-.33)
    if(k===2||k===4||k===1)put('pad',.15,h[2],3.6,.028*bed,.35)
   }
   const replyGain=mix?mix.reply[bar>>1]:Number(refrain)
   if(odd&&replyGain&&phrase){
    const pair=bar>>1
    const scale=replyGain/layers(4,0).reply[pair]
    for(const [v,t,p,d,g,pan] of phrase.slice(pair*2,pair*2+2)){
     const beat=(t-2.5*bar)/.625
     const room=polish?replyRoom(t,p,piano.notes):1
     const note=[v,base+t,p,d,dynamics(v,beat,p,g*scale*room),pan]
     notes.push(note)
     answers.push(note)
     fixed.add(note)
    }
   }else if(odd&&replyGain){
    const tones=replyTones(h)
    const fill=replySlots(piano,bar,push,plan)
    for(const [i,t] of fill.entries()){
     const p=replies?nearest(replies[bar>>1][i]+((taste?.height||0)>.25?12:0),tones):plan.reply[i]
     const trim=polish?replyTrim(voice):1
     put(voice,push(t),p,.67,.131*trim*replyGain*(1+.5*(taste?.density||0)),.34)
     answers.push(notes.at(-1))
    }
   }
  }
  if(r.control.quality>=9){
   const independent=loop||refrain&&r.backing?.[1]?.reply
   voiceLoop(notes,backingStart,base,piano.notes,voicings,layer==='end',independent?answers:null,fixed)
  }
 }
 return {notes,answers,roots}
}

// Preserve every preview onset. Give lighter accents to the inner voices
// and upper percussion of crowded bars, keeping bass and downbeats clear.
function clearSpace(notes){
 const counts=[0,0,0,0]
 for(const [v,t] of notes)if(v!=='lead')counts[Math.floor(t/2.5)]++
 for(const n of notes){
  const [v,t,p]=n
  if(v==='lead'||v==='bass'||v==='sub'||v==='kit'&&p<=40)continue
  const bar=Math.floor(t/2.5)
  const crowd=Math.max(0,Math.min(1,(counts[bar]-21)/13))
  n[4]*=1-crowd*(v==='kit'?.24:.17)
 }
}
// Each row spans four bars. Bring out the offbeats in the middle pass,
// then soften the accompaniment under the answering pair.
const accents=[[.94,.85,1,.83],[1.05,1.12,.89,1.04],[1,.86,1.06,.8]]
function growthTouch(cycle,bar,beat,v,p){
 if(v==='bass'||v==='sub'||v==='kit'&&p===36)return 1
 const sync=cycle===1&&Math.abs(beat-Math.round(beat))>.23
 return accents[cycle][bar]*(sync?1.09:1)
}
// Small trims from dry half-second measurements of each answering instrument.
const trims={organ:.83,rhodes:.9,horn:.94,marimba:1.24,pizz:1.18,tine:1.25,
 chime:1.25,choir:1.25,pad:1.18,swell:1.34,celesta:1.12,subtone:1.12}
const replyTrim=v=>trims[v]??1
function replyRoom(time,pitch,line){
 let gain=1
 for(const [,t,p,d] of line){
  if(t>time+.42)break
  if(Math.abs(t-time)<.12)gain=Math.min(gain,.69)
  else if(t+d>time&&t<time+.33)gain=Math.min(gain,Math.abs(p-pitch)<=2?.76:.91)
 }
 return gain
}
