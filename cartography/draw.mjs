import {mkdirSync,copyFileSync} from 'node:fs'
import sharp from 'sharp'
import {writeFileSync,readFileSync} from 'node:fs'
import * as site from './plot.mjs'
const {edge,deck,house,drive,pool,patio,trail,walk,zones,places,groups}=site
const refs=Object.fromEntries(('APA aesculus-pavia|CAM callicarpa-americana|CAF canna-flaccida|CAE crinum-americanum|FS forestiera-segregata|HPA hamelia-patens|HCC hibiscus-coccineus|IV ilex-vomitoria|IVP ilex-vomitoria|IVS ilex-vomitoria|IPA illicium-parviflorum|IHG itea-virginica|MCA muhlenbergia-capillaris|MYFR myrcianthes-fragrans|PNO phyla-nodiflora|RAU rhododendron-austrinum|RC rhododendron-canescens|SREC serenoa-repens|SBA spartina-bakeri|TD taxodium-distichum|TK thelypteris-kunthii|TDA tripsacum-dactyloides|VOBO viburnum-obovatum|ZP zamia-integrifolia|BTB bignonia-capreolata').split('|').map(r=>r.split(' ')))
const plants=readFileSync('cartography/legend.txt','utf8').trim().split('\n').map(line=>{
const [code,q,name,latin,spec]=line.split('|')
return {code,name,latin,spec,quantity:Number(q)||null,unclear:q==='?',optional:q==='v',profile:refs[code]?'https://www.fnps.org/plant/'+refs[code]:null}})
for(const g of groups)if(!plants.some(p=>p.code===g.code)||g.points.some(pt=>!pt.every(Number.isFinite)))throw Error(g.id)
writeFileSync('app/garden.json',JSON.stringify({version:1,crs:{source:'Upright drawing, origin at top left, x right and y down',unitsPerFoot:4.9,scaleEstimated:true,transform:'For Y-up meters, X=(x-615)*0.3048/4.9, Y=elevation, Z=(y-699)*0.3048/4.9. Unknown elevations and plant dimensions are null.'},...site,plants}))
console.log(plants.length,plants.filter(p=>p.optional).length)
if(process.argv.includes('--data'))process.exit()
let seed=83432
const u=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296), rnd=(n=1)=>u()*n, vary=(n=1)=>(u()*2-1)*n, pick=a=>a[Math.floor(rnd(a.length))], f=x=>Math.round(x*10)/10, A=Math.PI*2,{cos,sin}=Math
const pt=(x,y)=>f(x)+' '+f(y), pal=s=>s.split(' ').map(c=>'#'+c)
let svg='',defs=''
const SCALE=+process.env.DETAIL||3
const path=(d,c='none',s='none',w=.7,a=1)=>svg+='<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" fill-opacity="'+a+'" stroke-opacity="'+a+'"/>'
const round=(x,y,r,c,s='none',w=.5,a=1)=>svg+='<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" fill-opacity="'+a+'" stroke-opacity="'+a+'"/>'
const rect=(x,y,w,h,c,s='none',sw=.65,rx=0)=>svg+='<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" rx="'+rx+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+sw+'"/>'
const start=(x,y,a=0,opacity=1)=>svg+='<g opacity="'+opacity+'" transform="translate('+pt(x,y)+') rotate('+f(a)+')">'
const end=()=>svg+='</g>'
function blob(x,y,r,amt=.16,n=14,sy=1){
let p=[],a=rnd(1)
for(let i=0;i<n;i++){const t=i*A/n,rr=r*(1+vary(amt)+.07*sin(3*t+a)+.05*sin(5*t));p.push([x+rr*cos(t),y+sy*rr*sin(t)])}
const mid=i=>pt((p[i%n][0]+p[(i+1)%n][0])/2,(p[i%n][1]+p[(i+1)%n][1])/2)
return 'M'+mid(0)+p.map((_,i)=>'Q'+pt(...p[(i+1)%n])+' '+mid(i+1)).join('')+'Z'}
const line=(d,s,w=1,a=1)=>path(d,'none',s,w,a)
const gradient=(id,colors,x2='85%',y2='100%')=>{defs+='<linearGradient id="'+id+'" x2="'+x2+'" y2="'+y2+'">'+pal(colors).map((c,i,arr)=>'<stop offset="'+i/(arr.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';return 'url(#'+id+')'}
const clip=(id,d)=>{defs+='<clipPath id="'+id+'"><path d="'+d+'"/></clipPath>';svg+='<g clip-path="url(#'+id+')">'}
function pattern(id,w,h,draw){
let base=svg;svg='';draw();defs+='<pattern id="'+id+'" patternUnits="userSpaceOnUse" width="'+w+'" height="'+h+'">'+svg+'</pattern>';svg=base;return 'url(#'+id+')'}
const ink='#514d39',dark='#374d34',light='#f6efda'
const paving=pattern('block',36,24,()=>{for(let i=0;i<4;i++)for(let j=-1;j<=3;j++)rect(12*j+6*(i%2),6*i,11.8,5.9,pick(pal('ccc7b4 c5c1b2 ded6be dcd4c2 d1cdbf')),'#a8a294',.32,.55)})
const wood=pattern('timber',16,36,()=>{for(let i=0;i<4;i++){rect(4*i,0,4,36,pick(pal('c5925f d2a477 d4a47b b88358')),'#795d43',.55);round(4*i+2,3,0.4,ink);line('M'+pt(4*i+2,7)+'l.3 19','#996d4b',.4)}})
const tile=pattern('roof',20,16,()=>{for(let i=0;i<4;i++)for(let j=-1;j<3;j++)rect(10*j+5*(i%2),4*i,10,4,pick(pal('d7c9af d1bea5 d3c3ad cdbfae dccfb7')),'#ab9b87',.3)})
const dissolve=pattern('mulch',46,51,()=>{rect(0,0,46,51,'#b89b6d');for(let i=0;i<100;i++)line('M'+pt(rnd(46),rnd(51))+'l'+pt(vary(3),vary(4)),pick(pal('8d7858 d4bc92 99805f cbb381')),rnd(.55)+.28)})
const lawn=gradient('lawn','97b571 d3d991 b6cc7f c4d48e','65%','80%')
const surface=gradient('water','318e91 7ec5b2 51ada9 91d4c7')
const lake=gradient('lake','79bfbe 9ccfca 83c4c1 b4d8c1','5%','100%')
const street="M155 1291 Q391 1130 583 1086Q759 1035 971 1036"
line(street,'#cfc7b4',4);line(street,'#fffbec',2)
start(0,32);line(street,'#b2ac9e',55,.55);line(street,'#e2dfd4',52);line(street,'#f4f0e4',46);end()
start(0,64);line(street,'#bab5a8',1.4);end()
const shore='M95 103Q210 144 302 105C405 53 441 85 471 118C529 169 534 187 605 218C670 244 708 230 777 243C840 251 864 200 885 161C931 99 986 168 1021 152'
const waterArea=shore+'V-125H100Z'
path(edge,lawn,ink,1.8)
clip('yard',edge)
for(let i=0;i<2900;i++)path(blob(180+rnd(740),90+rnd(1180),4+rnd(28),.45,9),pick(pal('fcf1b5 81994b dcec8d 469256 fafcc6')),'none',0,.08)
for(let i=0;i<10500;i++){
const x=200+rnd(716),y=145+rnd(1106)
line('M'+pt(x,y)+'l1 2 .4 -3',pick(pal('577031 fff2a7 719044 fffbb9')),rnd(.75)+.3,.46)}
path(zones[2].path,'#738d45',ink,.8)
path(zones[5].path,'#9ead5d',ink,.7)
path('M252 962Q347 942 350 985L291 1085L225 1104Z',dissolve,ink)
path('M490 125Q575 220 540 257Q490 315 577 353L615 388L518 515L486 549L413 504L394 313Z','#92a762',ink)
path('M614 360Q837 310 782 454L792 533Q798 546 903 540L920 621H696L663 433L611 434Z','#899a56',ink)
path('M427 542L476 544L475 785L410 779Q380 730 427 698Z',dissolve)
path('M751 576Q803 603 875 569V806L854 869H734Z',dissolve,ink)
path('M851 563L882 548L898 950L834 942L833 814H849Z','#c5ae79',ink,.55)
path('M569 803L749 811Q838 824 774 935C745 979 661 956 610 981L565 1013Z',dissolve,ink)
path('M559 935C626 953 618 900 650 929C685 983 730 933 719 909C696 862 647 925 599 884L550 852Z','#8eab62',ink)
path('M649 955Q733 989 779 902Q783 982 649 955Z','#7a9345',ink)
path('M694 995C756 969 846 985 872 1012L915 942L920 1050L676 1078Z','#b4c578')
path('M230 1126Q279 1035 410 1055L393 1160L194 1270Z','#d2d681')
path('M308 790L412 789L406 933Q367 940 348 965L257 963Z','#abbe69')
path('M414 659Q441 659 437 685C429 719 378 722 418 761L452 783Q333 784 351 704Z','#adc673',ink)
const stepping='M405 786C352 782 320 729 365 672M354 977Q366 939 406 933'
line(trail,'#6c6f47',23);line(trail,'#f1dfb6',20);line(trail,'#d9bd8c',15)
line('M484 325L564 321M444 479L521 531M356 984L355 1057H311','#7a765f',20)
line('M484 325L564 321M444 479L521 531M356 984L355 1057H311','#eed9ac',17)
line(stepping,'#786953',15);line(stepping,'#efdcb7',13)
svg+='<path d="'+stepping+'" stroke-width="9" stroke-dasharray="9 3" stroke="#af9d82" fill="none"/>'
path(drive,paving,ink,1.3)
path("M461 984H368V1037H348V1067H292V1087H353V1056H371V997H461Z",paving,ink)
path("M477 879H425V920H477Z M563 881L629 817L669 815V941H559Z",dissolve,ink)
for(let [x,y] of [[590,917],[616,920],[641,918],[642,893],[643,867],[643,842]])rect(x-13,y-11,24,21,'#e6dcc0','#7e7765',1,1)
line(walk,'#6e5e46',16);line(walk,'#d6ba90',14)
svg+='<path d="'+walk+'" fill="none" stroke="#eee2ca" stroke-width="9" stroke-dasharray="8 3"/>'
end()
path(waterArea,lake)
clip('waves',waterArea)
for(let i=0;i<1500;i++){let x=305+rnd(710),y=-100+rnd(370);line('M'+pt(x,y)+'q'+pt(vary(6),10)+' '+pt(vary(4),rnd(32)),pick(['#efffee','#e9fcff','#498d95']),.3+rnd(2),.29)}
for(let i=0;i<180;i++)path(blob(350+rnd(660),rnd(260),9+rnd(39),.5),pick(['#f9fff9','#37978a']),'none',0,.09)
end()
line(shore,'#698976',9,.34);line(shore,light,3,.84)
const dock='M702 331L702 201L727 200L728 98L655 89L660 39L811 59L809 153L761 151L762 170L741 190L741 260L722 260L722 331Z'
start(-4,4,0,.34);path(dock,'#374837');end()
path(dock,wood,ink,1.4)
for(let [x,y] of [[660,42],[658,88],[730,98],[810,61],[807,149],[763,57],[761,152],[731,169],[705,206],[714,254]]){round(x,y,3,'#6d5837',ink);round(x+1,y-1,2,'#ebc996')}
path("M758 52L815 58L811 161L754 153Z",'#a39d86',ink,1.7)
path("M758 52L815 58L786 85L783 126L754 153Z",'#d1c2a1',ink)
line("M758 52L786 85L815 58M783 126L811 161",ink,1)
path(deck,wood,ink,1.6)
rect(660,353,24,35,wood,ink)
for(let i=0;i<4;i++)line('M'+pt(659,354+i*9)+'h26',ink,1.2)
path(patio,paving,ink,1.6)
line('M511 497L511 453L578 387L760 390L759 548','#5d624e',3)
path(pool,surface,ink,10);line(pool,'#f7efd6',7);line(pool,'#3c8887',1)
clip('pool',pool)
for(let i=0;i<220;i++)line('M'+pt(550+rnd(145),451+rnd(76))+'q-2 5 1 12','#ffffed',rnd(1.65),.38)
line('M562 454Q601 481 566 511M568 447Q612 487 574 518M576 445Q617 478 580 523','#f9f9db',2,.7)
end()
round(700,518,21,'#f2e5c7',ink,1.3);round(700,518,17,surface,'#2e7975',2)
round(700,518,12,'none','#fdf5df',1.1)
for(let i=0;i<2;i++){rect(690+i*22,405,14,31,'#715f45',ink,1,2);rect(691+i*22,406,12,28,'#f8f4dd',ink,.4,1);for(let j=0;j<4;j++)rect(691+i*22,408+j*7,12,2,'#75998b')}
round(536,528,12,'#fff9e3',ink)
for(let i=0;i<8;i++)line('M536 528l'+pt(12*cos(i*A/8),12*sin(i*A/8)),'#a8986c',.55)
function roof(d,inner,hip,shade){
start(-6,8,0,.32);path(d,'#314431','#354129',5);end()
path(d,'#e9dfcf',ink,3)
path(d,tile)
path(shade,'#615b54','none',0,.42);path(inner,'#fff9d9','none',0,.43)
line(hip,'#705f51',3);line(hip,'#f5e5c7',1)
line(d,'#5b5047',2.3);line(d,'#ffefd8',.92)}
roof(house,'M476 548L654 551L597 628H553Z M725 582H751V845L678 776V628Z M575 879V806L524 759V830Z','M476 548L553 628H678L724 581M654 551L597 628M678 628V776L751 845M678 776L621 817M678 776L750 845M476 879L524 830L575 879M524 830V759L476 711M524 759L553 628M524 759H678M524 759L575 806','M476 548L553 628L524 759L476 711Z M524 759H678L752 845H659V808H629L621 817H585L575 806Z M476 711L524 759V830L476 879Z')
for(const [x,y,w,h] of [[528,597,20,14],[709,728,19,20],[492,801,14,18]]){
rect(x-2,y+1,w+2,h+1,'#695f4d');rect(x,y,w,h,'#ded2c0',ink,.7);rect(x+2,y+2,w-4,h-4,'#71857a',ink,.8);line('M'+pt(x+w/2,y)+'v'+h,light,1)}
rect(753,584,87,94,paving,ink)
rect(755,593,9,28,wood,ink);rect(780,582,51,13,wood,ink)
roof(places.find(p=>p.id==='shed').path,'M778 625H829L805 649H778Z','M778 625L804 649L829 625M804 649V653L779 676M804 653L829 676','M779 676L804 653L829 676Z')
for(let y of [712,750]){
rect(782,y-11,50,25,'#675238',ink)
rect(784,y-11,46,22,'#aa7949',ink)
rect(786,y-9,42,18,'#6e4d32',ink)
rect(833,y-11,14,22,wood,ink)}
line("M748 676V795M474 778V874M575 812V876",'#4e422a',4);line("M748 676V795M474 778V874M575 812V876",'#cb9963',2)
round(398,708,13,'#cbb998',ink,1);round(398,708,10,surface,ink);round(398,708,6,'#e0dac6',ink);round(398,708,3,'#629e97',ink)
for(let [x,y] of [[741,937],[754,929],[760,915],[706,911],[590,985],[575,995],[422,1019],[429,1032],[424,743],[417,749]]){
const d=blob(x,y,6,.39,7)
start(-1,2);path(d,'#524736');end();path(d,'#b9b2a0',ink);path(blob(x+1,y-1,4,.25,6),'#d3cdb7')}


// Fine and broad pigment granulation, with a dry brush fade beyond the drawing.
mkdirSync('outputs/v2',{recursive:true})
const W=900*SCALE,H=1525*SCALE
const noise=[2,6,18,55,170].map(k=>{let nx=Math.ceil(W/k)+2,ny=Math.ceil(H/k)+2,arr=Float32Array.from({length:nx*ny},()=>vary(1));return (x,y)=>{x/=k;y/=k;let i=~~x+nx*~~y,s=x%1,t=y%1;return (arr[i]*(1-s)+arr[i+1]*s)*(1-t)+(arr[i+nx]*(1-s)+arr[i+nx+1]*s)*t}})
async function paint(name,ground=false){
let xml='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="100 -125 900 1525" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs+'</defs>'+svg+'</svg>'
console.log('Painting',name,Math.round(xml.length/1000),'KB')
svg=''
let bytes=await sharp(Buffer.from(xml),{unlimited:true}).ensureAlpha().raw().toBuffer();console.log("texture",name)
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
let i=4*(x+y*W);if(bytes[i+3]<1)continue
let n1=noise[0](x,y),n2=noise[1](x,y),n3=noise[2](x,y),n4=noise[3](x,y),n5=noise[4](x,y)
let v=n1*7+n2*6+n3*5+n4*10+n5*11+vary(8)
if(!ground)v*=1.25
for(let c=0;c<3;c++)bytes[i+c]=Math.max(0,Math.min(255,bytes[i+c]+v))
let margin=Math.min(x/SCALE, (W-x)/SCALE, y/SCALE*.65,(H-y)/SCALE)
if(ground&&margin<125)bytes[i+3]*=Math.min(1,Math.max(0,(margin+12*n3+13*n4+7*n5-21)/60))
}
await sharp(bytes,{raw:{width:W,height:H,channels:4}}).rotate(90).webp({quality:90,alphaQuality:95,effort:3}).toFile('outputs/v2/'+name+'.webp')
}
await paint('ground',true)
const greens=[
pal('254837 416744 729251 a0b65e c5ca73 e3dba2'),
pal('23473b 3a654f 618763 87ab77 b6c987 e2e7aa'),
pal('40552f 5b7837 87a246 b2bc54 d4d878 f8eba4'),
pal('284634 496639 6b8a41 8fa348 b1c56a d5df94'),
pal('234337 355e51 548465 83a579 a5c185 cbe3b9'),
pal('394f3a 506d4d 728467 97a77c bac99c f1dfc4')]
function bush(x,y,r,p,bloom=null){
const big=r>24
const d=blob(x,y,r,.22,big?58:27)
start(-r*.21,r*.24,0,.43);path(d,'#273621','#304033',r*.12);end()
path(d,p[1],p[0],big?1.25:.72)
for(let j=0;j<(big?29:13);j++){
let a=j*2.4,rr=r*Math.sqrt(j/(big?30:14))*.88,px=x+rr*cos(a),py=y+rr*sin(a)
let c=Math.min(4,Math.max(1,Math.floor(2.5+(px-x-py+y)/r+vary(1.24))))
path(blob(px,py,r*(big?.29:.38),.44,big?25:14),p[c],p[c-1],.37,.83)
}
if(big){
for(let i=0;i<13;i++){
let t=A*i/13+vary(.22),a=t+.3,u=x+cos(t)*r*.45,v=y+sin(t)*r*.45
line('M'+pt(x,y)+'Q'+pt(u,v)+' '+pt(x+cos(a)*r*.83,y+sin(a)*r*.8)+'M'+pt(u,v)+'l'+pt(r*.34*cos(t-.4),r*.34*sin(t-.4)),p[0],1.25,.75)}
}
for(let j=0;j<(big?125:28);j++){
let t=rnd(A),a=Math.sqrt(u())*.99,px=x+r*a*cos(t),py=y+r*a*sin(t),b=r*(.14+rnd(.13))*(big?.71:1.08)
let c=Math.min(5,Math.max(1,Math.floor(3.15+.73*(cos(t)-sin(t))+vary(1.8))))
path(blob(px,py,b,.47,big?16:8),p[c],p[Math.max(0,c-2)],big?.45:.22,.8)
if(j%2==0)line('M'+pt(px-b,py)+'q'+pt(b*.6,-b)+' '+pt(b*1.6,-b*.6),p[Math.min(5,c+1)],big?1:.56,.75)
}
for(let i=0;i<(big?215:26);i++){
let t=rnd(A),rr=r*Math.sqrt(u()),px=x+rr*cos(t),py=y+rr*sin(t)
line('M'+pt(px,py)+'l'+pt(rnd(1.4)+.3,-rnd(2)-.25),pick([p[5],p[2],p[0],p[4]]),rnd(1.2)+.3,.8)}
if(bloom)for(let j=0;j<Math.max(4,r*.81);j++){
let a=rnd(A),b=r*Math.sqrt(u())*.88
flower(x+cos(a)*b,y+sin(a)*b,Math.min(3.2,r*.18)*(.6+rnd(.75)),bloom)}
}
function flower(x,y,r,c){
path(blob(x-.3,y+.45,r*1.18,.4,9),'#593424','none',0,.61)
path(blob(x,y,r,.59,12),c,'#6f422a',.22)
round(x+.3*r,y-.4*r,r*.55,'#fff4c0','none',0,.56);round(x,y,.31*r,'#fcc141')}
function palm(x,y,r,p,bloom){
round(x-1.5,y+1.8,r*.85,'#233623','none',0,.5)
for(let i=0;i<22;i++){
let a=i*2.39,v=r*(1.27-i*.03)*(.78+rnd(.38)),b=a+.26
let t=pt(x+cos(a)*v,y+sin(a)*v)
path('M'+pt(x,y)+'Q'+pt(x+cos(a-.35)*v*.7,y+sin(a-.35)*v*.7)+' '+t+'Q'+pt(x+cos(b)*v*.84,y+sin(b)*v*.84)+' '+pt(x,y),p[i%5],p[0],.42)
line('M'+pt(x,y)+'L'+t,p[5],.46,.75)}
if(bloom)for(let i=0;i<5;i++)flower(x+vary(r*.68),y+vary(r*.68),rnd(1.9)+1.5,bloom)
}
function grass(x,y,r,p,tuft){
path(blob(x-2,y+2,r*.87,.23),p[0],'none',0,.4)
for(let j=0;j<36;j++){
let t=j*2.4,rr=r*(.29+rnd(.9)),dx=cos(t)*rr,dy=sin(t)*rr
line('M'+pt(x,y)+'q'+pt(dx*.67+2,dy*.43-2)+' '+pt(dx,dy),pick(p),.5+rnd(1.35),.92)
if(tuft&&j%2===0)line('M'+pt(x+.54*dx,y+.54*dy)+'l'+pt(dx*.72,dy*.72),pick(tuft),1.5+rnd(1.4),.92)}}
const bloom={HCC:'#ee473a',CAF:'#ffd044',IH:'#8c72d5',IHG:'#fffbe7',ZP:null,RC:'#f590ab',RAU:'#fa923e',CHS:'#d33f59','CJ/CS':'#ef90ac',VOBO:'#f7f1ce',MYFR:'#fff4cf',PNO:'#f3e6ff',ZA:'#f9f5e8',TV:'#bb89d8',HPA:'#e65720',CAM:'#ae5abb',BFY:'#ffd034',SCA:'#ffffdb',JSP:'#fa9222',CEG:'#f78d9c',CN:'#fff7e6',CAA:'#ffd23d',PAU:'#869fef',ASO:'#ffe546',RDJ:'#bc263b',SUC:'#e78450',BGR:'#b199ed',VM:'#53689b',VSB:'#5254ae',DV:'#fdfae2',CAE:'#fffbe7',ZZ:null}
const pink=pal('f1bbb5 d98c94 e0ac9a f7c4b1 df8294')
for(let i=0;i<150;i++){
let x=423+rnd(473),y=x<550?(x-435)*.73+115:x<680?(x-550)*.37+197:x<816?244:-.77*(x-816)+250
y+=vary(12)
if(x>692&&x<749)continue
grass(x,y,4+rnd(8),pick(greens),null)}
for(let i=0;i<55;i++){
let x=476+rnd(402),y=x<550?(x-434)*.7+62:x<681?(x-550)*.37+158:x<816?208:-.77*(x-816)+220
if(x>687&&x<765)continue
y+=vary(15);round(x,y,3+rnd(2),pick(greens[1].slice(2,5)),dark,.55);if(i%4==0)flower(x,y,2.5,'#fffadc')}
for(let i=0;i<16;i++)bush(887+(i/6),444+i*13,11+vary(2),greens[i%3])
for(let i=0;i<44;i++){let x=247+rnd(132),y=1076+rnd(122);if((x-246)*.5+y>1213||y<1115-(x-247)*.34)continue;grass(x,y,10+vary(4),greens[2],i%4==0?pink:null)}
for(let i=0;i<210;i++){let x=232+rnd(157),y=1076+rnd(149);if((x-232)*.55+y>1229||y<1111-(x-247)*.34)continue;flower(x,y,1.3+rnd(1.65),pick(pal('ffc836 fffff5 e7a249 ffd531 eeb4c7')))}
for(let i=0;i<52;i++){
let x=288+rnd(116),y=792+rnd(159);if(x<301-(y-792)*.21||x>388)continue
bush(x,y,rnd(8)+4,pick(greens),pick(pal('ffc436 f8eef9 f49683 cc5d92 a882d5')))}
for(let i=0;i<85;i++){
let x=360+rnd(142),y=352+rnd(318);if(x<453-y*.21||x>467)continue
if(x>392&&x<448&&y>475&&y<650)continue
grass(x,y,6+rnd(7),pick(greens),i%4==0?pink:null)
flower(x,y,rnd(2)+1.4,pick(pal('f9971b ffc644 f58532 fff0cc d0a5d8')))}
for(let i=0;i<25;i++){let x=681+rnd(86),y=918+rnd(48);grass(x,y,5+rnd(5),greens[0],null)}
for(let g of groups.toSorted((a,b)=>a.r-b.r)){
if(g.code==='SOD')continue
for(const [x,y] of g.points){
const key=g.code,r=g.r*(1+vary(.11)), p=key==='SREC'||key==='SSER'?pal('334f4c 698c76 74a798 a4c0ac ccd2b6 e2e8cb'):key==='TD'||key==='AFA'?greens[1]:key==='IVS'?greens[0]:pick(greens)
if(key==='WF'){for(let i=0;i<18;i++)flower(x+vary(12),y+vary(8),1+rnd(2.1),pick(pal('fff5e9 e1a0ba f7be1c ffa834')))}
else if('ZP TK FJ FJA SREC IH ZA SUC SSER YRS AMA'.split(' ').includes(key))palm(x,y,r,p,bloom[key])
else if('LEG TDA SBA MCA MDU OJ'.split(' ').includes(key))grass(x,y,r,p,key==='MCA'?pink:null)
else bush(x,y,r,p,bloom[key])
}}
for(let i=0;i<4;i++){
let x=727+vary(22),y=467+vary(13)
palm(x,y,7,greens[4])}
for(let j=0;j<2;j++)for(let i=0;i<4;i++)for(let k=0;k<2;k++)bush(791+i*10,707+j*38+k*9,4.6,greens[(j+i)%4],i==2?'#d62f23':null)
for(let j=0;j<5;j++){bush(785+j*10,588,4.4,greens[3],'#ce77aa')}
for(let i=0;i<3;i++){
let [x,y]=[[353,815],[381,874],[331,933]][i]
round(x-2,y+3,18,'#565035','none',0,.34)
round(x,y,16,'none','#493f30',1.7)
round(x,y,12,'none','#f5deb0',1)
for(let j=0;j<10;j++){
let t=j/10*A,a=cos(t),b=sin(t)
line('M'+pt(x,y)+'l'+pt(a*16,b*16),'#463931',1.25)
if(j%3!==0)bush(x+13*a,y+13*b,5,greens[1],['#ee836d','#b291d2','#f99ab4'][i])}
round(x,y,3,'#b69974',ink,1)}
start(491,254,-40)
rect(-19,-7,39,16,'#6b573e',ink,1,1);rect(-17,-6,34,12,wood,ink,1,1)
rect(-21,-8,3,17,'#b4804d',ink);rect(18,-8,3,17,'#b4804d',ink)
end()
// Illustrative canopy masses inferred from zone sketch, not inventory records.
for(let [x,y,r,col] of [[863,365,31,1],[822,314,35,4],[859,482,35,0],[844,428,26,2],[813,507,24,1],[856,529,22,2],[847,855,24,0],[875,929,23,1],[862,886,15,3],[455,393,20,3],[361,632,21,0],[318,856,20,3],[317,969,22,0],[362,1062,19,3],[776,939,23,1],[742,963,17,3],[666,944,15,0],[606,976,14,1],[582,905,16,4],[373,756,13,3],[514,296,16,1],[570,239,20,4]]){
bush(x,y,r,greens[col])}
for(let [x,y,r] of [[815,393,13],[836,470,17],[818,530,10],[874,809,12],[385,689,10],[459,494,12],[526,422,10],[624,952,11],[802,286,12],[831,351,11]])palm(x,y,r,greens[1])
for(let i=0;i<45;i++){let x=306+rnd(150),y=1050+rnd(98);if(y+(x-308)*.5<1185&&x<406) grass(x,y,10,greens[2],i%3==0?pink:null)}
await paint('canopy')
await sharp('outputs/v2/ground.webp').composite([{input:'outputs/v2/canopy.webp'}]).png().toFile('outputs/v2/plan.png')

copyFileSync('outputs/v2/ground.webp','public/base.webp')
copyFileSync('outputs/v2/canopy.webp','public/plantings.webp')
await sharp('outputs/v2/plan.png').resize(1500).webp({quality:85}).toFile('public/atlas-preview.webp')
