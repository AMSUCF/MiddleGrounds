import * as T from 'three'
import {loop} from '../model'
import type {Parts,XYZ} from './batch'

// The door end of the ramp is on the fruit-tree side (+x). The two
// windows face across the short ends. The worktable is on the pool end.
// Keep all the fittings in one local frame, including the close-up lenses.
export function shed(p:Parts){
  const [x,z,d]=loop.shed.walls
  // Anchor on the corner shared by the ramp face and worktable end.
  p.local(x+d,z,90,()=>workshop(p),778.5,624.5)
  p.seeded(823597,()=>nurseryMat(p))
  p.seeded(828596,()=>nurseryEdge(p))
}

// The edge of the potting path is ragged on the side opposite the
// table. One thin, partly bare stem leans out above the rubber mat.
function nurseryEdge({bar,leaf,rand}:Parts){
  const shoot:XYZ[]=[[828.4,0,595.5],[828,3.6,595.7],[828.3,6.28,596.31],
    [828.56,9.38,596.01],[828.37,11.91,596.23],[828.1,14.06,596.14]]
  for(let i=1;i<shoot.length;i++){
    const node=shoot[i]
    bar(0x95733f,shoot[i-1],node,.116-.012*i,true)
    const a=[0,1.3,1.7,4.23,.654,1.16][i]
    const petiole:XYZ=[node[0]+1.26*Math.sin(a),node[1]+.285,node[2]+1.26*Math.cos(a)]
    bar(0xa98a42,node,petiole,.044)
    if(i!==4)leaf([0,0xcda438,0xdeb22d,0xe3b747,0,0xc9a738][i],...petiole,1.939,3.49,a,1.79+.49*rand(),'toothed')
  }
  for(let j=0;j<67;j++){
    const x=816.5+20.6*rand(),z=592.9+2.21*rand()-.149*(x-825)
    const a=j*2.4,h=1.53+rand()*5.81
    const tip:XYZ=[x+1.46*Math.sin(a),h,z+.73*Math.cos(a)]
    bar(0x655c35,[x,0,z],tip,.066,true)
    for(let k=1;k<=6;k++){
      const t=k/6
      leaf([0x455a31,0x486632,0x657b35,0x628343,0x81a047][(j+k)%5],
        x+t*(tip[0]-x),t*h,z+t*(tip[2]-z),.79+rand()*.967,1.43+rand()*2.76,
        a+k*2.39,.53+rand()*1.511,j%4?'toothed':'lance')
    }
  }
}

