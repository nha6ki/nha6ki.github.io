import {moods} from './generate.mjs'
import {planBacking} from './ensemble.mjs'
import {seedInfo,seedPiano} from './score.mjs'
import {duration} from './form.mjs'

// Keep the on-disk A.08 layout. Slot zero is reserved for pre-catalogue audio.
export const emptySong={id:0,index:0,offset:0,style:0,records:{}}
export const newState=()=>({active:0,volume:75,branches:[{...emptySong,records:{}}],saved:[]})
export const catalogueSong=b=>!!(b?.cycle&&seedInfo(b.theme))
export function resumeCatalogue(s){
 const current=s.branches[s.active]
 const song=catalogueSong(current)?current:s.branches.findLast(catalogueSong)
 if(song)s.active=song.id
 return song
}

// Keep form flags and quality IDs stable for imported songs.
const form={ensemble:1,compact:true,interlude:'bud',directBloom:'refrain',bloomArc:3}
export function moodCandidates(id,theme,seed,corpus){
 const piano=seedPiano(theme)
 return moods.map(({title,mix,energy,register},mood)=>{
  const style=mix.indexOf(Math.max(...mix))
  const control={style,mood,mix,energy,register,...form,quality:10,loop:1,polish:1}
  const song={id,theme,seed,style,text:title,control,
   cycle:true,v:8,index:0,offset:0,records:{}}
  song.backing=planBacking(song,piano,corpus)
  return song
 })
}

// Nothing about the other songs, the UI or the playhead enters the score.
export function recipe(b,stage){
 if(!stage)return {theme:b.theme}
 if(b.records?.[stage]?.motif)return b.records[stage].motif
 const {theme,seed,control,backing,style}=b
 const data={theme,seed,control,backing,style,cycle:true,v:8}
 // Old saved choices can affect the sound of that particular song only.
 if(b.base)data.ref=b.base
 if(b.taste)data.taste=b.taste
 if(b.factors)data.factors=b.factors
 if(b.roundId)data.roundId=b.roundId
 return data
}

// Migrate historic bookmarks once. Keep IDs and hidden entries in place.
const interlude=6
function directControls(control){
 const next={...control,...form}
 delete next.introLoops
 return next
}
export function migrateLoops(s){
 for(const b of s.branches){
  if(!catalogueSong(b)||b.control?.bloomArc===form.bloomArc)continue
  b.records??={}
  if(b.control?.directBloom==='refrain'){
   // Only the bloom changes. Keep every previously saved excerpt reproducible.
   for(const f of s.saved)if(f.branch===b.id&&f.stage===5&&!f.original)f.original=recipe(b,5)
   b.control=directControls(b.control)
   const rec=b.records[5]
   if(rec?.motif)rec.motif={...rec.motif,control:directControls(rec.motif.control)}
   if(b.index===5)b.offset=0
   continue
  }
  const previousEnding=b.control?.directBloom===true
  const legacyBreak=b.control?.interlude===true
  for(const f of s.saved){
   if(f.branch!==b.id||!f.stage||f.original)continue
   if(previousEnding&&f.stage!==5)continue
   if(b.control?.interlude&&(f.stage===1||f.stage===3||f.stage===4&&!legacyBreak))continue
   f.original=recipe(b,f.stage)
  }
  if(legacyBreak&&b.records[interlude]&&!b.records[4])b.records[4]={...b.records[interlude]}
  b.control=directControls(b.control)
  for(const [id,rec] of Object.entries(b.records)){
   if(+id===interlude||!rec?.motif?.cycle)continue
   rec.motif={...rec.motif,control:directControls(rec.motif.control)}
  }
  if(b.index===interlude){b.index=3;b.offset=0}
  else if(b.index===5||b.offset>=duration(b.index))b.offset=0
 }
}
