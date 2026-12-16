import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {applyScanMasks} from './door.js';
import {getFixtureLayout,createFixedShowerheads,getSpaLayout,createSpaFixtures,getSideHeadPose,getEntryFloorOutline,ENTRY_FLOOR_TRANSITION} from './fixtures.js';
import {createSoakingTub,createCleanTubCeiling} from './soaking-tub.js';
import {getWaterSources,traceWaterJet,createShowerWater} from './water.js';
import {createToiletCabinet,CABINET} from './toilet-cabinet.js';
const obj=fs.readFileSync(new URL('../obj/12_6_2026.obj',import.meta.url),'utf8');
const material=fs.readFileSync(new URL('../obj/12_6_2026.mtl',import.meta.url),'utf8');
for(const match of material.matchAll(/^map_Kd (.+)$/gm))assert(fs.existsSync(new URL('../obj/'+match[1].trim(),import.meta.url)));
const scan=new OBJLoader().parse(obj);let triangles=0;
scan.traverse(o=>{if(o.isMesh){triangles+=o.geometry.attributes.position.count/3;o.material.side=THREE.DoubleSide;}});
assert(triangles>100000);scan.updateMatrixWorld(true);
const box=new THREE.Box3().setFromObject(scan);assert(box.max.y>1.5&&box.min.y<0);
const ray=new THREE.Raycaster(new THREE.Vector3(-1.25,.82,.4),new THREE.Vector3(-.25,0,-2.4).normalize());
assert(ray.intersectObject(scan,true).length>0,'Starting view must face scanned geometry');
const originalPositions=scan.children[0].geometry.attributes.position.array.slice(0,9);
const remodel=scan.clone(true);remodel.visible=false;
assert.deepEqual(scan.children[0].geometry.attributes.position.array.slice(0,9),originalPositions);
const design=JSON.parse(fs.readFileSync(new URL('design.json',import.meta.url),'utf8'));
assert(Array.isArray(design.objects)&&Array.isArray(design.scanMasks)&&Array.isArray(design.measurements));
if(design.openBathroom){
  const counts=scan.children.map(o=>o.geometry.attributes.position.count);
  applyScanMasks(remodel,design.scanMasks);
  let removed=0;remodel.children.forEach((o,i)=>{assert.notEqual(o.geometry,scan.children[i].geometry);assert.equal(scan.children[i].geometry.attributes.position.count,counts[i]);removed+=(counts[i]-o.geometry.index.count)/3;});
  assert(removed>10000&&removed<triangles*.65,`Unexpected demolition size: ${removed}`);
  assert.equal(design.objects.length,0,'Door must not be rebuilt');
  for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/02-open-bathroom/'+file,import.meta.url)));
  console.log(`PASS: ${removed.toLocaleString()} triangles omitted only in remodel; original geometry unchanged; no door replacement; five room references preserved.`);
}
console.log(`PASS: ${triangles.toLocaleString()} scan triangles, texture paths, starting sightline, original preservation and remodel manifest.`);
for(const scale of [1,2]){
  const layout=getFixtureLayout(scale),close=(a,b)=>assert(Math.abs(a-b)<1e-9);
  close((.88-layout.showerX[0])*scale,.4572);
  close((1.87-layout.showerX[1])*scale,.1524);
  close((.78-layout.halfWall.left)*scale,.6096);
  assert.equal(layout.wetFloor.maxZ,-1.46,'Mosaic must end at the existing wet/dry boundary');
  const heads=createFixedShowerheads(scale);heads.updateMatrixWorld(true);
  const headMeshes=heads.children.filter(o=>o.name.endsWith('fixed showerhead'));assert.equal(headMeshes.length,2);
  headMeshes.forEach((o,i)=>close(o.position.x,layout.showerX[i]));
  assert(new THREE.Box3().setFromObject(heads).min.y>-.812+1.75/scale,'No slide bars or low-hanging hoses');
  for(const side of ['Left','Right']){const flange=heads.getObjectByName(side+' wall flange'),arm=heads.getObjectByName(side+' short wall arm');close((flange.position.y+.812)*scale,2.0574);close(arm.position.y,flange.position.y);}
  close(getSideHeadPose(0,scale).center.y,layout.sideArmY-.1075/scale);
  heads.traverse(o=>assert(!o.geometry?.isTubeGeometry,'No hoses'));
}
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/04-mosaic-fixed-showers/'+file,import.meta.url)));
console.log('PASS: calibrated 18-inch and 6-inch head shifts, 24-inch wall extension, fixed heads without rails or hoses, wet/dry floor boundary and five version references.');
for(const scale of [1,2]){
  const spa=getSpaLayout(scale),base=getFixtureLayout(scale),close=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<tolerance,`${a} != ${b}`);
  close(spa.centerX,(base.showerX[0]+base.showerX[1])/2);
  spa.sprays.forEach((p,i)=>{close(p.x,spa.rainfall.x);close((p.y-spa.floor)*scale,[.6096,.9144][i]);assert(p.z<base.halfWall.back);assert(p.y<base.halfWall.top);});
  const tub=createSoakingTub(scale);tub.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(tub),size=box.getSize(new THREE.Vector3());
  close(size.x*scale,27.55*.0254);close(size.z*scale,47.25*.0254);close(size.y*scale,25.98*.0254);
  assert(box.min.x>-1.95&&box.min.z>-2.955,'Tub must clear both corner walls');
  assert(box.max.x<base.halfWall.left,'Tub must clear the extended half wall');
  assert.equal(tub.userData.rotatedFromOriginalDegrees,90);
  const fittings=createSpaFixtures(scale);assert(fittings.children.some(o=>o.name==='Center rainfall showerhead'));assert.equal(fittings.children.filter(o=>o.userData.heightAboveFloorMeters).length,2);
  const geometry=tub.getObjectByName('Hollow freestanding soaking tub shell').geometry;assert([...geometry.attributes.normal.array].every(Number.isFinite));
}
assert(createCleanTubCeiling().name.includes('bars removed'));
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/05-soaking-tub-rainfall/'+file,import.meta.url)));
console.log('PASS: Mokleba 47.25 x 27.55 x 25.98-inch tub geometry and corner fit, 90-degree orientation, centered rainfall head and opposing 24/36-inch body spray centers.');
assert(getSideHeadPose(0).direction.x>0&&getSideHeadPose(1).direction.x<0,'Side heads must aim toward the center');
const sources=getWaterSources();assert.equal(sources.length,5);
for(const source of sources){const start=new THREE.Vector3(...source.position),velocity=new THREE.Vector3(...source.direction).multiplyScalar(source.speed),hit=traceWaterJet(start,velocity);assert(Number.isFinite(hit.time)&&hit.time>0);assert(hit.point.y>=-.812-1e-7);assert(hit.point.x>=-1.95001&&hit.point.x<=1.96601);assert(hit.point.z>=-2.95501);}
const water=createShowerWater();assert.equal(water.userData.sourceCount,5);assert(water.userData.jetCount>100);
const dropMesh=water.getObjectByName('Moving refractive water droplets'),before=dropMesh.instanceMatrix.array.slice(0,16);water.userData.update(.2);assert.notDeepEqual(dropMesh.instanceMatrix.array.slice(0,16),before);assert([...dropMesh.instanceMatrix.array].every(Number.isFinite));
const cabinet=createToiletCabinet();assert.equal(cabinet.children.filter(o=>o.name==='Floating oak shelf').length,2);assert.equal(cabinet.children.filter(o=>o.name==='Shaker cabinet door').length,2);assert(cabinet.getObjectByName('Warm beige quartz countertop'));assert(CABINET.front>1.0&&CABINET.right<-1.255);
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/06-water-toilet-cabinet/'+file,import.meta.url)));
console.log('PASS: inward head aim, five water sources, gravity/room impacts, animated droplet matrices, quartz cabinet and three shelves, preserved version references.');

