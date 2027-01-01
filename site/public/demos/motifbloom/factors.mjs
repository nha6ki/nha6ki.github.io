// A.07 listens to one forced contrast at a time. Decisions are per song
// and axis. Other axes never enter the denominator of this estimate.
export const factors={
 contour:['旋律','なだらか','跳躍が多い','同じ音を並べ替え、旋律の上下の動きだけを変えます。'],
 chord:['和声','三和音中心','7度・9度を加える','低音と旋律を残し、伴奏の和音を構成する音だけを変えます。'],
 color:['音色','エレピ','ギター','伴奏の和音を弾く楽器だけを変えます。'],
 swing:['リズム','まっすぐ','弾む','テンポを保ち、拍の裏側にある音のタイミングだけを変えます。'],
 space:['楽曲構成','静寂が先','展開が先','同じ「静寂」と「展開」を入れ替えます。主題の直後に耳を傾けてください。']
}
export const axes=Object.keys(factors)
export function estimateFactors(events,at=Date.now()){
 const out={}
 for(const axis of axes){
  const seq=events.filter(e=>e.axis===axis)
  const mean=short=>{
   let sum=0,weight=0,n=0
   for(const e of seq){
    const days=Math.max(0,(at-e.at)/86400000)
    if(short&&(days>=7||n===8))break
    const w=2**(-n/(short?2:40)-days/(short?2:90))
    sum+=e.sign*w;weight+=w;n++
   }
   return n?sum/(weight+(short?.9:2)):null
  }
  const recent=mean(true),long=mean(false)
  const value=recent==null?(long??0):.66*recent+.34*long
  out[axis]={n:seq.length,recent,long,value:+Math.max(-.85,Math.min(.85,value)).toFixed(4)}
 }
 return out
}
export function controls(profile){
 return Object.fromEntries(axes.map(k=>[k,Math.abs(profile[k].value)<.06?0:profile[k].value]))
}
export function sides(b,s,axis){
 const common={style:b.style,seed:b.seed,ref:b.base,origin:b.origin,control:b.control,
  roundId:b.roundId||0,taste:s.learning.now.mixed}
 const adaptive={...common,v:7,factors:controls(s.learning.profile)}
 if(!axis)return [{...common,v:6},adaptive]
 return [-1,1].map(sign=>({...adaptive,factors:{...adaptive.factors,[axis]:sign}}))
}
export function decision(side,first){
 return side===2?0:side===first?1:-1
}
