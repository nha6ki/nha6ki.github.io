// One breeze sampled at the center of the lake view. Each part follows
// the same bend, with a little inertia at the tip and in each blade.
export function plantWind(){
 const angle=new Float64Array(8),speed=new Float64Array(8)
 let time=0
 function follow(i,target,w,dt){
  speed[i]+=dt*(w*w*(target-angle[i])-1.48*w*speed[i])
  angle[i]+=dt*speed[i]
 }
 return {
  get bend(){return angle[0]},
  get head(){return angle[1]},
  leaves:angle.subarray(2),
  advance(dt,still,strength=1){
   if(still){angle.fill(0);speed.fill(0);return}
   // Keep integration stable on slow devices. Playback seeks do not
   // advance this clock or skip a gust.
   const steps=Math.ceil(dt*100)
   for(let i=0;i<steps;i++){
    const step=dt/steps
    time+=step
    const phase=time-836*.00162
    const gust=.78+.39*Math.sin(.73*phase+.9)+.14*Math.sin(1.76*phase)
    const flow=.72*Math.sin(phase*1.55)+.29*Math.sin(phase*2.67)+.13*Math.sin(phase*4.2)
    const force=.074*flow*gust*strength
    follow(0,force,5.4,step)
    follow(1,1.45*angle[0],4.5,step)
    for(let j=0;j<6;j++){
     follow(j+2,1.28*angle[0]+(.26+.04*(j%2))*force,6+.52*j,step)
    }
   }
  }
 }
}
