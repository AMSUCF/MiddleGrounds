// Coordinates are in the upright drawing's 1152 by 1536 pixel frame.
// Paths are approximate traces. Stable identifiers do not depend on list order.
export const edge="M194 1270 L454 104 Q496 97 545 160 L874 155 L915 1038 Q685 1040 520 1106 Q342 1162 194 1270Z"
export const house="M476 548L654 551V558H666V579H681L691 570H724L734 582H751V845H658V809H630L622 817H589L575 806V879H475Z"
export const drive="M404 1163L456 940H405V790H474V879H574L561 1016L517 1107Z"
export const pool="M551 485Q552 457 583 453L663 456Q697 458 700 495Q696 526 675 527H593Q582 525 579 514Q550 513 551 485Z"
export const deck="M627 362V320L742 324V356H686V392H627Z"
export const patio="M477 549L480 509L519 495L524 452L581 390L754 396V546H729V581L655 551Z"
export const trail="M407 786C332 782 318 694 389 651S427 558 416 534Q396 489 447 477C528 452 443 363 500 325C535 302 506 269 489 253Q447 211 500 165"
export const walk="M667 870C716 861 719 905 776 894"
export const zones=[
{id:'L',name:'Lakeside',art:0,color:'#377f84',at:[551,229],bounds:[382,50,752,330],path:"M455 104Q503 99 545 160L716 158Q740 240 663 262T522 282Q490 319 408 317Z",blurb:"The shoreline by the swing. The plan puts marsh flowers and grasses along the water, with a bald cypress at the corner."},
{id:'W',name:'Woodland',art:1,color:'#34694e',at:[829,363],bounds:[619,117,940,591],path:"M716 158L874 155L893 560Q833 606 752 580L754 397L686 392L686 355L742 355L742 323L628 320L628 361Q528 359 562 274L663 262Q740 240 716 158Z",blurb:"The wooded side of the lake garden curls around the deck and follows the screening border toward the shed."},
{id:'H',name:'Habitat',art:2,color:'#b4663c',at:[406,562],bounds:[277,285,620,815],path:"M408 317Q491 319 522 282L562 274Q528 359 628 361L627 392L581 390L524 452L519 495L480 509L477 549L475 790L300 793Z",blurb:"A winding path runs through the original butterfly garden, past frogfruit, coontie and the flowering shrubs along the house."},
{id:'F',name:'Food Forest',art:3,color:'#657942',at:[816,757],bounds:[716,519,940,1054],path:"M752 580Q833 606 893 560L915 1038L852 1042Q889 969 838 907Q800 877 751 845Z",blurb:"The edible side garden includes the shed, potting bench and raised beds. The blueberry planting follows the outer boundary."},
{id:'J',name:'Japanese',art:4,color:'#ae5550',at:[697,945],bounds:[538,786,891,1126],path:"M575 806L589 817H622L630 809H658V845H751Q800 877 838 907Q884 961 863 1003Q810 965 752 983Q656 1010 560 1042L575 878Z",blurb:"The front entry garden sits between the house and the curved street. A line of stepping stones winds past boulders and low plantings."},
{id:'T',name:'Trellis',art:5,color:'#8a5d8e',at:[349,887],bounds:[208,759,485,1125],path:"M300 793L475 790V879H424V941L455 940L431 1042C362 1035 331 1071 290 1085L226 1125Z",blurb:"Three umbrella trellises mark the former flower garden. The original legend offered eight possible vine choices."},
{id:'M',name:'Meadow',art:6,color:'#ab772a',at:[315,1142],bounds:[155,968,479,1290],path:"M226 1125L290 1085C331 1071 362 1035 431 1042L404 1153Q297 1197 194 1270Z",blurb:"The tapered street corner beside the driveway. The earlier design shows sod edged by muhly grass. The current sketch marks this as meadow."}
]
export const places=[
['home','House','',614,693,house,'Residence footprint traced from the original plan.'],
['drive','Driveway','',486,983,drive,'Paver drive from the curved street to the house.'],
['pool','Pool','',619,487,pool,'Freeform outline traced from the center of the terrace.'],
['spa','Spa','',700,518,'','Circular feature adjoining the pool.'],
['swing','Garden swing','L',491,254,'','Teak swing with a custom wood frame.'],
['boardwalk','Deck & boardwalk','W',679,339,deck,'The boardwalk connects the patio to the lake side of the garden.'],
['butterfly','Butterfly path','H',433,595,trail,'Curving path through the habitat planting.'],
['fountain','Fountain','H',399,708,'','Circular garden ornament in the bend of the path.'],
['trellis-1','Umbrella trellis 1','T',353,815,'','First umbrella trellis, nearest the curved path.'],
['trellis-2','Umbrella trellis 2','T',381,874,'','Middle umbrella trellis.'],
['trellis-3','Umbrella trellis 3','T',331,933,'','Third umbrella trellis by the front bed.'],
['shed','Potting shed','F',803,651,'M778 625H829V676H778Z','10 × 12 ft shed in the 2019 legend.'],
['bench','Potting bench','F',758,606,'','Bench and soil containers along the house.'],
['orchids','Orchid rack','F',806,592,'','3 × 10 ft orchid rack on the patio.'],
['bed1','Raised beds · lake side','F',805,712,'M786 702H826V722H786Z','4 × 8 ft beds, 18 inches high. The legend lists four beds in total.'],
['bed2','Raised beds · street side','F',805,750,'M786 740H826V760H786Z','The drawing shows two solid and two dashed bed outlines.'],
['entry','Front walk','J',632,886,'','Paving pads beside the entrance.'],
['stones','Stepping stones','J',720,879,walk,'18-inch concrete stepping stones set in mulch.'],
['corner','Street patio','T',355,1017,'','Paver walk and street-side patio.'],
['roses','Lattice fence','F',748,781,'','Horizontal fence with a lattice top and climbing roses.']
].map(([id,name,zone,x,y,path,note])=>({id,name,zone,x,y,path,note}))
// Individual labels and groups, not a census. Extra x,y coordinate pairs mark repeated symbols.
export const groups=[]
function add(zone,lines){
 for(let line of lines.trim().split('\n')){
 const [code,r,...coords]=line.trim().split(/ +/),points=[]
 for(let i=0;i<coords.length;i+=2)points.push([+coords[i],+coords[i+1]])
 groups.push({id:zone+'-'+code.replace('/','_')+'-'+coords[0]+'-'+coords[1],zone,code,r:+r,points})}}
