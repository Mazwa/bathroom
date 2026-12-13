import * as THREE from 'three';
export async function buildOpenBathroom(metersPerUnit=1){
  const photo=await new THREE.TextureLoader().loadAsync('/walkthrough/sample-tile-texture.jpg');
  const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=900;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#bdb5a3';ctx.fillRect(0,0,1800,900);
  // 12 x 24 inches; repeat rows at 0, 1/3 and 2/3 of the tile width.
  for(let row=0;row<3;row++)for(let col=-1;col<4;col++)ctx.drawImage(photo.image,col*600+row*200+2,row*300+2,596,296);
  photo.dispose();
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(metersPerUnit/1.8288,metersPerUnit/.9144);texture.anisotropy=8;texture.userData.bathroomTile=true;
  const material=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide,color:new THREE.Color().setRGB(1.35,1.35,1.35)});
  const group=new THREE.Group();group.name='Open bathroom / 12 x 24 one-third offset';
  function surface(name,outline,holes,axis,level){
    const shape=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    for(const rect of holes){const path=new THREE.Path();path.moveTo(rect[0],rect[1]);path.lineTo(rect[0],rect[3]);path.lineTo(rect[2],rect[3]);path.lineTo(rect[2],rect[1]);path.closePath();shape.holes.push(path);}
    const geo=new THREE.ShapeGeometry(shape),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i);if(axis==='floor')p.setXYZ(i,u,level,v);else if(axis==='x')p.setXYZ(i,level,v,u);else p.setXYZ(i,u,v,level);}
    geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,material);mesh.name=name;group.add(mesh);
  }
  const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
  surface('Continuous floor / former tub and shower',rect(-2.07,-3.09,2.03,-1.46),[],'floor',-.812);
  surface('Entry and toilet floor',rect(-2.08,-1.46,.77,1.72),[],'floor',-.812);
  surface('Vanity floor',rect(-4.08,-2.13,-2.08,1.7),[],'floor',-.812);
  surface('Closet floor',rect(-6.02,-1.61,-4.08,-.18),[],'floor',-.812);
  surface('Back wall / shower window filled',rect(-2.07,-.83,2.025,1.565),[[-1.655,-.275,-.87,1.345]],'z',-2.955);
  surface('Tub side wall / tall window retained',rect(-3.07,-.83,-1.48,1.59),[[-2.87,-.275,-2.425,1.345]],'x',-1.95);
  surface('Shower side wall / original plaster boundary',[[-3.08,-.83],[-1.48,-.83],[-1.48,1.255],[-2.27,1.565],[-3.08,1.565]],[[-2.2,-.69,-1.61,1.105]],'x',1.966);
  surface('Existing pool surround / tiled aisle face',rect(-1.45,-.83,3.0,-.115),[],'x',.755);
  const chrome=new THREE.MeshStandardMaterial({color:'#c9d1d2',metalness:.35,roughness:.25});
  const face=new THREE.MeshStandardMaterial({color:'#677477',metalness:.2,roughness:.45});
  function rod(a,b,r,mat=chrome){a=new THREE.Vector3(...a);b=new THREE.Vector3(...b);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),20),mat);mesh.position.copy(a).lerp(b,.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());group.add(mesh);return mesh;}
  for(const x of [.79,1.78]){
    rod([x,.11,-2.88],[x,.74,-2.88],.009);
    for(const y of [.11,.74])rod([x,y,-2.955],[x,y,-2.88],.018);
    rod([x,.69,-2.87],[x+.09,.9,-2.79],.018);
    const head=rod([x+.09,.90,-2.80],[x+.09,.90,-2.77],.048);head.name='Retained handheld showerhead';
    rod([x+.09,.90,-2.768],[x+.09,.90,-2.764],.039,face);
    rod([x,.04,-2.955],[x,.04,-2.90],.045);
    rod([x,.04,-2.88],[x+.045,.09,-2.87],.009);
    const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x+.02,.04,-2.89),new THREE.Vector3(x+.12,-.28,-2.85),new THREE.Vector3(x-.07,-.30,-2.83),new THREE.Vector3(x-.1,.18,-2.84),new THREE.Vector3(x,.69,-2.87)]);
    const hose=new THREE.Mesh(new THREE.TubeGeometry(curve,40,.006,8,false),chrome);hose.name='Shower hose';group.add(hose);
  }
  const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(0,3,0);group.add(light);
  return group;
}
