import type {Parts,XYZ} from './batch'

// December, at the inside corner of the paved drive. The boulder is
// flanked by two adjustable uplights and the cord for the display.
export function winter(p:Parts){
  const {bar,ball,box,part,beam,rand,leaf}=p
  const black=0x29262a,red=0xc52839,snow=0xf8f2ed,ivory=0xdfcba7,gold=0xad8145
  part('boulder',0xb7a79a,574.23,.29,964.671,6.593,4.862,5.511,.031,-.01,-.113)
  for(const [x,z] of [[566.449,962.4],[581.871,960.939],[590.1,951.15]]){
    const s=x<570?1:-1
    bar(black,[x,.03,z],[x,1.21,z],.18)
    bar(0x252328,[x,1.02,z+1.037],[x+.46*s,1.852,z-1.197],.851)
    bar(black,[x+.46*s,1.852,z-1.197],[x+.513*s,1.924,z-1.389],.91)
    bar(0x79736b,[x+.513*s,1.924,z-1.389],[x+.537*s,1.948,z-1.432],.677)
  }
  const wire:XYZ[]=[[566.47,.07,962.31],[565.67,.11,965],[566.92,.109,967.21],[570.156,.093,969.19],[574,.136,970.36],
    [580.16,.14,968.13],[581.24,.12,965.83],[581.88,.18,961]]
  for(let i=1;i<wire.length;i++)bar(black,wire[i-1],wire[i],.092)
  part('pole',0x12513a,568.419,.397,968.219,.443,3.23,.443,-.539,0,Math.PI/2)
  for(let j=0;j<13;j++){
    const x=561+rand()*3.678,z=958.134+rand()*3.48,h=2.43+rand()*2.06
    bar(0x58642f,[x,.03,z],[x,h,z],.083)
    for(let k=0;k<9;k++)leaf([0x337343,0x397338,0x4c8730][k%3],x,h*(1-k*.091),z,1.21,2.04,k*2.4+j*1.2,1.26,'leaf')
  }
  for(const [x,z] of [[566,949],[579,950]])part('rock',0x625446,x,1.41,z,5.8,3.21,3.044,.058)
  // The animals face the walk. The drooping plaid cap, long rabbit
  // ears, tall hat, striped spines and the bird's scarf read in silhouette.
  for(const [i,x] of [559.873,565.71,571.46,576.743,584.487].entries()){
    const z=[953.23,952.84,952.8,953.5,953.181][i],h=[5.32,6.531,7.483,4.658,5.304][i]
    const c=[gold,ivory,0x906940,0xb98d67,0xad592b][i]
    const trim=[0xba9957,red,0xc1ad84,0xe8c698,0x72c8da][i]
    const r=i===4?2.515:1.983
    part('raffia',c,x,(h-1)*.59,z,r,(h-1)*.62,r*.924)
    part('raffia',i===4?0x6f5b4f:c,x,h,z+.34,r*.92,i===4?1.453:1.859,1.837)
    part('raffia',i===4?0x473931:i===3?snow:ivory,x,h-.297,z+1.35,1.343,1.192,1.072)
    if(i===3)part('bud',0xf6e7d3,x,2.27,z+1.098,1.654,2.066,1.134)
    for(const s of [-1,1]){
      part('bud',black,x+s*.78,h+.082,z+2.167,.171,.19,.17)
      part('bud',snow,x+s*.78-.05,h+.146,z+2.312,.054,.058,.041)
      part('bud',i===4?black:c,x+s*.74,.553,z+.47,.588,.83,.796)
      part('raffia',i===3?ivory:c,x+s*(r-.06),h*.477,z+.751,.53,1.263,.643,.17,0,s*.174)
      if(i===1||i===2){
        const l=i===1?1.63:.797
        part('bud',c,x+s*1.124,h+1.563+l*.482,z+.219,.722,l,.56,0,0,-.186*s)
        part('bud',0xd6af9c,x+s*1.164,h+1.583+l*.538,z+.641,.41,l*.819,.18,0,0,-.186*s)
      }
    }
    if(i===4){
      part('cone',0xca8045,x,h-.03,z+2.82,.505,1.259,.518,0,Math.PI/2)
      part('cone',0x73423b,x,.87+h,z-2.1,.817,2.92,1.11,0,-.911)
    }else{
      part('bud',black,x,h-.138,z+2.372,i===3?.177:.354,.193,.212)
      for(const s of [-1,1])bar(black,[x,h-.793,z+2.332],[x+.32*s,h-.53,z+2.396],.042)
      if(i===1)box(snow,x,h-.855,z+2.292,.503,.322,.187)
    }
    if(i!==3){
      const y=h-1.489
      part('disc',trim,x,y,z+.11,r+.131,.886,r+.115,.091,.049,.104)
      beam(trim,[x+.3,y,z+r+.162],[x+1.079,y-1.927,z+r+.285],.61,.21)
    }
    if(i===0){
      part('plaid',0xca2b43,x,h+.932,z+.747,2.127,1.362,2.342)
      for(const s of [-1,1]){
        part('bud',gold,x+s*2,h+.9,z+.54,.885,.867,.619)
        part('plaid',0xb92943,x+s*1.745,h-.092,z+.883,.476,1.242,.699)
        part('bud',ivory,x+s*1.842,h-1.316,z+1.336,.243,.517,.292)
      }
      part('disc',red,x,h+.42,z+1.277,1.738,.298,1.647,0,.15)
      for(let j=-2;j<=2;j++)box(0x68172a,x+j*.568,h+.475,z+2.851-j*j*.105,.104,.263,.068,0,.17)
    }else if(i===1){
      part('raffia',0xd36979,x,h+1.24,z+.24,2.03,.973,1.771)
      for(let j=0;j<6;j++)part('disc',j%2?0xee95a6:snow,x,h+1+j*.113,z+.22,2.056-j*.052,.124,1.827-j*.039,0,-.147,.142)
      ball(0xeb8d93,x-.198,h+2.22,z,.486)
    }else if(i===2){
      part('disc',black,x,h+1.119,z+.21,2.642,.331,2.533,0,.05,.293)
      part('pot',black,x-.43,h+2.416,z+.136,2.107,2.744,2.032,0,.049,.293)
      part('disc',black,x-.825,h+3.748,z+.213,2.053,.116,1.962,0,.049,.293)
      part('disc',trim,x-.186,h+1.717,z+.218,1.913,.721,1.93,0,.04,.293)
    }else if(i===3){
      for(let k=0;k<5;k++)part('raffia',k%2?0xaa7d58:0x775541,x,h+.65+k*.231,z+.056,2.423-k*.06,1.238,2.038-k*.046)
      part('cone',red,x-.35,h+4.24,z,1.833,5.284,1.831,0,-.041,.16)
      part('disc',snow,x,h+1.919,z,2.048,.968,2.003,0,0,.071)
      part('bud',snow,x-.777,h+6.789,z-.092,.497,.567,.492)
      leaf(0x286538,x+1.12,h+2.17,z+1.41,.683,1.182,.269,.42)
      ball(red,x+1.22,h+2.36,z+1.596,.194)
    }
  }
  // Slender wire decoration rising just behind the bird.
  const wireColor=0xd9cea8
  const hoops:XYZ[]=[[580.2,9.86,1.3],[581.83,10.11,2.134],[584.04,10.337,2.329],[586.174,10.406,2.111],[587.269,10.32,1.23]]
  const at=(j:number,a:number):XYZ=>[hoops[j][0],hoops[j][1]+hoops[j][2]*Math.cos(a),949+hoops[j][2]*Math.sin(a)]
  for(let j=0;j<5;j++)for(let k=0;k<10;k++){
    bar(wireColor,at(j,k*.6283),at(j,(k+1)*.6283),.062)
    if(j<4)bar(wireColor,at(j,k*.6283),at(j+1,(k+1)*.6283),.071)
  }
  for(const s of [-1,1])for(const x of [581.1,586.1]){
    const z=949+s*1.09
    bar(wireColor,[x,.036,z],[x-.691,5.08,z],.101)
    bar(wireColor,[x-.691,5.08,z],[x,9.41,z],.147)
  }
  for(const s of [-1,1]){
    bar(wireColor,[580.31,10.18,949+s*.83],[578.634,15.36,949+s*.467],.183)
    bar(wireColor,[578.634,15.36,949+s*.467],[576.744,15.82,949+s*.187],.157)
    bar(wireColor,[578.964,15.23,949+s*.312],[579.526,16.81,949+s*.902],.134)
    part('bud',0xb36232,580.377+s*.844,10.877,950.712,1.089,.674,.324,0,0,s*.311)
  }
  for(let i=0;i<8;i++)bar(wireColor,[579.74-i*.157,11.322+i*.52,948.32],[579.86-i*.157,11.738+i*.52,949.68],.069)
  p.seeded(231292,()=>{
    for(let i=0;i<346;i++){
      const angle=i*2.399,t=Math.sqrt(rand()),x=572+Math.sin(angle)*t*15,z=962+Math.cos(angle)*t*11
      if(Math.hypot(x-574,z-965)<5.43)continue
      const size=.25+rand()*.53
      part('rock',[0x6c4433,0x815638,0x624634,0x422b21,0x875741][i%5],x,.039,z,size*.46,.126,size,6.28*rand(),.16*rand())
    }
    for(let i=-3;i<=3;i++){
      const d=.391*i
      part('pole',0x21533e,568.419+d*Math.cos(.539),.397,968.219+d*Math.sin(.539),.503,.144,.503,-.539,0,Math.PI/2)
    }
  })
  p.frame('rock',573.932,3.436,959.737,30.671,-.096,.672,.302,1.233)
}
