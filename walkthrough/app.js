import {createOpeningSettings} from './default-settings.js';
import {applyHardwareFinish} from './hardware-finish.js';
import * as THREE from 'three';
import {qualityProfile,renderScale,applySceneQuality} from './performance.js';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {MTLLoader} from 'three/addons/loaders/MTLLoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {PointerLockControls} from 'three/addons/controls/PointerLockControls.js';
import {createDoor,applyScanMasks} from './door.js';
import {buildOpenBathroom} from './remodel.js';
import {setupLighting} from './lighting.js';
import {updateTileScale} from './materials.js';

const $=id=>document.getElementById(id);
const storageKey='bathroom-studio-setup-v1';
let settings=createOpeningSettings();
try{settings=createOpeningSettings(JSON.parse(localStorage.getItem(storageKey)||'{}'));}catch{}
const persist=()=>localStorage.setItem(storageKey,JSON.stringify(settings));
const scene=new THREE.Scene();scene.background=new THREE.Color('#9baeb4');
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.025,150);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(renderScale(qualityProfile(settings.renderQuality),innerWidth,innerHeight,devicePixelRatio));renderer.outputColorSpace=THREE.SRGBColorSpace;
$('viewport').append(renderer.domElement);
const controls=new PointerLockControls(camera,renderer.domElement);
controls.addEventListener('lock',()=>{document.body.classList.add('walking');keys.clear();});
controls.addEventListener('unlock',()=>{document.body.classList.remove('walking');keys.clear();});
document.addEventListener('pointerlockerror',()=>{$('loading').textContent='Mouse capture unavailable. Drag the scene to look; use WASD to move.';});
const original=new THREE.Group(),remodel=new THREE.Group(),annotations=new THREE.Group();scene.add(original,remodel,annotations);remodel.visible=false;
const lighting=setupLighting(scene,renderer);
let profile=qualityProfile(settings.renderQuality),needsRender=true;
function applyQuality(){profile=qualityProfile($('renderQuality').value);settings.renderQuality=profile.name;renderer.setPixelRatio(renderScale(profile,innerWidth,innerHeight,devicePixelRatio));applySceneQuality(remodel,profile);renderer.shadowMap.enabled=profile.name!=='low';renderer.shadowMap.needsUpdate=true;needsRender=true;persist();}
$('renderQuality').value=profile.name;$('renderQuality').onchange=applyQuality;
function applyBathFinish(){settings.hardwareFinish=applyHardwareFinish(remodel,$('hardwareFinish').value);renderer.shadowMap.needsUpdate=true;needsRender=true;persist();}
$('hardwareFinish').value=settings.hardwareFinish==='bronze'?'bronze':'chrome';$('hardwareFinish').onchange=applyBathFinish;
for(const event of ['pointerdown','pointermove','pointerup','click','input','change','keydown','keyup','wheel'])window.addEventListener(event,()=>{needsRender=true;},true);
document.addEventListener('visibilitychange',()=>{needsRender=true;});

