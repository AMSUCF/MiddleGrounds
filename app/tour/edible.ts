import {bananaHeart} from './specimens'
import type {Parts,XYZ} from './batch'

export function edibleGarden({part,bar,limb,ball,leaf,rand,frame,place,seeded}:Parts,
  bush:(x:number,z:number,r:number,colors:number[],y?:number)=>void){
  const cane=[0x5b882c,0x7caa42,0x7cab3f,0x497431]
  const green=[0x548532,0x769c3c,0x649838,0x3f7728]
  const jitter=(r:number)=>(rand()-.5)*r*2
  // The two December stands have the same rusty, overlapping cone
  // scales and undulating blades which spiral up a single cane.
  for(const [cx,cz] of [[275,1166],[344,1142]]){
    const large=cx===275
    for(let j=0;j<12;j++){
      const a=j*2.4,r=j?(large?3.98:3.34)+rand()*2.47:0
      // The flowering tip is on the outside cane. Leave open air above
      // the bracts and let the older shoots lean back over the mulch.
      const x=cx+r*Math.sin(a)+(j?0:large?5.15:-4.173),z=cz+r*Math.cos(a)+(j?0:large?1.96:-1.63)
      const h=(large?22:15)*(j?.63+rand()*.395+(j%3!==0?.41:-.218):1.034)
      const lean=large?j?-2.35:1.622:j?.273:-2.719
      const stem=(t:number):XYZ=>[x+(lean+1.76*Math.sin(t*2.1+a))*t,h*t,z+Math.cos(3.61*t+a)*t]
      for(let i=1;i<=6;i++)bar(0x6f9037,stem((i-1)/6),stem(i/6),.224)
      for(let k=0;k<13;k++){
        const f=k/12,dir=a+2.198*k+.19*Math.sin(k*2+j),len=(large?9.18:7.35)*(.862+rand()*.304)
        const tall=large&&j%3!==0
        const pitch=tall?1.914-.48*f:1.873-f*.374
        const color=cane[(k+j)%4]
        leaf(tall&&k<9?k%3?0x375823:0x45622a:color,...stem(.14+f*.813),len*.348,len,dir,pitch+.185*Math.sin(k*9+j),'spiral')
      }
      if(j%3){
        seeded(j+cx,()=>{
          leaf(j%2?0x598932:0x8ab649,...stem(.948),1.832,4.816,a+.832,.791,'spiral')
          leaf(0x9dbb49,...stem(.967),.934,3.486,a+3.115,.46,'spiral')
        })
        continue
      }
      const [u,y,v]=stem(1)
      if(!j)frame(large?'ginger':'lobed',u-(large?1.19:0),y-(large?1.56:.437),v+(large?1.7:0),large?15.396:11.645,large?1.259:-1.928,large?.441:.896,large?.646:.598,large?.772:.81,1.241)
      part('bud',0x9e683e,u,y+.965,v,.365,1.318,.371)
      for(let n=0;n<32;n++){
        const theta=n*2.399,f=n/32,d=.528*Math.sin((.224+f*.745)*Math.PI)**.774
        const color=[0x91aa37,0xa29f3a,0xa37035,0xb56644,0xbd7050][Math.floor(f*5)]
        const width=.347+.509*Math.sin((.262+.684*f)*Math.PI)
        part('sheath',color,u+d*Math.sin(theta),y-.326+f*2.573,v+d*Math.cos(theta),
          width*(1-.32*f*f),.826-.16*f,.806,theta,.204-.531*f,.06*Math.sin(n))
      }
    }
  }
  // Banana clump. The hanging maroon bract is below a long exposed stem
  // with small green fruit up against the crown (garden loop 16:03).
  for(let i=0;i<4;i++){
    const x=i?879+jitter(8):872,z=i?669+jitter(10):664,h=i?35+rand()*19:48
    bar(0x8c9454,[x,0,z],[x,h,z],2.57,true)
    for(let j=0;j<14;j++){
      const a=j*2.4,len=19+rand()*16
      const u=x+Math.sin(a)*3,v=z+Math.cos(a)*3
      bar(0x93aa4e,[x,h-10,z],[u,h+2,v],.76,true)
      part('banana',green[j%4],u,h+2,v,len*.3,len,len,a,j*.093-.3,jitter(.26))
      if(j<9)part('banana',j%2?0x775637:0xa8865a,u,h-9-j*2,v,3,12,5,a,2.65)
    }
    if(i)continue
    bar(0x727835,[x,h,z],[x-6,h-4,z],.77)
    bar(0x725836,[x-6,h-4,z],[x-6,h-21,z],.42)
    for(let k=0;k<33;k++){
      const a=k*2.4,y=h-4-Math.floor(k/11)*1.32
      const hue=[0x93a859,0x77914b,0xa0ac51,0x8d9637][k%4]
      const len=.867+.219*Math.sin(k*4.832)
      part('finger',0xf5ffe9,x-6,y,z,1,len,1,a)
      const tip:XYZ=[x-6+3.045*Math.sin(a),y+1.063*len,z+3.045*Math.cos(a)]
      part('petal',hue,...tip,.19,.172,.19)
      // A small pale corolla and a drying brown style persist on each fruit.
      for(let j=0;j<4;j++)part('ray',k%3?j%2?0x42291d:0x34211c:j%2?0xf1cfa2:0xd9957d,...tip,.34,.43,.635,j*1.57,k%3?.53:-.926)
      bar(0x573125,tip,[tip[0]+.267*Math.sin(a),y+1.257*len,tip[2]+.267*Math.cos(a)],.106,true)
    }
    for(let k=0;k<25;k++){
      const y=h-8.07-k*.475
      part('disc',k%2?0x53442f:0x49422c,x-6,y,z,.606,.245,.635,k,.137)
      part('disc',0x918462,x-6,y+.092,z,.62,.066,.65,k,.118)
    }
    frame('banana',x-6,h-15.452,z,31.396,-.683,-.447)
    place(bananaHeart(),x-6,h-19.413,z)
  }
  // Star fruit and the weeping yaupon by the drive.
  for(const [x,z,h] of [[789,724,35],[435,908,44]]){
    bar(0x684732,[x,0,z],[x,h,z],1.22,true)
    for(let j=0;j<10;j++){
      const a=j*2.4,reach=x===435?8.24:h*.37
      const u=x+Math.sin(a)*reach,v=z+Math.cos(a)*reach,top=h*(.68+rand()*.46)
      bar(0x654736,[x,h*.36,z],[u,top,v],.72,true)
      bush(u,v,x===435?5.6:h*.23,green,top-3)
      if(x===789){
        for(let k=4;k<8;k++){
          const t=k/8
          for(const s of [-1,1])leaf(green[k%4],x+(u-x)*t,h*.36+(top-h*.36)*t,
            z+(v-z)*t,1.82,4.5,a+s*1.24,1.69)
        }
        if(j%2)for(let k=0;k<2;k++){
          const t=.27+.28*k,px=x+(u-x)*t,pz=z+(v-z)*t,y=h*.36+(top-h*.36)*t-1.9
          const end:XYZ=[px+2.216,y-.163,pz+2.576],len=k?1.046:1.71
          if(j===1&&!k)seeded(231289,()=>{
            // The young fruit hang together off red pedicels just below
            // the fork. Place the five keels on each side of its long axis.
            const yaw=1.104,dx=Math.cos(yaw),dz=Math.sin(yaw)
            const pos=(u:number,v:number,w:number):XYZ=>[end[0]+u*dx+w*dz,end[1]+v,end[2]-u*dz+w*dx]
            const knot=pos(-.751,2.331,-.21)
            bar(0x674830,[px,y+1.9,pz],knot,.168,true)
            const high=pos(1.78,4.45,-.9),low=pos(4.282,-3.571,-1.563)
            const node=(a:XYZ,b:XYZ,t:number):XYZ=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
            limb(0x5e432e,knot,high,.221)
            limb(0x684436,low,high,.397)
            limb(0x543a2b,[x,h*.183,z],low,.482)
            for(const [i,[u,v,w,r,tilt]] of [[-1.336,-.047,.205,.891,-.534],[.513,-.193,.244,1.021,.429],
              [1.846,.951,-1.074,1.081,.134],[.309,1.463,-1.306,1.139,-.068],[4.113,.807,-.43,1.067,.185]].entries()){
              const len=r*1.691
              const tip=pos(u-len*Math.sin(tilt),v+len*Math.cos(tilt),w)
              const stem=pos(u-len*Math.sin(tilt)-.096,v+len*Math.cos(tilt)+.339,w-.127)
              bar(0x92502e,i<2?knot:i===4?node(high,low,.151):node(knot,high,.713),stem,.051,true)
              bar(0x9a5533,stem,tip,.047)
              part('starfruit',i<2?0xffffdc:0xe2ebc4,...pos(u,v,w),r*.957,len,r*.957,yaw,0,tilt)
              const blossom=pos(u+len*Math.sin(tilt),v-len*Math.cos(tilt),w)
              part('petal',0x765429,...blossom,.052,.063,.067)
              for(let k=0;k<5;k++){
                const a=k*1.257
                part('ray',k%2?0x5f5223:0x907429,...tip,.142,.133,.236,yaw+a,.416)
              }
            }
            const colors=[0x3f671e,0x4c7624,0x6b8f2f,0x3d7822,0x344d1b]
            for(let i=0;i<17;i++){
              const side=i%2?1:-1,a=rand()*2.3
              const reach=1.47+rand()*3.91,fall=3+rand()*5
              const root=i<2?knot:i%3?pos(1.748,4.33,-.861):pos(-1.426,3.36,-1.997)
              if(i%3===0)bar(0x654230,knot,root,.097)
              let prev=root
              for(let n=1;n<=5;n++){
                const t=n*.2
                const at:XYZ=[root[0]+dx*reach*t*side-dz*(a+.461)*t,root[1]-t*t*fall+Math.sin(t*3)*1.033,
                  root[2]-dz*reach*t*side-dx*(a+.461)*t]
                bar(0x94482f,prev,at,.037,true)
                const size=2.24+1.427*rand()
                for(const s of [-1,1])leaf(colors[(n+i)%5],...at,size*.503,size,yaw+s*1.201+rand()*.346,
                  1.473+t+.61*rand(),i<9?'wax':'leaf')
                prev=at
              }
            }
            for(let j=0;j<6;j++){
              const offset=node(high,low,.28+j*.137)
              const tip=pos(2.482-j*.97,-1.973-j*.412,-2.347)
              bar(0x60412a,offset,tip,.063,true)
              for(let k=0;k<8;k++){
                const at=node(offset,tip,.121*k)
                leaf(colors[(j+k)%5],...at,1.473,2.591+rand(),yaw+j+k*2.399,1.239+rand()*1.226,'wax')
              }
            }
            leaf(0x5b8725,...knot,1.773,3.221,yaw-1.12,1.362,'wax')
            leaf(0x729a3a,...node(knot,high,.649),1.647,2.337,yaw-1.077,1.941,'wax')
            frame('carambola',...pos(.197,.12,0),5.964,yaw+.087,.063,.538,1.049)
          })
          else{
            bar(0x6b5538,[px,y+1.9,pz],[end[0],end[1]+len,end[2]],.066)
            part('starfruit',0xffffff,...end,k?.627:.933,len,k?.627:.908,a,.122)
          }
        }
      }
      else seeded(435908+j,()=>{
        // Arch outward, then hang in loose strands from the slender fork.
        // Keep the skirt at the inside edge of both brick runs. At the
        // corner the camera can see the lamp below the bare lower twigs.
        for(let i=0;i<13;i++){
          const tx=u+jitter(1.51),tz=v+jitter(1.51)
          const length=(top-1.72)*(.37+.622*rand()),angle=a+jitter(.728)
          const dx=1.86*Math.sin(angle),dz=1.86*Math.cos(angle)
          let node:XYZ=[u,top,v]
          for(let k=1;k<=13;k++){
            const t=k/13,sway=Math.sin(1.32*j+7.9*t+i)*.39
            const tip:XYZ=[tx+dx*(1-Math.exp(-6.7*t))+sway,top-length*t*t,tz+dz*t-.43*sway]
            bar(k<4?0x554631:0x7b7655,node,tip,.099-.063*t,true)
            for(let n=0;n<2;n++){
              const q=n*.5,leafDir=angle+n*3.1416+1.54*k
              leaf([0x455d3f,0x788254,0x5d7045,0x829266][(k+i+n)%4],
                tip[0]+(node[0]-tip[0])*q,tip[1]+(node[1]-tip[1])*q,tip[2]+(node[2]-tip[2])*q,
                .28+rand()*.199,.735+rand()*.562,leafDir,1.791+rand()*.94,'wax')
            }
            // Short side sprays turn outward from the old hanging stems.
            // Leave some bare ends and a clear lower edge along the bricks.
            if(k>=5&&k<13&&k%3===i%3){
              const phi=angle+(k%2?1.52:-1.37)
              const px=Math.max(425.3,tip[0]+1.376*Math.sin(phi))
              const pz=Math.min(918.52,tip[2]+1.376*Math.cos(phi))
              const drop=1.92+1.73*Math.sin(i*1.313+j*4.79+k*.557)**2
              const twig:XYZ=[px,tip[1]-drop,pz]
              bar(0x726443,tip,twig,.042,true)
              for(let n=1;n<=6;n++){
                const s=n/6
                leaf([0x486234,0x657950,0x728552,0x889361][(n+i)%4],
                  tip[0]+(px-tip[0])*s,tip[1]-drop*s,tip[2]+(pz-tip[2])*s,
                  .323,.82+.431*Math.cos(n*3.21)**2,phi+2.4*n,1.878+.151*n,'wax')
              }
            }
            node=tip
          }
        }
      })
    }
  }
  // Small purple fruit in rings around the canes, then the berries beyond the arch.
  for(let j=0;j<7;j++){
    const a=j*2.4,u=882+Math.sin(a)*10,v=778+Math.cos(a)*11,h=12+rand()*14
    bar(0x695032,[882,0,778],[u,h,v],.21,true)
    for(let k=4;k<=10;k++){
      const t=k/10,px=882+(u-882)*t,pz=778+(v-778)*t
      for(const s of [-1,1]){
        const angle=a+s*1.38,tip:XYZ=[px+1.181*Math.sin(angle),h*t+.28,pz+1.181*Math.cos(angle)]
        bar(0x80553e,[px,h*t,pz],tip,.071,true)
        leaf(green[k%4],...tip,3.034,6.354,angle,2.029+.263*Math.sin(k),'toothed')
      }
      if(!j&&k===8)frame('beautyberry',px,h*t,pz,8.296,.381,-.236,.553,.793)
      for(let i=0;i<36;i++){
        const theta=i*2.4,d=.469+jitter(.089)
        const lift=.51*(2*i/35-1)+jitter(.077)
        const r=d*(1-.492*(lift/.621)**2)
        const dx=Math.sin(theta),dz=Math.cos(theta)
        const f:XYZ=[px+r*dx,h*t+lift,pz+r*dz]
        part('drupe',[0x651060,0x762172,0x411336,0x792478][i%4],...f,.199,.183,.201)
        if(!j)seeded(811*k+i,()=>{
          bar(0x68422d,[px,h*t,pz],f,.038,true)
          part('petal',0x42142b,f[0]+dx*.194,f[1],f[2]+dz*.194,.032,.025,.033,theta)
        })
      }
    }
  }
  for(const [x,z] of [[890,924],[880,943],[871,961],[856,984]]){
    bush(x,z,11,[0x648571,0x5c7d6b,0x759071])
    for(let i=0;i<6;i++){
      const u=x+jitter(6),v=z+jitter(6),h=12+rand()*10
      bar(0x70543f,[x,0,z],[u,h,v],.22,true)
      for(let j=0;j<7;j++)leaf(0x6e927c,u,h-j*.62,v,1.8,3.1,j*2.4,1.02)
      if(i%3===0)for(let j=0;j<5;j++)ball(0xeee6d5,u+jitter(.85),h-.44,v+jitter(.82),.34,.54,.34)
    }
  }
}
