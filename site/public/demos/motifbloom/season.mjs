// Seconds in the six-stage arrangement. Older songs scale within each
// stage. The legacy interlude (6) holds the end of the young leaves.
const start=[0,10,20,30,60,70,30],span=[10,10,10,30,10,80,0]
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>(1-Math.cos(Math.PI*clamp(x)))/2
const growth=[
 [0,0],[7.5,.035],[10,.13],[12.5,.74],[20,1.12],[25,1.84],[30,2.15],
 [37.5,2.88],[47.5,3.23],[60,3.5],[62.5,3.88],[70,4],
 // The piano enters on a closed bud. Open the outer ring in two beats,
 // then turn the center toward the listener over the next three phrases.
 [71.25,4.68],[72.5,4.73],[75,4.76],[80,4.8],[90,4.84],[100,4.88],[110,5]
]
// Accents across the eight bloom phrases. The last value leaves only a breeze.
const arc=[.46,.93,.98,1.02,1.18,1.08,.86,.96,.28]
function height(t){
 for(let j=1;j<growth.length;j++){
  const [end,b]=growth[j]
  if(t<=end){
   const [from,a]=growth[j-1]
   return a+(b-a)*ease((t-from)/(end-from))
  }
 }
 return 5
}
export function season(stage,seconds,duration,held=false,still=false){
 const f=clamp(seconds/duration)
 const t=start[stage]+span[stage]*f
 const bloom=stage===5
 const time=still&&stage===5&&f===1?150:still?start[stage]+span[stage]/2:held&&!bloom?start[stage]+span[stage]:t
 const p=height(still||held?start[stage]+span[stage]:t)
 const u=8*f,i=Math.min(7,Math.floor(u))
 let strength=bloom?arc[i]+(arc[i+1]-arc[i])*ease(u-i):1-.54*ease((t-65)/5)
 const fade=held&&bloom?ease(seconds/4):1
 if(held&&bloom)strength=.28+(strength-.28)*fade
 const crest=bloom&&!still?ease((u-3)/1.05)*(1-ease((u-4.55)/1.65)):0
 // Use the same clock as the petals, including when the player seeks.
 const opening=!still&&!held&&(stage===4||bloom)&&t>=68.75&&t<75?t-70:null
 const reveal=bloom&&!still&&!held?ease((t-70)/1.25)*(1-ease((t-71.25)/3.75)):0
 const pulse=still?0:Math.sin(Math.PI*seconds/.625)**2*(1-ease((t-140)/8))
 return {p,time,fade:still?1:fade,strength,crest,reveal,opening,pulse}
}
// Keep scene IDs stable even if the mood picker is reordered.
export function climate(id,mood){
 const storm=[32,34,36].includes(id)
 const mist=[1,6,8,38].includes(id)
 const dusk=[0,12,19,41,52,57,62].includes(id)
 const sheltered=[24,44,53,54,58,63].includes(id)
 const wind=storm?1.26:sheltered?.48:mist?.72:.88+.18*(mood?.energy||0)
 const overcast=storm?.85:mist?.58:dusk?.34:.05
 const tone=mood?.tone||'#c6dff5'
 const hue=parseFloat(tone.split('(')[1])||0
 const tint=hue<55||hue>320?'sepia(.28) saturate(1.13)': 'hue-rotate('+Math.round((hue-215)*.32)+'deg)'
 const filter=id<16?'':tint+' saturate('+(1-.47*overcast)+') brightness('+(dusk?.79:1-.32*overcast)+')'
 return {id,tone,overcast,wind,filter}
}
