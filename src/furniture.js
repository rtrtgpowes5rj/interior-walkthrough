import * as THREE from 'three';
import { upholsteredPanel } from './upholstery.js';

export function chair(b, x, z, angle = 0, office = false) {
  b.at(x,z,angle,()=>{
    const fabric=office?'green':'linen';
    upholsteredPanel(b,fabric,[.448,.095,.43],[0,.472,.025],{seam:'stitch'});
    upholsteredPanel(b,fabric,[.465,office?.46:.34,office?.105:.084],[0,office?.747:.737,-.175],
      {pitch:-.11,seam:'stitch'});
    if(office){
      b.cyl('black',.047,.048,.083,0,.392,0,14);
      b.cyl('chrome',.023,.024,.195,0,.264,0,12);
      b.cyl('metal',.030,.034,.15,0,.14,0,14);
      for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5, x=Math.sin(a),z=Math.cos(a);
        b.box('metal',.26,.033,.039,x*.131,.084,z*.131,Math.PI/2-a,.008);
        b.ball('black',x*.262,.038,z*.262,.035,.038,.023,a);
      }
      for(const s of [-1,1]){
        b.tube('metal',[[s*.174,.426,-.05],[s*.220,.489,-.06],[s*.220,.648,-.068]],.013);
        b.box('black',.048,.025,.225,s*.220,.647,-.032,0,.011);
      }
    }else{
      for(const x of [-.16,.16])for(const z of [-.155,.155]){
        b.add('oak',new THREE.CylinderGeometry(.019,.013,.412,12),x*1.12,.224,z*1.12,z*.31,0,-x*.42);
      }
      for(const side of [-1,1]){
        b.tube('oak',[[side*.166,.409,.178],[side*.175,.419,-.13],[side*.183,.616,-.174],[side*.186,.786,-.206]],.019);
      }
      b.box('oak',.365,.037,.382,0,.418,.016,0,.011);
    }
  });
}

export function bed(b,w,d,single=false) {
  const head=single?'clay':'green', base=single?'linen':'green';
  b.box('metal',w-.13,.075,d-.16,0,.069,0,0,.022);
  b.box(base,w,.235,d,0,.206,0,0,.042);
  b.box('linen',w-.043,.184,d-.124,0,.413,.049,0,.045);
  b.box('cream',w-.023,.174,d-.138,0,.434,.05,0,.05);
  const panels=single?2:4;
  for(let i=0;i<panels;i++){
    const width=w/panels;
    upholsteredPanel(b,head,[width-.008,1.08,.125],[-w/2+width*(i+.5),.64,-d/2+.065]);
  }
  for(let i=0;i<(single?1:2);i++){
    const x=single?0:(i-.5)*w*.47;
    upholsteredPanel(b,'cream',[w*(single?.78:.445),.143,.48],[x,.603,-d*.27],{pitch:.10,seam:'stitch',loft:.035});
  }
  const cloth=new THREE.PlaneGeometry(w-.004,d*.66,30,30);
  cloth.rotateX(-Math.PI/2);
  const vertices=cloth.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i), z=vertices.getZ(i);
    const edge=(Math.abs(x)/(w*.5))**14, foot=(Math.max(0,z)/(d*.33))**13;
    vertices.setXYZ(i,x,.562+.014*Math.sin(x*63+z*2.7)+.008*Math.sin(z*45+x*6)-.082*edge-.055*foot,z+d*.151);
  }
  cloth.computeVertexNormals();
  b.add('duvet',cloth);
  const runner=new THREE.PlaneGeometry(w-.028,.40,30,20);
  runner.rotateX(-Math.PI/2);
  for(let i=0;i<runner.attributes.position.count;i++){
    const x=runner.attributes.position.getX(i), z=runner.attributes.position.getZ(i)+d*.313;
    runner.attributes.position.setXYZ(i,x,.584+.014*Math.sin(x*63+(z-d*.151)*2.7)+.008*Math.sin((z-d*.151)*45+x*6)-.082*(Math.abs(x)/(w*.5))**14-.055*(Math.max(0,z-d*.151)/(d*.33))**13,z);
  }
  runner.computeVertexNormals();
  b.add(single?'linen':'clay',runner);
}

