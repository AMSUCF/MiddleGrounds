import * as T from 'three'
import type {Parts,XYZ} from './batch'

// Main roof with the shallow hip over the shed passage and a cross
// gable over the side door. The two visible valleys meet the lower
// ridge of the garage. The slopes behind the entrance are estimates.
export function houseRoof(){
  const vertices=[
    [601,40,577],[755,40,577],[755,40,809],[601,40,809],
    [678,96.4,628],[678,96.4,776],
    // Low eave, ridge, and the cut back toward the entrance.
    [471,40,633],[525,40,633],[678,40,633],
    [471,107.3,743],[525,107.3,743],[678,96.4,743],
    [471,40,853],[525,77,792.5],[579,40,815],[678,40,815]
  ]
  const faces=[
    [0,4,1],[1,4,5],[1,5,2],[2,5,3],[3,5,4],[3,4,0],
    [6,9,7],[7,9,10],[7,10,8],[8,10,11],
    [9,12,13],[9,13,10],[10,13,11],[13,14,11],[11,14,15]
  ]
  const geom=new T.BufferGeometry()
  // Offsets from the center of the long hip. Keep the faces flat
  // shaded so a seam is visible where the direction of fall changes.
  geom.setAttribute('position',new T.Float32BufferAttribute(
    vertices.flatMap(([x,y,z])=>[x-678,y-40,z-700]),3))
  geom.setIndex(faces.flat())
  const slopes=geom.toNonIndexed()
  slopes.computeVertexNormals()
  return slopes
}

export function sideGable({part,box,bar,beam}:Parts){
  // Looking across the lawn, the left and right rakes frame the nine
  // lights of the red door. The right rake stops above the window.
  const peak=743,run=110,rise=67.3,courses=29,step=rise/courses
  for(let i=0;i<courses;i++){
    const width=2*run*(1-(i+.5)/courses)
    const h=40+(i+.5)*step
    box(0x698da6,476.1,h,peak,2.218,step+.04,width)
    box(0x7494aa,474.94,h,peak,width,step-.093,.37,Math.PI/2,-.071)
  }
  for(const side of [-1,1]){
    const end=peak+side*run
    beam(0x493730,[471.2,106.15,peak],[471.2,38.86,end],1.97,3.1)
    beam(0x725344,[473.36,105.91,peak],[473.36,38.59,end],4.017,.69)
  }
  beam(0x6b503f,[471,107.46,743],[525,107.46,743],1.349,1.012)
  beam(0x6b503f,[525,107.46,743],[678,96.68,743],1.349,1.012)
  box(0x493d31,628.5,39.1,815,99.4,2.77,1.49)
  box(0x493d31,574.5,39.1,633,207,2.77,1.49)
  // Two distinct short pipes show above the rake from the lawn.
  for(const [x,z,r,h] of [[536,748,1.31,109.28],[560,751,1.151,117.2]]){
    bar(0x685749,[x,89,z],[x,h,z],r)
    part('pole',0x53453b,x,h,z,r*1.41,1.339,r*1.41)
  }
}

