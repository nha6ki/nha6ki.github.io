// One four-bar performance, at the seed's original 96 bpm.
// The accompaniment can respond to taste, but never edits a piano event.
import {ensemble} from './ensemble.mjs'
import {harmony} from './score.mjs'
import {generator,unpack,moodId} from './generate.mjs'
import {vary} from './develop.mjs'
import {parse} from './features.mjs'
import {influence} from './taste.mjs'

// Four-note voicings in the same register, with a common root in the bass.
// The second shape changes the upper chord tones, not the bass pattern.
const shapes={
 G:[[50,55,59,62],[50,54,59,69]],F:[[49,54,57,61],[49,52,57,64]],
 H:[[50,54,57,62],[50,57,61,64]],E:[[52,55,59,64],[50,55,59,66]],
 D:[[50,54,57,62],[54,57,61,64]],A:[[49,52,57,64],[49,55,59,64]],
 B:[[50,54,59,62],[50,54,57,61]],S:[[50,52,57,62],[50,55,59,64]]
}
const kits=[
 [[0,2],[0,2.5],[0,2],[0,1.5,2.5]],
 [[0,2.5],[0,1.5,2],[0,2.5],[0,2,3.5]],
 [[0,1.5,2],[0,2.5],[0,1.5,2.5],[0,2]],
 [[0,1.5,2.5],[0,2,3.5],[0,1.5,2.5],[0,2.5]],
 [[0,2],[0,2],[0,2.5],[0,2]],
 [[0,2.5],[0,1.5,3],[0,2.5],[0,1.5]],
 [[0],[0],[0],[0,3.5]],
 [[0,.75,2.5],[0,1.5,2.75],[0,.75,2,3.5],[0,1.5,2.5]]
]
const snap=(p,set)=>set.reduce((a,b)=>Math.abs(b-p)<Math.abs(a-p)?b:a)
function makeReplies(r,cells){
 // Derive one quiet two-note response per cell from the existing GRU.
 // Reuse the same response, leaving most loops without a fill.
 const rng=generator(r.seed+317*(r.roundId||0))
 return cells.map((cell,part)=>{
  const source=unpack(r.ref)||cell
  const line=parse(vary(source,cell[0],null,null,r.control,rng,true)[1])
  const tones=harmony[cell[0][1]].slice(1).flatMap(p=>[p,p+12,p+24]).filter(p=>p>=57&&p<=81).sort((a,b)=>a-b)
  const a=snap((line.at(-2)?.[1]??71)-7,tones)
  const dir=(!r.ref&&r.backing?.[part*2+1].direction)||(line.at(-1)[1]>=a+7?1:-1)
  const span=1+Math.round(2*(1+(r.factors?.contour??0)))
  const idx=tones.indexOf(a)
  const b=tones[idx+dir*span]??tones[idx-dir*span]??tones[0]
  return [a,b]
 })
}
export function cycleScore(stage,r,piano,sections){
 const cells=piano.letters.map(unpack)
 if(r.control?.ensemble===1)return ensemble(stage,r,piano,sections,cells,stage>=4?makeReplies(r,cells):null)
 const chords=cells[0][0]+cells[1][0]
 const k=moodId(r),f=r.factors||{},taste=influence({...r,v:6},stage)
 const density=taste?.density||0,drive=taste?.rhythm||0
 const lag=[.042,.057,.084,.069,.026,.098,.018,.062][k]*(1+(f.swing??0))
 const brightness=Number.isFinite(f.color)?(1+f.color)/2:[0,.25,.9,.08,.96,.86,.13,.02][k]
 const keys=brightness===0?'rhodes':brightness===1?'nylon':'blend'+brightness
 const rich=Number.isFinite(f.chord)?(1+f.chord)/2:.8
 const replies=stage>=4?makeReplies(r,cells):null
 const letters=[],notes=[]
 const runs=sections.flatMap(s=>Array(s.count/2).fill(s.key))
 for(const [cycle,layer] of runs.entries()){
  const base=cycle*10,light=layer==='space'
  letters.push(...cells)
  for(const [v,t,...rest] of piano.notes)notes.push([v,base+t,...rest])
  const accent=cycle%4===3
  for(let bar=0;bar<4;bar++){
   const chord=chords[bar],root=harmony[chord][0]
   const pattern=r.backing?.[bar]
   const at=base+2.5*bar
   const swing=i=>i/2+(i%2?lag:.012)
   const stab=pattern?swing(pattern.stab):2.5+lag
   const put=(v,beat,p,d,g,pan=0)=>notes.push([v,at+beat*.625,p,d*.625,g,pan])
   const shape=shapes[chord][+(((cycle*4+bar)*5%8+.5)/8<rich)]
   const off=k===2||k===3&&bar%2
   const comp=stage===1?.03:off?.5+lag:.027
   if(k===4){
    // Dew: let the strings ring over the next pluck.
    shape.forEach((p,j)=>put(keys,[.025,.5+lag,1.5+lag,stab][j],p,1.57,.104-j*.006,-.36+.17*j))
    if(!light&&density>-.28)put('bell',3.5+lag,shape[bar%2?1:2]+12,.68,.038,.4)
   }else if(k===5){
    // Shore: alternating offbeat strums, with a softer answering stroke.
    for(const i of light?[1,5]:[1,3,5,7]){
     if(density<-.28&&i===7)continue
     shape.slice(1).forEach((p,j)=>put(keys,swing(i)+.023*(i%4===1?j:2-j),p,.22,i%4===1?.083:.048,i%4===1?-.26:.18))
    }
    put('pad',.14,shape[1]+12,3.6,.032,.26)
   }else if(k===6){
    shape.forEach((p,j)=>put('pad',.05+j*.08,p+(j<2?0:12),3.7,.046,-.33+.21*j))
    put(keys,.08,shape[0],3.3,.074,-.16)
    put('bell',bar%2?stab:.5+lag,shape[bar%2?2:3]+12,1.9,.069,bar%2?.38:-.38)
   }else if(k===7){
    for(const beat of light?[.75]:[.75,stab,3.5+lag]){
     if(beat>3.5&&density<-.28)continue
     shape.forEach((p,j)=>put(keys,beat+.009*j,p,beat===stab?.43:.29,beat===stab?.058:.079,-.32+j*.14))
    }
   }else shape.forEach((pitch,j)=>{
    put(keys,comp+j*(k===0?.047:.017),pitch,k===0?2.98:1.66,.069-.005*j,-.28+j*.09)
    if(stage>=2&&j>0&&k!==0&&(bar%2||k===2)&&density>-.28)
     put(keys,stab+.011*j,pitch,.68,.037,-.13)
    if((stage>=3||k===0)&&j%2===0)
     put('pad',.06,pitch+12,3.84,k===0?.034:.021,.36-j*.11)
   })
   if(k===1)for(const j of [1,3,5,7])
    put('bell',j*.5+lag,shape[[0,2,1,3][j>>1]]+12,.45,j===1?.039:.026,.28)
   if(stage>=3&&k>=4&&k!==6)for(const j of [0,2])put('pad',.07,shape[j]+12,3.78,.023,.37-j*.1)
   if(stage<2)continue
   // Two and four sit slightly behind the kick. The offbeat hat shares
   // its swing with the comp and bass, while downbeats stay on the grid.
   const weight=[.75,.84,.95,1,.62,.83,.44,1.06][k]*(1+.36*drive)
   put('bass',.01,root,k===6?3.52:light?2.6:k===7?.63:1.42,(k===3||k===7?.174:.145)*(light?.64:1))
   if(!light){
    const second=pattern?swing(pattern.bass):bar%2?2+.012:2.5+lag
    if(k===7){
     put('bass',.75,root+12,.42,.126)
     put('bass',second,root,.59,.145)
     put('bass',3.25,root+7,.44,.098)
    }else if(k!==6||bar%2)put('bass',second,root+(bar%2?7:12),.79,.094)
    if(bar===3||k===3&&bar===1)put('bass',3.5+lag,harmony[chords[(bar+1)%4]][0]+12,.36,.072)
   }
   for(const beat of kits[k][bar]){
    if(!light||beat===0)put('kit',beat+(beat%1?lag:0),36,.5,(beat?.216:.315)*weight*(light?.52:1))
   }
   for(const beat of k===6?[2.035]:[1.035,3.041]){
    put('kit',beat,37,.32,(light?.069:.16)*weight,.07)
    if(!light&&k!==6&&k!==5)put('kit',beat+.007,38,.34,.154*weight,.04)
   }
   if(!light&&accent&&bar===3)put('kit',2.5+lag,37,.22,.078*weight,.08)
   for(let j=0;j<8;j++){
    if(k===6&&j%4!==2)continue
    if((light||k===0&&drive<=0||k===4)&&j%2)continue
    const open=accent&&bar===3&&j===7
    put('kit',j*.5+(j%2?lag:.006),open?46:42,.31,[.081,.04,.058,.049][j%4]*weight,.24)
   }
   if(replies&&!light&&bar%2&&cycle%3===(bar===1?1:2)){
    const part=bar>>1
    const t=part*5
    const nearby=b=>piano.notes.some(n=>Math.abs(n[1]-(t+(4+b)*.625))<.11)
    const times=pattern?pattern.fill.map(i=>i/2):[.5,1,1.5,2,2.5,3,3.5].filter(b=>!nearby(b))
    const inst=['bell','nylon','rhodes','nylon','bell','rhodes','bell','nylon'][k]
    for(const [j,b] of [times[0],times.at(-1)].entries()){
     if(b==null||j&&b===times[0])continue
     const p=replies[part][j]+((taste?.height||0)>.25?12:0)
     put(inst,b+(b%1?lag:0),p,.56,.061*(1+.55*density),.34)
    }
   }
  }
 }
 return {letters,notes}
}
