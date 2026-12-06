import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PLAN, ROOMS, WALLS, DOORS, FURNITURE } from './plan.js';
import { petBed, bowls, litterBox, catTree, dachshund, beanbag } from './pets.js';
import { sectional, upholsteredPanel } from './upholstery.js';
import { bed, chair, desk, dining, wardrobe } from './furniture.js';

class Batch {
  constructor(mats){this.mats=mats;this.parts=new Map();this.transform=new THREE.Matrix4();}
  at(x,z,a,fn){const save=this.transform.clone();this.transform.multiply(new THREE.Matrix4().makeTranslation(x,0,z)).multiply(new THREE.Matrix4().makeRotationY(a||0));fn();this.transform=save;}
  add(k,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){if(g.index){const original=g;g=g.toNonIndexed();original.dispose();}g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(1,1,1)));g.applyMatrix4(this.transform);if(!this.parts.has(k))this.parts.set(k,[]);this.parts.get(k).push(g);}
  box(k,w,h,d,x,y,z,r=0,round=0){this.add(k,round?new RoundedBoxGeometry(w,h,d,2,Math.min(round,w/2-.001,h/2-.001,d/2-.001)):new THREE.BoxGeometry(w,h,d),x,y,z,0,r);}
  cyl(k,rt,rb,h,x,y,z,n=24,rx=0){this.add(k,new THREE.CylinderGeometry(rt,rb,h,n),x,y,z,rx);}
  ball(k,x,y,z,sx,sy,sz,ry=0){const g=new THREE.SphereGeometry(1,16,10);g.scale(sx,sy,sz);this.add(k,g,x,y,z,0,ry);}
  tube(k,p,r=.012){this.add(k,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(v=>new THREE.Vector3(...v))),20,r,6,false));}
  flush(parent){for(const [key,parts] of this.parts){const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());const m=new THREE.Mesh(g,this.mats[key]);m.castShadow=!['glass','glow','screen','art','mirror'].includes(key);m.receiveShadow=true;m.userData.material=key;parent.add(m);}this.parts.clear();}
}
function materials(renderer){
  const loader=new THREE.TextureLoader(),wood=loader.load('./assets/oak.jpg'),normal=loader.load('./assets/oak-normal.jpg');wood.colorSpace=THREE.SRGBColorSpace;
  for(const t of [wood,normal]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.54,.54);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
  const joinery=loader.load('./assets/oak.jpg');joinery.colorSpace=THREE.SRGBColorSpace;joinery.wrapS=joinery.wrapT=THREE.RepeatWrapping;joinery.repeat.set(.6,.85);joinery.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const art=loader.load('./assets/art.png');art.colorSpace=THREE.SRGBColorSpace;
  const mineral=stoneTexture();
  const mat=(color,roughness=.7,other={})=>new THREE.MeshStandardMaterial({color,roughness,...other});
  return {wall:mat(0xe7e1d6,.92),edge:mat(0xc8bdae,.83),skirting:mat(0xe9e4da,.74),floor:mat(0xfff4e3,.65,{map:wood,normalMap:normal,normalScale:new THREE.Vector2(.12,.12)}),oak:mat(0xd7bda0,.56,{map:joinery}),oakEnd:mat(0xa58969,.66),tile:mat(0xccc7bc,.76),grout:mat(0xb8b2a7,.92),stone:mat(0xe1d8c9,.49,{map:mineral,bumpMap:mineral,bumpScale:.0012}),green:mat(0x344d46,.83),blue:mat(0x30495b,.58),clay:mat(0xb17e61,.95),cream:mat(0xe9e3d8,.97),linen:mat(0xc9bca6,.98),rug:mat(0xb6ad99,1),metal:mat(0x292e2c,.37,{metalness:.5}),brass:mat(0xa78653,.3,{metalness:.72}),chrome:mat(0xd1d9d8,.2,{metalness:.92}),ceramic:mat(0xf0efe8,.24),black:mat(0x141b1b,.32),screen:mat(0x15252b,.18,{metalness:.18}),glass:new THREE.MeshPhysicalMaterial({color:0xc6d9d8,roughness:.08,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide}),curtain:mat(0xeee7d9,.97,{side:THREE.DoubleSide}),leaf:mat(0x42684a,.87,{side:THREE.DoubleSide}),leafLight:mat(0x657d52,.9,{side:THREE.DoubleSide}),glow:new THREE.MeshBasicMaterial({color:0xffe6b6}),mirror:mat(0xaabcb9,.08,{metalness:.96}),paper:mat(0xdfdacd,.9),book1:mat(0x7b6957,.9),book2:mat(0x5e7065,.9),art:mat(0xffffff,.92,{map:art}),joineryBack:mat(0x58493b,.83),stitch:mat(0x95816e,.98),sofaSeam:mat(0x293d53,.93),claySeam:mat(0x925c45,.96),ochreSeam:mat(0xa77b35,.96),duvet:mat(0xe2dace,.98,{side:THREE.DoubleSide})};
}
function stoneTexture(){
  const size=256, pixels=new Uint8Array(size*size*4);
  let seed=217;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const u=x/size*Math.PI*2,v=y/size*Math.PI*2,noise=seed/4294967296;
    const vein=Math.sin(u+v*2+.44*Math.sin(u*3-v)+.21*Math.sin(v*5));
    const value=239+noise*10+Math.sin(u*5+v*3)*2-Math.abs(vein)**14*9;
    const index=(y*size+x)*4;
    pixels.set([value,value-1,value-3,255],index);
  }
  const texture=new THREE.DataTexture(pixels,size,size);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.needsUpdate=true;
  return texture;
}
function seg(b,k,w,h,y=0,t=.12){const dx=w.x2-w.x1,dz=w.z2-w.z1;b.box(k,Math.hypot(dx,dz),h,t,(w.x1+w.x2)/2,y+h/2,(w.z1+w.z2)/2,-Math.atan2(dz,dx));}
function architecture(b,cut){
  const h=cut?1:PLAN.height;
  for(const w of WALLS){const ext=['exterior','window'].includes(w.kind),t=w.kind==='acoustic'?.18:ext?.22:.12;
    if(w.kind==='window'){seg(b,'wall',w,.66,0,t);seg(b,'oakEnd',w,.04,.67,t+.08);if(!cut){seg(b,'wall',w,.33,2.39,t);seg(b,'glass',w,1.70,.68,.016);seg(b,'metal',w,.035,.71,.035);seg(b,'metal',w,.035,2.35,.035);const dx=w.x2-w.x1,dz=w.z2-w.z1,n=Math.ceil(Math.hypot(dx,dz)/.85);for(let i=0;i<=n;i++)b.box('metal',.035,1.64,.05,w.x1+dx*i/n,1.53,w.z1+dz*i/n,-Math.atan2(dz,dx));}}
    else {seg(b,'wall',w,h,0,t);seg(b,'edge',w,.018,h,t+.015);}
    const dx=w.x2-w.x1,dz=w.z2-w.z1,len=Math.hypot(dx,dz);for(const s of [-1,1])b.box('skirting',len,.07,.014,(w.x1+w.x2)/2-s*dz/len*(t/2+.008),.045,(w.z1+w.z2)/2+s*dx/len*(t/2+.008),-Math.atan2(dz,dx));
  }
  for(const d of DOORS.filter(d=>!d.open)){const dx=d.x2-d.x1,dz=d.z2-d.z1,len=Math.hypot(dx,dz);b.at(d.x1,d.z1,-Math.atan2(dz,dx),()=>{for(const x of [0,len])b.box('oakEnd',.034,cut?1:2.23,.15,x,cut?.5:1.115,0);if(!cut){b.box('wall',len,.49,.12,len/2,2.475,0);b.box('oakEnd',len,.035,.15,len/2,2.235,0);}if(d.id==='office'){const dh=cut?.96:2.19;b.box('oak',.045,dh,len-.05,.025,dh/2,-(len-.05)/2);b.box('brass',.025,.025,.12,.06,Math.min(.94,dh-.1),-.7);}});}
  for(const door of DOORS.filter(door=>door.showOpenLeaf)){
    const depth=door.x2-door.x1-.046,height=cut?.94:2.17;
    b.box('oak',.039,height,depth,door.x1+.038,.026+height/2,door.z1-depth/2,0,.004);
    b.box('brass',.043,.017,.106,door.x1+.070,.91,door.z1-depth+.083,0,.004);
  }
  b.box('green',1.75,cut?.98:2.60,.02,9.65,(cut?.98:2.60)/2,2.412);for(let x=8.94;x<10.42;x+=.105)b.box('oakEnd',.035,cut?.96:2.48,.03,x,(cut?.96:2.48)/2,2.205);
}
function floors(b){
  b.box('edge',PLAN.width+.3,.21,PLAN.depth+.3,PLAN.width/2,-.13,PLAN.depth/2,0,.035);
  const shape=new THREE.Shape();shape.moveTo(.01,-.01);shape.lineTo(PLAN.width-.01,-.01);shape.lineTo(PLAN.width-.01,-PLAN.depth+.01);shape.lineTo(.01,-PLAN.depth+.01);shape.closePath();const g=new THREE.ShapeGeometry(shape);g.rotateX(-Math.PI/2);b.add('floor',g,0,.005,0);
  for(const r of ROOMS.filter(r=>['hall','wc','bath','wardrobe1'].includes(r.id))){const s=new THREE.Shape();r.floor.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();const geo=new THREE.ShapeGeometry(s);geo.rotateX(-Math.PI/2);b.add('tile',geo,0,.012,0);}
  for(const r of ROOMS.filter(r=>['wc','bath'].includes(r.id))){const xs=r.floor.map(p=>p[0]),zs=r.floor.map(p=>p[1]);for(let x=Math.min(...xs)+.6;x<Math.max(...xs);x+=.6)b.box('grout',.006,.003,Math.max(...zs)-Math.min(...zs),x,.015,(Math.max(...zs)+Math.min(...zs))/2);for(let z=Math.min(...zs)+.6;z<Math.max(...zs);z+=.6)b.box('grout',Math.max(...xs)-Math.min(...xs),.003,.006,(Math.max(...xs)+Math.min(...xs))/2,.015,z);}
}
function books(b,x,y,z,n=5){for(let i=0;i<n;i++){const h=.19+i%3*.026;b.box(i%3===0?'book2':i%3===1?'paper':'book1',.035,h,.16,x+i*.043,y+h/2,z,0,.003);}}
function vase(b,x,y,z,s=1){b.cyl('ceramic',.07*s,.09*s,.18*s,x,y+.09*s,z);b.cyl('green',.049*s,.05*s,.006,x,y+.181*s,z);}
function plant(b,x,z,s=1,y=0){b.cyl('stone',.16*s,.12*s,.30*s,x,y+.15*s,z,28);b.cyl('oakEnd',.142*s,.14*s,.012,x,y+.297*s,z);for(let i=0;i<11;i++){const a=i*2.399,r=(.18+i%3*.04)*s,top=y+(.50+i%4*.13)*s,ex=x+Math.cos(a)*r,ez=z+Math.sin(a)*r;b.tube('leaf',[[x,y+.28*s,z],[x+Math.cos(a)*r*.35,top-.14*s,z+Math.sin(a)*r*.35],[ex,top,ez]],.007*s);b.ball(i%3?'leaf':'leafLight',ex,top,ez,.10*s,.024*s,.21*s,-a);}}
function lamp(b,x,y,z){b.cyl('brass',.1,.1,.018,x,y+.009,z);b.cyl('brass',.009,.009,.32,x,y+.17,z,12);b.cyl('cream',.1,.18,.18,x,y+.4,z,32);b.cyl('glow',.164,.164,.005,x,y+.313,z,32);}
function faucet(b,x,y,z,height=.245){
  b.cyl('chrome',.028,.029,.012,x,y+.006,z,24);
  b.cyl('chrome',.017,.017,height*.46,x,y+height*.24,z,24);
  b.tube('chrome',[[x,y+height*.29,z],[x,y+height*.93,z],[x,y+height,z-.069],[x,y+height*.79,z-.15]],.012);
  b.cyl('metal',.012,.012,.008,x,y+height*.78,z-.15,18);
  b.box('chrome',.059,.011,.022,x+.033,y+height*.30,z,0,.004);
}
function basin(b,x,y,z,w=.5,d=.35,material='ceramic'){
  const bowl=tubGeometry(w,d,[[.96,.97,-.094],[1,1,.013],[.96,.95,.018],[.87,.85,.012],[.64,.53,-.075]]);
  b.add(material,bowl,x,y,z);
  b.cyl('chrome',.020,.020,.003,x,y-.071,z,20);
  b.cyl('black',.009,.009,.001,x,y-.069,z,14);
}
function tubGeometry(w,d,profile){
  const vertices=[],indices=[],uv=[],n=64;
  const rings=profile?profile.map(([x,z,y])=>[x*w/2,z*d/2,y]):[[w/2-.02,d/2-.025,.07],[w/2,d/2,.55],[w/2-.01,d/2-.012,.585],[w/2-.065,d/2-.075,.585],[w/2-.14,d/2-.18,.18]];
  for(const [rx,rz,y] of rings)for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);vertices.push(Math.sign(c)*Math.pow(Math.abs(c),.43)*rx,y,Math.sign(s)*Math.pow(Math.abs(s),.43)*rz);uv.push(i/n,y);}
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=(j+1)*n+(i+1)%n,e=(j+1)*n+i;indices.push(a,c,b,a,e,c);}
  const center=vertices.length/3;vertices.push(0,rings.at(-1)[2],0);uv.push(.5,.5);for(let i=0;i<n;i++)indices.push(center,(rings.length-1)*n+(i+1)%n,(rings.length-1)*n+i);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
