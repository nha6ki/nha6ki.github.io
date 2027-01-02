// K-weighting at the worker's fixed rate of 24 kHz. Compare relative
// power before the limiter, without the gating of a programme meter.
export function weighted(channel,start=0,end=channel.length){
 let x1=0,x2=0,y1=0,y2=0,z1=0,z2=0,sum=0
 for(let i=start;i<end;i++){
  const x=channel[i]
  const y=1.487900221*x-2.246205468*x1+.904909123*x2+1.390234605*y1-.536838481*y2
  const z=y-2*y1+y2+1.980144126*z1-.980242818*z2
  x2=x1;x1=x;y2=y1;y1=y;z2=z1;z1=z
  sum+=z*z
 }
 return sum
}
