export const PLAN=Object.freeze({
  width:10.60,
  depth:7.20,
  height:2.72,
  wall:0.12,
  exterior:0.22,
  eye:1.66,
  radius:0.19,
  totalArea:62.49,
  sourceSize:[1536,1024],
});

const rect=(x1,z1,x2,z2)=>[[x1,z1],[x2,z1],[x2,z2],[x1,z2]];

// Shared wall axes for the passage, bedroom suite and wet rooms.
const suiteFront=4.10;
const closetHead=3.00;
const closetWest=4.35;
const wetFront=5.32;
const wcLeft=2.89;
const wetDivider=4.51;
const bathRight=7.30;
export const HALL_PASSAGE=Object.freeze({
  fromX:3.16,toX:7.06,
  north:suiteFront+PLAN.wall/2,south:wetFront-PLAN.wall/2,
});

export const ROOMS=[
  {id:'hall',index:'01',name:'Прихожая',area:'5,20 м²',areaM2:5.20,fill:'#c8c1b6',floor:[[1.59,4.50],[3.10,4.50],[3.10,HALL_PASSAGE.north],[7.18,HALL_PASSAGE.north],[7.18,HALL_PASSAGE.south],[wcLeft-.06,HALL_PASSAGE.south],[wcLeft-.06,7.08],[1.59,7.08]],center:[2.20,5.30],walk:{x:2.39,z:4.84,yaw:-Math.PI/2},overview:{target:[3.50,0,5.52],offset:[5.4,5.9,5.7]}},
  {id:'living',index:'02',name:'Кухня-гостиная',shortName:'Гостиная',area:'14,20 м²',areaM2:14.20,fill:'#b6a993',floor:rect(7.18,2.37,10.48,6.68),center:[8.83,4.65],walk:{x:7.65,z:4.18,yaw:-Math.PI/2},overview:{target:[8.83,0,4.62],offset:[4.5,5.7,5.6]}},
  {id:'child',index:'03',name:'Детская',area:'12,18 м²',areaM2:12.18,fill:'#c9bca9',floor:rect(.12,.12,2.98,4.38),center:[1.55,2.25],walk:{x:1.75,z:3.85,yaw:0},overview:{target:[1.55,0,2.25],offset:[4.3,5.2,5.0]}},
  {id:'master',index:'04',name:'Мастер-спальня',shortName:'Спальня',area:'12,85 м²',areaM2:12.85,fill:'#c0b29f',floor:[[3.10,.12],[7.06,.12],[7.06,closetHead-.06],[closetWest-.06,closetHead-.06],[closetWest-.06,suiteFront-.06],[3.10,suiteFront-.06]],center:[4.98,1.75],walk:{x:3.81,z:3.19,yaw:-.58},overview:{target:[4.98,0,1.75],offset:[4.5,5.4,5.1]}},
  {id:'office',index:'05',name:'Кабинет / лаунж',shortName:'Кабинет',area:'7,02 м²',areaM2:7.02,fill:'#a99f8f',floor:rect(7.18,.12,10.48,2.25),center:[8.83,1.18],walk:{x:8.18,z:1.72,yaw:Math.PI},overview:{target:[8.83,0,1.18],offset:[4.0,4.6,4.4]}},
  {id:'wardrobe2',index:'06',name:'Гардеробная 2',shortName:'Гард. 2',area:'2,60 м²',areaM2:2.60,fill:'#928a7e',floor:rect(closetWest+.06,closetHead+.06,7.06,suiteFront-.06),center:[5.74,3.55],walk:{x:4.83,z:3.38,yaw:-1.73},overview:{target:[5.74,0,3.55],offset:[3.8,4.4,4.1]}},
  {id:'wardrobe1',index:'07',name:'Гардеробная 1',shortName:'Гард. 1',area:'3,48 м²',areaM2:3.48,fill:'#91897c',floor:rect(.12,4.50,1.47,7.08),center:[.80,5.79],walk:{x:1.08,z:5.88,yaw:Math.PI/2},overview:{target:[.80,0,5.79],offset:[3.4,4.2,4.0]}},
  {id:'wc',index:'08',name:'Санузел 1',area:'2,58 м²',areaM2:2.58,fill:'#a8afaa',floor:rect(wcLeft+.06,wetFront+.06,wetDivider-.06,7.10),center:[3.70,6.24],walk:{x:3.25,z:6.06,yaw:Math.PI},overview:{target:[3.70,0,6.24],offset:[3.4,4.2,4.0]}},
  {id:'bath',index:'09',name:'Санузел 2',shortName:'Ванная',area:'4,58 м²',areaM2:4.58,fill:'#a0aaa6',floor:rect(wetDivider+.06,wetFront+.06,bathRight-.06,7.10),center:[5.90,6.24],walk:{x:5.49,z:5.70,yaw:-Math.PI/2},overview:{target:[5.90,0,6.24],offset:[3.6,4.4,4.2]}},
];