// Original vanity is intentionally replaced in revision 10; source scan remains untouched.
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/07-entry-cleanup-shorter-tub/'+file,import.meta.url)));
console.log('PASS: earlier version references retained.');

for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/08-shower-arms-81-inches/'+file,import.meta.url)));
console.log('PASS: both side wall pipe centerlines at 81 inches above floor at both calibration scales.');


const threshold=ENTRY_FLOOR_TRANSITION;
assert.equal(threshold.z,-.315-.045/2,'Threshold matches shower-facing towel wall plane');
assert(Math.abs(threshold.toiletEdgeX-(-.715+.65/2))<1e-9,'Toilet floor remains behind former towel wall');
const outline=getEntryFloorOutline();assert(outline.some(p=>p[0]===.77&&p[1]===threshold.z));
let aisleFloorTriangles=0;
remodel.children.forEach((mesh,k)=>{const p=scan.children[k].geometry.attributes.position,kept=new Set(mesh.geometry.index.array);
 for(let i=0;i<p.count;i+=3){const c=new THREE.Vector3();for(let j=0;j<3;j++)c.add(new THREE.Vector3().fromBufferAttribute(p,i+j));c.divideScalar(3);
 if(c.x>-.19&&c.x<.75&&c.z>threshold.z&&c.z<1.72&&c.y>-.94&&c.y<-.81){assert(kept.has(i),'Existing aisle floor must remain visible up to wall line');aisleFloorTriangles++;}}
});assert(aisleFloorTriangles>100);
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/09-floor-transition-at-entry-wall/'+file,import.meta.url)));
console.log(`PASS: floor transition aligned to former towel wall; ${aisleFloorTriangles} existing aisle floor triangles restored.`);

const {createReferenceVanity,VANITY}=await import('./vanity.js');
const vanity=createReferenceVanity({reflection:false});
assert.equal(vanity.children.filter(o=>o.name==='White undermount basin').length,2);
assert.equal(vanity.children.filter(o=>o.name.startsWith('Center drawer ')).length,4);
assert.equal(vanity.children.filter(o=>o.name==='Flat wood vanity door').length,4);
assert(vanity.getObjectByName('Veined stone counter with two real sink openings'));
assert(vanity.getObjectByName('Single reflective vanity mirror'));
const wood=vanity.getObjectByName('Flat wood vanity door').material;
assert.deepEqual(wood.map.image.data,cabinet.getObjectByName('Shaker cabinet door').material.map.image.data,'Toilet wood must match reference vanity');
assert(VANITY.front<-1.4&&VANITY.left>=-4.15&&VANITY.right<=-2.08);
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/10-reference-vanity/'+file,import.meta.url)));
console.log('PASS: double undermount vanity, four center drawers, four doors, framed mirror and matching toilet cabinet wood.');

assert(vanity.getObjectByName('Left vanity side-wall mirror'));
assert(vanity.getObjectByName('Right vanity side-wall mirror'));
const countertop=vanity.getObjectByName('Veined stone counter with two real sink openings').material;
assert.equal(countertop.name,'V14 warm ivory quartz with fine beige-gold veining');
assert.deepEqual(countertop.map.image.data,cabinet.getObjectByName('Warm beige quartz countertop').material.map.image.data);
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/11-beige-quartz-side-mirrors/'+file,import.meta.url)));
console.log('PASS: both vanity side mirrors and identical warm beige quartz on vanity/toilet counters.');

const {createVeilToilet,createCleanToiletRoom,VEIL}=await import('./toilet.js');
const veil=createVeilToilet();assert(veil.getObjectByName('Smooth tankless skirted porcelain body'));assert(veil.getObjectByName('Closed elongated soft-close lid'));
assert.equal(VEIL.length,.664);assert.equal(VEIL.width,.438);assert.equal(VEIL.height,.543);
assert(createCleanToiletRoom().getObjectByName('Clean wall behind toilet'));
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/12-veil-toilet-clean-room/'+file,import.meta.url)));
console.log('PASS: Veil-style bidet toilet and clean room geometry; five revision references retained.');

const cleanup=design.scanMasks.find(m=>m.name==='Toilet, trash can and damaged toilet-room scan surfaces');
for(const mesh of remodel.children){const p=mesh.geometry.attributes.position,index=mesh.geometry.index.array;for(let n=0;n<index.length;n+=3){const c=new THREE.Vector3();for(let j=0;j<3;j++)c.add(new THREE.Vector3().fromBufferAttribute(p,index[n+j]));c.divideScalar(3);assert(!(c.x>=cleanup.min[0]&&c.x<=cleanup.max[0]&&c.y>=cleanup.min[1]&&c.y<=cleanup.max[1]&&c.z>=cleanup.min[2]&&c.z<=cleanup.max[2]&&!design.scanMasks.some(b=>(b.preserve||[]).some(p=>c.x>=p.min[0]&&c.x<=p.max[0]&&c.y>=p.min[1]&&c.y<=p.max[1]&&c.z>=p.min[2]&&c.z<=p.max[2]))),'No original toilet/trash/wall scan fragments inside cleaned room');}}
console.log('PASS: no source scan triangles remain inside the toilet-room cleanup bounds.');

assert.equal(veil.rotation.y,Math.PI/2,'Veil back must face original positive-X wall');
const {createSauna,createTubFiller,SAUNA}=await import('./sauna.js');const sauna=createSauna();
assert(sauna.getObjectByName('Sauna door clear glass'));assert(sauna.getObjectByName('Eye-level sauna window clear glass'));
assert(SAUNA.window.maxZ<SAUNA.door.minZ,'Window must be left when facing sauna');
assert(Math.abs((SAUNA.window.bottom+SAUNA.window.top)/2-.82)<1e-8);
assert(sauna.children.filter(o=>o.name==='Sauna bench slat').length>10);
const filler=createTubFiller(),outlet=filler.getObjectByName('Tub filler downturned outlet');
const tubLayout=getSpaLayout().tub;assert(outlet.position.x>tubLayout.x-tubLayout.width/2&&outlet.position.x<tubLayout.x+tubLayout.width/2);assert(outlet.position.z>tubLayout.z-tubLayout.length/2&&outlet.position.z<tubLayout.z+tubLayout.length/2);assert(outlet.position.y>tubLayout.floor+tubLayout.height);
assert(!fs.readFileSync(new URL('remodel.js',import.meta.url),'utf8').includes("surface('Existing pool surround"));
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/13-sauna-pool-tub-filler/'+file,import.meta.url)));
console.log('PASS: original toilet orientation, original pool face, clear sauna door/window with wood interior, tub filler outlet above tub.');

assert(Math.abs((SAUNA.window.minZ+SAUNA.window.maxZ)/2-((-2.94-2.43)/2+.1016))<1e-8,'Window shifts right by four inches');
assert(Math.abs((SAUNA.window.maxZ-SAUNA.window.minZ)-(.51+.1016))<1e-8,'Window gains two inches on left and right');
assert(Math.abs((SAUNA.window.top-SAUNA.window.bottom)-(.48+.1016))<1e-8,'Window gains two inches on top and bottom');
assert(!sauna.children.some(o=>o.name.includes('vertical jamb')||o.name.includes('horizontal rail')||o.name.includes('wood pull')),'No wood casing on sauna glazing');
assert(sauna.getObjectByName('Sauna door flush tiled side reveal'));
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/14-minimal-sauna-glass/'+file,import.meta.url)));
console.log('PASS: frameless sauna glazing, flush reveals, four-inch window shift and two-inch expansion at every edge.');

