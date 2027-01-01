// One token per eighth note: no attack (0), or one of 26 MIDI pitches.
export const tones=Array.from({length:26},(_,i)=>61+i)
export const parse=str=>str.split(' ').map(s=>s.split(/[:/]/).map(Number))
export function features(k,h,t,ref,seq){
 const hot=(n,m)=>Array.from({length:m},(_,i)=>Number(n===i))
 const last=seq.at(-1),prev=seq.at(-2)
 const prior=last?.[1]??74
 const note=ref.findLast(n=>n[0]<=t/2+.16)||ref[0]
 const near=ref.find(n=>n[0]>t/2+.16)||note
 const pitch=note[1],step=near[1]-pitch
 const has=ref.some(n=>Math.round(n[0]*2)===t)
 const gap=Math.min(8,t-(last?.[0]??-5))
 return [
  ...hot(k,4),...hot(t%8,8),+(t>=8),+(t===0),+(t>=14),
  ...hot(gap-1,8),+(!!last),...hot(prior%12,12),(prior-74)/8,
  (prior-(prev?.[1]??prior))/8,+has,(pitch-74)/8,step/7,
  ...hot(pitch%12,12),...Array.from({length:12},(_,j)=>+h.some(p=>p%12===j)),
  ...tones.map(p=>Math.exp(-.17*(prior-p)**2)),
  ...tones.map(p=>Math.exp(-.2*(pitch-p)**2))
 ]
}