const wall=(x1,z1,x2,z2,kind='interior')=>({x1,z1,x2,z2,kind});

export const WALLS=[
  // Наружный контур и оконные полосы.
  wall(0,0,.62,0,'exterior'),wall(.62,0,2.16,0,'window'),wall(2.16,0,3.52,0,'exterior'),wall(3.52,0,5.88,0,'window'),wall(5.88,0,7.72,0,'exterior'),wall(7.72,0,9.78,0,'window'),wall(9.78,0,10.60,0,'exterior'),
  wall(0,0,0,7.20,'exterior'),wall(10.60,0,10.60,1.10,'exterior'),wall(10.60,1.10,10.60,2.05,'window'),wall(10.60,2.05,10.60,2.86,'exterior'),wall(10.60,2.86,10.60,6.28,'window'),wall(10.60,6.28,10.60,7.20,'exterior'),
  wall(0,7.20,1.55,7.20,'exterior'),wall(2.53,7.20,10.60,7.20,'exterior'),

  // Детская и мастер-спальня.
  wall(3.04,0,3.04,4.42,'interior'),
  wall(0,4.44,2.22,4.44,'interior'),wall(3.04,4.44,3.10,4.44,'interior'),
  // Гардеробная открывается только из спальни, наружная стена цельная.
  wall(closetWest,closetHead,closetWest,3.07),wall(closetWest,3.91,closetWest,suiteFront),
  wall(closetWest,closetHead,7.12,closetHead),
  wall(3.04,suiteFront,3.24,suiteFront),wall(4.14,suiteFront,7.12,suiteFront),

  // Кабинет: полностью глухая акустическая стена, без стекла.
  wall(7.12,0,7.12,suiteFront,'interior'),
  wall(7.12,2.31,7.82,2.31,'acoustic'),wall(8.72,2.31,10.60,2.31,'acoustic'),

  // Гардеробная 1 и нижний санитарный блок.
  wall(1.53,4.44,1.53,5.38,'interior'),wall(1.53,6.22,1.53,7.20,'interior'),
  wall(wcLeft,wetFront,wetDivider,wetFront),wall(wcLeft,wetFront,wcLeft,5.52),wall(wcLeft,6.36,wcLeft,7.20),
  wall(wetDivider,wetFront,wetDivider,7.20),
  wall(wetDivider,wetFront,5.20,wetFront),wall(6.08,wetFront,bathRight,wetFront),wall(bathRight,wetFront,bathRight,7.20),
];

export const DOORS=[
  {id:'entry',room:'hall',x1:1.55,z1:7.20,x2:2.53,z2:7.20},
  {id:'child',room:'child',x1:2.22,z1:4.44,x2:3.04,z2:4.44},
  {id:'master',room:'master',x1:3.24,z1:suiteFront,x2:4.14,z2:suiteFront,showOpenLeaf:true},
  {id:'wardrobe2in',room:'wardrobe2',x1:closetWest,z1:3.07,x2:closetWest,z2:3.91},
  {id:'office',room:'office',x1:7.82,z1:2.31,x2:8.72,z2:2.31,solid:true},
  {id:'wardrobe1',room:'wardrobe1',x1:1.53,z1:5.38,x2:1.53,z2:6.22},
  {id:'wc',room:'wc',x1:wcLeft,z1:5.52,x2:wcLeft,z2:6.36},
  {id:'bath',room:'bath',x1:5.20,z1:wetFront,x2:6.08,z2:wetFront},
];