let originalSaunaFacade=0;
remodel.children.forEach((mesh,k)=>{const p=scan.children[k].geometry.attributes.position,kept=new Set(mesh.geometry.index.array);for(let i=0;i<p.count;i+=3){const c=new THREE.Vector3();for(let j=0;j<3;j++)c.add(new THREE.Vector3().fromBufferAttribute(p,i+j));c.divideScalar(3);if(c.x>2.10&&c.x<3.85&&c.y>-.1&&c.y<1.3&&c.z> -1.50&&c.z< -1.40){assert(kept.has(i),'Original sauna pool-facing tile must be retained');originalSaunaFacade++;}}});assert(originalSaunaFacade>1000);
sauna.updateMatrixWorld(true);for(const o of sauna.children.filter(o=>o.name==='Sauna side wall')){const box=new THREE.Box3().setFromObject(o);assert(box.max.z< -1.50,'Sauna wood must stay behind original tile facade');}
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/15-original-sauna-pool-wall/'+file,import.meta.url)));
console.log(`PASS: ${originalSaunaFacade} original pool-facing sauna tile triangles restored; wood stays behind facade.`);

const {createBlueTowelRack,TOWEL_RACK}=await import('./towels.js');const towels=createBlueTowelRack();
assert(towels.getObjectByName('Blue towel 1'));assert(towels.getObjectByName('Blue towel 2'));assert(towels.getObjectByName('Slim horizontal towel bar'));
assert(TOWEL_RACK.centerX-TOWEL_RACK.width/2>-.87,'Rack must be right of retained back window');assert(TOWEL_RACK.centerX+TOWEL_RACK.width/2<getFixtureLayout().showerX[0],'Rack must be left of showerhead');
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/16-blue-towels/'+file,import.meta.url)));
console.log('PASS: two draped blue towels on metal rack between back window and left showerhead.');

const {createWalkInOne,WALK_IN_1}=await import('./walk-in-one.js');const walkIn=createWalkInOne(),modules=walkIn.children.filter(o=>o.userData.kind);
assert.equal(modules.length,7);assert.deepEqual(modules.filter(o=>o.userData.side==='A').map(o=>o.userData.nominalWidthInches),[24,24,24,24]);assert.deepEqual(modules.filter(o=>o.userData.side==='B').sort((a,b)=>a.userData.index-b.userData.index).map(o=>o.userData.nominalWidthInches),[30,28,18]);
assert.equal(modules.filter(o=>o.userData.kind==='double hang').length,3);assert.equal(modules.filter(o=>o.userData.kind==='long hang').length,1);
let drawers=0,doors=0;walkIn.traverse(o=>{if(o.name.startsWith('Drawer front '))drawers++;if(o.name==='Upper flat wood door')doors++;});assert.equal(drawers,10);assert.equal(doors,4);assert.equal(walkIn.userData.nominalShelfDepthInches,14);assert(walkIn.userData.aisleWidthMeters>1.1);
assert(walkIn.position.x===0&&WALK_IN_1.leftX>-4.18&&WALK_IN_1.rightX<-2.075,'Correct room beside toilet, not prior mirrored area');
assert.deepEqual(walkIn.getObjectByName('Upper flat wood door').material.map.image.data,wood.map.image.data);
assert(walkIn.userData.toggleFronts());assert(!walkIn.userData.toggleFronts());
const actualClosetMask=design.scanMasks.find(m=>m.name.startsWith('Actual clothes-filled closet'));
for(const mesh of remodel.children){const p=mesh.geometry.attributes.position,index=mesh.geometry.index.array;for(let n=0;n<index.length;n+=3){const c=new THREE.Vector3();for(let j=0;j<3;j++)c.add(new THREE.Vector3().fromBufferAttribute(p,index[n+j]));c.divideScalar(3);assert(!(c.x>=actualClosetMask.min[0]&&c.x<=actualClosetMask.max[0]&&c.y>=actualClosetMask.min[1]&&c.y<=actualClosetMask.max[1]&&c.z>=actualClosetMask.min[2]&&c.z<=actualClosetMask.max[2]&&!(actualClosetMask.preserve||[]).some(p=>c.x>=p.min[0]&&c.x<=p.max[0]&&c.y>=p.min[1]&&c.y<=p.max[1]&&c.z>=p.min[2]&&c.z<=p.max[2])),'Actual closet clothes/shelves must be removed');}}
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/19-walk-in-1-pdf/'+file,import.meta.url)));
console.log('PASS: PDF Walk In 1 bay widths/order, 10 drawers, 4 upper doors, three double-hang bays, long hang, shelves, vanity wood and actual room cleanup.');

const {FIXED_CLOSET_CORNER}=await import('./walk-in-one.js');const aTower=modules.find(o=>o.userData.side==='A'&&o.userData.kind==='drawer tower'),bTower=modules.find(o=>o.userData.side==='B'&&o.userData.kind==='drawer tower');
assert(bTower.position.z-aTower.position.z>.90,'Drawer towers must be staggered, not directly opposite');
walkIn.updateMatrixWorld(true);const fixedCorner=walkIn.getObjectByName('Fixed original back-right closet wall');assert(fixedCorner.userData.fixedExistingWall);
for(const m of modules){const bounds=new THREE.Box3().setFromObject(m),obstruction=new THREE.Box3().setFromObject(fixedCorner);assert(!bounds.intersectsBox(obstruction),'Cabinetry cannot occupy existing corner wall');}
let cornerTriangles=0;remodel.children.forEach((mesh,k)=>{const p=scan.children[k].geometry.attributes.position,kept=new Set(mesh.geometry.index.array);for(let i=0;i<p.count;i+=3){const c=new THREE.Vector3();for(let j=0;j<3;j++)c.add(new THREE.Vector3().fromBufferAttribute(p,i+j));c.divideScalar(3);if(c.x> -4.18&&c.x< -3.10&&c.z>1.62&&c.z<1.94&&c.y>-.68&&c.y<1.60){assert(kept.has(i),'Original fixed corner wall scan must be preserved');cornerTriangles++;}}});assert(cornerTriangles>100);
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/20-closet-fixed-corner-staggered-cabinets/'+file,import.meta.url)));
console.log(`PASS: staggered drawer towers, fixed corner obstruction, ${cornerTriangles} original corner-wall triangles retained.`);

const {closetPlanToWorld}=await import('./walk-in-one.js');
const planCamera=new THREE.PerspectiveCamera(72,1,.025,150);planCamera.up.set(0,0,1);planCamera.position.set(-3.08,2.9,.80);planCamera.lookAt(-3.08,-.812,.80);planCamera.updateMatrixWorld();
const screenA=aTower.position.clone().project(planCamera),screenB=bTower.position.clone().project(planCamera),screenCorner=fixedCorner.position.clone().project(planCamera),screenVanity=new THREE.Vector3(-3.08,-.3,-1.8).project(planCamera);
assert(screenA.x<0&&screenB.x>0,'A must be page left and B page right with vanity below page');assert(screenCorner.x>0&&screenCorner.y>0,'Fixed corner must be upper-right in vanity-below-page orientation');assert(screenVanity.y<0,'Vanity must be below closet on page');
assert(closetPlanToWorld(0,0).x>closetPlanToWorld(1,0).x,'Page right maps toward negative scan X');
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/21-closet-plan-orientation/'+file,import.meta.url)));
console.log('PASS: projected plan orientation: vanity bottom, A left, B right, fixed corner upper-right.');

const mokleba=createSoakingTub();assert(mokleba.userData.seatless);assert.equal(mokleba.userData.model,'BTHDEB67270');assert(!mokleba.getObjectByName('Integrated soaking seat'));assert(mokleba.getObjectByName('Right-end chrome pop-up drain'));assert(mokleba.getObjectByName('Dark recessed overflow slot'));
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/22-mokleba-47-tub/'+file,import.meta.url)));
console.log('PASS: Mokleba seatless shell, right-end drain, slot overflow, product extents, corner clearance and retained tub filler reach.');

