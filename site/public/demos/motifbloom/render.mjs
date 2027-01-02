import {render,prepareSong} from './music.mjs'
let raw
onmessage=async({data})=>{
 const {id,st,motif}=data
 try{
  if(!raw)raw=fetch('./timbres.bin').then(x=>{if(!x.ok)throw Error();return x.arrayBuffer()}).then(b=>new Int16Array(b))
  const pcm=await raw
  if(pcm.length<2500000)throw Error()
  const {l,r,wave}=render(st,await prepareSong(st,motif),pcm)
  postMessage({id,l,r,wave},[l.buffer,r.buffer,wave.buffer])
 }catch{raw=null;postMessage({id,error:true})}
}
