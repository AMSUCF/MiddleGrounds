import {readFileSync} from 'node:fs'
import {archAt,brace,footprint,ribRadius,stemRadius,stoneBorder,topRadius,wireGrid} from '../app/tour/bed-layout.ts'
import {darkHose,tableHose,tapHose,terraceHose} from '../app/tour/hoses.ts'
import { zones, drive } from './plot.mjs'

const walk = JSON.parse(readFileSync('app/front-walk.json'))
const loop = JSON.parse(readFileSync('app/garden-loop.json'))

// Keep the brick apron and the two stepping-stone curves in the same
// register on both raster layers. Only the driveway meets the street.
export function drawAccess({path,rect,pt,ink,paving}){
  const sidewalk='M'+walk.sidewalk.map(p=>pt(...p)).join('L')
  path(sidewalk,'none','#948e74',walk.sidewalkWidth+2)
  path(sidewalk,'none','#e5e0cd',walk.sidewalkWidth)
  path(walk.apron,'#ccc6b4',ink,.9)
  path(drive,paving,ink)
  for(const b of [...walk.paving,walk.towerPatio])rect(...b,paving,ink,.93)
  for(const [x,y,w,h] of [...walk.paving,walk.towerPatio])rect(x,y,w,h,paving)
  const r=walk.slabSize/2
  for(const [x,z,t] of [...walk.doorStones,...walk.terraceStones]){
    const a=t*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
    const point=(u,v)=>pt(x+u*c-v*s,z+u*s+v*c)
    const corners=[point(-r,-r),point(r,-r),point(r,r),point(-r,r)]
    path('M'+corners.join('L')+'Z','#dac09b','#665540',.83)
  }
}

