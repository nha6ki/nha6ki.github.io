// A single painted shoreline, relit through the song. All coordinates refer
// to the original meadow artwork. The moonlit painting is the night layer.
const W=1672,H=941
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
function surface(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas
}
// Keep the source's fine brushwork, masking out the sky above the ridgeline.
// Prepare two terrain palettes once, without reading back pixels during play.
function terrain(img){
 const day=surface(W,H),warm=surface(W,H),g=day.getContext('2d')
 g.drawImage(img,0,0,W,H)
 // Replace the painted moon path with adjacent lake brushwork by day.
 const waterSample=g.getImageData(900,530,264,119).data
 const pixels=g.getImageData(0,0,W,H),a=pixels.data
 for(let y=0;y<153;y++)for(let x=0;x<264;x++){
  const weight=smooth(x/88)*smooth((263-x)/58)*smooth((152-y)/24)
  const src=4*(Math.floor(y*119/153)*264+x)
  const dst=4*((530+y)*W+1120+x)
  for(let n=0;n<3;n++)a[dst+n]+=(waterSample[src+n]-a[dst+n])*weight
 }
 const sunset=g.createImageData(W,H),b=sunset.data
 for(let y=189;y<H;y++)for(let x=0;x<W;x++){
  const i=4*(y*W+x),r=a[i],v=a[i+1],z=a[i+2]
  const edge=Math.abs(x-836)/836
  const margin=edge>.68
  let alpha=1
  if(y<515){
   const tree=margin&&y>269?clamp((.33*y-v-10)/20)*clamp((.22*y+75-z)/22):0
   const mountain=y>394?clamp((.29*y+12-v)/12)*clamp((116-r)/32):0
   alpha=Math.max(tree,mountain,smooth((y-494)/13))
  }
  a[i+3]=b[i+3]=255*alpha
  if(!alpha)continue
  const meadow=smooth((y-635)/44)*smooth((v-z+32)/50)
  const forest=smooth((108-v)/65)
  const water=y>=526&&y<760?clamp((z-v+7)/22)*(1-meadow):0
  const distance=clamp((v-45)/99)*(1-clamp((y-522)/6))
  const red=r,green=v,blue=z
  const land=1-water
  a[i]=red*1.13+11+distance*68+meadow*16
  a[i+1]=green*1.13+10+meadow*26+water*10
  a[i+2]=blue*.94+distance*19-forest*land*22+water*12
  b[i]=red*.91+26+distance*99+water*clamp((green-72)/75)*115
  b[i+1]=green*.77+4+distance*15
  b[i+2]=blue*.7+9+forest*10-water*7
 }
 a.fill(0,0,W*189*4)
 g.putImageData(pixels,0,0)
 warm.getContext('2d').putImageData(sunset,0,0)
 return {day,warm}
}
// Deterministic, wind-stretched cloud banks. The two layers drift at
// different rates and are tinted by the sky beneath them.
function cloudBank(){
 const canvas=surface(1024,288),g=canvas.getContext('2d')
 const image=g.createImageData(canvas.width,canvas.height)
 let seed=1391
 const field=Float32Array.from({length:65536},()=>((seed=seed*16807%2147483647)/2147483647))
 function noise(x,y){
  const ix=Math.floor(x),iy=Math.floor(y),fx=smooth(x-ix),fy=smooth(y-iy)
  const i=(iy*256+ix)&65535
  return (field[i]*(1-fx)+field[(i+1)&65535]*fx)*(1-fy)+
   (field[(i+256)&65535]*(1-fx)+field[(i+257)&65535]*fx)*fy
 }
 for(let j=0;j<288;j++)for(let i=0;i<1024;i++){
  const x=i/95,y=j/29+noise(i/117,j/54)*.7
  let n=0
  for(let k=1;k<=64;k*=2)n+=(noise(x*k,y*k)-.5)/k**.79
  const offset=4*(j*1024+i)
  const light=clamp(.6+n)
  image.data[offset]=211+44*light
  image.data[offset+1]=170+84*light
  image.data[offset+2]=182+68*light
  image.data[offset+3]=220*smooth((n-.055)/.39)*smooth(j/36)*smooth((288-j)/75)
 }
 g.putImageData(image,0,0)
 return canvas
}
// Sky stops, warm terrain mix, painted night opacity, solar track and height.
const keys=[
 [0,'081a48','254378','866bb7','f7adab',1,1,410,525],
 [12,'171f54','584d91','dd849e','ffd69a',.96,.4,420,497],
 [23,'26265c','945690','ff9e7c','ffe2a6',1,0,456,412],
 [37,'182e60','4d80ac','ffc399','fff2c5',.62,0,502,348],
 [54,'0e3f70','4298bd','9bdcd8','fff1cd',.18,0,538,294],
 [70,'113c70','409cc4','8cd8eb','fff7df',0,0,625,-65],
 [76,'194983','5badd0','b4e2ec','ffe7c5',.14,0,790,-65],
 [89,'223f79','699bc9','efcfbf','fff0ce',.25,0,1040,95],
 [100,'2a396f','818dc1','ffb899','fff1ba',.42,0,1130,287],
 [110,'362656','ae6288','ff925f','ffe6a3',.96,0,1175,355],
 [115,'382457','b75b7b','ff925f','ffdf99',1,0,1190,371],
 [122,'241e4c','905186','ff926a','ffd198',.94,0,1209,395],
 [135,'1f1f54','694881','dd7893','ffb178',1,.16,1242,470],
 [150,'081a48','254378','866bb7','f7adab',1,1,1260,530]
].map(([time,...values])=>[time,...values.flatMap(v=>typeof v==='string'?v.match(/../g).map(s=>parseInt(s,16)):v)])
function sample(t){
 const j=keys.findIndex(k=>k[0]>=t)
 if(j<=0)return keys[j===0?0:keys.length-1]
 const a=keys[j-1],b=keys[j],u=(t-a[0])/(b[0]-a[0])
 return a.map((v,i)=>v+(b[i]-v)*(i>=15?u:smooth(u)))
}
function reflection(c,x,y,phase,light){
 if(y<242||y>461)return
 const strength=light*smooth((y-242)/116)*smooth((461-y)/52)
 c.fillStyle='#ffedd1'
 for(let i=0;i<103;i++){
  const depth=(i/103)**1.6
  const shift=Math.sin(i*73.217+phase*.6)*(14+depth*59)
  const width=(10+30*depth)*(.61+.42*Math.sin(phase+i*42))
  c.globalAlpha=strength*(1-depth)*(.36+.24*Math.sin(i*8.96+phase))
  c.fillRect(x+shift-width/2,532+depth*126+Math.sin(phase*.88+i*3),width,.7+depth*1.8)
 }
 c.globalAlpha=1
}
function flock(c,t,aspect){
 for(const [start,end,side,alt] of [[24,53,1,341],[90,117,-1,324]]){
  if(t<start||t>end)continue
  const travel=(t-start)/(end-start)
  c.save()
  c.globalAlpha=.83*smooth(travel*6)*smooth((1-travel)*6)
  c.translate(side===1?travel*W:(1-travel)*W,alt-39*Math.sin(travel*Math.PI))
  c.scale(side*aspect,1)
  c.strokeStyle='#203550';c.lineCap='round';c.lineWidth=2
  for(const [j,[x,y,s]] of [[0,0,1],[-33,-16,.73],[-56,13,.84],[-88,1,.58],[-115,24,.6]].entries()){
   const lift=6*Math.sin(t*(5+j*.12)+j*2.4)
   c.save();c.translate(x,y+2*Math.cos(t*2+j));c.scale(s,s)
   c.beginPath();c.moveTo(-11,-lift);c.quadraticCurveTo(-4,-4-lift*.5,0,1)
   c.quadraticCurveTo(4,-5-lift*.5,12,-lift-2);c.stroke();c.restore()
  }
  c.restore()
 }
}
export function landscape(canvas){
 const c=canvas.getContext('2d')
 if(!c)return ()=>{}
 const img=new Image()
 let land,clouds,last=-1,lastId,aspect=1
 new ResizeObserver(([{contentRect:{width,height}}])=>{
  if(width&&height)aspect=height/width*W/H
  last=-1
 }).observe(canvas)
 function load(){
  if(land)return
  land=terrain(img)
  clouds=cloudBank()
 }
 img.onload=()=>{if('requestIdleCallback' in window)requestIdleCallback(load,{timeout:1500});else load()}
 img.src=new URL('./meadow.webp',import.meta.url).href
 return ({time,fade,crest,reveal},{tone,id,wind,overcast})=>{
  if(!land)return
  if(lastId===id&&(last===time||Math.abs(last-time)<.06&&time%10!==0))return
  last=time;lastId=id
  const k=sample(time)
  const [warm,night,x,y]=k.slice(13)
  canvas.style.opacity=String((1-night)*fade)
  if(night===1)return
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  const grad=c.createLinearGradient(0,0,0,506)
  for(const [i,stop] of [0,.48,.82,1].entries()){
   grad.addColorStop(stop,'rgb('+k.slice(1+i*3,4+i*3).map(Math.round).join(',')+')')
  }
  c.fillStyle=grad;c.fillRect(0,0,W,H)
  c.fillStyle=tone||'#c6dff5';c.globalAlpha=.11;c.fillRect(0,0,W,H)
  c.globalAlpha=1
  // The solar disk passes behind the mountains and out of frame at noon.
  c.globalAlpha=(1-overcast)*smooth((y-243-67*clamp(aspect-1))/91)
  c.fillStyle='#fff6ce'
  c.beginPath();c.ellipse(x,y,34*aspect,34,0,0,Math.PI*2);c.fill()
  c.globalAlpha=.41+.45*overcast-.13*reveal
  c.drawImage(clouds,-275+time*1.62*wind,-44,2080,568)
  c.globalAlpha=.28+.35*overcast-.11*reveal
  c.drawImage(clouds,-40-time*1.25*wind,222,2000,290)
  c.globalAlpha=1
  flock(c,time,aspect)
  c.drawImage(land.day,0,0)
  if(warm>0){c.globalAlpha=warm;c.drawImage(land.warm,0,0);c.globalAlpha=1}
  c.fillStyle='#213756';c.globalAlpha=.48*overcast;c.fillRect(0,0,W,H)
  reflection(c,x,y,time,(1-overcast)*(1+.4*crest))
  c.fillStyle='#def4ee'
  for(let i=0;i<64;i++){
   const row=539+(i*47)%108,px=356+(i*337)%935
   c.globalAlpha=.065+.055*Math.sin(time*1.2+i)
   c.fillRect(px+13*Math.sin(time*.33+i),row,18+i%21,1.3)
  }
  c.globalAlpha=1
 }
}
