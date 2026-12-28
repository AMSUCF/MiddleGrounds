import * as T from 'three'
import type {Parts,XYZ} from './batch'
import {front,loop} from '../model'
import {grade} from './grounds'
import {facade,sideGable} from './facade'
import {shed} from './shed'
import {darkHose,tableHose,tapHose,terraceHose} from './hoses'
import {enclosure} from './pool'
import {lakeside} from './lakeside'
import {frontBorder,kitchenBeds} from './front'

// The service door is on the garage return. The landing is the short
// arm of the L, with the condenser pad on one side and bins on the other.
function sideEntry({part,bar,ball,box,frame}:Parts){
  // Look back across the junction so the end of the loose stones, the
  // paving and the door are legible in the same frame.
  frame('service',454,9.19,793,86.5,-1.671,.098,.23,1.15,1.071)
  const trim=0xf0ebdc,steel=0x777979,red=0xa52c27,mid=791
  const half=7.38
  box(0x443931,474.42,16.81,mid,1.19,33.6,16.61)
  box(red,473.73,16.77,mid,.64,33.26,half*2)
  for(const s of [-1,1]){
    box(trim,473.9,16.98,mid+s*8.26,1.18,34.08,1.18)
    box(0x802120,473.33,6.8,mid+s*3.3,.35,10.21,5.752)
    box(0xb33429,473.08,6.8,mid+s*3.3,.283,8.99,4.563)
  }
  box(trim,473.9,34.48,mid,1.18,1.22,17.71)
  box(0x594a42,473.31,.213,mid,2.32,.488,16.12)
  box(0x3c3733,468.7,.137,mid,6.372,.274,13.66)
  // Nine lights above the two raised panels, a dark lock and lever.
  part('pane',0x313632,473.26,22.3,mid,11.42,16.83,.337,-Math.PI/2)
  for(let i=0;i<=3;i++){
    const t=i-1.5,r=i%3?.282:.573
    box(trim,473.04,22.3,mid+t*3.763,.341,17.12,r)
    box(trim,473.04,22.3+t*5.57,mid,.353,r,11.68)
  }
  box(0x67534d,473.219,14,mid+6.49,.374,3.83,1.56)
  part('disc',steel,472.87,14.72,mid+6.49,.61,.535,.61,0,0,Math.PI/2)
  ball(steel,472.48,12.61,mid+6.49,.718)
  bar(steel,[472.12,12.6,mid+6.49],[472,12.44,mid+4.82],.229)
  const black=0x282827
  box(black,474.2,23,804,1.79,5.56,1.17)
  box(0xc3c5b8,472.86,23,804,1.82,4.27,2.195)
  for(const y of [20.61,25.39])box(black,472.8,y,804,2.712,.741,2.58)
  for(const s of [-1,1])box(black,471.946,23,804+s*1.061,.236,4.34,.217)
  // Bins sit against the wall below the window, inside the planted return.
  for(const z of [811,821,831]){
    const c=z===811?0x255590:0x434946
    box(0x373e40,465,7.82,z,10.16,14.83,9.241)
    box(c,465,15.61,z,10.82,1.05,9.739)
    for(const s of [-1,1])part('disc',black,468.63,1.187,z+s*4.36,1.197,.622,1.197,0,Math.PI/2)
  }
  // Two separate outdoor units. The near one's fan grille faces the path.
  box(0xada59a,464,.34,765,21,.707,26)
  box(0x969890,464,9.3,759,18.56,17.41,13.32)
  box(trim,462,8,772,14.34,14.99,8.8)
  part('disc',0x333b3d,462,8,776.49,5.6,.27,5.6,0,Math.PI/2)
  for(let i=0;i<25;i++)box(0xbec2bf,462,8,776.73,11.21,.091,.286,0,0,i*Math.PI/25)
  for(let i=0;i<11;i++)box(0xe2dfd6,454.57,9.32,753+i*1.16,.48,16.951,.276)
  for(let i=0;i<8;i++)box(0x5a605e,454.743,7.94,768.5+i,.327,10.39,.582)
  for(const y of [5,8,11])box(trim,454.573,y,772,.37,.39,8.42)
  box(0x9a9d97,474,24,765,3,11,7)
  for(const z of [765,769,774])bar(trim,[473,0,z],[473,26,z],.38)
  bar(trim,[471,1.22,770],[456,1.22,770],.353)
  bar(trim,[456,1.22,770],[456,1.22,777],.353)
}

