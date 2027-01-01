// IDs 16–63. One row per authored arrangement, grouped by image.
// title, icon, hue, foreground, answer, voicing, touch, sixteenth positions,
// chord-tone order, percussion, kick positions, accent positions, swing, register.
const scores=[
 // 空と時間
 ['夜明け','rise',23,'harp','horn',0,'roll','048ac','01232','brush','08','6e',.035,51],
 ['真昼','sun',53,'nylon','steel',1,'chop','036ace','213013','pop','068b','4c',.045,52],
 ['黄昏','dusk',12,'reed','rhodes',2,'hold','06b','213','brush','0a','3c',.092,47],
 ['真夜中','moon',247,'rhodes','muted',3,'spread','08e','132','rim','0b','8',.115,43],
 ['朝焼け','rise',350,'vibes','flute',4,'pick','02469ce','0123123','shake','069','4ac',.064,52],
 ['白夜','snow',190,'glass','choir',5,'hold','0a','31','air','0','e',.014,52],
 // 水
 ['渓流','waves',172,'marimba','flute',6,'pick','023568abd','021321031','wood','07a','369c',.03,53],
 ['滝','falls',201,'harp','swell',7,'pick','0123456789abcde','321032103210321','frame','048c','26ae',.012,51],
 ['湖','waves',188,'vibes','pad',0,'hold','08','12','air','0','6',.041,48],
 ['波紋','rings',211,'sonar','celesta',8,'echo','059','312','rim','08','3b',.06,53],
 // 自然
 ['草原','leaf',99,'flute','nylon',1,'hold','038c','2312','wood','08','37be',.076,53],
 ['竹林','bamboo',137,'zither','flute',5,'pick','0368be','021302','wood','08','257d',.031,49],
 ['花畑','flower',336,'celesta','pizz',4,'roll','02579ce','0231213','brush','069','48c',.047,54],
 ['紅葉','leaf',359,'zither','clarinet',2,'spread','06ac','2310','frame','0a','47c',.074,48],
 ['山頂','peak',222,'horn','choir',5,'hold','079','021','deep','08','c',.022,47],
 ['密林','pines',151,'marimba','lute',9,'pick','025679bce','031212031','hand','059e','237acd',.061,45],
 // 気象
 ['雷雨','bolt',262,'synth','horn',10,'chop','0358bd','201323','deep','0368ac','47bf',.027,44],
 ['そよ風','wind',159,'flute','celesta',0,'echo','049','231','shake','08','5be',.079,54],
 ['吹雪','snow',200,'pizz','glass',6,'pick','01345789bcdf','320132102312','brush','03ac','267ade',.026,55],
 ['虹','rainbow',312,'steel','harp',7,'roll','02478ac','0123123','hand','059','37de',.062,53],
 ['台風','wind',228,'organ','subtone',3,'pulse','02468ace','03120312','deep','048bc','367ae',.02,43],
 ['陽炎','sun',36,'muted','vibes',2,'hold','169d','2131','rim','08b','4ac',.13,49],
 ['初霜','snow',184,'celesta','glass',8,'echo','039d','3102','air','0','48',.025,56],
 // 街
 ['路地裏','arch',265,'muted','organ',3,'chop','0269b','12031','rim','05b','37d',.14,46],
 ['駅前','clock',170,'pizz','accordion',1,'pick','02469ace','02132013','wood','048c','3b',.036,49],
 ['地下鉄','train',231,'subtone','synth',9,'pulse','014679ad','02103120','metal','038a','4c',.034,43],
 ['港町','anchor',209,'accordion','clarinet',4,'spread','036ac','12312','hand','069','257c',.072,48],
 ['摩天楼','city',279,'synth','vibes',7,'roll','02689de','0213023','pop','048c','27ac',.019,52],
 ['喫茶店','cup',26,'rhodes','clarinet',2,'spread','069','231','brush','08','4ac',.148,47],
 // 旅
 ['列車','train',35,'nylon','reed',1,'pulse','01345789bcdf','021302130213','metal','08','246ace',.072,47],
 ['帆船','anchor',192,'lute','accordion',0,'roll','0358bd','021302','frame','08','5d',.049,50],
 ['馬車','wheel',24,'pizz','lute',4,'chop','03478bcf','02310231','wood','08','347bcf',.044,46],
 ['飛行船','balloon',42,'choir','celesta',5,'spread','08','13','air','0a','6c',.045,50],
 ['オアシス','palm',161,'zither','steel',9,'pick','03678bd','0123132','hand','07c','25aef',.082,52],
 ['灯台','beam',47,'horn','sonar',8,'echo','08','23','deep','0c','6',.028,48],
 // 暮らし
 ['遊園地','wheel',344,'organ','pizz',8,'chop','03568bde','12130213','pop','058b','6d',.098,54],
 ['映画館','film',354,'pad','horn',10,'spread','07a','023','deep','0a','8e',.029,44],
 ['図書館','book',122,'pizz','rhodes',6,'pick','05ad','0213','air','0','4b',.042,46],
 ['教会','arch',230,'organ','choir',5,'spread','09','21','air','0','8',.02,45],
 ['休日','cup',40,'steel','nylon',4,'chop','0369ce','120312','frame','07a','35d',.112,52],
 ['帰り道','path',19,'nylon','muted',2,'pick','02478ad','0123212','brush','0a','47ce',.117,46],
 // 幻想
 ['宇宙','orbit',249,'swell','sonar',7,'hold','09','03','air','0','3b',.015,43],
 ['夢','moon',295,'choir','harp',8,'hold','069','213','air','08','e',.042,51],
 ['万華鏡','flower',297,'vibes','steel',9,'pick','01246789acef','031203123120','metal','06b','38d',.046,54],
 ['水晶','gem',187,'glass','zither',4,'roll','0369c','32103','wood','0a','26c',.027,55],
 ['オーロラ','aurora',158,'swell','flute',0,'spread','06b','123','brush','08','3be',.051,53],
 ['流星群','spark',225,'celesta','sonar',7,'pick','0134689bcde','32103210321','shake','048a','27cf',.019,56],
 ['無重力','orbit',270,'subtone','glass',5,'echo','27a','123','air','0b','59',.099,47]
]
const harmony=[
 [0,2,4,8],[0,2,4,5],[2,6,8,11],[0,2,4,6],[0,2,5,6],[0,4,7,11],
 [0,1,4,6],[0,4,8,11],[0,3,4,8],[0,3,6,9],[0,4,6,9]
]
// Accent sample, gain, subdivision sample and spacing in sixteenths.
const kits={
 air:[40,.083,44,0],brush:[40,.166,42,4],shake:[44,.145,44,2],
 deep:[47,.22,46,0],wood:[49,.125,44,4],hand:[43,.148,41,4],
 pop:[39,.19,42,2],frame:[45,.193,44,4],rim:[37,.138,42,2],metal:[38,.146,42,1]
}
const grid=s=>[...s].map(c=>parseInt(c,16))
function arrange([title,icon,hue,voice,reply,mode,touch,seq,order,kit,kicks,accents,lag,low,hatPattern,walk]){
 const ticks=hatPattern===undefined?null:grid(hatPattern)
 const steps=grid(seq),indices=grid(order),feet=grid(kicks),back=grid(accents)
 const [snare,volume,hat,stride]=kits[kit]
 const energy=Math.min(.93,(steps.length+feet.length+back.length-10)/11)
 const register=(low-49)/10,quiet=kit==='air'
 const minor=[2,3,9,10].includes(mode)
 const mix=quiet?[.64,.24,.04,.08]:minor?[.13,.16,.12,.59]:
  energy>.15?[.04,.17,.7,.09]:[.24,.44,.23,.09]
 const tint=(s,l)=>'hsl('+hue+' '+s+'% '+l+'%)'
 return {title,icon,tone:tint(78,79),bloom:[tint(94,94),tint(81,73),tint(66,46)],
  mix,energy,register,palette:harmony[mode],roots:minor?[1,2,5]:[0,3,4],
  offsets:minor?[-2,0,2]:[0,2,-2],low,lag,offbeat:.62+lag*9+energy*.36,
  texture:quiet?'swell':'pad',reply,sub:['deep','metal'].includes(kit),
  play({key,put,chord,h,odd,hit,lo,low,light,thin,stab,second,lag}){
   const at=t=>t/4+(t%4===2?lag:t%2?lag*.34:0)
   for(const [i,t] of steps.entries()){
    if((thin||light)&&i%2&&steps.length>5)continue
    const j=indices[i],time=at(t),side=i%2?.24:-.31
    const end=i+1===steps.length?4:at(steps[i+1])
    const gate=Math.max(.18,end-time-.035)
    if(touch==='spread')chord(voice,time,gate,.079,.046)
    else if(touch==='chop')chord(voice,time,.27,.078,.013,[h[j],h[(j+2)%4]])
    else if(touch==='hold'){
     key(voice,time,h[j],gate,.104,side)
     if(i===0)put('pad',.02,h[0],3.76,.038,.27)
    }else if(touch==='echo'){
     key(voice,time,h[j],1.28,.107,side)
     if(time<3.26&&!light)put(voice,time+.65,h[j],.71,.045,-side)
    }else{
     const length=touch==='roll'?1.58:touch==='pulse'?.31:.69
     key(voice,time,h[j],length,(steps.length>9?.079:.105)*(i%3?.83:1.2),side)
    }
   }
   // A second voice answers in the selected motif's gaps.
   const replyAt=odd?stab:at(2)
   put(reply,replyAt,h[odd?3:1],quiet?1.72:.83,.089,.36)
   if(!thin&&!light)put(reply,odd?at(2):stab,h[odd?1:2],.7,.066,.25)
   if(walk){
    for(const [step,offset,duration,gain] of walk)low(at(step),lo+offset,duration,gain)
   }else{
    low(0,lo,quiet?3.1:feet.length>=4?.66:1.26,quiet?.076:.142)
    if(!quiet||odd)low(second,lo+(odd?7:12),.7,quiet?.058:.106)
    if(feet.length>=4)low(at(13),lo,.39,.09)
   }
   for(const t of feet)hit(36,at(t),quiet?.113:t?.187:.26)
   for(const t of back)hit(snare,at(t),volume,.12)
   if(ticks&&!light){
    for(const [i,t] of ticks.entries())hit(hat,at(t),i%2?.038:.069,-.23)
   }else if(stride&&!light)for(let t=2;t<16;t+=stride)hit(hat,at(t),t%4===2?.064:.037,-.26)
  }}
}
export const arrangements=scores.map(arrange)

