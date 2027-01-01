import {notable} from './notable.mjs'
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
export const harmony={
 Z:[38,50,54,57,62],
 G:[31,50,54,57,59], F:[30,49,52,57,61], B:[35,50,54,57,61],
 E:[28,50,54,55,59], A:[33,49,55,59,64], D:[38,54,57,61,64],
 C:[37,52,57,59,64], S:[33,50,55,59,62], T:[35,51,57,60,66],
 M:[34,50,53,57,62], H:[30,50,57,61,64]
}