export function structures(parts:Parts){
  const {part,bar,ball,box,leaf,rand}=parts
  parts.level(0,()=>lakeside(parts))
  frontBorder(parts);kitchenBeds(parts)
  const post=0x735543, rail=0x393c37, white=0xe5e0d0, steel=0x9b9c95, roof=0x69514a
  const pi=Math.PI
  function pot(x:number,y:number,z:number,r=2,c=0x493e35){
    // Dark, shallow nursery cans. The top dressing is recessed below
    // a thin rolled rim and mottled with grit, twigs and pale perlite.
    part('pot',c,x,y+r*.773,z,r,r*1.546,r)
    part('soil',0x493622,x,y+r*1.409,z,r*.876,.12,r*.876)
    parts.seeded(Math.floor(x*1327+z*17),()=>{
      for(let k=0;k<31;k++){
        const a=2.4*k,d=r*Math.sqrt(rand())*.756
        part('petal',[0x76513c,0x573823,0xb0a089,0x483120,0x30241a,0x604733][k%6],
          x+Math.sin(a)*d,y+r*1.466,z+Math.cos(a)*d,r*(.056+.02*Math.cos(a)),.044,r*.031,a,.338*Math.sin(a))
      }
      if(x>780&&x<813&&z>587&&z<609){
        nurseryPlant(parts,x,y+r*1.454,z,r,y>.25)
        return
      }
      const h=r*(1.4+rand()*2.7)
      const reedy=z<570
      for(let k=0;k<(reedy?14:5);k++){
        const a=k*2.4,base=y+1.445*r
        const u=x+.4*r*Math.sin(a),v=z+.4*r*Math.cos(a)
        const end=h*(.367+.736*rand())
        if(reedy){
          part('grass',k%6===0?0x978852:0x587a36,u,base,v,r*.109,end,end*.65,a,rand()*.46)
        }else{
          bar(0x6e6741,[x,base,z],[u,base+end,v],.066,true)
          for(let i=0;i<8;i++){
            const t=.251+i*.102
            leaf([0x577d34,0x52742d,0x80994d,0x42702d][i%4],x+t*(u-x),base+end*t,z+t*(v-z),r*.32,r*(.58+.163*rand()),a+2.61*i,1.372-.085*i)
          }
        }
      }
    })
  }
  // The blue gable seen above the two flared frames peaks over the
  // windows, back from the red door. The lower garage eave returns over
  // the bins. Keep the face flush with the side walk all the way to z879.
  parts.level(0,()=>{
    const stucco=0xede6d9
    box(stucco,563,20,680,174,40,260)
    box(stucco,700,20,696,100,40,228)
    box(stucco,525,20,807,100,40,144)
    box(stucco,690,20,577,80,40,16)
    // Each ridge has its own run so the intersecting shingles close
    // at the valleys without the previous strip of sky below the roof.
    function gable(cx:number,cz:number,run:number,rise:number,length:number,cross:boolean,paint:number){
      const yaw=cross?pi/2:0,angle=Math.atan2(rise,run)
      const along=(u:number)=>cross?cx:cx+u,across=(u:number)=>cross?cz-u:cz
      const span=Math.hypot(run,rise)
      for(const s of [-1,1]){
        const mid=s*run*.5
        part('shingle',roof,along(mid),40+rise*.5,across(mid),span+1.36,1.56,length+8,yaw,0,-s*angle)
        box(post,along(s*run),39.07,across(s*run),1.35,2.77,length+8,yaw)
        for(const edge of [-1,1]){
          const t=edge*(length/2+3.96)
          box(0x4e3930,along(mid)+(cross?t:0),39.14+rise*.5,across(mid)+(cross?0:t),
            span+.626,2.901,1.337,yaw,0,-s*angle)
        }
      }
      const courses=Math.ceil(rise/2.28),h=rise/courses
      for(let i=0;i<courses;i++){
        const y=40+(i+.5)*h,width=2*run*(1-(i+.5)/courses)
        box(paint,cx,y,cz,width,h+.032,length,yaw)
        // Slight reveal at the lower edge of each lap.
        for(const s of [-1,1]){
          const end=s*(length/2+.16)
          box(0x86a6b8,cx+(cross?end:0),y,cz+(cross?0:end),width,h-.08,.31,yaw,-.06)
        }
      }
    }
    parts.seeded(473743,()=>sideGable(parts))
    gable(563,606,59,24.2,174,true,0x7798ac)
    parts.seeded(678700,()=>{
      part('hip',roof,678,40,700,1,1,1)
      box(0x514139,754.78,38.86,693,1.46,2.87,233)
      box(0x52453f,678,38.86,577,154,2.87,1.48)
      box(0x705944,678,39,693,153.91,1.91,231)
      for(const s of [-1,1]){
        parts.beam(post,[678,96.4,628],[678+77*s,40,577],1.43,1.11)
        parts.beam(post,[678,96.4,776],[678+77*s,40,809],1.43,1.11)
      }
      box(post,678,96.38,702,1.71,1.31,148)
    })
    gable(525,807,54,37,144,false,0x7696ab)
    facade(parts)
    // The angled conduit ends at the dark screen trim behind the table.
    bar(0x58534c,[751,0,583],[751,39,583],.71)
    bar(white,[751.42,3.1,602],[751.42,11.4,583],.33)
    bar(white,[751.42,3.1,602],[751.42,3.1,615],.33)
  })
  parts.seeded(90271,()=>sideEntry(parts))
  // Horizontal garage panels with small dark, recessed lights at the top.
  for(const x of [480,570])box(0x98b6c3,x,23,879.33,9,46,.99)
  box(white,525,37,879.7,86,3.47,1.61)
  box(0x958f85,525,17,879.1,83,35,1)
  for(const x of [483.3,566.7])box(white,x,18,880.2,2.19,36,2.22)
  for(let n=0;n<8;n++){
    box(0xe4dfd4,525,2.13+n*4.35,879.94,81,4.195,.941)
    if(n%2)box(0xe4ddd3,525,.07+n*4.35,880.41,81,.148,.26)
  }
  for(let i=0;i<8;i++){
    box(white,490.2+i*9.92,31,880.59,9.42,6.46,.27)
    part('pane',0x242626,490.2+i*9.92,31,880.76,8.44,5.27,.26)
  }
  for(const [x,z,yaw] of [[475,822,1],[475,721,1],[475,659,1],[751,731,1]]){
    box(white,x,24,z,31,33,1.85,yaw*pi/2)
    box(0x383533,x,24,z,27,29,2,yaw*pi/2)
    for(const s of [-1,1])box(s>0?0x495859:0x363d3c,x,24+s*6.96,z,25,13.12,2.48,yaw*pi/2)
  }
  parts.seeded(62313,()=>parts.level(0,()=>enclosure(parts)))
  // The privacy fence follows the slanted edge on the plan.
  parts.seeded(291835,()=>{
    const [cx,cz]=front.fenceCorner
    const angle=Math.atan(.223),span=(cz-296)*Math.hypot(1,.223)
    const panel=span/16
    function vinyl(n:number){
      for(let i=0;i<n;i++){
        const mid=(i+.5)*panel
        for(let j=0;j<7;j++)
          box(0xe7dfd0,0,14,(i+(j+.5)/7)*panel,.814,26.7,panel/7-.033)
        for(const h of [1.91,26.46])box(0xeee7d7,0,h,mid,1.37,2.39,panel)
      }
      for(let i=n===2?1:0;i<=n;i++){
        box(white,0,14.35,i*panel,1.943,28.68,1.943)
        box(white,0,28.711,i*panel,2.263,.363,2.263)
        box(white,0,28.972,i*panel,2.05,.166,2.05)
      }
    }
    // Beyond the last panel the fence turns away from the lawn.
    parts.local(cx,cz,180+angle*180/pi,()=>vinyl(16))
    parts.local(cx,cz,90+angle*180/pi,()=>vinyl(2))
  })
  for(let z=252;z<849;z+=3)box(rail,866+z*.046,12,z,.38,24,.38)
  for(const y of [3,21])for(let z=252;z<849;z+=9)
    bar(rail,[866+z*.046,y,z],[866+(z+9)*.046,y,z+9],.43)
  // The short adjustable lamps at the boulder are modeled with the
  // stone. A full-height path lantern here would obscure the display.
  for(const [x,z] of [[660,887],[413,613],[455,449]]){
    box(rail,x,4,z,.64,8,.64)
    part('disc',0xe3d4af,x,8,z,1.3,1.5,1.3)
    part('cone',0x61676c,x,9.5,z,3,1.7,3)
    ball(0x505960,x,10.4,z,.56,.32,.56)
  }
  // A short dark cap just inside the first square, below the pink flag.
  parts.seeded(403797,()=>{
    bar(rail,[403,0,797],[403,5.29,797],.121)
    part('disc',0x626051,403,4.72,797,.769,.883,.769)
    part('cone',0x2e322f,403,5.34,797,1.659,.796,1.659)
  })
  for(const [x,z] of [[396,538],[416,613],[470,244],[450,776]]){
    box(0xd6799b,x,2,z,.6,4,.6);box(rail,x,6,z,.68,4,.68);box(0xed8aa1,x,8.5,z,1,1.5,1)
  }
  for(const x of [442,460])for(const z of [686,704])box(rail,x,8,z,1.3,16,1.3)
  for(let n=0;n<7;n++){
    for(const x of [442,460])box(0x554a40,x,1+n*2.34,695,.6,1.39,18)
    for(const z of [686,704])box(0x554a40,451,1+n*2.34,z,19,1.39,.58)
  }
  box(0x675341,451,6.8,695,17,13.6,17)
  for(let j=0;j<140;j++)leaf([0xb37c43,0x8a5632,0x584328][j%3],444+rand()*14,13.47+rand(),688+rand()*14,1.24,2.47,j*2.4,1.07)
  box(0x96978c,461,7,602,17,14,19)
  box(0xdcdac9,461,.5,602,20,1,25)
  for(const z of [594,600,606,610])box(rail,452,7,z,.71,13,.34)
  bar(0x503a31,[473,2,613],[473,49,613],.83)
  parts.frame('dish',438,8.936,558,22.215,-.117,.388,.447,.637)
  parts.frame('stone-cluster',416,.14,532,34.9,.14,1.238,.176)
  parts.frame('trays',328,8.814,739.947,28.76,1.763,.941,.512,1.227)
  parts.frame('arch',799.23,18.619,876.127,55.122,-.334,.129,.256,1.036)
  // Pale blue basin, foot ring and small stone figure.
  const blue=0x84b7e2
  part('disc',blue,438,5.98,558,.418,11.96,.418)
  for(const a of [0,pi/2])box(blue,438,.371,558,8.46,.189,.207,a)
  part('disc',blue,438,12,558,5,.507,5)
  for(let n=0;n<40;n++){
    const a=n*pi/20
    box(blue,438+4.935*Math.sin(a),12.618,558+4.935*Math.cos(a),.812,1.423,.221,a)
    box(0xd5e5ec,438+4.958*Math.sin(a),13.318,558+4.958*Math.cos(a),.814,.134,.263,a)
  }
  part('water',0x98c7e4,438,12.366,558,4.813,.164,4.813)
  part('disc',rail,438,12.677,558,1.74,.443,1.74)
  part('disc',0xc7baa0,438,12.746,558,1.784,.086,1.784)
  part('disc',0x242425,438,12.916,558,1.633,.141,1.633)
  part('disc',0xb89930,438,13.239,558,.218,.664,.218)
  for(let n=0;n<7;n++)part('bud',0xd8ba37,438+.32*Math.sin(n*.897),13.584,558+.32*Math.cos(n*.897),.239,.095,.192)
  parts.seeded(438558,()=>{
    for(let k=0;k<11;k++){
      const a=k*2.399,u=Math.sin(a),v=Math.cos(a)
      part('round',k%2?0x533623:0x645449,438+u*1.131,16.509,554.24+v*1.663,.161,.071,.085)
    }
    leaf(0x7c5b35,440.912,12.482,559.534,.638,.946,1.066,1.441,'herb')
  })
  box(blue,438,14.347,554.142,3.1,3.756,1.64)
  part('disc',0xc9c5ad,438,16.34,554.24,2.228,.323,2.11)
  part('brick',0x293441,438,14.822,555.045,1.583,1.931,.236)
  for(const y of [14.32,15.163]){
    part('disc',0x18202a,438,y,555.242,.44,.34,.44,0,pi/2)
    part('disc',0x525f70,438,y,555.433,.256,.062,.256,0,pi/2)
    ball(0xb9d7e8,437.89,y+.071,555.49,.048)
  }
  part('bud',steel,434,2,573,1.65,2.3,1.417)
  part('bud',steel,434,4.9,573,1.223,1.187,1.287)
  for(const s of [-1,1]){
    part('cone',steel,434+s*.729,5.999,573,.531,1.337,.379,0,.21,s*-.168)
    part('bud',0x484942,434+s*.45,4.974,574.167,.17,.102,.066)
    part('bud',steel,434+s*.45,.339,574.284,.583,.351,.654)
  }
  for(let n=0;n<10;n++)box(rail,452,1+n*1.26,602,.5,.65,18)
  ball(rail,457,.4,376,4,3,4)
  for(let n=0;n<6;n++)box(steel,457,1.3,376,.4,.4,7,n*.55)
  // The tray hangs from the outer hook. Only the sleeve meets the pole.
  part('pole',0x323031,798,24.928,495,.536,.587,.536)
  part('pole',0x3f779a,855,4,278,3.6,10,3.6,0,pi/2)
  bar(white,[849,0,278],[849,12,278],.81)
  bar(white,[849,12,278],[855,12,278],.81)
  bar(white,[855,12,278],[855,7,278],.81)
  box(0xa5bca3,868,7,238,6,14,6);box(0xbdcebd,868,14,238,6.7,1,6.7)
  function coil(x:number,z:number,c:number,r:number,loops=1,y=.33){
    for(let k=0;k<loops;k++)for(let j=0;j<20;j++){
      const p=(a:number):[number,number,number]=>[x+(r+k*.6)*Math.cos(a),y+k*.1,z+r*Math.sin(a)]
      bar(c,p(j*pi/10),p((j+1)*pi/10),x===438?.104:.32)
    }
  }
  coil(438,558,blue,4.22,1,.22)
  part('brick',0x875c45,436,.687,563,5.485,1.53,5.326,.28,-.074)
  for(const [x,z] of [[400.6,514.5],[428.6,546.2]]){
    bar(0x372f2c,[x,0,z],[x,6.244,z],.221)
    for(const y of [2.161,5.927])part('pole',0xe59fb2,x,y,z,.282,.462,.282)
  }
  coil(846,376,rail,6.5);coil(873,248,rail,5,5)
  coil(805,539,steel,6,4);coil(670,918,post,8)
  parts.seeded(785600,()=>tableHose.draw(parts))
  parts.seeded(398852,()=>{
    tapHose.draw(parts)
    darkHose.draw(parts)
    const [x,z]=front.tap
    // White riser with a coupling, elbow and a short lever pointing
    // toward the side door. The loose hose has no visible connection.
    bar(0xebe9da,[x,.02,z],[x,7.97,z],.368)
    for(const y of [2.47,7.12,7.94])part('pole',0xeeeade,x,y,z,.437,.42,.437)
    bar(0x919894,[x,7.96,z],[x,7.98,z-1.31],.374)
    bar(0x969d96,[x,7.97,z-1.23],[x-.67,7.22,z-1.53],.32)
    bar(0x7a7e77,[x-.61,7.26,z-1.48],[x-.81,6.99,z-1.59],.387)
    bar(0x869187,[x,7.91,z-.94],[x,8.68,z-.94],.159)
    bar(0x255c9b,[x,8.61,z-.66],[x-.22,8.73,z-3.33],.174)
    box(0x2874bb,x-.17,8.75,z-2.78,.55,.207,1.568,.096,.057)
    bar(0x26afc1,[x-.39,6.57,z-.226],[x-.268,7.48,z+.47],.166)
    // The flat green cover is partly buried in the bark.
    part('disc',0x77886c,x-.88,.126,z+3.11,1.479,.245,1.479)
    part('disc',0x708163,x-.88,.243,z+3.11,1.21,.147,1.21)
    const start:XYZ=[407.04,.267,852.52],end:XYZ=[394.89,1.119,852.13]
    bar(0x333638,start,end,.191)
    bar(0x5f6158,start,[405.1,.434,852.43],.262)
    for(const u of [404.95,404.33])bar(0xbeb6a6,[u,.466,852.45],[u+.186,.454,852.46],.284)
    bar(0x2d3134,end,[393.92,1.136,852.09],.498)
    bar(0x384242,[393.91,1.16,852.09],[393.68,1.12,852.07],.564)
    // The pipe emerges from a loose patch of small leaves and white rays.
    for(let i=0;i<113;i++){
      const a=i*2.4,r=6.42*Math.sqrt(rand()),u=x+r*Math.sin(a),v=z-3.22+r*Math.cos(a)
      if(u>403.6||u<393.97||v>844.77||Math.hypot(u-x,v-z)<.87)continue
      const h=.86+rand()*4.88
      const top:XYZ=[u+.91*Math.cos(a),h,v+.97*Math.sin(a)]
      bar(0x568035,[u,0,v],top,.05,true)
      for(let j=0;j<9;j++){
        const t=j/9
        leaf([0x749239,0x41672c,0x758f34,0x629131][(j+i)%4],u+t*(top[0]-u),h*t,v+t*(top[2]-v),
          .545+rand()*.45,.815+rand()*1.34,a+j*2.408,.854+rand()*.657,'toothed')
      }
      if(i%6===4){
        part('disc',0xe8b637,...top,.173,.137,.173)
        for(let k=0;k<5;k++){
          const t=k*pi*.4+a
          part('petal',0xf3f0da,top[0]+.294*Math.sin(t),h,top[2]+.294*Math.cos(t),.155,.086,.268,t,.14)
        }
      }
    }
  })
  // The sprinkler visible between the white beds and a short stake
  // lamp on the approach from the loose squares.
  parts.seeded(349854,()=>{
    for(const [x,z,h] of [...front.sprinklers.map(([u,v])=>[u,v,5.43]),[358,939,5.73],[346,1032,6.46]]){
      part('pole',white,x,h*.144,z,.276,h*.288,.276)
      part('pole',rail,x,h*.644,z,.421,h*.712,.421)
      part('disc',rail,x,h,z,.79,.577,.79)
      part('disc',0x998e7d,x,h+.307,z,.379,.076,.379)
      part('disc',0x443e37,x,h+.359,z,.182,.042,.182)
    }
  })
  bar(0xb66d37,[874,.35,251],[878,.35,299],.26)
  // The flat line lies on the walk. Interpolate between visible stretches,
  // without assuming a connection to plumbing or the lake pump.
  parts.seeded(133315,()=>flatHose(parts))
  for(const [i,[x,z,r]] of loop.shed.approachPots.slice(0,3).entries())pot(x,0,z,r,[0x32638c,0xe6e6d8,0x879b45][i])
  for(const [x,z] of [[835,503],[836,509],[810,524],[812,534],[812,544],[809,571],[805,574]])pot(x,0,z,3.18,0x31332e)
  // Loose dark hose on the bricks, the bin and the shallow blue
  // planter just beyond the pale tower (front walk 4:05–4:32).
  const [binX,binZ,radius]=front.nurseryBin
  parts.seeded(3161055,()=>{
    const black=0x3f3d40
    parts.local(binX,binZ,-13,()=>{
      const h=12.41,band=h*.688,r=radius*.934
      part('bin',black,0,h/2,0,radius,h,radius)
      // The concentric step inside is visible from above at 4:52.
      part('pole',0x434141,0,h*.529,0,radius*.807,.42,radius*.807)
      part('pole',0x1b1a1d,0,h*.542,0,radius*.693,.234,radius*.693)
      // Raised molded panel on the path face and a handhold at the back.
      for(const s of [-1,1]){
        bar(black,[s*radius*.527,.31,radius*.575],[s*r*.692,band,r*.721],.156)
        box(black,s*1.343,h+.381,-radius*.965,.333,1.031,.464,0,-.104)
      }
      box(black,0,h+.841,-radius*.975,3.021,.33,.404)
      for(let i=-6;i<6;i++){
        const a=i*.128,b=a+.128
        bar(black,[r*Math.sin(a),band,r*Math.cos(a)],[r*Math.sin(b),band,r*Math.cos(b)],.171)
      }
    })
    // One hose doubles back across itself on the brick pad. Keep it
    // outside the solid bases, and raise only the crossing sections.
    terraceHose.draw(parts)
    const line=terraceHose.points
    bar(0x989585,line[30],line[31],.36)
    bar(0x4d8176,[351,.23,1059],[353.64,.236,1064.82],.218)
    bar(0xb5b2ad,[353.64,.236,1064.82],[354.18,.29,1065.96],.316)
    for(const k of [0,1]){
      const x=346.8+2.17*k,z=1084.2+k,h=4.27+k*.53
      bar(0x947f69,[x,0,z],[x+.24,h,z-.36],.042)
      part('box',0xec5223,x+.89,h-.727,z-.17,1.54,1.384,.055,.387,-.174,.097)
    }
  })
  const [tx,tz,tw,td]=front.blueTray
  box(0x387b9f,tx+tw/2,1.065,tz+td/2,tw,2.21,td)
  part('loam',0x473325,tx+tw/2,2.106,tz+td/2,tw-.58,.227,td-.56)
  parts.seeded(3321063,()=>{
    for(let j=0;j<41;j++)leaf(j%3?0x537b26:0x679433,tx+.652+rand()*(tw-1.34),2.185,tz+.718+rand()*(td-1.42),
      .511,.644+rand(),j*2.399,rand()*1.36,'herb')
  })

  for(const [x,z] of [[833,464],[832,479],[815,885],[824,889]]){
    box(rail,x,4,z,.18,8,.18)
    box(0x8daf2d,x+1.3,7,z,2.5,1.6,.13)
  }
  parts.seeded(132532,()=>parts.level(0,()=>shed(parts)))
  // Leave a continuous brick aisle from the potting table to the house.
  parts.local(0,-13,0,()=>{
    for(let i=0;i<3;i++){
      const z=603-i*6,h=2+i*3
      // Air slots run front to back, with a rail at each edge of the shelf.
      for(const sign of [-1,1]){
        box(rail,788,h,z+sign*2.77,14,.754,.42)
        box(rail,788+sign*6.83,h,z,.384,.754,5.73)
        for(const dz of [-2.57,2.57])box(rail,788+sign*6.61,h*.49,z+dz,.414,h,.437)
      }
      for(let k=0;k<18;k++)box(0x323633,781.527+.762*k,h+.179,z,.469,.43,5.622)
      for(let j=0;j<3;j++)pot(783+j*5,2.4+i*3,z,[2.016,2.273,1.893][(i+j)%3],0x2a2b2b)
    }
    parts.frame('racks',790.947,9.219,593.846,14.351,1.204,.766,.453,.991)
    for(let i=0;i<6;i++)pot(761+i*3.7,0,598,1.8)
    for(let i=0;i<23;i++){
      const x=798+i%4*3.814,z=589+Math.floor(i/4)*3.816
      pot(x+rand()*.38,0,z+rand()*.61,1.1+rand()*.671,0x373832)
    }
    parts.frame('nursery',801.874,4.961,594.468,13.719,.837,1.151,.418,.972)
    for(let i=0;i<30;i++)pot(777+3.12*(i%6),0,571+Math.floor(i/6)*3.1,1.52,rail)
  })
  for(const [i,[x,z,r]] of loop.shed.approachPots.slice(3).entries())pot(x,0,z,r,i%3?rail:white)
  // The spring view with the brown rabbit reveals complete double
  // hoops curving inward again at the feet. December adds tangled vines.
  const angle=Math.acos(-16/Math.hypot(14,16))
  const gate=(t:number,z:number,r=Math.hypot(14,16)): [number,number,number]=>{
    const a=angle*(2*t-1)
    return [800+Math.sin(a)*r,16+Math.cos(a)*r,z]
  }
  for(const z of [870,880])for(let i=0;i<48;i++){
    bar(rail,gate(i/48,z),gate((i+1)/48,z),.467)
    if(i%4===0)bar(rail,gate(i/48,870),gate(i/48,880),.293)
  }
  // Long canes follow each arch rail, with smaller shoots wrapping
  // round neighboring canes. Leave the bare black feet visible.
  for(let i=0;i<28;i++){
    const f=rand(),z=870+10*f,phase=rand()*2*pi
    let last=gate(0,z)
    for(let j=1;j<=41;j++){
      const t=j/41,a=phase+j*(.631+.051*i)
      const next=gate(t,z+Math.sin(a)*1.981+.437*(rand()-.5),21.44+Math.cos(a)*2.121)
      bar([0x654232,0x554034,0x806454,0x58422e][i%4],last,next,.095+rand()*.121,true)
      if(j>2&&j<40&&rand()<.284){
        const b=a+rand()*2.316,sign=i%2?1:-1
        const length=(.83+rand()*.974)*Math.sin(pi*t)
        const dry=[0x907260,0x75503c,0x816c62,0x66493a,0x96765a][i%5]
        let prev=next
        for(let k=1;k<=9;k++){
          const w=k/9,d=length*w,curve=b+2.671*w
          const tip=gate(t+sign*d*.054+Math.sin(curve)*.006*w,
            next[2]+(Math.sin(b)+Math.sin(curve)*.263)*d*5.573,21.44+Math.cos(a)*2.121+
            d*(2.55+Math.cos(curve)*1.093)+.951*w*(rand()-.5))
          bar(dry,prev,tip,.082-.044*w,true)
          if(k===4||k===7){
            const q:XYZ=[tip[0]+Math.cos(k*2.4+b)*1.294,tip[1]+1.943*rand()-.801,tip[2]+2.513*Math.sin(b+k)]
            bar(dry,tip,q,.046,true)
            const tail:XYZ=[q[0]+Math.sin(b*6)*1.3,q[1]-rand()*1.829,q[2]+1.69*Math.sin(b+k)]
            bar(dry,q,tail,.028,true)
            if(rand()<.036)leaf(0x5f7038,...tail,.521,1.364,b,1.037)
          }
          prev=tip
        }
      }
      last=next
    }
  }
}

