import {influence} from './taste.mjs'
// Durations are measured in two-bar phrases (5 s at 96 BPM).
// The same plan drives the score, the orchestration and the listening guide.
import {generator} from './generate.mjs'
export const sections={
 intro:['序奏','主題の断片を、間を空けて奏でます。'],
 theme:['主題','種の旋律を受けて、新しい旋律が答えます。'],
 develop:['展開','主題と応答の音型を、別の和音の上で変奏します。'],
 still:['静寂','伴奏が遠のき、短い音と余韻だけが残ります。'],
 rise:['再起','旋律に低音と和音が少しずつ重なります。'],
 crest:['頂点','音域が広がり、複数の楽器が旋律を重ねます。'],
 reprise:['回帰','冒頭の4小節がもう一度戻ります。'],
 end:['終結','音数を減らし、最後の和音の響きを残します。']
}
// The recurring piano spans two cells. Even the lightest pass keeps the pulse.
export const cycles=[1,2,4,6,9,15]
// Stage IDs are persisted in bookmarks, so insertion changes order only.
export const interlude=6
const original=[0,1,2,3,4,5],withBreak=[0,1,2,interlude,3,4,5]
// Saved seven-stage songs used true. New songs keep the bud ID and play
// the same backing-only score there, preserving the bud animation and bookmarks.
export const stageOrder=r=>r?.cycle&&r.control?.interlude===true?withBreak:original
export const scoreStage=(stage,r)=>stage===4&&r?.cycle&&r.control?.interlude==='bud'?interlude:stage
// Old branches and saved cells retain their original timebase.
// The 110-second form reuses the original two-pass sprout verbatim.
export const compact=(r,stage)=>!!(r?.cycle&&r.control?.compact&&!(stage===1&&r.control.introLoops))
const leafPasses=[
 'ベースとリズムが加わります。',
 '伴奏が短く合いの手を入れます。',
 '和音が伸び、間奏へつながります。'
]
const opening={
 1:['同じ4小節に和音を重ねます。'],
 2:leafPasses.slice(0,2),
 [interlude]:['ピアノが休み、伴奏が主役になります。'],
 3:['伴奏にピアノの旋律が戻ります。','旋律にやわらかな和音が重なります。']
}
const growthPasses=[
 '旋律の奥に、もうひとつの音色が重なります。',
 opening[3][1],
 '同じ旋律をもう一度奏で、つぼみへつなぎます。'
]
function openingPasses(stage,r){
 if(stage!==3||r.control.interlude!=='bud')return opening[stage]
 return r.control.directBloom==='refrain'?growthPasses:growthPasses.slice(0,2)
}
// Previous two-pass blooms remain renderable for bookmarked excerpts.
const directEnding=['return','end'],withRefrain=['return','refrain','end']
const fivePart=['return','relay','peak','refrain','end']
export const bloomArc=3
const eightPart=['return','ripple','relay','lift','peak','echo','refrain','end']
const endingOrder=r=>r.control.bloomArc===bloomArc?eightPart:r.control.bloomArc===2?fivePart:r.control.directBloom==='refrain'?withRefrain:directEnding
export function duration(stage,r){
 if(r?.cycle&&r.control?.directBloom){
  if(stage===2)return 10
  if(stage===5)return endingOrder(r).length*10
 }
 stage=scoreStage(stage,r)
 if(r?.cycle&&r.control?.interlude&&opening[stage])return openingPasses(stage,r).length*10
 if(!compact(r,stage))return cycles[stage]*10
 if(stage===2&&r.control.introLoops)return leafPasses.length*10
 return stage===5?30:10
}
const shortSections={
 theme:['芽吹き','伴奏のあとに、旋律の後半がそっと重なります。'],
 groove:['主題','選んだ4小節を、今の雰囲気で奏でます。'],
 texture:['間奏','ピアノがひと休みし、伴奏が前に出ます。'],
 answer:['掛け合い','旋律の前半に、別の楽器が答えます。'],
 space:['ひと息','音数を減らし、短い合いの手を残します。'],
 return:['再会','選んだ4小節がもう一度戻ります。'],
 refrain:['リフレイン','同じ旋律をもう一度、少しずつやわらかく奏でます。'],
 end:['余韻','リズムがほどけ、最後の和音が残ります。']
}
const bloomSections={
 return:['再会','つぼみの伴奏に、ピアノの旋律が戻ります。'],
 ripple:['波紋','ピアノの下で、和音が一音ずつ広がります。'],
 lift:['重なり','後半の2小節で、もうひとつの楽器がピアノに重なります。'],
 echo:['こだま','ピアノに、もうひとつの楽器が短く答えます。'],
 relay:['掛け合い','ピアノから別の楽器へ、旋律を受け渡します。'],
 peak:['満開','ふたつの楽器が一緒に旋律を奏でます。'],
 refrain:['リフレイン','ピアノに短い合いの手が重なり、音が少しずつやわらぎます。'],
 end:['余韻','拍がほどけ、最後の和音が残ります。']
}
function shortPlan(stage,r){
 if(stage===2&&r.control.directBloom){
  return [{key:'groove',name:'主題',detail:leafPasses[0],start:0,count:2,from:0,until:10}]
 }
 if(stage===4&&r.control.interlude==='bud'){
  const [name,detail]=shortSections.texture
  return [{key:'texture',name,detail,start:0,count:2,from:0,until:10}]
 }
 if(r.control.interlude&&opening[stage]){
  const captions=openingPasses(stage,r)
  const key=stage===interlude?'texture':stage===1?'theme':'groove'
  const name=stage===interlude?'伴奏':stage===1?'和音':'4小節 × '+captions.length+'周'
  return captions.map((detail,i)=>({key,name,detail,start:2*i,count:2,from:10*i,until:10*(i+1)}))
 }
 if(stage===2&&r.control.introLoops)return leafPasses.map((detail,i)=>({
  key:'groove',name:'4小節 × 3周',detail,start:2*i,count:2,from:10*i,until:10*(i+1)
 }))
 const order=stage!==5?[[null,'theme','groove','texture','answer'][stage]]:
  r.control.directBloom?endingOrder(r):r.factors?.space>0?['return','space','end']:['space','return','end']
 return order.map((key,i)=>{
  const [name,detail]=(stage===5&&r.control.bloomArc?bloomSections:shortSections)[key]
  return {key,name,detail,start:2*i,count:2,from:10*i,until:10*(i+1)}
 })
}
const layers={
 theme:['和音','同じ4小節に和音を重ねます。'],
 groove:['ビート','ベースとドラムが4小節の拍を刻みます。'],
 texture:['余韻','和音の奥に、弦の音が薄く残ります。'],
 answer:['合いの手','ピアノの隙間に短い音を添えます。'],
 space:['抜き','1周だけドラムと低音を控えめにします。'],
 return:['ビート','元のビートに戻り、同じ4小節を刻みます。']
}
function cyclePlan(stage,r){
 if(compact(r,stage))return shortPlan(stage,r)
 const n=cycles[stage]
 const light=7+Math.round(4*(r.factors?.space??0))
 const spans=stage===5?[['groove',2],['answer',light-2],['space',1],['return',n-light-1]]:
  [[['','theme','groove','texture','answer'][stage],n]]
 let at=0
 return spans.map(([key,reps])=>{
  const start=at
  let [name,detail]=layers[key]
  if(r.control?.ensemble){
   if(key==='texture')detail='伴奏にもうひとつの音色が重なります。'
   if(r.control.mood===6){
    if(key==='groove'||key==='return'){name='余韻';detail='低く伸びる弦に、ガラスのような響きが重なります。'}
    if(key==='space')detail='1周だけ、弦と余韻を残して音数を減らします。'
   }
  }
  at+=reps*2
  return {key,name,detail,start,count:reps*2,from:start*5,until:at*5}
 })
}
export function plan(stage,recipe){
 if(stage&&recipe?.cycle)return cyclePlan(stage,recipe)
 if(recipe?.v===8){
  const sections=plan(stage,{...recipe,v:6})
  const x=recipe.factors?.space
  if(stage===5&&Number.isFinite(x)){
   const d=sections.findIndex(s=>s.key==='develop')
   const dev=sections[d],quiet=sections[d+1]
   const before=Math.round((x+1)*dev.count/2)
   sections.splice(d,2,...[{...dev,count:before},quiet,{...dev,count:dev.count-before}].filter(s=>s.count))
   let pos=0
   for(const s of sections){s.start=pos;s.from=pos*5;pos+=s.count;s.until=pos*5}
  }
  return sections
 }
 if(recipe?.v===7){
  const sections=plan(stage,{...recipe,v:6})
  if(stage===5&&recipe.factors?.space<0){
   const d=sections.findIndex(s=>s.key==='develop')
   sections.splice(d,2,sections[d+1],sections[d])
   let pos=0
   for(const s of sections){s.start=pos;s.from=pos*5;pos+=s.count;s.until=pos*5}
  }
  return sections
 }
 if(!stage||![4,5,6].includes(recipe?.v))return []
 const rng=generator(recipe.seed+3081)
 const e=recipe.control.energy
 const brief=rng()<.52+.34*e,early=rng()<.48+.3*e
 const pref=influence(recipe,stage)
 const drive=pref?.density*.62+pref?.rhythm*.38
 // Move toward 10–20 s of space or 20–30 s of climax, in complete cells.
 const adapt=n=>!pref||Math.abs(drive)<.09?n:Math.round(n+(drive>0?2-n:-n)*Math.min(recipe.v===6?.69:1,Math.abs(drive)*1.8))
 const development=6+adapt(brief?2:0),peak=4+adapt(early?2:0)
 const counts=[
  [],[0,4],[0,4,2,0,0,0,2],[0,4,2,2,0,2,2],
  [0,4,2,2,2,4,2,2],[2,4,development,10-development,8-peak,peak,4,2]
 ][stage]
 let at=0
 return Object.keys(sections).flatMap((key,i)=>{
  const count=counts[i]
  if(!count)return []
  const start=at
  at+=count
  const [name,detail]=sections[key]
  return [{key,name,detail,start,count,from:start*5,until:at*5}]
 })
}
export function profile(plan){
 return plan.flatMap(({key,count})=>Array.from({length:count},(_,j)=>{
  const f=count===1?.5:j/(count-1)
  const gain={
   intro:.49+.17*f,theme:.78+.14*f,develop:.9+.11*Math.sin(f*Math.PI)-.16*f,
   still:.46-.13*f,rise:.64+.42*f,crest:1.14+.12*Math.sin(f*Math.PI),
   reprise:1.02-.22*f,end:.67-.14*f
  }[key]
  return {key,j,count,f,gain}
 }))
}
