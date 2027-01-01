import {arrangements} from './arrangements.mjs'
// Additional four-bar arrangements. IDs 8–15 are persistent in saved songs.
// Each scene keeps its model input, chord policy, instruments and timing together.
export const scenes=[
 {
  title:'霧の森',icon:'pines',tone:'#a3e2bd',bloom:['#eefee4','#9be2bb','#398274'],
  mix:[.46,.29,.21,.04],energy:-.41,register:.21,
  palette:[0,4,6,9],roots:[1,5],offsets:[0,-2,2],low:46,lag:.04,offbeat:.72,
  texture:'glass',reply:'flute',
  play({chord,put,h,odd,low,lo,hit,stab,second,light}){
   chord('pad',.02,3.82,.04,.085)
   put('flute',.16,h[odd?2:3],1.64,.13,-.29)
   if(!light)put('flute',stab,h[odd?3:2],.94,.089,.27)
   low(0,lo,1.32,.118);low(second,lo+7,1,.084)
   hit(36,0,.136)
   for(const i of [0,2,3,5])hit(49,i*2/3,i%3?.081:.137,i<3?-.38:.38)
  }
 },
 {
  title:'風車',icon:'windmill',tone:'#ffe398',bloom:['#fff6e1','#efc972','#c98140'],
  mix:[.08,.06,.72,.14],energy:.24,register:.09,
  palette:[0,2,5,7],roots:[0,3,4],offsets:[0,2,-2],low:47,lag:.064,offbeat:.86,
  texture:'clarinet',reply:'accordion',
  play({chord,put,h,lo,low,hit,odd,lag,light}){
   // Three equal pulses across the unchanged four-beat piano bar.
   put('nylon',.012,h[0],1.14,.161,-.33)
   for(const i of [1,2]){
    const t=4*i/3+(i===1?lag:0)
    chord('accordion',t,odd?.57:.76,i===1?.071:.053,.013,h.slice(1))
    hit(40,t,.128,.21)
    if(!light)put('nylon',t,h[1],.55,.08,-.31)
   }
   low(0,lo,1.24,.17);low(8/3,lo+7,.66,.096)
   hit(36,0,.218);hit(44,10/3,.085,-.28)
  }
 },
 {
  title:'砂丘',icon:'dunes',tone:'#eac498',bloom:['#ffeed5','#e7af72','#a66140'],
  mix:[.22,.1,.12,.56],energy:.15,register:-.38,
  palette:[0,4,7,9],roots:[1,2,5],offsets:[-2,0,2],low:43,lag:.036,offbeat:1.39,
  texture:'pad',reply:'lute',
  play({h,key,low,lo,hit,odd,light,thin,lag,second}){
   // Six uneven groups of sixteenths: 3+2+2, 3+2+4.
   const grid=[0,3,5,7,10,12]
   grid.forEach((tick,i)=>{
    if((thin||light)&&i%3===2)return
    const t=tick/4+(tick%2?lag:0),p=h[(odd?[0,2,1,3,1,2]:[0,1,2,1,3,1])[i]]
    key('lute',t,p,.75,i%3?.124:.182,i%2?.17:-.24)
    if(i===4&&!light)key('lute',t+.135,p,.36,.079,.21)
    hit(i%3?43:45,t,i%3?.108:.214,.16)
   })
   hit(36,0,.156);low(0,lo,1.27,.128);low(second,lo+7,.72,.099)
  }
 },
 {
  title:'夏祭り',icon:'lantern',tone:'#ff969a',bloom:['#ffe8bd','#ff7966','#c52b54'],
  mix:[.02,.09,.64,.25],energy:.81,register:.3,
  palette:[0,1,4,7],roots:[0,3,5],offsets:[2,0,-2],low:51,lag:.074,offbeat:1.64,
  texture:'nylon',reply:'flute',
  play({h,odd,low,lo,key,put,hit,push,light,second}){
   for(const i of odd?[0,1,4,6,7]:[0,2,3,5,6]){
    const t=push(i)
    hit(i%2?49:47,t,i%2?.135:.241,i%2?.26:-.11)
    key('lute',t,h[i%4],.38,i%2?.077:.114,-.22)
   }
   if(!light){
    put('flute',push(1),h[2]+12,.44,.075,.31)
    put('flute',push(3),h[3],.76,.093,.31)
    if(odd)for(const t of [3.25,3.75])hit(47,t,.143)
   }
   hit(36,0,.184);hit(39,odd?1:3,.182)
   low(0,lo,.75,.122);low(second,lo,.66,.105)
  }
 },
 {
  title:'深海',icon:'jelly',tone:'#79b6ff',bloom:['#d4fafa','#609ff3','#3543ae'],
  mix:[.23,.42,0,.35],energy:-.62,register:-.7,
  palette:[0,4,6,8],roots:[1,2,5],offsets:[-2,0,2],low:42,lag:.115,offbeat:.56,
  texture:'glass',reply:'sonar',sub:true,
  play({h,chord,put,low,lo,hit,odd,stab,push,light}){
   chord('swell',.025,3.75,.061,.08)
   const t=odd?stab:push(1)
   for(const i of light?[0]:[0,1,2]){
    if(t+i*.62<3.97)put('sonar',t+i*.62,h[2]+12,.93,.126*.46**i,i%2?.5:-.34)
   }
   low(0,lo,3.14,.121);hit(36,0,.22);hit(36,.375,.115)
   if(odd)hit(40,3,.087,.13)
  }
 },
 {
  title:'石畳',icon:'arch',tone:'#dbbadf',bloom:['#fff2ff','#d49ac8','#9265a1'],
  mix:[.04,.12,.31,.53],energy:.29,register:-.13,
  palette:[2,4,6,8],roots:[1,3,4],offsets:[2,-2,0],low:47,lag:.018,offbeat:2.06,
  texture:'vibes',reply:'horn',
  play({h,chord,put,low,lo,hit,odd,push,light,stab}){
   // Two-bar bossa comping against a repeated bass figure.
   for(const i of odd?[1,3,6]:[0,3,5,7]){
    chord('nylon',push(i),.45,.095,.017)
    hit(37,push(i),.112,-.27)
   }
   if(!light)put('horn',odd?push(1):stab,h[odd?3:2],1.03,.096,.35)
   for(const t of [0,2]){
    const bass=t?lo+7:lo
    low(t,bass,1.13,.145);low(t+1.5,bass,.32,.087)
    hit(36,t,.214);hit(44,t+.75,.083,.21);hit(44,t+1.5,.101,.21)
   }
  }
 },
 {
  title:'焚き火',icon:'fire',tone:'#ffae75',bloom:['#fff6b5','#ff9942','#cd4939'],
  mix:[.18,0,.38,.44],energy:-.19,register:-.19,
  palette:[0,2,4,8],roots:[0,3,4],offsets:[0,-2,2],low:46,lag:.094,offbeat:1.15,
  texture:'pad',reply:'reed',
  play({h,key,put,lo,low,hit,odd,light,push,second}){
   const fingers=[0,2,1,3,1,2,0,2]
   fingers.forEach((n,i)=>{
    if(light&&i%2)return
    key('nylon',push(i),h[n],1.24,i%2?.081:.13,i%2?.29:-.2)
   })
   put('reed',odd?push(1):.06,h[odd?2:1]+12,odd?1.45:2.62,.067,.26)
   low(0,lo,1.75,.134);low(second,lo+7,1.19,.121)
   hit(36,0,.194);hit(45,2,.178)
   for(const t of [1,3]){hit(49,t,.081);hit(40,t+.043,.153,-.12)}
  }
 },
 {
  title:'星雲',icon:'orbit',tone:'#bcabff',bloom:['#fcf4ff','#b494ff','#6540db'],
  mix:[.37,.4,.18,.05],energy:.4,register:.58,
  palette:[0,4,8,11],roots:[0,1,3],offsets:[0,2,-2],low:48,lag:.025,offbeat:1.72,
  texture:'swell',reply:'celesta',sub:true,
  play({h,key,put,lo,low,hit,odd,thin,light,lag,second}){
   const seq=[0,2,1,3,2,1,3,0]
   for(let i=0;i<16;i++){
    if((thin||light)&&i%2)continue
    const p=h[seq[(i+(odd?3:0))%8]]
    key('celesta',i/4+(i%2?lag:0),p,.44,i%4?.049:.102,.52*Math.sin(i*.86))
    if(i%4===2)hit(42,i/4,.052,-.3)
   }
   put('swell',.07,h[1],3.84,.092,.21)
   low(0,lo,1.13,.122);low(second,lo+12,.7,.085)
   hit(36,0,.244);hit(39,2,.127);hit(36,2.75,.163)
  }
 },
 ...arrangements
]
