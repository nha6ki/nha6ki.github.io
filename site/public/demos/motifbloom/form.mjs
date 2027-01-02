// One entry per button. One pass is four bars at 96 BPM.
// Indices 0–5 are persisted. Bud is the backing-only pass.
export const passSeconds=10
export const stages=[
 {name:'種',     passes:['solo']},
 {name:'発芽',   passes:['theme']},
 {name:'若葉',   passes:['groove']},
 {name:'成長',   passes:['groove','groove','groove']},
 {name:'つぼみ', passes:['texture']},
 {name:'開花',   passes:['return','ripple','relay','lift','peak','echo','refrain','end']}
]
export const stageOrder=stages.map((_,i)=>i)
export const duration=stage=>stages[stage].passes.length*passSeconds
export const starts=stageOrder.map(i=>stageOrder.slice(0,i).reduce((t,j)=>t+duration(j),0))
export const totalSeconds=starts.at(-1)+duration(stageOrder.at(-1))

// Dynamics for the shared four-bar loop. Each reply gain is for one pair
// of notes (bar two, bar four). Keep the rhythm section at its preview level.
const growth=[
 {bed:.60,reply:[0,0]},
 {bed:.86,reply:[0,.58]},
 {bed:1,reply:[.78,.78]}
]
const bud={bed:1,reply:[1.16,1.16]}
const refrain={bed:1,reply:[1,1]}
const plain={bed:1,reply:[0,0]}
export function layers(stage,cycle,pass){
 if(stage===3)return growth[cycle]
 if(stage===4)return bud
 return pass==='refrain'?refrain:plain
}