// Draw the photographed garden over the shared house and lot geometry.
export function paintWalk({path, rect, line, round, clip, start, end, pt, bush, palm, grass,
  lawn, dissolve, paving, ink, greens, rnd, pick}) {
  const outline = id => zones.find(zone => zone.id === id).path
  // Potting area and mulched passage beside the house.
  path(outline('H'),'#8d9e5a')
  rect(751,681,104,122,dissolve)
  line(loop.paths.habitat,dissolve,19)
  line(loop.paths.woodland,dissolve,21)
  line(loop.paths.branch,dissolve,13)
  for(const [x,y] of [[420,550],[415,529],[419,507]])rect(x-8,y-8,16,16,'#c8a583',ink,.5,1)
  line('M835 558Q809 480 828 406','#6399ad',2)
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
  rect(454,752,20,14,'#adb2a7',ink)
  rect(455,768,14,9,'#e6e1cc',ink)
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
  line(loop.shed.passage,'#796347',16,.63)
  line(loop.shed.passage,dissolve,15)
  line(loop.shed.passage,'#f5d7a4',13,.55)
  path(loop.shed.paving,paving,ink,.7)
  const hosePath=({points})=>'M'+points.map(([x,,z])=>pt(x,z)).join('L')
  line(hosePath(tableHose),'#8b8374',.86)
  rect(...loop.shed.table,'#a2a9a4',ink,.7,1)
  for(const [x,z,r] of loop.shed.approachPots){
    round(x,z,r,'#604834',ink,.73)
    round(x,z,.731*r,'#709148')
  }
  for(let i=0;i<6;i++)round(784+i*4,590,2.3,'#6a9040','#985936')
  for(let i=0;i<4;i++)round(813+i*3,616,2.5,'#423e37',ink)
  for(const [x,z] of [[794,606],[819,606],[824,608]])round(x,z,2.27,'#705244','#ded0ac',.93)
  for(let i=0;i<3;i++)rect(828,626+i*3.67,8,3.52,'#d3cdbc',ink,.59,1)
  rect(827,667,9,10,'#416452',ink,.53,1)
  rect(836,665,9,12,'#556f56',ink,.53,1)
  rect(832,609,12,9,'#dfdacb',ink,.53,1)
  const [mx,mz,mw,md]=loop.shed.mat
  rect(mx,mz,mw,md,'#48413b',ink,.41)
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)round(mx+i*2+1,mz+j*2+1.4,.51,'#967151')
  line('M784 882L808 870','#4e4637',4)
  path(outline('J'), dissolve, ink)
  path(outline('M'), lawn, ink)
  path(outline('T'), dissolve, ink)
  path(walk.meadowMulch,dissolve)
  drawAccess({path,rect,pt,ink,paving})
  const fence='M'+pt(...walk.fenceCorner)+'L412 296'
  line(fence,ink,3.7)
  line(fence,'#ede4ca',2.53)
  for(let i=0;i<=16;i++){
    const z=walk.fenceCorner[1]+(296-walk.fenceCorner[1])*i/16
    rect(476-z*.223,z-1.75,3.7,3.7,'#f5f0df',ink,.6,.47)
  }
  rect(472,783.5,3,15,'#a53531',ink,.52)
  rect(467,784,5,14,'#5a5042',ink,.49)
  for(const z of [811,821,831])rect(460,z-4.65,11,9,z===811?'#376184':'#555650',ink,.65,1)
  rect(395,802,4,4,'#eeece2',ink,.64,1.5)
  round(397,770,2.42,'#a5845b',ink)
  for (const [x,y] of walk.stones) rect(x-9,y-9,18,18,'#dec59e',ink,0.8,1)
  for(const [x,z,r] of [[285,1054,9],[290,1063,8],[281,1072,10],[290,1079,7]])palm(x,z,r,greens[1])
  const [ox,oz,or]=walk.obelisk
  bush(ox,oz,or+2.8,greens[3])
  round(ox,oz,or,'none','#413828',.95)
  round(ox,oz,1.277,'#393529')
  for(let i=0;i<4;i++)line('M'+pt(ox,oz)+'l'+pt(or*Math.cos(i*Math.PI*.5),or*Math.sin(i*Math.PI*.5)),'#413828',.59)
  for(const [i,[x,z,w,d]] of [walk.trough,walk.coveredTrough].entries()){
    start(x+w/2,z+d/2,i?0:walk.troughTurn)
    start(-x-w/2,-z-d/2)
    rect(x,z,w,d,'#bd7449',ink,.63,.91)
    rect(x+.71,z+.784,w-1.42,d-1.568,i?'#2c3128':'#503a2b',ink,.37,.68)
    if(i)for(const k of [0,1])bush(x+w*.5,z+3.74+k*6.46,4.871,greens[3])
    else for(let j=1;j<10;j++)line('M'+pt(x+.91,z+j*d/10)+'h'+(w-1.82),'#956b56',.38)
    end()
    end()
  }
  rect(...walk.blueTray,'#578898',ink,.58,1)
  round(...walk.nurseryBin,'#48443e',ink)
  round(walk.nurseryBin[0],walk.nurseryBin[1],walk.nurseryBin[2]-.74,'#383331','#817d72')
  round(walk.nurseryBin[0],walk.nurseryBin[1],walk.nurseryBin[2]*.589,'#21211f')
  line(hosePath(terraceHose),ink,.97)
  round(670,918,6,'none',ink,1.5)
  line(hosePath(tapHose),'#777522',.88)
  line(hosePath(darkHose),'#514238',.82)
  line('M407 852.5L394 852.1',ink,.86)
  round(...walk.tap,1.21,'#eeeece',ink,.55)
  line('M'+pt(...walk.tap)+'v-3','#286989',1.1)
  round(403,797,1.68,'#454640',ink)
  round(400,798,1.1,'#d15b79',ink,.3)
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
  for(let i=0;i<8;i++)grass(431+(i%3)*7,818+i*11,9,greens[5],['#cba26c','#e4d0ae'])
  for(const [x,z,r] of [[435,908,11],[450,881,9],[435,868,9],[440,843,11],[440,817,10],[390,755,19],
    [390,954,9],[426,961,10],[379,917,8],[384,822,9],[389,835,7],[320,807,10]])bush(x,z,r,greens[1])
  for(let i=0;i<7;i++)grass(397+2*Math.sin(i),880+i*4.5,6,greens[5])
  for(let i=0;i<10;i++)bush(307+rnd(32),949+rnd(49),8,greens[1],i%4===0?'#e46079':null)
  for(let i=0;i<9;i++)bush(285+3.7*i,803+rnd(36),8,pick(greens))
  for(const [x,z,r] of [[286,1016,10],[279,1032,8],[299,1008,7],[310,1003,8],[327,1003,9],[340,995,6],
      [342,972,7],[347,950,6],[370,963,5],[386,945,5],[398,944,3],[375,808,6],[391,812,6],
      [429,809,6],[447,808,6],[438,775,6],[385,799,5],[378,768,4],[353,781,6],[349,764,5]])bush(x,z,r,greens[2])
  for(const chain of [walk.terraceStones,walk.doorStones]){
    for(const [i,[x,z,deg]] of chain.entries()){
      if(!i)continue
      const a=deg*Math.PI/180
      for(const s of [-1,1])grass(x-s*Math.sin(a)*9.1,z+s*Math.cos(a)*9.1,3.63,greens[(i+1+s)%4])
    }
  }
  for(const [x,z,r] of [[376,952,4.3],[379,963,7],[392,968,8],[406,964,10],[414,949,7],[413,971,5],
    [323,1016,8],[337,1016,6],[341,1026,7],[330,1028,5],[377,1006,6],[381,1014,7],[389,1023,8],
    [379,1029,6],[382,1041,8],[388,1053,8],[381,1065,8],[444,770,6],[405,769,7],[300,842,7],[308,885,4]])
    bush(x,z,r,greens[2],z>950&&x%2?'#c65e66':null)
  const {hose,lights}=stoneBorder(walk.terraceStones,walk.slabSize)
  line('M'+hose.map(([x,z])=>pt(x,z)).join('L'),'#443d32',.97)
  for(const [x,z] of [...lights,...walk.sprinklers])round(x,z,1.17,'#343530',ink)
  round(...walk.lawnFigure,2.86,'#ebe9d4',ink,.85)
  round(...walk.lawnFigure,1.04,'#3b3628')
  rect(...walk.pottingBag,'#84465d',ink,.75,1.6)
  const {edging}=walk
  line('M'+pt(edging.x,edging.z)+'L'+pt(...archAt(edging,edging.count)),'#494838',.84)
  for(let i=0;i<=edging.count;i++)round(...archAt(edging,i),.81,ink)
  round(...edging.lamp,2.7,'#706f67',ink)
  rect(...walk.redBench,'#ac393a',ink)
  for (const [x,y,c] of [[...walk.towers.pale,'#ece4c8'],[...walk.towers.red,'#bd5448']]) {
    const r=walk.towerRadius
    round(x,y,r,c,ink)
    for(let i=0;i<6;i++)round(x+.67*r*Math.cos(i*1.047),y+.67*r*Math.sin(i*1.047),1.476,'#799649',c,.652)
  }
  // Meadow, between the curved sidewalk and the old street patio.
  clip('verge',outline('M'))
  for (let i=0;i<40;i++) {
    const x=214+rnd(186), y=1297-(x-214)*.616+rnd(18)
    grass(x,y,8,greens[5])
  }
  for(const [x,z,r] of [[238,1149,10],[245,1166,8],[243,1178,9],[235,1191,14],[233,1216,12],[219,1210,10],
    [290,1171,5],[305,1166,6],[329,1155,4],[376,1129,6],[383,1115,10],[370,1086,9],[243,1227,7],
    [284,1195,6],[300,1188,7],[320,1172,8],[336,1167,6],[357,1157,7]])grass(x,z,r,greens[5],['#cfb780','#e9cfaf'])
  for(const [x,z,r] of [[263,1164,6],[275,1166,10],[313,1162,5],[344,1142,10],[365,1138,8],[386,1080,12],[400,1104,7]])
    bush(x,z,r,greens[r%3],z>1152?'#d65456':null)
  end()
  for(const [i,[x,y]] of walk.streetTrees.entries()){
    const r=[28,24,22][i]
    bush(x,y,r,greens[1])
    bush(x+8,y-3,r*.57,greens[3])
    bush(x-8,y+2,r*.52,greens[2])
    round(x,y,2.6,'#775e44',ink)
  }
  path('M547 1140L552 1138L555 1148L550 1150Z','#3a3531',ink)
  for(const bed of walk.beds){
    const {outline,distance,world}=footprint(bed)
    const x=bed.length/2,z=bed.width/2
    path(outline(-1.24),'#73573d',ink,.43)
    path(outline(.4),'#745237',bed.z<1000?'#f5eedc':'#dfa37b',2.4)
    for(let u=-x+4.5;u<x-2;u+=5.5)for(let v=-z+4;v<z-2;v+=5.5){
      const [a,b]=world(u,v)
      if(distance(a,b)>-2.68)continue
      if(bed.id==='fence'&&u<0)grass(a,b,3.31,greens[3])
      else if(bed.kind==='wire')round(a,b,.62,'#b6a384')
      else if(bed.kind==='shoot'||bed.kind==='row'){
        if(bed.id==='middle'?u>=-2:u<-6)grass(a,b,2.52,greens[4])
        else if((u+v)%4<0)round(a,b,1.14,greens[2][3])
      }
      else {
        round(a,b,2.31,greens[(u+v)%3<1?1:3][2+Math.round(Math.abs(u+v))%3],ink,.33)
        if(bed.kind==='tomato'&&u*3+v<0)round(a+.8,b-.6,.885,'#cd5235',ink,.3)
      }
    }
    if(bed.kind==='tomato'||bed.kind==='wire'){
      const {middle,half,v}=wireGrid(bed)
      line('M'+pt(...world(middle-half,v))+'L'+pt(...world(middle+half,v)),'#393b3c',1.07)
      for(const i of [-1,0,1])round(...world(middle+i*half,v),1.069,'#393b3c')
    }
  }
  for(const [i,[x,z]] of walk.umbrellas.entries()){
    if(i===2)bush(x,z,17,greens[1])
    else for(let k=0;k<3;k++)bush(x-4.4+k*3.6,z+4-k*4,4.4,greens[k])
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3
      line('M'+pt(x+stemRadius*Math.cos(a),z+stemRadius*Math.sin(a))+'L'+pt(x+topRadius*Math.cos(a),z+topRadius*Math.sin(a)),'#37382d',.76)
    }
    round(x,z,topRadius,'none','#3c392e',1.42)
    round(x,z,ribRadius(brace),'none','#3c392e',.68)
    round(x,z,stemRadius,'none','#3c392e',1)
    if(!i)for(const a of [.394,1.451])rect(x+topRadius*Math.cos(a)-2.7,z+topRadius*Math.sin(a)-1.88,5.4,3.76,'#a44c40',ink,.52)
  }
}
