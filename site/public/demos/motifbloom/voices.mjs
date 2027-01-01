// Small synthesized sample bank in the render worker. Each root is built once,
// on demand. No change to the legacy PCM offsets or archived performances.
const cache=new Map()
const tau=2*Math.PI
const {sin,exp,tanh}=Math
const modes={
 felt:(x,t,n)=>(1-exp(-155*t))*(.86*sin(x)+.28*sin(2.002*x)*exp(-1.1*t)+.12*sin(3.01*x)*exp(-3*t)+.06*n*exp(-95*t))*exp(-1.7*t),
 tine:(x,t,n)=>(1-exp(-540*t))*(.83*sin(x)+.35*sin(5.41*x)*exp(-7*t)+.15*sin(3.14*x)*exp(-12*t)+.09*n*exp(-120*t))*exp(-3.7*t),
 viola:(x,t,n)=>(1-exp(-12*t))*(.72*sin(x)+.32*sin(2*x)+.21*sin(3*x)+.13*sin(4*x)+.06*sin(5*x)+.04*n)*exp(-.52*t),
 chime:(x,t)=>(1-exp(-265*t))*(.59*sin(x)+.24*sin(2.007*x)+.18*sin(4.18*x)*exp(-2.5*t))*(.85+.15*sin(14*t))*exp(-1.25*t),
 steel:(x,t)=> (1-exp(-480*t))*exp(-3*t)*(sin(x)+.51*sin(2.016*x)*exp(-2*t)+.31*sin(3.065*x)*exp(-5*t)+.13*sin(4.51*x)*exp(-8*t)),
 pizz:(x,t,n)=> (1-exp(-412*t))*exp(-5.6*t)*(sin(x)+.65*sin(2.002*x)+.21*sin(3.001*x)+.1*n*exp(-45*t)),
 muted:(x,t)=> (1-exp(-40*t))*exp(-.94*t)*(.57*sin(x)+.54*sin(2*x)+.33*sin(3*x)+.23*sin(4*x)+.09*sin(6*x)),
 zither:(x,t,n)=> (1-exp(-580*t))*exp(-2.75*t)*(sin(x+.35*exp(-41*t))+.49*sin(2.008*x)+.32*sin(4.024*x)*exp(-5*t)+.18*sin(7.035*x)*exp(-10*t)+.12*n*exp(-37*t)),
 choir:(x,t)=> (1-exp(-6*t))*exp(-.25*t)*(.58*sin(x)+.39*sin(.994*x)+.26*sin(2.005*x)+.18*sin(3*x)+.13*sin(5*x))*(.93+.07*sin(24*t)),
 subtone:(x,t)=> (1-exp(-110*t))*exp(-1.2*t)*(.85*sin(x+1.9*sin(x)*exp(-4.2*t))+.23*sin(2.013*x)),

 flute:(x,t,n)=> (1-exp(-24*t))*exp(-.44*t)*(.93*sin(x)+.2*sin(2*x)+.061*sin(3*x)+.033*n),
 accordion:(x,t)=> (1-exp(-37*t))*exp(-.49*t)*(.67*sin(x)+.46*sin(1.006*x)+.34*sin(2*x)+.19*sin(3.012*x)+.11*sin(4*x)+.06*sin(5*x)),
 lute:(x,t,n)=> (1-exp(-740*t))*exp(-3.1*t)*(sin(x)+.66*sin(2.002*x)*exp(-1.6*t)+.41*sin(3.01*x)*exp(-2.4*t)+.27*sin(5.03*x)*exp(-6*t)+n*.23*exp(-46*t)),
 swell:(x,t)=> (1-exp(-3.7*t))*exp(-.4*t)*(.61*sin(x+.33*sin(4*t))+.54*sin(1.004*x)+.25*sin(2.001*x+.7*sin(6*t))),
 sonar:(x,t)=> (1-exp(-99*t))*exp(-2.24*t)*(sin(x+.24*exp(-18*t))+.19*sin(2*x)),
 horn:(x,t)=> (1-exp(-30*t))*exp(-.67*t)*tanh(1.35*sin(x)+.44*sin(2*x)+.36*sin(3*x)+.22*sin(4*x)+.13*sin(5*x)),
 reed:(x,t)=> (1-exp(-28*t))*(.82+.16*sin(29*t))*exp(-.36*t)*(sin(x)+.38*sin(2*x)+.19*sin(3*x)+.18*sin(4*x)+.11*sin(5*x)),
 celesta:(x,t)=> (1-exp(-502*t))*exp(-3.6*t)*(sin(x)+.32*sin(2.007*x)+.18*sin(5.36*x)*exp(-8*t)+.13*sin(8.45*x)*exp(-15*t)),
 clarinet:(x,t,n)=> (1-exp(-19*t))*(.84*sin(x)+.32*sin(3*x)+.12*sin(5*x)+.023*n)*exp(-.34*t),
 vibes:(x,t)=> (1-exp(-310*t))*(sin(x)+.28*sin(4.01*x)*exp(-6*t)+.15*sin(10.1*x)*exp(-13*t))*(.8+.2*sin(31*t))*exp(-1.6*t),
 marimba:(x,t)=> (1-exp(-610*t))*(sin(x)*exp(-5*t)+.48*sin(3.99*x)*exp(-19*t)+.22*sin(9.7*x)*exp(-42*t)),
 harp:(x,t,n)=> (1-exp(-540*t))*(sin(x)+.52*sin(2.001*x)*exp(-2*t)+.32*sin(3.003*x)*exp(-4*t)+.18*sin(5.01*x)*exp(-8*t)+.11*n*exp(-60*t))*exp(-1.8*t),
 organ:(x,t)=> (1-exp(-150*t))*(sin(x)+.45*sin(2*x)+.34*sin(3*x)+.15*sin(4*x)+.17*sin(6*x)*exp(-18*t))*(.8+.09*sin(t*38)),
 glass:(x,t)=> (1-exp(-16*t))*(sin(x)+.45*sin(x*1.003)+.18*sin(2.74*x)+.09*sin(4.12*x))*exp(-.83*t),
 synth:(x,t)=> (1-exp(-450*t))*tanh(1.2*(sin(x)+.54*sin(1.007*x)+.42*sin(2.002*x)+(.32*sin(3*x)+.2*sin(4.01*x)+.15*sin(6*x))*exp(-6*t)))*exp(-1.1*t),
 sub:(x,t)=> (1-exp(-90*t))*tanh(1.55*sin(x)+.46*sin(2*x)+.3*sin(3*x)*exp(-5*t))*exp(-.54*t)
}
const release={felt:12,tine:16,viola:9,chime:6,steel:13,pizz:28,muted:18,zither:14,choir:6,subtone:15,flute:13,accordion:23,lute:19,swell:5,sonar:7,horn:13,reed:14,celesta:9,clarinet:14,vibes:6,marimba:17,harp:8,organ:34,glass:4,synth:24,sub:32}
export function instrument(kind,pitch,rate){
 const drum=kind==='kit'
 if(drum?![39,40,41,43,44,45,47,49].includes(pitch):!modes[kind])return null
 const root=drum?pitch:Math.round(pitch/3)*3,key=kind+root
 if(cache.has(key))return cache.get(key)
 const hz=440*2**((root-69)/12)
 const data=new Float32Array(Math.ceil((drum?.61:3.85)*rate))
 let seed=1257+root,prior=0,smooth=0
 for(let i=0;i<data.length;i++){
  const t=i/rate
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const noise=seed/2147483648-1,high=noise-prior
  prior=noise
  smooth+=.52*(noise-smooth)
  let y
  if(!drum){
   const vib=kind==='viola'?.16*sin(t*30)*(1-exp(-6*t)):kind==='clarinet'?.15*sin(t*31)*(1-exp(-4*t)):kind==='flute'||kind==='horn'||kind==='reed'?.34*sin(32*t)*(1-exp(-5*t)):0
   y=modes[kind](tau*hz*t+vib,t,noise)*.69
  }else if(root===49){
   // Hollow woodblock.
   y=(sin(tau*720*t)+.47*sin(tau*1085*t)+noise*.29)*.69*exp(-41*t)
  }else if(root===45||root===47){
   // Frame drum and lower festival drum with a short downward bend.
   const x=tau*(root===45?118:81)*(t+.0037*(1-exp(-t*49)))
   y=(.76*sin(x)+.33*sin(x*1.57)+.18*sin(x*2.16)+.38*noise*exp(-t*86))*exp(-t*(root===45?11:6.8))
  }else if(root===39){
   // Three diffuse bursts followed by a short room tail.
   y=(noise-smooth)*(.78*exp(-120*(t%.012))*(t<.036)+.52*exp(-16*t))
  }else if(root===40)y=(.8*smooth+.16*high)*(1-exp(-70*t))*exp(-8*t)
  else if(root===44)y=high*(1-exp(-230*t))*exp(-33*t)*.62
  else{
   const x=tau*(root===41?164:224)*(t+.0018*(1-exp(-t*80)))
   y=(sin(x)+.36*sin(1.49*x)*exp(-19*t)+noise*.41*exp(-100*t))*exp(-12*t)*.71
  }
  data[i]=y*Math.min(1,i/14,(data.length-1-i)/650)
 }
 const entry={data,root,decay:release[kind]||0}
 cache.set(key,entry)
 return entry
}