// A.10 overrides. Keep the original rows for earlier songs. Position strings
// use sixteenth-note indices in hex. The last two columns give the cymbal
// accents and optional bass events [position, semitones, beats, amplitude].
const signatures={
 夜明け:['harp','horn',0,'roll','047ad','01232','brush','0','b',.03,51,'5e'],
 真昼:['steel','horn',0,'chop','0369c','02132','hand','069','3c',.05,52,'7af'],
 真夜中:['felt','viola',10,'hold','09','10','air','0','a',.105,43,'',[[0,0,3.72,.096]]],
 朝焼け:['viola','flute',0,'hold','049c','0123','brush','07','b',.035,53,'3e'],
 白夜:['glass','viola',5,'hold','07b','310','air','0','6',.014,54,'c'],
 渓流:['marimba','flute',6,'pick','023568abd','021321031','wood','07a','369c',.03,53,'14b'],
 滝:['harp','swell',7,'pick','0123456789abcde','321032103210321','frame','08','4c',.012,51,'159d'],
 草原:['flute','lute',1,'hold','038c','2312','wood','0a','4c',.076,53,'19'],
 花畑:['tine','pizz',1,'roll','0257ad','023121','wood','08','5b',.064,54,'27d'],
 紅葉:['zither','viola',3,'roll','058b','3210','frame','0','79e',.055,48,'3'],
 山頂:['horn','viola',5,'hold','079','021','deep','0','c',.022,47,'',[[0,0,3.7,.119]]],
 密林:['marimba','lute',9,'pick','025679bce','031212031','hand','059e','237acd',.061,45,'6b'],
 雷雨:['synth','horn',10,'chop','0358bd','201323','deep','0178d','6b',.027,44,'',[[0,0,.53,.15],[7,7,.41,.092],[8,0,.82,.14],[13,0,.56,.093]]],
 そよ風:['flute','celesta',0,'echo','049','231','shake','08','5be',.079,54,'29'],
 虹:['steel','harp',7,'roll','02478ac','0123123','hand','059','37de',.062,53,'1b'],
 台風:['organ','subtone',9,'pulse','02468ace','03120312','deep','048c','3b',.02,43,'26ae'],
 陽炎:['muted','vibes',2,'hold','169d','2131','rim','08b','4ac',.13,49,'37f'],
 路地裏:['muted','organ',3,'chop','0269b','12031','rim','05a','48d',.14,46,'2e'],
 駅前:['pizz','accordion',6,'pick','02479bce','02132013','wood','048c','17b',.028,49,'5d'],
 地下鉄:['subtone','muted',3,'pulse','013489bc','02013102','metal','08','37bf',.021,43,'159d',[[0,0,.69,.15],[4,7,.38,.097],[8,0,.69,.15],[12,7,.38,.097]]],
 港町:['accordion','clarinet',4,'spread','038b','1231','hand','0b','36d',.072,48,'59'],
 摩天楼:['synth','vibes',7,'roll','02689de','0213023','pop','048c','27ac',.019,52,'5b'],
 喫茶店:['nylon','clarinet',1,'chop','036ad','01212','brush','0a','6d',.099,49,'3b',[[0,0,1.7,.135],[10,7,1.08,.098]]],
 帆船:['lute','accordion',0,'roll','038b','0213','frame','08','3b',.055,50,'',[[0,0,1.67,.13],[8,7,1.54,.095]]],
 馬車:['pizz','lute',4,'chop','03478bcf','02310231','wood','08','347bcf',.044,46,''],
 オアシス:['zither','steel',9,'pick','03678bd','0123132','hand','07c','25aef',.082,52,''],
 休日:['steel','nylon',4,'chop','0369ce','120312','frame','07a','35d',.112,52,'2bf'],
 帰り道:['nylon','muted',0,'pick','0358ad','012321','brush','08','4d',.108,46,'16b'],
 夢:['choir','harp',8,'hold','069','213','air','','',.042,51,'',[[0,0,3.52,.069]]],
 万華鏡:['vibes','tine',8,'pick','0145689ade','0312212031','wood','06b','369c',.046,54,'1af'],
 水晶:['glass','zither',4,'roll','0369c','32103','wood','0a','26c',.027,55,'7'],
 オーロラ:['swell','chime',0,'spread','06b','123','brush','0','5c',.051,53,'a'],
 流星群:['chime','celesta',5,'pick','0124789cde','3210321321','shake','09','25bd',.019,56,'38f']
}
export const currentArrangements=scores.map(([name,icon,hue],i)=>{
 const part=signatures[name]
 if(!part)return arrangements[i]
 if(part[4].length!==part[5].length)throw Error(name)
 return arrange([name,icon,hue,...part])
})
