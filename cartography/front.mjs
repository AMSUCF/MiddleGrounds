import { readFileSync } from 'node:fs'
import { zones, drive } from './plot.mjs'

const walk = JSON.parse(readFileSync('app/front-walk.json'))
const loop = JSON.parse(readFileSync('app/garden-loop.json'))

// Draw the photographed garden over the shared house and lot geometry.
export function paintWalk({path, rect, line, round, clip, end, pt, bush, palm, grass,
  lawn, dissolve, paving, ink, greens, rnd, pick}) {
  const outline = id => zones.find(zone => zone.id === id).path
  // On the current layer, leave out the original proposed fountain and the
  // four rectangular kitchen beds. The walk shows pots and a mulched path.
  path(outline('H'),'#8d9e5a')
  rect(751,681,104,122,dissolve)
  line(loop.paths.habitat,dissolve,19)
  line(loop.paths.woodland,dissolve,21)
  line(loop.paths.branch,dissolve,13)
  for(const [x,y] of [[401,800],[387,782],[373,764],[420,550],[415,529],[419,507]])rect(x-8,y-8,16,16,'#c8a583',ink,.5,1)
  line('M835 558Q809 480 828 406','#6399ad',2)
  line('M309 787L411 327','#ede4ca',4)
  line('M876 234L884 540','#444733',2)
  for (const [x,y,r] of [[465,432,42],[407,577,40],[379,700,28],[539,307,46],[835,375,36],[821,509,33],[838,744,34],[815,822,31]]) {
    for(let i=0;i<15;i++) {
      const s=i%2?-1:1
      const a=x+s*(14+rnd(14)),b=y-r+rnd(2*r)
      if(a>750||a+b*.22>459) grass(a,b,6+rnd(6),pick(greens))
    }
  }
  for (const [x,y,r] of [[345,760,16],[365,684,20],[430,688,13],[366,618,14],[402,572,14],[446,513,17],[402,447,22],[436,392,20],[474,321,16],[475,225,23],[530,222,18],[617,253,16],[668,252,12],[792,277,19],[846,311,19],[785,409,22],[867,447,27],[794,547,21],[884,695,13],[878,809,17],[885,849,14],[882,914,14],[879,950,13]]) {
    bush(x,y,r,greens[1])
  }
  for (const plant of loop.plants) {
    const {x,y,id}=plant
    if(y>790 && x<770)continue
    if(id==='pads')continue
    if(['shore-palm','palmetto','wood-fans','fan','banana','fern','ti'].includes(id)) palm(x,y,18,greens[id==='palmetto'?4:0],id==='ti'?'#c53664':null)
    else if(['rush','strap','edge-grass','goldenrod'].includes(id))grass(x,y,13,greens[3])
    else bush(x,y,['pine','cypress','carambola','oak-moss','multi'].includes(id)?20:9,greens[2],({princess:'#ac50d7',tail:'#fa832b',spike:'#c0443f',pentas:'#e73f56'})[id])
  }
  for(let i=0;i<100;i++){
    const x=506+rnd(180),y=83+rnd(109)
    if(y<152+(x-520)*.42)round(x,y,1+rnd(3),pick(greens[3]),ink,.25)
  }
  bush(487,209,18,greens[2])
  rect(319,716,18,49,'#756344','#ebe7d8',3,4)
  rect(442,684,19,20,'#765634',ink)
  for (const [x,y] of [[413,613],[455,449]])round(x,y,4,'#8e9592',ink)
  rect(466,249,30,11,'#b27b5a',ink)
  line('M466 251h30',ink,2)
  rect(702,275,24,18,paving,ink)
  path('M665 226H702V201L727 178V99L655 89','none','#8b7862',2)
  line('M665 226V247H702','#8b7862',2)
  for(const [z,n,length] of [[247,2,4],[251,2,5],[256,8,19],[293,2,5],[298,10,22]])
    for(let j=0;j<n;j++)rect(703,z+j*length/n,22,length/n,'#e7e3cf',ink,.34)
  for(let j=0;j<10;j++)rect(705,320+j*2.2,20-Math.max(0,j-4)*1.68,2.2,'#e7e3cf',ink,.34)
  for(let j=0;j<3;j++)rect(690+j*5,321,5,21,'#e2dcca',ink,.55)
  for(const z of [321,342])line('M690 '+z+'h15','#94765c',1.3)
  line('M700 251V273H683M728 251V273','#aa7759',3)
  line('M664 44L661 85L712 92','#e1dccb',7)
  line('M660 44L656 89L713 97','#867d67',1.4)
  for(const x of [680,689])line('M'+x+' 40v9','#777f80',1.8)
  round(457,376,4,'#656458',ink)
  rect(452,587,20,30,'#9b9c89',ink)
  rect(454,777,20,25,'#e6e1cc',ink)
  round(438,558,6,'#afe1eb',ink)
  round(438,558,2,ink)
  round(434,573,2,'#b2aa90',ink)
  round(672,235,4,'#379aa5',ink)
  rect(865,235,6,6,'#b7caa5',ink)
  for(const [x,y] of [[846,376],[873,248],[805,539]])round(x,y,6,'none',ink,1.5)
  for (const [x,y] of [[396,538],[416,613],[470,244]])round(x,y,1.8,'#f1739c',ink)
  round(798,495,4,'#a54d37',ink)
  rect(846,273,16,9,'#527989',ink)
  line('M864 279V269H841V281','#fffae5',2)
  for(let i=0;i<6;i++)round(768+i*4,608,3,'#6a9040','#985936')
  line('M784 882L808 870','#4e4637',4)
  path(outline('J'), dissolve, ink)
  path(outline('M'), lawn, ink)
  path(outline('T'), dissolve, ink)
  path('M244 1114 Q260 1030 308 1013 L401 1047 L396 1118 Q344 1138 244 1140Z', dissolve)
  const sidewalk = 'M' + walk.sidewalk.map(p=>pt(...p)).join('L')
  line(sidewalk, '#948e74', 19)
  line(sidewalk, '#e5e0cd', 17)
  path('M418 1098L404 1151L518 1105L530 1058L524 1060L427 1094Z','#ccc6b4',ink,.9)
  path(drive, paving, ink)
  for (const b of [...walk.paving,walk.towerPatio]) rect(...b, paving, ink)
  for (const [x,y] of walk.stones) rect(x-9,y-9,18,18,'#dec59e',ink,0.8,1)
  rect(364,1010,6,20,'#bd7449',ink)
  for(const [x,y] of [[343,1020],[354,887],[670,918]])round(x,y,6,'none',ink,1.5)
  round(395,810,4,'#8e9592',ink)
  round(573,962,6,'#af9f70',ink)
  rect(700,861,4,4,'#b49969',ink)
  // Front path, lawn border, groundcover and the low bed along the windows.
  for (let i=0;i<11;i++) bush(582,817+i*8,8,greens[3])
  for (let i=0;i<6;i++) grass(688+i*15,856,9,greens[4])
  for (let i=0;i<7;i++) bush(577+i*10,948+4*Math.sin(i),10,greens[1],'#e26188')
  for (let i=0;i<7;i++) palm(653+i*16,949+7*Math.sin(i),13,greens[3])
  for (let i=0;i<15;i++) grass(667+rnd(93),900+rnd(27),10,greens[4])
  bush(607,859,15,greens[1])
  bush(588,837,9,greens[0])
  round(588,837,4,'#937854',ink)
  bush(674,856,11,greens[0])
  round(695,924,8,'#7d7264',ink)
  round(695,924,6,'#aec4ba',ink)
  round(695,924,2,'#51493d')
  line('M731 941q-4 -7 1 -10t4 -6l5 -2','#333e41',3)
  round(730,937,4,'#514a41')
  round(623,940,4,'#cabda1',ink)
  for (let i=0;i<6;i++) line('M'+pt(590+i*30,964+i*0.6)+'v4','#e6dec7',3)
  for (let i=0;i<8;i++) grass(402+i*5,816+i*10,12,greens[5],['#cba26c','#e4d0ae'])
  bush(429,943,21,greens[5])
  bush(390,837,24,greens[1])
  for (let i=0;i<18;i++) bush(309+rnd(43),806+rnd(49),9,pick(greens))
  for (let i=0;i<13;i++) bush(289+rnd(58),925+rnd(52),10,greens[1],i%4===0?'#e46079':null)
  for (let i=0;i<8;i++) bush(287+rnd(23),860+rnd(48),11,pick(greens))
  for (let i=0;i<6;i++) palm(268+12*i,1009,10,greens[0])
  for (let i=0;i<7;i++) bush(310+i*2,928+6*i,12,greens[0])
  rect(...walk.redBench,'#ac393a',ink)
  for (const [x,y,c] of [[...walk.towers.pale,'#ece4c8'],[...walk.towers.red,'#bd5448']]) {
    round(x,y,8,c,ink)
    for(let i=0;i<4;i++)round(x+5*Math.cos(i*1.57),y+5*Math.sin(i*1.57),2.6,'#799649')
  }
  // Meadow, between the curved sidewalk and the old street patio.
  clip('verge',outline('M'))
  for (let i=0;i<40;i++) {
    const x=214+rnd(186), y=1217-(x-214)*0.52+rnd(20)
    grass(x,y,8,greens[5])
  }
  for (let i=0;i<9;i++) grass(232,1102+i*12,12,greens[5],['#d3bb8b','#e7d0a9'])
  for (let i=0;i<7;i++) palm(262+10*i,1144+i%2*8,12,greens[0])
  for (let i=0;i<5;i++) grass(393+i*3,1051+i*13,10,greens[2])
  end()
  bush(302,1186,28,greens[1])
  for(const [x,y,r] of [[584,1069,24],[723,1038,22]]){
    bush(x,y,r,greens[1])
    bush(x+8,y-3,r*.57,greens[3])
    bush(x-8,y+2,r*.52,greens[2])
    round(x,y,2.6,'#775e44',ink)
  }
  path('M547 1082L552 1080L555 1090L550 1092Z','#3a3531',ink)
  for (const [x,y,w,h] of walk.trellisBeds) {
    rect(x,y,w,h,greens[1],'#ebe9d8',2.6,5)
    for(let i=0;i<11;i++)round(x+w/2+(w/2-4)*Math.sin(2.4*i),y+h/2+(h/2-4)*Math.cos(i*1.31),2,greens[i%4])
  }
  for (const {rect:[x,y,w,h],kind} of walk.beds) {
    rect(x-2,y+2,w,h,'#71573b',ink,0.5,4)
    rect(x,y,w,h,'#714d39',kind==='shoot'?'#fcf5d8':'#dfa37b',3,4)
    for (let i=0;i<Math.floor(w/7);i++) for(let j=0;j<Math.floor(h/7);j++) {
      const a=x+4+i*7,b=y+4+j*7
      if(kind==='shoot') grass(a,b,2,greens[2])
      else if(kind!=='wire') bush(a,b,kind==='herb'?3:4,greens[3],kind==='herb'?null:'#cb5531')
    }
    if(kind==='tomato'||kind==='wire') line('M'+pt(x+3,y+2)+'v'+(h-4),'#d8cfc0',1.2)
  }
  for(const [x,z] of [[353,817],[326,865]]){
    round(x,z,14,'none',ink,1.6)
    round(x,z,4,'none',ink,1)
  }
}