add('L',`
TD 51 485 105
SBA 14 455 118 454 143 455 165
HCC 17 483 161 505 163
VOBO 10 464 191 454 204 445 216 439 231 431 247 426 264
AFA 44 453 219
APA 32 476 281
CAM 13 424 287
TK 10 450 302 463 311 478 317 493 317 505 307
CAF 13 542 171 558 184 578 185
TDA 18 590 214 612 226 631 233
CAE 14 657 223 660 243 677 250
IH 10 695 249 705 251
WF 9 589 258 611 260 634 262 657 265 683 267
`)
add('W',`
IH 10 746 248 746 262
TDA 17 767 259 790 256 812 259
SREC 21 795 238 851 237 843 284
IHG 13 865 211 872 225 859 231 870 244 853 248 871 262 853 266
SBA 13 823 224 830 244 823 267 830 282 857 297 875 309
WF 10 765 274 781 278 798 282 810 288 832 289
HPA 29 871 295
IPA 12 883 326 885 345 885 370 886 391 886 410 883 430
MCA 11 690 374 703 368 719 368 737 361
PAU 13 697 383 719 386 739 387
VOBO 10 760 388 763 408 763 427 763 445 762 464 762 485
FJA 14 767 505 765 521 763 536
LEG 9 778 412 779 432 777 451 778 473 778 493
EJ 25 761 369
FJ 15 768 565
DV 11 782 560 800 562 818 563 834 564
SOD 1 813 414
`)
add('H',`
IV 21 423 321
RAU 17 439 342 451 362 428 371
FS 17 418 367 405 398
SREC 20 410 423 388 491
MYFR 15 435 401 418 442 399 452 381 576 394 585 369 593
IPA 12 388 468 382 509 378 528 373 548
TV 17 451 426 468 462 505 433 441 503
PNO 19 503 397 402 540 433 552
MCA 15 511 346 518 368
TK 12 496 357 520 385 505 491 492 509 463 529 454 544
BFY 10 570 366 586 369 598 373
SCA 17 585 383
VOBO 9 574 401 560 416 546 430 530 450 516 465
YRS 12 559 444
SSER 8 550 451 543 457 537 463
AMA 9 529 471 523 480 521 488
DV 9 465 540 475 541 486 541
ND 10 467 554 467 567
ZP 11 467 581 465 596 400 624 402 608 415 608
RAU 13 460 612 445 620
RC 14 370 627 357 644 447 639 463 676 445 684 462 696
CJ/CS 17 452 655 453 725
CHS 9 465 641 465 654 467 668 444 664 462 709 443 708 446 723 461 735 444 740 461 751 444 756 460 765
TK 12 355 657 349 674 344 691 340 711 337 726 332 743 369 688 369 704 367 721 371 738
OJ 17 392 680 414 689 392 738 425 746
ZA 8 396 682 418 681 424 744 410 753
`)
add('T',`
CAA 16 325 761
CEG 16 321 788
CN 16 314 845
JSP 15 307 874 301 897
IVS 9 433 810 433 823 433 836 433 849 433 862 433 875 433 888 433 905 446 911 461 910 475 910
IV 16 456 894
CHS 10 442 893 472 891 478 902
MCA 12 380 965 395 953 415 958
MAX 10 441 964 422 1014 431 1029
ZP 13 288 977 301 979 315 979 300 994 278 1006 285 1024 281 1043 274 1061 265 1081
CHS 10 274 984 263 1001 257 1024 256 1040 266 1054 288 1057
MDU 13 256 1059 243 1074 239 1095
`)
add('M',`
MCA 12 225 1154 222 1173 214 1190 210 1209 209 1227 206 1244 371 1098 386 1113 397 1082 403 1060 405 1103
SOD 1 308 1153
`)
add('F',`
CAM 15 890 652 891 795
BGR 13 889 674
MYFR 15 890 698 892 722 892 744
VM 10 895 816 897 834 899 851 899 868 899 884
VSB 10 902 904 903 924 905 943 906 960 907 979
ROF 11 756 663
HERB 8 786 685 801 686 817 684 761 710 761 728 762 746
RDJ 10 756 755 756 771 756 786
ASO 11 781 789 797 786 810 789 824 789
IVS 9 757 799 758 814 757 827 756 841
MCA 12 887 1001 883 1021 894 1030
`)
add('J',`
IVS 9 582 834 581 847 580 859 580 873 571 888 570 902 569 913
IVP 19 675 855
LEG 10 688 854 703 857 718 857 731 858 748 870 678 898 677 915 652 952 629 950 616 943
ZP 12 641 934 660 936 679 942 693 951 706 942 723 921 715 904
CHS 10 571 925 572 939 568 952 584 950 586 963 602 963 617 972 611 984
MAX 10 577 989 583 1003 595 984 748 929 755 909 761 888 605 846
SOD 1 728 1014
`)
add('P',`
ZZ 8 559 544 661 546
SUC 7 596 407 605 411 595 418
ETS 7 531 468
`)

