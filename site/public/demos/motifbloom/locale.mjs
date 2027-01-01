import {titles} from './titles-en.mjs'
import {seedName,seedInfo,themeKey} from './score.mjs'

// Keep the language separate from the arrangement data and saved songs.
const key='motifbloom.language'
export let english=false
export const t=(ja,en)=>english?en:ja
export function setLanguage(lang,persist=false){
 english=lang==='en'
 if(persist)try{localStorage.setItem(key,english?'en':'ja')}catch{}
}
try{setLanguage(localStorage.getItem(key) || new URLSearchParams(location.search).get('lang'))}catch{}

const stages=['Seed','Sprout','Leaves','Growth','Bud','Bloom','Interlude']
export const stageName=(id,ja)=>t(ja,stages[id])
const originals={ab:'Stardrops',mn:'Moonboat',eq:'Morning Light',cd:'Path of the Wind'}
export function songTitle(id,en=english){
 if(!en)return seedName(id)
 const entry=seedInfo(id)
 return entry?titles[id]??entry.original.replace('Traümerei','Träumerei'):originals[themeKey(id)]
}
const groups={時間:'Time of Day',自然:'Nature',水辺:'Water',天気:'Weather',街:'City',暮らし:'Daily Life',旅:'Travel',幻想:'Fantasy'}
export const groupName=name=>t(name,groups[name])
const translations={
 月夜:'Moonlight',雨:'Rain',木漏れ日:'Dappled Sun',夕暮れ:'Sunset',朝露:'Morning Dew',海辺:'Seaside',雪明かり:'Snowlight',ネオン:'Neon',
 霧の森:'Misty Forest',風車:'Windmill',砂丘:'Dunes',夏祭り:'Summer Fair',深海:'Deep Sea',石畳:'Cobblestones',焚き火:'Campfire',星雲:'Nebula',
 夜明け:'Dawn',真昼:'Noon',黄昏:'Twilight',真夜中:'Midnight',朝焼け:'Sunrise',白夜:'Midnight Sun',渓流:'Stream',滝:'Waterfall',
 湖:'Lake',波紋:'Ripples',草原:'Meadow',竹林:'Bamboo Grove',花畑:'Flower Field',紅葉:'Autumn Leaves',山頂:'Summit',密林:'Jungle',
 雷雨:'Thunderstorm',そよ風:'Breeze',吹雪:'Blizzard',虹:'Rainbow',台風:'Typhoon',陽炎:'Heat Haze',初霜:'First Frost',路地裏:'Back Alley',
 駅前:'Station Square',地下鉄:'Subway',港町:'Harbor Town',摩天楼:'Skyline',喫茶店:'Café',列車:'Train',帆船:'Sailboat',馬車:'Carriage',
 飛行船:'Airship',オアシス:'Oasis',灯台:'Lighthouse',遊園地:'Funfair',映画館:'Cinema',図書館:'Library',教会:'Church',休日:'Day Off',
 帰り道:'Way Home',宇宙:'Cosmos',夢:'Dream',万華鏡:'Kaleidoscope',水晶:'Crystal',オーロラ:'Aurora',流星群:'Meteor Shower',無重力:'Zero Gravity'
}
export function moodName(mood,fallback='',en=english){
 const title=mood?.title||fallback
 return en?(translations[title]||title||'Piano'):(title||'ピアノ')
}
export const songCount=n=>t(n+'曲',n+(n===1?' song':' songs'))