// Perforated rubber at the transition from pine chips to pavers. Each
// hole exposes the bark below. A few leaves have caught in the openings.
function nurseryMat(p:Parts){
  const [x,z,w,d]=loop.shed.mat
  const vertices:number[]=[],indices:number[]=[],colors:number[]=[]
  const across=16,deep=12
  for(let i=0;i<across;i++)for(let j=0;j<deep;j++){
    const u=(i+.5)*w/across,v=(j+.5)*d/deep,base=vertices.length/3
    const h=.092+p.rand()*.017,tone=.731+p.rand()*.424
    for(let k=0;k<12;k++){
      const a=k*Math.PI/6+Math.PI/4,c=Math.cos(a),s=Math.sin(a)
      const b=.5/Math.max(Math.abs(c),Math.abs(s))
      for(const [r,y,g] of [[b,h,tone],[.332,h,tone*.96],[.306,h*.73,.693],[.306,-.06,.31]]){
        vertices.push(u+c*r*w/across,y,v+s*r*d/deep)
        colors.push(g,g,g)
      }
      for(let n=0;n<3;n++){
        const t=base+4*k+n,f=base+4*((k+1)%12)+n
        indices.push(t,t+1,f,f,t+1,f+1)
      }
    }
    if(p.rand()<.19)p.part('herb',p.rand()<.2?0xb77c45:0x69402c,x+u,h+.031,z+v,.298,.614,.194,p.rand()*6.28,1.49)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({color:0x413f3c,side:T.DoubleSide,vertexColors:true}))
  mesh.name='Nursery mat'
  p.place(mesh,x,0,z)
}
function workshop(p:Parts){
  const {part,bar,beam,box,rand}=p
  const trim=0xe6e4d8,panel=0x849cb5
  const {walls,roof,ramp,table}=loop.shed
  const [left,pool,d,w]=walls,front=624.5,back=front+d
  const x=778.5+w/2,z=front+d/2
  // From the worktable and from the opposite end, the line of the
  // eave rises relative to the window trim toward the house.
  const slope=(roof[1]-roof[0])/d
  const top=(v:number)=>roof[0]+slope*(v-front)
  box(0x536575,x,roof[0]/2,z,w,roof[0],d)
  const faceBoards=18,endBoards=12
  for(let i=0;i<faceBoards;i++){
    const u=778.5+w*(i+.5)/faceBoards
    for(const v of [front,back])part('siding',panel,u,top(v)/2,v,w/faceBoards-.033,top(v),.475)
  }
  for(const s of [-1,1]){
    const u=x+s*w/2
    for(let i=0;i<endBoards;i++){
      const v=front+(i+.5)*d/endBoards
      part('siding',panel,u,top(v)/2,v,.435,top(v),d/endBoards-.032)
    }
    for(const v of [front+.52,back-.52])box(trim,u,top(v)/2,v,1.73,top(v)+.39,1.94)
    beam(trim,[u,top(front-1.82)-.37,front-1.82],[u,top(back+1.82)-.37,back+1.82],1.9,1.84)
    beam(0x665951,[u,top(front-1.82)+.68,front-1.82],[u,top(back+1.82)+.68,back+1.82],2.12,.39)
    // A second window and high vent are visible through the branches
    // when returning from the arch (loop 16:48).
    const windowZ=front+19.55
    for(const v of [-4.16,4.16])part('pane',0x323436,u+s*.53,27.9,windowZ+v,8.37,10.29,.574,s*Math.PI/2)
    for(const v of [-8.702,0,8.702])box(trim,u+s*1.2,27.9,windowZ+v,1.072,v?13.03:11.14,v?1.76:.631)
    for(const y of [22.27,33.53])box(trim,u+s*1.15,y,windowZ,1.273,1.77,19.16)
    for(const y of [22.87,32.98])box(0xbcbfb4,u+s*1.848,y,windowZ,.199,.392,16.14)
    const vent=back-6.875
    box(trim,u+s*.585,38.82,vent,.77,3.66,6.35)
    for(const side of [-1,1])for(let n=0;n<7;n++){
      box(0x6b7479,u+s*1.08,37.56+n*.419,vent+side*1.414,.283,.265,2.496,0,0,-.11*s)
    }
  }
  for(const v of [front-1.64,back+1.64])box(trim,x,top(v)-.37,v,w+2.36,1.858,1.282)
  part('shingle',0x544941,x,top(z)+.922,z,w+2.584,1.057,(d+4.01)*Math.hypot(1,slope),0,-Math.atan(slope))
  for(const v of [front,back])box(0x685444,x,1.8,v,w-.12,3.61,1.2)
  const mid=778.5+ramp[1]-pool+ramp[3]/2
  p.local(mid,650,0,()=>doors(p),804,650)
  const iron=0x86888a
  const [tx,tz,tw,td]=table
  const near=front+left+d-tx-tw,along=near+tw/2,inner=778.5+tz+td-pool
  part('galvanized',iron,inner-td/2,13.02,along,td,.837,tw)
  part('galvanized',iron,inner-.25,14.19,along,.444,2.384,tw)
  p.seeded(7620647,()=>{
    for(let i=0;i<131;i++){
      const a=rand(),x=inner-.711-(td-.891)*a*a,z=near+.5+rand()*(tw-1)
      part('petal',i%4?0x51352c:0x2d2726,x,13.453,z,.085+.062*rand(),.026,.155*rand(),rand()*6.28)
      if(i%11===4)bar(0x725e4b,[x,13.472,z],[x-.573,13.493,z+.348],.041)
    }
  })
  for(const u of [inner-td+.67,inner-.56])for(const v of [near+.72,near+tw-.72])
    box(iron,u,6.671,v,.539,13.343,.539)
  const coal=0x24252a
  function stack(x:number,z:number,r:number,count:number,lean=0,clay=false){
    const pitch=lean*.764,roll=lean*(clay?.348:.421)
    for(let i=0;i<count;i++){
      const h=r*(.862+.239*i),c=clay?i<2?0xb65231:i%3?0x704542:0x8e5251:i%7===2?0x535256:i%8===7?0x495445:coal
      const u=x+h*Math.sin(-roll),y=h*Math.cos(pitch)+r*Math.abs(Math.sin(pitch))*.618,v=z+h*Math.sin(pitch)
      part('pot',c,u,y,v,r,1.661*r,r,0,pitch,roll)
    }
  }
  for(let i=0;i<9;i++){
    const u=inner-td+2.01+(i%3)*4.119,v=near+2.981+Math.floor(i/3)*8.458
    stack(u,v,i%2?1.887:2.027,i%2?22:20,i%2?-.073:.063)
  }
  // Leaning columns of nursery cans and the smaller red clay pots sit
  // on the near end, with two emptied pots on their sides in front.
  stack(776.19,629.234,1.635,24,.185)
  stack(774.43,622.074,1.49,22,.35)
  stack(769.47,623.44,1.62,16,.417,true)
  stack(774.2,625.64,1.787,22,.436)
  stack(766.23,626.321,2.041,13,.036)
  stack(762.48,644.213,1.949,15,-.255)
  // The pale printed bands and deep rolled edges break up the
  // silhouette of the slanting stack nearest the shed corner.
  p.seeded(776629,()=>{
    for(const [h,c] of [[1.08,0xd6d7cd],[3.38,0x838689],[6.31,0x969790],[7.416,0x9ea98b]]){
      const u=774.43-.146*h,v=622.074+.261*h
      part('disc',c,u,h+.203,v,1.478,h<2?2.428:.281,1.478,0,.267,.147)
      box(0xdcdbcf,u-.128,h+.383,v-1.458,.853,.478,.066,0,.267,.147)
    }
    for(let i=0;i<9;i++){
      const a=rand(),v=618.582+2.888*rand(),h=12+rand()*8,x=783.261+5.327*rand()
      const tip:Parameters<typeof bar>[1]=[x+1.773*rand(),h,v+rand()*1.15]
      bar(0x4b3e37,[x,7.864,v],tip,.038,true)
      bar(0x453d3b,tip,[778.681+9*a,h+rand()*3,v-.774],.038,true)
    }
    part('lichen',0x998c79,765.309,1.322,623.936,6.778,2.845,2.723,.85,-1.077,.292)
    part('lichen',0xa8977d,766.441,1.366,624.521,4.797,3.722,2.562,.266,-1.346,.415)
  })
  part('pot',0xae563a,766.213,2.747,613.764,3.06,4.934,3.06,-.768,1.963)
  part('pot',coal,770.679,1.781,614.507,1.96,3.656,1.96,.221,-1.231)
  bar(0xb6ae9b,[774.261,1.936,616.893],[765.437,1.083,619.961],.461)
  // Nested terracotta, cream and green glazed pots beside the table.
  for(const [u,v,r,c] of [[761.88,621.59,2.584,0x664132],[759.62,627.4,2.03,0xd8c4a3],[762.6,652.3,2.68,0x292728]]){
    part('pot',c,u,r*.81,v,r,1.62*r,r)
    for(let n=0;n<(c===0x664132?3:1);n++)part('pot',[0xdecfad,0x7a4e32,0x6b806b][n],u,(1.64+n*.41)*r,v,
      r*(.74-.15*n),r*.883,r*(.74-.15*n),.94,.154*n)
  }
  function sack(u:number,h:number,v:number,a:number,c:number){
    part('bag',c,u,h,v,12.79,2.723,7.249,a,.046*Math.sin(v+h),.091*Math.cos(u*h))
  }
  // Separate stacks along the left edge of the ramp. Loose white
  // sacks and folded colored bags lie nearer the path on the right.
  for(let i=0;i<4;i++){
    sack(825+i%2,1.3+i*2.57,615,i*.056,[0x386454,0x644530,0x446654,0x437760][i])
    sack(825.3+Math.sin(i),1.29+i*2.487,606.74+.36*i,1.472+i*.012,[0x658577,0x674331,0x376052,0x548270][i])
  }
  sack(771.5,1.372,608.35,.164,0xa53230)
  sack(769.371,3.614,607.671,.639,0xc6bfb8)
  sack(766.342,1.441,604.64,1.782,0xf4eee4)
  sack(771.414,5.774,606.894,1.689,0xf3f1f5)
  p.seeded(785620,()=>{
    // Soft partly collapsed sacks lean against the stack of trays.
    part('bag',0x147e99,779.126,5.819,618.39,10.92,3.74,6.242,1.541,-.077,.936)
    part('bag',0x436340,779.177,1.445,606.437,10.531,2.851,6.909,.477,.233,-.13)
    part('bag',0x38584b,776.167,2.818,610.138,11.757,2.64,7.467,2.142,.171,-.219)
    part('bag',0xeae4dc,816.476,4.788,617.564,6.941,4.468,6.815,-.757,.579,-.43)
    part('bag',0x195fad,817.121,3.33,620.493,6.411,3.89,5.118,-.581,-.448,.37)
    for(let i=0;i<4;i++)box(0xa55e45,785,1.953+2.133*i,620,7.34+.273*i,2.134,5.54+i*.221)
    for(let i=0;i<4;i++){
      const h=8.603+i*.612
      box(0x292a30,785,h,620,8.876,.471,6.742)
      for(const k of [-1,1]){
        box(0x1d1e22,785,h+.27,620+k*3.433,9.18,.37,.17)
        box(0x25262b,785+k*4.44,h+.27,620,.17,.37,6.751)
      }
    }
    for(let k=0;k<5;k++)bar(0x978f83,[781.447,11.236,618.597+k*.684],[788.714,11.249,619.239+k*.793],.172)
  })
  p.frame('potting',767.875,12.09,633.078,34.23,-2.648,.289,.183,1.04)
  p.frame('store',800.428,23.76,630.117,88.4,-2.424,.193,.249,1.166)
}