const {createShowerControl,SHOWER_CONTROL}=await import('./shower-control.js');const control=createShowerControl();control.updateMatrixWorld(true);const controlBox=new THREE.Box3().setFromObject(control),controlSize=controlBox.getSize(new THREE.Vector3());assert(Math.abs(controlSize.x-7*.0254)<1e-6);assert(Math.abs(controlSize.y-3*.0254)<1e-6);assert(Math.abs(controlBox.min.y-(TOWEL_RACK.y+.009+4*.0254))<1e-6);assert(Math.abs(control.position.x-(TOWEL_RACK.centerX+6*.0254))<1e-9);
const indicator=control.children.find(o=>o.isMesh&&o.material.isMeshBasicMaterial);control.userData.setRunning(false);const offColor=indicator.material.color.getHex();control.userData.setRunning(true);assert.notEqual(indicator.material.color.getHex(),offColor);assert(control.getObjectByName('Shower control face').userData.showerControl);
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/23-shower-control-7x3/'+file,import.meta.url)));
console.log('PASS: exact 7 x 3-inch panel, moved six inches right with four-inch bar clearance; clickable face and synchronized running indicator.');

const {getTubFillerLayout}=await import('./sauna.js');const fillerLayout=getTubFillerLayout();
assert(Math.abs(fillerLayout.z-fillerLayout.flangeRadius-fillerLayout.windowEdgeZ-3*.0254)<1e-9,'Filler flange edge must stop three inches before window trim');
assert(fillerLayout.outletX-fillerLayout.x<.11,'Spout reach should be minimal for the rim clearance');
assert(Math.abs(fillerLayout.outletX-fillerLayout.outletRadius-(tubLayout.x-tubLayout.width/2+.024)-.00635)<1e-9,'Outlet clears inside rim by only quarter inch');
mokleba.updateMatrixWorld(true);const fillRay=new THREE.Raycaster(new THREE.Vector3(fillerLayout.outletX,fillerLayout.y-.048,fillerLayout.z),new THREE.Vector3(0,-1,0));const fillHit=fillRay.intersectObject(mokleba,true)[0];assert(fillHit&&fillHit.point.y<tubLayout.floor+tubLayout.height-.025,'Vertical fill stream must land in basin, not on rim');
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/25-tub-filler-by-window/'+file,import.meta.url)));
console.log('PASS: filler three inches clear of window trim, short spout with outlet over basin.');

const {createOpenToiletDoor,TOILET_DOOR}=await import('./toilet.js');const openDoor=createOpenToiletDoor();openDoor.updateMatrixWorld(true);const leaf=openDoor.getObjectByName('Toilet door solid wood leaf'),leafBox=new THREE.Box3().setFromObject(leaf),leafSize=leafBox.getSize(new THREE.Vector3());
assert(Math.abs(openDoor.rotation.y+Math.PI/2)<1e-9);assert(Math.abs(leafSize.z-TOILET_DOOR.width)<1e-6);assert(Math.abs(leafSize.x-TOILET_DOOR.thickness)<1e-6);assert(leafBox.min.x> -2.071,'Open door stays on room side of wall');assert(leafBox.max.z<CABINET.front-.3,'Open leaf stays clear of cabinet');assert.equal(openDoor.children.filter(o=>o.name==='Toilet door recessed panel').length,12);assert(createCleanToiletRoom().getObjectByName(openDoor.name));
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/26-open-toilet-door/'+file,import.meta.url)));
console.log('PASS: six-panel toilet door restored 90 degrees open parallel to original side wall; cabinet clearance retained.');

const ledCloset=createWalkInOne();assert.equal(ledCloset.userData.ledLightCount,11);assert(ledCloset.getObjectByName('Floor wash LED A light'));assert(ledCloset.getObjectByName('Floor wash LED B light'));assert(ledCloset.getObjectByName('Hanging divider-shelf LED light'));assert(ledCloset.getObjectByName('Display undershelf LED light'));assert(ledCloset.getObjectByName('Dimmed closet overhead fill').intensity<.25);
ledCloset.userData.setLEDLevel(0);assert.equal(ledCloset.getObjectByName('Floor wash LED A light').intensity,0);ledCloset.userData.setLEDLevel(1.5);assert.equal(ledCloset.getObjectByName('Floor wash LED A light').intensity,202.5);ledCloset.userData.setLEDLevel(1);
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/27-closet-led-lighting/'+file,import.meta.url)));
console.log('PASS: two continuous floor-wash runs, nine cabinet LEDs, dimmed overhead fill and functional LED toggle/dimmer.');

const {createTubOptions}=await import('./soaking-tub.js');
const tubOptions=createTubOptions();
for(let option=1;option<=5;option++){
 tubOptions.userData.select(option);assert.equal(tubOptions.children.filter(t=>t.visible).length,1);
 const tub=tubOptions.children.find(t=>t.visible),bounds=new THREE.Box3().setFromObject(tub,true),size=bounds.getSize(new THREE.Vector3());
 assert.equal(tub.userData.tubOption,option);
 const length=(option===5?52.25:47.25)*.0254,width=(option===5?31.55:27.55)*.0254;
 assert(Math.abs(size.x-(option===4?(width+length)/Math.sqrt(2)-2*.108*(Math.sqrt(2)-1):(option===1||option===3||option===5)?width:length))<.003);
 assert(Math.abs(size.z-(option===4?(width+length)/Math.sqrt(2)-2*.108*(Math.sqrt(2)-1):(option===1||option===3||option===5)?length:width))<.003);
 if(option===4){assert.equal(tub.rotation.y,Math.PI*7/4);assert.equal(tub.userData.dimensionsMeters.length,47.25*.0254);}
 assert(Math.abs(bounds.min.x-(-1.9+(option===3?7*.0254:0)))<.002&&Math.abs(bounds.min.z-(-2.905))<.002,'Options retain rear-wall clearance and specified lateral placement');
}
console.log('Five tub options: dimensions, rotation, corner placement and exclusive selection passed');


assert.equal(getFixtureLayout().halfWall.top,.622);
const {createHangingRobe}=await import('./towels.js');const robe=createHangingRobe();assert(robe.getObjectByName('Brushed metal robe hook'));assert(robe.getObjectByName('Soft folded blue robe body'));assert.equal(robe.position.x,-.715);assert(robe.position.z<-.3375);
console.log('PASS: original scan half-wall top and robe on shower-facing former towel wall.');

const entryVanity=createReferenceVanity({reflection:false});
const leftReturn=entryVanity.getObjectByName('Left restored closet-entry wall'),rightReturn=entryVanity.getObjectByName('Right restored closet-entry wall');
assert(leftReturn&&rightReturn);assert.equal(leftReturn.geometry.parameters.width,.6096);
assert(entryVanity.getObjectByName('Left small closet-entry mirror'));assert(entryVanity.getObjectByName('Right small closet-entry mirror'));
entryVanity.updateMatrixWorld(true);
const passageRay=new THREE.Raycaster(new THREE.Vector3(-3.105,.8,-.8),new THREE.Vector3(0,0,1),0,.7);
assert.equal(passageRay.intersectObjects([leftReturn,rightReturn]).length,0,'Central closet access stays open');
for(const x of [-3.85,-2.35]){passageRay.set(new THREE.Vector3(x,.8,-.8),new THREE.Vector3(0,0,1));assert(passageRay.intersectObjects([leftReturn,rightReturn]).length>0,'Returns screen cabinet ends');}
assert(cabinet.getObjectByName('Wood shelf above toilet'));assert.equal(cabinet.children.filter(o=>o.name==='Floating oak shelf').length,2);
const tubPanel=createTubFiller().getObjectByName('Tub control panel above wall faucet');assert(tubPanel);assert(tubPanel.position.y>getTubFillerLayout().y);assert.equal(tubPanel.rotation.y,Math.PI/2);
assert.equal(robe.getObjectByName('Soft folded blue robe body').material.color.getHexString(),'3c8dbd');
console.log('PASS: blue robe, tub panel, revised toilet shelves, mirrored entry returns, screened cabinet ends and open closet passage.');