function bathroom(b,{kind,w,d}){
  if(kind==='sink'){
    b.box('oak',w,.43,d-.034,0,.433,0,0,.012);
    for(const y of [.326,.551]){
      b.box('oak',w-.014,.217,.024,0,y,-d/2+.011,0,.008);
      b.box('brass',w*.28,.009,.014,0,y+.078,-d/2+.002,0,.003);
    }
    b.box('stone',w,.036,d,0,.677,0,0,.009);
    basin(b,0,.789,-.046,w*.84,d*.70);
    faucet(b,0,.695,.145,.22);
    b.box('metal',w*.91,.815,.027,0,1.39,.19,0,.012);
    b.box('mirror',w*.885,.791,.007,0,1.39,.174,0,.010);
    b.box('glow',w*.84,.007,.012,0,1.768,.168);
  }
  if(kind==='toilet'){
    b.box('ceramic',.36,.66,.17,0,.38,-.246,0,.041);
    b.box('ceramic',.363,.045,.173,0,.708,-.246,0,.014);
    b.ball('ceramic',0,.20,.012,.153,.178,.225);
    b.add('ceramic',tubGeometry(.414,.51,[[.68,.64,.19],[.94,.97,.285],[1,1,.393],[.94,.95,.405],[.76,.77,.396],[.51,.60,.27]]),0,0,.053);
    const seat=new THREE.TorusGeometry(1,.075,8,40);seat.scale(.187,.229,.21);
    b.add('cream',seat,0,.419,.056,Math.PI/2);
    b.box('ceramic',.24,.037,.081,0,.421,-.161,0,.012);
    b.cyl('chrome',.022,.022,.007,0,.735,-.243,20);
  }
  if(kind==='washer'){
    b.box('ceramic',w,.832,d-.031,0,.445,.012,0,.022);
    b.box('cream',w-.025,.093,.017,0,.784,-d/2+.019,0,.008);
    b.box('edge',.132,.057,.006,-w*.315,.79,-d/2+.009,0,.005);
    b.cyl('chrome',.034,.034,.023,0,.782,-d/2+.005,24,Math.PI/2);
    b.box('screen',.131,.046,.006,w*.32,.787,-d/2+.008,0,.004);
    for(let i=0;i<3;i++)b.box('glow',.014,.003,.003,w*.25+i*.025,.791,-d/2+.004);
    b.cyl('black',.192,.192,.023,0,.433,-d/2+.009,40,Math.PI/2);
    b.add('chrome',new THREE.TorusGeometry(.164,.018,8,40),0,.433,-d/2+.003);
    b.ball('screen',0,.433,-d/2+.012,.145,.145,.021);
    b.box('chrome',.020,.086,.013,w*.259,.433,-d/2+.001,0,.007);
    b.box('edge',w-.05,.075,.009,0,.089,-d/2+.02,0,.004);
  }
  if(kind==='bathtub'){
    b.add('ceramic',tubGeometry(w,d));
    b.cyl('chrome',.025,.025,.004,0,.185,-d*.29,20);
    faucet(b,0,.585,d*.43,.21);
    b.box('chrome',.046,.026,.008,0,.46,d*.423,0,.004);
    b.box('oak',w+.018,.025,.205,0,.605,d*.16,0,.012);
    b.box('linen',.205,.031,.13,-.13,.635,d*.153,0,.014);
    vase(b,.15,.62,d*.16,.56);
  }
}
function kitchen(b,w,d){
  const tower=w/2-.595, module=(tower+w/2)/4;
  b.box('metal',tower+w/2-.028,.09,d-.10,(tower-w/2)/2,.068,.025);
  for(let i=0;i<4;i++){
    const x=-w/2+module*(i+.5);
    b.box('joineryBack',module-.009,.70,d-.050,x,.447,.016);
    if(i===2)continue;
    for(const [h,y] of i===0?[[.687,.458]]:[[.276,.249],[.228,.507],[.161,.708]]){
      b.box('blue',module-.012,h,.033,x,y,-d/2+.014,0,.006);
      b.box('brass',module*.34,.009,.016,x,y+h/2-.034,-d/2-.005,0,.003);
    }
  }
  const left=-w/2, opening=[-1.071,-.649];
  const slab=(a,c,z1,z2)=>b.box('stone',c-a,.036,z2-z1,(a+c)/2,.858,(z1+z2)/2,0,.002);
  slab(left,opening[0],-d/2,d/2);slab(opening[1],tower,-d/2,d/2);
  slab(...opening,-d/2,-.192);slab(...opening,.171,d/2);
  b.box('stone',tower-left,.534,.022,(tower+left)/2,1.143,d/2-.011);
  const fx=(tower+w/2)/2;
  b.box('oak',(w/2-tower),2.40,d-.035,fx,1.20,.016,0,.011);
  for(const [h,y] of [[1.50,1.614],[.745,.458]]){
    b.box('oak',w/2-tower-.015,h,.031,fx,y,-d/2+.009,0,.006);
    b.box('metal',.012,.194,.019,fx-.222,y+h*.32,-d/2-.008,0,.004);
  }
  const oven=-w/2+module*2.5;
  b.box('black',.546,.019,.455,oven,.882,-.007,0,.007);
  for(const x of [oven-.135,oven+.135])for(const z of [-.115,.108]){
    b.add('metal',new THREE.TorusGeometry(.083,.0018,4,36),x,.893,z,Math.PI/2);
  }
  b.box('black',.542,.602,.025,oven,.489,-d/2+.008,0,.006);
  b.box('screen',.491,.299,.006,oven,.447,-d/2-.006,0,.007);
  b.box('chrome',.442,.018,.024,oven,.652,-d/2-.018,0,.004);
  b.box('screen',.098,.023,.005,oven,.744,-d/2-.007,0,.003);
  for(const x of [oven-.185,oven+.185])b.cyl('chrome',.024,.024,.016,x,.744,-d/2-.009,20,Math.PI/2);
  basin(b,-.86,.88,-.012,.465,.397,'chrome');faucet(b,-.86,.878,.214,.302);
  b.box('oak',.235,.285,.022,-.43,1.024,d/2-.042,-.13,.016);
  vase(b,-.14,.881,.085,.65);
}
function wardrobeVariants(b,cut){
  for(const item of FURNITURE.filter(item=>item.kind==='wardrobe')){
    const {id,x,z,w,d}=item;
    b.at(x,z,w<d?(id==='wardrobe1A'?-Math.PI/2:Math.PI/2):0,
      ()=>wardrobe(b,Math.max(w,d),Math.min(w,d),id.startsWith('wardrobe'),cut));
  }
}
function furniture(b){
  sectional(b,['livingSofa','livingChaise'].map(id=>FURNITURE.find(item=>item.id===id)));
  b.box('rug',1.67,.018,2.67,1.65,.026,2.65,0,.008);b.box('linen',2.45,.018,2.65,4.75,.026,1.86,0,.008);b.box('rug',2.08,.02,2.25,9.28,.027,3.61,0,.009);b.box('linen',2.01,.018,1.34,9.03,.027,1.35,0,.008);
  for(const i of FURNITURE)b.at(i.x,i.z,i.rotation||0,()=>{const {kind,w,d}=i;
    if(kind==='sofa'||kind==='wardrobe')return;
    if(kind==='singleBed'||kind==='bed')bed(b,w,d,kind==='singleBed');
    else if(kind==='desk'){desk(b,w,d);lamp(b,-w*.39,.777,-.10);books(b,w*.30,.777,-.057,3);}
    else if(kind==='pouf'){b.cyl('metal',w*.40,w*.42,.046,0,.043,0,28);b.cyl('green',w*.48,w*.45,.346,0,.222,0,40);b.add('stitch',new THREE.TorusGeometry(w*.466,.0035,5,40),0,.392,0,Math.PI/2);b.cyl('green',w*.463,w*.48,.032,0,.404,0,40);}
    else if(kind==='lounge')beanbag(b,w,d);
    else if(kind==='petBed')petBed(b,w,d);
    else if(kind==='catTree')catTree(b);
    else if(kind==='petBowls')bowls(b);
    else if(kind==='litterBox')litterBox(b,w,d);
    else if(kind==='coffee'){
      b.cyl('stone',w*.492,w*.497,.034,0,.410,0,56);b.cyl('oak',w*.457,w*.49,.016,0,.386,0,56);
      b.cyl('oakEnd',.139,.187,.350,0,.194,0,40);
      for(let j=0;j<24;j++){
        const a=j*Math.PI/12;
        b.tube('oak',[[.181*Math.cos(a),.037,.181*Math.sin(a)],[.163*Math.cos(a),.18,.163*Math.sin(a)],[.139*Math.cos(a),.36,.139*Math.sin(a)]],.006);
      }
      b.box('book2',.194,.024,.244,-.10,.44,-.055,.17,.003);b.box('paper',.184,.011,.233,-.098,.442,-.054,.17);
      vase(b,.16,.429,.08,.69);
    }
    else if(kind==='dining')dining(b,w,d);
    else if(kind==='kitchen')kitchen(b,w,d);else if(kind==='media'){b.box('oak',w,.31,d,0,.43,0,0,.018);b.box('screen',.024,.67,d*.91,-w/2-.03,1.25,0,0,.01);}
    else if(kind==='bench'){
      for(const x of [-w*.40,w*.40])for(const z of [-d*.30,d*.30])b.cyl('metal',.018,.015,.29,x,.156,z,12);
      b.box('oak',w,.041,d,0,.315,0,0,.012);
      b.box('oak',w-.067,.021,d-.054,0,.119,0,0,.007);
      upholsteredPanel(b,'linen',[w-.008,.100,d-.007],[0,.382,0],{seam:'stitch'});
    }else bathroom(b,i);
  });
  chair(b,8.42,1.10,Math.PI,true);chair(b,1.10,1.02,-Math.PI/2,true);
  const masterBed=FURNITURE.find(item=>item.id==='masterBed');
  for(const z of [masterBed.z-1.07,masterBed.z+1.08]){b.box('oak',.43,.28,.33,3.49,.42,z,0,.022);lamp(b,3.49,.57,z);}
  b.box('oak',.20,.28,1.46,7.35,.44,3.53,0,.018);b.box('screen',.025,.70,1.18,7.465,1.28,3.53,0,.011);
  plant(b,2.64,.51,.78);plant(b,6.42,.57,.85);plant(b,10.01,1.84,.70);
  dachshund(b,8.31,4.46,-.30);
  const tub=FURNITURE.find(item=>item.id==='bathTub');
  const bathRail=tub.x+tub.w/2-.022;
  b.box('metal',.025,.022,.48,bathRail,1.13,tub.z+.43);
  b.box('cream',.03,.48,.33,bathRail-.025,.94,tub.z+.44,0,.012);
  const vanity=FURNITURE.find(item=>item.id==='wcVanity');
  b.box('metal',.025,.022,.34,vanity.x-.36,1.10,vanity.z-.33);
  b.box('linen',.03,.42,.25,vanity.x-.34,.91,vanity.z-.33,0,.012);
}
function details(b){
  b.at(8.90,6.82,0,()=>{const w=2.98,d=.58,cw=(w-.64)/4;for(let i=0;i<4;i++)b.box('oak',cw-.012,.73,.33,-w/2+cw*(i+.5),2.07,d/2-.15,0,.009);b.box('glow',w-.66,.015,.025,-.33,1.695,d/2-.30);});
  for(const [x,z,l] of [[1.65,2.2,2.8],[4.75,1.75,2.5],[8.25,3.95,2.2],[8.50,1.18,1.7]]){b.box('metal',.037,.025,l,x,2.665,z);for(let i=0;i<3;i++){const zz=z-l*.33+i*l*.33;b.cyl('metal',.055,.055,.105,x,2.59,zz,20);b.cyl('glow',.045,.045,.008,x,2.532,zz,20);}}
  for(const [x,z] of [[8.78,5.58],[9.35,5.58]]){b.cyl('metal',.007,.007,.68,x,2.37,z,8);b.cyl('linen',.13,.25,.17,x,1.98,z,40);b.cyl('glow',.22,.22,.007,x,1.897,z,36);}
  for(const [x,w] of [[1.39,1.54],[4.70,2.36],[8.75,2.06]])for(const s of [-1,1])for(let i=0;i<5;i++){const geo=new THREE.PlaneGeometry(.06,2.38,5,8),p=geo.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,Math.sin(p.getX(j)*110+i)*.022);geo.computeVertexNormals();b.add('curtain',geo,x+s*(w/2-.09)+i*.023,1.27,.19);}
  b.box('oakEnd',1.10,.75,.035,9.63,1.59,2.432,0,.012);b.add('art',new THREE.PlaneGeometry(1.045,.696),9.63,1.59,2.452);
  b.box('oakEnd',.035,.71,1.065,3.115,1.73,1.90);b.add('art',new THREE.PlaneGeometry(1.02,.68),3.136,1.73,1.90,0,Math.PI/2);
}
export function buildScene(scene,renderer,{mobile=false}={}){
  const mats=materials(renderer),world=new THREE.Group();scene.add(world);const base=new THREE.Group(),full=new THREE.Group(),low=new THREE.Group(),decor=new THREE.Group();world.add(base,full,low,decor);
  for(const [key,color] of Object.entries({sofa:0x102a43,mustard:0xc69a45,beanbag:0x828582,beanbagSeat:0x777e7c,beanbagSeam:0x666f6c,petFelt:0x6e7881,litterShell:0xb7bab3,litter:0xc9bea8,litterGrain:0x9f927c,sisal:0xc0ad8b,dog:0x382820,dogTan:0xac6b35,cat:0x858984,catLight:0xcecfc6,food:0x755231,water:0x99bac0}))mats[key]=new THREE.MeshStandardMaterial({color,roughness:key==='water'?.22:.88});
  const loader=new THREE.TextureLoader(),fabricNormal=loader.load('./assets/linen-normal.jpg'),wallNormal=loader.load('./assets/plaster-normal.jpg');for(const t of [fabricNormal,wallNormal]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);t.anisotropy=4;}for(const key of ['cream','linen','rug','green','clay','beanbag','beanbagSeat','petFelt','mustard','duvet','curtain']){mats[key].normalMap=fabricNormal;mats[key].normalScale.set(.18,.18);}mats.wall.normalMap=wallNormal;mats.wall.normalScale.set(.055,.055);
  const corduroy=loader.load('./assets/corduroy-navy.png');corduroy.colorSpace=THREE.SRGBColorSpace;corduroy.wrapS=corduroy.wrapT=THREE.RepeatWrapping;corduroy.repeat.set(3.2,2.1);corduroy.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());mats.sofa.map=corduroy;mats.sofa.color.set(0xffffff);mats.sofa.bumpMap=corduroy;mats.sofa.bumpScale=.0018;mats.sofa.roughness=.92;
  const b=new Batch(mats);floors(b);furniture(b);b.flush(base);
  const fb=new Batch(mats);architecture(fb,false);wardrobeVariants(fb,false);fb.flush(full);
  const lb=new Batch(mats);architecture(lb,true);wardrobeVariants(lb,true);lb.flush(low);
  const db=new Batch(mats);details(db);db.flush(decor);
  const ceiling=new THREE.Mesh(new THREE.BoxGeometry(PLAN.width-.01,.04,PLAN.depth-.01),new THREE.MeshStandardMaterial({color:0xf0ebe2,roughness:.96}));ceiling.position.set(PLAN.width/2,2.745,PLAN.depth/2);world.add(ceiling);
  const pmrem=new THREE.PMREMGenerator(renderer),env=new RoomEnvironment(renderer);scene.environment=pmrem.fromScene(env,.04).texture;env.dispose();pmrem.dispose();for(const m of Object.values(mats))if('envMapIntensity' in m)m.envMapIntensity=.32;
  const hemi=new THREE.HemisphereLight(0xffffff,0xc4b6a3,1.65);scene.add(hemi);const sun=new THREE.DirectionalLight(0xfff0d8,2.7);sun.position.set(-3,10,-5);sun.target.position.set(5,0,3);sun.castShadow=true;sun.shadow.mapSize.setScalar(mobile?1024:2048);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:30});sun.shadow.normalBias=.018;sun.shadow.bias=-.00015;sun.shadow.radius=3;scene.add(sun,sun.target);const fill=new THREE.DirectionalLight(0xe6efff,.75);fill.position.set(12,6,6);scene.add(fill);
  const lights=[];for(const [x,z] of [[1.5,2.2],[4.8,1.7],[8.7,1.2],[8.4,3.8],[8.6,5.8],[2.4,5.8],[4.2,6],[6.1,6],[4.5,4]]){const l=new THREE.PointLight(0xffd9ad,8,5.5,2);l.position.set(x,2.38,z);scene.add(l);lights.push(l);}
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0xe9e5dd,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.245;ground.receiveShadow=true;scene.add(ground);
  const setCutaway=v=>{low.visible=v;full.visible=!v;decor.visible=!v;ceiling.visible=!v;renderer.shadowMap.needsUpdate=true;};
  const setEvening=v=>{hemi.intensity=v?.75:1.65;sun.intensity=v?.25:2.7;fill.intensity=v?.25:.75;lights.forEach(l=>l.intensity=v?18:8);mats.glow.color.set(v?0xffc581:0xffe6b6);renderer.shadowMap.needsUpdate=true;};
  const setPalette=n=>{const v=n==='contrast';mats.green.color.set(v?0x263f4e:0x52645d);mats.blue.color.set(v?0x102a43:0x173b5e);mats.clay.color.set(v?0xa86a4c:0xb98260);mats.mustard.color.set(v?0xc69a45:0xc8a15b);mats.linen.color.set(v?0xb4b6aa:0xc9bca6);mats.wall.color.set(v?0xdadbd4:0xe7e1d6);};setCutaway(true);
  return {world,ceiling,setCutaway,setEvening,setPalette,materials:mats,meshes:base.children};
}