export const FURNITURE=[
  {id:'childBed',kind:'singleBed',x:.72,z:3.28,w:.90,d:2.02,blocking:true,map:'#8b8177'},
  {id:'childDesk',kind:'desk',x:.48,z:1.05,w:1.45,d:.58,rotation:Math.PI/2,blocking:true,map:'#9a704b'},
  {id:'childLounge',kind:'pouf',x:1.73,z:2.12,w:.68,d:.68,blocking:false,map:'#6e8078'},
  {id:'childStorage',kind:'wardrobe',x:2.72,z:1.66,w:.48,d:1.72,blocking:true,map:'#555c59'},
  {id:'masterBed',kind:'bed',x:4.68,z:1.44,w:1.78,d:2.05,rotation:Math.PI/2,blocking:true,map:'#817974'},
  {id:'masterConsole',kind:'media',x:6.82,z:1.67,w:.36,d:1.28,blocking:true,map:'#404946'},
  {id:'wardrobe2A',kind:'wardrobe',x:6.78,z:3.55,w:.54,d:.96,blocking:true,map:'#555c59'},
  {id:'wardrobe2B',kind:'wardrobe',x:5.64,z:3.87,w:1.75,d:.32,blocking:true,map:'#555c59'},
  {id:'officeDesk',kind:'desk',x:8.45,z:.55,w:2.10,d:.62,blocking:true,map:'#926846'},
  {id:'officeChair',kind:'lounge',x:9.65,z:1.48,w:.80,d:.82,rotation:.78,blocking:true,map:'#687268'},
  {id:'officeShelves',kind:'wardrobe',x:10.22,z:.98,w:.48,d:1.35,blocking:true,map:'#555c59'},
  {id:'livingSofa',kind:'sofa',x:10.00,z:3.72,w:2.04,d:.88,rotation:-Math.PI/2,blocking:true,map:'#68635e'},
  {id:'livingChaise',kind:'sofa',x:9.34,z:2.83,w:1.38,d:.88,blocking:true,map:'#68635e'},
  {id:'coffee',kind:'coffee',x:8.96,z:4.00,w:.78,d:.78,blocking:true,map:'#9a704b'},
  {id:'dining',kind:'dining',x:9.04,z:5.58,w:1.34,d:1.38,blocking:true,map:'#9a704b'},
  {id:'kitchen',kind:'kitchen',x:8.90,z:6.82,w:2.98,d:.58,blocking:true,map:'#3d4744'},
  {id:'wardrobe1A',kind:'wardrobe',x:.40,z:5.73,w:.50,d:2.46,blocking:true,map:'#555c59'},
  {id:'hallBench',kind:'bench',x:2.69,z:6.69,w:.72,d:.28,rotation:Math.PI/2,blocking:true,map:'#9a704b'},
  {id:'wcVanity',kind:'sink',x:3.35,z:6.83,w:.58,d:.42,blocking:true,map:'#deded8'},
  {id:'wcToilet',kind:'toilet',x:4.10,z:6.57,w:.50,d:.70,rotation:-Math.PI/2,blocking:true,map:'#deded8'},
  {id:'washer',kind:'washer',x:4.14,z:5.73,w:.60,d:.60,rotation:Math.PI/2,blocking:true,map:'#747b78'},
  {id:'bathTub',kind:'bathtub',x:6.82,z:6.23,w:.76,d:1.62,blocking:true,map:'#deded8'},
  {id:'bathToilet',kind:'toilet',x:4.95,z:6.70,w:.50,d:.70,rotation:Math.PI,blocking:true,map:'#deded8'},
  {id:'bathSink',kind:'sink',x:5.77,z:6.81,w:.58,d:.42,blocking:true,map:'#deded8'},
  {id:'dogBed',kind:'petBed',x:10.02,z:5.02,w:.68,d:.48,rotation:Math.PI/2,blocking:false,map:'#798878'},
  {id:'catLitter',kind:'litterBox',x:3.18,z:5.57,w:.36,d:.26,blocking:false,map:'#8b8f88'},
  {id:'catTree',kind:'catTree',x:2.64,z:3.36,w:.50,d:.50,blocking:true,map:'#a8997f'},
  {id:'petBowls',kind:'petBowls',x:7.70,z:6.04,w:.40,d:.78,blocking:false,map:'#95a28f'},
];

// Slight downward pitch gives the natural interior framing used in architectural photography.
for(const room of ROOMS)room.walk.pitch=-.13;
ROOMS.find(r=>r.id==='office').walk.yaw=0;
export const START_ROOM='hall';
export const roomById=id=>ROOMS.find(room=>room.id===id);
export function pointInPolygon(x,z,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,zi]=poly[i],[xj,zj]=poly[j];if(((zi>z)!==(zj>z))&&(x<(xj-xi)*(z-zi)/(zj-zi+1e-9)+xi))inside=!inside;}return inside;}
export const roomAt=(x,z)=>ROOMS.find(room=>pointInPolygon(x,z,room.floor))||null;