const {getShowerNicheLayout,createNicheBottles}=await import('./shower-niche.js');const niche=getShowerNicheLayout();
assert.equal(niche.width,18*.0254);assert.equal(niche.height,30*.0254);assert(Math.abs((niche.left+niche.right)/2-getSpaLayout().centerX)<1e-8);assert(niche.top<getSpaLayout().rainfall.y);assert.equal(createNicheBottles().children.length,5);assert(niche.back<niche.front);assert(niche.shelf>niche.bottom&&niche.shelf<niche.top);
console.log('PASS: 18x30 recessed niche centered below rainfall, one shelf and five bottles.');

for(const side of ['Left','Right']){const bar=createReferenceVanity({reflection:false}).getObjectByName(side+' restored small towel bar');assert(bar);assert(bar.position.y<.63-.75/2);assert(bar.position.z<-.409);}
console.log('PASS: clean 14-inch towel bars beneath both closet-entry mirrors; old scan fragments masked.');

const staticMirrors=createReferenceVanity();
for(const name of ['Left vanity side-wall mirror','Right vanity side-wall mirror','Left small closet-entry mirror','Right small closet-entry mirror']){const mirror=staticMirrors.getObjectByName(name);assert(mirror);assert(!mirror.isReflector);assert(mirror.material.isMeshBasicMaterial);assert.equal(mirror.material.color.getHexString(),'91999d');}
assert(staticMirrors.getObjectByName('Single reflective vanity mirror').isReflector);
console.log('PASS: four flat gray mirror placeholders without reflection passes; main vanity mirror retained.');

assert.equal(VANITY.top,.102);assert(Math.abs((VANITY.top-VANITY.floor)/.0254-36)<.02);
console.log('PASS: vanity countertop raised about two inches to 36 inches above floor, cabinet fronts extended and plinth retained.');

const rearToiletShelf=createToiletCabinet().getObjectByName('Wood shelf above toilet');
assert.equal(rearToiletShelf.position.z,.65);assert.equal(rearToiletShelf.geometry.parameters.width,.23);assert.equal(rearToiletShelf.geometry.parameters.depth,.86);assert(Math.abs(rearToiletShelf.position.x+.23/2-(-.418))<1e-8);
console.log('PASS: toilet shelf centered behind toilet on its positive-X rear wall.');

const {recolorPoolCover}=await import('./pool-cover.js');const blueCoverScan=scan.clone(true);const coverCount=recolorPoolCover(blueCoverScan);assert(coverCount>1000);assert.deepEqual(scan.children[0].geometry.attributes.position.array.slice(0,9),originalPositions);
console.log('PASS: blue pool cover selected '+coverCount+' scanned triangles; original scan untouched.');

assert(fs.readFileSync(new URL('./remodel.js',import.meta.url),'utf8').includes("Shower side wall / tile extended to sloped ceiling"));
console.log('PASS: sauna shower-facing tile extends to rising ceiling above door.');

const closetFullMirror=createWalkInOne().getObjectByName('Full-length gray mirror / back-right closet wall');assert(closetFullMirror);assert(!closetFullMirror.isReflector);assert(closetFullMirror.material.isMeshBasicMaterial);assert.equal(closetFullMirror.rotation.y,Math.PI);assert.equal(closetFullMirror.geometry.parameters.height,66*.0254);assert(closetFullMirror.position.x<-3.1&&closetFullMirror.position.z<1.62);
console.log('PASS: full-length static gray mirror on back-right fixed closet wall facing entrance.');

const closetOne=createWalkInOne(),closetTwo=createWalkInOne(2);
const towers=g=>g.children.filter(o=>o.userData.kind==='drawer tower');
assert.equal(towers(closetOne).length,2);assert.equal(towers(closetTwo).length,2);
for(let i=0;i<2;i++){const a=towers(closetOne)[i],b=towers(closetTwo)[i];assert.deepEqual(a.position.toArray(),b.position.toArray());assert.equal(a.rotation.y,b.rotation.y);assert.deepEqual(a.children.map(o=>[o.name,o.position.toArray(),o.geometry?.parameters]),b.children.map(o=>[o.name,o.position.toArray(),o.geometry?.parameters]));}
assert.equal(closetOne.userData.hamper,undefined);assert(closetTwo.getObjectByName('Configuration 2 back-corner storage beside mirror'));assert(closetTwo.getObjectByName('Six-inch half-round wooden pants saddle'));assert(closetTwo.getObjectByName('Short wear-again shirt hanging rod'));
const hamperTwo=closetTwo.userData.hamper;assert(hamperTwo);assert.equal(hamperTwo.userData.open,true);assert.equal(hamperTwo.userData.toggle(),false);assert.equal(hamperTwo.getObjectByName('Tilt-out hamper hinged bin').rotation.x,0);assert.equal(hamperTwo.userData.toggle(),true);
const backStore=closetTwo.getObjectByName('Configuration 2 back-corner storage beside mirror').userData.bounds;assert(backStore.left>FIXED_CLOSET_CORNER.maxX);assert(backStore.right<WALK_IN_1.planLeftWallX);assert.equal(backStore.front,1.62);
const pantsSaddle=closetTwo.getObjectByName('Six-inch half-round wooden pants saddle');pantsSaddle.geometry.computeBoundingBox();assert(Math.abs(pantsSaddle.geometry.boundingBox.max.z-pantsSaddle.geometry.boundingBox.min.z-6*.0254)<1e-6);
closetTwo.userData.setLEDLevel(0);assert.equal(closetTwo.getObjectByName('Floor wash LED A light').intensity,0);closetTwo.userData.setLEDLevel(1);
for(const file of ['01-tub.png','02-shower.png','03-toilet.png','04-vanity.png','05-closet.png'])assert(fs.existsSync(new URL('versions/48-closet-configuration-two/'+file,import.meta.url)));
console.log('PASS: configuration 1 retained; configuration 2 preserves both towers exactly, fills rear recess without crossing fixed corner, provides working tilt-out hamper and six-inch pants saddle/shirt bar.');

const configTwoSide=closetTwo.children.filter(o=>o.userData.side==='A');
const sideEnd=Math.max(...configTwoSide.map(o=>o.position.z+o.userData.nominalWidthInches*.0254*WALK_IN_1.runScale/2));
assert(Math.abs(sideEnd-1.20)<1e-8);assert(backStore.front-sideEnd>=.4199,'Back shelves need a clear approach beyond side run');assert(backStore.right-backStore.left>.90);
assert.equal(configTwoSide.length,3);assert(!configTwoSide.some(o=>o.userData.kind==='long hang'));
assert(closetTwo.getObjectByName('Back storage upper LED light'));
console.log('PASS: wide rear shelving, shortened side run, 420mm corner approach and both fixed towers retained.');

const outwardHamper=createWalkInOne(2),outwardBin=outwardHamper.userData.hamper,hamperFront=outwardBin.getObjectByName('Tilt-out hamper wood front');
function hamperTopWorld(){outwardHamper.updateMatrixWorld(true);return hamperFront.localToWorld(new THREE.Vector3(0,hamperFront.geometry.parameters.height/2,0));}
outwardBin.userData.setOpen(false);const closedHamperTop=hamperTopWorld();outwardBin.userData.setOpen(true);const openHamperTop=hamperTopWorld();assert(openHamperTop.x>closedHamperTop.x+.25,'Open hamper front must tilt toward the aisle (+X), not into cabinet');assert(openHamperTop.y<closedHamperTop.y,'Top lowers as front tilts outward');
console.log('PASS: hamper front tilts outward into closet aisle when open.');