// A folded edge with two fine seams bends along the mulch. Sample
// the same ground at both edges so the strip follows the low hollow.
function flatHose(p:Parts){
  const line=[[846,382],[842,393],[843,399],[837,415],[834,440],[828,448],[823,468],[815,490],
    [815,504],[819,514],[826,530],[834,542],[840,556],[841,567],[839,577],[838,585],[834,589],[821,591],[791,596.7],[775,598.4],[757,600.6]]
  const path=new T.CatmullRomCurve3(line.map(([x,z])=>new T.Vector3(x,0,z)))
  const section=[[-.74,.007,.41],[-.731,.113,.89],[-.643,.14,1.37],[-.59,.105,.64],
    [-.46,.13,1.13],[.13,.14,1.06],[.53,.115,1.18],[.61,.093,.677],[.706,.147,1.1],[.743,.007,.52]]
  const geometry=new T.BufferGeometry(),position:number[]=[],color:number[]=[],indices:number[]=[]
  const count=Math.ceil(path.getLength()*2.4),m=section.length
  for(let i=0;i<=count;i++){
    const {x,z}=path.getPointAt(i/count),d=path.getTangentAt(i/count)
    const crease=Math.cos(.379*i)*.17+.07*Math.sin(1.531*i)
    const shade=.761+.086*Math.sin(i*1.13)+.222*p.rand()
    for(const [j,[side,h,lum]] of section.entries()){
      const r=side*(1+.037*Math.cos(i*.818)),u=x+d.z*r,v=z-d.x*r
      const height=grade(u,v)+Math.max(.008,h+side*crease*.524+.043*Math.sin(i*.636+r*4.61))
      const c=new T.Color(0x4676b8).multiplyScalar(lum*shade*(.82+p.rand()*.31))
      position.push(u,height,v)
      color.push(c.r,c.g,c.b)
      const k=i*m+j
      if(i&&j)indices.push(k-m-1,k-1,k-m,k-m,k-1,k)
    }
    if(i%16===0)p.part('disc',0x21416f,x,.153,z,.048,.019,.057)
    if(i%13===0)p.leaf(i%3?0x795132:0x95683d,x+.8*p.rand(),.167,z,.31+.13*p.rand(),.88,p.rand()*6,1.52)
  }
  geometry.setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geometry.computeVertexNormals()
  const surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.59,side:T.DoubleSide})
  p.level(0,()=>p.place(new T.Mesh(geometry,surface),0,0,0))
}

