import type {Parts} from './batch'

// Double doors on the path end. The adjoining window and steel worktop
// are on the narrower passage between the shed and the side of the house.
export function shed(p:Parts){
  const {part,bar,beam,box,rand}=p
  const trim=0xe6e4d8,panel=0x849cb5,hardware=0x777b78,shadow=0x394049
  const w=51,d=51,x=804,z=650,front=624.5
  box(0x536575,x,17,z,w,34,d)
  for(let i=0;i<17;i++)box(panel,804,34.12+i*.697,624.77,50.61-i*3.06,.772,1.008)
  for(let i=0;i<17;i++){
    const h=34.02+11.98*(1-Math.abs(i-8)/8)
    part('siding',panel,x+(i-8)*3,h/2,front,2.962,h,.475)
    for(const s of [-1,1])part('siding',panel,x+s*25.5,16.8,z+(i-8)*3,.429,33.6,2.96)
  }
  for(const s of [-1,1]){
    for(const v of [625,675])box(trim,x+s*25.2,17.35,v,1.87,34.88,1.822)
    box(trim,x+s*26.347,34,z,1.724,2.56,56.46)
    part('shingle',0x564849,x+s*14.41,39.78,z,32.95,1.531,59,0,0,-s*.425)
    for(const end of [620.6,679.4]){
      beam(trim,[x,46.05,end],[x+s*29.38,32.698,end],1.224,2.114)
      beam(0x605149,[x,47.09,end],[x+s*29.38,33.708,end],1.316,.793)
    }
  }
  part('shingle',0x50443c,x,46.351,650,2.28,1.43,59.34)
  box(0x685444,x,1.8,624,50,3.61,1.2)
  box(0x688294,x,18.19,623.86,24.62,28.89,.873)
  for(let i=0;i<8;i++)part('siding',panel,793.48+i*3,18.19,623.44,2.931,28.81,.368)
  for(const dx of [-12.11,0,12.11])part('plank',trim,x+dx,18.37,622.96,1.614,30.06,.739)
  for(const y of [4.3,18.23,32.47])part('plank',trim,x,y,622.82,25.85,1.631,.885)
  for(const s of [-1,1])for(const y of [5.3,18.23,31.56]){
    box(hardware,x+11.53*s,y,622.28,2.71,1.384,.191)
    part('pole',hardware,x+12.717*s,y,622.07,.26,1.91,.26)
    for(const v of [-.33,.33])part('disc',shadow,x+10.691*s,y+v,622.12,.076,.087,.076,0,Math.PI/2)
  }
  p.seeded(622018,()=>{
    // Dark split between the leaves. The upper and middle hinges
    // have pins, square straps and dark fasteners through the trim.
    for(const y of [11.22,25.38])box(0x5d5148,804,y,622.587,.117,12.418,.083)
    for(const s of [-1,1])for(const y of [5.3,18.23,31.56]){
      part('galvanized',hardware,804+12.714*s,y,622.021,.992,2.357,.211)
      for(const u of [11.386,12.711])for(const v of [-.388,.388])
        part('disc',0x3f3937,804+u*s,y+v,621.893,.131,.206,.131,0,Math.PI/2)
      bar(0x51504f,[804+12.206*s,y-.411,622.04],[804+11.241*s,y,621.887],.119)
      bar(0x51504f,[804+12.206*s,y+.411,622.04],[804+11.241*s,y,621.887],.119)
    }
    box(0x9c9589,798.09,32.58,622.316,3.36,1.055,.164)
    box(0xe1d9c6,798.09,32.58,622.207,3.114,.829,.104)
    box(0x924d38,798.09,32.758,622.119,2.621,.259,.096)
  })
  bar(hardware,[804,18.36,622.4],[804,18.24,621.46],.427)
  bar(hardware,[804,18.24,621.46],[804,16.07,621.24],.289)
  // Ramp from grade to the door sill with visible gaps and paired nails.
  const run=16.913,rise=3.88
  for(let j=0;j<9;j++){
    const u=793.024+2.738*j
    part('plank',j%2?0xbda17e:0xd1b689,u,rise/2-.148,622.51-run/2,
      2.562,.562,Math.hypot(run,rise),0,-Math.atan2(rise,run))
    for(const t of [.076,.91])for(const k of [-1,1])
      part('pole',0x4f4a44,u+.76*k,t*rise+.145,622.51-run*(1-t),.081,.062,.081)
  }
  for(const u of [792.4,804,815.6])
    beam(0x85623f,[u,-.5,605.617],[u,3.1,622.44],1.746,1.16)
  for(let i=0;i<3;i++)beam(0xba9868,[822+i*1.86,.12,614+i],[817+i*3,24+rand()*6,624],1.45,.866)
  // Double light, meeting rail and louvered vent on the side.
  for(const v of [644.82,653.18])part('pane',0x323436,778,23.15,v,8.37,10.06,.574,-Math.PI/2)
  for(const v of [640.17,649,657.83])box(trim,777.3,23.15,v,1.072,v===649?11.14:13.46,v===649?.631:1.78)
  for(const y of [17.372,28.928])box(trim,777.35,y,649,1.273,1.832,19.48)
  box(trim,777.915,29,666,.77,5.46,6.61)
  for(let n=0;n<8;n++)box(0x6b7479,777.42,27.22+n*.516,666,.283,.345,5.6,0,0,.11)
  const iron=0x86888a
  part('galvanized',iron,770,12.62,647,14,.837,29)
  part('galvanized',iron,776.7,14.12,647,.444,2.474,29)
  p.seeded(7620647,()=>{
    for(let i=0;i<131;i++){
      const a=rand(),x=776.3-13.194*a*a,z=633+rand()*28
      part('petal',i%4?0x51352c:0x2d2726,x,13.052,z,.085+.062*rand(),.026,.155*rand(),rand()*5)
      if(i%11===4)bar(0x725e4b,[x,13.089,z],[x-.573,13.109,z+.348],.041)
    }
  })
  for(const u of [763.67,776.16])for(const v of [633.28,660.72])box(iron,u,6.36,v,.539,12.72,.539)
  const coal=0x24252a
  function stack(x:number,z:number,r:number,count:number,lean=0,clay=false){
    const pitch=lean*.537,roll=lean*(clay?.287:.479)
    for(let i=0;i<count;i++){
      const h=r*(.862+.239*i),c=clay?i<2?0xb65231:i%3?0x704542:0x8e5251:i%7===2?0x535256:i%8===7?0x495445:coal
      const u=x+h*Math.sin(-roll),y=h*Math.cos(pitch)+r*Math.abs(Math.sin(pitch))*.618,v=z+h*Math.sin(pitch)
      part('pot',c,u,y,v,r,1.661*r,r,0,pitch,roll)
    }
  }
  for(let i=0;i<9;i++){
    const u=765.96+(i%3)*4.182,v=636.73+Math.floor(i/3)*8.594
    stack(u,v,i%2?1.887:2.027,i%2?18:16,i%2?-.073:.063)
  }
  // Leaning columns of nursery cans and the smaller red clay pots sit
  // on the near end, with two emptied pots on their sides in front.
  stack(776.19,629.234,1.635,22,.305)
  stack(776.183,625.184,1.469,22,.274)
  stack(772.632,625.927,1.537,14,.376,true)
  stack(770.362,630.128,1.983,17,.194)
  stack(766.241,631.189,1.961,9,.16)
  stack(760.48,649.213,1.922,18,-.173)
  // The pale printed bands and deep rolled edges break up the
  // silhouette of the slanting stack nearest the shed corner.
  p.seeded(776629,()=>{
    for(const [h,c] of [[1.08,0xd6d7cd],[3.38,0x838689],[6.31,0x969790],[7.416,0x9ea98b]]){
      const u=776.183-.131*h,v=625.184+.147*h
      part('disc',c,u,h+.203,v,1.478,h<2?2.428:.281,1.478,0,.147,.131)
      box(0xdcdbcf,u-.128,h+.383,v-1.458,.853,.478,.066,0,.147,.131)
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
  part('pot',0xae563a,769.213,2.747,622.167,3.06,4.934,3.06,-.768,1.963)
  part('pot',coal,774.379,1.781,621.272,1.96,3.656,1.96,.221,-1.231)
  bar(0xb6ae9b,[769.261,3.015,618.893],[762.437,1.083,624.961],.461)
  // Nested terracotta, cream and green glazed pots beside the table.
  for(const [u,v,r,c] of [[764,627,2.605,0x6a4332],[759,632,2.425,0xe0d8c2],[760,644,2.51,0x2e3031]]){
    part('pot',c,u,r*.81,v,r,1.62*r,r)
    for(let n=0;n<3;n++)part('pot',[0xdecfad,0x7a4e32,0x6b806b][n],u,(1.64+n*.41)*r,v,
      r*(.74-.15*n),r*.883,r*(.74-.15*n),.94,.154*n)
  }
  function sack(u:number,h:number,v:number,a:number,c:number){
    part('bag',c,u,h,v,12.79,2.723,7.249,a,.046*Math.sin(v+h),.091*Math.cos(u*h))
  }
  for(let i=0;i<4;i++)sack(822+i%2,1.3+i*2.57,615,i*.056,[0x386454,0x644530,0x446654,0x437760][i])
  for(let i=0;i<3;i++)sack(774+Math.sin(i),1.33+i*2.39,615,.18-i*.28,[0xa93b31,0x539285,trim][i])
  sack(766.644,1.37,614,1.25,trim)
  sack(777.173,5.321,619.264,-.386,0xd2c7b8)
  p.seeded(785620,()=>{
    // Soft partly collapsed sacks lean against the stack of trays.
    part('bag',0x147e99,779.126,5.819,618.39,10.92,3.74,6.242,1.541,-.077,.936)
    part('bag',0x436340,782.177,1.772,613.32,9.587,3.271,6.909,.261,.233,-.317)
    sack(771.368,4.39,613.25,-.097,0xe4e1df)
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
  // Weedy stems between the paver edge and the wall.
  for(let i=0;i<12;i++){
    const x=755.3+rand()*1.828,z=624.344+rand()*25.81
    const h=4+rand()*(z<634?5:13)
    bar(0x776d40,[x,0,z],[x+1.634,h,z-.941],.108,true)
    for(let k=0;k<16;k++){
      const t=.083+.061*k
      const c=i===1&&k%2?0xb99d37:k%2?0x67912e:0x526344
      p.leaf(c,x+t*1.634,t*h,z-t*.941,.617+rand()*.739,1.331+rand()*2.472,k*2.4+i,1.289+rand()*.93,'leaf')
    }
  }
  p.frame('potting',768.254,9.381,634.086,29.831,-2.629,.336,.183,1.04)
  p.frame('store',794.728,19.141,632.917,73.642,-2.521,.206,.249,1.166)
}