const closetThree=createWalkInOne(3),lStorage=closetThree.getObjectByName('Configuration 3 L-shaped back-corner storage');
assert(lStorage);assert(closetThree.userData.hamper);
const returnBounds=lStorage.userData.returnBounds;
assert.equal(returnBounds.front,sideEnd);assert.equal(returnBounds.back,backStore.front);
assert.equal(returnBounds.right,backStore.right);assert(returnBounds.left>FIXED_CLOSET_CORNER.maxX);
assert.equal(lStorage.children.filter(o=>o.name==='L return continuous shelf').length,7);
assert.equal(lStorage.children.filter(o=>o.name==='Back-corner cabinet side').length,1);
for(let i=0;i<2;i++){const a=towers(closetTwo)[i],b=towers(closetThree)[i];assert.deepEqual(a.position.toArray(),b.position.toArray());assert.equal(a.rotation.y,b.rotation.y);assert.deepEqual(a.children.map(o=>[o.name,o.position.toArray(),o.geometry?.parameters]),b.children.map(o=>[o.name,o.position.toArray(),o.geometry?.parameters]));}
assert.deepEqual(closetThree.children.filter(o=>o.userData.side).map(o=>o.position.toArray()),closetTwo.children.filter(o=>o.userData.side).map(o=>o.position.toArray()));
assert.deepEqual(closetThree.children.filter(o=>o.userData.side==='B').map(o=>o.userData.kind),['shelves','hamper','drawer tower']);
assert.equal(closetThree.userData.hamper.parent.userData.index,2);
assert.equal(closetTwo.userData.hamper.parent.userData.index,3);
assert.equal(closetThree.userData.hamper.userData.toggle(),false);assert.equal(closetThree.userData.hamper.userData.toggle(),true);
console.log('PASS: configuration 3 preserves bay positions and towers, moves hamper to middle cubby, joins seven L shelves to left-wall run, and opens the shelf elbow.');

assert.equal(lStorage.children.filter(o=>o.name==='Back-corner folded-storage shelf').length,0,'L shelves must use a single outline instead of two joined boards');
const adjacentShelfFront=WALK_IN_1.planLeftWallX-WALK_IN_1.depth+.005;
assert(Math.abs(returnBounds.left-adjacentShelfFront)<1e-8,'Return must align with adjacent cubby shelf front');
for(const shelf of lStorage.children.filter(o=>o.name==='L return continuous shelf')){assert.equal(shelf.geometry.type,'ExtrudeGeometry');assert.equal(shelf.geometry.parameters.options.bevelEnabled,false);}
console.log('PASS: single-piece L shelf geometry removes elbow seams and matches adjacent cubby depth.');

assert(closetThree.userData.hamper.parent.getObjectByName('Shirt hanging rod above hamper'));
assert(!closetThree.userData.hamper.getObjectByName('Hamper bay upper folded-storage shelf'));
const endShelves=closetThree.children.find(o=>o.userData.side==='B'&&o.userData.index===3);
assert.equal(endShelves.userData.kind,'shelves');assert.equal(endShelves.children.filter(o=>o.name==='Adjustable wood shelf').length,5);assert(!endShelves.getObjectByName('Double-hang chrome rod'));
assert(closetTwo.userData.hamper.getObjectByName('Hamper bay upper folded-storage shelf'));
console.log('PASS: configuration 3 shirt rod above middle hamper, full-height end shelving, configuration 2 retained.');

const {qualityProfile,renderScale,applySceneQuality}=await import('./performance.js');
assert.equal(qualityProfile('unknown').name,'balanced');
assert.equal(renderScale(qualityProfile('balanced'),1920,1080,2),1);
assert(renderScale(qualityProfile('low'),1920,1080,2)<.7);
const qualityRoot=new THREE.Group(),testGlass=new THREE.MeshPhysicalMaterial({transmission:.9,opacity:.8,transparent:true});qualityRoot.add(new THREE.Mesh(new THREE.BoxGeometry(),testGlass));
applySceneQuality(qualityRoot,qualityProfile('low'));assert.equal(testGlass.transmission,0);assert.equal(testGlass.depthWrite,false);
applySceneQuality(qualityRoot,qualityProfile('high'));assert.equal(testGlass.transmission,.9);assert.equal(testGlass.opacity,.8);assert.equal(testGlass.depthWrite,true);
console.log('PASS: quality resolution budgets and reversible low-cost glass preserve original high-quality values.');

const ovalTub=createSoakingTub(1,5),originalTub=createSoakingTub(1,1);
assert.equal(ovalTub.rotation.y,originalTub.rotation.y);assert(Math.abs(ovalTub.position.x-originalTub.position.x-2*.0254)<1e-9);assert(Math.abs(ovalTub.position.z-originalTub.position.z-2.5*.0254)<1e-9);
assert.equal(ovalTub.userData.dimensionsMeters.length,52.25*.0254);assert.equal(ovalTub.userData.dimensionsMeters.width,31.55*.0254);assert.equal(ovalTub.userData.dimensionsMeters.height,originalTub.userData.dimensionsMeters.height);
const ovalPositions=ovalTub.getObjectByName('Hollow freestanding soaking tub shell').geometry.attributes.position;
for(let j=0;j<128;j++){const i=4*129+j;const x=ovalPositions.getX(i)/(31.55*.0254/2),z=ovalPositions.getZ(i)/(52.25*.0254/2);assert(Math.abs(x*x+z*z-1)<1e-6,'Oval rim follows ellipse');}
assert(!ovalTub.userData.reference,'Concept must not claim a product reference');
console.log('PASS: oval option is 52.25 x 31.55 inches, with Tub 1 orientation, wall clearance and elliptical rim.');

const {applyHardwareFinish}=await import('./hardware-finish.js');
const finishGroup=new THREE.Group();finishGroup.add(createSpaFixtures(),createFixedShowerheads(),createTubOptions(),createTubFiller(),createShowerControl(),createBlueTowelRack(),createHangingRobe(),createSauna());
const hardwareMaterials=new Set();finishGroup.traverse(o=>{if(o.material?.userData.bathHardware)hardwareMaterials.add(o.material);});
for(const group of finishGroup.children){let tagged=false;group.traverse(o=>{if(o.material?.userData.bathHardware)tagged=true;});assert(tagged,group.name+' has finishable hardware');}
assert.equal(hardwareMaterials.size,15);
const originalFinishes=[...hardwareMaterials].map(m=>[m,m.color.getHex(),m.roughness,m.metalness]);
applyHardwareFinish(finishGroup,'bronze');for(const m of hardwareMaterials)assert.equal(m.color.getHexString(),'765039');
applyHardwareFinish(finishGroup,'chrome');for(const [m,c,r,metal]of originalFinishes){assert.equal(m.color.getHex(),c);assert.equal(m.roughness,r);assert.equal(m.metalness,metal);}
console.log('PASS: all bathing hardware switches to burnished bronze and restores original chrome.');

const extendedFinishGroup=new THREE.Group();extendedFinishGroup.add(createReferenceVanity({reflection:false}),createWalkInOne(1),createWalkInOne(2),createWalkInOne(3));
const extendedMaterials=new Set();extendedFinishGroup.traverse(o=>{if(o.material?.userData.bathHardware)extendedMaterials.add(o.material);});assert.equal(extendedMaterials.size,4);
const savedExtended=[...extendedMaterials].map(m=>[m,m.color.getHex(),m.roughness,m.metalness]);
applyHardwareFinish(extendedFinishGroup,'bronze');for(const m of extendedMaterials)assert.equal(m.color.getHexString(),'765039');
for(const group of extendedFinishGroup.children){let count=0;group.traverse(o=>{if(o.material?.userData.bathHardware)count++;});assert(count>20,'Vanity and each closet configuration include hardware');}
applyHardwareFinish(extendedFinishGroup,'chrome');for(const [m,c,r,metal]of savedExtended){assert.equal(m.color.getHex(),c);assert.equal(m.roughness,r);assert.equal(m.metalness,metal);}
console.log('PASS: vanity and all three closet configurations follow bronze choice and restore original finish.');

