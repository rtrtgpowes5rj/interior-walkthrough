import * as THREE from 'three';

// A rounded panel with the irregular loft and edge tension of sewn upholstery.
export function upholsteredPanel(b, material, size, position, options = {}) {
  const [width, height, depth] = size;
  const [x, y, z] = position;
  const { pitch = 0, yaw = 0, roll = 0, seam = null, loft = .008 } = options;
  const exponent = .43;
  const signedPower = value => Math.sign(value) * Math.pow(Math.abs(value), exponent);
  const surface = (u, v) => {
    const latitude = Math.PI * (v - .5);
    const angle = 2 * Math.PI * u;
    const ring = Math.cos(latitude);
    const fold = 1 + loft * Math.cos(angle * 5 + latitude * 8) * ring ** 2;
    return [
      width / 2 * signedPower(ring * Math.cos(angle)) * fold,
      height / 2 * signedPower(Math.sin(latitude)) * fold,
      depth / 2 * signedPower(ring * Math.sin(angle)) * fold,
    ];
  };
  const columns = 32;
  // Concentrate samples near the top and bottom panels to soften the edge roll.
  const bands = [0,.003,.012,.03,.065,.12,.21,.34,.5,.66,.79,.88,.935,.97,.988,.997,1];
  const points = [], uvs = [], indices = [];
  for (const [j, v] of bands.entries()) {
    for (let i = 0; i <= columns; i++) {
      const u = i / columns;
      const [px,py,pz]=surface(u,v);
      points.push(px,py,pz);
      // Project across the broad face so the textile grain flows across the cushion.
      if(height<depth*.55)uvs.push(px*1.17+.5,(pz+py*.24)*1.24+.5);
      else uvs.push((px+pz*.20)*1.18+.5,py*1.26+.5);
      const a = j * (columns + 1) + i;
      if (j && i) indices.push(a - columns - 2, a - 1, a - columns - 1, a - columns - 1, a - 1, a);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal;
  for (let j = 0; j < bands.length; j++) {
    const first = j * (columns + 1);
    const last = first + columns;
    const normal = new THREE.Vector3().fromBufferAttribute(normals, first)
      .add(new THREE.Vector3().fromBufferAttribute(normals, last)).normalize();
    if (j === 0 || j === bands.length - 1) {
      for (let i = first; i <= last; i++) normals.setXYZ(i, 0, j === 0 ? -1 : 1, 0);
    } else {
      normals.setXYZ(first, normal.x, normal.y, normal.z);
      normals.setXYZ(last, normal.x, normal.y, normal.z);
    }
  }
  b.add(material, geometry, x, y, z, pitch, yaw, roll);
  if (seam) {
    const path = Array.from({length: 32}, (_, i) => new THREE.Vector3(...surface(i / 32, .73)).multiplyScalar(1.002));
    const curve = new THREE.CatmullRomCurve3(path, true);
    b.add(seam, new THREE.TubeGeometry(curve, 40, .0028, 5, true), x, y, z, pitch, yaw, roll);
  }
}

export function sectional(b, items) {
  const [long, short] = items;
  const east = long.x + long.d / 2, west = long.x - long.d / 2;
  const south = long.z + long.w / 2, north = long.z - long.w / 2;
  const returnStart = short.x - short.w / 2;
  const returnBack = short.z - short.d / 2, returnFront = short.z + short.d / 2;
  const plinth = (x1, x2, z1, z2) => {
    b.box('metal', x2-x1-.055, .065, z2-z1-.04, (x1+x2)/2, .055, (z1+z2)/2, 0, .016);
    b.box('sofa', x2-x1, .235, z2-z1, (x1+x2)/2, .22, (z1+z2)/2, 0, .069);
  };
  plinth(returnStart, west, returnBack, returnFront);
  plinth(west, east, north, south);
  plinth(west, short.x+short.w/2, returnBack, north);
  b.box('sofa',.135,.24,south-north-.045,east-.081,.414,(north+south)/2,0,.043);
  b.box('sofa',short.w-.032,.24,.14,short.x,.414,returnBack+.078,0,.044);
  upholsteredPanel(b,'sofa',[west-returnStart-.048,.165,returnFront-returnBack-.205],[(returnStart+west)/2+.012,.396,(returnFront+returnBack)/2+.082],{seam:'sofaSeam'});
  const cornerEnd = returnFront + .13;
  // Shared corner seat. The long row starts below it and the return ends at its side.
  upholsteredPanel(b,'sofa',[east-west-.055,.165,cornerEnd-north-.014],[(west+east)/2-.009,.396,(north+cornerEnd)/2],{seam:'sofaSeam'});
  const spacing = (south-cornerEnd-.105)/2;
  for(let i=0;i<2;i++){
    const z=cornerEnd+spacing*(i+.5);
    upholsteredPanel(b,'sofa',[east-west-.175,.165,spacing-.018],[(west+east)/2-.058,.396,z],{seam:'sofaSeam'});
    upholsteredPanel(b,'sofa',[spacing-.014,.42,.202],[east-.12,.66,z],{pitch:-.11,yaw:-Math.PI/2,seam:'sofaSeam'});
  }
  upholsteredPanel(b,'sofa',[west-returnStart-.03,.42,.197],[(returnStart+west)/2,.66,returnBack+.115],{pitch:-.10,seam:'sofaSeam'});
  upholsteredPanel(b,'sofa',[short.x+short.w/2-west-.006,.42,.197],[(short.x+short.w/2+west)/2,.66,returnBack+.115],{pitch:-.10,seam:'sofaSeam'});
  upholsteredPanel(b,'sofa',[cornerEnd-north-.046,.42,.198],[east-.12,.66,(north+cornerEnd)/2+.016],{pitch:-.10,yaw:-Math.PI/2,seam:'sofaSeam'});
  upholsteredPanel(b,'sofa',[.158,.33,.62],[returnStart+.081,.48,short.z+.018],{seam:'sofaSeam'});
  upholsteredPanel(b,'sofa',[.64,.33,.158],[long.x-.025,.48,south-.083],{seam:'sofaSeam'});
  upholsteredPanel(b,'clay',[.33,.33,.136],[returnStart+.27,.64,returnBack+.30],{pitch:-.16,roll:-.23,seam:'claySeam',loft:.035});
  upholsteredPanel(b,'mustard',[.35,.32,.13],[east-.27,.65,south-.37],{pitch:-.15,yaw:-Math.PI/2,roll:.18,seam:'ochreSeam',loft:.029});
}
