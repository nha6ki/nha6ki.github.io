// At 96 bpm one 4/4 bar takes 2.5 seconds. Keep the first attack intact,
// then ease the entry trim out over bars two and three. Never modify a cached buffer.
export const bar=2.5
export function entryGain(previous,following,n,rate,stage){
 const count=rate*bar
 let outgoing=0,incoming=0,peak=0
 for(let ch=0;ch<2;ch++){
  const a=previous[ch],b=following[ch]
  for(let j=0;j<count;j++){
   outgoing+=a[n-count+j]**2
   const tail=a[n+j]||0
   incoming+=(b[j]+tail)**2
   peak=Math.max(peak,Math.abs(b[j])+Math.abs(tail),Math.abs(b[count+j]),Math.abs(b[2*count+j]))
  }
 }
 if(Math.min(outgoing,incoming)<count*.000002)return 1
 // Let the backing-only bud recede and leave headroom for the piano's return.
 const jump=10*Math.log10(incoming/outgoing)
 const margin=stage===4&&jump<0||stage===5&&jump>0?1.5:.7
 const trim=-Math.sign(jump)*Math.min(1.8,Math.max(0,Math.abs(jump)-margin))
 return Math.min(Math.max(1,.92/peak),10**(trim/20))
}
export function shape(param,time,entry,finish,ending){
 param.setValueAtTime(0,time)
 param.linearRampToValueAtTime(entry,time+.009)
 if(entry!==1){
  param.setValueAtTime(entry,time+bar)
  for(let j=1;j<=16;j++){
   param.linearRampToValueAtTime(1+(entry-1)*(.5+.5*Math.cos(Math.PI*j/16)),time+bar*(1+j/8))
  }
 }
 // Let the last chord recede before the rendered reverb dies away.
 const fade=Math.min(ending?bar*2:.042,(finish-time)*.95)
 param.setValueAtTime(1,finish-fade)
 if(ending){
  param.linearRampToValueAtTime(.93,finish-fade*.5)
  param.linearRampToValueAtTime(.78,finish-fade*.2)
 }
 param.linearRampToValueAtTime(0,finish)
}