function applyLighting(){const input=settings.lighting||{},valid=(n,lo,hi)=>Number.isFinite(n)?THREE.MathUtils.clamp(n,lo,hi):1;const v={daylight:valid(input.daylight,.15,1.8),brightness:valid(input.brightness,.65,1.5),shadows:input.shadows!==false};settings.lighting=v;lighting.apply(v);$('daylight').value=v.daylight;$('brightness').value=v.brightness;$('shadows').checked=v.shadows;}
for(const id of ['daylight','brightness','shadows'])$(id).oninput=()=>{settings.lighting={daylight:Number($('daylight').value),brightness:Number($('brightness').value),shadows:$('shadows').checked};applyLighting();persist();};
$('resetLighting').onclick=()=>{settings.lighting={daylight:1,brightness:1,shadows:true};applyLighting();persist();};
applyLighting();
let scan,design,ready=false,mode=null,points=[],isRemodel=false,bounds,waterEffect,showerPanel,walkInOne,closetPlanActive=false;
const ray=new THREE.Raycaster(),keys=new Set();
function visibleInScene(object){for(let node=object;node;node=node.parent)if(!node.visible)return false;return true;}
const worldPoint=a=>new THREE.Vector3(...a);
function resetView(){closetPlanActive=false;$('closetPlanLabels').hidden=true;if(remodel.children[0])remodel.children[0].visible=true;camera.up.set(0,1,0);if(walkInOne){walkInOne.getObjectByName('Clean actual closet ceiling').visible=true;walkInOne.getObjectByName('Closet ceiling light').visible=true;}if(settings.start){camera.position.fromArray(settings.start.position);camera.rotation.fromArray(settings.start.rotation);}else{camera.position.set(-1.25,settings.floor+settings.eye/settings.scale,0.4);camera.lookAt(-1.5,camera.position.y,-2);} }
function compare(){isRemodel=!isRemodel;original.visible=!isRemodel;remodel.visible=isRemodel;renderer.shadowMap.needsUpdate=true;$('version').textContent=isRemodel?'Remodel workspace':'Original scan';$('compare').textContent=isRemodel?'Show original · B':'Show remodel · B';}
$('compare').onclick=compare;$('home').onclick=resetView;
function reviewDoor(){closetPlanActive=false;$('closetPlanLabels').hidden=true;if(remodel.children[0])remodel.children[0].visible=true;camera.up.set(0,1,0);if(!isRemodel)compare();camera.position.set(-.75,settings.floor+settings.eye/settings.scale,-1.0);camera.lookAt(.3,.15,-2.6);}
$('doorView').onclick=reviewDoor;
function reviewDetail(position,target){closetPlanActive=false;$('closetPlanLabels').hidden=true;if(remodel.children[0])remodel.children[0].visible=true;camera.up.set(0,1,0);if(walkInOne){walkInOne.getObjectByName('Clean actual closet ceiling').visible=true;walkInOne.getObjectByName('Closet ceiling light').visible=true;}cancel();controls.unlock();if(!isRemodel)compare();camera.position.set(position[0],settings.floor+settings.eye/settings.scale,position[1]);camera.lookAt(...target);}
function selectTub(option,showView=true){
 const tubs=remodel.getObjectByName('Selectable tub options');if(!tubs)return;
 tubs.userData.select(option);settings.tubOption=tubs.userData.selected;persist();
 for(let n=1;n<=7;n++)$('tubOption'+n).setAttribute('aria-pressed',String(n===settings.tubOption));
 $('tubOptionNote').textContent=['','Tub 1: current 47.25 x 27.55-inch tub.','Tub 2: current tub rotated 90 degrees.','Tub 3: same as Tub 1, shifted 7 inches right toward the end-window center.','Tub 4: current 47.25 x 27.55-inch tub angled across the corner between the walls.','Tub 5: oval concept, 52.25 x 31.55 inches, lengthwise in the same direction as Tub 1.','Tub 6: Aquatica True Ofuro Nano, 48.75 x 31.25 x 37.25 inches, matte white; aligned like Tub 1 with the lower end toward the window. Integral seat and raised backrest. Filler height and reach need review for this taller tub.','Tub 7: Aquatica True Ofuro, 51.5 x 36.25 x 33.75 inches per manufacturer drawing; matte white, tapered oval body with integral seat. Same orientation and faucet-wall gap as Tub 6, lower end toward window. Filler height and reach need review.'][settings.tubOption];
 renderer.shadowMap.needsUpdate=true;if(showView)$('tubView').click();
}
for(let n=1;n<=7;n++)$('tubOption'+n).onclick=()=>selectTub(n);
$('tubView').onclick=()=>reviewDetail([0,-.6],[-1.35,.22,-2.2]);
$('spraysView').onclick=()=>{const center=(.88-.4572/settings.scale+1.87-.1524/settings.scale)/2;reviewDetail([center,-2.6],[center,-.04,-1.555]);};
$('vanityView').onclick=()=>reviewDetail([-3.10,-.18],[-3.10,.23,-2.12]);
$('saunaView').onclick=()=>reviewDetail([.65,-2.16],[2.5,.40,-2.24]);
$('toiletRoomView').onclick=()=>reviewDetail([-1.40,-.18],[-.95,-.30,.80]);
$('toiletView').onclick=()=>reviewDetail([-1.65,.20],[-1.665,.23,1.50]);
function selectClosetConfiguration(value,showView=true){
 const option=[1,2,3,4,5,6].includes(Number(value))?Number(value):2;
 const first=remodel.getObjectByName('Walk In 1 / actual clothes closet beside toilet'),second=remodel.getObjectByName('Closet configuration 2 / wear-again and hamper');const third=remodel.getObjectByName('Closet configuration 3 / L-shaped corner storage');const fourth=remodel.getObjectByName('Closet configuration 4 / outward shirt rails');const fifth=remodel.getObjectByName('Closet configuration 5 / bare room');const sixth=remodel.getObjectByName('Closet configuration 6 / wood inspiration');if(!first||!second||!third||!fourth||!fifth||!sixth)return;
 first.visible=option===1;second.visible=option===2;third.visible=option===3;fourth.visible=option===4;fifth.visible=option===5;sixth.visible=option===6;walkInOne=[first,second,third,fourth,fifth,sixth][option-1];
 settings.closetConfiguration=option;persist();
 for(const n of [1,2,3,4,5,6])$('closetConfig'+n).setAttribute('aria-pressed',String(n===option));
 $('closetConfigNote').textContent=option===6?'Configuration 6: ceiling-height walnut cabinetry with slim frames and open top cubbies, L-shaped rear shelving, full-length mirror, upper hanging only, lower shoes, hamper and worn-clothes rail.':option===5?'Configuration 5: bare closet room, with walls, floor and ceiling lighting only.':option===4?'Configuration 4: Configuration 3 with wall-projecting shirt rails and forward-facing shirts on both sides.':option===3?'Configuration 3: continuous L-shaped back and left-wall shelving, tilt-out hamper and wear-again station.':option===1?'Configuration 1: preserved original closet layout.':'Configuration 2: wide back shelves with clear approach, tilt-out hamper, rounded pants saddle and wear-again shirt bar.';
 $('closetHamper').hidden=!walkInOne.userData.hamper;$('closetDetails').hidden=!walkInOne.userData.hamper;for(const id of ['closetFronts','closetLEDs','closetLEDLevel']){$(id).disabled=option===5;}updateHamperLabel();$('closetFronts').textContent=walkInOne.userData.frontsHidden?'Show closet door fronts':'Show behind closet doors';applyClosetLEDs();renderer.shadowMap.needsUpdate=true;
 if(showView)$('closetView').click();
}
function updateHamperLabel(){const hamper=walkInOne?.userData.hamper;$('closetHamper').textContent=hamper?.userData.open?'Close tilt-out hamper':'Open tilt-out hamper';}
for(const n of [1,2,3,4,5,6])$('closetConfig'+n).onclick=()=>selectClosetConfiguration(n);
$('closetDetails').onclick=()=>reviewDetail([-3.05,.65],[-3.7,-.02,.22]);
$('closetHamper').onclick=()=>{walkInOne?.userData.hamper?.userData.toggle();updateHamperLabel();renderer.shadowMap.needsUpdate=true;};
$('closetView').onclick=()=>reviewDetail([-3.08,-.85],[-3.08,.22,.85]);
$('closetPlan').onclick=()=>{reviewDetail([-3.08,.73],[-3.08,-.812,.73]);closetPlanActive=true;$('closetPlanLabels').hidden=false;if(remodel.children[0])remodel.children[0].visible=false;camera.up.set(0,0,1);camera.position.set(-3.08,2.9,.73);camera.lookAt(-3.08,-.812,.73);if(walkInOne){walkInOne.getObjectByName('Clean actual closet ceiling').visible=false;walkInOne.getObjectByName('Closet ceiling light').visible=false;}};
function applyClosetLEDs(){if(walkInOne)walkInOne.userData.setLEDLevel($('closetLEDs').checked?Number($('closetLEDLevel').value):0);}
$('closetLEDs').onchange=applyClosetLEDs;$('closetLEDLevel').oninput=applyClosetLEDs;
$('closetFronts').onclick=()=>{if(walkInOne)$('closetFronts').textContent=walkInOne.userData.toggleFronts()?'Show closet door fronts':'Show behind closet doors';};
$('water').onchange=()=>{if(waterEffect)waterEffect.visible=$('water').checked;showerPanel?.userData.setRunning($('water').checked);};
$('walk').onclick=()=>{if(ready){cancel();controls.lock();}};
$('collapse').onclick=()=>{let b=$('panelBody');b.hidden=!b.hidden;$('collapse').textContent=b.hidden?'+':'−';};
window.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;keys.add(e.code);if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.repeat)return;if(e.code==='KeyB')compare();if(e.code==='KeyM'){$('overlay').checked=!$('overlay').checked;renderMeasurements();}if(e.code==='KeyR')resetView();if(e.code==='Escape')cancel();});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
function cancel(){mode=null;points=[];$('clearPending').hidden=true;$('instruction').textContent='Height: click a floor point, then the feature above it.';renderer.domElement.style.cursor='';}
function begin(m){controls.unlock();mode=m;points=[];$('clearPending').hidden=false;renderer.domElement.style.cursor='crosshair';$('instruction').textContent=m==='floor'?'Click a clear point on the floor.':m==='height'?'Click the floor below your feature, then the top / showerhead.':m==='calibrate'?'Click both ends of the known distance.':'Click the first endpoint, then the second.';}
for(const m of ['height','distance','floor','calibrate'])$(m).onclick=()=>begin(m);
$('clearPending').onclick=cancel;
function updateInputs(){for(const k of ['scale','eye'])$(k).value=settings[k];applyLighting();}
for(const k of ['scale','eye'])$(k).onchange=()=>{const value=Number($(k).value);if(!Number.isFinite(value)||value<=0){updateInputs();return;}settings[k]=value;persist();renderMeasurements();};
$('saveView').onclick=()=>{settings.start={position:camera.position.toArray(),rotation:camera.rotation.toArray()};persist();$('loading').textContent='Starting view saved in this browser.';};
let drag=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(!controls.isLocked)drag={x:e.clientX,y:e.clientY,moved:false};});
window.addEventListener('pointermove',e=>{if(!drag||mode||controls.isLocked)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>1)drag.moved=true;const rot=new THREE.Euler().setFromQuaternion(camera.quaternion,'YXZ');rot.y-=dx*.003;rot.x=THREE.MathUtils.clamp(rot.x-dy*.003,-1.5,1.5);camera.quaternion.setFromEuler(rot);drag.x=e.clientX;drag.y=e.clientY;});
window.addEventListener('pointerup',()=>{drag=null;});
renderer.domElement.addEventListener('click',e=>{
  if(!ready)return;
  if(!mode){
   if(!isRemodel)return;
   ray.setFromCamera(controls.isLocked?new THREE.Vector2(0,0):new THREE.Vector2(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1),camera);
   const hit=ray.intersectObject(remodel,true).find(hit=>visibleInScene(hit.object));
   if(hit?.object.userData.closetHamper){hit.object.userData.closetHamper.userData.toggle();updateHamperLabel();renderer.shadowMap.needsUpdate=true;return;}
   if(hit?.object.userData.showerControl){$('water').checked=!$('water').checked;$('water').onchange();$('loading').textContent=$('water').checked?'Shower running':'Shower stopped';}
   return;
  }
  ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1),camera);
  const hit=ray.intersectObject(isRemodel?remodel:original,true).find(hit=>visibleInScene(hit.object));if(!hit){$('instruction').textContent='No surface here. Click on the scanned room.';return;}
  const p=hit.point.toArray();
  if(mode==='floor'){settings.floor=p[1];persist();cancel();$('loading').textContent='Walking floor set. Press R to reset your view.';return;}
  points.push(p);if(points.length<2){$('instruction').textContent='First point set. Click the second point.';return;}
  if(mode==='calibrate'){
    const known=Number($('known').value),d=worldPoint(points[0]).distanceTo(worldPoint(points[1]));
    if(!(known>0&&d>.0001)){$('instruction').textContent='Enter a positive known distance and select distinct points.';points=[];return;}
    settings.scale=known/d;updateInputs();
  }else settings.measurements.push({id:crypto.randomUUID(),name:$('feature').value.trim()||'Measurement',type:mode,a:points[0],b:points[1]});
  persist();$('overlay').checked=true;cancel();renderMeasurements();
});
const labelItems=[];
function meters(m){return m.type==='height'?Math.abs(m.b[1]-m.a[1])*settings.scale:worldPoint(m.a).distanceTo(worldPoint(m.b))*settings.scale;}
function format(m){const n=meters(m),inches=n/0.0254;return `${Math.floor(inches/12)}′ ${(inches%12).toFixed(1)}″ / ${n.toFixed(2)} m`;}
function renderMeasurements(){
  updateTileScale(remodel,settings.scale);
  while(annotations.children.length){const o=annotations.children[0];annotations.remove(o);o.geometry?.dispose();o.material?.dispose();}
  $('labels').replaceChildren();$('measureList').replaceChildren();labelItems.length=0;
  const all=[...(design?.measurements||[]),...settings.measurements];
  for(const m of all){
    const row=document.createElement('div');row.className='measurement';const text=document.createElement('span');text.textContent=`${m.name}: ${format(m)}`;row.append(text);
    if(settings.measurements.includes(m)){const del=document.createElement('button');del.textContent='×';del.setAttribute('aria-label',`Delete ${m.name}`);del.onclick=()=>{settings.measurements=settings.measurements.filter(x=>x!==m);persist();renderMeasurements();};row.append(del);}$('measureList').append(row);
    const a=worldPoint(m.a),b=worldPoint(m.b);if(m.type==='height'){a.x=b.x;a.z=b.z;}
    const geo=new THREE.BufferGeometry().setFromPoints([a,b]);const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xfcdb72,depthTest:false}));line.renderOrder=10;annotations.add(line);
    for(const p of [a,b]){const sphere=new THREE.Mesh(new THREE.SphereGeometry(.025,8,8),new THREE.MeshBasicMaterial({color:0xfcdb72,depthTest:false}));sphere.position.copy(p);annotations.add(sphere);}
    const el=document.createElement('div');el.className='measureLabel';el.textContent=`${m.name} · ${format(m)}`;$('labels').append(el);labelItems.push({el,point:a.clone().lerp(b,.5)});
  }
  annotations.visible=$('overlay').checked;
  if(!all.length)$('measureList').textContent='No marked features yet.';
}
$('overlay').onchange=renderMeasurements;
$('export').onclick=()=>{const blob=new Blob([JSON.stringify(settings,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='bathroom-setup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('import').onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text());const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);if(!(data.scale>0&&Number.isFinite(data.scale)&&Number.isFinite(data.floor)&&data.eye>0&&Array.isArray(data.measurements)&&data.measurements.every(m=>vec(m.a)&&vec(m.b)&&['height','distance'].includes(m.type)&&typeof m.name==='string'))|| (data.start&&(!vec(data.start.position)||!Array.isArray(data.start.rotation)||data.start.rotation.length!==4||!data.start.rotation.slice(0,3).every(Number.isFinite)||!['XYZ','YXZ','ZXY','ZYX','YZX','XZY'].includes(data.start.rotation[3]))))throw Error('Invalid setup file');settings=data;persist();updateInputs();renderMeasurements();resetView();}catch(err){$('loading').textContent=`Import failed: ${err.message}`;}e.target.value='';};
function applyMasks(group,masks){group.traverse(o=>{if(!o.isMesh||!masks.length)return;const source=o.geometry;const g=source.index?source.toNonIndexed():source.clone(),p=g.getAttribute('position'),keep=[];for(let i=0;i<p.count;i+=3){const c=new THREE.Vector3();for(let j=0;j<3;j++)c.add(new THREE.Vector3().fromBufferAttribute(p,i+j));c.divideScalar(3);if(!masks.some(box=>c.x>=box.min[0]&&c.x<=box.max[0]&&c.y>=box.min[1]&&c.y<=box.max[1]&&c.z>=box.min[2]&&c.z<=box.max[2]))keep.push(i,i+1,i+2);}g.setIndex(keep);o.geometry=g;});}
async function load(){
 try{
  design=await (await fetch('/walkthrough/design.json')).json();
  const manager=new THREE.LoadingManager();manager.onProgress=(url,n,total)=>{if(!ready)$('loading').textContent=`Loading scan assets ${n}/${total}`;};
  const mtl=await new MTLLoader(manager).setPath('/obj/').loadAsync('12_6_2026.mtl');mtl.preload();
  scan=await new OBJLoader(manager).setMaterials(mtl).loadAsync('/obj/12_6_2026.obj',e=>{if(e.total)$('walk').textContent=`Loading scan ${Math.round(e.loaded/e.total*100)}%`;});
  scan.traverse(o=>{if(o.isMesh){const old=Array.isArray(o.material)?o.material:[o.material];const materials=old.map(m=>new THREE.MeshBasicMaterial({map:m.map,color:m.color,side:THREE.DoubleSide,toneMapped:false}));o.material=Array.isArray(o.material)?materials:materials[0];}});
  original.add(scan);const copy=scan.clone(true);applyScanMasks(copy,design.scanMasks||[]);remodel.add(copy);
  for(const item of design.objects||[]){let o;if(item.type==='frosted-door'){o=createDoor(item);}else if(item.url){o=(await new GLTFLoader().loadAsync(item.url)).scene;}else{o=new THREE.Mesh(new THREE.BoxGeometry(...item.size),new THREE.MeshStandardMaterial({color:item.color||'#e8dfca',roughness:.65}));}o.name=item.name||'Replacement';o.position.fromArray(item.position);if(item.rotation)o.rotation.set(...item.rotation);if(item.scale)o.scale.fromArray(item.scale);remodel.add(o);}
  if(design.openBathroom)remodel.add(await buildOpenBathroom(settings.scale));
  selectTub(new URLSearchParams(location.search).get('tubOption')||settings.tubOption||1,false);applyBathFinish();
  selectClosetConfiguration(new URLSearchParams(location.search).get('closetConfig')||settings.closetConfiguration||3,false);
  showerPanel=remodel.getObjectByName('Shower control panel above blue towels');showerPanel?.userData.setRunning($('water').checked);
  waterEffect=remodel.getObjectByName('Animated water / all five heads');if(waterEffect)waterEffect.visible=$('water').checked;
  applyQuality();
  $('designNote').textContent=design.description;
  if(new URLSearchParams(location.search).get('view')==='remodel')compare();
  bounds=new THREE.Box3().setFromObject(original);resetView();if(new URLSearchParams(location.search).get('view')==='remodel')reviewDoor();ready=true;$('walk').disabled=false;$('walk').textContent='Enter walkthrough';$('loading').textContent='Ready · Scan dimensions uncalibrated · Drag to look or enter walkthrough';renderMeasurements();
  const focus=new URLSearchParams(location.search).get('focus');if(focus==='showerControl')reviewDetail([-.29,-1.6],[-.29,.60,-2.955]);if(focus==='closetPlan')$('closetPlan').click();if(focus==='closet')$('closetView').click();if(focus==='closetDetails')$('closetDetails').click();if(focus==='sauna')reviewDetail([.65,-2.16],[2.5,.40,-2.24]);if(focus==='toiletRoom')reviewDetail([-1.40,-.18],[-.95,-.30,.80]);if(focus==='vanity')reviewDetail([-3.10,-.18],[-3.10,.23,-2.12]);if(focus==='floor')reviewDetail([.1,-1.2],[-.1,-.65,.35]);if(focus==='entry')reviewDetail([0,-1.1],[-2.15,.35,-.25]);if(focus==='toilet')$('toiletView').click();if(focus==='tub')$('tubView').click();if(focus==='sprays')$('spraysView').click();
 }catch(err){console.error(err);$('loading').textContent=`Could not load: ${err.message}. Check server and scan files.`;$('walk').textContent='Load failed';}
}
updateInputs();load();
let last=performance.now(),lastFrame=0;
const previousCamera=new THREE.Matrix4(),viewFrustum=new THREE.Frustum(),viewProjection=new THREE.Matrix4();
let waterBounds;

function animate(now){requestAnimationFrame(animate);
 if(document.hidden||now-lastFrame<1000/profile.fps)return;
 lastFrame=now-(now-lastFrame)%(1000/profile.fps);
 const dt=Math.min((now-last)/1000,.04);last=now;

 if(ready && !mode && !closetPlanActive && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){
  const before=camera.position.clone(),speed=(keys.has('ShiftLeft')?2.8:1.25)*dt/settings.scale;
  let forward=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown')),right=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));const norm=Math.hypot(forward,right)||1;controls.moveForward(forward/norm*speed);controls.moveRight(right/norm*speed);
  if($('fly').checked){camera.position.y+=(Number(keys.has('KeyE'))-Number(keys.has('KeyQ')))*speed;}else{
   camera.position.y=settings.floor+settings.eye/settings.scale;
   const delta=camera.position.clone().sub(before);delta.y=0;
   if(delta.lengthSq()>0){const direction=delta.clone().normalize();let blocked=false;for(const offset of [-.7,-.15]){ray.set(before.clone().add(new THREE.Vector3(0,offset/settings.scale,0)),direction);ray.far=delta.length()+.18/settings.scale;if(ray.intersectObject(isRemodel?remodel:original,true).some(hit=>visibleInScene(hit.object)))blocked=true;}ray.far=Infinity;if(blocked){camera.position.x=before.x;camera.position.z=before.z;}}
  }
  if(bounds){camera.position.x=THREE.MathUtils.clamp(camera.position.x,bounds.min.x-1,bounds.max.x+1);camera.position.z=THREE.MathUtils.clamp(camera.position.z,bounds.min.z-1,bounds.max.z+1);}
 }
 camera.updateMatrixWorld();
 if(!previousCamera.equals(camera.matrixWorld)){needsRender=true;previousCamera.copy(camera.matrixWorld);}
 let waterAnimating=false;
 if(ready&&isRemodel&&waterEffect?.visible){
  waterBounds??=new THREE.Box3().setFromObject(waterEffect);
  viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);viewFrustum.setFromProjectionMatrix(viewProjection);
  waterAnimating=viewFrustum.intersectsBox(waterBounds);
  // Water can also be visible indirectly in the vanity mirror.
  const mirror=remodel.getObjectByName('Single reflective vanity mirror');
  if(!waterAnimating&&profile.reflections&&mirror&&visibleInScene(mirror))waterAnimating=viewFrustum.intersectsObject(mirror);
  if(waterAnimating)waterEffect.userData.update(now/1000);
 }
 if(!needsRender&&!waterAnimating)return;
 needsRender=false;
 for(const item of labelItems){const p=item.point.clone().project(camera);item.el.hidden=!annotations.visible||p.z>1||p.z< -1||Math.abs(p.x)>1||Math.abs(p.y)>1;item.el.style.left=`${(p.x*.5+.5)*innerWidth}px`;item.el.style.top=`${(-p.y*.5+.5)*innerHeight}px`;}
 $('position').textContent=`x ${camera.position.x.toFixed(2)} · y ${camera.position.y.toFixed(2)} · z ${camera.position.z.toFixed(2)} · ${$('fly').checked?'Fly':'Walk'}`;
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderScale(profile,innerWidth,innerHeight,devicePixelRatio));renderer.setSize(innerWidth,innerHeight);needsRender=true;});
// Read-only diagnostics for local browser verification.
window.bathroom={get ready(){return ready;},get original(){return original;},get remodel(){return remodel;},camera,settings,renderer,get quality(){return profile.name;},get design(){return design;}};

