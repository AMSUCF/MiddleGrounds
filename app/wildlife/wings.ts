import * as T from 'three'
import {wingSamples} from './wing-samples'

// One half of the insect, viewed from above. The leading edge is at the
// top of the pattern. Each half has two independent overlapping membranes.
const tailed=[
  'M10 208Q146 72 465 16C480 15 485 27 479 39Q452 59 457 79Q430 94 432 115Q408 129 410 149Q385 160 385 182Q357 194 356 211Q336 215 327 236Q291 237 275 255L9 255Z',
  'M15 218Q152 177 343 199Q362 222 343 258Q314 267 322 296Q294 301 297 329Q261 328 248 370C226 409 187 493 178 477C162 462 211 393 195 370Q170 351 145 389Q114 366 96 400Q76 366 48 381Q9 330 15 218Z'
]
const shapes:Record<string,string[]>={
  tiger:tailed,spicebush:tailed,
  monarch:['M11 208C116 118 357 0 430 18C506 41 402 172 334 220Q301 247 258 260L10 252Z',
    'M17 215Q148 168 334 204C382 224 359 302 321 368Q286 423 242 440Q177 455 117 371Q25 319 17 266Z'],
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
  const colors=code==='monarch'?under&&back?['#cca475','#eed0a1']:['#ec8328','#c95a17']:
    code==='peacock'?['#e5dbd0','#fbf7f4']:code==='gulf'?under?['#91432a','#ae4b21']:['#db541b','#ee8838']:
    code==='tiger'?['#fbe6a1',under?'#f7db86':'#ffce4d']:['#100e13',under?'#48332d':'#1b181e']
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
    rim(back?68:48)
    if(!back){
      path('M202 30L490 0V160L344 208Q381 163 354 148Q298 144 279 69Z',dark)
      path('M280 92Q326 48 348 67L352 93L309 127Z','#ffa34f')
      path('M320 131Q362 85 388 120L367 148Z','#ffa54e')
      path('M22 213Q237 83 293 96L252 154L32 242Z',dark,8)
      for(const [x,y] of fore)line(y>122?249:285,y>122?151:93,x,y,6)
      path('M16 229Q205 185 406 193',dark,8)
      path('M152 114Q252 76 346 76L353 89Q239 81 155 121Z','#f0bf8a87')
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
        blue.addColorStop(0,'#80d0f200');blue.addColorStop(.67,'#8bc8dd');blue.addColorStop(1,'#74a8c600')
        c.fillStyle=blue;c.fillRect(30,206,335,208)
      }
      if(tiger){
        path('M19 250Q83 313 143 320Q250 336 320 241L304 311L185 420L40 389Z',dark)
        for(let i=1;i<7;i++){
          const [x,y,a]=bars[i]
          spot(x-6,y-5,12,6,a,'#73a9ca')
          spot(x-9,y-12,11,4,a,'#336a9a')
        }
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
      path('M12 212Q105 167 180 132L205 148L218 172L228 200L215 203L178 165L131 181Q48 201 10 230Z',cream)
      path('M233 97L258 87L265 105L282 117L292 147L319 178L314 199L292 193L281 164L262 143Z',cream)
      path('M332 64L353 57L369 85L384 103L409 124L408 152L386 143L374 117L353 101Z',cream)
      if(under){
        path('M71 183Q253 97 391 58L372 66L246 117L114 172Z','#f9ecb4')
        row([[34,211],[58,203],[85,196]],'#cf3422',5,5)
      }
    }else{
      path('M9 241Q142 216 272 217L329 229L312 245Q203 231 132 249L36 271Z',cream)
      for(let i=0;i<15;i++)spot(34+17*i,307-27*(i/14)**2,5,12,-.22,cream)
      if(under)row([[34,262],[44,283],[56,300],[78,278]],'#d83829',5,8)
    }
    for(const [x,y] of veins)line(14,223,x,y,2.1,'#49312983')
  }else if(code==='gulf'){
    // July zinnia. Broad dark wedges run in from the edge above.
    // The elongated silver mirrors belong to the folded-wing view.
    if(!under){
      const umber='#402329'
      rim(8,'#41222adc')
      if(back){
        for(const [x,y] of [[42,335],[79,354],[124,365],[173,361],[227,348],[274,326],[312,287],[339,252]]){
          const dx=x-24,dy=y-216
          path('M'+(24+.369*dx)+' '+(216+.369*dy)+'Q'+(x-.237*dx+7)+' '+(y-.275*dy)+' '+x+' '+y,umber,3.69)
          path('M'+(x-.314*dx)+' '+(y-.314*dy)+'Q'+(x-.12*dx)+' '+(y-.18*dy)+' '+x+' '+y,umber,6.9)
        }
        path('M34 317Q61 289 78 328Q102 307 124 338Q147 315 174 342Q194 305 224 325Q234 292 262 304Q270 272 300 274Q300 240 328 244',umber,8)
        for(const [x,y,a] of [[55,320,.99],[98,337,1.3],[149,346,1.5],[200,333,1.21],[241,316,.98],[283,296,.71],[317,258,.34]])
          spot(x,y,12,6,a,'#f1aa65')
        for(const [x,y,a] of [[62,259,.6],[144,288,1.19],[192,283,1.22],[235,258,.5],[267,235,.32]])spot(x,y,12,4.7,a,umber)
      }else{
        for(const [x,y,u,v] of [[479,49,344,46],[458,82,316,67],[429,117,302,94],
          [392,149,274,115],[363,181,256,149],[325,207,189,176],[285,224,146,199]]){
          path('M'+x+' '+(y-9)+' Q'+(x-31)+' '+(v-16)+' '+u+' '+v+' Q'+(x-45)+' '+(v-12)+' '+(x-13)+' '+(y+9)+' Z',umber)
          path('M13 222 Q'+(u-37)+' '+(v+6)+' '+u+' '+v,'#682813b0',1.8)
        }
        row([[177,166,.911],[249,157,.761],[311,128,.781],[338,98,.854]],umber,12,6)
        path('M255 73Q274 83 272 108L265 119L296 105L287 84L289 63Z',umber)
        path('M19 208Q98 159 209 117','#573030',4)
      }
    }else{
      const band=c.createLinearGradient(40,220,357,back?338:50)
      band.addColorStop(0,back?'#926140':'#c74220');band.addColorStop(.48,back?'#925336':'#ca4920')
      band.addColorStop(1,back?'#b77b51':'#b67853')
      c.fillStyle=band;c.fillRect(0,0,512,512)
      if(!back)path('M60 178Q189 78 313 69L267 102Q202 160 147 153Z','#d35135')
      // The reflective scales occupy irregular cells with pointed inner
      // corners, an ink border and a cool blue flash at the outer end.
      const mirror=(x:number,y:number,rx:number,ry:number,a:number)=>{
        c.save();c.translate(x,y);c.rotate(a);c.scale(rx,ry)
        const cell=new Path2D('M-1 -.19 Q-.24 -1.43 .72 -.88 Q1.12 -.37 .95 .45 L.55 .92 Q-.6 .98 -1 -.19Z')
        c.fillStyle='#371f20';c.fill(cell)
        c.scale(.878,.812)
        const silver=c.createLinearGradient(-1,-.56,.91,.67)
        silver.addColorStop(0,'#a9a6a9');silver.addColorStop(.41,'#e1e6f3')
        silver.addColorStop(.69,'#fffdf6');silver.addColorStop(1,'#afb2be')
        c.fillStyle=silver;c.fill(cell)
        c.restore()
      }
      for(const [x,y] of veins)line(9,227,x,y,2.4,'#532410cc')
      rim(7,'#3a231f')
      if(back){
        for(const [x,y,a] of [[50,297,1.24],[93,323,1.24],[142,333,1.16],[194,330,1.13],
          [243,305,.882],[286,278,.797],[311,238,.331]]){
          mirror(x,y,24,9.7,a)
          line(x+15*Math.cos(a),y+16*Math.sin(a),x+28*Math.cos(a),y+32*Math.sin(a),4,'#ecd7bd')
        }
        mirror(59,259,21,9,1.04);mirror(124,280,37,15,1.065)
        mirror(194,267,41,20,.491);mirror(257,236,30,14,.248)
        mirror(176,219,19,11,.102);mirror(96,228,43,9,.17)
      }else{
        for(const [x,y,a] of [[274,191,-.126],[317,166,-.175],[349,141,-.237],[382,114,-.338],[420,87,-.39],[446,62,-.461]])mirror(x,y,27,9,a)
        mirror(86,187,49,9,-.436);mirror(158,168,25,10,-.276);mirror(219,142,19,9,-.242)
        mirror(293,124,30,13,-.363);mirror(358,82,23,11,-.305);mirror(399,65,25,9,-.368)
      }
    }
    if(!back)for(const [x,y] of [[209,132],[238,120],[272,91]]){
      spot(x,y,14,11,-.53,dark);spot(x,y,7,5,-.53,'#fff6ee')
    }
  }else{
    const wash=c.createLinearGradient(137,220,321,330)
    wash.addColorStop(0,'#f7f4fe93')
    wash.addColorStop(1,'#ac64373f')
    c.fillStyle=wash;c.fillRect(0,0,512,512)
    rim(43,'#bf925c')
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
    if(!back){
      path('M284 141Q352 147 468 231L423 242L402 218L393 200L362 191L351 175L319 170Z','#99552482')
      row([[284,151],[321,162],[354,182],[386,203],[420,222]],'#fff3c8',7,6)
      path('M109 178Q179 184 232 171L246 188L197 182L162 200L167 177','#a37454',4)
    }else{
      row([[77,338],[127,345],[173,332],[222,308],[267,288]],'#ffebbe',9,7)
    }
    if(!back)path('M120 139Q145 150 141 165L163 170L157 184M169 128Q190 142 187 156L204 162L194 172',sepia,7)
    for(const [x,y] of veins)line(14,219,x,y,1.42,'#855c4080')
  }
  if(code==='tiger'&&!back){
    // On the narrower yellow wing the four bars also continue to the costa.
    path('M49 165L102 111L101 225Z M142 89L202 58L198 184Z M238 47L292 33L280 151Z M324 22L383 11L351 117Z',dark)
  }
  // Narrow secondary veins branch from the discal cell, with a soft
  // shaded edge on each vane. Keep scale highlights inside the silhouette.
  for(const [i,[dx,dy]] of veins.entries()){
    if(code==='zebra'&&i>5)continue
    const tx=dx*.62,ty=218+(dy-218)*.62
    const d='M'+tx+' '+ty+'Q'+(dx*.781)+' '+(ty+(dy-ty)*.61+5*Math.cos(i*8))+' '+dx+' '+dy
    path(d,'#271b233d',4.11);path(d,'#fce8be31',1.35)
  }
  rim(8)
  const shade=c.createRadialGradient(16,222,6,20,228,150)
  shade.addColorStop(0,'#36201cc9');shade.addColorStop(1,'#744d2100')
  c.fillStyle=shade;c.fillRect(0,0,512,512)
  c.restore()
  // Fine broken highlights along the grain of the scales.
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<(fine?41000:7900);i++){
    const x=(i*383.91)%512,y=(Math.sin(i*732)*1513.283+2048)%512
    c.fillStyle=i%2?'#fffae738':'#26172032';c.fillRect(x,y,1.87+.72*Math.sin(y),1.17)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshStandardMaterial({map,alphaTest:.38,side:under?T.BackSide:T.FrontSide,roughness:under&&code==='gulf'?.42:.76})
}

