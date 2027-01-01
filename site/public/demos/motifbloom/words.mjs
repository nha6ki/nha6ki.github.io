// Lexical controls, not an open-domain language model. Strong setting words
// anchor the arrangement. Softer modifiers mix the GRU's four mood inputs.
const lexicon=[
 [0,-.22,.15,'月夜|星空|満月|三日月|夜空|星月夜|夜明け前|真夜中|深夜|月明かり|宇宙|月光|星|月|夜|夢|眠|子守唄|おやすみ|moonlight|moon|starlight|stars|night|dream|sleep|lullaby'],
 [1,.23,.23,'雨上がり|雨音|小雨|雨|しずく|雫|水滴|水辺|水面|湖|川|波|海|水|雪|冬|霧|透明|青|涼し|冷たい|rainy|rain|ocean|water|waves|sea|snow|winter|mist|blue'],
 [2,.25,.28,'木漏れ日|こもれび|木洩れ日|朝日|朝|夜明け|日の出|太陽|日差し|陽射し|晴れ|晴|青空|春|夏|新緑|緑|花|風|草原|森|鳥|光|sunrise|morning|spring|summer|sunshine|sunlight|forest|breeze|wind|sun'],
 [3,-.13,-.32,'夕暮れ|夕焼け|夕陽|夕日|日暮れ|黄昏|たそがれ|夕方|秋|都会|街|帰り道|琥珀|思い出|記憶|ジャズ|ローファイ|sunset|evening|dusk|autumn|city|jazz|lo-fi|lofi'],
 [0,-.87,0,'静か|しずか|静寂|ゆったり|ゆっくり|ゆるやか|穏やか|おだやか|安らぎ|リラックス|癒し|落ち着|のんびり|控えめ|少なめ|まばら|スロー|遅い|遅く|slow|peaceful|quiet|calm|gentle|relax|sparse'],
 [3,-.32,-.55,'寂し|さびし|淋し|悲し|かなしい|切な|せつな|哀愁|懐かし|なつかし|ノスタルジ|孤独|暗い|暗く|憂鬱|深い|メランコリ|sad|wistful|melancholy|dark|nostalgic|lonely'],
 [2,.45,.68,'明る|あかる|楽し|たのし|嬉し|喜び|希望|幸せ|笑顔|ハッピー|可愛|かわいい|陽気|爽やか|さわやか|happy|bright|cheerful|joy|cute|hope'],
 [2,.96,.16,'速い|速く|速め|早い|疾走|激し|強く|情熱|力強|元気|賑やか|にぎやか|弾む|軽快|軽やか|跳ね|踊|ダンス|躍動|リズミカル|ビート|アップテンポ|多め|fast|upbeat|dance|lively|energetic'],
 [3,-.3,-.24,'暖か|温か|あたたか|ぬくもり|柔らか|やわらか|優し|やさし|ほっと|ほのぼの|恋|ロマンチック|warm|soft|tender|romantic'],
 [1,-.17,.58,'幻想|神秘|不思議|浮遊|キラキラ|きらめ|煌め|きらきら|輝き|澄ん|光る|儚|繊細|透き通|ethereal|sparkle|magic|mystery'],
 [0,0,.98,'高い音|高め|高音|高く|high'],
 [3,0,-.98,'重厚|重い|低い音|低め|低音|低く|ベース|bass|low'],
 [0,0,0,'ピアノ|piano','lead'],[1,0,0,'ベル|鈴|オルゴール|鐘|bell|chime|music box','bell'],
 [2,0,0,'アコギ|ギター|guitar','nylon'],[3,0,0,'エレピ|電子ピアノ|ローズ|rhodes|electric piano','rhodes'],
 [0,0,0,'ストリングス|弦楽器|弦|strings','pad'],
 [0,0,0,'ドラムなし|ドラム抜き|ビートなし|リズムなし|打楽器なし|no drums','noKit'],
 [3,.22,0,'ドラム|打楽器|drums','drums']
]
const terms=lexicon.flatMap(([k,e,r,list,voice],i)=>list.split('|').map(term=>({k,e,r,term,voice,i}))).sort((a,b)=>b.term.length-a.term.length)
const clamp=x=>Math.max(-1,Math.min(1,x))
export function interpret(str=''){
 const text=str.normalize('NFKC').toLowerCase(),used=new Set(),hits=[],mix=[0,0,0,0]
 let energy=0,register=0,voice='',pad=false,kit=1
 for(let p=0;p<text.length;p++){
  const hit=terms.find(({term:t})=>text.startsWith(t,p)&&(!/[a-z]/.test(t)||!/[a-z]/.test(text[p-1]||'')&&!/[a-z]/.test(text[p+t.length]||'')))
  if(!hit)continue
  const {term,k,e,r,i,voice:v}=hit
  const pre=text.slice(Math.max(0,p-6),p)
  p+=term.length-1
  if(used.has(i)||/^(ではない|じゃない|くない|なし|抜き)/.test(text.slice(p+1)))continue
  used.add(i);hits.push(term)
  const intensity=/少し|ちょっと|やや|ほんのり/.test(pre)?.48:/とても|すごく|もっと/.test(pre)?1.45:1
  mix[k]+=(v?.5:i<4?2:1)*intensity
  energy+=e*intensity;register+=r*intensity
  if(v==='pad')pad=true
  else if(v==='noKit')kit=0
  else if(v==='drums')kit=1.35
  else if(v)voice=v
 }
 if(!hits.length)mix[0]=1
 const total=mix.reduce((a,b)=>a+b,0)
 return {hits,style:mix.indexOf(Math.max(...mix)),mix:mix.map(x=>x/total),energy:clamp(energy),register:clamp(register),voice,pad,kit}
}
export function reading(a){
 if(!a.hits.length)return '対応する言葉が見つかりません。標準のピアノで育てます。'
 const v={lead:'ピアノ',rhodes:'エレピ',nylon:'ギター',bell:'ベル'}[a.voice]||['ピアノ','ベルとピアノ','ギターとピアノ','エレピとピアノ'][a.style]
 return [v,a.pad?'弦を強調':'',a.energy<-.2?'ゆったり':a.energy>.2?'音数多め':'穏やかな拍感',a.register<-.25?'低めの音域':a.register>.25?'高めの音域':'中音域',a.kit===0?'ドラムなし':a.kit>1?'ドラム強め':''].filter(Boolean).join(' ・ ')
}
