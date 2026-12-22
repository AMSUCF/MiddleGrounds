import * as T from 'three'

// One half of the insect, viewed from above. The leading edge is at the
// top of the pattern. Each half has two independent overlapping membranes.
const tailed=[
  'M10 208Q146 72 465 16C480 15 485 27 479 39Q452 59 457 79Q430 94 432 115Q408 129 410 149Q385 160 385 182Q357 194 356 211Q336 215 327 236Q291 237 275 255L9 255Z',
  'M15 218Q152 177 343 199Q362 222 343 258Q314 267 322 296Q294 301 297 329Q261 328 248 370C226 409 187 493 178 477C162 462 211 393 195 370Q170 351 145 389Q114 366 96 400Q76 366 48 381Q9 330 15 218Z'
]
const shapes:Record<string,string[]>={
  tiger:tailed,spicebush:tailed,
  monarch:['M11 208C116 118 357 0 430 18C506 41 402 172 334 220Q301 247 258 260L10 252Z',
    'M17 215Q148 172 342 212C359 241 325 339 270 371Q241 396 210 397Q165 417 130 403Q34 400 17 266Z'],
  zebra:['M11 210C114 153 356 19 441 44Q519 61 454 125C369 207 238 231 146 245L8 252Z',
    'M15 216Q247 168 315 213Q339 254 244 310Q140 374 63 334Q12 309 15 216Z'],
  gulf:['M11 210C162 125 381 1 449 34Q502 58 453 94Q427 103 428 124Q393 130 392 150Q362 158 364 180Q331 184 325 204Q278 232 232 244L10 254Z',
    'M16 212Q204 168 326 206Q345 228 333 253Q311 260 312 288Q292 291 277 320Q253 314 229 346Q203 340 173 360Q145 350 119 364Q96 340 72 346Q19 325 16 212Z'],
  peacock:['M11 209C124 116 212 113 282 137Q399 154 464 227Q468 243 435 246Q421 260 395 261Q372 276 344 270L277 287L14 246Z',
    'M14 218Q255 194 339 256Q313 260 308 295Q272 284 265 319Q235 306 223 337Q189 326 179 349Q145 337 128 367Q107 339 77 356Q47 335 25 344Z']
}
const fore=[[478,46],[457,79],[432,115],[410,149],[385,182],[356,211],[327,236],[274,255]]
const hind=[[348,232],[335,272],[311,313],[282,342],[220,380],[155,394],[94,405],[45,390]]
const dark='#211b21',pale='#fff6cf'
function paint(code:string,back:boolean,under:boolean,fine:boolean){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=fine?640:320
  const c=canvas.getContext('2d')!
  c.scale(canvas.width/512,canvas.width/512)
  c.lineJoin='round';c.lineCap='round'
  const edge=new Path2D(shapes[code][+back])
  const path=(d:string,color:string,w=0)=>{
    const p=new Path2D(d)
    if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke(p)}
    else{c.fillStyle=color;c.fill(p)}
  }
  function spot(x:number,y:number,rx:number,ry:number,a:number,color:string){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  const line=(x:number,y:number,u:number,v:number,w:number,color=dark)=>path('M'+x+' '+y+'L'+u+' '+v,color,w)
  c.save();c.clip(edge)
  const ground=c.createLinearGradient(29,228,385,130)
  const colors=code==='monarch'?under&&back?['#edd4ac','#f8ce8c']:['#ef8e32','#e47724']:
    code==='peacock'?['#e2d2be','#fcf8ef']:code==='gulf'?under?['#8d4026','#b46232']:['#e46a22','#ffad53']:
    code==='tiger'?['#ffedaa','#f2c457']:['#16121a',under?'#49362f':'#29232c']
  colors.forEach((a,i)=>ground.addColorStop(i,a))
  c.fillStyle=ground;c.fillRect(0,0,512,512)
  function rim(w:number,col=dark){c.strokeStyle=col;c.lineWidth=w;c.stroke(edge)}
  function row(points:number[][],col:string,rx:number,ry:number){
    for(const [x,y,a=0] of points)spot(x,y,rx,ry,a,col)
  }
  const veins=back?hind:fore
  const bars=back?[[321,239,0],[303,272,.44],[278,302,.58],[241,327,.76],[197,343,1],[148,351,1.25],[101,360,1.5],[60,353,1.7]]:
    [[451,43,-.53],[433,75,-.35],[409,107,-.3],[385,139,-.26],[362,169,-.16],[336,195,-.13],[303,217,-.07],[264,234,.1]]
  if(code==='monarch'){
    rim(back?62:43)
    if(!back){
      path('M202 30L490 0V160L344 208Q381 163 354 148Q298 144 279 69Z',dark)
      path('M280 92Q326 48 348 67L352 93L309 127Z','#ffa34f')
      path('M320 131Q362 85 388 120L367 148Z','#ffa54e')
      path('M22 213Q237 83 293 96L252 154L32 242Z',dark,8)
      for(const [x,y] of fore)line(y>122?249:285,y>122?151:93,x,y,6)
      line(16,229,406,193,8)
      row([[308,63],[337,49],[364,41],[392,33],[420,32],[447,43],[439,71],[419,98],[397,128],[377,150],[350,177],[327,200],[303,219]],pale,6,6)
      row([[354,79],[375,65],[404,61],[391,92],[418,83],[387,108],[364,162],[339,190]],pale,10,7)
    }else{
      path('M14 219Q169 199 210 253Q212 305 153 304Q67 290 14 230Z',dark,8)
      for(const [x,y,u,v] of [[200,242,365,232],[208,257,335,278],[199,282,317,326],[178,300,278,383],[148,303,202,418],[87,280,133,419],[21,228,64,369]])line(x,y,u,v,8)
      for(let i=0;i<=16;i++){
        const a=i*.153
        for(const r of [0,1])spot(181+(156-15*r)*Math.cos(a),228+(169-15*r)*Math.sin(a),7-r,4.6,a+1.571,pale)
      }
    }
  }else if(code==='tiger'||code==='spicebush'){
    const tiger=code==='tiger',cream=tiger?'#ffdf88':'#d4e6da'
    if(tiger){
      rim(back?78:65)
      if(!back){
        for(const d of ['M68 143L108 121L100 230Z','M148 98L195 62L200 187Z','M242 55L288 33L285 151Z','M330 32L375 17L354 113Z'])path(d,dark)
      }else path('M8 188L41 219Q52 281 98 362L43 409Z',dark)
    }
    if(back){
      if(!tiger&&!under){
        const blue=c.createRadialGradient(44,218,104,51,218,263)
        blue.addColorStop(0,'#80d0f200');blue.addColorStop(.72,'#90c4d6');blue.addColorStop(1,'#74a8c600')
        c.fillStyle=blue;c.fillRect(30,206,335,208)
      }
      path('M217 345L239 359L180 497L164 454Z',dark)
      for(const [i,[x,y,a]] of bars.entries()){
        if(under&&!tiger&&i!==3)spot(14+(x-14)*.65,221+(y-221)*.65,13,9,a,'#ef9234')
        if(under||tiger)spot(14+(x-14)*.8,221+(y-221)*.8,12,8,a,'#5687ac')
        if(i===0||i===7||under)spot(x,y,12,9,a,'#ee8a31')
        else spot(x,y,13,10,a,cream)
      }
      row([[340,246],[316,287,.45],[289,318,.7],[237,355,.8],[153,377,1.2],[99,381,1.3],[57,373,1.67]],cream,5,12)
    }else{
      row(bars,cream,12,8)
      if(!tiger)for(const [x,y,a] of bars)spot(x*.86,y-13,under?7:4,4,a,cream)
    }
    for(const [x,y] of veins)line(18,220,x,y,tiger?2.7:2,tiger?dark:'#211c27ba')
  }else if(code==='zebra'){
    const cream='#ffeaa0'
    if(!back){
      path('M0 213L178 123L253 228L208 222L162 155L0 238Z',cream)
      path('M231 76L254 76L340 189L318 195Z',cream)
      path('M338 50L360 39L447 144L426 146Z',cream)
    }else{
      path('M9 256Q189 193 354 227L336 248Q216 225 8 277Z',cream)
      for(let i=0;i<15;i++)spot(34+17*i,307-27*(i/14)**2,5,12,-.22,cream)
      if(under)row([[49,276],[66,271],[85,265]],'#d83829',5,8)
    }
    for(const [x,y] of veins)line(14,223,x,y,2.1,'#49312983')
  }else if(code==='gulf'){
    if(!under){
      for(const [x,y] of back?[[107,264],[156,285],[218,278],[257,262],[294,247]]:[[163,157],[213,175],[275,161],[332,122],[370,93]])
        spot(x,y,5.7,3.9,-.27,dark)
    }
    const marks=back?[[66,307,.85],[107,332,.92],[163,338,1.3],[215,326,1.12],[259,296,.84],[293,272,.59],[311,238,.18]]:
      [[267,192,-.15],[307,169,-.18],[346,145,-.28],[380,117,-.4],[417,92,-.42],[445,66,-.44]]
    const core=back?[[66,244],[138,280],[206,256],[256,231],[180,225],[107,269]]:
      [[110,179],[164,179],[222,142],[297,125],[352,100],[389,78]]
    for(const [x,y] of veins)line(9,227,x,y,under?3:1.3,'#532410bc')
    for(const [x,y,a] of marks){
      spot(x,y,back?19:34,10,a,dark)
      spot(x,y,back?14:29,6,a,under?'#f4efe5':'#ffbb72')
    }
    for(const [x,y] of core){
      const a=Math.atan2(y-220,x)
      spot(x,y,under?29:7,under?11:5,a,dark)
      if(under)spot(x,y,26,9,a,'#f8f7f4')
    }
    if(!back)for(const [x,y] of [[209,132],[238,120],[259,129]]){
      spot(x,y,14,11,-.53,dark);spot(x,y,7,5,-.53,'#fff6ee')
    }
  }else{
    rim(30,'#bf925c')
    const sepia='#603f2e'
    const scallops=back?'M19 326Q47 300 76 339Q105 313 128 347Q161 316 179 333Q196 303 223 320Q235 288 265 300Q274 270 308 278Q311 238 339 242':
      'M215 128Q229 165 254 131Q267 170 297 135Q310 176 338 154Q340 195 377 177Q374 213 408 200Q410 225 443 223L462 245'
    for(let i=0;i<2;i++){
      c.save();c.translate(back?0:-i*24,back?-i*17:i*21)
      path(scallops,sepia,12);path(scallops,'#eac58d',6);c.restore()
    }
    for(const [x,y] of back?[[120,309],[220,288]]:[[274,210]]){
      spot(x,y,back?10:15,back?9:13,0,'#f9edd0')
      spot(x,y,back?7:11,back?6:10,0,dark)
    }
    if(!back)path('M120 139Q145 150 141 165L163 170L157 184M169 128Q190 142 187 156L204 162L194 172',sepia,7)
    for(const [x,y] of veins)line(14,219,x,y,1.42,'#855c4080')
  }
  if(code==='tiger'&&!back){
    // On the narrower yellow wing the four bars also continue to the costa.
    path('M49 165L102 111L101 225Z M142 89L202 58L198 184Z M238 47L292 33L280 151Z M324 22L383 11L351 117Z',dark)
  }
  rim(7)
  const shade=c.createRadialGradient(16,222,6,20,228,150)
  shade.addColorStop(0,'#36201cc9');shade.addColorStop(1,'#744d2100')
  c.fillStyle=shade;c.fillRect(0,0,512,512)
  c.restore()
  // Fine broken highlights along the grain of the scales.
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<(fine?31000:6300);i++){
    const x=(i*383.91)%512,y=(Math.sin(i*732)*1513.283+2048)%512
    c.fillStyle=i%2?'#fffae732':'#2617202a';c.fillRect(x,y,2.24,1.21)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshStandardMaterial({map,alphaTest:.38,side:under?T.BackSide:T.FrontSide,roughness:.7})
}

