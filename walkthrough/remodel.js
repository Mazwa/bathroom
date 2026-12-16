import {createWallPaint} from './wall-paint.js';
import {getShowerNicheLayout,createNicheBottles} from './shower-niche.js';
import * as THREE from 'three';
import {createStoneMaterial,createMosaicMaterial} from './materials.js';
import {addWindowDetails} from './lighting.js';
import {getFixtureLayout,getSpaLayout,createFixedShowerheads,createSpaFixtures,getEntryFloorOutline} from './fixtures.js';
import {createTubOptions,createCleanTubCeiling} from './soaking-tub.js';
import {createToiletCabinet} from './toilet-cabinet.js';
import {createShowerWater} from './water.js';
import {createReferenceVanity} from './vanity.js';
import {createCleanToiletRoom} from './toilet.js';
import {createBlueTowelRack,createHangingRobe} from './towels.js';
import {createWalkInOne,WALK_IN_1} from './walk-in-one.js';
import {createShowerControl} from './shower-control.js';
import {createSauna,createTubFiller,SAUNA} from './sauna.js';
export async function buildOpenBathroom(metersPerUnit=1){
  const material=await createStoneMaterial(metersPerUnit);
  const mosaic=await createMosaicMaterial(metersPerUnit,material),layout=getFixtureLayout(metersPerUnit);
  const group=new THREE.Group();group.name='Open bathroom / 12 x 24 one-third offset';
  function surface(name,outline,holes,axis,level,surfaceMaterial=material){
    const shape=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    for(const rect of holes){const path=new THREE.Path();path.moveTo(rect[0],rect[1]);path.lineTo(rect[0],rect[3]);path.lineTo(rect[2],rect[3]);path.lineTo(rect[2],rect[1]);path.closePath();shape.holes.push(path);}
    const geo=new THREE.ShapeGeometry(shape),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i);if(axis==='floor')p.setXYZ(i,u,level,v);else if(axis==='x')p.setXYZ(i,level,v,u);else p.setXYZ(i,u,v,level);}
    geo.computeVertexNormals();
    const normal=geo.attributes.normal,desired=axis==='floor'?new THREE.Vector3(0,1,0):axis==='z'?new THREE.Vector3(0,0,1):new THREE.Vector3(level<0?1:-1,0,0);
    if(new THREE.Vector3().fromBufferAttribute(normal,0).dot(desired)<0){const idx=geo.index.array;for(let i=0;i<idx.length;i+=3){const tmp=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=tmp;}geo.computeVertexNormals();}
    const mesh=new THREE.Mesh(geo,surfaceMaterial);mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=axis!=='floor';group.add(mesh);
  }
  const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
  const wet=layout.wetFloor;
  const closetFloor=material.clone(),originalFloorShader=material.onBeforeCompile;
  closetFloor.name='Closet floor / reduced ambient for LED floor wash';closetFloor.envMapIntensity=.12;
  closetFloor.onBeforeCompile=(shader,renderer)=>{originalFloorShader.call(closetFloor,shader,renderer);shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= 0.22;');};closetFloor.customProgramCacheKey=()=>material.customProgramCacheKey()+'-closet-led-floor';
  surface('Two-inch mosaic floor / original dark-brown wet area only',rect(wet.minX,wet.minZ,wet.maxX,wet.maxZ),[],'floor',-.812,mosaic);
  surface('Entry and toilet floor / transition aligned to former towel wall',getEntryFloorOutline(),[],'floor',-.812);
  surface('Vanity and connecting hall floor',rect(-4.08,-2.13,-2.08,-.28),[],'floor',-.812);
  surface('Actual Walk In 1 closet floor',[[-4.08,-.28],[-2.08,-.28],[-2.08,WALK_IN_1.backZ+.02],[-3.10,WALK_IN_1.backZ+.02],[-3.10,1.62],[-4.08,1.62]],[],'floor',-.812,closetFloor);
  surface('Closet floor',rect(-6.02,-1.61,-4.08,-.18),[],'floor',-.812);
  const niche=getShowerNicheLayout(metersPerUnit);
  surface('Back wall / shower window filled',rect(-2.07,-.83,2.025,1.565),[[-1.655,-.275,-.87,1.345],[niche.left,niche.bottom,niche.right,niche.top]],'z',-2.955);
  surface('Shower niche recessed tile back',rect(niche.left,niche.bottom,niche.right,niche.top),[],'z',niche.back);
  for(const x of [niche.left,niche.right])surface('Shower niche tiled side reveal',rect(niche.back,niche.bottom,niche.front,niche.top),[],'x',x);
  for(const y of [niche.bottom,niche.top])surface('Shower niche tiled sill or soffit',rect(niche.left,niche.back,niche.right,niche.front),[],'floor',y);
  for(const y of [niche.shelf-.012,niche.shelf+.012])surface('Shower niche single shelf tile',rect(niche.left,niche.back,niche.right,niche.front),[],'floor',y);
  surface('Shower niche shelf front edge',rect(niche.left,niche.shelf-.012,niche.right,niche.shelf+.012),[],'z',niche.front);
  group.add(createNicheBottles(metersPerUnit));
  surface('Tub side wall / tall window retained',rect(-3.07,-.83,-1.48,1.59),[[-2.87,-.275,-2.425,1.345]],'x',-1.95);
  surface('Shower side wall / tile extended to sloped ceiling',[[-3.08,-.83],[-1.48,-.83],[-1.48,2.03],[-3.08,1.545]],[[SAUNA.door.minZ,SAUNA.door.bottom,SAUNA.door.maxZ,SAUNA.door.top],[SAUNA.window.minZ,SAUNA.window.bottom,SAUNA.window.maxZ,SAUNA.window.top]],'x',1.966);
  // Original scanned pool-side tile is retained without a replacement overlay.
  const wall=layout.halfWall;
  surface('Solid half wall / shower face',rect(wall.left,wall.bottom,wall.right,wall.top),[],'z',wall.back);
  surface('Solid half wall / pool face',rect(wall.left,wall.bottom,wall.right,wall.top),[],'z',wall.front);
  surface('Solid half wall / extended end',rect(wall.back,wall.bottom,wall.front,wall.top),[],'x',wall.left);
  surface('Solid half wall / tiled cap',rect(wall.left,wall.back,wall.right,wall.front),[],'floor',wall.top);
  group.add(createFixedShowerheads(metersPerUnit));
  group.add(createSpaFixtures(metersPerUnit),createTubOptions(metersPerUnit),createCleanTubCeiling());
  group.add(createToiletCabinet(),createReferenceVanity(),createCleanToiletRoom(),createSauna(material),createTubFiller(),createBlueTowelRack(),createHangingRobe(),createWalkInOne(),createWalkInOne(2),createWalkInOne(3),createWalkInOne(4),createWalkInOne(5),createWalkInOne(6),createShowerControl());
  const entryWall=new THREE.Mesh(new THREE.BoxGeometry(.65,2.042,.045),createWallPaint());
  entryWall.name='Clean painted wall beside toilet entrance / towels removed';entryWall.position.set(-.715,.209,-.315);group.add(entryWall);
  group.traverse(o=>{if(o.isMesh){o.receiveShadow=true;if(!o.name.includes('floor'))o.castShadow=true;}});
  await addWindowDetails(group);
  group.add(createShowerWater(metersPerUnit));
  return group;
}
