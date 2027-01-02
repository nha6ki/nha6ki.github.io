import {notable} from './notable.mjs'
export const parse=str=>str.split(' ').map(s=>s.split(/[:/]/).map(Number))
// Only catalogue entries can be used as song seeds.
const catalogue=new Map(notable.map(s=>[s.id,s]))
export const seedCount=catalogue.size
export const seedInfo=id=>catalogue.get(id)
export const seedName=id=>seedInfo(id)?.title??''
export function seedCells(id){
 const entry=seedInfo(id)
 if(!entry)throw new RangeError('Unknown catalogue seed')
 return entry.cells
}
export function seedPiano(theme){
 const letters=seedCells(theme)
 // Preserve the timing and touch of the original seed preview on every pass.
 const notes=[]
 let seed=19423
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 letters.forEach(([,phrase],i)=>{
  const tune=parse(phrase)
  tune.forEach(([b,p,l],j)=>{
   const space=(tune[j+1]?.[0]??8)-b
   const dur=l??Math.min(space*.93,2)
   const vel=(.95+.12*rand())*(b%1===0?1:.82)*1.16
   const beat=8*i+b+(b%1?rand()*.021:0)
   notes.push(['lead',beat*.625,p,dur*.625,.218*vel,.04])
  })
 })
 return {letters,notes}
}
