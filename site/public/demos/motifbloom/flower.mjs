import {plantWind} from './wind.mjs'
import {scenes} from './scenes.mjs'
// Each leaf unfolds around a curved midrib. Petals rotate from a shared calyx.
export function garden(canvas,view){
 const c=canvas.getContext('2d'),slow=matchMedia('(prefers-reduced-motion: reduce)')
 let h,w,scale,room,crest=0,reveal=0,clock=0,phase=0,prior=0
 const tau=Math.PI*2,clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>(1-Math.cos(Math.PI*clamp(n)))/2
 const wind=plantWind()
 let mood=-1
 const blooms=[['#efe3ff','#cca9fc','#9765d5'],['#ddfcff','#90d5ff','#4374be'],['#fffdce','#ffde63','#f29c30'],['#ffe8c1','#ff9364','#d34b4a'],
  ['#fff6e0','#ffbe9e','#e27780'],['#e1fff5','#69e4d2','#198f9d'],
  ['#ffffff','#e8efff','#92aad9'],['#ffebfc','#ff85d3','#9354df'],...scenes.map(s=>s.bloom)]
 let seed=712
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 const pollen=Array.from({length:115},(_,i)=>[Math.sqrt(i)*1.75,2.4*i,r()])
 const linear=(x,y,u,v,...cs)=>{const g=c.createLinearGradient(x,y,u,v);cs.forEach((s,i)=>g.addColorStop(i/(cs.length-1),s));return g}
 function dot(x,y,d,fill){c.beginPath();c.arc(x,y,d,0,tau);c.fillStyle=fill;c.fill()}
 function glow(x,y,d,col,alpha){
  c.save();c.globalAlpha*=alpha
  const g=c.createRadialGradient(x,y,0,x,y,d)
  const translucent=a=>col.startsWith('hsl(')?col.slice(0,-1)+' / '+a/255+')':col+a.toString(16).padStart(2,'0')
  g.addColorStop(0,col);g.addColorStop(.28,translucent(132));g.addColorStop(1,translucent(0))
  dot(x,y,d,g);c.restore()
 }
 function path(d,fill,stroke,width=1){
  const p=typeof d==='string'?new Path2D(d):d
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 }
 function leaf(x,y,dir,angle,size,fold,accent,j){
  if(size<.015)return
  c.save();c.translate(x,y);c.scale(dir*size,size);c.rotate(angle)
  c.scale(1,.16+.84*fold)
  const b='M0 0 C19 -45 61 -37 97 -50 C78 -29 77 13 0 0Z'
  path(b,linear(40,-46,52,9,'#e8fac2','#90db8e','#2a986e','#0d4b52'),'#b1edb8',1)
  if(accent){
   c.save();c.globalAlpha*=accent
   const palette=j<2?['#b7ec9e','#69c396','#248975','#07434d']:
    j<4?['#f3ffc1','#a7e967','#36aa69','#0c5351']:['#fffabc','#e6f679','#89cc52','#267950']
   path(b,linear(42,-45,52,9,...palette),'#124f45',2.6)
   path(b,null,'#ebffc7',1.3)
   c.restore()
  }
  path('M0 0 Q61 -17 97 -50 C70 -19 65 9 0 0','#14786380')
  c.save();c.clip(new Path2D(b))
  for(let n=1;n<9;n++){
   const t=n/10,u=122*t-25*t*t,v=-34*t-16*t*t
   path('M'+u+' '+v+'q7 -12 9 -24 M'+u+' '+v+'q16 2 29 0',null,'#ddffbe65',.84)
  }
  c.restore()
  path('M0 0 Q61 -17 97 -50',null,'#f4ffb9',1.5)
  path('M4 -5 Q22 -38 69 -41',null,'#fbffc0b0',1.7)
  if(accent){
   c.globalAlpha*=accent
   path('M3 -1Q21 -27 46 -34 Q24 -24 3 -1','#ffffc050')
   path('M3 0 Q54 9 76 -23',null,'#87efcead',1)
  }
  c.restore()
 }
 // Both halves share the same seam and pivot at the base of the seed.
 const seam='M0 0 C-48 -39 14 -59 24 -105'
 const husks=[
  seam+' C-4 -85 -56 -82 -53 -38 C-51 -13 -24 3 0 0Z',
  seam+' C60 -47 42 -5 0 0Z'
 ]
 const ribs=Array.from({length:12},(_,i)=>{
  const t=(i-5.5)/5.5
  return 'M0 0 C'+(-48+48*t)+' -39 '+(14+42*t)+' -59 24 -105'
 })
 const flecks=Array.from({length:130},()=>[r()*100-54,-r()*102,.34+r()*.94])
 function kernel(p){
  const open=ease(p/.82),fade=ease((p-.93)/.62)
  if(fade>=1)return
  c.save()
  c.globalAlpha*=1-fade
  const warmth=.5+.5*Math.sin(clock*1.65)
  c.save()
  c.scale(1,.18)
  glow(-4,18,83,'#322019',.94)
  c.restore()
  for(let j=0;j<2;j++){
   const dir=j*2-1
   c.save()
   c.translate(dir*2.4*open,1+(j?4:-1)*open)
   c.rotate(open*(dir*1.01-.12))
   const size=.92-.56*open
   c.scale(size,size)
   const shell=husks[j]
   const base=j?linear(7,-78,30,-10,'#fff6b5','#ffc45a','#c45a21','#733221'):
    linear(-45,-74,-14,-5,'#ffffd6','#ffda79','#e08b2a','#8d401c')
   path(shell,base,'#7e461d',2.8)
   c.save();c.clip(new Path2D(shell))
   glow(-24,-57,42,'#fff9a6',.72)
   for(const rib of ribs)path(rib,null,'#9c431f4d',2.6)
   c.translate(-1,0)
   for(const rib of ribs)path(rib,null,'#fff5b399',1)
   for(const [x,y,s] of flecks)dot(x,y,s,s>.88?'#fff9c6b5':'#92441e88')
   glow(-3,-48,36,'#fff8ac',.48+warmth*.16)
   c.restore()
   path(shell,null,'#ffed9a',1.45)
   path(seam,null,'#ffb733',6)
   path(seam,null,'#fffaca',2.8+warmth)
   c.restore()
  }
  c.scale(.92,.92)
  c.globalAlpha*=1-open
  path('M-44 -44Q-43 -65 -12 -77Q-36 -64 -44 -44','#fffde5')
  c.restore()
 }
 // Rounded cotyledons become the two lower leaves as the main shoot rises.
 function seedLeaf(x,y,dir,angle,size,fold,age){
  if(size<.015)return
  c.save();c.translate(x,y);c.scale(dir*size,size);c.rotate(angle)
  c.scale(1,.16+.84*fold)
  const mix=(a,b)=>a+(b-a)*age
  const tip=mix(93,97)
  const blade='M0 0 C'+[mix(18,19),mix(-52,-45),mix(80,61),mix(-76,-37),tip,-50]+
   ' C'+[mix(110,78),mix(-16,-29),mix(58,77),mix(7,13),0,0]+'Z'
  const mid='M0 0 Q61 -17 '+tip+' -50'
  path(blade,linear(38,-55,55,6,'#fffec1','#b2ea69','#4bbd71','#136352'),'#184f45',2.6)
  c.save();c.clip(new Path2D(blade))
  path(mid+' L104 8H0Z',linear(40,-37,52,10,'#41bb7255','#137651ba','#004c48cc'))
  for(let n=1;n<8;n++){
   const t=n/9,u=122*t+(tip-122)*t*t,v=-34*t-16*t*t
   path('M'+u+' '+v+'q4 -10 17 -25 M'+u+' '+v+'q15 3 27 1',null,'#eeffb990',.95)
  }
  c.restore()
  path(blade,null,'#dbffb8',1.25)
  path(mid,null,'#f6ffc9',1.9)
  c.restore()
 }
 // At the growing tip each new blade starts folded along its central vein.
 // The third loop closes these small leaves around the future flower.
 function shoot(x,y,p){
  const rise=ease((p-1)/.85),gather=ease((p-3.18)/.32)
  const show=rise*(1-ease((p-3.67)/.25))
  if(!show)return
  c.save();c.translate(x,y);c.rotate(wind.head)
  c.scale(show,show)
  const height=36+gather*13
  for(const side of [-1,1]){
   c.save()
   const length=side===1?height:height*.82
   c.scale(side,1)
   c.rotate((1-gather)*.25+.045+side*.08)
   const spear='M0 3 Q-10 -9 6 '+(-length)+' C14 '+(-length*.52)+' 16 -10 0 3Z'
   path(spear,linear(-3,-length,7,2,'#fffcc3','#d2ed67','#63b649','#15725b'),'#e4ffae',1)
   path('M0 2 Q4 -12 6 '+(-length),null,'#fffeca',1.25)
   c.restore()
  }
  c.restore()
 }
 function foliage(p,rise,x,juvenile,controlX){
  const first=ease(p-1),stretch=ease(p-2),crown=ease((p-3)/.5),bud=ease((p-3.5)/.5)
  const accent=first*(1-.55*bud),stageOpen=clamp(p-4)
  // Each entry describes one leaf's attachment, angle and length. Keep
  // the cotyledons low while the next two pairs unfold above them.
  for(let j=0;j<6;j++){
   const side=j%2?1:-1
   const settledAngle=.27-.12*j+ease(stageOpen)*.36*(j>=4?1:0)
   const settledSize=1.16-.098*j
   const settledT=.21+(.112-.016*ease(stageOpen))*j
   let t,angle,size,fold
   if(j<2){
    const spread=ease((p-.32-j*.056)/.6)
    const opening=(j?-.19:.17)-.74*(1-spread)
    t=1-first*(j?.46:.57)-stretch*(j?.19:.16)-.04*crown
    angle=opening*(1-first)+first*((j?.27:.43)+.08*stretch)
    size=(j?.92:.85)*spread+first*.13+stretch*.21
    fold=spread
   }else if(j<4){
    fold=ease((p-1.13-(j-2)*.13)/.76)
    t=1-(j===2?.23:.15)*first-.21*stretch-.1*crown
    angle=(j===2?-.24:-.08)-.62*(1-fold)+.27*stretch+.13*crown
    size=fold*((j===2?.86:.72)+.21*stretch)
   }else{
    fold=ease((p-(j===4?2.38:2.92))/.49)
    t=1-(j===4?.22:.1)*fold-.09*crown
    angle=(j===4?-.38:-.48)-.38*(1-fold)+.13*crown
    size=fold*((j===4?.76:.69)+.05*crown)
   }
   if(size<.015)continue
   t+=(settledT-t)*bud
   angle+=(settledAngle-angle)*bud+side*t*wind.leaves[j]
   size+=(settledSize-size)*bud
   // Use the stem's cubic curve, including its vertical easing.
   const center=3*(1-t)**2*t*(-rise*.15)+3*(1-t)*t*t*controlX+x*t**3
   const y=(7-6*juvenile)*(1-t)**3-rise*(.96*t*(1-t)**2+1.77*t*t*(1-t)+t**3)
   const args=[center,y,side,angle,size,fold]
   const age=j<2?first*.35+stretch*.65:1
   // Blend the rounded and pointed outlines before the first growth loop.
   const mature=ease((age-.59)/.41)
   if(mature===1)leaf(...args,accent,j)
   else{
    c.save()
    if(mature){c.globalAlpha=mature;leaf(...args,accent,j)}
    c.globalAlpha=1-mature
    seedLeaf(...args,age)
    c.restore()
   }
  }
  shoot(x,-rise,p)
 }
 // Project the curved petals around an upright bud. As the head tilts toward
 // the viewer, the near petals lower past the stamens to reveal the center.
 const rings=[[10,118,84,.18],[9,91,91,.51],[7,64,88,.09]]
 const petals=rings.flatMap(([n,length,height,offset],layer)=>
  Array.from({length:n},(_,i)=>{
   const a=offset+tau*i/n+.035*Math.sin(i*4)
   return {layer,i,s:Math.sin(a),k:Math.cos(a),length:length*(1+.043*Math.sin(a*5+layer)),
    height:height+4*Math.cos(a*3),width:[38,31,25][layer]}
  }))
 function petal(d,u,tilt,side,palette){
  const {s,k,length,height,width,layer,i}=d
  const fold=1-u
  const reach=crest*(.052-.014*layer)+reveal*.027*(1-layer/2)
  // Keep the furled tips inside the two overlapping folds of the bud.
  const radius=length*u*(1+reach),up=height*fold*side*(.78+.22*ease(u/.24))
  const curl=(reveal*side+crest*.55)*(3+2*Math.sin(i*2+layer))
  // Lift the shoulders of each petal away from the axis while it is furled.
  const arc=(34-7*layer)*fold
  const breadth=width*(.5+.5*u)*(1+reach*.82)
  function point(t,w=0){
   const bow=4*t*(1-t)
   const r=radius*t+arc*(bow+.24*t)+3*u
   const z=up*t+side*u*(11*bow+6*t)+curl*t*t*t
   const tangent=breadth*w+Math.sin(i*3+layer)*5*bow
   return [s*r+k*tangent,tilt*(s*tangent-k*r)-z]
  }
  const origin=point(0),tip=point(1)
  const outline=new Path2D('M'+origin+' C'+point(.25,-.3)+' '+point(.55,-1.14)+' '+point(.84,-.84)+
   ' Q'+point(1.04,-.6)+' '+point(.988,-.06)+' Q'+point(1.06,.38)+' '+point(.92,.71)+
   ' C'+point(.66,1.21)+' '+point(.22,.4)+' '+origin+'Z')
  const [light,mid,deep]=palette
  const fill=linear(...origin,...tip,deep,mid,mid,light,'#fffbdc')
  path(outline,fill,'#19334452',1.75)
  if(crest>0){
   c.save();c.globalAlpha*=.38*crest
   path(outline,linear(...origin,...tip,'#ef843a','#ffb34b90','#ffdd8411','#ffdca000'))
   c.restore()
  }
  c.save();c.clip(outline)
  // Curled edge, fine veins and the shadow cast by the adjacent blade.
  const lo=point(.65,-.78),hi=point(.65,.84)
  path(outline,linear(...lo,...hi,'#fffbe495','#ffffff00','#39244910','#22133849'))
  path('M'+origin+' Q'+point(.55,.25)+' '+point(.95,.59)+' L'+point(.85,1.5)+'Z','#3815351a')
  for(let j=-3;j<=3;j++){
   const w=j*.204
   path('M'+point(.09)+' Q'+point(.49,w*.9)+' '+point(.95-.12*Math.abs(w),w),null,j%2?'#ffffed70':'#70346038',.76)
  }
  path('M'+point(.08)+' Q'+point(.65,-.96)+' '+point(.93,-.67)+' Q'+point(.66,-.73)+' '+point(.08),'#fffeca75')
  c.restore()
  path(outline,null,'#fff7cdcd',.94)
  path('M'+point(.84,-.84)+' Q'+point(1.04,-.6)+' '+point(.988,-.06),null,'#fffff2',1.55)
 }
 function calyx(open){
  c.save()
  c.globalAlpha*=1-ease(open/.58)
  for(const j of [-2,2,-1,1,0]){
   c.save()
   c.rotate(j*(.32+open*.98)-.08)
   const len=(j===0?51:Math.abs(j)===1?68:57)*(1-open*.65)
   const end=j===0?9:j*3.5
   const blade='M0 6 C-14 -4 -14 -21 '+end+' '+(-len)+' C9 -24 19 -11 0 6Z'
   path(blade,linear(-9,-len,2,6,'#ecff9f','#92d468','#258760','#0b5451'),'#a8e59b',1.15)
   path('M0 5 Q-3 -17 '+end+' '+(-len)+' Q2 -17 0 5','#edffab')
   path('M0 4 Q6 -8 6 -20',null,'#ebffad73',1.45)
   c.restore()
  }
  c.restore()
 }
 function heart(open){
  const show=ease((open-.37)/.39)
  if(!show)return
  c.save();c.scale(show,show*(.56+.44*open))
  dot(0,0,25,linear(0,-25,3,25,'#ffe989','#c96829','#8f3a21'))
  for(let j=0;j<26;j++){
   const a=j*tau/26,d=28+3*Math.sin(j*7)
   const x=Math.cos(a),y=Math.sin(a)
   path('M'+[17*x,17*y]+' Q'+[21*x-y*2,21*y+x*2]+' '+[d*x,d*y],null,'#fff2a7',1.4)
   dot(d*x,d*y,1.8,j%3?'#ffce4a':'#ffffbd')
  }
  for(const [d,a,z]of pollen){
   const x=1.12*d*Math.cos(a),y=1.12*d*Math.sin(a)
   dot(x,y,2.1,z>.78?'#fff59b':z>.34?'#ffba27':'#dc691c')
   dot(x-.4,y-.7,.95,'#fff8aaae')
  }
  c.restore()
 }
 // One gesture on the piano return. Stable trajectories make a paused
 // or scrubbed frame reproducible, independent of the drawing frame rate.
 const grains=Array.from({length:106},(_,i)=>({
  angle:i*2.39996+r()*.18,delay:r()*.54,reach:105+r()*182,
  size:.75+r()**2*2.35,lifetime:1.6+r()*2.79,spin:r()-.5
 }))
 const glint=new Path2D('M0 -1 Q.06 -.1 .68 0 Q.06 .1 0 1 Q-.06 .1 -.68 0 Q-.06 -.1 0 -1Z')
 function openingEffect(t,x,y,factor){
  c.save()
  // Briefly cool the edges of the landscape during the last two beats of the bud.
  const focus=ease((t+1.25)/1.25)*(1-ease(t/2.5))
  if(focus>0){
   const shade=c.createRadialGradient(x,y-38,24,x,y-38,365)
   shade.addColorStop(0,'#11214718');shade.addColorStop(1,'#07163389')
   c.globalAlpha=focus;c.fillStyle=shade
   c.fillRect(-w*.5/factor,-h*.706/factor,w/factor,h/factor)
  }
  if(t<=0){c.restore();return}
  const [light,mid]=blooms[mood]??['#ffe4be','#ffa286']
  c.translate(x,y-48*(1-ease(t/1.25)))
  const spread=1-Math.exp(-2.1*t)
  const burst=ease(t/.44)*(1-ease((t-.64)/1.8))
  c.globalAlpha=1
  if(burst>0){
   glow(0,0,88+218*spread,mid,.86*burst)
   glow(0,0,60+154*spread,'#ffdc83',burst)
   glow(0,0,30+122*spread,'#fffaca',burst)
   // Narrow slivers of sunlight appear between the petals and disperse.
   for(let i=0;i<24;i++){
    const {angle,reach,spin}=grains[i]
    const len=(reach+36)*spread
    c.save();c.rotate(angle+spin*.34*spread)
    c.globalAlpha=burst*(.18+Math.abs(spin)*.41)
    c.fillStyle=linear(0,0,len,0,'#ffeb9500','#fff9c2','#fff9c200')
    const width=2+4*Math.abs(spin)
    c.beginPath();c.moveTo(15,0)
    c.quadraticCurveTo(len*.72,spin*16-width,len,spin*22)
    c.quadraticCurveTo(len*.72,spin*16+width,15,0);c.fill()
    c.restore()
   }
  }
  for(let i=0;i<grains.length;i++){
   const {angle,reach,delay,lifetime,size,spin}=grains[i]
   const age=t-delay,u=age/lifetime
   if(u<=0||u>=1)continue
   // Initial impulse, drag, then a gentle wind and gravity on each mote.
   const radial=24+reach*(1-Math.exp(-age*2.28))
   const a=angle+spin*.36*age
   const px=radial*Math.cos(a)+age*age*4+spin*10*Math.sin(age*3)
   const py=radial*Math.sin(a)*.79-34*age+12*age*age
   const alpha=ease(age/.18)*(1-ease((u-.38)/.62))
   const twinkle=.5+.5*Math.sin(age*4+i*35)
   c.globalAlpha=alpha*(.62+.38*twinkle)
   const hue=i%3===0?light:i%3===1?'#ffcc63':'#fff5b5'
   if(i%8===0){
    c.save();c.translate(px,py);c.rotate(spin*.6)
    const z=4+8*twinkle
    glow(0,0,2.3*z,'#ffcd5c',.86)
    c.scale(z,z);path(glint,'#fffde2');c.restore()
   }else{
    if(size>1.65)glow(px,py,size*4.8,'#ffcd5c',.6)
    dot(px,py,size,hue)
   }
  }
  c.restore()
 }
 function flower(x,y,stage,beat){
  const size=ease((stage-3.5)/.39)
  if(!size)return
  const open=clamp(stage-4)
  const palette=blooms[mood]??['#ffe4be','#ffa286','#bd4859']
  const tilt=.1+.9*ease(open/.97),side=Math.sqrt(1-tilt*tilt)
  const swell=size*(1+.004*beat+.048*crest)
  c.save();c.translate(x,y);c.rotate(wind.head-.05*(1-open))
  c.scale(swell,swell)
  const near=[]
  for(const d of petals){
   const delay=d.layer*.135+.025*(1+Math.sin(d.i*2.4+d.layer))
   const u=clamp((open-delay)/(1-delay))
   // A near petal crosses behind the disk when its projected edge turns.
   if(d.k<0&&-d.k*d.height*(1-u)*side>tilt*d.length*u)near.push([d,u])
   else petal(d,u,tilt,side,palette)
  }
  heart(open)
  for(let j=near.length-1;j>=0;j--)petal(near[j][0],near[j][1],tilt,side,palette)
  if(open<.32){
   // Two overlapping folds enclose the inner petals until the sepals part.
   const [light,mid,deep]=palette
   c.save();c.globalAlpha*=1-ease(open/.32)
   for(const dir of [-1,1]){
    c.save();c.scale(dir,1);c.rotate(.8*open)
    const face='M0 2 C-37 -5 -41 -59 11 -85 C43 -68 46 -19 0 2Z'
    path(face,linear(-16,-86,23,-11,light,mid,deep),'#fff7ce',1.55)
    path(face,linear(-24,-55,28,-38,'#fffbee88','#fffde800','#4720443d'))
    path('M0 2 C-34 -10 -39 -58 11 -85 C-31 -56 -32 -15 0 2','#fff6bd9e')
    for(let j=0;j<4;j++){
     path('M0 2 Q'+(j*14-30)+' -47 11 -84',null,'#ffffee69',.86)
    }
    c.restore()
   }
   c.restore()
  }
  if(open<.58)calyx(open)
  c.restore()
 }
 function paint(ms){
  const dt=Math.min(.08,(ms-prior)/1000);prior=ms
  if(!h)return
  const {scene,weather,playing}=view(slow.matches)
  mood=weather.id
  wind.advance(dt,slow.matches,weather.wind*scene.strength)
  if(!slow.matches)clock+=dt*(playing?1:.62)
  const {p,pulse}=scene
  crest=scene.crest;reveal=scene.reveal
  c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,w,h)
  c.save();c.translate(w*.5,h*.706)
  const initial=Math.min(h/790,w/490,1.4)
  // Keep the first leaves below the height of the next shoot on short screens.
  const grown=Math.min(initial,room/418)
  const early=Math.min(initial,grown*1.38)
  const factor=grown+(early-grown)*(1-ease(p))
  c.scale(factor,factor)
  const juvenile=1-ease((p-1)/.96)
  const length=90*ease((p-.18)/.82)+58*ease(p-1)+36*ease(p-2)+
   32*ease((p-3)/.5)+16*ease((p-3.5)/.5)+38*Math.max(0,p-4)
  // The base and first control point stay anchored. Bend the upper
  // stem and derive all six leaf positions from this very same curve.
  const rise=length*Math.cos(wind.bend),drift=length*Math.sin(wind.bend)
  const rest=9*Math.sin(1.36*p),x=rest+drift
  const controlX=rise*.12+rest+.48*drift
  if(rise>0){
   if(scene.opening!==null)openingEffect(scene.opening,x,-rise,factor)
   const stem='M0 '+(7-6*juvenile)+' C'+(-rise*.15)+' '+(-rise*.32)+' '+controlX+' '+(-rise*.59)+' '+x+' '+(-rise)
   if(p<4)c.lineCap='round'
   path(stem,null,'#276651',9+juvenile)
   path(stem,null,linear(0,0,0,-rise,'#a7c576','#89cd66','#ddf7a3'),5+2*juvenile)
   if(p<4){
    c.save();c.translate(-1.6,0);path(stem,null,'#f8ffba',1.5*(1-ease((p-3.5)/.5)));c.restore()
   }
   foliage(p,rise,x,juvenile,controlX)
   if(juvenile&&p>.7){
    const z=ease((p-.7)/.32)*juvenile
    c.save();c.translate(x,-rise);c.rotate(wind.head);c.scale(z,z)
    path('M0 3 Q-15 -9 -5 -26 Q7 -15 0 3',linear(0,-24,0,0,'#fbffbb','#6bb83e'),'#eeffb0',1.1)
    path('M0 1Q-5 -10 -5 -21',null,'#f9ffbc',1)
    c.restore()
   }
   flower(x,-rise,p,pulse)
  }
  if(p<1.55)kernel(p)
  c.restore()
 }
 function frame(ms){if(ms-phase>=(slow.matches?240:32)){phase=ms;paint(ms)}requestAnimationFrame(frame)}
 const observer=new ResizeObserver(()=>{
  w=canvas.clientWidth;h=canvas.clientHeight;room=Math.max(120,h*.706-document.querySelector('.hero').getBoundingClientRect().bottom+canvas.getBoundingClientRect().top-24);scale=Math.min(devicePixelRatio,2)
  canvas.width=w*scale;canvas.height=h*scale;paint(performance.now())
 })
 observer.observe(canvas);observer.observe(document.querySelector('.hero'))
 frame(0)
}
