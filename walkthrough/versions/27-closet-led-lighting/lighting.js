import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';

export function setupLighting(scene,renderer){
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
  const environment=pmrem.fromScene(room,.045);scene.environment=environment.texture;scene.environmentIntensity=.4;room.dispose();pmrem.dispose();
  RectAreaLightUniformsLib.init();
  const group=new THREE.Group();group.name='Window daylight and warm room fill';scene.add(group);
  const sky=new THREE.HemisphereLight('#d9e8ff','#b18d62',.36);group.add(sky);
  const sun=new THREE.DirectionalLight('#fff0d7',3.4);sun.name='Morning sunlight through retained windows';sun.position.set(-6,4.5,-4.4);sun.target.position.set(.5,-.6,-1.8);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-5;sun.shadow.camera.right=5;sun.shadow.camera.top=5;sun.shadow.camera.bottom=-5;sun.shadow.camera.near=.2;sun.shadow.camera.far=22;sun.shadow.bias=-.00015;sun.shadow.normalBias=.012;sun.shadow.radius=3;group.add(sun,sun.target);
  const back=new THREE.RectAreaLight('#eaf2ff',4.2,.74,1.56);back.position.set(-1.26,.535,-3.07);back.lookAt(-1.26,.535,-1.5);group.add(back);
  const side=new THREE.RectAreaLight('#edf4ff',3.4,.42,1.56);side.position.set(-2.035,.535,-2.65);side.lookAt(0,.535,-2.65);group.add(side);
  const bounce=new THREE.RectAreaLight('#ffe4bf',.8,3.6,1.7);bounce.position.set(0,1.7,-2.1);bounce.lookAt(0,-.8,-2.1);group.add(bounce);
  return {group,apply({daylight=1,brightness=1,shadows=true}={}){
    sun.intensity=3.4*daylight;back.intensity=4.2*daylight;side.intensity=3.4*daylight;sky.intensity=.22+.14*daylight;bounce.intensity=.8*daylight;
    scene.environmentIntensity=.13+.10*daylight;
    renderer.toneMappingExposure=1.05*brightness;sun.castShadow=shadows;renderer.shadowMap.needsUpdate=true;
  }};
}

export async function addWindowDetails(group){
  const garden=await new THREE.TextureLoader().loadAsync('/walkthrough/window-garden.jpg');garden.colorSpace=THREE.SRGBColorSpace;garden.anisotropy=4;
  const exterior=new THREE.MeshBasicMaterial({map:garden,toneMapped:false,color:'#ffffff'});
  const frameMaterial=new THREE.MeshStandardMaterial({color:'#242d2c',roughness:.4,metalness:.65});
  const glassMaterial=new THREE.MeshPhysicalMaterial({color:'#f4fbf9',roughness:.09,transmission:.96,thickness:.006,ior:1.5,metalness:0,envMapIntensity:.35,side:THREE.DoubleSide});
  function window(name,width,height,position,rotation){
    const local=new THREE.Group();local.name=name;local.position.set(...position);local.rotation.y=rotation;
    const outside=new THREE.Mesh(new THREE.PlaneGeometry(width,height),exterior);outside.position.z=-.08;outside.name='Outdoor photograph / original house greenery';local.add(outside);
    const glass=new THREE.Mesh(new THREE.PlaneGeometry(width,height),glassMaterial);glass.position.z=-.015;glass.name='Clear glazing';local.add(glass);
    for(const [w,h,x,y]of [[.025,height+.05,-width/2,0],[.025,height+.05,width/2,0],[width,.025,0,-height/2],[width,.025,0,height/2]]){
      const frame=new THREE.Mesh(new THREE.BoxGeometry(w,h,.065),frameMaterial);frame.position.set(x,y,0);frame.castShadow=frame.receiveShadow=true;local.add(frame);
    }
    group.add(local);
  }
  window('Retained back tall window',.785,1.62,[-1.2625,.535,-3.045],0);
  window('Retained side tall window',.445,1.62,[-2.04,.535,-2.6475],Math.PI/2);
  // Only shadow geometry: closes scan holes above the tiled footprint without changing its appearance.
  const hidden=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide});
  function blocker(name,size,position){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),hidden);mesh.name=name;mesh.position.set(...position);mesh.castShadow=true;mesh.raycast=()=>{};group.add(mesh);}
  blocker('Ceiling light blocker',[4.3,.06,1.9],[0,1.92,-2.2]);
  blocker('Upper back wall light blocker',[4.3,.6,.08],[0,1.89,-3.12]);
  blocker('Upper side plaster light blocker',[.08,1.2,1.9],[2.075,1.9,-2.2]);
}