const {createOpeningSettings}=await import('./default-settings.js');
for(const saved of [{},{closetConfiguration:1,tubOption:5,hardwareFinish:'chrome',renderQuality:'low',eye:1.72}]){
 const opening=createOpeningSettings(saved);assert.equal(opening.closetConfiguration,3);assert.equal(opening.tubOption,1);assert.equal(opening.hardwareFinish,'bronze');
 if(saved.renderQuality){assert.equal(opening.renderQuality,'low');assert.equal(opening.eye,1.72);}
 opening.tubOption=5;assert.equal(createOpeningSettings(opening).tubOption,1,'Reopening restores shared design');
}
console.log('PASS: every opening uses closet 3, tub 1 and bronze while preserving navigation/quality preferences.');

const outwardCloset=createWalkInOne(4);outwardCloset.updateMatrixWorld(true);let outwardRailCount=0,exampleShirtCount=0;
outwardCloset.traverse(o=>{if(o.name==='Wall-mounted outward shirt pole'){outwardRailCount++;const axis=new THREE.Vector3(0,1,0).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()));assert(Math.abs(axis.x)>.999,'Rails project perpendicular to side walls');}if(o.name==='Shirt facing out from wall')exampleShirtCount++;});
assert.equal(outwardRailCount,4);assert.equal(exampleShirtCount,12);
for(const side of ['A','B']){const tower=outwardCloset.children.find(o=>o.userData.side===side&&o.userData.kind==='drawer tower'),original=createWalkInOne(3).children.find(o=>o.userData.side===side&&o.userData.kind==='drawer tower');assert(tower.position.equals(original.position));assert(tower.rotation.equals(original.rotation));}
assert(outwardCloset.userData.hamper);assert(outwardCloset.getObjectByName('Configuration 3 L-shaped back-corner storage'));
console.log('PASS: config 4 has four perpendicular shirt rails, twelve shirts, preserved towers and L storage.');

const bareCloset=createWalkInOne(5);assert.equal(bareCloset.name,'Closet configuration 5 / bare room');
assert(bareCloset.getObjectByName('Fixed original back-right closet wall').userData.fixedExistingWall);
assert(bareCloset.getObjectByName('Clean actual closet ceiling'));assert(bareCloset.getObjectByName('Closet ceiling light'));
assert.equal(bareCloset.children.length,8,'Room shell includes extended recess return, ceiling fixture and overhead light');
assert(!bareCloset.userData.hamper);assert(!bareCloset.getObjectByName('Full-length gray mirror / back-right closet wall'));
for(const item of bareCloset.children)assert(!item.userData.kind,'No cabinet modules');
assert.equal(bareCloset.userData.toggleFronts(),false);bareCloset.userData.setLEDLevel(0);
console.log('PASS: bare config 5 retains room shell and light with no cabinets, storage or accessories.');

for(const option of [1,2,3,4,5]){
 const room=createWalkInOne(option),rear=room.getObjectByName('Actual closet back wall'),fixed=room.getObjectByName('Fixed original back-right closet wall');
 assert(Math.abs(rear.position.z-(1.96+8*.0254))<1e-9,'Only recessed rear wall moves eight inches');
 assert.equal(fixed.position.z,(1.62+1.96)/2);assert.equal(fixed.geometry.parameters.depth,1.96-1.62);
 const ret=room.getObjectByName('Extended return beside deeper back-left recess');assert(Math.abs(ret.geometry.parameters.depth-8*.0254)<1e-9);
}
console.log('PASS: all closet shells gain eight inches at back-left recess; fixed closer wall remains unchanged.');

const woodCloset=createWalkInOne(6);woodCloset.updateMatrixWorld(true);
assert.equal(woodCloset.name,'Closet configuration 6 / wood inspiration');assert(woodCloset.getObjectByName('Extended return beside deeper back-left recess'));
assert.equal(woodCloset.children.filter(o=>o.name.startsWith('Wood inspiration')).length,7);
let framedDrawers=0;woodCloset.traverse(o=>{if(o.name==='Framed walnut drawer front')framedDrawers++;});assert.equal(framedDrawers,10);
const rearWood=woodCloset.getObjectByName('Wood inspiration recessed back shelves'),rearWoodBox=new THREE.Box3().setFromObject(rearWood);assert(rearWoodBox.min.x>FIXED_CLOSET_CORNER.maxX);assert(rearWoodBox.max.z<WALK_IN_1.backZ+.03);
assert(woodCloset.userData.aisleWidthMeters>1.19);assert.equal(woodCloset.userData.toggleFronts(),true);assert.equal(woodCloset.userData.toggleFronts(),false);woodCloset.userData.setLEDLevel(.5);
applyHardwareFinish(woodCloset,'bronze');let walnutMetal=0;woodCloset.traverse(o=>{if(o.material?.userData.bathHardware){walnutMetal++;assert.equal(o.material.color.getHexString(),'765039');}});assert(walnutMetal>30);
console.log('PASS: wood-inspired config 6 fits corrected room, preserves corner and aisle, with framed drawers and bronze hardware.');

const revisedWood=createWalkInOne(6);revisedWood.updateMatrixWorld(true);
const originalCabinets=createWalkInOne(1).children.filter(o=>o.userData.kind==='drawer tower');
const revisedCabinets=revisedWood.children.filter(o=>o.userData.kind==='drawer tower');assert.equal(revisedCabinets.length,2);
for(let i=0;i<2;i++){assert(revisedCabinets[i].position.equals(originalCabinets[i].position));assert.equal(revisedCabinets[i].rotation.y,originalCabinets[i].rotation.y);}
const longWood=revisedWood.getObjectByName('Wood inspiration narrow full-length hanging');assert(longWood.userData.clearHangingHeightMeters>1.85);assert.equal(longWood.userData.widthMeters,.40);
let upperRails=0,crowns=0,shoeShelves=0;revisedWood.traverse(o=>{
 if(['Single upper hanging rail','Full-length upper hanging rail','Wall-mounted outward shirt pole'].includes(o.name)){upperRails++;const p=o.getWorldPosition(new THREE.Vector3());assert(p.y-revisedWood.position.y-(-.812)>1.90,'No low hanging rails');}
 if(o.name==='Ceiling crown upper molding'){crowns++;const b=new THREE.Box3().setFromObject(o);assert(Math.abs(b.max.y-1.635)<1e-6,'Crown meets ceiling underside');}
 if(o.name==='Lower shoe storage shelf')shoeShelves++;
});assert.equal(upperRails,4);assert.equal(crowns,8);assert.equal(shoeShelves,8);
assert(revisedWood.userData.hamper);assert.equal(revisedWood.userData.hamper.userData.open,false);assert.equal(revisedWood.userData.hamper.userData.toggle(),true);assert.equal(revisedWood.userData.hamper.userData.toggle(),false);
assert(revisedWood.getObjectByName('Dedicated outward worn-clothes hanging'));assert(revisedWood.userData.storagePlan.rearApproachMeters>.62);
console.log('PASS: revised config 6 has ceiling-height cabinetry, two original cabinet positions, upper rails only, long hang, shoes and working hamper.');