export function butterflyWings(code:string,fine:boolean){
  const root=new T.Group(),hinges:{pivot:T.Group,back:boolean}[]=[]
  const sample=wingSamples(code)
  for(const back of [true,false]){
    const faces=[false,true].map(under=>paint(code,back,under,fine))
    const g=new T.BufferGeometry(),pos=[],uv=[],tri=[]
    const n=fine?72:22
    for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
      const u=j/n,v=i/n,d=Math.atan2(v-.43,u)
      const camber=u*(.195*Math.cos(v*5-1.97)+.029*Math.sin(34*d)+.012*Math.cos(d*71))+.081*(u-u*u)
      pos.push((.429-v)*(code==='peacock'?5.68:4.65),camber+(back?0:.064),u*4.65)
      uv.push(u,1-v)
      const a=i*(n+1)+j
      if(i<n&&j<n)tri.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri);g.computeVertexNormals()
    const pair=new T.Group()
    const edge=new Path2D(shapes[code][+back])
    for(const mat of faces){
      if(fine)sample(mat,g,edge,back,mat.side===T.BackSide)
      const wing=new T.Mesh(g,mat)
      wing.castShadow=mat.side===T.FrontSide
      pair.add(wing)
    }
    for(const side of [-1,1]){
      const pivot=new T.Group(),wing=pair.clone()
      pivot.position.set(-.01,.785,side*.097)
      pivot.scale.z=side
      pivot.add(wing);hinges.push({pivot,back});root.add(pivot)
    }
  }
  function tilt(value:number){
    for(const {pivot,back} of hinges){
      // The overlapping wings sweep independently as they fold up.
      // The hindwing remains broad while the forewing rises to the apex.
      const folded=T.MathUtils.smoothstep(value,.24,1.48)
      const monarch=code==='monarch'
      const sweep=code==='zebra'?.617:monarch?(back?.717:.526):code==='tiger'?(back?.675:.397):
        code==='peacock'||code==='gulf'?(back?.436:.351):code==='spicebush'?(back?.573:.598):.461
      pivot.rotation.x=-pivot.scale.z*(value+(back?.029:-.015))
      const panel=pivot.children[0]
      panel.rotation.y=-value*sweep
      panel.position.x=back?-.096:0
      panel.scale.x=monarch?(back?1.032:1.173):back&&code==='gulf'?1.364:code==='peacock'?(back?1.223:1.172):code==='spicebush'?.924:1
      panel.scale.z=1+(back&&monarch?.193:code==='spicebush'?.045:.012)*folded
      if(back){
        // Keep the inner margin alongside the abdomen during the fold.
        panel.position.z=folded*(monarch?.349:code==='tiger'?.347:0)
      }
    }
  }
  return {root,tilt}
}
