import {season,climate} from './season.mjs'
import {entryGain,shape,bar,rate,tail} from './handoff.mjs'
import {sugarCane} from './listening.mjs'
import {offerSeeds} from './patterns.mjs'
import {english,t as translate,setLanguage,songTitle,stageName,moodName,groupName,songCount} from './locale.mjs'
import {seedInfo,seedCount} from './score.mjs'
import {garden} from './flower.mjs'
import {landscape} from './landscape.mjs'
import {icon,stages} from './icons.mjs'
import {duration,stageOrder,stages as form,starts,totalSeconds,passSeconds} from './form.mjs'
import {newState,emptySong,migrateLoops,moodCandidates,catalogueSong,resumeCatalogue,recipe} from './songs.mjs'
import {describeDrafts,rankMoods} from './recommend.mjs'
import {moods,moodId,moodGroups} from './generate.mjs'
const $=id=>document.getElementById(id)
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
let held=false
const sky=document.querySelector('.sky')
let weather
function view(still){
 const scene=season(index,position(),duration(index),held,still)
 scenery(scene,weather)
 return {scene,weather,playing:!!now}
}
const scenery=landscape($('landscape'))
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const key='motifbloom.a08.v1'
let state=newState(),persistent=true
try{
 // The A.08 storage format is the first with catalogue songs. Leave older keys intact.
 const saved=JSON.parse(localStorage.getItem(key))
 if(Array.isArray(saved?.branches)&&Array.isArray(saved.saved))state=saved
}catch{persistent=false}
migrateLoops(state)
let branch=resumeCatalogue(state)??emptySong
let pair=[],selectedSeed=null
const offered=new Set()
const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0]
let selected=null
let index=branch.index,offset=Math.min(Math.max(branch.offset,0),duration(index)),loop=false,active=false
let audio,master,now=null,next=null,ver=0,plan=0,loading=false
let toastId,previousVolume=75,lastSec=-1,modal='',resume=false,mini=null,mt=0
const voices=new Set(),worker=new Worker('./render.mjs?v=a17',{type:'module'})
const cache=new Map(),promises=new Map()
let seq=0
function toast(s){
 clearTimeout(toastId);$('toast').textContent=s;$('toast').hidden=false
 toastId=setTimeout(()=>$('toast').hidden=true,2900)
}
function save(){
 if(catalogueSong(branch)){branch.index=index;branch.offset=position()}
 try{localStorage.setItem(key,JSON.stringify(state))}catch{persistent=false}
}
function fail(){
 stop()
 toast(translate('音源を準備できませんでした。再生ボタンで再試行できます。','Audio unavailable. Press Play to try again.'))
}
function unlock(){
 if(!audio){
  audio=new (window.AudioContext||window.webkitAudioContext)()
  master=audio.createGain();master.gain.value=state.volume/100;master.connect(audio.destination)
 }
 return audio.resume()
}
worker.onmessage=({data})=>{
 const p=promises.get(data.id);if(!p)return
 promises.delete(data.id)
 if(data.error)p.reject(Error('render'))
 else p.resolve(data)
}
worker.onerror=()=>{for(const p of promises.values())p.reject(Error('worker'));promises.clear()}
function track(st,motif){
 const k=st+':'+JSON.stringify(motif)
 if(!cache.has(k)){
  let id=++seq
  const p=new Promise((resolve,reject)=>{promises.set(id,{resolve,reject});worker.postMessage({id,st,motif})})
  .then(o=>({l:o.l,r:o.r,wave:o.wave,st}))
  .catch(e=>{cache.delete(k);throw e})
  if(cache.size>=6)cache.delete(cache.keys().next().value)
  cache.set(k,p)
 }
 return cache.get(k)
}
function buffer(song){
 if(song.buffer)return song.buffer
 const b=audio.createBuffer(2,song.l.length,rate)
 b.copyToChannel(song.l,0);b.copyToChannel(song.r,1)
 song.l=song.r=null;song.buffer=b
 return b
}
function voice(song,time,off,dur,gain=1,ending=false){
 const src=audio.createBufferSource(),g=audio.createGain()
 src.buffer=buffer(song);src.connect(g);g.connect(master)
 const finish=time+dur
 shape(g.gain,time,gain,finish,ending)
 const v={src,g,time,off,song,finish}
 voices.add(v)
 src.onended=()=>{voices.delete(v);src.disconnect();g.disconnect();if(v===now||v===next)tick()}
 src.start(time,off,dur)
 return v
}
function cut(v){
 if(!v)return
 let t=audio.currentTime
 if(t>=v.time&&v.g.gain.cancelAndHoldAtTime)v.g.gain.cancelAndHoldAtTime(t)
 else v.g.gain.cancelScheduledValues(t)
 if(t<v.time)v.src.stop()
 else {v.g.gain.setTargetAtTime(0,t,.006);v.src.stop(t+.04)}
 voices.delete(v)
}
function position(){
 return now?Math.min(duration(index),now.off+Math.max(0,audio.currentTime-now.time)):offset
}
// Stage changes never reset the inactivity timer for the top controls.
const player=document.querySelector('main')
const topControls=player.querySelector('header')
let idleTimer,dragging=false
function showTopControls(){
 clearTimeout(idleTimer)
 player.classList.remove('idle')
 if(!now||!active||dragging||modal)return
 idleTimer=setTimeout(()=>{
  if(now&&active&&!dragging&&!modal&&!topControls.querySelector(':focus-visible')){
   player.classList.add('idle')
  }
 },3000)
}
player.addEventListener('pointermove',event=>{
 if(active&&event.pointerType==='mouse'&&(event.movementX||event.movementY))showTopControls()
})
player.addEventListener('pointerdown',()=>{
 dragging=true
 clearTimeout(idleTimer)
})
function releaseTopControls(){
 if(!dragging)return
 dragging=false
 showTopControls()
}
window.addEventListener('pointerup',releaseTopControls)
window.addEventListener('pointercancel',releaseTopControls)
window.addEventListener('blur',releaseTopControls)
document.addEventListener('keydown',event=>{
 if(modal||!active)return
 if(event.key==='Escape')$('play').focus({preventScroll:true})
 showTopControls()
})
topControls.addEventListener('focusout',showTopControls)
function stop(){
 offset=position();ver++;plan++;active=false;loading=false;now=next=null
 showTopControls()
 for(const v of voices)cut(v)
 controls();save()
}
function commit(song){
 index=song.st
 timeline.parts.find(p=>p.st===index).wave=song.wave
 lastDraw=-1
 paint();save()
}
function playbackLength(st){
 return duration(st)+(st===5?0:tail)
}
function adjacent(step){
 return stageOrder[index+step]
}
async function queue(){
 if(!now)return
 const token=++plan
 const j=loop?index:adjacent(1)
 if(j===undefined){cut(next);next=null;return}
 const motif=recipe(branch,j)
 try{
  const song=await track(j,motif)
  if(token!==plan||!active)return
  buffer(song)
  if(next&&next.time<=audio.currentTime+.02)return
  cut(next)
  const span=duration(index)
  const channels=b=>[b.getChannelData(0),b.getChannelData(1)]
  const gain=j!==index&&span-now.off>=bar
   ?entryGain(channels(now.song.buffer),channels(song.buffer),span*rate,rate,j,motif):1
  const when=Math.max(now.time+span-now.off,audio.currentTime+.01)
  next=voice(song,when,0,playbackLength(j),gain,j===5)
  tick()
 }catch{if(token===plan)toast(translate('次の段階を読み込めません。再生し直してください。','The next stage could not load. Please try playing again.'))}
}
async function start(st=index,pos=offset){
 if(firstSeed())return
 stop()
 if(pos>=duration(st)-.01)pos=0
 if(st!==index||pos===0)held=false
 const token=ver
 index=st;offset=pos;loading=true;active=true;paint()
 try{
  const [,song]=await Promise.all([unlock(),track(index,recipe(branch,index))])
  if(token!==ver)return
  buffer(song);loading=false
  now=voice(song,audio.currentTime+.025,pos,playbackLength(st)-pos,1,st===5)
  commit(song);queue();showTopControls()
 }catch{if(token===ver)fail()}
}
function tick(){
 if(now&&active){
  if(next&&audio.currentTime>=next.time){
   held=index===next.song.st
   now=next;next=null;offset=0
   commit(now.song);queue()
  }else if(!next&&audio.currentTime>=now.finish){
   const end=duration(index);stop();offset=end;save();paint()
  }
  const sec=Math.floor(position())
  if(sec!==lastSec){lastSec=sec;save()}
 }
 if(mini?.v&&audio.currentTime>=mini.v.finish){
  const chain=mini.chain&&$('dialog').open&&!document.hidden
  mini.v=null
  if(chain&&modal==='seeds')playSeed(1)
  else if(chain&&modal==='compare'&&mini.remaining.length){
   const [nextMood,...rest]=mini.remaining
   previewMood(nextMood,rest)
  }else{
   mini=null
   miniUI()
  }
 }
 update()
}
// One absolute clock for the slider, labels and drawing. Audio remains stage-relative.
let timeline,lastDraw=-1
function makeTimeline(b){
 const parts=stageOrder.map(st=>({st,from:starts[st],until:starts[st]+duration(st),wave:null}))
 return {branch:b,parts,total:totalSeconds}
}
// Reuse the playback worker and its cache, requesting only one stage at a time.
// Retain just the small amplitude arrays in the overview, not the audio buffers.
async function fillWaves(line,first){
 const at=line.parts.findIndex(p=>p.st===first)
 for(const part of [...line.parts.slice(at),...line.parts.slice(0,at)]){
  if(line!==timeline)return
  if(part.wave)continue
  try{
   const song=await track(part.st,recipe(line.branch,part.st))
   part.wave=song.wave
   lastDraw=-1
  }catch{ /* Leave a quiet baseline. Playback retries through track(). */ }
 }
}
function update(){
 const elapsed=timeline.parts.find(p=>p.st===index).from+position()
 const text=fmt(elapsed)
 if($('time').textContent!==text)$('time').textContent=text
 $('seek').value=elapsed
 $('seek').setAttribute('aria-valuetext',stageName(index,form[index].name)+translate('、',', ')+text+' / '+fmt(timeline.total))
 waveform(elapsed)
 if(mini?.v){
  const target=mini.mood===undefined?'data-clip="'+mini.id.slice(-1)+'"':'data-mood="'+mini.mood+'"'
  const bar=document.querySelector('['+target+'] i')
  const elapsed=Math.max(0,audio.currentTime-mini.v.time)
  if(bar)bar.style.width=Math.min(1,elapsed/mini.duration)*100+'%'
 }
}
function controls(){
 $('play').innerHTML=icon(active?'pause':'play')
 $('play').classList.toggle('loading',loading)
 const finished=index===5&&!loop&&position()>=duration(5)-.01
 $('play').title=active?translate('一時停止','Pause'):finished?translate('種からもう一度再生','Play again from Seed'):translate('再生','Play')
 $('play').setAttribute('aria-label',$('play').title)
 $('prev').disabled=index===0&&position()===0&&!active
 $('next').disabled=index===5
 $('repeat').setAttribute('aria-pressed',loop)
 $('repeat').title=loop?translate('自動成長に戻す','Resume automatic growth'):translate('この段階を繰り返す','Repeat this stage')
 $('repeat').setAttribute('aria-label',$('repeat').title)
}
function firstSeed(){
 return !catalogueSong(branch)
}
function paint(){
 player.classList.toggle('firstSeed',firstSeed())
 $('trackTitle').textContent=songTitle(branch.theme)
 $('trackTitle').title=songLabel(branch)
 const mood=moods[moodId(branch)]
 weather=climate(moodId(branch),mood)
 player.dataset.style=weather.id
 sky.style.filter=weather.filter
 $('remood').hidden=firstSeed()
 const i=index
 $('trackMood').textContent=moodName(mood,branch.text)
 $('moodIcon').innerHTML=icon(mood?.icon||'note')
 $('moodIcon').style.color=mood?.tone||'var(--gold)'
 if(timeline?.branch!==branch){
  const line=timeline=makeTimeline(branch)
  lastDraw=-1
  $('duration').textContent=fmt(line.total)
  $('seek').max=line.total
  if(!firstSeed())setTimeout(()=>fillWaves(line,i),100)
 }
 const road=$('road'),order=stageOrder,at=order.indexOf(i)
 $('seedAction').textContent=firstSeed()?translate('聴き比べて種を選ぶ','Choose a seed'):translate('新しい種','New seed')
 $('remood').setAttribute('aria-label',translate('雰囲気を変える','Change mood')+(mood?translate('、現在は',', currently ')+moodName(mood):''))
 if(road.childElementCount!==order.length){
  road.style.setProperty('--count',order.length)
  road.innerHTML=order.map(j=>'<button type="button" class="stage">'+icon(stages[j])+'<span></span></button>').join('')
 }
 road.style.setProperty('--at',at)
 timeline.parts.forEach(({st,from,until},pos)=>{
  const b=road.children[pos]
  b.onclick=()=>start(st,0)
  const label=stageName(st,form[st].name),action=translate(label+'から再生','Play from '+label)
  b.querySelector('span').textContent=label
  b.setAttribute('aria-label',action)
  b.title=action+translate('（',' (')+fmt(from)+translate('〜','–')+fmt(until)+translate('）',')')
  if(st===i)b.setAttribute('aria-current','step')
  else b.removeAttribute('aria-current')
 })
 controls();update()
}
const canvas=$('wave'),ctx=canvas.getContext('2d')
let ww=0,hh=0
new ResizeObserver(()=>{
 const s=Math.min(devicePixelRatio,2);ww=canvas.width=canvas.clientWidth*s;hh=canvas.height=canvas.clientHeight*s
 lastDraw=-1
 if(timeline)waveform(timeline.parts.find(p=>p.st===index).from+position())
}).observe(canvas)
function waveform(elapsed){
 if(!ww||!hh||lastDraw===elapsed)return
 lastDraw=elapsed
 ctx.clearRect(0,0,ww,hh)
 const scale=ww/canvas.clientWidth,px=ww/timeline.total
 const cursor=elapsed*px
 ctx.lineCap='round'
 for(const {from,until,wave} of timeline.parts){
  const left=px*from,right=px*until
  const n=Math.max(1,Math.round((right-left)/(4*scale)))
  const dx=(right-left)/n
  ctx.lineWidth=dx*.54
  for(let j=0;j<n;j++){
   const x=left+(j+.5)*dx
   // Each mobile bar can cover several amplitude samples.
   let power=0
   if(wave){
    const lo=Math.floor(j*wave.length/n),hi=Math.max(lo+1,Math.floor((j+1)*wave.length/n))
    for(let k=lo;k<hi;k++)power+=wave[k]**2
    power/=hi-lo
   }
   const h=(scale+hh*.56*power**.7)*.5
   ctx.strokeStyle=x<cursor?'#ffdf9c':'#788da6'
   ctx.beginPath();ctx.moveTo(x,hh/2-h);ctx.lineTo(x,hh/2+h);ctx.stroke()
  }
 }
 ctx.fillStyle='#fff2ca'
 ctx.fillRect(Math.min(ww-2*scale,Math.max(0,cursor-scale)),hh*.13,2*scale,hh*.74)
}
$('play').onclick=()=>{
 if(active)stop()
 else if(index===5&&!loop&&offset>=duration(5)-.01)start(0,0)
 else start()
}
$('prev').onclick=()=>start(adjacent(-1)??0,0)
$('next').onclick=()=>{if(index!==5)start(adjacent(1),0)}
$('repeat').onclick=()=>{loop=!loop;controls();if(now)queue();toast(loop?translate('この段階を繰り返します','Repeating this stage'):translate('自動で次の段階へ進みます','Automatic growth resumed'))}
let resumeSeek=false
$('seek').oninput=e=>{
 const elapsed=+e.target.value
 if(active){resumeSeek=true;stop()}
 const part=timeline.parts.find(p=>elapsed<p.until)??timeline.parts.at(-1)
 const changed=index!==part.st
 index=part.st;offset=elapsed-part.from;held=false
 if(changed)paint()
 else{update();controls()}
}
$('seek').onchange=()=>{
 const playAfter=resumeSeek
 resumeSeek=false
 if(playAfter&&+$('seek').value<timeline.total)start()
 else save()
}
function muteLabel(){
 $('mute').title=state.volume?translate('ミュート','Mute'):translate('音を戻す','Unmute')
 $('mute').setAttribute('aria-label',$('mute').title)
}
function volume(v){
 if(state.volume>0)previousVolume=state.volume
 state.volume=v;$('vol').value=v;$('vol').style.setProperty('--fill',v+'%')
 $('mute').innerHTML=icon(v?'volume':'muted')
 muteLabel()
 if(master)master.gain.setTargetAtTime(v/100,audio.currentTime,.016)
 save()
}
$('vol').oninput=e=>volume(+e.target.value)
$('mute').onclick=()=>volume(state.volume?0:previousVolume)
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
// The two seed previews share the same piano as the final song.
function beginSeeds(){
 selectedSeed=null
 nextPair()
}
function nextPair(){
 pair=offerSeeds(branch.theme,offered,randomSeed())
 seedScreen()
}
const link=(url,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+escape(url)+'">'+text+'</a>'
function sourceInfo(id){
 const s=seedInfo(id)
 const summary=translate('出典・編曲','Source &amp; arrangement')
 const wrap=body=>'<details class="origin"><summary>'+summary+'</summary><div>'+body+'</div></details>'
 if(!s)return ''
 const shift=s.shift===0?translate('移調なし','Original key'):(s.shift>0?'+':'')+s.shift+translate('半音',Math.abs(s.shift)===1?' semitone':' semitones')
 const creator=english?({'文部省唱歌':'Japanese Ministry of Education','邦楽全集':'Hōgaku Zenshū'})[s.creator]||s.creator:s.creator
 const method=s.method==='MIDI'?'MIDI':translate('試聴音から推定','Estimated from a synthesized preview')
 const credits=[s.edition,s.ref,s.detail,s.credit].filter(Boolean).map(escape).join('<br>')
 const notes=english&&/[ぁ-ヿ一-龯]/.test(s.original+credits)?'<details><summary>Original source notes (Japanese)</summary><div lang="ja">'+escape(s.original)+'<br>'+credits+'</div></details>':credits
 const terms=s.credit.startsWith('CC0')?'CC0 1.0':s.edition?'Public Domain':translate('原譜の利用条件','Source terms')
 return wrap(escape(english?songTitle(s.id):s.original)+' · '+escape(creator)+'<br>'+method+' · '+shift+'<br>'+
  translate('4小節に調整し、伴奏を生成。','Adapted to four bars with generated accompaniment.')+'<br>'+notes+'<br>'+
  link(s.url,translate('原資料','Original source'))+' · '+link(s.terms,terms)+'<br>'+
  link('https://nha6ki.github.io/notable-musical-patterns/','Notable Musical Patterns')+' · Haruki Niwa · '+
  link('https://creativecommons.org/licenses/by/4.0/',translate('解説 CC BY 4.0','Catalogue text CC BY 4.0')))
}
function seedScreen(auto=true){
 endMini();moodSession=null
 modal='seeds'
 $('modalTitle').innerHTML=icon('seed')+translate('どちらが好き？','Which do you prefer?')
 const rows=pair.map((key,i)=>{
  const letter='AB'[i],name=escape(songTitle(key))
  return '<div class="seedRow"><button data-clip="'+i+'" aria-label="'+translate(letter+'、'+name+'を聴く','Play '+letter+', '+name)+'" title="'+name+'">'+
   '<span class="listen">'+icon('play')+'</span><span class="seedTitle"><strong>'+letter+'</strong><span>'+name+'</span></span><i></i></button>'+
   '<button data-seed="'+i+'" aria-label="'+translate(letter+' が好き、'+name+'を選ぶ','Choose '+letter+', '+name)+'">'+translate(letter+' が好き','Choose '+letter)+'</button></div>'
 }).join('')
 $('contents').innerHTML='<section class="seedChoice"><div class="compareLine"><span>'+translate('ピアノで各10秒','Piano · 10s each')+'</span>'+
  '<button id="playSeeds">'+translate('A → B を聴く','Play A → B')+'</button></div>'+rows+
  '<button id="differentSeeds">'+icon('shuffle')+translate('別の2つを聴く','Try another pair')+'</button></section>'
 $('contents').scrollTop=0
 if(!state.volume){
  $('playSeeds').textContent=translate('音を戻して聴く','Unmute & play')
  $('message').textContent=translate('ミュート中','Muted')
 }else if(auto&&!document.hidden)playSeed(0,true)
 if(!auto)$('contents').querySelector('[data-clip]').focus({preventScroll:true})
}
function playSeed(i,chain=false){
 endMini()
 if(!state.volume)volume(previousVolume)
 const theme=pair[i]
 mini={id:'seed'+i,chain,st:0,duration:passSeconds,recipe:{theme}}
 playMini()
}
function seedUI(){
 const playing=mini?.v
 if(modal!=='seeds'||!$('playSeeds'))return
 $('playSeeds').innerHTML=playing?icon('stop')+translate('試聴を止める','Stop preview'):state.volume?icon('play')+translate('A → B を聴く','Play A → B'):translate('音を戻して聴く','Unmute & play')
 for(const b of document.querySelectorAll('.seedChoice [data-clip]')){
  const i=+b.dataset.clip,on=!!playing&&mini.id==='seed'+i
  b.closest('.seedRow').classList.toggle('playing',on)
  b.querySelector('.listen').innerHTML=icon(on?'stop':'play')
  b.querySelector('i').style.width='0%'
  const letter='AB'[i],title=songTitle(pair[i])
  b.setAttribute('aria-label',translate(letter+'、'+title+(on?'を止める':'を聴く'),(on?'Stop ':'Play ')+letter+', '+title))
 }
}
let moodSession=null
function moodGrid(){
 const changing=modal==='remood'
 const theme=changing?branch.theme:selectedSeed
 const seed=changing?(branch.seed??48313):randomSeed()
 const candidates=moodCandidates(state.branches.length,theme,seed)
 const pages=changing?null:rankMoods(describeDrafts(candidates),seed)
 moodSession={candidates,pages,page:0,chosen:null,choices:[],current:changing?moodId(branch):null}
 const pager=changing?'':'<div class="moreMoods"><button id="previousMoods" disabled>'+icon('back')+translate('前の4つ','Previous four')+'</button>'+
  '<button id="nextMoods">'+icon('shuffle')+translate('ほかの雰囲気','More moods')+'</button></div>'
 const jump=changing?'<select id="groupSelect" title="'+translate('グループに移動','Jump to group')+'" aria-label="'+translate('グループに移動','Jump to group')+'"><option value="">'+translate('全64種類','All 64 moods')+'</option>'+
  moodGroups.map((g,i)=>'<option value="'+i+'">'+groupName(g.name)+'</option>').join('')+'</select>':''
 const name=escape(songTitle(theme))
 const info='<div class="moodInfo"><span class="themeName" title="'+name+'">'+name+'</span>'+
  '<span class="previewLength">'+icon('play')+translate('各10秒','10s each')+'</span>'+jump+'</div>'
 return info+'<div class="moodGrid'+(changing?' catalogue':'')+'" id="moodGrid">'+moodCards()+'</div>'+pager+
  '<div class="moodDecision">'+(changing?'':'<button id="backSeeds">'+icon('back')+translate('種を選び直す','Back to seeds')+'</button>')+
  '<button id="commitMood" disabled aria-live="polite"></button></div>'
}
// Keep the three project previews outside the library until Grow is pressed.
function comparisonGrid(){
 const {theme,seed,moods:ids}=sugarCane
 moodSession={candidates:moodCandidates(state.branches.length,theme,seed),
  pages:[ids],page:0,chosen:null,current:null}
 return '<div class="moodInfo"><span>'+translate('若葉','Leaves')+' · 0:20–0:30</span><span>'+translate('各10秒','10s each')+'</span></div>'+
  '<div class="moodGrid trio" id="moodGrid">'+moodCards()+'</div>'+
  '<div class="moodDecision"><button id="playTrio" autofocus></button>'+
  '<button id="commitMood" disabled aria-live="polite"></button></div>'+sourceInfo(theme)
}
function moodCards(){
 const {pages,page,current}=moodSession
 const cards=ids=>ids.map(i=>{
  const {tone,icon:glyph}=moods[i],title=moodName(moods[i])
  return '<button data-mood="'+i+'" aria-current="'+(i===current)+'" style="--tone:'+tone+'" aria-pressed="false" aria-label="'+translate(title+'を試聴','Preview '+title)+'">'+
   (i===current?'<small>'+translate('現在','Current')+'</small>':'')+'<span class="auditionIcon">'+icon('play')+'</span>'+
   '<span class="moodArt">'+icon(glyph)+'</span><span class="moodName">'+title+'</span><i></i></button>'
 }).join('')
 if(pages)return cards(pages[page])
 return moodGroups.map(({name,ids},j)=>
  '<div class="moodGroup" role="group" aria-labelledby="group'+j+'">'+
   '<span class="groupName" id="group'+j+'">'+groupName(name)+'</span>'+cards(ids)+'</div>'
 ).join('')
}
function changeMoods(step){
 const session=moodSession
 if(!session?.pages||selected)return
 endMini()
 session.choices[session.page]=session.chosen
 session.page=(session.page+step+session.pages.length)%session.pages.length
 session.chosen=session.choices[session.page]??null
 $('moodGrid').innerHTML=moodCards()
 $('previousMoods').disabled=session.page===0&&session.choices.length<session.pages.length
 moodUI()
 $('moodGrid').querySelector('button').focus({preventScroll:true})
}
function previewMood(i,remaining=null){
 const draft=moodSession?.candidates[i]
 if(!draft||selected)return
 const stop=!remaining&&mini?.mood===i&&mini.v
 endMini()
 if(stop)return
 if(!state.volume)volume(previousVolume)
 moodSession.chosen=null
 // The first four bars of 若葉 keep both seed phrases and include the arrangement.
 mini={id:'mood'+i,mood:i,st:2,duration:passSeconds,recipe:recipe(i===moodSession.current?branch:draft,2),
  chain:remaining!==null,remaining}
 playMini()
}
function moodUI(){
 const {chosen}=moodSession
 for(const b of document.querySelectorAll('[data-mood]')){
  const i=+b.dataset.mood,on=mini?.mood===i&&!!mini.v
  b.setAttribute('aria-pressed',i===chosen)
  const label=moodName(moods[i])
  b.setAttribute('aria-label',(i===moodSession.current?translate('現在の雰囲気、','Current mood, '):'')+
   translate(label+(on?'の試聴を止める':'を試聴'),(on?'Stop preview of ':'Preview ')+label))
  const indicator=b.querySelector('.auditionIcon')
  const glyph=on?'stop':i===chosen?'check':'play'
  if(indicator.dataset.glyph!==glyph){
   indicator.dataset.glyph=glyph
   indicator.innerHTML=icon(glyph)
  }
  b.querySelector('i').style.width='0%'
 }
 const commit=$('commitMood')
 if(modal==='compare'){
  const running=!!mini?.chain
  const play=$('playTrio')
  play.innerHTML=icon(running?'stop':'play')+(running?translate('停止','Stop'):translate('続けて聴く','Play all')+' · 30s')
  play.setAttribute('aria-pressed',String(running))
 }
 const changing=modal==='remood'
 const unchanged=chosen!==null&&chosen===moodSession.current
 commit.disabled=chosen===null||unchanged
 const label=chosen===null?'':moodName(moods[chosen])
 commit.textContent=unchanged?translate('現在の雰囲気です','Current mood'):
  translate((label?'「'+label+'」':'この雰囲気')+(changing?'に変更':'で育てる'),
    label?(changing?'Switch to ':'Grow with ')+label:(changing?'Change mood':'Grow song'))
}
function growFromMood(){
 const child=moodSession?.candidates[moodSession.chosen]
 if(selected||!child||child.id!==state.branches.length||moodSession.chosen===moodSession.current)return
 const changing=modal==='remood'
 const st=changing?index:0
 const pos=changing?Math.min(offset,duration(st)):0
 endMini()
 child.createdAt=Date.now()
 state.branches.push(child)
 if(changing){
  selected={b:child,st,pos,changing:true}
  $('dialog').close()
 }else switchTo(child,0)
}
const dateLabels=['ja-JP','en-US'].map(locale=>new Intl.DateTimeFormat(locale,{year:'numeric',month:locale==='ja-JP'?'numeric':'short',day:'numeric'}))
const timeLabel=new Intl.DateTimeFormat('ja-JP',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
function songLabel(b,en=english){
 return songTitle(b.theme,en)+(en?' · ':' ・ ')+moodName(moods[moodId(b)],b.text,en)
}
function tuneRow(b){
 const mood=moods[moodId(b)],current=b===branch
 const title=songTitle(b.theme),style=moodName(mood,b.text)
 const created=b.createdAt||Object.values(b.records).map(r=>r.at).filter(Boolean).sort((a,b)=>a-b)[0]
 const date=created?new Date(created):null
 const when=date&&Number.isFinite(date.getTime())?dateLabels[Number(english)].format(date)+' '+timeLabel.format(date):''
 const meta=current?'<span class="nowLabel">'+translate('今の曲','Current')+'</span>':when?'<time datetime="'+date.toISOString()+'">'+when+'</time>':''
 return '<button class="tune" data-song="'+b.id+'" '+(current?'aria-current="true" ':'')+
  'style="--tone:'+(mood?.tone||'var(--gold)')+'" title="'+escape(translate(songLabel(b)+'を最初から再生','Play '+songLabel(b)+' from the beginning'))+'">'+
  '<i class="tuneArt">'+icon(mood?.icon||'note')+'</i>'+
  '<span class="tuneCopy"><strong>'+escape(title)+'</strong><span class="tuneMeta"><span class="tuneMood">'+escape(style)+'</span>'+meta+'</span></span>'+
  '<i class="tunePlay">'+icon('play')+'</i></button>'
}
function library(){
 const others=state.branches.filter(b=>b!==branch&&catalogueSong(b)).reverse()
 const songs=[branch,...others]
 const filter=songs.length>6?'<div class="songFilter">'+icon('search')+
  '<input id="songQuery" type="search" placeholder="'+translate('曲名・雰囲気で検索','Search by song or mood')+'" aria-label="'+translate('曲名・雰囲気で検索','Search by song or mood')+'" autocomplete="off" aria-controls="tunes">'+
  '<output id="songCount" for="songQuery">'+songCount(songs.length)+'</output></div>':''
 return '<div class="songShelf">'+filter+'<div id="tunes">'+songs.map(tuneRow).join('')+
  '<p id="noTunes" hidden>'+translate('一致する曲がありません。','No matching songs.')+'</p></div></div>'
}
const searchText=value=>value.normalize('NFKC').toLowerCase().trim()
$('contents').addEventListener('input',e=>{
 if(e.target.id!=='songQuery')return
 const words=searchText(e.target.value).split(/\s+/)
 let count=0
 for(const row of $('tunes').querySelectorAll('[data-song]')){
  const b=state.branches[Number(row.dataset.song)]
  const text=searchText(songLabel(b,true)+' '+songLabel(b,false))
  row.hidden=!words.every(word=>text.includes(word))
  if(!row.hidden)count++
 }
 $('songCount').textContent=songCount(count)
 $('noTunes').hidden=count!==0
 $('tunes').scrollTop=0
})
const creditsTitle=()=>translate('クレジットとライセンス','Credits &amp; licenses')
function creditsPanel(fromHelp){
 const project='https://github.com/nha6ki/MotifBloom'
 const author=link('https://nha6ki.github.io/','Haruki Niwa')
 const catalogue=link('https://nha6ki.github.io/notable-musical-patterns/','Notable Musical Patterns')
 const cc=link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')
 const mit=link('./LICENSE.txt',translate('MITライセンス','MIT License'))
 const section=(title,body)=>'<section><h3>'+title+'</h3><p>'+body+'</p></section>'
 return '<div class="creditsPanel">'+
  '<p class="byline">'+translate('企画・開発','Created by')+' '+author+' · '+link(project,'GitHub')+'</p>'+
  section(translate('ソースコード','Source code'),
   '© 2027 Haruki Niwa · '+mit+'<br>'+
   translate('MotifBloom独自のコードは、著作権表示と許諾文を残して、商用利用・改変・再配布ができます。',
    'You may use, modify and redistribute the original code, including commercially. Keep the copyright and permission notices.'))+
  section(translate('旋律カタログ','Melody catalogue'),
   catalogue+'<br>© 2026 Haruki Niwa · '+cc+'<br>'+
   translate('カタログ独自の解説とその構成が対象です。掲載項目を抜粋し、表示用の曲名を追加しました。',
    'This license covers the original descriptions and their arrangement. MotifBloom selects entries and adds display titles.'))+
  section(translate('楽曲と素材','Music and other assets'),
   translate('旋律を4小節に整え、伴奏を生成しています。楽曲、旋律データ、音源、画像はMITライセンスの対象外です。',
    'MotifBloom adapts each melody to four bars and generates accompaniment. The MIT license excludes music, melody data, audio and images.')+'<br>'+
   translate('曲別の出典と利用条件は、曲を選んだ後に「使い方」の「出典・編曲」で確認できます。',
    'After choosing a song, open Help → Source &amp; arrangement for its source and terms.')+' '+
   link(project+'#sources-and-credits',translate('出典一覧','Source list')))+
  (fromHelp?'<button type="button" id="backToHelp">'+icon('back')+translate('使い方に戻る','Back to Help')+'</button>':'')+
  '</div>'
}
function guide(){
 const about='<button type="button" id="guideCredits">'+creditsTitle()+'</button>'
 const step=(glyph,title,body)=>'<li><i>'+icon(glyph)+'</i><div><h3>'+title+'</h3><p>'+body+'</p></div></li>'
 const detail=(title,body)=>'<details><summary>'+title+'</summary><p>'+body+'</p></details>'
 if(english)return '<section class="guide"><ol>'+
  step('seed','Choose a seed','Listen to two of '+seedCount.toLocaleString('en-US')+' melodies and choose your favorite.')+
  step('sliders','Choose a mood','Preview four arrangements. Select More moods to hear four more.')+
  step('flower','Listen as it grows','Your song grows from seed to bloom in about 2½ minutes.')+
  '</ol>'+
  detail('Replay a favorite part','Drag along the waveform to skip ahead or go back. Select a stage to play from its beginning. Use '+icon('repeat')+' to repeat it.')+
  detail('Change the mood or revisit a song','Change mood offers 64 arrangements. The original stays in My songs. Select any song to play it from the beginning.'+(persistent?' Songs are saved in this browser.':''))+
  detail('Show the menu again','Tap the screen or move your pointer to bring the menu back.')+
  (firstSeed()?'':sourceInfo(branch.theme))+about+'</section>'
 return '<section class="guide"><ol>'+
  step('seed','種を選ぶ',seedCount.toLocaleString('ja-JP')+'種類から選ばれた2つの旋律を聴き比べ、好きな方を選びます。')+
  step('sliders','雰囲気を選ぶ','4つを聴き比べます。「ほかの雰囲気」で別の4つも試せます。')+
  step('flower','曲を聴く','種から開花まで、約2分半の曲に育ちます。')+
  '</ol>'+
  detail('好きなところを聴き返す','波形をなぞると再生位置が変わります。段階名を押すと、その段階の最初から再生します。リピートボタン '+icon('repeat')+' で同じ段階を繰り返せます。')+
  detail('雰囲気を変える・過去の曲を開く','「雰囲気を変える」で64種類から選べます。元の曲も「育てた曲」に残ります。曲を押すと最初から再生します。'+(persistent?'曲はこのブラウザーに保存されます。':''))+
  detail('上のメニューが消えたら','画面をタップするか、マウスを動かすと戻ります。')+
  (firstSeed()?'':sourceInfo(branch.theme))+about+'</section>'
}
$('contents').addEventListener('toggle',e=>{
 if(e.target.open)e.target.scrollIntoView({block:'nearest'})
},true)
function show(type){
 const fromHelp=modal==='help'
 modal=type
 $('message').textContent=persistent?'':translate('このタブを閉じると新しい記録は消えます。','New songs will be lost when you close this tab.')
 if(type==='grow'){
  $('modalTitle').innerHTML=icon('sliders')+translate('雰囲気を選ぶ','Choose a mood')
  $('contents').innerHTML=moodGrid()+sourceInfo(selectedSeed)
 }else if(type==='compare'){
  $('modalTitle').innerHTML=icon('sliders')+escape(songTitle(sugarCane.theme))
  $('contents').innerHTML=comparisonGrid()
 }else if(type==='remood'){
  $('modalTitle').innerHTML=icon('sliders')+translate('雰囲気を変える','Change mood')
  $('contents').innerHTML=moodGrid()
 }else if(type==='library'){
  $('modalTitle').innerHTML=icon('playlist')+translate('育てた曲','My songs')
  $('contents').innerHTML=library()
 }else if(type==='help'){
  $('modalTitle').innerHTML=icon('book')+translate('使い方','Help')
  $('contents').innerHTML=guide()
 }else if(type==='credits'){
  $('message').textContent=''
  $('modalTitle').innerHTML=icon('flower')+creditsTitle()
  $('contents').innerHTML=creditsPanel(fromHelp)
 }
 $('contents').scrollTop=0
 miniUI()
}
function openModal(type){
 if(firstSeed()&&(type==='remood'||type==='library'))type='grow'
 clearTimeout(toastId);$('toast').hidden=true
 resume=active;stop()
 if(type==='grow'){
  beginSeeds()
  $('dialog').showModal()
 }else{
  show(type);$('dialog').showModal()
  if(type==='remood'){
   const grid=$('moodGrid')
   const group=grid.querySelector('[aria-current=true]')?.closest('.moodGroup')
   // Reveal the group name as well as the current tile on narrow screens.
   if(group&&group.getBoundingClientRect().bottom>grid.getBoundingClientRect().bottom){
    group.scrollIntoView({block:'start'})
   }
  }
 }
}
for(const id of ['help','grow','remood','library','credits'])$(id).onclick=()=>openModal(id)
$('close').onclick=()=>$('dialog').close()
$('dialog').onclick=e=>{if(e.target===$('dialog')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('dialog').close()}}
$('dialog').onclose=()=>{
 if(modal==='compare'||modal==='credits'){
  const url=new URL(location.href)
  if(url.searchParams.has(modal)){
   url.searchParams.delete(modal)
   history.replaceState(history.state,'',url)
  }
 }
 endMini();moodSession=null;modal=''
 if(selected){
  const {b,st,pos,changing}=selected;selected=null
  held=false;state.active=b.id;branch=b;index=st;offset=pos
  if(!changing)loop=false
  save()
  if(changing){
   const label=moodName(moods[moodId(b)])
   toast(translate(label+'に変更しました','Mood changed to '+label))
   if(!resume){paint();return}
  }
  start(st,pos);return
 }
 if(resume)start()
}
function switchTo(b,st,pos=0){
 selected={b,st,pos};resume=false;$('dialog').close()
}
$('contents').onchange=e=>{
 if(e.target.id==='groupSelect'){
  if(!e.target.value){$('moodGrid').scrollTop=0;return}
  const group=$('group'+e.target.value).parentElement
  group.scrollIntoView({block:'start'})
  group.querySelector('button').focus({preventScroll:true})
  e.target.value=''
 }
}
$('contents').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.id==='guideCredits'){show('credits');$('close').focus({preventScroll:true});return}
 if(b.id==='backToHelp'){show('help');$('guideCredits').focus();return}
 if(b.dataset.song!==undefined){
  const song=state.branches[Number(b.dataset.song)]
  if(catalogueSong(song))switchTo(song,0)
  return
 }
 if(b.dataset.mood!==undefined){previewMood(+b.dataset.mood);return}
 if(b.id==='previousMoods'||b.id==='nextMoods'){changeMoods(b.id==='nextMoods'?1:-1);return}
 if(b.id==='playTrio'){
  if(mini?.chain)endMini()
  else{
   const [first,...rest]=sugarCane.moods
   previewMood(first,rest)
  }
  return
 }
 if(b.id==='commitMood'){growFromMood();return}
 if(b.dataset.seed!==undefined){
  endMini()
  selectedSeed=pair[+b.dataset.seed]
  show('grow')
  $('contents').querySelector('[data-mood]').focus({preventScroll:true})
  return
 }
 if(b.id==='backSeeds'){seedScreen(false);return}
 if(b.id==='differentSeeds'){nextPair();$('contents').querySelector('[data-clip]').focus({preventScroll:true});return}
 if(b.id==='playSeeds'){
  if(mini?.v)endMini()
  else playSeed(0,true)
  return
 }
 if(b.dataset.clip!==undefined){
  const i=+b.dataset.clip
  if(mini?.v&&mini.id==='seed'+i)endMini()
  else playSeed(i)
 }
}
function endMini(){
 $('message').textContent='';mt++;cut(mini?.v);mini=null;miniUI()
}
async function playMini(){
 const token=++mt
 cut(mini.v);mini.v=null
 miniUI()
 // Avoid moving the buttons for brief cached previews.
 const pending=setTimeout(()=>{if(token===mt)$('message').textContent=translate('音を準備しています…','Preparing audio…')},400)
 try{
  const [,song]=await Promise.all([unlock(),track(mini.st,mini.recipe)])
  if(token!==mt)return
  buffer(song)
  mini.v=voice(song,audio.currentTime+.018,0,mini.duration)
  $('message').textContent=''
  if(mini.mood!==undefined)moodSession.chosen=mini.mood
  // Render the next clip while this one plays. Only the active preview can start it.
  if(mini.remaining?.length){
   const nextDraft=moodSession.candidates[mini.remaining[0]]
   track(2,recipe(nextDraft,2)).catch(()=>{})
  }
  miniUI()
 }catch{
  if(token===mt){
   endMini()
   $('message').textContent=translate('試聴を開始できませんでした。','Could not play the preview.')
  }
 }finally{clearTimeout(pending)}
}
function miniUI(){
 if(moodSession&&$('commitMood'))moodUI()
 if(modal==='seeds')seedUI()
}
document.addEventListener('keydown',e=>{
 if(e.code==='Space'&&!modal&&!['BUTTON','INPUT'].includes(e.target.tagName)){e.preventDefault();$(firstSeed()?'grow':'play').click()}
})
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mini)endMini();save()}else{tick();showTopControls()}})
const staticText=[...document.querySelectorAll('[data-en]')].map(el=>[el,el.textContent])
const staticLabels=[...document.querySelectorAll('[data-label]')].map(el=>[el,el.getAttribute('aria-label')])
const meta=document.querySelector('meta[name="description"]'),description=meta.content
function localize(){
 document.documentElement.lang=translate('ja','en')
 meta.content=translate(description,'Compare two four-bar melodies and grow your favorite into a song.')
 for(const [el,ja] of staticText)el.textContent=translate(ja,el.dataset.en)
 for(const [el,ja] of staticLabels){
  const label=translate(ja,el.dataset.label)
  el.setAttribute('aria-label',label)
  if(el.hasAttribute('title'))el.title=label
 }
 const button=$('language')
 button.lang=translate('en','ja')
 button.querySelector('span').textContent=translate('EN','日本語')
 button.title=translate('Switch to English','日本語に切り替える')
 button.setAttribute('aria-label',button.title)
 muteLabel()
 paint()
}
$('language').onclick=()=>{
 setLanguage(english?'ja':'en',true)
 $('toast').hidden=true
 localize()
 showTopControls()
}
volume(state.volume);localize()
garden($('garden'),view)
setInterval(tick,65)
if(new URLSearchParams(location.search).get('compare')==='sugar-cane')openModal('compare')
else if(new URLSearchParams(location.search).get('credits')==='1')openModal('credits')