// Some cans have just a few leaves. Others are well past the pot rim,
// with a fine, offset pair at each node and dry branches caught between.
function nurseryPlant(p:Parts,x:number,y:number,z:number,r:number,shelf:boolean){
  const {rand,bar,part,leaf}=p,turn=2.399
  const colors=[0x527031,0x79a14b,0x658b46,0x3e642a,0x699450]
  const needle=shelf&&x>791&&z<594
  const dry=shelf&&(x<785||z>598)
  const habit=rand(),small=habit<.269,thin=habit>.751
  const count=needle?4:dry?3:small?3:4
  const height=needle?5.923:dry?3.09:r*(1.47+3.927*rand())
  const center:XYZ=[x,y,z]
  for(let j=0;j<count;j++){
    const a=turn*j+habit*3.1,h=height*(.48+rand()*.69),reach=r*(.617+1.211*rand())
    const branch=(t:number):XYZ=>{
      const len=reach*(.157*t+.843*t*t)
      return [x+len*Math.sin(a),y+h*t-(needle?h*.846*t**3:0),z+len*Math.cos(a)]
    }
    const tan=dry||needle&&j===1
    let last=center
    for(let n=1;n<=6;n++){
      const end=branch(n/6)
      bar(tan?0x9c784b:thin?0x948670:0x526d33,last,end,.061-.0051*n,true)
      last=end
      if(n<2)continue
      for(const sign of [-1,1]){
        const angle=a+sign*(.949+.369*Math.sin(n*4.42))+.281*rand()
        const l=.329+rand()*.936
        if(needle){
          const q:XYZ=[end[0]+Math.sin(angle)*1.635*l,end[1]+1.118*l,end[2]+Math.cos(angle)*l*1.693]
          bar(tan?0x935129:0x787c2d,end,q,.025,true)
          for(let k=0;k<10;k++){
            const t=k*.101
            part('grass',tan?0xb76a29:0x719443,end[0]+(q[0]-end[0])*t,end[1]+(q[1]-end[1])*t,
              end[2]+(q[2]-end[2])*t,.053,.646,.825,angle+k*turn,.74+rand())
          }
        }else if(dry&&n<6){
          if(n>4)bar(0x73654a,end,[end[0]+l*Math.sin(angle),end[1]+l,end[2]+l*Math.cos(angle)],.028,true)
        }else{
          const hue=colors[(n+j)%colors.length],size=(small?1.056:thin?.896:1.163)*l
          leaf(hue,...end,(thin?.42:.684)*size,size,angle,1.19+.632*rand()-.031*n,thin?'leaf':'herb')
          if(!shelf&&!small&&n%2===0){
            const q:XYZ=[end[0]+Math.sin(a+.71*sign)*1.573*l,end[1]+l*.76,end[2]+Math.cos(a+.71*sign)*1.573*l]
            bar(0x6b7439,end,q,.029,true)
            for(let k=0;k<3;k++)leaf(colors[(k+n)%5],...q,.317,.532+rand()*.291,angle+k*turn,.543+rand(),'herb')
          }
        }
      }
    }
    if(!shelf||dry){
      const u=x+.197*Math.sin(j*5),v=z+.241*Math.cos(j*4)
      bar(0x734b30,[u,y,v],[u+.678*Math.sin(a),y+.037,v+.834*Math.cos(a)],.049,true)
    }
  }
  if(!shelf&&x>801&&x<802.33&&z>591&&z<598){
    const stake:XYZ=[x+.63,y+8.32,z+.814]
    bar(0x917451,center,stake,.097)
    bar(0xbe9b61,[x+.562,y+7.047,z+.732],[x+.971,y+8.427,z+.926],.033,true)
  }
}
