import type {Parts} from './batch'

// Double doors on the path end. The adjoining window and steel worktop
// are on the narrower passage between the shed and the side of the house.
export function shed(p:Parts){
  const {part,bar,beam,box,rand}=p
  const trim=0xe6e4d8,panel=0x859fb2,hardware=0xa2a7a2,shadow=0x394049
  const w=51,d=51,x=804,z=650,front=624.5
  box(0x536575,x,17,z,w,34,d)
  for(let i=0;i<17;i++)box(panel,804,34.12+i*.697,624.77,50.61-i*3.06,.772,1.008)
  for(let i=0;i<17;i++){
    const h=34.02+11.98*(1-Math.abs(i-8)/8)
    part('plank',panel,x+(i-8)*3,h/2,front,2.962,h,.475)
    for(const s of [-1,1])part('plank',panel,x+s*25.5,16.8,z+(i-8)*3,.429,33.6,2.96)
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
  for(let i=0;i<8;i++)part('plank',panel,793.48+i*3,18.19,623.44,2.931,28.81,.368)
  for(const dx of [-12.11,0,12.11])part('plank',trim,x+dx,18.37,622.96,1.614,30.06,.739)
  for(const y of [4.3,18.23,32.47])part('plank',trim,x,y,622.82,25.85,1.631,.885)
  for(const s of [-1,1])for(const y of [5.3,18.23,31.56]){
    box(hardware,x+11.53*s,y,622.28,2.71,1.384,.191)
    part('pole',hardware,x+12.717*s,y,622.07,.26,1.91,.26)
    for(const v of [-.33,.33])part('disc',shadow,x+10.691*s,y+v,622.12,.076,.087,.076,0,Math.PI/2)
  }
  bar(hardware,[804,18.36,622.4],[804,18.24,621.46],.427)
  bar(hardware,[804,18.24,621.46],[804,16.07,621.24],.289)
  // Ramp from grade to the door sill with visible gaps and paired nails.
  const run=15.42,rise=3.88
  for(let j=0;j<9;j++){
    const u=793.024+2.738*j
    part('plank',j%2?0xbb9d73:0xd1b689,u,rise/2-.187,622.51-run/2,
      2.645,.562,Math.hypot(run,rise),0,-Math.atan2(rise,run))
    for(const t of [.076,.91])for(const k of [-1,1])
      part('pole',0x4f4a44,u+.76*k,t*rise+.145,622.51-run*(1-t),.081,.062,.081)
  }
  for(const u of [792.4,804,815.6])
    beam(0x85623f,[u,-.5,607.32],[u,3.1,622.44],1.746,1.16)
  for(let i=0;i<3;i++)beam(0xba9868,[822+i*1.86,.12,614+i],[817+i*3,24+rand()*6,624],1.45,.866)
  // Double light, meeting rail and louvered vent on the side.
  for(const v of [644.82,653.18])part('pane',0x323436,778,21.82,v,8.37,11.77,.574,-Math.PI/2)
  for(const v of [640.17,649,657.83])box(trim,777.3,21.7,v,1.072,v===649?13:15.59,v===649?.631:1.78)
  for(const y of [14.75,28.84])box(trim,777.35,y,649,1.273,1.832,19.48)
  box(trim,777.915,29,666,.77,5.46,6.61)
  for(let n=0;n<8;n++)box(0x6b7479,777.42,27.22+n*.516,666,.283,.345,5.6,0,0,.11)
  const iron=0x565a59
  box(iron,770,12.62,647,14,.837,29)
  box(iron,776.7,14.12,647,.444,2.474,29)
  for(const u of [763.67,776.16])for(const v of [633.28,660.72])box(iron,u,6.36,v,.539,12.72,.539)
  for(let i=0;i<9;i++)for(let j=0;j<4;j++){
    const u=762.8+(i%3)*4.65,v=636+Math.floor(i/3)*8.59
    part('pot',i===1?0x48504b:0x202425,u,2.36+2.3*j,v,2.495,4.611,2.495)
    for(let n=0;n<4;n++)part('disc',0x323635,u,3.94+j*2.3-.41*n,v,2.466,.194,2.466)
  }
  // Nested terracotta, cream and green glazed pots beside the table.
  for(const [u,v,r,c] of [[759,644,3,0x6a4332],[759,637,2.3,0xe0d8c2],[759,652,2.51,0x2e3031]]){
    part('pot',c,u,r*.81,v,r,1.62*r,r)
    for(let n=0;n<3;n++)part('pot',[0xdecfad,0x7a4e32,0x6b806b][n],u,(1.64+n*.41)*r,v,
      r*(.74-.15*n),r*.883,r*(.74-.15*n),.94,.154*n)
  }
  function sack(u:number,h:number,v:number,a:number,c:number){
    part('brick',c,u,h,v,12.71,2.614,7.24,a)
    for(const s of [-1,1])part('petal',c,u+s*5.7*Math.cos(a),h,v-s*5.7*Math.sin(a),1.58,1.12,3.657,a)
    box(0x977f5b,u,h+1.31,v,5.71,.071,3.38,a)
  }
  for(let i=0;i<4;i++)sack(822+i%2,1.3+i*2.57,615,i*.056,[0x386454,0x644530,0x446654,0x437760][i])
  for(let i=0;i<3;i++)sack(774+Math.sin(i),1.33+i*2.39,615,.18-i*.28,[0xa93b31,0x539285,trim][i])
  sack(767,1.37,620,1.14,trim)
  box(0xad694c,785,4.41,620,8.27,8.88,6.16)
  for(let i=0;i<5;i++)box(0x262526,785,9.17+i*.42,620,8.67,.373,6.46)
  for(const v of [632,628,624]){
    part('pot',0x242526,763,2.6,v,2.7,5.29,2.7)
  }
  p.frame('potting',767,10.65,639,30.921,-2.956,.329,.425)
  p.frame('store',803,20.5,641,74.6,-2.601,.194,.26)
}