export function wardrobe(b,w,d,open,cut) {
  const height=cut?1.08:2.36, panel=.022;
  const bays=Math.max(1,Math.round(w/.65)), span=w/bays;
  b.box('joineryBack',w,height,.018,0,height/2,d/2-.009);
  b.box('metal',w-.025,.065,d-.04,0,.047,.012);
  for(let i=0;i<=bays;i++){
    const x=-w/2+panel/2+(w-panel)*i/bays;
    b.box('oak',panel,height-.076,d,x,height/2+.028,0,0,.004);
  }
  for(const y of [.09,height-.018])b.box('oak',w,panel,d,0,y,0,0,.004);
  for(let i=0;i<bays;i++){
    const x=-w/2+span*(i+.5);
    if(!open){
      b.box('oak',span-.014,height-.108,.035,x,height/2+.032,-d/2+.021,0,.006);
      b.box('brass',.011,.20,.025,x+span/2-.057,Math.min(1.09,height-.16),-d/2+.006,0,.004);
      continue;
    }
    for(const y of [.33,.61,1.88].filter(y=>y<height-.10))b.box('oak',span-.024,panel,d-.02,x,y,.004,0,.004);
    for(const side of [-1,1]){
      b.ball('linen',x+side*.056,.133,-.025,.041,.046,d*.29);
      b.box('black',.073,.012,d*.55,x+side*.056,.098,-.025,0,.005);
    }
    b.box(i%2?'book2':'linen',span*.64,.128,d*.60,x,.415,.012,0,.014);
    b.box('book1',span*.40,.102,d*.59,x,.669,.018,0,.012);
    if(cut)continue;
    b.box('metal',span-.026,.019,.019,x,1.715,-.012,0,.006);
    for(let j=0;j<3;j++){
      const hanger=x+(j-1)*span*.24;
      b.tube('brass',[[hanger,1.69,-.027],[hanger,1.731,-.012],[hanger,1.70,.001],[hanger,1.59,0]],.004);
      b.box(j%2?'linen':'green',span*.18,.59,d*.59,hanger,1.286,0,0,.019);
    }
    b.box('linen',span*.53,.23,d*.67,x,2.025,0,0,.019);
  }
}

export function dining(b,w,d) {
  const tableDepth=.80;
  b.box('oak',w,.052,tableDepth,0,.754,0,0,.022);
  b.box('oakEnd',w-.115,.049,tableDepth-.145,0,.708,0,0,.014);
  for(const x of [-w*.386,w*.386])for(const z of [-.278,.278]){
    b.add('oak',new THREE.CylinderGeometry(.034,.024,.695,16),x,.355,z,z*.15,0,-x*.08);
  }
  for(const x of [-.40,.40])for(const z of [-.535,.535])chair(b,x,z,z<0?0:Math.PI);
  const dish=new THREE.LatheGeometry([
    new THREE.Vector2(0,0),new THREE.Vector2(.102,0),new THREE.Vector2(.151,.015),
    new THREE.Vector2(.155,.022),new THREE.Vector2(.151,.025),new THREE.Vector2(.104,.012),new THREE.Vector2(0,.012)
  ],36);
  b.add('ceramic',dish,.31,.781,0);
  b.cyl('stone',.055,.046,.138,-.15,.85,.05,24);
  b.cyl('joineryBack',.043,.043,.004,-.15,.920,.05,24);
  for(const s of [-1,1]){
    b.tube('leaf',[[-.15,.919,.05],[-.15+s*.05,.995,.04],[-.15+s*.091,1.03,.024]],.003);
    b.ball('leaf',-.15+s*.088,1.025,.024,.051,.011,.024,s*.4);
  }
}

export function desk(b,w,d) {
  b.box('oak',w,.046,d,0,.751,0,0,.014);
  for(const x of [-w/2+.085,w/2-.085]){
    for(const z of [-d/2+.065,d/2-.065])b.box('metal',.032,.716,.036,x,.37,z,0,.004);
    b.box('metal',.032,.032,d-.106,x,.653,0,0,.004);
  }
  b.box('metal',w-.15,.032,.035,0,.682,-d*.371,0,.004);
  const pod=w/2-.242;
  b.box('oak',.27,.313,d*.82,pod,.565,-.013,0,.009);
  for(const y of [.466,.564,.664]){
    b.box('oak',.252,.091,.022,pod,y,d*.405,0,.003);
    b.box('metal',.081,.011,.017,pod,y+.021,d*.424,0,.003);
  }
  b.box('metal',.230,.017,.155,0,.784,-.109,0,.007);
  b.box('metal',.043,.135,.040,0,.861,-.125,0,.005);
  b.box('black',.607,.352,.028,0,1.061,-.133,0,.008);
  b.box('screen',.59,.328,.004,0,1.068,-.117,0,.002);
  b.box('glow',.014,.003,.003,.243,.899,-.116);
  b.box('petFelt',.55,.007,.225,0,.780,.125,0,.005);
  b.box('black',.324,.015,.103,-.057,.788,.121,0,.007);
  for(let row=0;row<4;row++)for(let key=0;key<14;key++)b.box('metal',.017,.003,.018,-.207+key*.023,.798,.086+row*.023);
  b.ball('black',.192,.801,.126,.032,.021,.051);
}
