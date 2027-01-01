import {scenes} from './scenes.mjs'
import {weights} from './model.mjs'
import {features,parse} from './features.mjs'
import {book,harmony} from './score.mjs'

export const styles=[
 ['月夜','間をあけたピアノと弦','#f3d992'],
 ['雨','細かなベルと分散和音','#94d8fa'],
 ['木漏れ日','ギターと弾むリズム','#b2e2a5'],
 ['夕暮れ','低めのエレピと深いベース','#ffa48c']
]
// Keep the GRU's four inputs and the stored style IDs stable. Additional
// arrangements interpolate these inputs and use their own performance patterns.
export const moods=[
 ...styles.map(([title,,tone],i)=>({title,tone,icon:['moon','rain','sun','dusk'][i]})),
 {title:'朝露',tone:'#ffcbad',icon:'dew',mix:[.12,.23,.65,0],energy:.18,register:.44},
 {title:'海辺',tone:'#79e4d4',icon:'waves',mix:[0,.5,.32,.18],energy:.07,register:.1},
 {title:'雪明かり',tone:'#d4e5ff',icon:'snow',mix:[.72,.28,0,0],energy:-.72,register:.34},
 {title:'ネオン',tone:'#f3a4e6',icon:'city',mix:[.06,0,.21,.73],energy:.58,register:-.25},
 ...scenes
]
// Presentation order is independent of the IDs saved with songs and used by the renderer.
const moodIds=new Map(moods.map(({title},id)=>[title,id]))
export const moodGroups=[
 ['時間','夜明け 朝焼け 真昼 夕暮れ 黄昏 月夜 真夜中 白夜'],
 ['自然','霧の森 木漏れ日 竹林 密林 山頂 草原 花畑 紅葉'],
 ['水辺','朝露 渓流 滝 波紋 湖 海辺 灯台 深海'],
 ['天気','雪明かり 初霜 そよ風 虹 雨 雷雨 台風 吹雪'],
 ['街','石畳 路地裏 駅前 地下鉄 港町 摩天楼 ネオン 帰り道'],
 ['暮らし','図書館 教会 喫茶店 焚き火 映画館 休日 遊園地 夏祭り'],
 ['旅','飛行船 帆船 馬車 列車 風車 砂丘 陽炎 オアシス'],
 ['幻想','夢 無重力 宇宙 オーロラ 星雲 流星群 万華鏡 水晶']
].map(([name,titles])=>({name,ids:titles.split(' ').map(t=>moodIds.get(t))}))
export const moodId=b=>b.control?.mood??b.style
export const unpack=x=>Array.isArray(x)?x:book[x]
export const isAI=o=>Number.isInteger(o?.style)&&!!styles[o.style]
export function generator(seed){
 let x=seed|0
 return ()=>{x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296}
}
export function predict(input){
 let v=input
 for(let n=0;n<6;n+=2){
  const out=weights[n+1].slice()
  for(let i=0;i<v.length;i++)if(v[i]){
   const row=weights[n][i]
   for(let j=0;j<out.length;j++)out[j]+=v[i]*row[j]
  }
  v=n===4?out:out.map(Math.tanh)
 }
 return v
}
export const chords=[['GH','EB','GS','HF','EA','DB'],['BE','GF','ES','GH','BC','EA'],['DG','GA','HB','EF','DB','SA'],['BF','EG','HA','GB','BE','FA']]
function answer(k,ref,pair,rng,last){
 const seq=[]
 for(let t=0;t<16;t++){
  const chord=harmony[pair[t>>3]],prev=seq.at(-1)?.[1]??last
  const logits=predict(features(k,chord,t,ref,seq))
  const gap=t-(seq.at(-1)?.[0]??-6)
  let best=-Infinity,win=0
  for(let j=0;j<logits.length;j++){
   const p=j+60
   let score=logits[j]
   if(!j){
    if(t%8===0||gap>=[5,3,3,4][k])continue
    score+=k===0?.32:0
   }else{
    const shared=chord.some(q=>(q-p)%12===0)
    if(!shared&&(![1,2,4,6,7,9,11].includes(p%12)||t%8===0))continue
    if(p>85||p<62)continue
    if(prev){
     const leap=Math.abs(p-prev)
     score-=Math.max(0,leap-6)*.69
     if(leap===0)score-=seq.at(-2)?.[1]===p?6:1.6
    }
    if(shared)score+=t%2===0?.64:.19
    score-=.06*Math.abs(p-[74,76,78,70][k])
   }
   score-=.9*Math.log(-Math.log(Math.max(1e-10,rng())))
   if(score>best){best=score;win=j}
  }
  if(win)seq.push([t,win+60])
 }
 return [pair,seq.map(([t,p])=>t/2+':'+p).join(' ')]
}
// Preserve original theme and final cadence. New answers use both the
// reference phrase and prior phrase ending. The stored seeds replay exactly.
export function develop(stage,pattern,memory,recipe){
 const k=recipe.style,rng=generator(recipe.seed+101*stage)
 const heard=unpack(recipe.ref),result=[]
 const recurring=new Map()
 for(let i=0;i<pattern.length;i++){
  const code=pattern[i]
  if(i===memory&&heard){result.push(heard);continue}
  if(code==='a'||code==='b'||(stage===5&&i>=28)){result.push(book[code]);continue}
  if(recurring.has(code)&&rng()<.52){result.push(recurring.get(code));continue}
  const precursor=result.at(-1)??book.b
  const contour=heard??(code==='X'?book.a:book[code])
  const basis=parse(contour[1])
  const shifted=i%3===1?basis.map(([t,p])=>[t,p>77?p-2:p+2]):basis
  const last=parse(precursor[1]).at(-1)[1]
  const pair=i===pattern.length-2?'EA':chords[k][Math.floor(rng()*chords[k].length)]
  const line=answer(k,shifted,pair,rng,last)
  recurring.set(code,line);result.push(line)
 }
 return result
}