function doors(p:Parts){
  const {part,bar,box,beam,rand}=p
  const x=804,trim=0xe6e4d8,panel=0x849cb5,hardware=0x777b78,shadow=0x394049
  const {doorWidth,ramp,rise,planks}=loop.shed
  const edge=doorWidth/2-.796,mount=edge+.512
  const base=4.22,top=33.11,middle=18.027
  box(0x688294,x,18.5,623.86,doorWidth-.71,29.32,.873)
  for(let i=0;i<10;i++){
    const pitch=(doorWidth-.71)/10
    part('siding',panel,x+(i-4.5)*pitch,18.5,623.44,pitch-.048,29.32,.368)
  }
  for(const dx of [-edge,0,edge])part('plank',trim,x+dx,18.668,622.96,1.614,30.51,.739)
  for(const y of [base,middle,top])part('plank',trim,x,y,622.82,doorWidth,1.631,.885)
  // Galvanized strap hinges, dark split between leaves and a single
  // dropped lever. The broad join along the bottom is weathered.
  for(const y of [11.152,25.608])box(0x5d5148,x,y,622.587,.117,12.42,.083)
  for(const s of [-1,1])for(const y of [base+.79,middle,top-.84]){
    const pin=x+mount*s
    box(hardware,pin-1.032*s,y,622.28,2.71,1.384,.191)
    part('pole',hardware,pin,y,622.07,.26,1.91,.26)
    part('galvanized',hardware,pin,y,622.021,.992,2.357,.211)
    for(const v of [-.388,.388]){
      for(const u of [1.328,0])part('disc',shadow,pin-u*s,y+v,621.893,.131,.206,.131,0,Math.PI/2)
      bar(0x51504f,[pin-.51*s,y+v,622.04],[pin-1.473*s,y,621.887],.119)
    }
  }
  box(0x9c9589,798.09,top,622.316,3.36,1.055,.164)
  box(0xe1d9c6,798.09,top,622.207,3.114,.829,.104)
  box(0x924d38,798.09,top+.178,622.119,2.621,.259,.096)
  bar(hardware,[x,middle,622.4],[x,middle,621.46],.427)
  bar(hardware,[x,middle,621.46],[x,middle-2.17,621.24],.289)
  // The plank ramp is inset on both sides of the door jambs.
  const [start,,run,width]=ramp,pitch=width/planks
  const [rear,,depth]=loop.shed.walls,sill=624.5-(start-rear-depth)
  for(let j=0;j<planks;j++){
    const u=x+(j+.5-planks/2)*pitch
    part('plank',j%2?0xbda17e:0xd1b689,u,rise/2-.274,sill-run/2,
      pitch-.139,.562,Math.hypot(run,rise),0,-Math.atan2(rise,run))
    for(const t of [.076,.91])for(const k of [-1,1])
      part('pole',0x4f4a44,u+.763*k,t*rise+.035,sill-run*(1-t),.094,.082,.094)
  }
  for(const u of [x-width/2+1,x,x+width/2-1])
    beam(0x85623f,[u,-.58,sill-run],[u,rise-.76,sill],1.746,1.16)
  for(let i=0;i<3;i++)beam(0xba9868,[826+i*1.718,.12,614+i],[819.46+i*2.3,27+rand()*5,624],1.45,.866)
}