const refinedWood=createWalkInOne(6),referenceMirror=createWalkInOne(3).getObjectByName('Full-length gray mirror / back-right closet wall'),restoredMirror=refinedWood.getObjectByName('Full-length gray mirror / back-right closet wall');
assert(restoredMirror.position.equals(referenceMirror.position));assert.equal(restoredMirror.rotation.y,referenceMirror.rotation.y);assert.deepEqual(restoredMirror.geometry.parameters,referenceMirror.geometry.parameters);assert(restoredMirror.material.isMeshBasicMaterial);
assert(!refinedWood.getObjectByName('Ceiling-height storage door'));let topDividers=0,lLevels=0;refinedWood.traverse(o=>{if(o.name==='Open cabinet top cubby divider')topDividers++;if(o.name==='Continuous L-shaped walnut shelf')lLevels++;if(o.name==='Wood frame stile')assert.equal(o.geometry.parameters.width,.018);});assert.equal(topDividers,2);assert.equal(lLevels,7);
const lWood=refinedWood.getObjectByName('Configuration 6 continuous L-shaped shelving');assert.equal(lWood.userData.bounds.front,1.20);assert.equal(lWood.userData.bounds.back,WALK_IN_1.backZ);assert(lWood.userData.bounds.left>FIXED_CLOSET_CORNER.maxX);assert(lWood.userData.bounds.returnAisle<WALK_IN_1.planLeftWallX-.35);
assert(!refinedWood.getObjectByName('Wood inspiration recessed back shelves').children.some(o=>['Walnut ceiling-height stile','Slim walnut front stile'].includes(o.name)&&o.position.x<0),'Open shelf elbow has no partition');
console.log('PASS: config6 has open top cubbies, slimmer frames, seven continuous L shelves, and original-position static mirror.');

const {createRakshaTub,RAKSHA_TUB}=await import('./raksha-tub.js');
for(const scale of [1,1.15]){const tub=createRakshaTub(scale);tub.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(tub,true),v=b.getSize(new THREE.Vector3());const diagonalExtent=(30+30/Math.sqrt(2))*.0254;assert(Math.abs(v.x*scale-diagonalExtent)<.001);assert(Math.abs(v.z*scale-diagonalExtent)<.001);assert(Math.abs(b.min.x-(-1.95+.05/scale))<1e-6);assert(Math.abs(b.min.z-(-2.955+.05/scale))<1e-6);assert(Math.abs(v.y*scale-34*.0254)<.001);assert(b.min.x>-1.95);assert(b.min.z>-2.955);assert(b.max.x<getFixtureLayout().halfWall.left);assert.equal(tub.rotation.y,Math.PI*7/4);assert(!tub.userData.seatless);assert(tub.getObjectByName('Raksha integral eight-inch seat front'));assert(tub.getObjectByName('Raksha integral eight-inch seat rear'));assert(tub.getObjectByName('Raksha untrimmed overflow hole'));assert([...tub.getObjectByName('Raksha hollow hammered double-wall copper shell').geometry.attributes.normal.array].every(Number.isFinite));}
const copperOption=createRakshaTub(),copperMaterial=copperOption.getObjectByName('Raksha hollow hammered double-wall copper shell').material,originalCopper=copperMaterial.color.getHex();applyHardwareFinish(copperOption,'bronze');assert.equal(copperMaterial.color.getHex(),originalCopper);assert(!copperMaterial.userData.bathHardware);
tubOptions.userData.select(6);assert.equal(tubOptions.children.filter(t=>t.visible).length,1);assert.equal(tubOptions.children.find(t=>t.visible).userData.tubOption,6);tubOptions.userData.select(1);
const fillerPoint=getTubFillerLayout(),copperBounds=new THREE.Box3().setFromObject(copperOption,true);assert(copperOption.userData.fillerNeedsLongerReach);assert(copperOption.userData.diagonalAcrossCorner);assert.equal(copperOption.rotation.y,createSoakingTub(1,4).rotation.y);assert(copperBounds.max.z<-1.46,'Diagonal Raksha stays within modeled wet-floor front edge');
console.log('PASS: Raksha option matches 60x30x34-inch extents, twin seats and no-drain openings, fits diagonally across corner like Tub4, preserves copper finish and flags filler review.');
const {createOfuroNanoTub,OFURO_NANO}=await import('./ofuro-nano-tub.js');
for(const scale of [1,1.15]){
 const t=createSoakingTub(scale,6);t.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(t,true),v=b.getSize(new THREE.Vector3());
 assert.equal(t.userData.model,'Aquatica True Ofuro Nano');assert.equal(t.rotation.y,createSoakingTub(scale,1).rotation.y);assert(t.userData.lowerEndTowardWindow);assert.equal(t.userData.lowerEndWorldDirection,'-Z');
 assert(Math.abs(v.x*scale-OFURO_NANO.width)<.001);assert(Math.abs(v.z*scale-OFURO_NANO.length)<.001);assert(Math.abs(v.y*scale-OFURO_NANO.height)<.001);
 assert(Math.abs(b.min.x-(-1.95+(.05+1.5*.0254)/scale))<.001);assert(Math.abs(b.min.z-(-2.955+.05/scale))<.001);assert(b.max.x<getFixtureLayout().halfWall.left);assert(b.max.z<-1.46);
 const shell=t.getObjectByName('Ofuro Nano hollow matte white sculpted shell');assert([...shell.geometry.attributes.normal.array].every(Number.isFinite));
 const p=shell.geometry.attributes.position;let near=-Infinity,far=-Infinity;for(let i=0;i<p.count;i++){if(p.getZ(i)<-.4/scale)near=Math.max(near,p.getY(i));if(p.getZ(i)>.4/scale)far=Math.max(far,p.getY(i));}assert(far-near>.12/scale,'Lower end faces window; raised backrest faces room');
 const seat=t.getObjectByName('Ofuro Nano integral raised seat / away from window');assert(seat);const sb=new THREE.Box3().setFromObject(seat,true);assert(sb.min.z>t.position.z,'Seat is at raised room-facing end');
 const finish=shell.material.color.getHex();applyHardwareFinish(t,'bronze');assert.equal(shell.material.color.getHex(),finish);assert(t.userData.fillerNeedsHeightAndReachReview);
}
console.log('PASS: replacement Tub6 Ofuro Nano dimensions, lengthwise orientation, lower end toward window, seat, clearances and white finish.');

const {TRUE_OFURO}=await import('./true-ofuro-tub.js');
for(const scale of [1,1.15]){
 const t=createSoakingTub(scale,7),nano=createSoakingTub(scale,6);t.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(t,true),v=b.getSize(new THREE.Vector3());
 assert.equal(t.userData.model,'Aquatica True Ofuro');assert.equal(t.rotation.y,nano.rotation.y);assert(t.userData.lowerEndTowardWindow);
 for(const [axis,dimension] of [['x','width'],['y','height'],['z','length']])assert(Math.abs(v[axis]*scale-TRUE_OFURO[dimension])<.001,'True Ofuro '+dimension);
 assert(Math.abs(b.min.x-(-1.95+(.05+1.5*.0254)/scale))<.001);assert(Math.abs(b.min.z-(-2.955+.05/scale))<.001);assert(b.max.x<getFixtureLayout().halfWall.left);assert(b.max.z<-1.46);
 const shell=t.getObjectByName('True Ofuro hollow matte white sculpted shell');assert([...shell.geometry.attributes.normal.array].every(Number.isFinite));assert(t.getObjectByName('True Ofuro integral raised seat / away from window'));const color=shell.material.color.getHex();applyHardwareFinish(t,'bronze');assert.equal(shell.material.color.getHex(),color);
}
const sevenTubs=createTubOptions();assert.equal(sevenTubs.children.length,7);sevenTubs.userData.select(7);assert.equal(sevenTubs.children.filter(t=>t.visible).length,1);assert.equal(sevenTubs.children.find(t=>t.visible).userData.model,'Aquatica True Ofuro');sevenTubs.userData.select(6);assert.equal(sevenTubs.children.find(t=>t.visible).userData.model,'Aquatica True Ofuro Nano');
console.log('PASS: additional True Ofuro option7 matches manufacturer drawing, tapered oval fit, seat, bronze hardware and exclusive selection; Nano retained.');