// Garden loop 19:46, front walk 0:47 and 1:12–1:33, plus the oblique
// garden photograph showing the entry. All dimensions are estimates.
export function facade({box,part,bar,beam,ball}:Parts){
  const blue=0x94b5cd,paint=0x91b0c0,cream=0xeee9dd,frame=0x392f2b,edge=0x56423a
  const slate=0x89675a
  function roof(center:number,ridge:number,run:number,fall:number,back:number,front:number){
    const slope=Math.atan2(fall,run),length=Math.hypot(fall,run)+1.4
    for(const sign of [-1,1]){
      const x=center+sign*run/2,y=ridge-fall/2,a=-sign*slope
      part('shingle',slate,x,y,(front+back)/2,length,1.34,front-back,0,0,a)
      box(0x47382f,x,y-1.24,(front+back)/2,length,1.45,front-back,0,0,a)
      box(edge,x,y-1.27,front,length+.68,3.84,1.16,0,0,a)
      box(0x795e53,x,y-.83,front+.71,length+.437,2.61,.38,0,0,a)
      box(0x48352e,x,y+.578,front+.92,length+.588,.36,.17,0,0,a)
      box(edge,center+sign*run,ridge-fall-1.64,(back+front)/2,1.27,2.83,front-back)
    }
    box(0x7c5b4f,center,ridge+.648,(front+back)/2,1.08,.58,front-back+.95)
  }
  function lap(center:number,ridge:number,run:number,fall:number,bottom:number,z:number,depth:number){
    for(let i=0;bottom+2.556*i<ridge-2;i++){
      const y=bottom+2.556*i+1.287,half=(ridge-y-1.45)*run/fall
      if(half<=0)continue
      box(paint,center,y,z-depth/2,half*2,2.582,depth)
      box(blue,center,y,z+.282,half*2,2.409,.591,0,-.066)
    }
  }
  // The rear peak is left of the nearer ridge. Its eave runs over
  // the entrance. The lower roof projects beyond the brickwork.
  box(cream,704.5,20.3,791,93,40.6,108)
  roof(695.5,86,59.5,49,773,833.5)
  lap(695.5,86,59.5,49,39,829,20)
  roof(708,80.1,51,43.5,806,849.4)
  lap(708,80.1,51,43.5,39,844.8,17)
  // Running bond terminates at the jambs and steps up the rake.
  box(0x829fb4,704.5,20.05,845.45,93,40.1,.62)
  for(let row=0;row<41;row++){
    const y=.696+row*1.391
    for(let i=0;i<26;i++){
      const left=656+i*3.85+row%2*1.925
      const x0=Math.max(left,658,708-(79.2-y)*51/43.5)
      const x1=Math.min(left+3.74,751,708+(79.2-y)*51/43.5)
      if(x1-x0<.21||(x0>685&&x1<731&&y>6))continue
      part('painted',blue,(x0+x1)/2,y,845.376,x1-x0,1.314,.97)
    }
  }
  for(const x of [685.96,730.04])box(cream,x,29,846,4,58,2.17)
  box(cream,708,41.41,846,41.7,6.13,2.12)
  function windowPane(x:number,z:number,w:number,yaw:number,double=false){
    const ct=Math.cos(yaw),st=Math.sin(yaw)
    const pos=(u:number,y:number,v:number):XYZ=>[x+ct*u+st*v,y,z-st*u+ct*v]
    box(frame,...pos(0,22.67,0),w,31.5,.68,yaw)
    const count=double?2:1
    for(let j=0;j<count;j++){
      const u=double?(j-.5)*w/2:0,width=w/count-1.63
      const lite=double?0x8f9583:0x55605e
      part('pane',lite,...pos(u,22.67,.405),width,29.41,.237,yaw)
      for(const i of [-1,1]){
        box(0x60524b,...pos(u+i*(width/2+.111),22.65,.614),.279,30.32,.19,yaw)
        box(0x665951,...pos(u,22.67+i*14.827,.666),width,.285,.255,yaw)
      }
      box(frame,...pos(u,23.556,.672),width+.55,1.248,.465,yaw)
      box(0x625955,...pos(u,22.92,.701),width+.36,.28,.8,yaw)
    }
    if(double){
      box(frame,...pos(0,22.6,.608),1.21,31.14,.62,yaw)
      box(0x71655e,...pos(.307,22.6,.959),.113,31.03,.165,yaw)
    }
    // Header bricks are set upright at the sill.
    const n=Math.round(w/1.534)
    box(0x698797,...pos(0,5.19,0),w,3.63,1.27,yaw)
    for(let i=0;i<n;i++)part('painted',blue,...pos(((i+.5)/n-.5)*w,5.19,.379),w/n-.075,3.556,1.286,yaw)
  }
  windowPane(708,846.018,40.13,0,true)
  // Inside the recess the brick bond runs perpendicular to the front
  // elevation. The last half-brick stops at the dark window return.
  box(0x88a3bc,575.548,21.5,844.5,.59,43,69)
  for(let row=0;row<31;row++)for(let j=-1;j<19;j++){
    const z=810+j*3.85+row%2*1.925
    const lo=Math.max(810.1,z),hi=Math.min(879,z+3.712)
    if(hi-lo>.18)part('painted',blue,575.595,.69+row*1.391,(lo+hi)/2,.627,1.312,hi-lo+.019)
  }
  box(cream,575.96,44,844.5,2.25,2.36,69)
  box(edge,577.91,46.2,844.5,2.98,2.31,69)
  // Three returns of the bay follow the jogs in the footprint. Carry
  // the blue sill around both corners, underneath the dark frames.
  for(const [a,b,c,d] of [[575,809.8,589,817],[589,817,622,817],[622,817,629.8,809.86]]){
    const t=Math.atan2(b-d,c-a),x=(a+c)/2,z=(b+d)/2,w=Math.hypot(c-a,d-b)
    box(cream,x-Math.sin(t)*1.2,21,z-Math.cos(t)*1.2,w+1.61,42,2.36,t)
    windowPane(x,z,w-.69,t)
    box(cream,a,20.2,b,2.77,40.4,2.77,t)
  }
  box(cream,602.4,43,814.8,58.5,9.12,13)
  box(edge,602.4,46.1,821.75,59.8,2.51,1.87)
  part('shingle',slate,602,48.76,813,60.2,1.22,19.41,0,.29)
  box(cream,642.3,19,810.33,22.4,38.32,2.67)
  box(0x542823,642.3,18.19,811.73,18.54,36.62,.45)
  box(0x933334,642.3,18.18,812.047,17.73,35.64,.684)
  for(const i of [-1,1]){
    box(0x782320,642.3+i*3.62,6.64,812.47,6.26,9.92,.286)
    box(0xaf3e37,642.3+i*3.62,6.64,812.646,5.56,9.18,.203)
    box(0x8b2a29,642.3+i*3.62,6.64,812.81,4.86,8.43,.241)
  }
  for(const [r,h,z,c] of [[5.89,11.26,812.46,0x632424],[5.61,11.09,812.68,0xa94b3c],[5.23,10.71,812.89,0x463a31],[4.93,10.35,813.013,0x5b7577]]){
    part('disc',c,642.18,23.11,z,r,.24,h,0,Math.PI/2)
  }
  for(const side of [-1,1]){
    const x=642.18+side*2.16
    bar(0x90988b,[x,13.78,813.2],[x,32.39,813.2],.057)
  }
  for(const y of [17.63,23.1,28.57]){
    const d=y===23.1?4.93:3.99
    bar(0x9eaaa1,[642.18-d,y,813.22],[642.18+d,y,813.22],.068)
  }
  for(const y of [16.96,19.33])part('disc',0x584735,649.44,y,812.68,.674,.45,.674,0,Math.PI/2)
  ball(0xa69576,649.44,16.96,813.23,.664)
  box(0x9d907c,642,.4,813.51,20,1.01,4.88)
  box(0xbba893,642,.162,816.48,23,.624,3)
  box(cream,630.32,20.78,812.2,5.44,41.56,6.64)
  for(let j=0;j<4;j++)box(blue,628.024+j*1.54,40.41,815.6,1.47,4.229,.911)
  // Brown gutter elbow and shoe on the return beside the front door.
  const drain:XYZ[]=[[628.74,46.08,821.7],[628.74,43.46,821.7],[628.74,40.11,816.2],[628.74,2.72,816.2],[628.74,1.06,818.43]]
  for(let i=1;i<drain.length;i++)beam(0x543d32,drain[i-1],drain[i],1.52,1.277)
  for(const y of [3.27,25.46,39.86])box(0x634a3d,628.74,y,816.23,1.67,.369,1.439)
  box(0x3f3129,658.22,19,845.34,1.49,38,1.409)
}
