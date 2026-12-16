import * as THREE from 'three';
export function qualityProfile(value){return value==='high'?{name:'high',pixelRatio:2,maxPixels:Infinity,fps:60,reflections:true}:value==='low'?{name:'low',pixelRatio:1,maxPixels:1000000,fps:30,reflections:false}:{name:'balanced',pixelRatio:1,maxPixels:2100000,fps:45,reflections:true};}
export function renderScale(profile,width,height,dpr){return Math.min(dpr,profile.pixelRatio,Math.sqrt(profile.maxPixels/(width*height)));}
export function applySceneQuality(root,profile){
 root.traverse(o=>{
  if(o.isReflector){
   o.userData.originalMirrorMaterial??=o.material;
   o.userData.simpleMirrorMaterial??=new THREE.MeshBasicMaterial({color:'#91999d'});
   o.userData.liveReflectionDisabled=!profile.reflections;
   o.material=profile.reflections?o.userData.originalMirrorMaterial:o.userData.simpleMirrorMaterial;
   const target=o.getRenderTarget();const size=profile.name==='high'?[1024,512]:[512,256];
   if(target.width!==size[0]||target.height!==size[1])target.setSize(...size);
  }
  for(const mat of (Array.isArray(o.material)?o.material:[o.material])){
   if(!mat?.isMeshPhysicalMaterial)continue;
   if(mat.userData.originalTransmission===undefined&&mat.transmission>0)mat.userData.originalTransmission={transmission:mat.transmission,opacity:mat.opacity,transparent:mat.transparent,depthWrite:mat.depthWrite};
   const saved=mat.userData.originalTransmission;if(!saved)continue;
   const simple=profile.name==='low';if(mat.userData.simpleGlass===simple)continue;
   Object.assign(mat,simple?{transmission:0,opacity:.22,transparent:true,depthWrite:false}:saved);mat.userData.simpleGlass=simple;mat.needsUpdate=true;
  }
 });
}
