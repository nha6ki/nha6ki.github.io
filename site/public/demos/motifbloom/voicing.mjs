// A.09. Operate on the backing only. All times here are seconds.
// Preserve the bass pitch class and beat. Check both sides of an octave
// displacement, including the pickup back to the start of the loop.
function connectBass(low,base,ending){
 low.sort((a,b)=>a[1]-b[1])
 for(let i=0;i<low.length;i++){
  const note=low[i],prev=low[i-1],next=low[i+1]??(ending?null:low[0])
  if(next){
   const gap=next[1]+(i===low.length-1?10:0)-note[1]
   if(gap>.09)note[3]=Math.min(note[3],gap-.028)
  }
  // Keep the low downbeat and intentional single-octave accents.
  if(!prev||note[1]===base)continue
  const cost=p=>{
   let sum=0
   for(const other of [prev,next])if(other){
    const d=Math.abs(other[2]-p)
    sum+=Math.max(0,d-12)*3+Math.max(0,d-7)*.11
    if(d===0)sum+=.55
   }
   return sum
  }
  const orig=note[2]
  let best=cost(orig)
  if(best<1)continue
  for(const p of [orig-12,orig+12]){
   if(p<28||p>51)continue
   const value=cost(p)+1
   if(value<best){note[2]=p;best=value}
  }
 }
}
// Retain passing dissonances. For a prolonged rub try the nearest other
// chord member, without doubling another sustained voice at that pitch.
function tension(p,t,d,line){
 let sum=0
 for(const n of line){
  if(n[1]>=t+d)break
  const overlap=Math.min(n[1]+n[3],t+d)-Math.max(t,n[1])
  if(overlap<=0)continue
  const gap=Math.abs(n[2]-p)
  if(gap===1||gap===11||gap===13)sum+=overlap*(gap===1?1.5:1)
  else if(!gap)sum+=.24*overlap
 }
 return sum
}
// A substitution must not introduce a rub with a different melody event.
// Consider the neighbours on either side of the four-bar boundary too.
function addsClash(p,q,t,d,line){
 for(const n of line){
  const gap=Math.abs(q-n[2])
  if(gap!==1&&gap!==11&&gap!==13)continue
  const old=Math.abs(p-n[2])
  if(old===1||old===11||old===13)continue
  const at=n[1],end=at+n[3]
  if((at<t+d&&end>t)||end>10+t||at+10<t+d)return true
 }
 return false
}
export function voiceLoop(notes,start,base,line,harmony,ending,answers=null,fixed=null){
 const low=[]
 for(let j=start;j<notes.length;j++){
  const n=notes[j],[v,time,p,d]=n,t=time-base
  // Fixed events still participate in doubling checks, but never move.
  if(fixed?.has(n)||v==='kit'||ending&&t>=5)continue
  if(v==='bass'||v==='sub'){low.push(n);continue}
  if(ending||d<.18)continue
  let best=tension(p,t,d,line)
  if(best<.22)continue
  const chord=harmony[Math.floor(t/2.5)]
  for(const pitch of chord){
   const delta=((pitch-p+126)%12)-6
   const q=p+delta
   if(delta===0||Math.abs(delta)>5||q<42||q>88)continue
   const penalty=tension(q,t,d,line)+.052*Math.abs(delta)
   if(penalty>=best||addsClash(p,q,t,d,line))continue
   let doubles=false
   for(let i=start;i<notes.length;i++){
    const other=notes[i]
    if(i!==j&&other[2]===q&&other[0]!=='kit'&&other[1]<time+d-.065&&other[1]+other[3]>time+.065){
     // New replies follow the backing. They must never retune it.
     if(answers?.includes(other)&&!answers.includes(n))continue
     doubles=true;break
    }
   }
   if(!doubles){best=penalty;n[2]=q}
  }
  if(best>.34&&n[2]===p)n[4]*=.84
 }
 connectBass(low,base,ending)
}