export function butterflyWings(code:string,fine:boolean){
  const root=new T.Group(),hinges:T.Group[]=[]
  for(const back of [true,false]){
    const faces=[false,true].map(under=>paint(code,back,under,fine))
    const g=new T.BufferGeometry(),pos=[],uv=[],tri=[]
    const n=fine?30:17
    for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
      const u=j/n,v=i/n,d=Math.atan2(v-.43,u)
      const camber=u*(.172*Math.cos(v*5-1.97)+.032*Math.sin(35*d))
      pos.push((.429-v)*(code==='peacock'?5.68:4.65),camber+(back?0:.064),u*4.65)
      uv.push(u,1-v)
      const a=i*(n+1)+j
      if(i<n&&j<n)tri.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri);g.computeVertexNormals()
    const pair=new T.Group()
    for(const mat of faces){
      const wing=new T.Mesh(g,mat)
      wing.castShadow=mat.side===T.FrontSide
      pair.add(wing)
    }
    for(const side of [-1,1]){
      const pivot=new T.Group(),wing=pair.clone()
      pivot.position.set(-.01,.785,side*.097)
      pivot.scale.z=side
      pivot.add(wing);hinges.push(pivot);root.add(pivot)
    }
  }
  function tilt(value:number){
    for(const pivot of hinges){
      pivot.rotation.x=-pivot.scale.z*value
      pivot.children[0].rotation.y=-value*(code==='zebra'?.635:.57)
    }
  }
  return {root,tilt}
}
